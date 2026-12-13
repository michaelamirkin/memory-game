# 🧠 משחק זיכרון

משחק זיכרון קלאסי בדפדפן: הופכים שני קלפים בכל תור, ואם הם זהים – הם נשארים פתוחים.
המטרה היא למצוא את כל הזוגות בכמה שפחות מהלכים ולהגיע ללוח המובילים המשותף.

הפרויקט נבנה כמטלת קורס בעזרת **Claude Code** בסביבת ענן, עם **GitHub** לניהול גרסאות ו-**Firebase** לנתונים ולפרסום.

🎮 **שחקו עכשיו:** https://memory-game-9a2ee.web.app

📂 **קוד המקור:** https://github.com/michaelamirkin/memory-game

## תכונות
- מסך פתיחה עם הוראות
- כניסה עם כינוי בלבד (הזדהות אנונימית ב-Firebase Authentication)
- ספירת מהלכים, טיימר וניקוד
- שמירת תוצאות ב-Cloud Firestore ולוח מובילים משותף
- מותאם למחשב ולטלפון
- ללא איסוף מידע אישי

## טכנולוגיות
- HTML, CSS, JavaScript (ללא framework)
- Firebase Authentication (Anonymous), Cloud Firestore, Firebase Hosting

## מבנה המאגר
| קובץ / תיקייה | תיאור |
|---|---|
| `README.md` | תיאור הפרויקט |
| `PRD.md` | התוכנית ומסמך הדרישות |
| `CLAUDE.md` | הנחיות קבועות לסוכן |
| `public/` | קבצי המשחק (`index.html`, `style.css`, `app.js`, `game.js`, `firebase.js`, `firebase-config.js`, `local-store.js`) |
| `firebase.json`, `.firebaserc`, `firestore.rules` | הגדרות Firebase ו-Security Rules |
| `.github/workflows/firebase-deploy.yml` | פריסה אוטומטית ל-Firebase בכל push ל-main |

## הרצה מקומית
```bash
python3 -m http.server -d public 8000
```
ופותחים את http://localhost:8000. המשחק מתחבר לפרויקט Firebase האמיתי (localhost מורשה). אם Firebase לא נטען (אופליין), התוצאות נשמרות רק בדפדפן.

## הגדרה ופריסה
הפרויקט מחובר לפרויקט Firebase `memory-game-9a2ee` (Anonymous Auth ו-Firestore מופעלים).

> חשוב: ב-Firebase Console → Authentication → Sign-in method צריך להפעיל את **Anonymous** (Enable). בלי זה התוצאות לא נשמרות בלוח המובילים.

### פריסה אוטומטית (פעם אחת להגדיר)
1. Firebase Console → ⚙️ Project settings → **Service accounts** → **Generate new private key** (יורד קובץ JSON).
2. ב-GitHub: המאגר → Settings → Secrets and variables → Actions → **New repository secret**.
   שם: `FIREBASE_SERVICE_ACCOUNT`, ערך: כל התוכן של קובץ ה-JSON.
3. מעכשיו כל push ל-`main` מפרסם את המשחק ואת ה-Security Rules. אפשר גם להריץ ידנית: Actions → Deploy to Firebase → Run workflow.

> קובץ ה-JSON הוא סוד – לא להעלות אותו למאגר ולא לשתף אותו. אחרי שמירתו ב-GitHub אפשר למחוק אותו מהמחשב.

### חלופה ידנית ל-Security Rules
Firebase Console → Firestore → **Rules** → להדביק את התוכן של `firestore.rules` → Publish.

## פרטיות
נשמרים רק כינוי, מספר מהלכים, זמן, ניקוד, מזהה אנונימי ותאריך. מומלץ לבחור כינוי ולא שם אמיתי.
