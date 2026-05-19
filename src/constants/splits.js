export const SPLITS = {
  1: [
    { name: 'Full Body',   schedule: ['Full Body'] },
    { name: 'Upper Body',  schedule: ['Upper'] },
    { name: 'Lower Body',  schedule: ['Lower'] },
    { name: 'Push Only',   schedule: ['Push'] },
    { name: 'Pull Only',   schedule: ['Pull'] },
    { name: 'Legs Only',   schedule: ['Legs'] },
  ],
  2: [
    { name: 'Full Body / Full Body', schedule: ['Full Body', 'Full Body'] },
    { name: 'Upper / Lower',         schedule: ['Upper', 'Lower'] },
    { name: 'Push / Pull',           schedule: ['Push', 'Pull'] },
    { name: 'Push / Legs',           schedule: ['Push', 'Legs'] },
    { name: 'Pull / Legs',           schedule: ['Pull', 'Legs'] },
    { name: 'Upper / Upper',         schedule: ['Upper', 'Upper'] },
    { name: 'Lower / Lower',         schedule: ['Lower', 'Lower'] },
    { name: 'Full Body / Upper',     schedule: ['Full Body', 'Upper'] },
    { name: 'Full Body / Lower',     schedule: ['Full Body', 'Lower'] },
    { name: 'Torso / Limbs',         schedule: ['Torso', 'Limbs'] },
  ],
  3: [
    { name: 'Push / Pull / Legs (PPL)',    schedule: ['Push', 'Pull', 'Legs'] },
    { name: 'Full Body x3',               schedule: ['Full Body', 'Full Body', 'Full Body'] },
    { name: 'Upper / Lower / Full Body',  schedule: ['Upper', 'Lower', 'Full Body'] },
    { name: 'Upper / Push / Pull',        schedule: ['Upper', 'Push', 'Pull'] },
    { name: 'Push / Pull / Upper',        schedule: ['Push', 'Pull', 'Upper'] },
    { name: 'Push / Pull / Full Body',    schedule: ['Push', 'Pull', 'Full Body'] },
    { name: 'Upper / Lower / Upper',      schedule: ['Upper', 'Lower', 'Upper'] },
    { name: 'Lower / Upper / Lower',      schedule: ['Lower', 'Upper', 'Lower'] },
    { name: 'Arnold Split',               schedule: ['Chest & Back', 'Shoulders & Arms', 'Legs'] },
    { name: 'Torso / Limbs / Full Body',  schedule: ['Torso', 'Limbs', 'Full Body'] },
    { name: 'Push / Legs / Pull',         schedule: ['Push', 'Legs', 'Pull'] },
  ],
  4: [
    { name: 'Upper / Lower x2',            schedule: ['Upper', 'Lower', 'Upper', 'Lower'] },
    { name: 'Push / Pull / Legs / Upper',  schedule: ['Push', 'Pull', 'Legs', 'Upper'] },
    { name: 'Push / Pull x2',             schedule: ['Push', 'Pull', 'Push', 'Pull'] },
    { name: 'Upper / Lower / Push / Pull', schedule: ['Upper', 'Lower', 'Push', 'Pull'] },
    { name: 'Full Body x4',               schedule: ['Full Body', 'Full Body', 'Full Body', 'Full Body'] },
    { name: 'Arnold Split',               schedule: ['Chest & Back', 'Shoulders & Arms', 'Legs', 'Chest & Back'] },
    { name: 'Bro Split',                  schedule: ['Chest', 'Back', 'Shoulders', 'Arms & Legs'] },
    { name: 'Torso / Limbs x2',           schedule: ['Torso', 'Limbs', 'Torso', 'Limbs'] },
    { name: 'Upper / Push / Pull / Legs', schedule: ['Upper', 'Push', 'Pull', 'Legs'] },
    { name: 'Lower / Push / Pull / Upper',schedule: ['Lower', 'Push', 'Pull', 'Upper'] },
  ],
  5: [
    { name: 'Classic Bro Split',                   schedule: ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs'] },
    { name: 'Push / Pull / Legs / Upper / Lower',  schedule: ['Push', 'Pull', 'Legs', 'Upper', 'Lower'] },
    { name: 'Upper / Lower / Push / Pull / Legs',  schedule: ['Upper', 'Lower', 'Push', 'Pull', 'Legs'] },
    { name: 'Push / Pull / Legs / Push / Pull',    schedule: ['Push', 'Pull', 'Legs', 'Push', 'Pull'] },
    { name: 'Arnold Split + Legs',                 schedule: ['Chest & Back', 'Shoulders & Arms', 'Legs', 'Chest & Back', 'Legs'] },
    { name: 'Full Body + Accessories',             schedule: ['Full Body', 'Full Body', 'Full Body', 'Accessories', 'Accessories'] },
    { name: 'Body Part Specialization Split',      schedule: ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms'] },
    { name: 'Upper / Lower x2 + Full Body',        schedule: ['Upper', 'Lower', 'Upper', 'Lower', 'Full Body'] },
  ],
  6: [
    { name: 'Push / Pull / Legs x2',          schedule: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs'] },
    { name: 'Arnold Split x2',                schedule: ['Chest & Back', 'Shoulders & Arms', 'Legs', 'Chest & Back', 'Shoulders & Arms', 'Legs'] },
    { name: 'Push / Pull x3',                 schedule: ['Push', 'Pull', 'Push', 'Pull', 'Push', 'Pull'] },
    { name: 'Upper / Lower x3',               schedule: ['Upper', 'Lower', 'Upper', 'Lower', 'Upper', 'Lower'] },
    { name: 'Full Body x6',                   schedule: ['Full Body', 'Full Body', 'Full Body', 'Full Body', 'Full Body', 'Full Body'] },
    { name: 'Bodybuilder High Volume Split',   schedule: ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Weak Points'] },
    { name: 'Strength / Hypertrophy Rotation',schedule: ['Strength', 'Hypertrophy', 'Strength', 'Hypertrophy', 'Strength', 'Hypertrophy'] },
    { name: 'Push / Legs / Pull x2',          schedule: ['Push', 'Legs', 'Pull', 'Push', 'Legs', 'Pull'] },
  ],
  7: [
    { name: 'Push / Pull / Legs Repeat',       schedule: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs', 'Push'] },
    { name: 'Full Body Daily',                 schedule: ['Full Body', 'Full Body', 'Full Body', 'Full Body', 'Full Body', 'Full Body', 'Full Body'] },
    { name: 'Rotating Muscle Group Split',     schedule: ['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Full Body', 'Core & Cardio'] },
    { name: 'Specialization Split',            schedule: ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Full Body', 'Weak Points'] },
    { name: 'Hybrid Athlete Split',            schedule: ['Strength', 'Conditioning', 'Hypertrophy', 'Cardio', 'Power', 'Endurance', 'Recovery'] },
    { name: 'Double Frequency Bro Split',      schedule: ['Chest & Arms', 'Back & Shoulders', 'Legs', 'Chest & Arms', 'Back & Shoulders', 'Legs', 'Chest & Arms'] },
    { name: 'Upper / Lower Repeat + Full Body',schedule: ['Upper', 'Lower', 'Upper', 'Lower', 'Upper', 'Lower', 'Full Body'] },
  ],
};

// Color palette for every possible focus label
const FOCUS_PALETTE = {
  // Primary movement patterns
  Push:               { color: '#5B4FE9', bg: '#EEF0FF' },
  Pull:               { color: '#00C9A7', bg: '#E6FFF9' },
  Legs:               { color: '#FF6B6B', bg: '#FFF0F0' },
  'Full Body':        { color: '#FF9500', bg: '#FFF3E0' },

  // Upper / Lower
  Upper:              { color: '#5B4FE9', bg: '#EEF0FF' },
  Lower:              { color: '#FF6B6B', bg: '#FFF0F0' },

  // Muscle groups
  Chest:              { color: '#5B4FE9', bg: '#EEF0FF' },
  Back:               { color: '#00C9A7', bg: '#E6FFF9' },
  Shoulders:          { color: '#FF9500', bg: '#FFF3E0' },
  Arms:               { color: '#5B9FE9', bg: '#EEF5FF' },

  // Combined muscle groups
  'Chest & Back':     { color: '#5B4FE9', bg: '#EEF0FF' },
  'Shoulders & Arms': { color: '#FF9500', bg: '#FFF3E0' },
  'Arms & Legs':      { color: '#FF6B6B', bg: '#FFF0F0' },
  'Chest & Arms':     { color: '#5B4FE9', bg: '#EEF0FF' },
  'Back & Shoulders': { color: '#00C9A7', bg: '#E6FFF9' },

  // Structural
  Torso:              { color: '#5B4FE9', bg: '#EEF0FF' },
  Limbs:              { color: '#FF6B6B', bg: '#FFF0F0' },

  // Training styles
  Strength:           { color: '#FF6B6B', bg: '#FFF0F0' },
  Hypertrophy:        { color: '#5B4FE9', bg: '#EEF0FF' },
  Conditioning:       { color: '#00C9A7', bg: '#E6FFF9' },
  Accessories:        { color: '#8B8FA8', bg: '#F2F4F8' },
  'Weak Points':      { color: '#FF9500', bg: '#FFF3E0' },
  'Core & Cardio':    { color: '#00C9A7', bg: '#E6FFF9' },
  Cardio:             { color: '#00C9A7', bg: '#E6FFF9' },
  Power:              { color: '#FF6B6B', bg: '#FFF0F0' },
  Endurance:          { color: '#5B9FE9', bg: '#EEF5FF' },
  Recovery:           { color: '#66BB6A', bg: '#F0FAF0' },
};

const FALLBACK = { color: '#8B8FA8', bg: '#F2F4F8' };

export function getFocusColor(focus) {
  return FOCUS_PALETTE[focus] || FALLBACK;
}
