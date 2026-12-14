from types import SimpleNamespace


general = SimpleNamespace(
    available_difficulties = ["medium", "insane"],
)

difficulties = {
    "easy": SimpleNamespace(
        level = 1,
        attempts = 8,
        puzzle_length = [6, 6],
        minDifficulty = 2.5,
        moves = ['s', 'i', 'l'],
    ),
    "medium": SimpleNamespace(
        level = 2,
        attempts = 8,
        puzzle_length = [7, 8],
        minDifficulty = 4,
        moves = ['s', 'i', 'l'],
    ),
    "hard": SimpleNamespace(
        level = 3,
        attempts = 8,
        puzzle_length = [8, 10],
        minDifficulty = 7.5,
        moves = ['s', 'i', 'l', 'c'],
    ),
    "insane": SimpleNamespace(
        level = 4,
        attempts = 8,
        puzzle_length = [11, 12],
        minDifficulty = 10,
        moves = ['w', 'c', 'g', 'p', 'l'],
    ),
    "fun": SimpleNamespace(
        level = 5,
        attempts = 8,
        puzzle_length = [6, 10],
        minDifficulty = -1,
        moves = ['s', 'i'],
    ),
}
