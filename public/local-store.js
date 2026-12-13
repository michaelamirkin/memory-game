// גיבוי מקומי (localStorage) – משמש רק כשאי אפשר לטעון את Firebase (למשל אופליין).
// אותו ממשק כמו firebase.js.

const LOCAL_KEY = 'memory-game:local-scores';
const LEADERBOARD_SIZE = 10;

function readLocal() {
  try {
    const list = JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function sortScores(list) {
  return [...list].sort(
    (a, b) => b.score - a.score || a.moves - b.moves || a.seconds - b.seconds || a.createdAt - b.createdAt,
  );
}

/** שומר תוצאה. מחזיר את המזהה שלה. */
export async function saveScore({ nickname, moves, seconds, score }) {
  const entry = { id: crypto.randomUUID(), nickname, moves, seconds, score, createdAt: Date.now() };
  const list = sortScores([...readLocal(), entry]).slice(0, 50);
  localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
  return entry.id;
}

/** מחזיר את 10 התוצאות הטובות ביותר. */
export async function getLeaderboard() {
  return sortScores(readLocal()).slice(0, LEADERBOARD_SIZE);
}
