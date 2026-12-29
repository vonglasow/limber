// The areas of the body that filter the list of exercises: muscles and joints.
// 2 means that an exercise works the area a lot, 1 a little.
const MUSCLES = { shoulders: "d", chest: "p", upperback: "b", lowerback: "l", arms: "rif", abs: "ox", hips: "j", glutes: "g", thighs: "qha", calves: "c" };
export const AREAS = ["shoulders", "chest", "upperback", "lowerback", "arms", "wrists", "abs", "hips", "glutes", "thighs", "knees", "calves", "ankles", "cardio", "mobility"];

// Joints, by pose. A name with # is one exercise, and goes before its pose. The knees and
// ankles start from published measures (see SOURCES in text.js); the rest is our estimate.
// It counts the effort of the joint, not the pressure of kneeling on the floor.
export const JOINTS = {
  knees: [
    "#bandsquat #burpeestep #highknees #packmarch squat half sumo pulse ballsquat strapsquat wallsit sitstand lunge split sidelunge curtsy stepup deepsquat fulldead sumopull legcurl kneeup ballcurl slidecurl squatpunch jack buttkick fast skater sidestep rope ropestep clean pushpress highpull maker getup bike rower elliptic treadwalk treadhill quad child ankle ninety",
    "jump splitjump wallsit1 shrimp pistol bulgarian stepdown goblet frontsquat backsquat thruster wallball burpee star tuck treadrun",
  ],
  ankles: [
    "#marchplace #packmarch #burpeestep squat sumo pulse goblet frontsquat backsquat lunge split sidelunge curtsy bulgarian shrimp pistol stepup stepdown onelegdead buttkick stepjack sidestep squatpunch thruster wallball climber bearcrawl plankjack treadwalk treadhill elliptic dog",
    "#highknees calf calf1 calfstep toes jump splitjump jack burpee skater star fast tuck rope ropestep treadrun deepsquat ankle calfwall",
  ],
  hips: [
    "squat half sumo pulse ballsquat strapsquat sitstand goblet frontsquat backsquat lunge split splitjump bulgarian curtsy shrimp pistol stepup stepdown jump inner donkey backkick extend superman superalt ballback birddog hamstring chairham sitfold fold child kneeschest skater rower treadwalk treadhill treadrun thruster wallball clean highpull tuck",
    "#miniwalk hinge deadlift onelegdead sumopull fulldead thrust bridge bridge1 bridgemarch swing sidelunge clam sideleg abduct hipflexor pigeon figure4 butterfly happybaby hipcircle legswing ninety greatest deepsquat rockback",
  ],
  wrists: [
    "#gripush kneepush incline wallpush strappush ringsupport ringdip ringlsit support bardip barknee lsit renegade maker press seatpress floorpress benchpress pushpress curl seatcurl clean thruster dog cobra cat thread birddog donkey backkick greatest rockback",
    "pushup highplank pushclap handstand wallwalk decline pike pikehigh dip tap reach updown plankjack climber bear bearcrawl walkout burpee strapknee kneeslide pikeslide wrist wristrock",
  ],
};
const lists = Object.fromEntries(Object.entries(JOINTS).map(([j, l]) => [j, l.map(t => new Set(t.split(" ")))]));
const joint = (e, j) => { const [some, much] = lists[j], find = x => much.has(x) ? 2 : some.has(x) ? 1 : 0; return find("#" + e.id) || find(e.pose); };
// The same knee bend with a load asks much more.
const LOADED = new Set(["squat", "sumo", "lunge", "split", "stepup"]);

export function areas(e) {
  const out = {}, put = (a, n) => { if (n > (out[a] || 0)) out[a] = n; };
  for (const a in MUSCLES) [...e.muscles].forEach((m, i) => { if (MUSCLES[a].includes(m)) put(a, i || e.move === "mobility" ? 1 : 2); });
  for (const j in JOINTS) put(j, joint(e, j));
  if (e.kg && LOADED.has(e.pose)) put("knees", 2);
  if (e.move === "cardio" || e.move === "mobility") put(e.move, 2);
  return out;
}
