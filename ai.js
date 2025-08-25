// Fixed Tic-Tac-Toe AI with Better Game State Checking
(function() {
    'use strict';

    console.log('🤖 AI Loading...');

    // Winning combinations
    const WINNING_LINES = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
        [0, 4, 8], [2, 4, 6]             // Diagonals
    ];

    function checkWinner(board) {
        console.log('🔍 AI checking winner for board:', board);

        // Check all winning lines
        for (const [a, b, c] of WINNING_LINES) {
            const cellA = board[a];
            const cellB = board[b]; 
            const cellC = board[c];

            // Check if all three cells have the same non-empty value
            if (cellA && cellA === cellB && cellA === cellC) {
                console.log('🏆 Winner found:', cellA, 'on line:', [a, b, c]);
                return { winner: cellA, line: [a, b, c] };
            }
        }

        // Check for draw - all cells filled and no winner
        const filledCells = board.filter(cell => cell !== null && cell !== undefined && cell !== '').length;
        if (filledCells === 9) {
            console.log('🤝 Draw detected - all 9 cells filled');
            return { winner: 'draw', line: [] };
        }

        // Game continues
        console.log('⏳ Game continues - filled cells:', filledCells);
        return { winner: null, line: [] };
    }

    function getEmptySquares(board) {
        const empty = [];
        for (let i = 0; i < 9; i++) {
            const cell = board[i];
            if (!cell || cell === null || cell === undefined || cell === '') {
                empty.push(i);
            }
        }
        console.log('📍 Empty squares:', empty);
        return empty;
    }

    function findBestMove(board, aiPlayer, humanPlayer, maxDepth = 4, randomness = 0) {
        console.log('🎯 AI finding best move...');
        console.log('📊 Current board:', board);
        console.log('🎲 Difficulty - Max depth:', maxDepth, 'Randomness:', randomness);

        const emptySquares = getEmptySquares(board);

        if (emptySquares.length === 0) {
            console.log('❌ No moves available');
            return undefined;
        }

        // First move - prefer center
        if (emptySquares.length === 9) {
            console.log('🎯 First move - taking center');
            return 4;
        }

        // Add randomness for easier difficulties
        if (randomness > 0 && Math.random() < randomness) {
            const randomMove = emptySquares[Math.floor(Math.random() * emptySquares.length)];
            console.log('🎲 Random move chosen:', randomMove);
            return randomMove;
        }

        // Check for immediate winning move
        for (const move of emptySquares) {
            const testBoard = [...board];
            testBoard[move] = aiPlayer;
            const result = checkWinner(testBoard);
            if (result.winner === aiPlayer) {
                console.log('🏆 Found winning move:', move);
                return move;
            }
        }

        // Block human winning move
        for (const move of emptySquares) {
            const testBoard = [...board];
            testBoard[move] = humanPlayer;
            const result = checkWinner(testBoard);
            if (result.winner === humanPlayer) {
                console.log('🛡️ Blocking human win at:', move);
                return move;
            }
        }

        // Strategic move selection
        let bestScore = -Infinity;
        let bestMoves = [];

        // Priority order: center, corners, edges
        const moveOrder = [4, 0, 2, 6, 8, 1, 3, 5, 7];

        for (const move of moveOrder) {
            if (emptySquares.includes(move)) {
                const score = evaluateMove(board, move, aiPlayer, humanPlayer, maxDepth);
                console.log(`🎯 Move ${move} scored: ${score}`);

                if (score > bestScore) {
                    bestScore = score;
                    bestMoves = [move];
                } else if (score === bestScore) {
                    bestMoves.push(move);
                }
            }
        }

        // Choose randomly among best moves
        if (bestMoves.length === 0) {
            console.log('⚠️ No best moves found, choosing random');
            const randomMove = emptySquares[Math.floor(Math.random() * emptySquares.length)];
            return randomMove;
        }

        const chosenMove = bestMoves[Math.floor(Math.random() * bestMoves.length)];
        console.log('✅ AI chose move:', chosenMove, 'from options:', bestMoves);

        return chosenMove;
    }

    function evaluateMove(board, move, aiPlayer, humanPlayer, depth) {
        if (depth <= 0) return 0;

        const newBoard = [...board];
        newBoard[move] = aiPlayer;

        const result = checkWinner(newBoard);
        if (result.winner === aiPlayer) return 10;
        if (result.winner === humanPlayer) return -10;
        if (result.winner === 'draw') return 0;

        // Simple evaluation based on strategic positions
        let score = 0;

        // Prefer center
        if (move === 4) score += 3;

        // Prefer corners
        if ([0, 2, 6, 8].includes(move)) score += 2;

        // Edges are okay
        if ([1, 3, 5, 7].includes(move)) score += 1;

        return score;
    }

    // Export functions with better error handling
    window.TTT_AI = {
        checkWinner: function(board) {
            try {
                return checkWinner(board);
            } catch (error) {
                console.error('❌ Error in checkWinner:', error);
                return { winner: null, line: [] };
            }
        },

        findBestMove: function(board, aiPlayer, humanPlayer, maxDepth, randomness) {
            try {
                return findBestMove(board, aiPlayer, humanPlayer, maxDepth, randomness);
            } catch (error) {
                console.error('❌ Error in findBestMove:', error);
                const emptySquares = getEmptySquares(board);
                return emptySquares.length > 0 ? emptySquares[0] : undefined;
            }
        },

        getEmptySquares: function(board) {
            try {
                return getEmptySquares(board);
            } catch (error) {
                console.error('❌ Error in getEmptySquares:', error);
                return [];
            }
        }
    };

    console.log('✅ AI loaded successfully!');
    console.log('🎮 TTT_AI functions available:', Object.keys(window.TTT_AI));

})();