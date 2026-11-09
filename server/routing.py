from datetime import date
from flask import Blueprint, abort, current_app, jsonify, render_template, request, session
import server.cores.prepare.HeadPrepare as prepCore
import server.cores.check.HeadCheck as gameCore

bp = Blueprint("main", __name__)



@bp.route("/api/today_puzzle/", defaults={"difficulty": "medium"})
@bp.route("/api/today_puzzle/<difficulty>")
def GetTodayPuzzle(difficulty):
    difficulties = current_app.config["available_difficulties"]
    cache = current_app.config["cache"]
    if difficulty not in difficulties:
        abort(404)
    prepCore.UpdateData(current_app.config["algorithms_directory"], cache, difficulties)
    return jsonify({"response": cache[f"response_{difficulty}"]["forGameStart"]})




@bp.route("/api/<difficulty>/guess/", methods=["POST"])
def CheckGuess(difficulty):
    cache = current_app.config["cache"]
    post_data = request.get_json(silent=True) or {}

    current_iteration, puzzle_state, player_guess, _ = gameCore.CheckErrors("post", post_data)
    entry = gameCore.CheckErrors("difficulty", {"_cache": cache, "difficulty": difficulty})
    correct_steps, target_state = gameCore.CheckErrors("puzzle", {"entry": entry, "current_iteration": current_iteration})

    last_iteration = len(cache[f"response_{difficulty}"]["forSolutionCheck"]["stepsBI"])
    max_attempts = entry["forGameStart"]["attempts"]

    today = date.today().isoformat()
    if session.get("date") != today:
        session.clear()
        session["date"] = today

    attempts = session.setdefault("attempts", {})
    attempt_key = f"{difficulty}:{current_iteration}"
    attempt_number = attempts.get(attempt_key, 0)

    marked_moves, marked_objects, iteration_complete = gameCore.MarkAnswer(player_guess, puzzle_state, difficulty, 
                                                                           attempt_number, correct_steps, target_state)

    attempts[attempt_key] = attempt_number
    if not iteration_complete:
        attempts[attempt_key] += 1


    # check if the game should end
    if attempts[attempt_key] >= max_attempts:
        result = "lost"
    elif iteration_complete and current_iteration == last_iteration:
        result = "won"
    else:
        result = "continue"


    response = {
        "markedMoves": marked_moves,
        "markedBars": marked_objects,
        "iterationComplete": iteration_complete,
        "newAttempt": attempts[attempt_key],
    }

    # end game if it should be ended
    if result in ("lost", "won"):
        response.update(EndGame(result))
        attempts.clear()

    session.modified = True
    return jsonify(response)





def EndGame(result):
    data = GameWonData if result == "won" else GameLostData
    return {"result": result, "text": data["text"]}

GameWonData = {"text": "You won!"}
GameLostData = {"text": "You lost!"}




@bp.route("/")
def home():
    return render_template("game.html")


@bp.route("/diff")
def difficulty():
    return render_template("choose_difficulty.html")