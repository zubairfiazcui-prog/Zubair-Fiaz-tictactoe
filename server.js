const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Game state (in-memory, per session via client)
// All game logic is handled client-side; server just serves the app

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// API: Validate a move (server-side validation example)
app.post('/api/move', (req, res) => {
  const { board, index, player } = req.body;

  if (!board || index === undefined || !player) {
    return res.status(400).json({ error: 'Invalid request data' });
  }

  if (index < 0 || index > 8) {
    return res.status(400).json({ error: 'Invalid cell index' });
  }

  if (board[index] !== null) {
    return res.status(400).json({ error: 'Cell already occupied' });
  }

  const newBoard = [...board];
  newBoard[index] = player;

  const winner = checkWinner(newBoard);
  const isDraw = !winner && newBoard.every(cell => cell !== null);

  res.json({
    board: newBoard,
    winner,
    isDraw,
    nextPlayer: player === 'X' ? 'O' : 'X'
  });
});

// API: Reset game
app.post('/api/reset', (req, res) => {
  res.json({
    board: Array(9).fill(null),
    currentPlayer: 'X',
    winner: null,
    isDraw: false
  });
});

function checkWinner(board) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
    [0, 4, 8], [2, 4, 6]              // diagonals
  ];

  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { player: board[a], line: [a, b, c] };
    }
  }
  return null;
}

app.listen(PORT, () => {
  console.log(`🎮 Tic Tac Toe running at http://localhost:${PORT}`);
});
