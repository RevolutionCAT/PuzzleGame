from flask import Flask
import os
from server.routing import bp as routing_bp


app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "CHANGE LATER")


DIR_algo = os.path.join("server", "algorithms")
available_difficulties = ["easy", "medium", "hard", "insane", "fun"]


_cache = {
    "date": None,
    "response_easy": None,
    "response_medium": None,
    "response_hard": None,
    "response_insane": None,
    "response_fun": None,
}



app.config.update({
    "algorithms_directory": DIR_algo,
    "available_difficulties": available_difficulties,
    "cache": _cache,
})
app.register_blueprint(routing_bp)




if __name__ == "__main__":
    app.run(debug=True)