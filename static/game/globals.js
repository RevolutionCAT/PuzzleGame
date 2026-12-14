export const dragThreshold = 5;

export const global = {
    container: null,
    representation: null,

    currentIteration: 0,
    attempt: 0,
    
    difficulty: "medium",
    currentRules: null,

    busy: false,
}


export const vis = {
    currentContainer: null,
    currentPuzzle: null,
    currentPlayerMoves: [],
    currentPuzzleHistory: [],
    initialPuzzle: null,

    playerMovesPointer: 0,
    redoMovesList: [],

    sideGuessList: null,

    mouseOffsetX: 0,
    
    FuncOnMove: null,
};


export const bars_small = {
    draggedBar: null,
}