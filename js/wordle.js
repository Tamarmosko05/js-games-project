/*
 * קובץ הלוגיקה של משחק וורדל (Wordle) בעברית.
 * בונה את הלוח דינמית ב-DOM, בודק אותיות (ירוק/צהוב/אפור) ושומר ניקוד בניצחון.
 */

// בדיקה שהמשתמש מחובר
if (!getCurrentUser()) {
    window.location.href = "../index.html";
}

// מאגר מילים בנות 5 אותיות בעברית
const WORDS = [
    "אבטיח", "תלמיד", "חברים", "מדינה", "מתנות",
    "פרחים", "עננים", "גלידה", "מטריה", "חולצה",
    "מנורה", "שולחן", "ספרים", "שמיים", "רכבות"
];

const MAX_ROWS = 6;
const WORD_LENGTH = 5;

let secretWord = "";
let currentRow = 0;
let isGameOver = false;

const board = document.getElementById("wordleBoard");
const guessForm = document.getElementById("guessForm");
const guessInput = document.getElementById("guessInput");
const guessBtn = document.getElementById("guessBtn");
const messageBox = document.getElementById("wordleMessage");
const restartBtn = document.getElementById("restartBtn");

// פונקציית עזר להמרת אותיות סופיות לרגילות כדי להקל על ההשוואה
function normalizeHebrew(word) {
    const map = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
    return word.split("").map(ch => map[ch] || ch).join("");
}

// פונקציה לאתחול ובניית לוח המשחק מחדש ב-DOM
function initGame() {
    // בחירת מילה סודית אקראית מהמערך
    secretWord = WORDS[Math.floor(Math.random() * WORDS.length)];
    currentRow = 0;
    isGameOver = false;

    board.innerHTML = "";
    messageBox.style.display = "none";
    restartBtn.style.display = "none";
    guessInput.disabled = false;
    guessBtn.disabled = false;
    guessInput.value = "";
    guessInput.focus();

    // יצירת 6 שורות ו-5 משבצות בכל שורה באמצעות DOM
    for (let r = 0; r < MAX_ROWS; r++) {
        const rowDiv = document.createElement("div");
        rowDiv.className = "wordle-row";
        rowDiv.id = `row-${r}`;

        for (let c = 0; c < WORD_LENGTH; c++) {
            const tile = document.createElement("div");
            tile.className = "tile";
            tile.id = `tile-${r}-${c}`;
            rowDiv.appendChild(tile);
        }
        board.appendChild(rowDiv);
    }
}

// הצגת הודעה למשתמש
function showWordleMessage(text, isSuccess) {
    messageBox.textContent = text;
    messageBox.className = "message " + (isSuccess ? "success" : "error");
    messageBox.style.display = "block";
}

// טיפול בשליחת ניחוש
guessForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (isGameOver) return;

    const guess = guessInput.value.trim();

    // בדיקת תקינות: חייב להיות בדיוק 5 אותיות בעברית
    if (guess.length !== WORD_LENGTH || !/^[\u0590-\u05FF]+$/.test(guess)) {
        showWordleMessage("יש להזין מילה בת 5 אותיות בעברית בלבד.", false);
        return;
    }

    messageBox.style.display = "none";

    // מנרמלים אותיות סופיות כדי שההשוואה תהיה מדויקת
    const normSecret = normalizeHebrew(secretWord);
    const normGuess = normalizeHebrew(guess);

    // מערך עזר לספירת אותיות שנשארו במילה הסודית (כדי לא לצבוע צהוב כפול בטעות)
    const secretChars = normSecret.split("");
    const resultColors = Array(WORD_LENGTH).fill("absent");

    // מעבר ראשון: בדיקת אותיות נכונות במקום הנכון (ירוק)
    for (let i = 0; i < WORD_LENGTH; i++) {
        if (normGuess[i] === secretChars[i]) {
            resultColors[i] = "correct";
            secretChars[i] = null; // מסמנים שהאות הזו כבר נוצלה
        }
    }

    // מעבר שני: בדיקת אותיות שקיימות במקום אחר (צהוב)
    for (let i = 0; i < WORD_LENGTH; i++) {
        if (resultColors[i] !== "correct") {
            const foundIndex = secretChars.indexOf(normGuess[i]);
            if (foundIndex !== -1) {
                resultColors[i] = "present";
                secretChars[foundIndex] = null;
            }
        }
    }

    // עדכון המשבצות בשורה הנוכחית על המסך
    for (let i = 0; i < WORD_LENGTH; i++) {
        const tile = document.getElementById(`tile-${currentRow}-${i}`);
        tile.textContent = guess[i];
        tile.classList.add(resultColors[i]);
    }

    // בדיקת ניצחון
    if (normGuess === normSecret) {
        isGameOver = true;
        // ככל שמנחשים בפחות ניסיונות - מקבלים יותר נקודות!
        const points = (MAX_ROWS - currentRow) * 20;
        saveGameResult("וורדל", points);
        showWordleMessage(`כל הכבוד! ניחשת את המילה "${secretWord}" וצברת ${points} נקודות!`, true);
        endWordle();
        return;
    }

    currentRow++;
    guessInput.value = "";

    // בדיקת הפסד (נגמרו 6 הניסיונות)
    if (currentRow === MAX_ROWS) {
        isGameOver = true;
        saveGameResult("וורדל", 0);
        showWordleMessage(`נגמרו הניסיונות! המילה הסודית הייתה: "${secretWord}".`, false);
        endWordle();
    }
});

// נעילת הטופס והצגת כפתור "משחק חדש"
function endWordle() {
    guessInput.disabled = true;
    guessBtn.disabled = true;
    restartBtn.style.display = "inline-block";
}

restartBtn.addEventListener("click", initGame);

// הפעלה ראשונית בטעינת העמוד
initGame();