# 🎮 Tic Tac Toe — Node.js + Express

A fully responsive Tic Tac Toe game built with Node.js, Express, HTML, CSS, and vanilla JavaScript.

## Features

- 🎯 Two-player local gameplay (X vs O)
- 📊 Live scoreboard with win/draw tracking
- ✨ Smooth animations and win highlighting
- 📱 Fully responsive (mobile, tablet, desktop)
- ♿ Keyboard accessible + ARIA labels
- 🌙 Dark theme with glowing player colors
- 🖥️ Server-side move validation via Express API
- ⚡ No build tools required

## Getting Started

### Prerequisites
- Node.js v16 or higher
- npm

### Installation

```bash
# Install dependencies
npm install

# Start the server
npm start
```

Open your browser at: **http://localhost:3000**

### Development (with auto-reload)

```bash
npm run dev
```

## Project Structure

```
tictactoe/
├── server.js           # Express server + API routes
├── package.json
├── views/
│   └── index.html      # Main HTML page
└── public/
    ├── css/
    │   └── style.css   # All styles (responsive, animations)
    └── js/
        └── game.js     # Game logic (client-side)
```

## API Endpoints

| Method | Route        | Description               |
|--------|-------------|---------------------------|
| GET    | `/`          | Serve the game page       |
| POST   | `/api/move`  | Validate a move server-side |
| POST   | `/api/reset` | Reset board state          |

## How to Play

1. Players take turns clicking cells
2. First to get 3 in a row (horizontal, vertical, diagonal) wins
3. Click **New Round** to start fresh
4. Click **Clear Scores** to reset the scoreboard
