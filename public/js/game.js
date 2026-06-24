'use strict';

// ── State ──────────────────────────────────────────────────────────────────
const state = {
  board: Array(9).fill(null),
  currentPlayer: 'X',
  gameOver: false,
  scores: { X: 0, O: 0, draw: 0 }
};

const WIN_LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

// ── DOM refs ───────────────────────────────────────────────────────────────
const cells        = document.querySelectorAll('.cell');
const statusText   = document.getElementById('status-text');
const statusDot    = document.getElementById('status-indicator');
const scoreX       = document.getElementById('score-x');
const scoreO       = document.getElementById('score-o');
const scoreDraw    = document.getElementById('score-draw');
const resetBtn     = document.getElementById('reset-btn');
const clearBtn     = document.getElementById('clear-scores-btn');
const overlay      = document.getElementById('overlay');
const overlayIcon  = document.getElementById('overlay-icon');
const overlayTitle = document.getElementById('overlay-title');
const overlaySub   = document.getElementById('overlay-sub');
const overlayBtn   = document.getElementById('overlay-btn');

// ── Core logic ─────────────────────────────────────────────────────────────
function checkWinner(board) {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { player: board[a], line: [a, b, c] };
    }
  }
  return null;
}

function handleMove(index) {
  if (state.gameOver || state.board[index]) return;

  // Optimistic UI update
  state.board[index] = state.currentPlayer;
  renderCell(index, state.currentPlayer);

  // Check result
  const winner = checkWinner(state.board);
  const isDraw = !winner && state.board.every(Boolean);

  if (winner) {
    endGame({ winner: winner.player, line: winner.line });
  } else if (isDraw) {
    endGame({ isDraw: true });
  } else {
    state.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
    updateStatus();
  }

  // Also validate via server (fire-and-forget for integrity)
  validateWithServer(index);
}

async function validateWithServer(index) {
  try {
    await fetch('/api/move', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        board: state.board,
        index,
        player: state.board[index]
      })
    });
  } catch {
    // Server validation is secondary; game continues client-side
  }
}

function endGame({ winner, line, isDraw }) {
  state.gameOver = true;

  if (winner) {
    state.scores[winner]++;
    highlightWinLine(line);
    showOverlay(winner, false);
  } else {
    state.scores.draw++;
    showOverlay(null, true);
  }

  updateScoreboard();
  disableAllCells();
  statusDot.className = 'status-indicator game-over';
  statusText.textContent = winner ? `Player ${winner} wins!` : "It's a draw!";
}

function resetRound() {
  state.board.fill(null);
  state.currentPlayer = 'X';
  state.gameOver = false;

  cells.forEach(cell => {
    cell.textContent = '';
    cell.className = 'cell';
    cell.disabled = false;
    cell.setAttribute('aria-label', `Cell ${Number(cell.dataset.index) + 1}`);
  });

  hideOverlay();
  updateStatus();
}

function clearScores() {
  state.scores = { X: 0, O: 0, draw: 0 };
  updateScoreboard();
  resetRound();
}

// ── Rendering ──────────────────────────────────────────────────────────────
function renderCell(index, player) {
  const cell = cells[index];
  cell.textContent = player;
  cell.classList.add(player.toLowerCase(), 'pop');
  cell.disabled = true;
  cell.setAttribute('aria-label', `Cell ${index + 1}: ${player}`);
  cell.setAttribute('aria-pressed', 'true');
}

function highlightWinLine(line) {
  line.forEach(i => {
    cells[i].classList.add('winner-cell');
  });
}

function disableAllCells() {
  cells.forEach(cell => (cell.disabled = true));
}

function updateStatus() {
  statusText.textContent = `Player ${state.currentPlayer}'s turn`;
  statusDot.className = 'status-indicator' +
    (state.currentPlayer === 'O' ? ' o-turn' : '');
}

function updateScoreboard() {
  scoreX.textContent = state.scores.X;
  scoreO.textContent = state.scores.O;
  scoreDraw.textContent = state.scores.draw;
}

// ── Overlay ────────────────────────────────────────────────────────────────
function showOverlay(winner, isDraw) {
  overlay.setAttribute('aria-hidden', 'false');
  overlay.classList.add('visible');

  if (isDraw) {
    overlayIcon.textContent = '🤝';
    overlayIcon.className = 'overlay-icon draw';
    overlayTitle.textContent = "It's a Draw!";
    overlaySub.textContent = 'Neck and neck — try again.';
  } else {
    overlayIcon.textContent = winner;
    overlayIcon.className = `overlay-icon ${winner.toLowerCase()}`;
    overlayTitle.textContent = `Player ${winner} Wins!`;
    overlaySub.textContent = 'Well played. Ready for a rematch?';
  }
}

function hideOverlay() {
  overlay.classList.remove('visible');
  overlay.setAttribute('aria-hidden', 'true');
}

// ── Event listeners ────────────────────────────────────────────────────────
cells.forEach(cell => {
  cell.addEventListener('click', () => handleMove(Number(cell.dataset.index)));

  // Keyboard: Space/Enter triggers click
  cell.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      cell.click();
    }
  });
});

resetBtn.addEventListener('click', resetRound);
clearBtn.addEventListener('click', clearScores);
overlayBtn.addEventListener('click', resetRound);

// Close overlay on backdrop click
overlay.addEventListener('click', e => {
  if (e.target === overlay) resetRound();
});

// Keyboard: Escape closes overlay
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && state.gameOver) resetRound();
});

// ── Init ───────────────────────────────────────────────────────────────────
updateStatus();
updateScoreboard();
