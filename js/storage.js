/*
 * קובץ זה אחראי על כל השמירה והשליפה של נתונים ב-localStorage וב-Cookie.
 * אין כאן שרת - הדפדפן שומר הכל מקומית.
 */

const USERS_KEY = "arcade_users";       // מפתח לשמירת מערך כל המשתמשים
const SESSION_KEY = "arcade_session";   // מפתח לשמירת המשתמש המחובר כרגע + זמן תפוגה
const MAX_ATTEMPTS = 3;                 // מספר ניסיונות כניסה שגויים לפני חסימה
const LOCK_TIME_MS = 60 * 1000;         // זמן חסימה: דקה אחת (60,000 מילישניות)
const SESSION_DURATION_MS = 30 * 60 * 1000; // תוקף התחברות ("Cookie"): 30 דקות

// פונקציה שמחזירה את רשימת כל המשתמשים מה-localStorage
function getUsers() {
    const data = localStorage.getItem(USERS_KEY);
    // אם אין עדיין משתמשים, נחזיר מערך ריק. אחרת נמיר מ-JSON למערך JS
    return data ? JSON.parse(data) : [];
}

// פונקציה ששומרת את מערך המשתמשים המעודכן ב-localStorage
function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// פונקציה למציאת משתמש לפי שם משתמש
function findUser(username) {
    const users = getUsers();
    return users.find(u => u.username.toLowerCase() === username.toLowerCase());
}

// פונקציה לרישום משתמש חדש
function registerUser(fullName, username, email, password) {
    const users = getUsers();

    // בדיקה אם שם המשתמש כבר תפוס
    if (findUser(username)) {
        return { success: false, message: "שם המשתמש כבר קיים במערכת." };
    }

    // יצירת אובייקט משתמש חדש עם שדות למעקב אחרי ניקוד, היסטוריה וחסימות
    const newUser = {
        fullName: fullName,
        username: username,
        email: email,
        password: password,
        failedAttempts: 0,      // מונה ניסיונות כושלים
        lockUntil: null,        // חותמת זמן עד מתי המשתמש חסום
        totalScore: 0,          // ניקוד כולל מכל המשחקים
        history: []             // מערך פעילויות עבר (שם משחק, ניקוד, תאריך)
    };

    users.push(newUser);
    saveUsers(users);
    return { success: true, message: "נרשמת בהצלחה! כעת ניתן להתחבר." };
}

// פונקציה להתחברות משתמש קיים (כולל מנגנון חסימה ויצירת Cookie/Session)
function loginUser(username, password) {
    const users = getUsers();
    const userIndex = users.findIndex(u => u.username.toLowerCase() === username.toLowerCase());

    if (userIndex === -1) {
        return { success: false, message: "שם משתמש או סיסמה שגויים." };
    }

    const user = users[userIndex];
    const now = Date.now();

    // בדיקה האם המשתמש חסום כרגע
    if (user.lockUntil && now < user.lockUntil) {
        const secondsLeft = Math.ceil((user.lockUntil - now) / 1000);
        return { success: false, message: `החשבון חסום עקב ניסיונות שגויים. נסה שוב בעוד ${secondsLeft} שניות.` };
    }

    // בדיקת סיסמה
    if (user.password !== password) {
        user.failedAttempts += 1;

        // אם הגיע למקסימום ניסיונות - חוסמים אותו לדקה ומאפסים מונה
        if (user.failedAttempts >= MAX_ATTEMPTS) {
            user.lockUntil = now + LOCK_TIME_MS;
            user.failedAttempts = 0;
            saveUsers(users);
            return { success: false, message: "הוזנה סיסמה שגויה 3 פעמים. המשתמש נחסם לדקה." };
        }

        saveUsers(users);
        return { success: false, message: `סיסמה שגויה. נותרו ${MAX_ATTEMPTS - user.failedAttempts} ניסיונות.` };
    }

    // התחברות הצליחה! מאפסים ניסיונות כושלים וחסימה
    user.failedAttempts = 0;
    user.lockUntil = null;
    saveUsers(users);

    // שמירת "Cookie" עם זמן תפוגה (גם ב-document.cookie וגם ב-localStorage לתמיכה מלאה)
    const expiresAt = now + SESSION_DURATION_MS;
    const sessionData = { username: user.username, expiresAt: expiresAt };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
    document.cookie = `loggedUser=${encodeURIComponent(user.username)}; max-age=1800; path=/`;

    return { success: true, message: "התחברת בהצלחה!" };
}

// פונקציה שבודקת מי המשתמש המחובר כרגע והאם התוקף של ה-Cookie לא פג
function getCurrentUser() {
    const sessionRaw = localStorage.getItem(SESSION_KEY);
    if (!sessionRaw) return null;

    const session = JSON.parse(sessionRaw);

    // אם עבר זמן התפוגה - מנתקים את המשתמש אוטומטית
    if (Date.now() > session.expiresAt) {
        logoutUser();
        return null;
    }

    return findUser(session.username);
}

// פונקציית התנתקות (מוחקת את ה-Session ואת ה-Cookie)
function logoutUser() {
    localStorage.removeItem(SESSION_KEY);
    document.cookie = "loggedUser=; max-age=0; path=/";
}

// פונקציה לשמירת תוצאה של משחק עבור המשתמש המחובר
function saveGameResult(gameName, score) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;

    const users = getUsers();
    const user = users.find(u => u.username === currentUser.username);
    if (!user) return;

    // הוספת הניקוד לניקוד הכולל
    user.totalScore += score;

    // שמירת רשומה בהיסטוריית הפעילויות של המשתמש
    user.history.unshift({
        game: gameName,
        score: score,
        date: new Date().toLocaleString("he-IL")
    });

    // שומרים עד 10 משחקים אחרונים כדי לא להעמיס
    if (user.history.length > 10) {
        user.history.pop();
    }

    saveUsers(users);
}