// Tic-Tac-Toe Game Controller - No Line Drawing, Cell Highlighting Only
(function() {
    'use strict';

    console.log('🎮 Game Controller Loading...');

    // DOM Elements
    const board = document.getElementById('gameBoard');
    const cells = Array.from(board.querySelectorAll('.cell'));
    const gameStatus = document.getElementById('gameStatus');
    const humanWinsEl = document.getElementById('humanWins');
    const aiWinsEl = document.getElementById('aiWins');
    const drawsEl = document.getElementById('draws');
    const winRateEl = document.getElementById('winRate');
    const starterSelect = document.getElementById('starter');
    const difficultySelect = document.getElementById('difficulty');
    const newGameBtn = document.getElementById('newGame');
    const resetStatsBtn = document.getElementById('resetStats');

    // Game State
    const HUMAN = 'X';
    const AI = 'O';
    let gameBoard = Array(9).fill(null);
    let gameOver = false;
    let currentTurn = 'human';

    // Statistics
    let stats = {
        humanWins: 0,
        aiWins: 0,
        draws: 0
    };

    // AI Difficulty Configurations
    const AI_CONFIG = {
        easy: { maxDepth: 2, randomness: 0.4 },
        medium: { maxDepth: 4, randomness: 0.2 },
        hard: { maxDepth: 6, randomness: 0.1 },
        unbeatable: { maxDepth: 8, randomness: 0 }
    };

    function initGame() {
        console.log('🚀 Initializing game...');

        loadStats();
        updateStatsDisplay();
        setupEventListeners();
        startNewGame();

        console.log('✅ Game initialized!');
    }

    function setupEventListeners() {
        // Cell clicks
        cells.forEach((cell, index) => {
            cell.addEventListener('click', () => handleCellClick(index));
        });

        // Button clicks
        newGameBtn?.addEventListener('click', startNewGame);
        resetStatsBtn?.addEventListener('click', resetStats);

        console.log('📱 Event listeners set up');
    }

    function startNewGame() {
        console.log('🎮 Starting new game...');

        gameBoard = Array(9).fill(null);
        gameOver = false;

        updateBoard();

        // Determine who starts
        if (starterSelect.value === 'human') {
            currentTurn = 'human';
            updateStatus('Your move! Click a square');
        } else {
            currentTurn = 'ai';
            updateStatus('AI is thinking...');
            // AI makes first move after delay
            setTimeout(() => {
                makeAIMove();
            }, 1000);
        }

        console.log('✅ New game started, turn:', currentTurn);
    }

    function handleCellClick(index) {
        console.log('👤 Human clicked cell:', index);

        if (gameOver || currentTurn !== 'human' || gameBoard[index]) {
            console.log('❌ Invalid move');
            return;
        }

        // Make human move
        gameBoard[index] = HUMAN;
        updateBoard();

        // Check if game ended
        const result = checkGameEnd();
        if (result) {
            endGame(result);
            return;
        }

        // Switch to AI turn
        currentTurn = 'ai';
        updateStatus('AI is thinking...');

        // AI makes move after delay
        setTimeout(() => {
            makeAIMove();
        }, 800);
    }

    function makeAIMove() {
        console.log('🤖 AI making move...');

        if (gameOver || currentTurn !== 'ai') {
            console.log('❌ AI move cancelled');
            return;
        }

        if (!window.TTT_AI) {
            console.error('❌ AI not loaded!');
            updateStatus('AI Error! Please refresh the page.');
            return;
        }

        try {
            const difficulty = difficultySelect.value;
            const config = AI_CONFIG[difficulty] || AI_CONFIG.medium;

            const move = window.TTT_AI.findBestMove(
                [...gameBoard], 
                AI, 
                HUMAN, 
                config.maxDepth, 
                config.randomness
            );

            console.log('🎯 AI chose move:', move);

            if (move !== undefined && move >= 0 && move < 9 && !gameBoard[move]) {
                gameBoard[move] = AI;
                updateBoard();

                // Check if game ended
                const result = checkGameEnd();
                if (result) {
                    endGame(result);
                    return;
                }

                // Switch back to human
                currentTurn = 'human';
                updateStatus('Your turn! Make your move');

            } else {
                console.error('❌ Invalid AI move:', move);
                updateStatus('AI Error! Please try again');
            }

        } catch (error) {
            console.error('❌ AI Error:', error);
            updateStatus('AI Error! Please refresh the page.');
        }
    }

    function checkGameEnd() {
        if (!window.TTT_AI) return null;

        console.log('🔍 Checking game end for board:', gameBoard);

        const result = window.TTT_AI.checkWinner(gameBoard);
        console.log('🔍 Winner check result:', result);

        return result.winner ? result : null;
    }

    function endGame(result) {
        console.log('🏁 Game ended:', result);

        gameOver = true;
        currentTurn = '';

        const { winner, line } = result;

        // Update statistics
        if (winner === HUMAN) {
            stats.humanWins++;
            updateStatus('🎉 You won! Great job!');
            highlightWinningCells(line, true);
        } else if (winner === AI) {
            stats.aiWins++;
            updateStatus('🤖 AI wins this round!');
            highlightWinningCells(line, false);
        } else if (winner === 'draw') {
            stats.draws++;
            updateStatus('🤝 It\'s a draw! Well played!');
        }

        // Save and update stats display
        saveStats();
        updateStatsDisplay();

        console.log('📊 Final stats:', stats);
    }

    // Highlight winning cells only (no line drawing)
    function highlightWinningCells(line, isPlayerWin) {
        if (!line || line.length !== 3) {
            console.log('❌ Cannot highlight cells:', { line });
            return;
        }

        console.log('🎨 Highlighting winning cells:', line);

        // Mark winning cells with appropriate class
        line.forEach(i => {
            if (cells[i]) {
                cells[i].classList.add(isPlayerWin ? 'winner' : 'loser');
            }
        });
    }

    function updateBoard() {
        cells.forEach((cell, index) => {
            const value = gameBoard[index];
            cell.textContent = value || '';
            cell.disabled = gameOver || !!value;

            // Remove all classes
            cell.classList.remove('x', 'o', 'winner', 'loser');

            // Add appropriate class
            if (value === HUMAN) {
                cell.classList.add('x');
            } else if (value === AI) {
                cell.classList.add('o');
            }
        });

        console.log('🔄 Board updated:', gameBoard);
    }

    function updateStatus(message) {
        if (gameStatus) {
            gameStatus.textContent = message;

            // Update status styling
            gameStatus.classList.remove('thinking', 'winner', 'loser');

            if (message.includes('thinking')) {
                gameStatus.classList.add('thinking');
            } else if (message.includes('won') || message.includes('🎉')) {
                gameStatus.classList.add('winner');
            } else if (message.includes('AI wins')) {
                gameStatus.classList.add('loser');
            }
        }

        console.log('📢 Status:', message);
    }

    function updateStatsDisplay() {
        if (humanWinsEl) humanWinsEl.textContent = stats.humanWins;
        if (aiWinsEl) aiWinsEl.textContent = stats.aiWins;
        if (drawsEl) drawsEl.textContent = stats.draws;

        // Calculate win rate
        const totalGames = stats.humanWins + stats.aiWins + stats.draws;
        const winRate = totalGames > 0 ? Math.round((stats.humanWins / totalGames) * 100) : 0;
        if (winRateEl) winRateEl.textContent = winRate + '%';

        console.log('📊 Stats displayed:', stats);
    }

    function saveStats() {
        try {
            localStorage.setItem('ttt-stats', JSON.stringify(stats));
            console.log('💾 Stats saved:', stats);
        } catch (e) {
            console.log('❌ Could not save stats');
        }
    }

    function loadStats() {
        try {
            const saved = localStorage.getItem('ttt-stats');
            if (saved) {
                const loadedStats = JSON.parse(saved);
                stats = { ...stats, ...loadedStats };
                console.log('📂 Stats loaded:', stats);
            }
        } catch (e) {
            console.log('❌ Could not load stats');
        }
    }

    function resetStats() {
        if (confirm('Reset all statistics? This cannot be undone!')) {
            stats = { humanWins: 0, aiWins: 0, draws: 0 };
            saveStats();
            updateStatsDisplay();
            console.log('🗑️ Stats reset');
        }
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initGame);
    } else {
        initGame();
    }

    // Export for debugging
    window.GameController = {
        gameBoard,
        stats,
        makeAIMove,
        startNewGame,
        checkGameEnd
    };

    console.log('✅ Game Controller loaded successfully!');

})();