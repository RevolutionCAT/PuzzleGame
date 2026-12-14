import { ref } from "vue";
import * as m from "../Main.js";
import { global, vis } from "../globals.js";
import { EndGame } from "./GameEnd.js";

export const puzzle = ref([]);
export const moveHistory = ref([]);
export const markedBars = ref([]);
export const difficultyLevel = ref(0);

const timeoutTime = 3; // 10 test, 3 real
let timer;
let stateAfterTimer;

function Show(state) {
    puzzle.value = state;
    vis.currentPuzzle = state;
}

export function ClearTimer() {
    clearTimeout(timer);
    markedBars.value = [];
    if (stateAfterTimer) {
        Show(stateAfterTimer);
        stateAfterTimer = undefined;
    }
}

export function Move(action, currentState) {
    if (global.busy) return;
    m.OnMove(action, currentState);
    Show(currentState);
}

export function Undo() {
    ClearTimer();
    if (global.busy) return;
    if (vis.playerMovesPointer === 0) {
        console.log("You have no actions to undo!")
        return;
    }
    const state = vis.currentPuzzleHistory[vis.playerMovesPointer - 1];
    if (!state) return;
    vis.redoMovesList.push(vis.currentPlayerMoves.pop());
    vis.playerMovesPointer--;
    Show([...state]);
}

export function Redo() {
    ClearTimer();
    if (global.busy) return;
    if (vis.redoMovesList.length === 0) {
        console.log("You have no actions to redo!");
        return;
    }
    const state = vis.currentPuzzleHistory[vis.playerMovesPointer + 1];
    if (!state) return;
    vis.currentPlayerMoves.push(vis.redoMovesList.pop());
    vis.playerMovesPointer++;
    Show([...state]);
}

export async function Submit() {
    ClearTimer();
    if (global.busy) return;
    if (vis.currentPlayerMoves.length === 0) {
        console.log("You have nothing to submit!");
        return;
    }
    
    global.busy = true;
    try {
        const submitted = [...vis.currentPuzzleHistory[vis.playerMovesPointer]];
        const result = await m.RequestMarking(global.difficulty, global.currentIteration,
                                              submitted, vis.currentPlayerMoves, global.attempt);
        if (result.iterationComplete) {
            vis.initialPuzzle = [...submitted];
            global.currentIteration++;
        }
        global.attempt = result.iterationComplete ? 0 : result.newAttempt;
        m.ResetHistory(vis.initialPuzzle);

        moveHistory.value = [...moveHistory.value, {attempt: result.newAttempt, moves: result.markedMoves}];
        markedBars.value = result.markedBars;
        stateAfterTimer = [...vis.initialPuzzle]; // already correct for both outcomes
        Show(submitted);
        timer = setTimeout(ClearTimer, timeoutTime * 1000);

        if (result.gameEndData) EndGame(result.gameEndData);
    } finally {
        global.busy = false;
    }
}

export async function ChangeDifficulty(LoadVisualisation) {
    if (global.busy) return;
    global.busy = true;

    try {
        const nextDifficulty = global.difficulty === "medium" ? "insane" : "medium";
        const { puzzleData, rules } = await m.RequestPuzzle(nextDifficulty);
        await LoadVisualisation(puzzleData.gameMode);

        ClearTimer();
        global.difficulty = nextDifficulty;
        global.currentRules = rules;
        global.currentIteration = 0;
        global.attempt = 0;
        difficultyLevel.value = rules.level;
        moveHistory.value = [];
        vis.initialPuzzle = [...puzzleData.puzzle];
        m.ResetHistory(puzzleData.puzzle);
        Show([...puzzleData.puzzle]);
    } finally {
        global.busy = false;
    }
}




export function ToggleTheme() {
    const root = document.documentElement;
    if (root.dataset.theme === "dark") {
        delete root.dataset.theme;
        localStorage.setItem("theme", "light");
    } else {
        root.dataset.theme = "dark";
        localStorage.setItem("theme", "dark");
    }
}

export function OpenNavBar() {
    console.log("r u retarded btw")
}