// SM-2 Spaced Repetition Algorithm (Wozniak)
// Pure function - no side effects

export function sm2(card, quality) {
  // quality: 0-5
  //   0 = complete blackout
  //   1 = wrong, but recognized after seeing answer
  //   2 = wrong, but answer felt familiar
  //   3 = correct with serious difficulty
  //   4 = correct with some hesitation
  //   5 = perfect, instant recall

  const { easeFactor = 2.5, interval = 0, repetitions = 0 } = card;

  let newEF = easeFactor;
  let newInterval;
  let newReps;

  if (quality >= 3) {
    // Correct response
    if (repetitions === 0) {
      newInterval = 1;
    } else if (repetitions === 1) {
      newInterval = 6;
    } else {
      newInterval = Math.round(interval * easeFactor);
    }
    newReps = repetitions + 1;
  } else {
    // Incorrect response - reset
    newInterval = 1;
    newReps = 0;
  }

  // Update ease factor
  newEF = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (newEF < 1.3) newEF = 1.3;

  // Calculate next review date
  const now = new Date();
  const nextReview = new Date(now.getTime() + newInterval * 24 * 60 * 60 * 1000);

  return {
    easeFactor: Math.round(newEF * 100) / 100,
    interval: newInterval,
    repetitions: newReps,
    nextReview: nextReview.toISOString(),
    lastReview: now.toISOString(),
  };
}
