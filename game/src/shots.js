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
      patch: {},
      msg: null,
      objectiveStep: 0,
    };
  }

  if (shot === 'play') {
    return {
      shot,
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

  return { shot: null, patch: {}, msg: null, objectiveStep: 0 };
}
