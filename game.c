#include <stdint.h>

/* C owns level validation and scoring. Each correct answer earns 20 points. */
static const int correct_answers[5] = {1, 2, 0, 1, 2};
static int completed[5] = {0, 0, 0, 0, 0};
static int total_score = 0;

int game_reset(void) {
    for (int i = 0; i < 5; i++) completed[i] = 0;
    total_score = 0;
    return total_score;
}

/* Returns: 1 = correct first completion, 0 = incorrect/already completed, -1 = invalid level. */
int game_submit_answer(int level, int answer) {
    if (level < 0 || level >= 5 || answer < 0 || answer > 2) return -1;
    if (completed[level]) return 0;
    if (answer == correct_answers[level]) {
        completed[level] = 1;
        total_score += 20;
        return 1;
    }
    return 0;
}

int game_get_score(void) { return total_score; }
int game_get_completed(int level) {
    if (level < 0 || level >= 5) return 0;
    return completed[level];
}
int game_get_max_score(void) { return 100; }
