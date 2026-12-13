# 🧠 משחק זיכרון

משחק זיכרון קלאסי בדפדפן: הופכים שני קלפים בכל תור, ואם הם זהים – הם נשארים פתוחים.
המטרה היא למצוא את כל הזוגות בכמה שפחות מהלכים ולהגיע ללוח המובילים המשותף.

הפרויקט נבנה כמטלת קורס בעזרת **Claude Code** בסביבת ענן, עם **GitHub** לניהול גרסאות ו-**Firebase** לנתונים ולפרסום.

🔗 **שחקו עכשיו:** _הקישור יתווסף אחרי הפרסום ב-Firebase Hosting_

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
| `public/` | קבצי המשחק (`index.html`, `style.css`, `app.js`, `game.js`, `firebase.js`) |
| `firebase.json`, `firestore.rules` | הגדרות Firebase ו-Security Rules |

## הרצה מקומית
```bash
python3 -m http.server -d public 8000
```
ופותחים את http://localhost:8000. עד שיחובר Firebase, התוצאות נשמרות רק בדפדפן (לוח מובילים מקומי).

## הגדרה ופריסה
1. ליצור פרויקט ב-[Firebase Console](https://console.firebase.google.com).
2. להפעיל Authentication → Anonymous.
3. ליצור מסד Cloud Firestore.
4. לרשום Web App ולהעתיק את ה-config לקובץ `public/firebase-config.js`.
5. לעדכן את מזהה הפרויקט ב-`.firebaserc`.
6. לפרוס – אוטומטית דרך GitHub Actions, או מסשן Claude Code בענן:
   ```bash
   npx firebase-tools deploy
   ```

## פרטיות
נשמרים רק כינוי, מספר מהלכים, זמן, ניקוד, מזהה אנונימי ותאריך. מומלץ לבחור כינוי ולא שם אמיתי.
