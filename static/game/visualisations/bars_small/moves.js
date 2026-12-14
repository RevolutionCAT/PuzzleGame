import { global, vis } from "../../globals";


export class Move {
    constructor(moveType, flags) {
        this.moveType = flags.pointerDrag ? "pointer"
                  : flags.pivot ? "pivot"
                  : flags.split ? "split"
                  : moveType;   // bar drag: "bar" or "between_bars"
        this.data = null;
        this.arguments = 0;
    }

    Happen(draggedBar, target) {
        console.log("global.currentPuzzle in move class: ", vis.currentPuzzle);
        const possible_symbols = getSymbols[this.moveType];
        const difficulty_moves = global.currentRules?.moves;

        if (!possible_symbols) throw new Error(`Unknown move target type: ${this.moveType}`);
        if (!Array.isArray(difficulty_moves)) throw new Error("Current difficulty rules are not loaded.");

        const matches = possible_symbols.filter(symbol => difficulty_moves.includes(symbol));
        if (matches.length === 0) return null;   // not allowed in this difficulty
        if (matches.length > 1) throw new Error(`More than one matched symbol was found: ${matches}`);
        const symbol = matches[0];

        console.log("current symbol: ", symbol);
        this.data = moveData[symbol];
         

        const result = this.data.execute({puzzle: vis.currentPuzzle, draggedBar, target});

        if (!result?.playerAction || !Array.isArray(result.currentState))
            throw new Error(`Move  ${symbol}  returned some shii`);

        vis.currentPuzzle = result.currentState;

        if (result.effects?.playerPointer !== undefined) 
            vis.playerMovesPointer = result.effects.playerPointer;

        return result;
    }
}



const getSymbols = {
    bar: ['s', 'w'],
    between_bars: ['i'],
    pointer: ['g'],
    pivot: ['p'],
    split: ['l'],
};

const moveData = {
    'w': {  // write/copy
        primitive: true,
        minLevel: 0,

        execute({puzzle, draggedBar, target}) {
            const draggedIndex = Number(draggedBar.dataset.index);
            const targetIndex = Number(target.dataset.index);

            const playerAction = {
                move: `w${draggedIndex}-${targetIndex}`,
                objects: [`${puzzle[draggedIndex].index}`, `${puzzle[targetIndex].index}`]
            };

            const currentState = puzzle.slice();
            currentState[targetIndex] = puzzle[draggedIndex];
            return {currentState, playerAction};
        }
    },

    'c': { // compare 
        primitive: true,
        minLevel: 0,

        execute({puzzle, draggedBar, target}) {
            const mainIndex = Number(draggedBar.dataset.index);
            const targetIndex = Number(target.dataset.index);

            const playerAction = {
                move: `c${mainIndex}-${targetIndex}`,
                objects: [`${puzzle[mainIndex].index}`, `${puzzle[targetIndex].index}`]
            };

            let targetEval;
            if (puzzle[targetIndex].value <= puzzle[mainIndex].value)
                targetEval = '<';
            else targetEval = '>';
            if (puzzle[mainIndex].value === puzzle[targetIndex].value)
                targetEval = '=';

            return {currentState: puzzle.slice(), playerAction, effects: {targetEval}};
        }
    },

    'g': { // go - pointer
        primitive: true,
        minLevel: 0,

        execute({puzzle, target}) {
            const targetIndex = Number(target.dataset.index);

            const playerAction = {
                move: `g${targetIndex}`,
                objects: [`${String(puzzle[targetIndex].index)}`]
            };

            const playerPointer = targetIndex;
            return {currentState: puzzle.slice(), playerAction, effects: {playerPointer}};
        }
    },

    'p': { // pivot
        primitive: true,
        minLevel: 0,

        execute({puzzle, target}) {
            const targetIndex = Number(target.dataset.index);

            const playerAction = {
                move: `p${targetIndex}`,
                objects: [`${puzzle[targetIndex].index}`]
            };

            const currentState = puzzle.slice();
            currentState[targetIndex] = {...currentState[targetIndex], pivot: true};
            return {currentState, playerAction};
        }
    },

    'l': { // split. for easier levels will be part of pivot, higher levels will be separate move.
        primitive: true,
        minLevel: 0,

        execute({puzzle, target}) {
            const afterBar = Number(target.dataset.index);

            const playerAction = {
                move: `l${afterBar}`,
                objects: [`${puzzle[afterBar].index}`]
            }

            const puzzles = {
                puzzle1: [puzzle.slice(0, afterBar)],
                puzzle2: [puzzle.slice(afterBar)]
            };


            return {currentState: puzzle.slice(), playerAction, effects: {puzzles}};
        }
    },

    's': {
        primitive: false,
        maxLevel: 3,

        execute({puzzle, draggedBar, target}) {
            const draggedIndex = Number(draggedBar.dataset.index);
            const targetIndex = Number(target.dataset.index);

            const T = null;
            const fromT = null;
            const consistsOf = [`c${draggedIndex}-${targetIndex}`, `g${targetIndex}`, `w${T}`, `w${draggedIndex}`, `w${fromT}`];

            const playerAction = {
                move: [`s${draggedIndex}-${targetIndex}`, consistsOf],
                objects: [`${puzzle[draggedIndex].index}`, `${puzzle[targetIndex].index}`]
            };

            const currentState = puzzle.slice();
            [currentState[draggedIndex], currentState[targetIndex]] = [currentState[targetIndex], currentState[draggedIndex]];
            return {currentState, playerAction};
        }
    },

    'i': {
        primitive: false,
        maxLevel: 3,

        execute({puzzle, draggedBar, target}) {
            const draggedIndex = Number(draggedBar.dataset.index);
            const insertAfter = Number(target.dataset.index);

            const currentState = puzzle.slice();
            const movedBar = currentState[draggedIndex];
            let i = draggedIndex;

            while (i < insertAfter) {currentState[i] = currentState[i+1]; i++;}
            while (i > insertAfter) {currentState[i] = currentState[i-1]; i--;}

            currentState[i] = movedBar;

            const T = null;
            const fromT = null;
            const n = Math.abs(target - draggedIndex);
            const consistsOf = [`w${T}`, `${n}*('g', 'w')`, `w${fromT}`];

            const playerAction = {
                move: [`i${draggedIndex}-${insertAfter}`, consistsOf],
                objects: [`${puzzle[draggedIndex].index}`, `${puzzle[insertAfter].index}`]
            };
            return {currentState, playerAction};
        }
    }
};
