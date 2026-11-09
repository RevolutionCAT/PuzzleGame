from . import engineCheck



def MarkAnswer(playerMoves, currentState, difficulty, attempt, correctMoves, correctState):
    print(f"Player moves: {playerMoves}")
    print(f"Correct moves: {correctMoves}")

    huntResults = engineCheck.Hunt(playerMoves, correctMoves)

    markedMoves, iterationCompleteFlag = engineCheck.MarkMoves(difficulty, huntResults, playerMoves, correctMoves)
    markedObjects = engineCheck.MarkObjects(difficulty, huntResults, markedMoves, playerMoves, 
                                       correctMoves, currentState, correctState, iterationCompleteFlag)

    return markedMoves, markedObjects, iterationCompleteFlag




def CheckErrors(obj, data):
    check_list = {
        "post": engineCheck.CheckPost,
        "difficulty": engineCheck.CheckDifficulty,
        "puzzle": engineCheck.CheckPuzzle,
    }

    if obj not in check_list:
        print("Error: mentioned object for error check is not in the list!")
        return

    result = check_list[obj](data)
    return result