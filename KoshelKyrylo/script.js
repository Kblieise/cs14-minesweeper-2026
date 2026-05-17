const gameState = {
    rows: 10,
    cols: 10,
    minesCount: 15,
    status: 'process',
    gameTime: 0,
    timerId: null,
    board: [], 
    firstClick: true 
  };
  
  const boardElement = document.getElementById('gameBoard');
  const timerElement = document.getElementById('timer');
  const flagsElement = document.getElementById('flags');
  const messageElement = document.getElementById('game-message');
  const restartBtn = document.getElementById('restart-btn');
    
  function initGame() {
    gameState.status = 'process';
    gameState.gameTime = 0;
    gameState.firstClick = true;
    if (gameState.timerId) clearInterval(gameState.timerId);
    gameState.timerId = null;
  
    timerElement.textContent = '000';
    flagsElement.textContent = String(gameState.minesCount).padStart(3, '0');
    messageElement.textContent = '';
    restartBtn.textContent = 'Нова гра';
  
    boardElement.style.gridTemplateColumns = `repeat(${gameState.cols}, 1fr)`;
  
    generateEmptyField(gameState.rows, gameState.cols);
    render();
  }
  
  function generateEmptyField(rows, cols) {
    gameState.board = [];
    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        row.push({
          type: 'empty',
          state: 'closed',
          neighborMines: 0
        });
      }
      gameState.board.push(row);
    }
  }
  
  function placeMines(startRow, startCol) {
    let minesPlaced = 0;
    
    while (minesPlaced < gameState.minesCount) {
      const randomRow = Math.floor(Math.random() * gameState.rows);
      const randomCol = Math.floor(Math.random() * gameState.cols);
  
      const isTooClose = Math.abs(randomRow - startRow) <= 1 && Math.abs(randomCol - startCol) <= 1;
  
      if (gameState.board[randomRow][randomCol].type !== 'mine' && !isTooClose) {
        gameState.board[randomRow][randomCol].type = 'mine';
        minesPlaced++;
      }
    }
  
    countNeighbourMines();
  }
  
  function countNeighbourMines() {
    for (let r = 0; r < gameState.rows; r++) {
      for (let c = 0; c < gameState.cols; c++) {
        if (gameState.board[r][c].type === 'mine') continue;
  
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
  
            if (nr >= 0 && nr < gameState.rows && nc >= 0 && nc < gameState.cols) {
              if (gameState.board[nr][nc].type === 'mine') {
                count++;
              }
            }
          }
        }
        gameState.board[r][c].neighborMines = count;
      }
    }
  }
  
  function openCell(row, col) {
    if (gameState.status !== 'process') return;
    if (row < 0 || row >= gameState.rows || col < 0 || col >= gameState.cols) return;
  
    const cell = gameState.board[row][col];
    if (cell.state === 'opened' || cell.state === 'flagged') return;
  
    if (gameState.firstClick) {
      gameState.firstClick = false;
      placeMines(row, col);
      startTimer();
    }
  
    if (cell.type === 'mine') {
      cell.state = 'opened';
      endGame('lose', row, col);
      return;
    }
  
    cell.state = 'opened';
  
    if (cell.neighborMines === 0) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          openCell(row + dr, col + dc);
        }
      }
    }
  }
  
  function toggleFlag(row, col) {
    if (gameState.status !== 'process') return;
    
    const cell = gameState.board[row][col];
    if (cell.state === 'opened') return;
  
    if (cell.state === 'closed') {
      cell.state = 'flagged';
    } else if (cell.state === 'flagged') {
      cell.state = 'closed';
    }
  
    updateFlagsCounter();
  }
  
  function checkWinCondition() {
    let closedEmptyCells = 0;
  
    for (let r = 0; r < gameState.rows; r++) {
      for (let c = 0; c < gameState.cols; c++) {
        const cell = gameState.board[r][c];
        if (cell.type === 'empty' && cell.state !== 'opened') {
          closedEmptyCells++;
        }
      }
    }
  
    if (closedEmptyCells === 0) {
      endGame('win');
    }
  }
  
  function endGame(result, explodedRow = null, explodedCol = null) {
    gameState.status = result;
    clearInterval(gameState.timerId);
  
    for (let r = 0; r < gameState.rows; r++) {
      for (let c = 0; c < gameState.cols; c++) {
        const cell = gameState.board[r][c];
        if (cell.type === 'mine' && cell.state !== 'flagged') {
          cell.state = 'opened';
        }
      }
    }
  
    if (result === 'win') {
      messageElement.textContent = 'Вітаємо! Ви перемогли!';
      messageElement.style.color = '#16a34a';
    } else {
      messageElement.textContent = 'Гра закінчена. Ви підірвалися!';
      messageElement.style.color = '#dc2626';
      
      if (explodedRow !== null && explodedCol !== null) {
        gameState.board[explodedRow][explodedCol].isExploded = true;
      }
    }
  }
  
  function startTimer() {
    gameState.timerId = setInterval(() => {
      gameState.gameTime++;
      timerElement.textContent = String(gameState.gameTime).padStart(3, '0');
      if (gameState.gameTime >= 999) clearInterval(gameState.timerId);
    }, 1000);
  }
  
  function updateFlagsCounter() {
    let flaggedCount = 0;
    for (let r = 0; r < gameState.rows; r++) {
      for (let c = 0; c < gameState.cols; c++) {
        if (gameState.board[r][c].state === 'flagged') flaggedCount++;
      }
    }
    const remainingFlags = gameState.minesCount - flaggedCount;
    flagsElement.textContent = String(Math.max(0, remainingFlags)).padStart(3, '0');
  }
  
  function render() {
    boardElement.innerHTML = ''; 
  
    for (let r = 0; r < gameState.rows; r++) {
      for (let c = 0; c < gameState.cols; c++) {
        const cellData = gameState.board[r][c];
        const cellButton = document.createElement('div');
        
        cellButton.classList.add('cell');
        cellButton.setAttribute('role', 'gridcell');
        
        if (cellData.state === 'opened') {
          cellButton.classList.add('open');
          
          if (cellData.type === 'mine') {
            if (cellData.isExploded) {
              cellButton.classList.add('mine', 'exploded');
              cellButton.textContent = '💥';
            } else {
              cellButton.classList.add('mine');
              cellButton.textContent = '💣';
            }
          } else if (cellData.neighborMines > 0) {
            cellButton.classList.add(`n${cellData.neighborMines}`);
            cellButton.textContent = cellData.neighborMines;
          }
        } else if (cellData.state === 'flagged') {
          cellButton.classList.add('flag');
          cellButton.textContent = '🚩';
  
          if (gameState.status === 'lose') {
            if (cellData.type === 'mine') {
              cellButton.classList.add('correct');
            } else {
              cellButton.classList.add('wrong');
            }
          }
        }
  
        cellButton.addEventListener('click', () => {
          openCell(r, c);
          if (gameState.status === 'process') {
            checkWinCondition();
          }
          render();
        });
  
        cellButton.addEventListener('contextmenu', (e) => {
          e.preventDefault(); 
          toggleFlag(r, c);
          render();
        });
  
        boardElement.appendChild(cellButton);
      }
    }
  }
  
  restartBtn.addEventListener('click', initGame);
  document.addEventListener('DOMContentLoaded', initGame);