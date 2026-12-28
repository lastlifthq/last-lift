import type { Motion, Point, Pose, Prop, Scenery } from './figure';

const plate = (size = 14): Prop => ({ kind: 'plate', at: 'hand', size });
const dumbbell: Prop = { kind: 'dumbbell', at: 'hand' };
const bench = (x1: number, x2: number, top: number): Scenery[] => [
  { line: [[x1, top + 3], [x2, top + 3]], width: 6 },
  { line: [[x1 + 8, top + 6], [x1 + 8, 149]], width: 4 },
  { line: [[x2 - 8, top + 6], [x2 - 8, 149]], width: 4 },
];
const wall = (x: number): Scenery => ({ line: [[x, 0], [x, 149]], width: 5 });

const STAND: Pose = { hip: [98, 91.5], lean: 0, foot: [96, 147] };
const HINGE: Pose = { hip: [74, 97], lean: 72, foot: [96, 147] };
const ON_BENCH: Pose = { hip: [112, 105], lean: -90, foot: [136, 147] };
const PLANK_UP: Pose = { hip: [95, 123], lean: 68.7, foot: [43, 143], toe: 15 };
const PLANK_LOW: Pose = { hip: [98.8, 138.5], lean: 85.4, foot: [43, 143], toe: 15 };
const UP: Point = [0, -1];

const squat = (grip: Point, lean: number, elbow: Point, prop: Prop): Motion => ({
  frames: [{ ...STAND, lean: 4, grip }, { hip: [73, 121], lean, foot: [96, 147], grip }],
  elbow, props: [prop], pace: 1.3,
});
const lying = (up: Partial<Pose>, down: Partial<Pose>, prop: Prop, elbow: Point = [0.3, 1]): Motion => ({
  frames: [{ ...ON_BENCH, ...up }, { ...ON_BENCH, ...down }], elbow, knee: [1, -1], props: [prop], scenery: bench(42, 122, 112),
});

export const MOTIONS = {
  benchPress: lying({ hand: [70, 66] }, { hand: [75, 92] }, plate(13)),
  benchDumbbell: lying({ hand: [70, 66] }, { hand: [76, 95] }, dumbbell),
  inclinePress: {
    frames: [
      { hip: [112, 114], lean: -50, foot: [140, 147], hand: [83, 47] },
      { hip: [112, 114], lean: -50, foot: [140, 147], hand: [91, 78] },
    ],
    elbow: [0, 1], knee: [1, -1], props: [dumbbell],
    scenery: [{ line: [[112, 125], [66, 86]], width: 6 }, { line: [[106, 125], [126, 125]], width: 6 }, { line: [[106, 128], [106, 149]], width: 4 }],
  },
  pushUp: { frames: [{ ...PLANK_UP, hand: [136, 146] }, { ...PLANK_LOW, hand: [136, 146] }], elbow: [-1, -1] },
  pikePushUp: {
    frames: [
      { hip: [92, 94], lean: 115, foot: [68, 143], toe: 30, hand: [146, 146] },
      { hip: [92, 94], lean: 134, foot: [68, 143], toe: 30, hand: [146, 146] },
    ],
    elbow: [-1, -1],
  },
  overheadPress: { frames: [{ ...STAND, hand: [109, 50] }, { ...STAND, hand: [100, 9] }], elbow: [1, 1], props: [plate(13)] },
  seatedPress: {
    frames: [
      { hip: [92, 110], foot: [120, 147], hand: [103, 60] },
      { hip: [92, 110], foot: [120, 147], hand: [94, 27] },
    ],
    elbow: [1, 1], props: [dumbbell],
    scenery: [{ line: [[82, 120], [80, 70]], width: 6 }, { line: [[82, 120], [110, 120]], width: 6 }, { line: [[94, 123], [94, 149]], width: 4 }],
  },
  dip: {
    frames: [
      { hip: [98, 97], lean: 5, leg: [12, -80], toe: -40, hand: [100, 90] },
      { hip: [93, 118], lean: 25, leg: [15, -90], toe: -50, hand: [100, 90] },
    ],
    elbow: [-1, -0.2], scenery: [{ line: [[82, 93], [124, 93]], width: 5 }, { line: [[120, 96], [120, 149]], width: 4 }],
  },
  lateralRaise: { view: 'front', frames: [{ hip: [100, 91.5], foot: [109, 147], arm: [6, 6] }, { hip: [100, 91.5], foot: [109, 147], arm: [86, 80] }], props: [dumbbell] },
  pushdown: {
    frames: [{ ...STAND, lean: 8, arm: [4, 115] }, { ...STAND, lean: 8, arm: [4, 6] }],
    props: [{ kind: 'cable', from: [134, -12] }, { kind: 'roller', at: 'hand', size: 4 }], scenery: [{ line: [[140, -10], [140, 149]], width: 5 }],
  },
  overheadExtension: { frames: [{ ...STAND, arm: [176, 182] }, { ...STAND, arm: [176, 312] }], props: [dumbbell] },
  skullCrusher: lying({ arm: [186, 180] }, { arm: [186, 282] }, plate(9)),
  pullover: lying({ arm: [178, 180] }, { arm: [248, 258] }, dumbbell),
  cableFly: {
    view: 'front', elbow: [1, 0.4],
    frames: [{ hip: [100, 91.5], foot: [109, 147], hand: [146, 48] }, { hip: [100, 91.5], foot: [109, 147], hand: [104, 68] }],
    props: [{ kind: 'cable', from: [192, 10] }, { kind: 'cable', from: [8, 10], to: 'hand2' }],
    scenery: [{ line: [[194, 0], [194, 149]] }, { line: [[6, 0], [6, 149]] }],
  },
  pullUp: {
    view: 'front', elbow: [1, 1],
    frames: [{ hip: [100, 87], leg: [2, 0], hand: [124, 6] }, { hip: [100, 64], leg: [2, 0], hand: [124, 6] }],
    scenery: [{ line: [[52, 6], [148, 6]], width: 4 }],
  },
  chinUp: {
    elbow: [1, 1],
    frames: [{ hip: [104, 89], leg: [8, -35], toe: 10, hand: [108, 6] }, { hip: [100, 64], lean: -4, leg: [8, -35], toe: 10, hand: [108, 6] }],
    scenery: [{ dot: [108, 5], size: 4 }],
  },
  pulldown: {
    view: 'front', elbow: [0.7, 1], legLength: [12, 26],
    frames: [{ hip: [100, 110], foot: [112, 146], hand: [126, 32] }, { hip: [100, 110], foot: [112, 146], hand: [124, 64] }],
    props: [{ kind: 'barbell', plate: 0, reach: 36 }], scenery: [{ line: [[82, 118], [118, 118]], width: 7 }, { line: [[100, 121], [100, 149]], width: 4 }, { line: [[100, -14], [100, 14]], width: 1.5 }],
  },
  barbellRow: { frames: [{ hip: [82, 98], lean: 62, foot: [94, 147], hand: [120, 117] }, { hip: [82, 98], lean: 62, foot: [94, 147], hand: [104, 98] }], elbow: [-0.4, -1], props: [plate(13)] },
  dumbbellRow: {
    frames: [
      { hip: [80, 92], lean: 75, foot: [84, 147], leg2: [20, -88], toe2: -80, hand2: [130, 118], hand: [120, 118] },
      { hip: [80, 92], lean: 75, foot: [84, 147], leg2: [20, -88], toe2: -80, hand2: [130, 118], hand: [102, 92] },
    ],
    elbow: [-0.4, -1], props: [dumbbell], scenery: bench(54, 150, 121),
  },
  cableRow: {
    frames: [{ hip: [68, 114], lean: 14, foot: [119, 126], toe: 170, hand: [116, 82] }, { hip: [68, 114], lean: -4, foot: [119, 126], toe: 170, hand: [82, 94] }],
    knee: UP, elbow: [-1, 0.6], props: [{ kind: 'cable', from: [176, 92] }],
    scenery: [{ line: [[48, 123], [92, 123]], width: 6 }, { line: [[70, 126], [70, 149]], width: 4 }, { line: [[125, 108], [125, 136]], width: 5 }, { line: [[178, 20], [178, 149]] }],
  },
  facePull: { frames: [{ ...STAND, hand: [137, 46] }, { ...STAND, lean: -3, hand: [109, 38] }], elbow: [-1, -0.1], props: [{ kind: 'cable', from: [180, 36] }], scenery: [{ line: [[182, 0], [182, 149]] }] },
  barbellCurl: { frames: [{ ...STAND, arm: [0, 8] }, { ...STAND, arm: [8, 142] }], props: [plate(11)] },
  hammerCurl: { frames: [{ ...STAND, arm: [0, 8] }, { ...STAND, arm: [6, 135] }], props: [{ kind: 'dumbbell', at: 'hand' }] },
  invertedRow: {
    frames: [{ hip: [86.6, 126.5], lean: 70.7, foot: [34, 144], toe: 165, hand: [122, 76] }, { hip: [79, 111], lean: 53, foot: [34, 144], toe: 165, hand: [122, 76] }],
    elbow: [-0.3, 1], scenery: [{ dot: [122, 75], size: 4 }, { line: [[122, 75], [122, 149]], width: 3 }],
  },
  shrug: { view: 'front', frames: [{ hip: [100, 91.5], foot: [109, 147], arm: [6, 4], shrug: -1 }, { hip: [100, 91.5], foot: [109, 147], arm: [6, 4], shrug: 7 }], props: [dumbbell], pace: 0.9 },

  backSquat: squat([-5, -1], 38, [-0.4, 1], plate(15)),
  frontSquat: squat([9, -1], 22, [1, 0.2], plate(15)),
  gobletSquat: squat([11, -13], 24, [0, 1], { kind: 'dumbbell', at: 'hand' }),
  zercherSquat: {
    frames: [{ ...STAND, lean: 4, arm: [18, 130] }, { hip: [73, 121], lean: 30, foot: [96, 147], arm: [18, 130] }],
    props: [{ kind: 'plate', at: 'elbow', size: 15 }], pace: 1.3,
  },
  legPress: {
    frames: [{ hip: [70, 116], lean: -50, foot: [109, 80], toe: 222, hand: [72, 112] }, { hip: [70, 116], lean: -50, foot: [93, 95], toe: 222, hand: [72, 112] }],
    knee: [-0.6, -1], props: [{ kind: 'footplate' }, { kind: 'roller', at: 'foot', size: 12, shift: [20, -18] }],
    scenery: [{ line: [[70, 128], [26, 91]], width: 6 }, { line: [[70, 128], [86, 118]], width: 6 }, { line: [[60, 146], [160, 58]], width: 4 }],
  },
  deadlift: { frames: [{ hip: [76, 112], lean: 62, foot: [96, 147], hand: [106, 130] }, { ...STAND, hand: [102, 87] }], elbow: [-1, 0], props: [plate(17)], pace: 1.3 },
  romanianDeadlift: { frames: [{ ...STAND, hand: [102, 87] }, { ...HINGE, hand: [106, 121] }], elbow: [-1, 0], props: [plate(14)], pace: 1.3 },
  goodMorning: { frames: [{ ...STAND, grip: [-5, -1] }, { ...HINGE, grip: [-5, -1] }], elbow: [-0.4, 1], props: [plate(13)], pace: 1.3 },
  singleLegDeadlift: {
    frames: [{ hip: [94, 91.5], lean: 0, foot: [92, 147], leg2: [-4, -8], toe2: 80, arm: [0, 0] }, { hip: [86, 93], lean: 78, foot: [92, 147], leg2: [-82, -86], toe2: 0, arm: [0, 0] }],
    props: [dumbbell], pace: 1.4,
  },
  sumoDeadlift: {
    view: 'front', knee: [1, 0], elbow: [1, 0],
    frames: [{ hip: [100, 116], torso: 28, foot: [134, 147], hand: [107, 127] }, { hip: [100, 99], torso: 44, foot: [134, 147], hand: [107, 94] }],
    props: [{ kind: 'barbell', plate: 18, reach: 78 }], pace: 1.3,
  },
  hipThrust: {
    frames: [{ hip: [96, 132], lean: -55, foot: [134, 147], hand: [90, 121] }, { hip: [104, 107], lean: -90, foot: [134, 147], hand: [97, 98] }],
    knee: UP, elbow: [0, -1], props: [{ kind: 'plate', at: 'hip', size: 13, shift: [3, -11] }], scenery: bench(30, 68, 114),
  },
  gluteBridge: {
    frames: [{ hip: [100, 142], lean: -90, foot: [126, 146], arm: [88, 88] }, { hip: [97, 123], lean: -115, foot: [126, 146], arm: [82, 84] }],
    knee: UP,
  },
  reverseLunge: {
    frames: [{ hip: [106, 91.5], foot: [106, 147], foot2: [102, 147], toe2: 90, arm: [0, 0] }, { hip: [90, 115], lean: 6, foot: [106, 147], foot2: [50, 142], toe2: 25, arm: [0, 0] }],
    knee2: [0.6, 1], props: [dumbbell], pace: 1.3,
  },
  splitSquat: {
    frames: [{ hip: [92, 94], lean: 6, foot: [104, 147], foot2: [48, 115], toe2: -50, arm: [0, 0] }, { hip: [83, 117], lean: 14, foot: [104, 147], foot2: [48, 115], toe2: -50, arm: [0, 0] }],
    knee2: [0.4, 1], props: [dumbbell], scenery: bench(22, 58, 119), pace: 1.3,
  },
  stepUp: {
    frames: [
      { hip: [88, 93], lean: 14, foot: [120, 119], foot2: [84, 147], toe2: 90, arm: [0, 0] },
      { hip: [106, 78], lean: 10, foot: [120, 119], foot2: [90, 124], toe2: 50, arm: [0, 0] },
      { hip: [118, 64], lean: 0, foot: [120, 119], foot2: [114, 119], toe2: 90, arm: [0, 0] },
    ],
    props: [dumbbell], scenery: [{ line: [[112, 135], [146, 135]], width: 28 }], pace: 0.9,
  },
  legExtension: {
    frames: [{ hip: [86, 104], lean: -10, leg: [88, 2], toe: 90, hand: [84, 100] }, { hip: [86, 104], lean: -10, leg: [88, 84], toe: 165, hand: [84, 100] }],
    props: [{ kind: 'roller', at: 'foot', size: 5, shift: [4, -6] }],
    scenery: [{ line: [[74, 114], [108, 114]], width: 7 }, { line: [[74, 112], [66, 60]], width: 6 }, { line: [[88, 118], [88, 149]] }],
  },
  legCurl: {
    frames: [{ hip: [100, 105], lean: -90, leg: [90, 92], toe: 20, hand: [46, 128] }, { hip: [100, 105], lean: -90, leg: [90, 198], toe: 120, hand: [46, 128] }],
    elbow: [1, 0.2], props: [{ kind: 'roller', at: 'foot', size: 5, shift: [0, -6] }], scenery: bench(36, 128, 112),
  },
  calfRaise: { frames: [{ ...STAND, toe: 90, arm: [0, 0] }, { hip: [101, 83.5], lean: 0, foot: [99.5, 139], toe: 40, arm: [0, 0] }], props: [dumbbell], pace: 0.9 },
  kettlebellSwing: {
    frames: [{ hip: [74, 104], lean: 60, foot: [96, 147], arm: [-38, -42] }, { ...STAND, lean: -3, arm: [86, 90] }],
    props: [{ kind: 'kettlebell', at: 'hand' }], pace: 0.8,
  },
  wallSit: { frames: [{ hip: [90, 119], foot: [118, 147], hand: [112, 112] }, { hip: [90, 119.6], foot: [118, 147], hand: [112, 112.6] }], scenery: [wall(79)], pace: 1.6 },
  nordicCurl: {
    frames: [
      { hip: [92, 118], lean: 0, leg: [0, -90], toe: -10, grip: [14, -10] },
      { hip: [106, 121.8], lean: 30, leg: [-30, -90], toe: -10, grip: [14, -10] },
      { hip: [116, 132], lean: 60, leg: [-60, -90], toe: -10, grip: [14, -10] },
    ],
    scenery: [{ line: [[62, 137], [74, 137]], width: 8 }],
  },
  cossackSquat: {
    view: 'front', play: 'loop', knee: [1, 0], elbow: [1, 1],
    frames: [
      { hip: [100, 99], foot: [134, 147], foot2: [66, 147], grip: [-5, -14] },
      { hip: [118, 118], foot: [134, 147], foot2: [66, 147], grip: [-5, -14] },
      { hip: [100, 99], foot: [134, 147], foot2: [66, 147], grip: [-5, -14] },
      { hip: [82, 118], foot: [134, 147], foot2: [66, 147], grip: [-5, -14] },
    ],
  },

  plank: { frames: [{ hip: [93, 131], lean: 78, foot: [38, 143], toe: 15, arm: [0, 88] }, { hip: [93, 130], lean: 79, foot: [38, 143], toe: 15, arm: [0, 88] }], pace: 1.6 },
  sitUp: { frames: [{ hip: [96, 142], lean: -88, foot: [130, 146], grip: [9, -8] }, { hip: [96, 142], lean: -12, foot: [130, 146], grip: [9, -8] }], knee: UP, elbow: [1, 0.5], pace: 1.3 },
  hangingRaise: { frames: [{ hip: [102, 89], leg: [0, 0], toe: 40, hand: [106, 6] }, { hip: [102, 88], lean: -6, leg: [92, 88], toe: 130, hand: [106, 6] }], elbow: [1, 0], scenery: [{ dot: [106, 5], size: 4 }], pace: 1.3 },
  deadBug: {
    play: 'loop',
    frames: [
      { hip: [104, 142], lean: -90, arm: [180, 180], arm2: [184, 184], leg: [178, 90], leg2: [182, 90], toe: 180, toe2: 180 },
      { hip: [104, 142], lean: -90, arm: [262, 262], arm2: [184, 184], leg: [178, 90], leg2: [100, 96], toe: 180, toe2: 180 },
      { hip: [104, 142], lean: -90, arm: [180, 180], arm2: [184, 184], leg: [178, 90], leg2: [182, 90], toe: 180, toe2: 180 },
      { hip: [104, 142], lean: -90, arm: [180, 180], arm2: [262, 262], leg: [100, 96], leg2: [182, 90], toe: 180, toe2: 180 },
    ],
  },
  abWheel: {
    frames: [{ hip: [66, 119], lean: 75, leg: [-16, -90], toe: -60, hand: [110, 141] }, { hip: [82, 130], lean: 86, leg: [-56, -90], toe: -60, hand: [161, 141] }],
    elbow: [0, -1], props: [{ kind: 'roller', at: 'hand', size: 8 }], pace: 1.4,
  },
  hollowHold: { frames: [{ hip: [100, 142], lean: -73, leg: [104, 104], toe: 110, arm: [246, 246] }, { hip: [100, 142], lean: -70, leg: [107, 107], toe: 113, arm: [243, 243] }], pace: 1.6 },
  birdDog: {
    play: 'loop',
    frames: [
      { hip: [84, 118], lean: 75, arm: [0, 0], arm2: [2, 2], leg: [0, -88], leg2: [2, -88], toe: -60, toe2: -60 },
      { hip: [84, 118], lean: 75, arm: [96, 98], arm2: [2, 2], leg: [0, -88], leg2: [-86, -90], toe: -60, toe2: -10 },
      { hip: [84, 118], lean: 75, arm: [0, 0], arm2: [2, 2], leg: [0, -88], leg2: [2, -88], toe: -60, toe2: -60 },
      { hip: [84, 118], lean: 75, arm: [0, 0], arm2: [96, 98], leg: [-86, -90], leg2: [2, -88], toe: -10, toe2: -60 },
    ],
  },
  mountainClimber: {
    play: 'loop', pace: 0.45, knee: [1, 0.2],
    frames: [
      { hip: [95, 121], lean: 71, foot: [43, 142], foot2: [94, 138], toe: 15, toe2: 15, hand: [136, 146] },
      { hip: [95, 121], lean: 71, foot: [94, 138], foot2: [43, 142], toe: 15, toe2: 15, hand: [136, 146] },
    ],
  },

  farmersCarry: {
    play: 'loop', pace: 0.5,
    frames: [
      { hip: [100, 95], lean: 2, foot: [116, 147], foot2: [84, 146], toe: 100, toe2: 60, arm: [0, 0] },
      { hip: [100, 92.5], lean: 2, foot: [100, 147], foot2: [98, 138], toe: 90, toe2: 70, arm: [0, 0] },
      { hip: [100, 95], lean: 2, foot: [84, 146], foot2: [116, 147], toe: 60, toe2: 100, arm: [0, 0] },
      { hip: [100, 92.5], lean: 2, foot: [98, 138], foot2: [100, 147], toe: 70, toe2: 90, arm: [0, 0] },
    ],
    props: [{ kind: 'dumbbell', at: 'hand' }],
  },
  sledPush: {
    play: 'loop', pace: 0.55, elbow: [-0.5, 1],
    frames: [
      { hip: [82, 102], lean: 58, foot: [96, 147], foot2: [54, 144], toe: 90, toe2: 45, hand: [146, 92] },
      { hip: [82, 102], lean: 58, foot: [74, 147], foot2: [80, 136], toe: 80, toe2: 70, hand: [146, 92] },
      { hip: [82, 102], lean: 58, foot: [54, 144], foot2: [96, 147], toe: 45, toe2: 90, hand: [146, 92] },
      { hip: [82, 102], lean: 58, foot: [80, 136], foot2: [74, 147], toe: 70, toe2: 80, hand: [146, 92] },
    ],
    scenery: [{ line: [[146, 80], [152, 140]], width: 5 }, { line: [[142, 145], [194, 145]], width: 7 }, { line: [[172, 120], [172, 142]], width: 22 }],
  },
  landminePress: {
    frames: [{ ...STAND, lean: 3, hand: [112, 56] }, { ...STAND, lean: 12, hand: [139, 28] }], elbow: [0, 1],
    props: [{ kind: 'pole', from: [230, 147] }, { kind: 'plate', at: 'hand', size: 10, shift: [9, 5] }],
  },
  renegadeRow: {
    frames: [{ ...PLANK_UP, hand: [134, 144], hand2: [138, 144] }, { ...PLANK_UP, hand: [116, 118], hand2: [138, 144] }],
    elbow: [-0.5, -1], props: [dumbbell, { kind: 'dumbbell', at: 'hand2' }],
  },
  boxJump: {
    play: 'restart', pace: 0.6,
    frames: [
      { hip: [62, 91.5], lean: 0, foot: [60, 147], toe: 90, arm: [0, 5] },
      { hip: [46, 112], lean: 42, foot: [60, 147], toe: 90, arm: [-55, -45] },
      { hip: [92, 66], lean: 18, foot: [94, 108], toe: 70, arm: [110, 120] },
      { hip: [122, 92], lean: 35, foot: [138, 118], toe: 90, arm: [60, 80] },
      { hip: [138, 62.5], lean: 0, foot: [136, 118], toe: 90, arm: [0, 5] },
      { hip: [138, 62.5], lean: 0, foot: [136, 118], toe: 90, arm: [0, 5] },
    ],
    scenery: [{ line: [[134, 135], [158, 135]], width: 28 }],
  },
  burpee: {
    play: 'loop', pace: 0.6, elbow: [-1, -0.3],
    frames: [
      { ...STAND, hip: [98, 91.5], toe: 90, hand: [101, 86] },
      { hip: [78, 124], lean: 60, foot: [96, 147], toe: 90, hand: [126, 138] },
      { hip: [85, 123], lean: 68.7, foot: [33, 143], toe: 15, hand: [126, 146] },
      { hip: [88.8, 138.5], lean: 85.4, foot: [33, 143], toe: 15, hand: [126, 146] },
      { hip: [85, 123], lean: 68.7, foot: [33, 143], toe: 15, hand: [126, 146] },
      { hip: [78, 124], lean: 60, foot: [96, 147], toe: 90, hand: [126, 138] },
      { hip: [98, 78], lean: 0, foot: [96, 134], toe: 40, hand: [104, -4] },
    ],
  },
  thruster: {
    frames: [
      { hip: [73, 121], lean: 22, foot: [96, 147], hand: [100, 81] },
      { ...STAND, hand: [108, 48] },
      { ...STAND, hand: [100, 9] },
    ],
    elbow: [1, 0.6], props: [plate(14)], pace: 0.9,
  },
} satisfies Record<string, Motion>;

export type MotionName = keyof typeof MOTIONS;
