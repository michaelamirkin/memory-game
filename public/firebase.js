// שכבת הנתונים של המשחק.
// כרגע: שמירה מקומית בדפדפן (localStorage) עד שה-config של Firebase יהיה מוכן.
// בהמשך: התחברות אנונימית, שמירה ל-Firestore ולוח מובילים משותף – באותו ממשק בדיוק,
// כך ש-app.js לא ישתנה.

const LOCAL_KEY = 'memory-game:local-scores';
const LEADERBOARD_SIZE = 10;

/** האם מחוברים ללוח משותף (Firebase). */
export const isShared = false;

/** התחברות (אנונימית ב-Firebase). מקומית אין מה לעשות. */
export async function signIn() {
  return null;
}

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
