import { createDeck, calcScore, formatTime, validateNickname, PAIRS } from './game.js';
import { signIn, saveScore, getLeaderboard, isShared } from './firebase.js';

const NICK_KEY = 'memory-game:nickname';
const MISMATCH_DELAY = 800;

const $ = (sel) => document.querySelector(sel);

const els = {
  screens: document.querySelectorAll('.screen'),
  form: $('#start-form'),
  nickname: $('#nickname'),
  nickError: $('#nickname-error'),
  board: $('#board'),
  moves: $('#moves'),
  timer: $('#timer'),
  pairs: $('#pairs'),
  endMoves: $('#end-moves'),
  endTime: $('#end-time'),
  endScore: $('#end-score'),
  saveStatus: $('#save-status'),
  lbBody: $('#lb-body'),
  lbEmpty: $('#lb-empty'),
  lbNote: $('#lb-note'),
};

const state = {
  nickname: '',
  deck: [],
  open: [], // אינדקסים של קלפים פתוחים בתור הנוכחי (0–2)
  locked: false,
  moves: 0,
  matched: 0,
  seconds: 0,
  timerId: null,
  lastScoreId: null,
};

// ---------- ניווט בין מסכים ----------

function show(name) {
  els.screens.forEach((s) => s.classList.toggle('active', s.id === `screen-${name}`));
  if (name !== 'game') stopTimer();
  if (name === 'leaderboard') renderLeaderboard();
  if (name === 'start') els.nickname.focus();
  window.scrollTo(0, 0);
}

document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-goto]');
  if (target) show(target.dataset.goto);
});

// ---------- מסך פתיחה ----------

els.nickname.value = localStorage.getItem(NICK_KEY) ?? '';

els.form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const error = validateNickname(els.nickname.value);
  els.nickError.hidden = !error;
  els.nickError.textContent = error ?? '';
  if (error) {
    els.nickname.focus();
    return;
  }
  state.nickname = els.nickname.value.trim();
  localStorage.setItem(NICK_KEY, state.nickname);
  signIn().catch((err) => console.warn('signIn failed', err));
  newGame();
  show('game');
});

// ---------- משחק ----------

function newGame() {
  stopTimer();
  Object.assign(state, { deck: createDeck(), open: [], locked: false, moves: 0, matched: 0, seconds: 0, lastScoreId: null });
  renderBoard();
  updateHud();
}

function renderBoard() {
  els.board.replaceChildren(
    ...state.deck.map((card, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card';
      btn.dataset.index = i;
      btn.innerHTML = '<span class="card-inner"><span class="card-face card-back" aria-hidden="true">?</span><span class="card-face card-front" aria-hidden="true"></span></span>';
      btn.querySelector('.card-front').textContent = card.symbol;
      updateCard(btn, card);
      return btn;
    }),
  );
}

function updateCard(btn, card) {
  btn.classList.toggle('flipped', card.flipped || card.matched);
  btn.classList.toggle('matched', card.matched);
  btn.setAttribute('aria-label', card.flipped || card.matched ? `קלף ${card.symbol}${card.matched ? ', נמצא זוג' : ''}` : 'קלף סגור');
  btn.disabled = card.matched;
}

function cardButton(i) {
  return els.board.children[i];
}

function updateHud() {
  els.moves.textContent = state.moves;
  els.timer.textContent = formatTime(state.seconds);
  els.pairs.textContent = `${state.matched}/${PAIRS}`;
}

function startTimer() {
  if (state.timerId) return;
  state.timerId = setInterval(() => {
    state.seconds++;
    els.timer.textContent = formatTime(state.seconds);
  }, 1000);
}

function stopTimer() {
  clearInterval(state.timerId);
  state.timerId = null;
}

els.board.addEventListener('click', (e) => {
  const btn = e.target.closest('.card');
  if (!btn) return;
  flip(Number(btn.dataset.index));
});

function flip(i) {
  const card = state.deck[i];
  if (state.locked || card.flipped || card.matched) return;

  startTimer();
  card.flipped = true;
  state.open.push(i);
  updateCard(cardButton(i), card);

  if (state.open.length < 2) return;

  state.moves++;
  const [a, b] = state.open.map((idx) => state.deck[idx]);
  if (a.symbol === b.symbol) {
    a.matched = b.matched = true;
    state.matched++;
    state.open.forEach((idx) => updateCard(cardButton(idx), state.deck[idx]));
    state.open = [];
    updateHud();
    if (state.matched === PAIRS) finish();
  } else {
    state.locked = true;
    updateHud();
    setTimeout(() => {
      state.open.forEach((idx) => {
        state.deck[idx].flipped = false;
        updateCard(cardButton(idx), state.deck[idx]);
      });
      state.open = [];
      state.locked = false;
    }, MISMATCH_DELAY);
  }
}

$('#restart').addEventListener('click', newGame);
$('#play-again').addEventListener('click', () => {
  newGame();
  show('game');
});

// ---------- סיום ----------

async function finish() {
  stopTimer();
  const seconds = Math.max(1, state.seconds);
  const score = calcScore(state.moves, seconds);
  els.endMoves.textContent = state.moves;
  els.endTime.textContent = formatTime(seconds);
  els.endScore.textContent = score;
  els.saveStatus.textContent = 'שומר את התוצאה…';
  els.saveStatus.className = 'save-status';

  setTimeout(() => show('end'), 600);

  try {
    state.lastScoreId = await saveScore({ nickname: state.nickname, moves: state.moves, seconds, score });
    els.saveStatus.textContent = (await isShared()) ? '✔ התוצאה נשמרה בלוח המובילים.' : '✔ התוצאה נשמרה במכשיר הזה (אין חיבור ללוח המשותף).';
    els.saveStatus.classList.add('ok');
  } catch (err) {
    console.error(err);
    els.saveStatus.textContent = 'לא הצלחנו לשמור את התוצאה. נסו שוב מאוחר יותר.';
    els.saveStatus.classList.add('error');
  }
}

// ---------- לוח מובילים ----------

async function renderLeaderboard() {
  els.lbBody.replaceChildren();
  els.lbEmpty.hidden = true;
  els.lbNote.textContent = 'טוען…';
  let rows;
  try {
    rows = await getLeaderboard();
  } catch (err) {
    console.error(err);
    els.lbNote.textContent = '';
    els.lbEmpty.textContent = 'לא הצלחנו לטעון את לוח המובילים. בדקו את החיבור ונסו שוב.';
    els.lbEmpty.hidden = false;
    return;
  }
  els.lbNote.textContent = (await isShared()) ? '' : 'אין חיבור ללוח המשותף – מוצגות רק תוצאות מהמכשיר הזה.';
  els.lbEmpty.textContent = 'עדיין אין תוצאות. היו הראשונים!';
  els.lbEmpty.hidden = rows.length > 0;
  rows.forEach((r, i) => {
    const tr = document.createElement('tr');
    if (r.id === state.lastScoreId) tr.className = 'me';
    const medal = ['🥇', '🥈', '🥉'][i] ?? String(i + 1);
    // textContent בלבד – הכינוי הוא קלט של משתמשים.
    [medal, r.nickname, r.score, r.moves, formatTime(r.seconds)].forEach((v) => {
      const td = document.createElement('td');
      td.textContent = v;
      tr.append(td);
    });
    els.lbBody.append(tr);
  });
}
