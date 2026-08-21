/**
 * sudokuLogic.js
 * Contains the core logic for generating and solving Sudoku puzzles.
 */

class SudokuLogic {
    constructor() {
        this.board = Array.from({ length: 9 }, () => Array(9).fill(0));
        this.solution = [];
    }

    clearBoard() {
        this.board = Array.from({ length: 9 }, () => Array(9).fill(0));
    }

    isValid(board, row, col, num) {
        for (let x = 0; x < 9; x++) {
            if (board[row][x] === num || board[x][col] === num) {
                return false;
            }
        }
        
        const startRow = row - row % 3;
        const startCol = col - col % 3;
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (board[i + startRow][j + startCol] === num) {
                    return false;
                }
            }
        }
        return true;
    }

    fillBoard(board) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (board[row][col] === 0) {
                    const nums = this.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
                    for (let num of nums) {
                        if (this.isValid(board, row, col, num)) {
                            board[row][col] = num;
                            if (this.fillBoard(board)) {
                                return true;
                            }
                            board[row][col] = 0;
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

    countSolutions(board) {
        let count = 0;
        
        const solve = (b) => {
            for (let row = 0; row < 9; row++) {
                for (let col = 0; col < 9; col++) {
                    if (b[row][col] === 0) {
                        for (let num = 1; num <= 9; num++) {
                            if (this.isValid(b, row, col, num)) {
                                b[row][col] = num;
                                solve(b);
                                b[row][col] = 0;
                                if (count > 1) return;
                            }
                        }
                        return;
                    }
                }
            }
            count++;
        };
        
        solve(board);
        return count;
    }

    generatePuzzle(difficulty) {
        this.clearBoard();
        this.fillBoard(this.board);
        this.solution = this.board.map(row => [...row]);
        
        let attempts = 0;
        let targetEmpty = 0;
        
        switch (difficulty) {
            case 'easy': targetEmpty = 35; attempts = 3; break;
            case 'medium': targetEmpty = 45; attempts = 4; break;
            case 'hard': targetEmpty = 55; attempts = 5; break;
            default: targetEmpty = 45; attempts = 4;
        }

        let emptyCount = 0;
        let maxAttempts = attempts;
        
        while (emptyCount < targetEmpty) {
            const row = Math.floor(Math.random() * 9);
            const col = Math.floor(Math.random() * 9);
            
            if (this.board[row][col] !== 0) {
                const backup = this.board[row][col];
                this.board[row][col] = 0;
                
                const boardCopy = this.board.map(r => [...r]);
                
                if (this.countSolutions(boardCopy) !== 1) {
                    this.board[row][col] = backup;
                    maxAttempts--;
                    if (maxAttempts === 0) break;
                } else {
                    emptyCount++;
                    maxAttempts = attempts;
                }
            }
        }
        
        return {
            puzzle: this.board.map(row => [...row]),
            solution: this.solution
        };
    }

    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
}
