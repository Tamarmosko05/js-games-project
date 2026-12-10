/*
 * קובץ הלוגיקה של משחק "הכה בחפרפרת".
 * משתמש ב-setInterval להקפצת חפרפרות באנימציה ובטיימר של 30 שניות.
 */

// בדיקה שהמשתמש מחובר
if (!getCurrentUser()) {
    window.location.href = "../index.html";
}

// שליפת אלמנטים מה-DOM
const holes = document.querySelectorAll(".hole");
const scoreDisplay = document.getElementById("score");
const timeDisplay = document.getElementById("timeLeft");
const startBtn = document.getElementById("startBtn");
const difficultySelect = document.getElementById("difficulty");
const gameMessage = document.getElementById("gameMessage");

let score = 0;
let timeLeft = 30;
let moleTimer = null;      // טיימר להקפצת חפרפרות
let countdownTimer = null; // טיימר לספירה לאחור של השניות
let isPlaying = false;
let lastHole = null;       // שומר את החור האחרון כדי שלא תצא חפרפרת פעמיים באותו מקום

// פונקציה לבחירת חור אקראי שונה מהקודם
function randomHole() {
    const index = Math.floor(Math.random() * holes.length);
    const hole = holes[index];
    if (hole === lastHole) {
        return randomHole();
    }
    lastHole = hole;
    return hole;
}

// פונקציה שמקפיצה חפרפרת אחת ומורידה את הקודמות
function popMole() {
    // מורידים את כל החפרפרות לפני שמקפיצים חדשה
    holes.forEach(h => h.classList.remove("up", "hit"));

    const hole = randomHole();
    hole.classList.add("up"); // מפעיל את האנימציה ב-CSS
}

// הוספת מאזין לחיצה (Event Listener) לכל חור בלוח
holes.forEach(hole => {
    hole.addEventListener("click", () => {
        // אם המשחק לא פעיל או שאין חפרפרת למעלה בחור הזה - מתעלמים
        if (!isPlaying || !hole.classList.contains("up")) return;

        // פגיעה! מעלים ניקוד (10 נקודות לכל חפרפרת)
        score += 10;
        scoreDisplay.textContent = score;

        // מורידים מיד את החפרפרת ומוסיפים אפקט פגיעה ירוק
        hole.classList.remove("up");
        hole.classList.add("hit");
        setTimeout(() => hole.classList.remove("hit"), 200);
    });
});

// פונקציית התחלת משחק
function startGame() {
    // איפוס משתנים
    score = 0;
    timeLeft = 30;
    isPlaying = true;
    scoreDisplay.textContent = score;
    timeDisplay.textContent = timeLeft;
    gameMessage.style.display = "none";

    // נועלים את הכפתור ואת בחירת הרמה בזמן המשחק
    startBtn.disabled = true;
    difficultySelect.disabled = true;

    // מהירות ההקפצה לפי רמת הקושי שנבחרה (במילישניות)
    const speed = Number(difficultySelect.value);

    // הפעלת טיימר החפרפרות
    popMole();
    moleTimer = setInterval(popMole, speed);

    // הפעלת טיימר הספירה לאחור (כל שנייה)
    countdownTimer = setInterval(() => {
        timeLeft--;
        timeDisplay.textContent = timeLeft;

        // כשהזמן נגמר - מסיימים את המשחק
        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

// פונקציית סיום משחק ושמירת ניקוד
function endGame() {
    clearInterval(moleTimer);
    clearInterval(countdownTimer);
    isPlaying = false;
    holes.forEach(h => h.classList.remove("up", "hit"));

    startBtn.disabled = false;
    difficultySelect.disabled = false;

    // שמירת התוצאה ב-localStorage דרך storage.js
    saveGameResult("הכה בחפרפרת", score);

    gameMessage.textContent = `הזמן נגמר! צברת ${score} נקודות. התוצאה נשמרה בטבלת השיאים!`;
    gameMessage.className = "message success";
    gameMessage.style.display = "block";
}

startBtn.addEventListener("click", startGame);