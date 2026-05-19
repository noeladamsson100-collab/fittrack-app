// Comprehensive exercise database — sorted alphabetically
export const EXERCISES = [
  // A
  'Ab Wheel Rollout',
  'Arnold Press',
  'Assisted Chin-Up',
  'Assisted Dip',

  // B
  'Back Extension',
  'Back Squat',
  'Ball Slam',
  'Barbell Curl',
  'Barbell Hip Thrust',
  'Barbell Row',
  'Barbell Shrug',
  'Battle Ropes',
  'Behind-the-Neck Press',
  'Bench Press',
  'Bent-Over Lateral Raise',
  'Bent-Over Row',
  'Bicep Curl',
  'Box Jump',
  'Box Squat',
  'Bradford Press',
  'Bulgarian Split Squat',
  'Burpee',

  // C
  'Cable Crossover',
  'Cable Curl',
  'Cable Face Pull',
  'Cable Fly',
  'Cable Kickback',
  'Cable Lateral Raise',
  'Cable Pull-Through',
  'Cable Row',
  'Cable Tricep Pushdown',
  'Calf Raise',
  'Chest Dip',
  'Chest Fly',
  'Chest Press Machine',
  'Chin-Up',
  'Clean and Jerk',
  'Clean and Press',
  'Close-Grip Bench Press',
  'Concentration Curl',
  'Crunch',
  'Cycling',

  // D
  'Dead Hang',
  'Deadlift',
  'Decline Bench Press',
  'Decline Crunch',
  'Diamond Push-Up',
  'Dip',
  'Donkey Calf Raise',
  'Dumbbell Curl',
  'Dumbbell Fly',
  'Dumbbell Front Raise',
  'Dumbbell Lateral Raise',
  'Dumbbell Lunge',
  'Dumbbell Press',
  'Dumbbell Row',
  'Dumbbell Shrug',
  'Dumbbell Squat',

  // E
  'EZ Bar Curl',
  'EZ Bar Skullcrusher',
  'Elliptical',

  // F
  'Face Pull',
  'Farmer\'s Carry',
  'Flat Bench Dumbbell Fly',
  'Floor Press',
  'Foam Rolling',
  'Front Raise',
  'Front Squat',

  // G
  'Glute Bridge',
  'Glute Kickback',
  'Goblet Squat',
  'Good Morning',
  'Hack Squat',

  // H
  'Hammer Curl',
  'Hanging Knee Raise',
  'Hanging Leg Raise',
  'Hip Thrust',
  'Hyperextension',

  // I
  'Incline Bench Press',
  'Incline Curl',
  'Incline Dumbbell Fly',
  'Incline Dumbbell Press',

  // J
  'Jumping Jack',
  'Jump Squat',

  // K
  'Kettlebell Clean',
  'Kettlebell Goblet Squat',
  'Kettlebell Press',
  'Kettlebell Row',
  'Kettlebell Swing',
  'Knee Raise',

  // L
  'Lateral Band Walk',
  'Lateral Raise',
  'Lat Pulldown',
  'Leg Curl',
  'Leg Extension',
  'Leg Press',
  'Leg Raise',
  'Low Cable Row',
  'Lunge',
  'Lying Tricep Extension',

  // M
  'Machine Chest Press',
  'Machine Fly',
  'Machine Row',
  'Military Press',
  'Mountain Climber',

  // N
  'Neutral-Grip Pull-Up',

  // O
  'Overhead Press',
  'Overhead Squat',
  'Overhead Tricep Extension',

  // P
  'Pec Deck',
  'Pendlay Row',
  'Plank',
  'Plank with Rotation',
  'Preacher Curl',
  'Pull-Up',
  'Push-Up',
  'Push Press',

  // R
  'Rack Pull',
  'Rear Delt Fly',
  'Resistance Band Row',
  'Reverse Curl',
  'Reverse Fly',
  'Reverse Lunge',
  'Romanian Deadlift',
  'Rope Climb',
  'Rope Pushdown',
  'Running',

  // S
  'Seated Cable Row',
  'Seated Calf Raise',
  'Seated Dumbbell Curl',
  'Seated Leg Curl',
  'Seated Overhead Press',
  'Shoulder Press',
  'Side Lateral Raise',
  'Side Plank',
  'Single-Arm Dumbbell Row',
  'Single-Leg Deadlift',
  'Skull Crusher',
  'Smith Machine Squat',
  'Squat',
  'Stairmaster',
  'Standing Calf Raise',
  'Step-Up',
  'Stiff-Leg Deadlift',
  'Straight-Bar Pushdown',
  'Sumo Deadlift',
  'Superman Hold',

  // T
  'T-Bar Row',
  'Tricep Dip',
  'Tricep Kickback',
  'Tricep Pushdown',

  // U
  'Upright Row',

  // V
  'V-Up',

  // W
  'Walking Lunge',
  'Wide-Grip Lat Pulldown',
  'Wide-Grip Pull-Up',

  // Z
  'Zercher Squat',
  'Zottman Curl',
];

export const searchExercises = (query) => {
  if (!query || query.trim().length === 0) return [];
  const q = query.toLowerCase().trim();
  const matches = EXERCISES.filter(e => e.toLowerCase().includes(q));
  // Prioritize names that start with the query
  matches.sort((a, b) => {
    const aStarts = a.toLowerCase().startsWith(q);
    const bStarts = b.toLowerCase().startsWith(q);
    if (aStarts && !bStarts) return -1;
    if (!aStarts && bStarts) return 1;
    return a.localeCompare(b);
  });
  return matches.slice(0, 7);
};
