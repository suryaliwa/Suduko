document.addEventListener('DOMContentLoaded', () => {
    const logic = new SudokuLogic();
    let currentPuzzle = [];
    let currentSolution = [];
    let timerInterval = null;
    let secondsElapsed = 0;
    let hintsUsed = 0;
    let gameActive = false;

    // DOM Elements
    const boardEl = document.getElementById('sudoku-board');
    const trackerGridEl = document.getElementById('tracker-grid');
    const leaderboardListEl = document.getElementById('leaderboard-list');
    const newGameBtn = document.getElementById('new-game-btn');
    const hintBtn = document.getElementById('hint-btn');
    const checkBtn = document.getElementById('check-btn');
    const difficultySelect = document.getElementById('difficulty');
    const timeDisplay = document.getElementById('time-display');
    const themeToggle = document.getElementById('theme-toggle');
    const messageContainer = document.getElementById('message-container');

    // Initialize Theme
    if (localStorage.getItem('theme') === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
    }

    themeToggle.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (isDark) {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
        }
    });

    function initBoard() {
        boardEl.innerHTML = '';
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const input = document.createElement('input');
                input.type = 'number';
                input.min = 1;
                input.max = 9;
                input.className = 'cell';
                input.dataset.row = r;
                input.dataset.col = c;
                
                // Add thicker borders for 3x3 grids via CSS classes
                if (r === 2 || r === 5) input.classList.add('cell-row-3');
                
                // Alternating 3x3 background colors
                const isAlt = (Math.floor(r / 3) + Math.floor(c / 3)) % 2 !== 0;
                if (isAlt) input.classList.add('alt-bg');

                input.addEventListener('input', handleCellInput);
                input.addEventListener('focus', () => input.classList.remove('error'));
                boardEl.appendChild(input);
            }
        }
        initTracker();
        updateLeaderboard();
    }

    function initTracker() {
        trackerGridEl.innerHTML = '';
        for (let i = 1; i <= 9; i++) {
            const div = document.createElement('div');
            div.className = 'tracker-item';
            div.id = `tracker-${i}`;
            div.innerText = i;
            trackerGridEl.appendChild(div);
        }
    }

    function startNewGame() {
        const difficulty = difficultySelect.value;
        const generated = logic.generatePuzzle(difficulty);
        currentPuzzle = generated.puzzle;
        currentSolution = generated.solution;
        
        hintsUsed = 0;
        gameActive = true;
        hideMessage();
        
        // Reset and populate DOM
        const inputs = document.querySelectorAll('.cell');
        inputs.forEach(input => {
            const r = parseInt(input.dataset.row);
            const c = parseInt(input.dataset.col);
            const val = currentPuzzle[r][c];
            
            input.classList.remove('error', 'locked');
            if (val !== 0) {
                input.value = val;
                input.readOnly = true;
                input.classList.add('locked');
            } else {
                input.value = '';
                input.readOnly = false;
            }
        });

        startTimer();
        updateNumberTracker();
    }

    function startTimer() {
        clearInterval(timerInterval);
        secondsElapsed = 0;
        updateTimeDisplay();
        timerInterval = setInterval(() => {
            secondsElapsed++;
            updateTimeDisplay();
        }, 1000);
    }

    function updateTimeDisplay() {
        const m = Math.floor(secondsElapsed / 60).toString().padStart(2, '0');
        const s = (secondsElapsed % 60).toString().padStart(2, '0');
        timeDisplay.innerText = `${m}:${s}`;
    }

    function formatTime(seconds) {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    }

    function handleCellInput(e) {
        if (!gameActive) return;
        const input = e.target;
        const val = input.value;
        
        if (val.length > 1) {
            input.value = val.slice(-1);
        }
        if (val === '0') {
            input.value = '';
        }

        input.classList.remove('error');
        updateNumberTracker();
        checkWinCondition();
    }

    function checkBoard() {
        if (!gameActive) return;
        let hasError = false;
        const inputs = document.querySelectorAll('.cell');
        
        inputs.forEach(input => {
            if (input.readOnly) return;
            const r = parseInt(input.dataset.row);
            const c = parseInt(input.dataset.col);
            const val = parseInt(input.value);
            
            if (val && val !== currentSolution[r][c]) {
                input.classList.add('error');
                hasError = true;
            }
        });

        if (!hasError) {
            showMessage("All current entries are correct!", false);
        } else {
            showMessage("Found some errors. Keep trying!", true);
        }
    }

    function useHint() {
        if (!gameActive) return;
        const emptyCells = [];
        const inputs = document.querySelectorAll('.cell');
        
        inputs.forEach(input => {
            if (!input.readOnly && !input.value) {
                emptyCells.push(input);
            }
        });

        if (emptyCells.length === 0) return;

        const randomInput = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        const r = parseInt(randomInput.dataset.row);
        const c = parseInt(randomInput.dataset.col);
        
        randomInput.value = currentSolution[r][c];
        randomInput.readOnly = true;
        randomInput.classList.add('locked');
        hintsUsed++;
        
        updateNumberTracker();
        checkWinCondition();
    }

    function updateNumberTracker() {
        const counts = Array(10).fill(0);
        document.querySelectorAll('.cell').forEach(input => {
            const val = parseInt(input.value);
            if (val >= 1 && val <= 9) {
                counts[val]++;
            }
        });

        for (let i = 1; i <= 9; i++) {
            const trackerItem = document.getElementById(`tracker-${i}`);
            if (counts[i] === 9) {
                trackerItem.classList.add('completed');
            } else {
                trackerItem.classList.remove('completed');
            }
        }
    }

    function checkWinCondition() {
        const inputs = document.querySelectorAll('.cell');
        let isComplete = true;
        let isCorrect = true;

        inputs.forEach(input => {
            const r = parseInt(input.dataset.row);
            const c = parseInt(input.dataset.col);
            const val = parseInt(input.value);

            if (!val) {
                isComplete = false;
            } else if (val !== currentSolution[r][c]) {
                isCorrect = false;
            }
        });

        if (isComplete && isCorrect) {
            gameActive = false;
            clearInterval(timerInterval);
            showMessage(`Congratulations! You solved it in ${formatTime(secondsElapsed)}!`, false);
            saveScore();
        }
    }

    function showMessage(msg, isError) {
        messageContainer.innerText = msg;
        messageContainer.classList.remove('hidden', 'success', 'error-msg');
        if (isError) {
            messageContainer.style.color = 'var(--error-color)';
        } else {
            messageContainer.classList.add('success');
            messageContainer.style.color = 'inherit';
        }
        
        setTimeout(() => hideMessage(), 4000);
    }

    function hideMessage() {
        messageContainer.classList.add('hidden');
    }

    function saveScore() {
        const name = prompt("You made it! Enter your name for the leaderboard:", "Player");
        if (!name) return;

        const score = {
            name: name,
            time: secondsElapsed,
            difficulty: difficultySelect.value,
            hints: hintsUsed,
            date: new Date().toISOString()
        };

        let scores = JSON.parse(localStorage.getItem('sudokuScores') || '[]');
        scores.push(score);
        
        // Sort by time
        scores.sort((a, b) => a.time - b.time);
        // Keep top 10
        scores = scores.slice(0, 10);
        
        localStorage.setItem('sudokuScores', JSON.stringify(scores));
        updateLeaderboard();
    }

    function updateLeaderboard() {
        const scores = JSON.parse(localStorage.getItem('sudokuScores') || '[]');
        leaderboardListEl.innerHTML = '';
        
        if (scores.length === 0) {
            leaderboardListEl.innerHTML = '<li>No scores yet!</li>';
            return;
        }

        scores.forEach((s, i) => {
            const li = document.createElement('li');
            const difStr = s.difficulty.charAt(0).toUpperCase() + s.difficulty.slice(1);
            li.innerHTML = `
                <span><strong>#${i + 1}</strong> ${s.name} (${difStr})</span>
                <span>${formatTime(s.time)} ${s.hints > 0 ? `(Hints: ${s.hints})` : ''}</span>
            `;
            leaderboardListEl.appendChild(li);
        });
    }

    // Event Listeners
    newGameBtn.addEventListener('click', startNewGame);
    hintBtn.addEventListener('click', useHint);
    checkBtn.addEventListener('click', checkBoard);

    // Initial Setup
    initBoard();
    startNewGame();
});
