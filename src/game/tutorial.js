// First-run tutorial: one speech bubble per step, shown above the pet.
// A step is done when the player actually does it. Progress is a number
// (index into TUTORIAL_STEPS) stored in the save; length means finished.

export const TUTORIAL_STEPS = ['click', 'drag', 'feed', 'ground', 'menu'];

/** Next progress after an action. 'skip' ends the tutorial. */
export function tutorialAdvance(progress, action) {
  if (action === 'skip') return TUTORIAL_STEPS.length;
  return TUTORIAL_STEPS[progress] === action ? progress + 1 : progress;
}

export const tutorialStep = (progress) => TUTORIAL_STEPS[progress] ?? null;
