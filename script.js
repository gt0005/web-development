const sudokuGrid = document.getElementById("sudokuGrid");
const memoryBoard = document.getElementById("memoryBoard");
const overlay = document.getElementById("overlay");
const completionModal = document.getElementById("completionModal");
let timerInterval;
let seconds = 0;
let currentGame = null;

// =================== GENERAL UTILS ===================
function startTimer(displayId) {
  clearInterval(timerInterval);
  seconds = 0;
  const display = document.getElementById(displayId);
  timerInterval = setInterval(() => {
    seconds++;
    const m = String(Math.floor(seconds / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    display.textContent = `${m}:${s}`;
  }, 1000);
}
function stopTimer() {
  clearInterval(timerInterval);
}
function showCompletion(timeText) {
  document.getElementById("completionText").textContent = `You finished in ${timeText}`;
  overlay.style.display = "block";
  completionModal.style.display = "block";
}
document.getElementById("completionPlayAgain").onclick = () => {
  overlay.style.display = "none";
  completionModal.style.display = "none";
  if (currentGame === "sudoku") newGame();
  else if (currentGame === "memory") startNewMemory();
};
document.getElementById("completionBackHome").onclick = () => {
  overlay.style.display = "none";
  completionModal.style.display = "none";
  showGameSelection();
};

// =================== NAVIGATION ===================
function showGame(game) {
  currentGame = game;
  document.getElementById("gameSelection").style.display = "none";
  document.getElementById("backBtn").style.display = "inline-block";
  if (game === "sudoku") {
    document.getElementById("sudokuGame").style.display = "block";
    newGame();
  } else if (game === "memory") {
    document.getElementById("memoryGame").style.display = "block";
    startNewMemory();
  }
}
function showGameSelection() {
  document.getElementById("sudokuGame").style.display = "none";
  document.getElementById("memoryGame").style.display = "none";
  document.getElementById("gameSelection").style.display = "grid";
  document.getElementById("backBtn").style.display = "none";
  stopTimer();
}

// =================== SUDOKU ===================
function newGame() {
  sudokuGrid.innerHTML = "";
  const grid = Array(81).fill("");
  // Random fill for demo (not full sudoku)
  for (let i = 0; i < 15; i++) {
    const idx = Math.floor(Math.random() * 81);
    grid[idx] = Math.ceil(Math.random() * 9);
  }
  grid.forEach(val => {
    const input = document.createElement("input");
    input.maxLength = 1;
    if (val) {
      input.value = val;
      input.disabled = true;
      input.style.background = "#f1f4ff";
    }
    input.oninput = () => {
      if (!/^[1-9]?$/.test(input.value)) input.value = "";
      document.getElementById("moves").textContent =
        parseInt(document.getElementById("moves").textContent) + 1;
    };
    sudokuGrid.appendChild(input);
  });
  document.getElementById("moves").textContent = "0";
  startTimer("timer");
}
function clearBoard() {
  sudokuGrid.querySelectorAll("input:not([disabled])").forEach(inp => (inp.value = ""));
}
function validateSolution() {
  const allFilled = [...sudokuGrid.querySelectorAll("input")].every(i => i.value);
  if (!allFilled) {
    document.getElementById("validationResult").textContent = "❌ Incomplete!";
    return;
  }
  stopTimer();
  document.getElementById("validationResult").textContent = "✅ Great!";
  showCompletion(document.getElementById("timer").textContent);
}
function setDifficulty(lvl) {
  document.querySelectorAll(".difficulty-btn").forEach(b => b.classList.remove("active"));
  document.querySelector(`.difficulty-btn.${lvl}`).classList.add("active");
  document.getElementById("difficulty").textContent =
    lvl.charAt(0).toUpperCase() + lvl.slice(1);
  newGame();
}

// =================== MEMORY ===================
let firstCard = null, secondCard = null, lockBoard = false, matches = 0, moves = 0;

function startNewMemory() {
  const icons = ["🍎","🍌","🍉","🍇","🍒","🍓","🥝","🍋","🍊","🍍","🥑","🥥"];
  const cards = [...icons, ...icons].sort(() => Math.random() - 0.5);
  memoryBoard.innerHTML = "";
  cards.forEach(icon => {
    const card = document.createElement("div");
    card.className = "memory-card";
    card.dataset.icon = icon;
    card.onclick = () => flipCard(card);
    memoryBoard.appendChild(card);
  });
  matches = moves = 0;
  document.getElementById("memoryMoves").textContent = "0";
  document.getElementById("memoryMatches").textContent = "0";
  startTimer("memoryTimer");
}
function flipCard(card) {
  if (lockBoard || card.classList.contains("flipped")) return;
  card.textContent = card.dataset.icon;
  card.classList.add("flipped");
  if (!firstCard) {
    firstCard = card;
    return;
  }
  secondCard = card;
  moves++;
  document.getElementById("memoryMoves").textContent = moves;
  checkMatch();
}
function checkMatch() {
  if (firstCard.dataset.icon === secondCard.dataset.icon) {
    matches++;
    document.getElementById("memoryMatches").textContent = matches;
    resetFlip();
    if (matches === 12) {
      stopTimer();
      showCompletion(document.getElementById("memoryTimer").textContent);
    }
  } else {
    lockBoard = true;
    setTimeout(() => {
      firstCard.textContent = "";
      secondCard.textContent = "";
      firstCard.classList.remove("flipped");
      secondCard.classList.remove("flipped");
      resetFlip();
    }, 700);
  }
}
function resetFlip() {
  [firstCard, secondCard, lockBoard] = [null, null, false];
}
function shuffleMemory() {
  startNewMemory();
}
function showMemorySolution() {
  memoryBoard.querySelectorAll(".memory-card").forEach(c => {
    c.textContent = c.dataset.icon;
    c.classList.add("flipped");
  });
  stopTimer();
}
// Show main container on load
window.addEventListener("DOMContentLoaded", () => {
  document.getElementById("mainContainer").style.display = "block";
});