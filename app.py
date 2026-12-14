# for logs to the file
import sys, builtins, logging
from pathlib import Path

sys.stdout = sys.stderr = open(Path(__file__).with_name("dev.log"), "a", encoding="utf-8", buffering=1)

werkzeug_log = logging.getLogger("werkzeug")
werkzeug_log.addHandler(logging.StreamHandler(sys.__stderr__))  # the real console
werkzeug_log.setLevel(logging.INFO)

_print = builtins.print

def _print_with_location(*args, **kwargs):
    if kwargs.get("file") is None:   # leave prints aimed at other files alone
        caller = sys._getframe(1)    # whoever called print()
        location = f"[{Path(caller.f_code.co_filename).name}:{caller.f_lineno}]"
        args = (location, *args)
    _print(*args, **kwargs)

builtins.print = _print_with_location




# other imports
from flask import Flask, abort, jsonify, render_template, request, session
from datetime import date
import os

import gamerules as rules
import server.cores.prepare.HeadPrepare as prepCore
import server.cores.check.HeadCheck as gameCore




app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "CHANGE LATER")

DIR_algo = os.path.join("server", "algorithms")


_cache = {
    "date": None,
    "response_easy": None,
    "response_medium": None,
    "response_hard": None,
    "response_insane": None,
    "response_fun": None, 
}


@app.route("/api/today_puzzle/", defaults={"difficulty": "medium"})
@app.route("/api/today_puzzle/<difficulty>")
def GetTodayPuzzle(difficulty):
    available_difficulties = rules.general.available_difficulties
    if difficulty not in available_difficulties:
        abort(404)
    prepCore.UpdateData(DIR_algo, _cache, available_difficulties)
    return jsonify({"response": _cache[f"response_{difficulty}"]["forGameStart"],
                    "rules": vars(rules.difficulties[difficulty])})




@app.route("/api/<difficulty>/guess/", methods=["POST"])
def CheckGuess(difficulty):
    post_data = request.get_json(silent=True) or {}

    current_iteration, puzzle_state, player_guess, _ = gameCore.CheckErrors("post", post_data)
    entry = gameCore.CheckErrors("difficulty", {"_cache": _cache, "difficulty": difficulty})
    correct_steps, target_state = gameCore.CheckErrors("puzzle", {"entry": entry, "current_iteration": current_iteration})

    last_iteration = len(_cache[f"response_{difficulty}"]["forSolutionCheck"]["stepsBI"])-1
    max_attempts = entry["forGameStart"]["attempts"]

    today = date.today().isoformat()
    if session.get("date") != today:
        session.clear()
        session["date"] = today

    attempts = session.setdefault("attempts", {})
    attempt_key = difficulty
    attempt_number = attempts.get(attempt_key, 0)

    marked_moves, marked_objects, iteration_complete = gameCore.MarkAnswer(player_guess, puzzle_state, difficulty, 
                                                                           attempt_number, correct_steps, target_state)

    if not iteration_complete:
        attempts[attempt_key] = attempt_number + 1
    else:
        attempts.setdefault(attempt_key, attempt_number)

    # check if the game should end
    if iteration_complete and current_iteration == last_iteration:
        result = "won"
    elif not iteration_complete and attempts[attempt_key] >= max_attempts:
        result = "lost"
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
        attempts.pop(attempt_key, None)

    session.modified = True
    return jsonify(response)





def EndGame(result):
    data = GameWonData if result == "won" else GameLostData
    return {"result": result, "text": data["text"]}

GameWonData = {"text": "You won!"}
GameLostData = {"text": "You lost!"}




@app.route("/")
def home():
    sys.stdout.write("\n\n")
    return render_template("game.html")


@app.route("/diff")
def difficulty():
    return render_template("choose_difficulty.html")


if __name__ == "__main__":
    app.run(debug=True)