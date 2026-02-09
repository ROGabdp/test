const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreElement = document.getElementById('final-score-value');

// Game constants
const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;
const GAME_SPEED = 100; // milliseconds

// Game state
let score = 0;
let highScore = localStorage.getItem('snake-high-score') || 0;
let snake = [];
let food = { x: 0, y: 0 };
let dx = 0;
let dy = 0;
let gameLoopId;
let isGameRunning = false;

highScoreElement.textContent = highScore;

// Initialize game
function initGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    score = 0;
    dx = 1;
    dy = 0;
    scoreElement.textContent = score;
    createFood();
    isGameRunning = true;
    
    if (gameLoopId) clearInterval(gameLoopId);
    gameLoopId = setInterval(gameLoop, GAME_SPEED);
    
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
}

// Main game loop
function gameLoop() {
    if (!isGameRunning) return;
    
    update();
    draw();
}

// Update game state
function update() {
    // Move snake head
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Check collision with walls
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
        gameOver();
        return;
    }

    // Check collision with self
    for (let i = 0; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    // Check collision with food
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        createFood();
        // Increase speed slightly or add other mechanics here
    } else {
        snake.pop();
    }
}

// Draw game objects
function draw() {
    // Clear canvas
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'; // Trail effect
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Food
    ctx.fillStyle = '#ff0055';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff0055';
    ctx.beginPath();
    ctx.arc(
        food.x * GRID_SIZE + GRID_SIZE / 2, 
        food.y * GRID_SIZE + GRID_SIZE / 2, 
        GRID_SIZE / 2 - 2, 
        0, 
        Math.PI * 2
    );
    ctx.fill();

    // Draw Snake
    snake.forEach((segment, index) => {
        // Gradient color for snake
        const isHead = index === 0;
        ctx.fillStyle = isHead ? '#00ff88' : '#00cc6a';
        ctx.shadowBlur = isHead ? 20 : 10;
        ctx.shadowColor = '#00ff88';

        if (isHead) {
            // Draw head with eyes
            ctx.fillRect(segment.x * GRID_SIZE, segment.y * GRID_SIZE, GRID_SIZE - 2, GRID_SIZE - 2);
            
            // Eyes
            ctx.fillStyle = '#000';
            ctx.shadowBlur = 0;
            const eyeSize = 3;
            const eyeOffset = 5;
            
            // Simple logic to place eyes based on direction
            let lx = segment.x * GRID_SIZE + eyeOffset;
            let ly = segment.y * GRID_SIZE + eyeOffset;
            let rx = segment.x * GRID_SIZE + GRID_SIZE - eyeOffset - eyeSize;
            let ry = segment.y * GRID_SIZE + eyeOffset;

            // Adjust eyes for direction can be added for more detail
             
            ctx.fillRect(lx, ly, eyeSize, eyeSize);
            ctx.fillRect(rx, ry, eyeSize, eyeSize);

        } else {
            ctx.fillRect(segment.x * GRID_SIZE, segment.y * GRID_SIZE, GRID_SIZE - 2, GRID_SIZE - 2);
        }
    });

    ctx.shadowBlur = 0; // Reset shadow
}

function createFood() {
    food = {
        x: Math.floor(Math.random() * TILE_COUNT),
        y: Math.floor(Math.random() * TILE_COUNT)
    };

    // Make sure food doesn't spawn on snake
    for (let segment of snake) {
        if (food.x === segment.x && food.y === segment.y) {
            createFood();
            return;
        }
    }
}

function gameOver() {
    isGameRunning = false;
    clearInterval(gameLoopId);
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snake-high-score', highScore);
        highScoreElement.textContent = highScore;
    }
    
    finalScoreElement.textContent = score;
    gameOverScreen.classList.remove('hidden');
    gameOverScreen.style.pointerEvents = 'auto'; // Re-enable clicks
    gameOverScreen.style.opacity = '1';
}

// Input handling
document.addEventListener('keydown', (e) => {
    // Prevent default scrolling for arrow keys
    if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
    }

    const goingUp = dy === -1;
    const goingDown = dy === 1;
    const goingRight = dx === 1;
    const goingLeft = dx === -1;

    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (!goingDown) { dx = 0; dy = -1; }
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (!goingUp) { dx = 0; dy = 1; }
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (!goingRight) { dx = -1; dy = 0; }
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (!goingLeft) { dx = 1; dy = 0; }
            break;
    }
});

startBtn.addEventListener('click', initGame);
restartBtn.addEventListener('click', initGame);
