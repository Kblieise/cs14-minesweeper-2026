// 1. Моделювання даних (Data Layer)

// Глобальний об'єкт стану гри
let gameState = {
    rows: 10,
    cols: 10,
    minesCount: 15,
    status: 'process', // 'process', 'win', 'lose'
    gameTime: 0,
    timerId: null
};

// Двовимірний масив для зберігання клітинок
let field = []; 

// 2. Генерація поля та мін

function generateField(rows, cols, minesCount) {
    // Очищаємо поле перед новою грою
    field = [];
    
    // Крок 1: Ініціалізація порожньої сітки
    for (let r = 0; r < rows; r++) {
        let rowArray = [];
        for (let c = 0; c < cols; c++) {
            rowArray.push({
                type: 'empty',
                neighborMines: 0,
                state: 'closed' // 'closed', 'opened', 'flagged'
            });
        }
        field.push(rowArray);
    }

    // Крок 2: Розстановка мін випадковим чином
    let placedMines = 0;
    while (placedMines < minesCount) {
        let r = Math.floor(Math.random() * rows);
        let c = Math.floor(Math.random() * cols);
        
        // Перевіряємо, щоб не поставити міну туди, де вона вже є
        if (field[r][c].type !== 'mine') {
            field[r][c].type = 'mine';
            placedMines++;
        }
    }

    // Після розстановки мін одразу рахуємо сусідів для кожної порожньої клітинки
    countNeighbourMines();
}

// 3. Алгоритмічна частина (Business Logic)

function countNeighbourMines() {
    for (let r = 0; r < gameState.rows; r++) {
        for (let c = 0; c < gameState.cols; c++) {
            // Якщо в клітинці міна, їй не потрібно рахувати сусідів
            if (field[r][c].type === 'mine') continue;

            let count = 0;
            // Перевіряємо всі 8 сусідніх клітинок навколо поточної
            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    let neighborRow = r + i;
                    let neighborCol = c + j;

                    // Перевіряємо, чи не виходимо ми за межі ігрового поля
                    if (neighborRow >= 0 && neighborRow < gameState.rows && 
                        neighborCol >= 0 && neighborCol < gameState.cols) {
                        
                        if (field[neighborRow][neighborCol].type === 'mine') {
                            count++;
                        }
                    }
                }
            }
            field[r][c].neighborMines = count;
        }
    }
}

function openCell(row, col) {
    // Базова перевірка, щоб не вийти за межі масиву (важливо для рекурсії)
    if (row < 0 || row >= gameState.rows || col < 0 || col >= gameState.cols) return;
    
    let cell = field[row][col];

    // Якщо клітинка вже відкрита або має прапорець — ігноруємо клік
    if (cell.state === 'opened' || cell.state === 'flagged') return;

    // Якщо натрапили на міну — поразка
    if (cell.type === 'mine') {
        cell.state = 'opened';
        gameState.status = 'lose';
        clearInterval(gameState.timerId); // Зупиняємо таймер
        return;
    }

    // Відкриваємо звичайну клітинку
    cell.state = 'opened';

    // РЕКУРСІЯ: Якщо порожня клітинка (0 мін навколо), автоматично відкриваємо сусідів
    if (cell.neighborMines === 0) {
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                // Викликаємо цю ж функцію для сусідніх координат
                openCell(row + i, col + j); 
            }
        }
    }
}

// 4. Інтерактив та таймер

function toggleFlag(row, col) {
    let cell = field[row][col];
    
    // На відкриту клітинку прапорець ставити не можна
    if (cell.state === 'opened') return;

    // Перемикаємо стан
    if (cell.state === 'closed') {
        cell.state = 'flagged';
    } else if (cell.state === 'flagged') {
        cell.state = 'closed';
    }
}

// Додаткова функція для запуску таймера
function startGameTimer() {
    // Очищаємо попередній таймер, якщо він був
    if (gameState.timerId) clearInterval(gameState.timerId);
    
    gameState.gameTime = 0;
    gameState.timerId = setInterval(() => {
        gameState.gameTime++;
    }, 1000);
}