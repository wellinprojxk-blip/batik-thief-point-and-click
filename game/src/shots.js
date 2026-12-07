// Screenshot seeds: ?shot=cover|play|puzzle|end puts the game in a fixed,
// deterministic moment for tools/capture.mjs. Normal play starts untouched.

export const SHOTS = ['cover', 'play', 'puzzle', 'end'];

export function shotFromLocation() {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('shot');
  const shot = SHOTS.includes(raw) ? raw : null;

  if (shot === 'cover') {
    return {
      shot,
      camera: null,
      patch: {},
      msg: null,
      objectiveStep: 0,
    };
  }

  if (shot === 'play') {
    return {
      shot,
      // Zoomed framing: the open chest fills the frame, so this shot reads
      // as a different moment from the full-scene cover, not a repeat.
      camera: { cx: 916, cy: 560, z: 1.7 },
      patch: {
        step: 3,
        bookOpen: true,
        keyTaken: true,
        chestOpen: true,
        motifDrawn: false,
        waxProgress: 0,
      },
      msg: {
        speaker: 'You',
        text: 'Inside the chest: a torn corner of the festival pattern, and a note in a familiar, careful hand.',
      },
      objectiveStep: 3,
    };
  }

  if (shot === 'puzzle') {
    return {
      shot,
      // Zoomed framing: the drying line and the indigo cloth fill the frame,
      // the wax motif and thief's mark big and readable. cx 950 (not 1060)
      // keeps the IBU RATNA pill whole at the left edge and the scene's
      // right edge inside the frame, so no label is clipped.
      camera: { cx: 950, cy: 300, z: 1.7 },
      patch: {
        step: 3,
        bookOpen: true,
        keyTaken: true,
        chestOpen: true,
        motifDrawn: false,
        waxProgress: 0.72,
        drawing: false,
        activeVerb: 'use',
        selectedItem: 'canting',
      },
      msg: {
        speaker: 'You',
        text: 'You draw the missing motif in wax — and a thief’s mark surfaces in the indigo.',
      },
      objectiveStep: 4,
    };
  }

  if (shot === 'end') {
    return {
      shot,
      camera: null,
      patch: {
        step: 5,
        bookOpen: true,
        keyTaken: true,
        chestOpen: true,
        motifDrawn: true,
        waxProgress: 1,
        ended: true,
      },
      msg: null,
      objectiveStep: 5,
    };
  }

  return { shot: null, camera: null, patch: {}, msg: null, objectiveStep: 0 };
}
