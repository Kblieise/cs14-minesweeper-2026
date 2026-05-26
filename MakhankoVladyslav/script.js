// 1. Моделювання даних (Data Layer)
let gameState = {
    rows: 10,
    cols: 10,
    minesCount: 15,
    status: 'process', 
    gameTime: 0,
    timerId: null
};

let field = []; 

// 2. Генерація поля та мін
function generateField(rows, cols, minesCount) {
    field = [];
    for (let r = 0; r < rows; r++) {
        let rowArray = [];
        for (let c = 0; c < cols; c++) {
            rowArray.push({ type: 'empty', neighborMines: 0, state: 'closed' });
        }
        field.push(rowArray);
    }

    let placedMines = 0;
    while (placedMines < minesCount) {
        let r = Math.floor(Math.random() * rows);
        let c = Math.floor(Math.random() * cols);
        if (field[r][c].type !== 'mine') {
            field[r][c].type = 'mine';
            placedMines++;
        }
    }
    countNeighbourMines();
}

// 3. Алгоритмічна частина (Business Logic)
function countNeighbourMines() {
    for (let r = 0; r < gameState.rows; r++) {
        for (let c = 0; c < gameState.cols; c++) {
            if (field[r][c].type === 'mine') continue;
            let count = 0;
            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    let nRow = r + i;
                    let nCol = c + j;
                    if (nRow >= 0 && nRow < gameState.rows && nCol >= 0 && nCol < gameState.cols) {
                        if (field[nRow][nCol].type === 'mine') count++;
                    }
                }
            }
            field[r][c].neighborMines = count;
        }
    }
}

function openCell(row, col) {
    if (row < 0 || row >= gameState.rows || col < 0 || col >= gameState.cols) return;
    let cell = field[row][col];
    if (cell.state === 'opened' || cell.state === 'flagged') return;

    if (cell.type === 'mine') {
        cell.state = 'opened';
        gameState.status = 'lose';
        clearInterval(gameState.timerId); 
        return;
    }

    cell.state = 'opened';
    if (cell.neighborMines === 0) {
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                openCell(row + i, col + j); 
            }
        }
    }
}

function toggleFlag(row, col) {
    let cell = field[row][col];
    if (cell.state === 'opened') return;
    if (cell.state === 'closed') cell.state = 'flagged';
    else if (cell.state === 'flagged') cell.state = 'closed';
}

function checkWin() {
    if (gameState.status === 'lose') return;
    let openedCells = 0;
    for (let r = 0; r < gameState.rows; r++) {
        for (let c = 0; c < gameState.cols; c++) {
            if (field[r][c].state === 'opened') openedCells++;
        }
    }
    // Перемога: відкриті всі клітинки, окрім тих, де міни
    if (openedCells === (gameState.rows * gameState.cols) - gameState.minesCount) {
        gameState.status = 'win';
        clearInterval(gameState.timerId);
    }
}

// 4. Інтеграція з DOM (DOM Layer)

// Знаходимо HTML елементи за їх ID
const boardEl = document.getElementById('board');
const timerEl = document.getElementById('timer');
const flagsEl = document.getElementById('flags-count');
const restartBtn = document.getElementById('restart-btn');

// Функція для малювання поля на екрані
function renderBoard() {
    boardEl.innerHTML = ''; // Очищаємо старий HTML
    let flagsUsed = 0;

    // Створюємо CSS Grid динамічно під розмір поля
    boardEl.style.gridTemplateColumns = `repeat(${gameState.cols}, 30px)`;
    boardEl.style.gridTemplateRows = `repeat(${gameState.rows}, 30px)`;

    for (let r = 0; r < gameState.rows; r++) {
        for (let c = 0; c < gameState.cols; c++) {
            let cellData = field[r][c];
            let cellEl = document.createElement('div');
            cellEl.classList.add('cell');
            
            // Зберігаємо координати прямо в HTML елементі
            cellEl.dataset.row = r;
            cellEl.dataset.col = c;

            // Назначаємо класи залежно від стану
            if (cellData.state === 'closed') {
                cellEl.classList.add('closed');
            } 
            else if (cellData.state === 'flagged') {
                cellEl.classList.add('closed', 'flag');
                cellEl.innerText = '🚩';
                flagsUsed++;
            } 
            else if (cellData.state === 'opened') {
                cellEl.classList.add('open');
                if (cellData.type === 'mine') {
                    cellEl.innerText = '💣';
                    // Якщо програли, підсвічуємо міни червоним
                    if (gameState.status === 'lose') cellEl.classList.add('mine-clicked');
                } else if (cellData.neighborMines > 0) {
                    cellEl.classList.add(`number-${cellData.neighborMines}`);
                    cellEl.innerText = cellData.neighborMines;
                }
            }
            // Додаємо згенеровану клітинку на поле
            boardEl.appendChild(cellEl);
        }
    }

    // Оновлюємо інтерфейс
    flagsEl.innerText = String(gameState.minesCount - flagsUsed).padStart(3, '0');
    if (gameState.status === 'lose') restartBtn.innerText = '😵';
    else if (gameState.status === 'win') restartBtn.innerText = '😎';
    else restartBtn.innerText = '🙂';
}

// Запуск таймера
function startGameTimer() {
    if (gameState.timerId) clearInterval(gameState.timerId);
    gameState.gameTime = 0;
    gameState.timerId = setInterval(() => {
        gameState.gameTime++;
        timerEl.innerText = String(gameState.gameTime).padStart(3, '0');
    }, 1000);
}

// 5. Обробка подій (Event Listeners)

// Лівий клік по полю
boardEl.addEventListener('click', (e) => {
    if (gameState.status !== 'process') return; // Якщо гра закінчена, ігноруємо кліки
    
    // Шукаємо клітинку, по якій клікнули
    const cellEl = e.target.closest('.cell');
    if (!cellEl) return;

    // Запускаємо таймер при першому кліці
    if (gameState.gameTime === 0 && !gameState.timerId) startGameTimer();

    const r = parseInt(cellEl.dataset.row);
    const c = parseInt(cellEl.dataset.col);

    openCell(r, c);
    checkWin();
    renderBoard(); // Перемальовуємо поле після змін
});

// Правий клік (встановлення прапорця)
boardEl.addEventListener('contextmenu', (e) => {
    e.preventDefault(); // Блокуємо стандартне меню браузера
    if (gameState.status !== 'process') return;

    const cellEl = e.target.closest('.cell');
    if (!cellEl) return;

    const r = parseInt(cellEl.dataset.row);
    const c = parseInt(cellEl.dataset.col);

    toggleFlag(r, c);
    renderBoard();
});

// Клік по кнопці рестарту
restartBtn.addEventListener('click', () => {
    if (gameState.timerId) clearInterval(gameState.timerId);
    gameState.timerId = null;
    gameState.gameTime = 0;
    gameState.status = 'process';
    timerEl.innerText = '000';
    
    generateField(gameState.rows, gameState.cols, gameState.minesCount);
    renderBoard();
});

// Первинний запуск гри при відкритті сторінки
generateField(gameState.rows, gameState.cols, gameState.minesCount);
renderBoard();
