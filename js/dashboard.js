/*
 * קובץ זה מנהל את עמוד הבית (dashboard.html):
 * מוודא שהמשתמש מחובר, מציג את פרטיו, היסטוריית המשחקים שלו וטבלת השיאים.
 */

// בדיקת אבטחה: אם אין משתמש מחובר (או שה-Cookie פג תוקף) -> חזרה לעמוד הכניסה
const currentUser = getCurrentUser();
if (!currentUser) {
    window.location.href = "../index.html";
}

// הצגת שם המשתמש והניקוד הכולל שלו
document.getElementById("welcomeUser").textContent = `שלום, ${currentUser.fullName} (${currentUser.username})`;
document.getElementById("userTotalScore").textContent = currentUser.totalScore;

// כפתור התנתקות
document.getElementById("logoutBtn").addEventListener("click", () => {
    logoutUser();
    window.location.href = "../index.html";
});

// מילוי טבלת היסטוריית הפעילויות של המשתמש הנוכחי
const historyBody = document.getElementById("userHistoryTable");
if (currentUser.history.length === 0) {
    historyBody.innerHTML = `<tr><td colspan="3" style="text-align:center;">עדיין לא שיחקת באף משחק</td></tr>`;
} else {
    currentUser.history.forEach(item => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${item.game}</td>
            <td>${item.score}</td>
            <td>${item.date}</td>
        `;
        historyBody.appendChild(row);
    });
}

// מילוי טבלת השיאים (ממיינים את כל המשתמשים מהניקוד הגבוה לנמוך)
const leaderboardBody = document.getElementById("leaderboardTable");
const allUsers = getUsers().sort((a, b) => b.totalScore - a.totalScore);

allUsers.forEach((user, index) => {
    const row = document.createElement("tr");
    // הדגשה של המשתמש הנוכחי בטבלה
    if (user.username === currentUser.username) {
        row.style.backgroundColor = "rgba(0, 212, 255, 0.15)";
    }
    row.innerHTML = `
        <td>${index + 1}</td>
        <td>${user.username}</td>
        <td>${user.totalScore}</td>
    `;
    leaderboardBody.appendChild(row);
});ד