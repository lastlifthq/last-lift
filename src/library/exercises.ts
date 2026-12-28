/** The built-in exercise bank. Text is original; muscle tags were checked against free-exercise-db (public domain). */
export const MUSCLES = ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Forearms', 'Traps', 'Core', 'Glutes', 'Quads', 'Hamstrings', 'Inner thighs', 'Calves'] as const;
export const KINDS = ['Push', 'Pull', 'Legs', 'Core', 'Full body'] as const;
export const EQUIPMENT = ['Barbell', 'Dumbbell', 'Kettlebell', 'Cable', 'Machine', 'Bodyweight'] as const;

export type Muscle = (typeof MUSCLES)[number];
export type Kind = (typeof KINDS)[number];
export type Equipment = (typeof EQUIPMENT)[number];

export interface BankExercise {
  /** Saved on the phone with your exercise. Never change one that has shipped. */
  id: string;
  name: string;
  kind: Kind;
  equipment: Equipment;
  /** Muscles that do most of the work, then the ones that help. */
  main: Muscle[];
  helps: Muscle[];
  about: string;
  steps: string[];
  watchFor: string;
  /** Less common moves, shown with their own filter. */
  unusual?: boolean;
  /** Other names people search for. */
  also?: string[];
}

export const BANK: BankExercise[] = [
  // ----- Push -----
  { id: 'benchPress', name: 'Barbell bench press', kind: 'Push', equipment: 'Barbell', main: ['Chest'], helps: ['Shoulders', 'Triceps'], also: ['Bench press', 'Flat bench'],
    about: 'The classic chest lift. You press a barbell up from your chest while lying on a flat bench.',
    steps: ['Lie back with your eyes under the bar and both feet flat on the floor.', 'Grip a little wider than your shoulders and squeeze your shoulder blades together.', 'Lower the bar to the middle of your chest with control.', 'Press it back up until your arms are straight.'],
    watchFor: 'Use a spotter or safety bars when the weight is heavy.' },
  { id: 'benchDumbbell', name: 'Dumbbell bench press', kind: 'Push', equipment: 'Dumbbell', main: ['Chest'], helps: ['Shoulders', 'Triceps'],
    about: 'A flat bench press with a dumbbell in each hand, so both sides have to do their own share.',
    steps: ['Sit on the bench with the dumbbells on your thighs, then lie back with them at your chest.', 'Press both up until your arms are straight over your chest.', 'Lower them slowly until your elbows are just below the bench.'],
    watchFor: 'Keep your wrists stacked over your elbows.' },
  { id: 'inclinePress', name: 'Incline dumbbell press', kind: 'Push', equipment: 'Dumbbell', main: ['Chest'], helps: ['Shoulders', 'Triceps'], also: ['Incline bench press'],
    about: 'A press on a tilted bench that puts more of the work on your upper chest.',
    steps: ['Set the bench to a low tilt, about 30 to 45 degrees.', 'Start with the dumbbells beside your upper chest.', 'Press up and slightly in until your arms are straight.', 'Lower slowly to where you started.'],
    watchFor: 'If your shoulders take over, lower the tilt of the bench.' },
  { id: 'pushUp', name: 'Push-up', kind: 'Push', equipment: 'Bodyweight', main: ['Chest'], helps: ['Shoulders', 'Triceps', 'Core'], also: ['Pushup', 'Press up'],
    about: 'A press you can do anywhere, using your body as the weight.',
    steps: ['Set your hands just wider than your shoulders, with your body in one straight line.', 'Lower until your chest is just above the floor.', 'Push the floor away until your arms are straight.'],
    watchFor: 'Don’t let your hips sag. Raise your hands onto a bench to make it easier.' },
  { id: 'overheadPress', name: 'Overhead press', kind: 'Push', equipment: 'Barbell', main: ['Shoulders'], helps: ['Triceps', 'Core'], also: ['Military press', 'OHP', 'Shoulder press'],
    about: 'A standing press from your shoulders to straight overhead.',
    steps: ['Hold the bar at your collarbones with your hands just outside your shoulders.', 'Squeeze your glutes and brace your stomach.', 'Press straight up, moving your head back a little so the bar can pass.', 'Finish with the bar over the middle of your feet, then lower it to your shoulders.'],
    watchFor: 'If your lower back arches hard, the weight is too heavy.' },
  { id: 'seatedPress', name: 'Seated dumbbell shoulder press', kind: 'Push', equipment: 'Dumbbell', main: ['Shoulders'], helps: ['Triceps'],
    about: 'An overhead press with your back supported, so your shoulders can do the work.',
    steps: ['Sit tall against the backrest with the dumbbells at ear height.', 'Press up until your arms are nearly straight.', 'Lower back to ear height with control.'],
    watchFor: 'Keep your lower back against the pad.' },
  { id: 'dip', name: 'Dip', kind: 'Push', equipment: 'Bodyweight', main: ['Triceps', 'Chest'], helps: ['Shoulders'], also: ['Dips', 'Parallel bar dip'],
    about: 'You lower and press your whole body between two parallel bars.',
    steps: ['Support yourself on straight arms.', 'Lean forward a little and bend your elbows.', 'Lower until your upper arms are about level with the floor.', 'Press back up.'],
    watchFor: 'Stop lower than feels strong and your shoulders pay for it. Go only as deep as is comfortable.' },
  { id: 'lateralRaise', name: 'Lateral raise', kind: 'Push', equipment: 'Dumbbell', main: ['Shoulders'], helps: ['Traps'], also: ['Side raise'],
    about: 'A light raise out to the sides that builds the outside of your shoulders.',
    steps: ['Stand with a light dumbbell in each hand and your elbows slightly bent.', 'Raise your arms out to the sides until they’re about shoulder height.', 'Lower them slowly.'],
    watchFor: 'If you have to swing, go lighter.' },
  { id: 'cableFly', name: 'Cable fly', kind: 'Push', equipment: 'Cable', main: ['Chest'], helps: ['Shoulders'], also: ['Chest fly', 'Cable crossover'],
    about: 'A hugging motion against two cables that works your chest without much help from your arms.',
    steps: ['Stand between two cables with a handle in each hand and one foot forward.', 'Keep a slight bend in your elbows.', 'Bring your hands together in front of your chest.', 'Open back up slowly until you feel a stretch.'],
    watchFor: 'Keep the bend in your elbows the same the whole time.' },
  { id: 'pushdown', name: 'Triceps pushdown', kind: 'Push', equipment: 'Cable', main: ['Triceps'], helps: [], also: ['Tricep pushdown', 'Rope pushdown'],
    about: 'You push a cable handle down until your arms are straight, working the back of your upper arms.',
    steps: ['Stand facing a high cable and tuck your elbows to your sides.', 'Push down until your arms are straight.', 'Let the handle rise to about chest height without moving your elbows.'],
    watchFor: 'Your elbows should stay pinned in place.' },
  { id: 'overheadExtension', name: 'Overhead triceps extension', kind: 'Push', equipment: 'Dumbbell', main: ['Triceps'], helps: ['Shoulders'],
    about: 'A triceps move done overhead, which works the muscle in a stretched position.',
    steps: ['Hold one dumbbell overhead with both hands.', 'Bend your elbows to lower it behind your head.', 'Straighten your arms to bring it back up.'],
    watchFor: 'Keep your upper arms close to your ears.' },
  { id: 'skullCrusher', name: 'Skull crusher', kind: 'Push', equipment: 'Barbell', main: ['Triceps'], helps: ['Forearms'], also: ['Lying triceps extension'],
    about: 'A lying triceps extension where only your forearms move.',
    steps: ['Lie on a bench with the bar held over your chest on straight arms.', 'Bend only your elbows to lower the bar toward your forehead.', 'Straighten your arms to finish.'],
    watchFor: 'Start light and move slowly near your head.' },
  { id: 'pikePushUp', name: 'Pike push-up', kind: 'Push', equipment: 'Bodyweight', main: ['Shoulders'], helps: ['Triceps', 'Chest'], unusual: true,
    about: 'A push-up with your hips high, which turns it into a shoulder press with no equipment.',
    steps: ['Start in a push-up and walk your feet in until your hips are high.', 'Bend your elbows to bring the top of your head toward the floor.', 'Press back up.'],
    watchFor: 'Keep your weight over your hands, not your feet.' },
  { id: 'landminePress', name: 'Landmine press', kind: 'Push', equipment: 'Barbell', main: ['Shoulders'], helps: ['Chest', 'Triceps', 'Core'], unusual: true,
    about: 'You press one end of a barbell while the other end stays anchored on the floor. It’s an easier angle for many shoulders than pressing straight up.',
    steps: ['Wedge one end of the bar in a landmine holder or a corner.', 'Hold the other end at your shoulder.', 'Press up and forward until your arm is straight.', 'Lower it back to your shoulder.'],
    watchFor: 'Don’t let your body twist toward the working arm.' },

  // ----- Pull -----
  { id: 'pullUp', name: 'Pull-up', kind: 'Pull', equipment: 'Bodyweight', main: ['Back'], helps: ['Biceps', 'Forearms'], also: ['Pullup'],
    about: 'You hang from a bar with your palms facing away and pull your chin over it.',
    steps: ['Hang with your hands wider than your shoulders.', 'Pull your elbows down toward your ribs.', 'Get your chin over the bar, then lower all the way down.'],
    watchFor: 'Can’t do one yet? Use a band, or jump up and lower yourself slowly.' },
  { id: 'chinUp', name: 'Chin-up', kind: 'Pull', equipment: 'Bodyweight', main: ['Back', 'Biceps'], helps: ['Forearms'], also: ['Chinup'],
    about: 'Like a pull-up, but with your palms facing you, so your biceps help more.',
    steps: ['Hang with your palms facing you and your hands shoulder width apart.', 'Pull until your chin is over the bar.', 'Lower until your arms are straight.'],
    watchFor: 'Avoid swinging your legs to get up.' },
  { id: 'pulldown', name: 'Lat pulldown', kind: 'Pull', equipment: 'Cable', main: ['Back'], helps: ['Biceps', 'Shoulders'],
    about: 'A seated version of the pull-up where you choose the weight.',
    steps: ['Sit with your thighs snug under the pads and take a wide grip.', 'Pull the bar down to your upper chest.', 'Let it rise slowly until your arms are straight.'],
    watchFor: 'Lean back only slightly. Pull with your elbows, not your body weight.' },
  { id: 'barbellRow', name: 'Barbell row', kind: 'Pull', equipment: 'Barbell', main: ['Back'], helps: ['Biceps', 'Shoulders'], also: ['Bent over row'],
    about: 'A bent-over row that builds the middle of your back.',
    steps: ['Hinge forward with a flat back and the bar hanging below your shoulders.', 'Pull the bar to your lower ribs.', 'Pause, then lower it with control.'],
    watchFor: 'Hold the same body angle for the whole set.' },
  { id: 'dumbbellRow', name: 'One-arm dumbbell row', kind: 'Pull', equipment: 'Dumbbell', main: ['Back'], helps: ['Biceps', 'Shoulders'],
    about: 'A row done one side at a time with a bench for support.',
    steps: ['Put one knee and the same-side hand on a bench.', 'Let the dumbbell hang from your other arm.', 'Pull it toward your hip.', 'Lower until your arm is straight.'],
    watchFor: 'Keep your shoulders level. Don’t twist to lift it.' },
  { id: 'cableRow', name: 'Seated cable row', kind: 'Pull', equipment: 'Cable', main: ['Back'], helps: ['Biceps', 'Shoulders'],
    about: 'A steady seated row for the middle of your back.',
    steps: ['Sit with your feet on the plate and your knees slightly bent.', 'Pull the handle to your stomach and squeeze your shoulder blades together.', 'Let your arms straighten slowly.'],
    watchFor: 'Keep your body nearly still. Rocking back is cheating the row.' },
  { id: 'facePull', name: 'Face pull', kind: 'Pull', equipment: 'Cable', main: ['Shoulders'], helps: ['Back', 'Traps'],
    about: 'A light pull toward your face that works the back of your shoulders.',
    steps: ['Set a rope at about face height.', 'Pull it toward your forehead with your elbows high.', 'Finish with your hands beside your ears, then return slowly.'],
    watchFor: 'Go light and slow. This isn’t a strength lift.' },
  { id: 'barbellCurl', name: 'Barbell curl', kind: 'Pull', equipment: 'Barbell', main: ['Biceps'], helps: ['Forearms'], also: ['Bicep curl', 'Biceps curl'],
    about: 'The basic biceps builder.',
    steps: ['Stand holding the bar with your palms facing forward.', 'Curl it up without moving your elbows.', 'Lower slowly until your arms are straight.'],
    watchFor: 'If your back swings, use less weight.' },
  { id: 'hammerCurl', name: 'Hammer curl', kind: 'Pull', equipment: 'Dumbbell', main: ['Biceps'], helps: ['Forearms'],
    about: 'A curl with your palms facing each other, which brings in more of your forearms.',
    steps: ['Hold the dumbbells at your sides with your palms facing in.', 'Curl them up with your thumbs on top.', 'Lower slowly.'],
    watchFor: 'Keep your elbows close to your ribs.' },
  { id: 'shrug', name: 'Dumbbell shrug', kind: 'Pull', equipment: 'Dumbbell', main: ['Traps'], helps: ['Forearms'],
    about: 'A short lift for the muscles between your neck and shoulders.',
    steps: ['Stand with a dumbbell in each hand.', 'Lift your shoulders straight up toward your ears.', 'Hold for a second, then lower.'],
    watchFor: 'Go straight up and down. Don’t roll your shoulders.' },
  { id: 'invertedRow', name: 'Inverted row', kind: 'Pull', equipment: 'Bodyweight', main: ['Back'], helps: ['Biceps', 'Core'], also: ['Bodyweight row', 'Australian pull-up'], unusual: true,
    about: 'A row using your own body, done hanging under a low bar. It’s a good step toward pull-ups.',
    steps: ['Set a bar at about waist height and hang under it with your heels on the floor.', 'Keep your body straight and pull your chest to the bar.', 'Lower until your arms are straight.'],
    watchFor: 'Bend your knees to make it easier.' },
  { id: 'pullover', name: 'Dumbbell pullover', kind: 'Pull', equipment: 'Dumbbell', main: ['Chest', 'Back'], helps: ['Triceps', 'Shoulders'], unusual: true,
    about: 'An old-school move that stretches and works your chest and back together.',
    steps: ['Lie on a bench holding one dumbbell over your chest with both hands.', 'Keep your elbows slightly bent and lower it back behind your head.', 'Pull it back over your chest.'],
    watchFor: 'Stop when you feel a stretch. Don’t force it lower.' },

  // ----- Legs -----
  { id: 'backSquat', name: 'Back squat', kind: 'Legs', equipment: 'Barbell', main: ['Quads'], helps: ['Glutes', 'Hamstrings', 'Core'], also: ['Squat', 'Barbell squat'],
    about: 'The main leg lift: a deep knee bend with a barbell across your upper back.',
    steps: ['Set the bar on your upper back, not your neck, and stand with your feet about shoulder width apart.', 'Take a breath and brace your stomach.', 'Sit down between your hips until your thighs are about level with the floor.', 'Drive up through your whole foot.'],
    watchFor: 'Set the safety bars just below your lowest point, and keep your knees in line with your toes.' },
  { id: 'frontSquat', name: 'Front squat', kind: 'Legs', equipment: 'Barbell', main: ['Quads'], helps: ['Glutes', 'Core'],
    about: 'A squat with the bar on the front of your shoulders, which keeps you more upright.',
    steps: ['Rest the bar on your front shoulders with your elbows high.', 'Squat straight down.', 'Stand up while keeping your elbows up.'],
    watchFor: 'If your elbows drop, the bar will roll forward.' },
  { id: 'gobletSquat', name: 'Goblet squat', kind: 'Legs', equipment: 'Dumbbell', main: ['Quads'], helps: ['Glutes', 'Core'],
    about: 'A squat holding one dumbbell at your chest. It’s the easiest way to learn to squat.',
    steps: ['Hold a dumbbell upright against your chest.', 'Squat down until your elbows are near your knees.', 'Stand back up.'],
    watchFor: 'Keep your heels on the floor.' },
  { id: 'legPress', name: 'Leg press', kind: 'Legs', equipment: 'Machine', main: ['Quads'], helps: ['Glutes', 'Hamstrings'],
    about: 'A machine press for your legs with your back fully supported.',
    steps: ['Set your feet shoulder width apart on the plate.', 'Lower the plate until your knees are bent to about 90 degrees.', 'Press back up without locking your knees hard.'],
    watchFor: 'Stop before your lower back lifts off the pad.' },
  { id: 'deadlift', name: 'Deadlift', kind: 'Pull', equipment: 'Barbell', main: ['Glutes', 'Hamstrings', 'Back'], helps: ['Quads', 'Traps', 'Forearms', 'Core'], also: ['Conventional deadlift'],
    about: 'You pick a barbell up off the floor and stand tall with it. It works almost everything on the back of your body.',
    steps: ['Stand with the bar over the middle of your feet.', 'Bend down and grip it just outside your legs.', 'Flatten your back, lift your chest and take the slack out of the bar.', 'Push the floor away and stand up tall.', 'Lower it along your legs.'],
    watchFor: 'If your back rounds, stop and use less weight.' },
  { id: 'romanianDeadlift', name: 'Romanian deadlift', kind: 'Legs', equipment: 'Barbell', main: ['Hamstrings'], helps: ['Glutes', 'Back'], also: ['RDL'],
    about: 'A deadlift from the top down that stretches and works the back of your legs.',
    steps: ['Stand holding the bar with your knees slightly bent.', 'Push your hips back and slide the bar down your thighs.', 'Stop when you feel a strong stretch, around mid shin.', 'Drive your hips forward to stand.'],
    watchFor: 'This is a hip bend, not a knee bend. Keep the bar close to your legs.' },
  { id: 'hipThrust', name: 'Hip thrust', kind: 'Legs', equipment: 'Barbell', main: ['Glutes'], helps: ['Hamstrings', 'Quads'],
    about: 'A glute lift with your upper back on a bench and a barbell across your hips.',
    steps: ['Rest your shoulder blades on a bench with a padded bar over your hips.', 'Plant your feet so your shins are upright at the top.', 'Drive your hips up until your body is level.', 'Squeeze, then lower.'],
    watchFor: 'Tuck your chin and finish with your glutes, not your lower back.' },
  { id: 'reverseLunge', name: 'Reverse lunge', kind: 'Legs', equipment: 'Dumbbell', main: ['Quads'], helps: ['Glutes', 'Hamstrings'], also: ['Lunge', 'Lunges'],
    about: 'You step back into a lunge, which tends to be easier on your knees than stepping forward.',
    steps: ['Stand with a dumbbell in each hand.', 'Step one foot back and lower until your back knee is just above the floor.', 'Push through your front foot to stand.', 'Finish one side or switch each rep.'],
    watchFor: 'Keep most of your weight on your front foot.' },
  { id: 'splitSquat', name: 'Bulgarian split squat', kind: 'Legs', equipment: 'Dumbbell', main: ['Quads', 'Glutes'], helps: ['Hamstrings'],
    about: 'A one-leg squat with your back foot raised on a bench.',
    steps: ['Stand in front of a bench and rest the top of one foot on it.', 'Lower straight down until your front thigh is about level with the floor.', 'Drive up through your front foot.'],
    watchFor: 'If you wobble, set your feet a little wider side to side.' },
  { id: 'stepUp', name: 'Step-up', kind: 'Legs', equipment: 'Dumbbell', main: ['Quads', 'Glutes'], helps: ['Hamstrings', 'Calves'],
    about: 'You step onto a box one leg at a time.',
    steps: ['Put your whole foot on a box that’s about knee height.', 'Stand up on it using the top leg.', 'Lower yourself slowly.'],
    watchFor: 'Don’t bounce off your back foot.' },
  { id: 'legExtension', name: 'Leg extension', kind: 'Legs', equipment: 'Machine', main: ['Quads'], helps: [],
    about: 'A machine that works the front of your thighs on their own.',
    steps: ['Sit with your knees lined up with the machine’s hinge.', 'Straighten your legs.', 'Hold for a second, then lower slowly.'],
    watchFor: 'Don’t kick the weight up.' },
  { id: 'legCurl', name: 'Leg curl', kind: 'Legs', equipment: 'Machine', main: ['Hamstrings'], helps: ['Calves'], also: ['Hamstring curl'],
    about: 'A machine that works the back of your thighs on their own.',
    steps: ['Set the pad just above your heels.', 'Curl your heels toward your glutes.', 'Lower slowly.'],
    watchFor: 'Keep your hips pressed into the bench.' },
  { id: 'calfRaise', name: 'Standing calf raise', kind: 'Legs', equipment: 'Dumbbell', main: ['Calves'], helps: [],
    about: 'You rise onto your toes to work your calves.',
    steps: ['Stand with a dumbbell in each hand.', 'Rise as high as you can onto the balls of your feet.', 'Pause, then lower all the way.'],
    watchFor: 'Slow reps beat bouncing. Stand on a step to go deeper.' },
  { id: 'gluteBridge', name: 'Glute bridge', kind: 'Legs', equipment: 'Bodyweight', main: ['Glutes'], helps: ['Hamstrings', 'Core'],
    about: 'A floor version of the hip thrust that needs no equipment.',
    steps: ['Lie on your back with your knees bent and feet flat.', 'Lift your hips until your body is straight from shoulders to knees.', 'Squeeze, then lower.'],
    watchFor: 'Push through your heels.' },
  { id: 'sumoDeadlift', name: 'Sumo deadlift', kind: 'Pull', equipment: 'Barbell', main: ['Glutes', 'Hamstrings'], helps: ['Quads', 'Inner thighs', 'Back', 'Traps', 'Forearms'],
    about: 'A deadlift with a wide stance and your hands inside your knees, which keeps your back more upright.',
    steps: ['Take a wide stance with your toes turned out.', 'Grip the bar inside your knees.', 'Drop your hips, lift your chest and push your knees out.', 'Stand up tall.'],
    watchFor: 'Your knees should point the same way as your toes.' },
  { id: 'wallSit', name: 'Wall sit', kind: 'Legs', equipment: 'Bodyweight', main: ['Quads'], helps: ['Glutes'],
    about: 'You hold a sitting position against a wall with no chair.',
    steps: ['Lean your back against a wall and slide down until your thighs are level.', 'Hold with your feet flat.', 'Log your seconds in the reps box.'],
    watchFor: 'Don’t rest your hands on your thighs.' },
  { id: 'goodMorning', name: 'Good morning', kind: 'Legs', equipment: 'Barbell', main: ['Hamstrings'], helps: ['Glutes', 'Back'], unusual: true,
    about: 'You bow forward from the hips with a light bar on your back, working the back of your legs and lower back.',
    steps: ['Set a light bar on your upper back.', 'Push your hips back and lean forward with a flat back.', 'Stop before your back wants to round, then stand.'],
    watchFor: 'Start much lighter than your squat.' },
  { id: 'singleLegDeadlift', name: 'Single-leg Romanian deadlift', kind: 'Legs', equipment: 'Dumbbell', main: ['Hamstrings', 'Glutes'], helps: ['Core', 'Back'], unusual: true,
    about: 'A one-leg hinge that builds balance as well as strength.',
    steps: ['Stand on one leg holding a dumbbell.', 'Lean forward while your other leg goes straight back.', 'Stop when your body is about level, then stand up.'],
    watchFor: 'Keep your hips square to the floor. Hold a wall if you need to.' },
  { id: 'zercherSquat', name: 'Zercher squat', kind: 'Legs', equipment: 'Barbell', main: ['Quads'], helps: ['Glutes', 'Core', 'Back', 'Biceps'], unusual: true,
    about: 'A squat with the bar held in the crooks of your elbows. It’s awkward, and very hard on your core.',
    steps: ['Hold the bar in the bend of your elbows, close to your body.', 'Squat until your elbows are near your knees.', 'Stand up without letting the bar drift forward.'],
    watchFor: 'Use a bar pad or towel, and start light.' },
  { id: 'cossackSquat', name: 'Cossack squat', kind: 'Legs', equipment: 'Bodyweight', main: ['Quads', 'Inner thighs'], helps: ['Glutes', 'Hamstrings'], unusual: true,
    about: 'A side-to-side squat that builds strength and flexibility together.',
    steps: ['Stand with your feet very wide.', 'Sit down onto one leg while the other stays straight.', 'Push back up and switch sides.'],
    watchFor: 'Keep the heel of your bent leg down. Go only as low as you can.' },
  { id: 'nordicCurl', name: 'Nordic curl', kind: 'Legs', equipment: 'Bodyweight', main: ['Hamstrings'], helps: ['Glutes', 'Calves'], also: ['Nordic hamstring curl'], unusual: true,
    about: 'One of the hardest bodyweight leg moves. You lower yourself forward from your knees using only your hamstrings.',
    steps: ['Kneel on something soft with your ankles held down.', 'Keep your body straight and lower yourself forward as slowly as you can.', 'Catch yourself with your hands and push back up.'],
    watchFor: 'Expect to be sore. Start with only a few reps.' },

  // ----- Core -----
  { id: 'plank', name: 'Plank', kind: 'Core', equipment: 'Bodyweight', main: ['Core'], helps: ['Shoulders', 'Glutes'],
    about: 'You hold your body in a straight line on your forearms.',
    steps: ['Set your elbows under your shoulders.', 'Squeeze your glutes and stomach and hold a straight line.', 'Log your seconds in the reps box.'],
    watchFor: 'End the set when your hips start to sag.' },
  { id: 'sitUp', name: 'Sit-up', kind: 'Core', equipment: 'Bodyweight', main: ['Core'], helps: [], also: ['Situp'],
    about: 'You curl your body up from the floor to a sitting position.',
    steps: ['Lie on your back with your knees bent and arms crossed on your chest.', 'Curl up until you’re sitting.', 'Lower yourself slowly.'],
    watchFor: 'Don’t pull on your neck.' },
  { id: 'hangingRaise', name: 'Hanging leg raise', kind: 'Core', equipment: 'Bodyweight', main: ['Core'], helps: ['Forearms'], also: ['Leg raise'],
    about: 'You lift your legs while hanging from a bar.',
    steps: ['Hang from a bar with straight arms.', 'Lift your legs until they’re level with the floor.', 'Lower them slowly without swinging.'],
    watchFor: 'Bend your knees to make it easier.' },
  { id: 'mountainClimber', name: 'Mountain climber', kind: 'Core', equipment: 'Bodyweight', main: ['Core'], helps: ['Shoulders', 'Quads'],
    about: 'A fast plank where you drive your knees toward your chest one at a time.',
    steps: ['Start at the top of a push-up.', 'Drive one knee toward your chest.', 'Switch legs quickly and keep going.'],
    watchFor: 'Keep your hips low.' },
  { id: 'deadBug', name: 'Dead bug', kind: 'Core', equipment: 'Bodyweight', main: ['Core'], helps: ['Shoulders'],
    about: 'A slow floor move that teaches your core to hold still while your arms and legs move.',
    steps: ['Lie on your back with your arms up and your knees over your hips.', 'Lower one arm and the opposite leg toward the floor.', 'Bring them back and switch sides.'],
    watchFor: 'Your lower back should stay pressed into the floor.' },
  { id: 'birdDog', name: 'Bird dog', kind: 'Core', equipment: 'Bodyweight', main: ['Core'], helps: ['Glutes', 'Back'],
    about: 'A balance move on your hands and knees that’s gentle on your back.',
    steps: ['Start on your hands and knees.', 'Reach one arm forward and the opposite leg back.', 'Hold for a second, return, and switch.'],
    watchFor: 'Move slowly and keep your hips level.' },
  { id: 'abWheel', name: 'Ab wheel rollout', kind: 'Core', equipment: 'Bodyweight', main: ['Core'], helps: ['Shoulders', 'Back'], also: ['Ab roller'], unusual: true,
    about: 'You roll a small wheel out in front of you and pull it back with your core.',
    steps: ['Kneel with the wheel under your shoulders.', 'Roll forward as far as you can without your back dipping.', 'Pull back to where you started.'],
    watchFor: 'Start with short rolls.' },
  { id: 'hollowHold', name: 'Hollow hold', kind: 'Core', equipment: 'Bodyweight', main: ['Core'], helps: ['Quads'], unusual: true,
    about: 'A gymnast’s hold where your body makes a shallow banana shape on the floor.',
    steps: ['Lie on your back with your arms overhead.', 'Press your lower back into the floor and lift your shoulders and legs a little.', 'Hold, and log your seconds in the reps box.'],
    watchFor: 'Raise your legs higher if your back lifts off the floor.' },
  { id: 'renegadeRow', name: 'Renegade row', kind: 'Core', equipment: 'Dumbbell', main: ['Core', 'Back'], helps: ['Biceps', 'Shoulders', 'Chest'], unusual: true,
    about: 'A plank and a row in one. You row a dumbbell while your body fights to stay still.',
    steps: ['Start at the top of a push-up with a dumbbell in each hand.', 'Row one dumbbell to your hip.', 'Set it down and switch sides.'],
    watchFor: 'Spread your feet to keep your hips from twisting. Use flat-sided dumbbells so they don’t roll.' },

  // ----- Full body -----
  { id: 'kettlebellSwing', name: 'Kettlebell swing', kind: 'Full body', equipment: 'Kettlebell', main: ['Glutes', 'Hamstrings'], helps: ['Back', 'Shoulders', 'Core'],
    about: 'A fast hip snap that sends a kettlebell to chest height.',
    steps: ['Start with the bell a step in front of you.', 'Hinge and hike it back between your legs.', 'Snap your hips forward so it floats up to chest height.', 'Let it fall back into the next rep.'],
    watchFor: 'Your hips do the lifting. Your arms just hold on.' },
  { id: 'thruster', name: 'Thruster', kind: 'Full body', equipment: 'Barbell', main: ['Quads', 'Shoulders'], helps: ['Glutes', 'Triceps', 'Core'],
    about: 'A front squat that goes straight into an overhead press.',
    steps: ['Hold the bar on your front shoulders.', 'Squat down.', 'Drive up hard and use the speed to press the bar overhead.', 'Lower it to your shoulders and go again.'],
    watchFor: 'Start light. It gets tiring fast.' },
  { id: 'powerClean', name: 'Power clean', kind: 'Full body', equipment: 'Barbell', main: ['Hamstrings', 'Glutes'], helps: ['Quads', 'Back', 'Traps', 'Shoulders'],
    about: 'An explosive lift that takes the bar from the floor to your shoulders in one move. It’s a staple of power training for athletes.',
    steps: ['Set up as you would for a deadlift.', 'Pull the bar past your knees, then jump and shrug hard.', 'Drop slightly under it and catch it on your front shoulders.', 'Stand tall, then lower it.'],
    watchFor: 'This one takes skill. Learn it with a coach and an empty bar first.' },
  { id: 'burpee', name: 'Burpee', kind: 'Full body', equipment: 'Bodyweight', main: ['Quads', 'Chest'], helps: ['Shoulders', 'Triceps', 'Core'],
    about: 'A squat, push-up and jump rolled into one conditioning move.',
    steps: ['Squat down and put your hands on the floor.', 'Jump or step your feet back and do a push-up.', 'Bring your feet in and jump up with your arms overhead.'],
    watchFor: 'Step your feet instead of jumping to make it easier.' },
  { id: 'farmersCarry', name: 'Farmer’s carry', kind: 'Full body', equipment: 'Dumbbell', main: ['Forearms', 'Traps'], helps: ['Core', 'Glutes', 'Calves'], also: ['Farmers walk', 'Farmers carry', 'Farmer’s walk'],
    about: 'You pick up something heavy in each hand and walk.',
    steps: ['Pick up two heavy dumbbells.', 'Walk tall with short, steady steps.', 'Log your steps in the reps box.'],
    watchFor: 'Don’t let your shoulders slump.' },
  { id: 'boxJump', name: 'Box jump', kind: 'Full body', equipment: 'Bodyweight', main: ['Quads'], helps: ['Glutes', 'Hamstrings', 'Calves'],
    about: 'A jump onto a box that trains your legs to be explosive.',
    steps: ['Stand a short step back from a sturdy box.', 'Swing your arms, dip and jump.', 'Land softly with your whole foot on the box.', 'Stand up, then step back down.'],
    watchFor: 'Pick a height you can clear easily, even when you’re tired.' },
  { id: 'sledPush', name: 'Sled push', kind: 'Full body', equipment: 'Machine', main: ['Quads'], helps: ['Glutes', 'Hamstrings', 'Calves', 'Core'], unusual: true,
    about: 'You drive a weighted sled across the floor. It’s hard work, but it rarely leaves you sore.',
    steps: ['Grip the posts and lean in with straight or bent arms.', 'Drive with short, powerful steps.', 'Log your steps in the reps box.'],
    watchFor: 'Keep your back flat and your head in line with it.' },
];

const byId = new Map(BANK.map((e) => [e.id, e]));
const tidy = (name: string) => name.trim().replace(/\s+/g, ' ').replace(/['’]/g, '').toLowerCase();
const byName = new Map(BANK.flatMap((e) => [e.name, ...(e.also ?? [])].map((name) => [tidy(name), e] as const)));

export const bankExercise = (id: string): BankExercise | undefined => byId.get(id);

/** The guide for one of your exercises: by its saved link, or by name if you typed it yourself. */
export function guideFor(exercise: { name: string; bankId: string | null }): BankExercise | undefined {
  return exercise.bankId ? byId.get(exercise.bankId) : byName.get(tidy(exercise.name));
}

export interface Filters { kind?: Kind; muscle?: Muscle; equipment?: Equipment; unusual?: boolean }

export function matches(exercise: BankExercise | undefined, name: string, search: string, filters: Filters): boolean {
  const { kind, muscle, equipment, unusual } = filters;
  // Exercises you made up yourself have no tags, so any filter leaves them out.
  if (!exercise && (kind || muscle || equipment || unusual)) return false;
  if (exercise) {
    if (kind && exercise.kind !== kind) return false;
    if (muscle && !exercise.main.includes(muscle) && !exercise.helps.includes(muscle)) return false;
    if (equipment && exercise.equipment !== equipment) return false;
    if (unusual && !exercise.unusual) return false;
  }
  const words = tidy(search).split(' ').filter(Boolean);
  const text = tidy([name, exercise?.name, ...(exercise?.also ?? []), exercise?.kind, ...(exercise?.main ?? []), ...(exercise?.helps ?? []), exercise?.equipment].join(' '));
  return words.every((word) => text.includes(word));
}
