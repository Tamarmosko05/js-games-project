/*
 * קובץ זה מנהל את האירועים (Events) בעמוד הכניסה והרישום (index.html).
 */

// אם המשתמש כבר מחובר ויש לו Session בתוקף, מעבירים אותו מיד לעמוד המשחקים
if (getCurrentUser()) {
    window.location.href = "html/dashboard.html";
}

// שליפת אלמנטים מה-DOM
const showLoginBtn = document.getElementById("showLoginBtn");
const showRegisterBtn = document.getElementById("showRegisterBtn");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const authMessage = document.getElementById("authMessage");

// פונקציית עזר להצגת הודעת שגיאה או הצלחה על המסך
function showMessage(text, isSuccess) {
    authMessage.textContent = text;
    authMessage.className = "message " + (isSuccess ? "success" : "error");
    authMessage.style.display = "block"; // מוודא שההודעה תוצג גם אחרי מעבר בין לשוניות
}
// מעבר ללשונית התחברות
showLoginBtn.addEventListener("click", () => {
    loginForm.style.display = "block";
    registerForm.style.display = "none";
    showLoginBtn.classList.add("active");
    showRegisterBtn.classList.remove("active");
    authMessage.style.display = "none";
});

// מעבר ללשונית הרשמה
showRegisterBtn.addEventListener("click", () => {
    loginForm.style.display = "none";
    registerForm.style.display = "block";
    showRegisterBtn.classList.add("active");
    showLoginBtn.classList.remove("active");
    authMessage.style.display = "none";
});

// טיפול בשליחת טופס הרשמה
registerForm.addEventListener("submit", (e) => {
    e.preventDefault(); // מונע רענון של העמוד

    const fullName = document.getElementById("regFullName").value.trim();
    const username = document.getElementById("regUsername").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPassword").value;
    const confirmPassword = document.getElementById("regConfirmPassword").value;

    // בדיקה שהסיסמאות תואמות
    if (password !== confirmPassword) {
        showMessage("הסיסמאות אינן תואמות!", false);
        return;
    }

    // קריאה לפונקציית הרישום מקובץ storage.js
    const result = registerUser(fullName, username, email, password);
    showMessage(result.message, result.success);

    if (result.success) {
        registerForm.reset();
        // מעבר אוטומטי לטופס התחברות אחרי שנייה וחצי
        setTimeout(() => showLoginBtn.click(), 1500);
    }
});

// טיפול בשליחת טופס התחברות
loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value;

    const result = loginUser(username, password);
    showMessage(result.message, result.success);

    if (result.success) {
        // מעבר לעמוד המשחקים הראשי
        window.location.href = "html/dashboard.html";
    }
});