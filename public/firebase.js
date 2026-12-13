// שכבת הנתונים של המשחק: הזדהות אנונימית, שמירת תוצאות ב-Firestore ולוח מובילים משותף.
// אם אי אפשר לטעון את Firebase (למשל אופליין) – חוזרים לשמירה מקומית (local-store.js).

import { firebaseConfig } from './firebase-config.js';
import * as local from './local-store.js';

const SDK = 'https://www.gstatic.com/firebasejs/13.5.0';
const LEADERBOARD_SIZE = 10;

let fb = null; // { auth, db, sdk } כשמחוברים ל-Firebase
let signInPromise = null;

const ready = (async () => {
  try {
    const [app, auth, firestore] = await Promise.all([
      import(`${SDK}/firebase-app.js`),
      import(`${SDK}/firebase-auth.js`),
      import(`${SDK}/firebase-firestore.js`),
    ]);
    const firebaseApp = app.initializeApp(firebaseConfig);
    fb = { auth: auth.getAuth(firebaseApp), db: firestore.getFirestore(firebaseApp), sdk: { ...auth, ...firestore } };
  } catch (err) {
    console.warn('Firebase לא נטען – עוברים למצב מקומי.', err);
  }
})();

/** האם התוצאות נשמרות בלוח משותף (Firebase) או רק במכשיר. */
export async function isShared() {
  await ready;
  return fb !== null;
}

/** התחברות אנונימית (פעם אחת לכל טעינה; Firebase זוכר את המשתמש בין ביקורים). */
export async function signIn() {
  await ready;
  if (!fb) return null;
  if (!signInPromise) {
    const { auth, sdk } = fb;
    signInPromise = auth.authStateReady()
      .then(() => auth.currentUser ?? sdk.signInAnonymously(auth).then((c) => c.user))
      .catch((err) => {
        signInPromise = null; // לאפשר ניסיון חוזר
        throw err;
      });
  }
  return signInPromise;
}

/** שומר תוצאה ומחזיר את המזהה שלה. */
export async function saveScore({ nickname, moves, seconds, score }) {
  await ready;
  if (!fb) return local.saveScore({ nickname, moves, seconds, score });
  const user = await signIn();
  const { db, sdk } = fb;
  const ref = await sdk.addDoc(sdk.collection(db, 'scores'), {
    uid: user.uid,
    nickname,
    moves,
    seconds,
    score,
    createdAt: sdk.serverTimestamp(),
  });
  return ref.id;
}

/** מחזיר את 10 התוצאות הטובות ביותר. */
export async function getLeaderboard() {
  await ready;
  if (!fb) return local.getLeaderboard();
  const { db, sdk } = fb;
  const q = sdk.query(sdk.collection(db, 'scores'), sdk.orderBy('score', 'desc'), sdk.limit(LEADERBOARD_SIZE));
  const snap = await sdk.getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => b.score - a.score || a.moves - b.moves || a.seconds - b.seconds);
}
