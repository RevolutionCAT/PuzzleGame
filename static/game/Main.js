import { global, vis } from "./globals.js";

//===================================== Visuals =======================================
export async function RequestPuzzle(difficulty) {
    const response = await fetch(`/api/today_puzzle/${difficulty}`); 
    console.log(response)
    if (!response.ok)
        throw new Error(`Could not load puzzle (${response.status}).`);

    const data = await response.json();
    if (!data)
        throw new Error("The server returned an invalid puzzle response.");

    return {
        puzzleData: {
            puzzle: data.response.puzzle,
            gameMode: data.response.mode,
            puzzleDifficulty: data.response.puzzleDifficulty,
        },
        rules: data.rules,
    };
}



// request goes to the server
export async function RequestMarking(difficulty, currentIteration, currentPuzzleState, currentPlayerMoves, attempt) {
    const response = await fetch(`/api/${difficulty}/guess`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ currentIteration, currentPuzzleState, currentPlayerMoves, attempt }),
        });
    
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || `Could not submit moves (${response.status}).`);
    }

    const { markedMoves, markedBars, iterationComplete, newAttempt, ...gameEnd } = data;
    return { markedMoves, markedBars, iterationComplete, newAttempt, gameEndData: Object.hasOwn(data, "result") ? gameEnd : null }
}


export function ResetHistory(startState) {
    // reset all current data
    vis.redoMovesList = [];
    vis.currentPlayerMoves = [];
    vis.currentPuzzleHistory = [[...startState]];
    vis.playerMovesPointer = 0;
}


export function OnMove(action, currentState) {
    vis.redoMovesList.length = 0;
    vis.currentPuzzleHistory.length = vis.playerMovesPointer + 1;
    vis.currentPlayerMoves.length = vis.playerMovesPointer;
    vis.currentPlayerMoves.push(action);
    vis.currentPuzzleHistory.push(currentState);
    vis.playerMovesPointer++;
}

// ================================== Game startup =============================================

export async function StartGame() {
    global.difficulty = "insane";
    global.currentIteration = 0;
    global.attempt = 0;

    const { puzzleData, rules } = await RequestPuzzle(global.difficulty);
    global.currentRules = rules;

    vis.initialPuzzle = [...puzzleData.puzzle];
    vis.currentPuzzle = [...puzzleData.puzzle];
    ResetHistory(puzzleData.puzzle);

    return puzzleData;
}