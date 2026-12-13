# CLAUDE.md – הנחיות קבועות לפרויקט

## על הפרויקט
משחק זיכרון בדפדפן עם Firebase (Auth אנונימי, Firestore, Hosting). התוכנית המלאה ב-`PRD.md` – לקרוא אותה לפני כל שינוי משמעותי ולעדכן אותה כשהתוכנית משתנה.

## טכנולוגיה
- HTML/CSS/JavaScript רגיל (ES modules) בתוך `public/`. בלי framework, בלי bundler, בלי שלב build.
- Firebase Web SDK מודולרי (כרגע 13.5.0) שנטען מ-`https://www.gstatic.com/firebasejs/...` – רק app, auth, firestore.
- כל הגישה ל-Firebase דרך `public/firebase.js` בלבד (עם גיבוי ב-`local-store.js`).
- ה-config של Firebase נמצא ב-`public/firebase-config.js` בלבד.

## ממשק
- כל הטקסטים בעברית, `<html lang="he" dir="rtl">`.
- mobile-first; הלוח חייב להיכנס במסך טלפון בלי גלילה.
- נגישות בסיסית: `<button>` אמיתיים, `aria-label`, ניגודיות טובה, אזורי מגע של 44px לפחות.

## פרטיות ואבטחה
- לא לאסוף מידע אישי: רק כינוי, מהלכים, זמן, ניקוד, uid אנונימי ו-`createdAt`.
- בלי אימייל, בלי מיקום, בלי Analytics, בלי עוגיות מעקב. לא לייבא את firebase-analytics ולא להוסיף `measurementId`.
- כל שינוי בסכמת Firestore מחייב עדכון של `firestore.rules` באותו commit.
- ברירת מחדל ב-Rules: לחסום הכול ולפתוח רק מה שצריך.
- אין סודות במאגר. ה-config של Web App הוא ציבורי ומותר; service account נשמר רק ב-GitHub Secrets.
- להציג כינויים עם `textContent` ולא `innerHTML` (מניעת XSS).

## עבודה עם Git
- commits קטנים עם הודעות ברורות (באנגלית או בעברית).
- לא לדחוף ישירות ל-main בלי בקשה מפורשת.

## בדיקות
- לבדוק את המשחק בדפדפן עם Playwright במסך מחשב ובמסך טלפון (למשל iPhone) לפני כל commit של UI.
- שרת מקומי פשוט: `npx serve public` או `python3 -m http.server -d public`.
- את ה-Security Rules לבדוק מול Firebase Emulator (`npx firebase-tools emulators:exec --only firestore ...` עם `@firebase/rules-unit-testing`) לפני כל שינוי בהם.
- בבדיקות אוטומטיות לא לכתוב לפרויקט האמיתי – להשתמש באמולטורים של Auth ו-Firestore.
