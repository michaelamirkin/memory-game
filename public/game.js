// לוגיקת משחק טהורה – בלי DOM, כדי שיהיה קל לבדוק.

export const SYMBOLS = ['🐶', '🐱', '🦊', '🐼', '🐸', '🦁', '🐙', '🦄'];
export const PAIRS = SYMBOLS.length;

/** ערבוב Fisher–Yates (מחזיר מערך חדש). */
export function shuffle(items, random = Math.random) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** יוצר חפיסה מעורבבת: כל סמל מופיע פעמיים. */
export function createDeck(random = Math.random) {
  return shuffle([...SYMBOLS, ...SYMBOLS], random).map((symbol, id) => ({
    id,
    symbol,
    flipped: false,
    matched: false,
  }));
}

/** ניקוד: 1000 פחות 20 לכל מהלך מיותר ופחות 1 לכל שנייה. */
export function calcScore(moves, seconds) {
  return Math.max(0, 1000 - (moves - PAIRS) * 20 - seconds);
}

export function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** בדיקת כינוי: 2–16 תווים אחרי חיתוך רווחים. מחזיר הודעת שגיאה או null. */
export function validateNickname(raw) {
  const name = (raw ?? '').trim();
  if (name.length < 2) return 'הכינוי צריך להכיל לפחות 2 תווים.';
  if (name.length > 16) return 'הכינוי יכול להכיל עד 16 תווים.';
  return null;
}
