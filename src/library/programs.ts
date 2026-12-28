/**
 * Ready-made workouts. They are named for a training style, never for a person:
 * using someone's name to sell an app can need their permission.
 */
export const STYLES = ['Beginner', 'Popular splits', 'Strength', 'Bodybuilding classics', 'Athlete', 'No equipment'] as const;
export type Style = (typeof STYLES)[number];

export interface ProgramDay { name: string; exercises: string[] }
export interface Program {
  id: string;
  name: string;
  style: Style;
  about: string;
  /** How to run it: days, sets and reps as guidance only. Nothing is filled in for you. */
  plan: string[];
  goodFor: string;
  days: ProgramDay[];
}

export const PROGRAMS: Program[] = [
  { id: 'starter', name: 'Full-body starter', style: 'Beginner', goodFor: 'Your first few months of lifting',
    about: 'Two short workouts that cover your whole body with simple moves.',
    plan: ['Train three days a week and swap between A and B.', 'Do 3 sets of 8 to 12 reps.', 'Add a little weight when you can do 12 on every set.'],
    days: [
      { name: 'Starter A', exercises: ['gobletSquat', 'benchDumbbell', 'dumbbellRow', 'plank'] },
      { name: 'Starter B', exercises: ['romanianDeadlift', 'seatedPress', 'pulldown', 'deadBug'] },
    ] },
  { id: 'dumbbellOnly', name: 'Just dumbbells', style: 'Beginner', goodFor: 'A home gym or a crowded one',
    about: 'One whole-body workout you can do with a pair of dumbbells and a bench.',
    plan: ['Do it two or three days a week, with a rest day between.', 'Do 3 sets of 8 to 12 reps.'],
    days: [{ name: 'Just dumbbells', exercises: ['gobletSquat', 'benchDumbbell', 'dumbbellRow', 'reverseLunge', 'lateralRaise', 'hammerCurl'] }] },
  { id: 'pushPullLegs', name: 'Push, pull, legs', style: 'Popular splits', goodFor: 'Training three to six days a week',
    about: 'The most common gym split. Muscles that work together get trained together.',
    plan: ['Go push, pull, legs, then rest or repeat.', 'Do 3 or 4 sets of 6 to 12 reps.'],
    days: [
      { name: 'Push day', exercises: ['benchPress', 'overheadPress', 'inclinePress', 'lateralRaise', 'pushdown'] },
      { name: 'Pull day', exercises: ['deadlift', 'pullUp', 'cableRow', 'facePull', 'barbellCurl'] },
      { name: 'Leg day', exercises: ['backSquat', 'romanianDeadlift', 'legPress', 'legCurl', 'calfRaise'] },
    ] },
  { id: 'upperLower', name: 'Upper and lower', style: 'Popular splits', goodFor: 'Training four days a week',
    about: 'One day for your upper body and one for your lower body, each done twice a week.',
    plan: ['Try upper, lower, rest, upper, lower.', 'Do 3 or 4 sets of 6 to 10 reps.'],
    days: [
      { name: 'Upper body', exercises: ['benchPress', 'barbellRow', 'seatedPress', 'pulldown', 'hammerCurl', 'pushdown'] },
      { name: 'Lower body', exercises: ['backSquat', 'romanianDeadlift', 'splitSquat', 'legCurl', 'calfRaise', 'hangingRaise'] },
    ] },
  { id: 'fiveByFive', name: 'Classic five by five', style: 'Strength', goodFor: 'Getting stronger on the big lifts',
    about: 'A simple barbell plan built on a few heavy lifts and small, steady jumps in weight.',
    plan: ['Train three days a week and swap between A and B.', 'Do 5 sets of 5 reps, but only 1 set of 5 for deadlifts.', 'Start light and add a little weight each time you get every rep.'],
    days: [
      { name: 'Five by five A', exercises: ['backSquat', 'benchPress', 'barbellRow'] },
      { name: 'Five by five B', exercises: ['backSquat', 'overheadPress', 'deadlift'] },
    ] },
  { id: 'goldenEra', name: 'Golden-era volume', style: 'Bodybuilding classics', goodFor: 'Experienced lifters with time to train',
    about: 'The high-volume style that 1970s bodybuilding is known for: opposite muscles paired together, and lots of sets.',
    plan: ['Run the three days in order, then rest. Champions repeated it twice a week, but once is plenty to start.', 'Do 4 sets of 8 to 12 reps.', 'Go back and forth between a chest move and a back move to save time.'],
    days: [
      { name: 'Golden-era chest and back', exercises: ['benchPress', 'inclinePress', 'pullover', 'pullUp', 'barbellRow', 'cableRow'] },
      { name: 'Golden-era shoulders and arms', exercises: ['overheadPress', 'lateralRaise', 'barbellCurl', 'hammerCurl', 'skullCrusher', 'pushdown'] },
      { name: 'Golden-era legs', exercises: ['backSquat', 'legExtension', 'legCurl', 'goodMorning', 'calfRaise', 'sitUp'] },
    ] },
  { id: 'oneHardSet', name: 'One hard set', style: 'Bodybuilding classics', goodFor: 'Experienced lifters who are short on time',
    about: 'The opposite of high volume: warm up, do one all-out set of each move, then rest for days.',
    plan: ['Warm up well first.', 'Do 1 set of 6 to 10 reps, stopping when you can’t do another with good form.', 'Rest at least two days before the next workout.', 'Prefer machines, or use a spotter and safety bars, because these sets go to your limit.'],
    days: [
      { name: 'One hard set: chest and back', exercises: ['cableFly', 'inclinePress', 'pulldown', 'cableRow'] },
      { name: 'One hard set: legs', exercises: ['legExtension', 'legPress', 'legCurl', 'calfRaise'] },
      { name: 'One hard set: shoulders and arms', exercises: ['lateralRaise', 'facePull', 'barbellCurl', 'pushdown', 'dip'] },
    ] },
  { id: 'gridiron', name: 'Gridiron power', style: 'Athlete', goodFor: 'Lifters who already know the barbell basics',
    about: 'Football-style training: explosive work first, then heavy lifts, then hard conditioning.',
    plan: ['Do each day once a week with a rest day between.', 'Do 4 or 5 sets of 3 fast reps for jumps and cleans, and rest fully.', 'Do 4 sets of 5 or 6 reps for the big lifts.'],
    days: [
      { name: 'Gridiron lower', exercises: ['boxJump', 'powerClean', 'backSquat', 'romanianDeadlift', 'sledPush'] },
      { name: 'Gridiron upper', exercises: ['benchPress', 'pullUp', 'landminePress', 'dumbbellRow', 'farmersCarry'] },
    ] },
  { id: 'sprinter', name: 'Sprinter legs', style: 'Athlete', goodFor: 'Running faster and jumping higher',
    about: 'Jumps, single-leg strength and strong hamstrings.',
    plan: ['Do it once or twice a week, not the day before a race or game.', 'Do 4 sets of 3 jumps, then 3 sets of 5 to 8 reps for the rest.'],
    days: [{ name: 'Sprinter legs', exercises: ['boxJump', 'hipThrust', 'splitSquat', 'singleLegDeadlift', 'nordicCurl', 'calfRaise'] }] },
  { id: 'fighter', name: 'Fighter conditioning', style: 'Athlete', goodFor: 'Building an engine',
    about: 'A fast, sweaty circuit in the style of combat-sport training.',
    plan: ['Do 10 reps of each move back to back.', 'Rest one or two minutes, then repeat for 3 to 5 rounds.', 'Pick light weights you can move quickly.'],
    days: [{ name: 'Fighter conditioning', exercises: ['kettlebellSwing', 'burpee', 'renegadeRow', 'thruster', 'mountainClimber'] }] },
  { id: 'bodyweight', name: 'Bodyweight basics', style: 'No equipment', goodFor: 'Home, hotels and travel',
    about: 'A whole-body workout that needs only a floor.',
    plan: ['Do it three days a week.', 'Do 3 sets of each. Stop with one or two reps left in you.'],
    days: [{ name: 'Bodyweight basics', exercises: ['pushUp', 'gluteBridge', 'cossackSquat', 'pikePushUp', 'wallSit', 'plank'] }] },
  { id: 'coreReset', name: 'Core and back care', style: 'No equipment', goodFor: 'Rest days and warm-ups',
    about: 'Slow, controlled core moves that take about ten minutes.',
    plan: ['Do 2 or 3 sets of 8 slow reps on each side.'],
    days: [{ name: 'Core and back care', exercises: ['deadBug', 'birdDog', 'gluteBridge', 'plank'] }] },
];
