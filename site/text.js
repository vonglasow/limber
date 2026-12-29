// Every word of the interface, in both languages. Exercises have theirs in exercises.js.
const s = n => n > 1 ? "s" : "";
export const TEXT = {
fr: {
  title: "Limber, ton programme de sport à la maison", other: "English", otherCode: "en", colon: "\u00a0:",
  days: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"],
  moves: { legs: "Jambes", push: "Poussée", pull: "Tirage", core: "Tronc", cardio: "Cardio", mobility: "Mobilité" },
  muscles: { q: "cuisses", g: "fessiers", h: "arrière des cuisses", c: "mollets", a: "intérieur des cuisses", p: "poitrine", d: "épaules", r: "triceps", b: "dos", i: "biceps", f: "avant-bras", l: "bas du dos", o: "abdominaux", x: "obliques", n: "cou", j: "avant des hanches", v: "cœur et souffle" },
  goals: { R: ["Remise en forme", "Bouger, retrouver du souffle"], F: ["Force", "Peu de répétitions, plus de repos"], M: ["Muscle", "Développer les muscles"], E: ["Endurance", "Tenir plus longtemps"], S: ["Mobilité", "Gagner en souplesse"] },
  levels: [["Débutant", "Je commence ou je reprends"], ["Intermédiaire", "Je m'entraîne de temps en temps"], ["Avancé", "Je m'entraîne chaque semaine"]],
  groups: { home: "Dans la maison", small: "Petit matériel", weights: "Poids", large: "Grand matériel" },
  items: { ch: "Chaise", tb: "Table solide", st: "Marche ou escalier", tw: "Serviette", pk: "Sac à dos chargé", wb: "Bouteilles d'eau", mt: "Tapis", lb: "Élastique long", mn: "Mini-bandes", jr: "Corde à sauter", aw: "Roue abdominale", ph: "Poignées de pompes", ss: "Sangles de suspension", rg: "Anneaux de gymnastique", fr: "Rouleau de massage", bl: "Gros ballon", md: "Médecine-ball", sp: "Step", vs: "Gilet lesté", an: "Poids de chevilles", db: "Haltères", kb: "Kettlebell", bb: "Barre et disques", ez: "Barre EZ", bn: "Banc", pb: "Barre de traction", pr: "Barres parallèles", rk: "Rack", bk: "Vélo", tm: "Tapis de course", rw: "Rameur", el: "Elliptique" },
  areas: { shoulders: "Épaules", chest: "Poitrine", upperback: "Haut du dos", lowerback: "Bas du dos", arms: "Bras", wrists: "Poignets", abs: "Abdos", hips: "Hanches", glutes: "Fessiers", thighs: "Cuisses", knees: "Genoux", calves: "Mollets", ankles: "Chevilles", cardio: "Cardio", mobility: "Mobilité" }, much: "Beaucoup", little: "Un peu", kit: "Matériel à préparer", and: " et ", addFree: "ajouter une séance", addTo: d => `Ajouter à ${d}`, added: d => `Séance en plus ajoutée : ${d}.`, drop2: "Retirer", dayWord: "Jour", autoZones: "Zones proposées pour compléter ton programme. Change-les si tu veux.", voice: "Voix", voiceText: "Annonce l'exercice suivant, les séries et le matériel.", voiceOn: "Voix activée.", noVoice: "Ton navigateur n'a pas de voix française sur cet appareil.", setsOf: n => `${n} séries de`, gearWord: "Matériel", gearUsed: "Exercices par matériel cette semaine", gearOut: "Pas utilisé cette semaine", kilos: "kilos",
  zones: { legs: "Jambes et fessiers", chest: "Poitrine", shoulders: "Épaules", back: "Dos", arms: "Bras", core: "Abdos", cardio: "Cardio", mobility: "Mobilité" },

  zone: "Zone", bare: "Sans matériel", shown: n => `${n} exercice${s(n)} affiché${s(n)}`, keepThese: "Garder seulement ceux-ci", dropThese: "Retirer ceux-ci", backThese: "Remettre ceux-ci", keepAll: "Tout garder", dropAll: "Tout retirer", undo: "Annuler ce changement",
  like: "J'aime", liked: "favori", free: "Séance en plus", freeText: "Une petite séance, le jour de ton choix. Ton programme ne change pas.", pickZone: "Choisis au moins une zone.", short: "Ton matériel et ton niveau n'en permettent pas plus.", replacesPaused: "Elle remplacera ta séance en pause.", freePaused: "Séance en plus, en pause", drop: "Abandonner", pausedLost: "Ta séance en pause sera perdue. Touche encore pour continuer.",

  move: "Déplacer", moveTitle: d => `Déplacer la séance de ${d}`, moveText: "Pour cette semaine seulement.", todayWord: "aujourd'hui", swapDay: "les deux séances changent de place",
  balance: "Équilibre de la semaine", balanceText: "Séries faites et prévues, selon le muscle principal.", forgotten: z => `Rien de prévu pour : ${z}.`, setZones: "Choisir mes exercices", nudge: "Ton suivi n'existe que dans ce navigateur. Exporte-le pour ne pas le perdre.", later: "Plus tard",
  nav: { today: "Aujourd'hui", prog: "Programme", stats: "Progrès", set: "Réglages" }, pages: "Pages",
  hello: "Ton programme de sport, chez toi.", helloText: "Avec ou sans matériel. Sans compte : tout reste dans ton navigateur.",
  how: [["Tu réponds à 5 questions", "Objectifs, niveau, jours, matériel, exercices. Une minute suffit."], ["Tu reçois 8 semaines de séances", "Tu peux changer chaque exercice."], ["Tu t'entraînes, le programme s'adapte", "Après chaque exercice, tu dis si c'était facile, bien ou dur."]],
  create: "Créer mon programme", importHave: "J'ai déjà un fichier de suivi",
  q: [["Quels sont tes objectifs ?", "Choisis-en un ou plusieurs. Tes séances les mélangent à parts égales.", "Choisis au moins un objectif.", "Objectifs"],
    ["Quel est ton niveau ?", "Il fixe la difficulté des exercices et le nombre de séries.", "Choisis un niveau.", "Niveau"],
    ["Quand veux-tu t'entraîner ?", "Si tu rates un jour, ta séance t'attend : tu ne perds rien.", "Choisis au moins un jour.", "Jours et durée"],
    ["Qu'est-ce que tu as chez toi ?", "Tu n'as rien ? Passe à la suite : le poids du corps suffit.", "", "Matériel"],
    ["Choisis tes exercices", "Filtre, puis garde ou retire d'un coup ce qui est affiché. Touche ♡ pour voir un exercice plus souvent.", "Garde au moins un exercice.", "Exercices"]],
  step: n => `Question ${n} sur 5`, editing: "Modifier ton programme", length: "Durée d'une séance", back: "Retour", next: "Continuer", cancel: "Annuler", save: "Enregistrer",
  kept: (a, b) => `${a} exercice${s(a)} gardé${s(a)} sur ${b}`, none: "Aucun, poids du corps", all: "Tous", search: "Chercher un exercice", nothing: "Aucun exercice ici avec ton matériel et ton niveau.",
  ready: "Ton programme est prêt", readyText: n => `8 semaines, ${n} séance${s(n)} par semaine. Voici ta première semaine. Touche ··· pour changer un exercice.`, keep: "Garder ce programme", redo: "Revoir mes réponses",
  about: (n, m) => `${n} exercice${s(n)}, environ ${m} min`, min: "min", reps: "rép.", sec: "s", each: "de chaque côté",
  week: w => `Semaine ${w} sur 8`, weekShort: w => `S${w}`, weekWord: "Semaine", count: (a, b) => `${a} séance${s(a)} sur ${b}`,
  rest: "repos", planned: "séance prévue", doneDay: "séance faite", isToday: "C'est aujourd'hui.", anyDay: "Tu peux la faire dès maintenant.", wasDone: m => `Séance faite : ${m} min. Bravo.`,
  start: "Commencer", resume: "Reprendre", seeNext: "Voir la prochaine", didList: "Ce que tu as fait", list: "Au programme",
  options: n => `Options pour ${n}`, swap: "Changer", see: "Voir les consignes", remove: "Retirer de cette séance", never: "Ne plus proposer", add: "Ajouter un exercice", reset: "Revenir à la séance proposée",
  neverDone: n => `${n} : retiré de toutes tes séances. Tu peux le remettre dans Programme.`, lastOne: "Garde au moins un exercice.",
  missing: l => `Tu n'as gardé aucun exercice pour : ${l}. D'autres mouvements les remplacent.`,
  pick: "Choisis un exercice", pickSwap: n => `Remplacer ${n}`, close: "Fermer", choose: "Choisir",
  finished: "8 semaines terminées", finishedText: "Le niveau que tu as atteint sert de départ à la suite. Une partie des exercices change.", again: "Commencer 8 nouvelles semaines",
  prog: "Ton programme", progText: "La difficulté monte au fil des semaines, selon tes réponses.", isDone: ", faite ✓", print: "Imprimer", noLog: "Aucune séance notée cette semaine-là.",
  answers: "Tes réponses", answersText: "Touche une réponse pour la modifier. Seules les séances à venir changent. Ton suivi reste.", change: "Modifier", updated: "Programme mis à jour. Ton suivi est gardé.",
  empty: "Tes progrès arrivent ici", emptyText: "Termine une séance : tu verras tes minutes, tes meilleures séries et ton historique.", seeSession: "Voir ma prochaine séance", demo: "Montrer un exemple de 4 semaines", demoOn: "Ceci est un exemple. Rien n'est enregistré.", undemo: "Retirer l'exemple",
  stats: "Tes progrès", sessions: "séances", minutes: "minutes", sets: "séries", exercises: "exercices", perWeek: "Minutes par semaine", best: "Meilleure série", exercise: "Exercice", history: "Historique", wk: w => `Sem. ${w}`,
  settings: "Réglages", colours: "Couleurs", themes: { auto: ["Automatique", "Suit ton appareil"], light: ["Clair", ""], night: ["Nuit", ""] }, language: "Langue",
  sound: "Son à la fin du repos", soundText: "Ton téléphone vibre aussi, s'il le permet.",
  data: "Mon suivi", dataText: "Il reste dans ce navigateur, qui peut l'effacer si tu ne reviens pas pendant longtemps. Exporte-le pour le garder ou le passer sur un autre appareil.", export: "Exporter", import: "Importer", wipeWhy: "Pour tout supprimer, historique compris :", fresh: "Nouveau programme", freshWhy: "Envie d'autre chose ? Repars à la semaine 1. Ton historique et tes poids restent.", freshText: "Si tu le gardes, il remplace le programme actuel. Ton historique reste.", wipe: "Tout effacer", wipeSure: "Confirmer : tout effacer", imported: "Suivi importé.", badFile: "Ce fichier n'est pas un suivi Limber. Rien n'a changé.", replace: "Remplacer le suivi actuel ?", replaceText: "Le fichier prend la place du programme et du suivi de ce navigateur.", replaceYes: "Remplacer",
  install: "Installer Limber", installText: "Le site marche sans connexion après ta première visite. Pour l'avoir comme une application : sur iPhone, touche Partager, puis « Sur l'écran d'accueil ». Ailleurs, ouvre le menu du navigateur.", installGo: "Installer",
  pain: "En cas de douleur, arrête et consulte.", howLink: "Comment le programme est calculé",
  beforeStart: "Avant de commencer", warmup: "Échauffement", then: "Ensuite", ready2: "Passer l'échauffement", nextMove: "Suivant",
  breathe: "Respire", skip: "Passer", plus: "+ 15 s", setOf: (a, b) => `Série ${a} sur ${b}`, exOf: (a, b) => `Exercice ${a} sur ${b}`,
  finishedEx: n => `${n}, terminé`, feel: "C'était comment ?", feels: { "1": ["Facile", "La prochaine fois, un peu plus"], "0": ["Bien", "On suit le programme"], "-1": ["Dur", "La prochaine fois, un peu moins"] },
  repsWord: "répétitions", secWord: "secondes", minWord: "minutes", eachWord: "de chaque côté", load: "Charge", loadText: "Dans une main, ou en tout s'il n'y a qu'une charge", vestText: "De 1 à 20 kg", setLoad: "Régler le poids", soLoad: "soit", setup: m => `Dont ${m} min pour changer de poids.`, prepare: item => `${item}\u00a0: règle le poids`, setupIn: "Ce temps comprend 1 minute pour changer de poids.", climb: (r, kg) => `Quand tu réussis ${r} et que tu réponds « Facile », tu passes à ${kg}.`, climbed: "Tu es au poids maximum.", less: "Moins", more: "Plus", lessLoad: "Moins de charge", moreLoad: "Plus de charge",
  go: t => `Lancer ${t}`, getReady: "Prépare-toi", switch: "Change de côté", stop: "Terminer maintenant", didSet: "Série terminée", skipEx: "Passer cet exercice", quit: "Quitter, je reprendrai plus tard", paused: "Séance en pause. Touche « Reprendre » quand tu veux.", restart: "Recommencer cette séance", skipped: "Aucun exercice fait : la séance n'est pas notée.",
  end: "Séance terminée", changes: "Ce qui change la prochaine fois", noChange: "Rien : le programme suit son cours.", goOn: "Continuer", seeStats: "Voir mes progrès",
  change1: (c, name) => c.k === "up" ? `Variante plus dure : ${name}` : c.k === "down" ? `Variante plus facile : ${name}` : `${c.v > 0 ? "+" : "−"} ${String(Math.abs(c.v)).replace(".", ",")} ${c.k === "kg" ? "kg" : c.k === "time" ? "secondes" : "répétition" + s(Math.abs(c.v))}`,
  cantSave: "Ton navigateur refuse d'enregistrer. Exporte ton suivi avant de fermer la page.", printed: "Limber : programme de 8 semaines",
  rules: `<h3>Les séances</h3><p>Chaque séance commence par 3 minutes d'échauffement. Le programme alterne ensuite tes objectifs, un exercice après l'autre. Pour chacun, il prend un mouvement différent : jambes, poussée, tirage, tronc, cardio ou mobilité. Les exercices qui font travailler le plus de muscles passent d'abord [1]. Il s'arrête quand la durée choisie est atteinte.</p>
<p>Un exercice aimé passe devant les autres. Ce choix est le nôtre.</p>
<h3>Le matériel</h3><p>Ton matériel passe devant le poids du corps quand il sert ton objectif. Pour la force : charges, gilet, anneaux, sangles, barres. Pour le muscle : les mêmes, et les élastiques. Pour l'endurance : vélo, tapis, rameur, elliptique, corde, kettlebell, step et élastiques. Pour la mobilité : rouleau, serviette, élastique long et gros ballon. Pour la remise en forme : presque tout. Tes matériels passent à tour de rôle.</p><p>Des charges moyennes ou lourdes donnent plus de force que des charges légères. Pour le muscle, la charge compte peu si l'effort est grand [11]. Le reste de ce classement est le nôtre.</p>
<p>Une séance en plus laisse de côté les muscles principaux de la veille, du jour et du lendemain : ils ont besoin d'environ 48 heures de repos [3]. Elle propose ensuite les zones que ta semaine travaille le moins, avec de la mobilité ou du cardio. Ce calcul est le nôtre.</p>
<h3>Les zones</h3><p>Dans la liste des exercices, « Beaucoup » et « Un peu » disent l'effort demandé à une zone. Pour les genoux et les chevilles, nous sommes partis de mesures publiées [9] [10], puis nous avons classé les autres exercices par ressemblance. Pour les hanches et les poignets, le classement est notre estimation. Il compte l'effort, pas l'appui des genoux au sol.</p>
<h3>Séries, répétitions et repos</h3><p>Voici le réglage intermédiaire. Un débutant fait une série de moins, avec 2 séries au minimum. En niveau avancé, on en fait une de plus. Dans les séances de 10 et 20 minutes, le site limite les séries et le repos.</p>
<table><tr><th>Objectif<th>Séries<th>Répétitions<th>Repos</tr><tr><td>Remise en forme<td>2<td>10 à 15<td>1 min</tr><tr><td>Force<td>3<td>4 à 8<td>2 min 30</tr><tr><td>Muscle<td>3<td>8 à 12<td>1 min 15</tr><tr><td>Endurance<td>2<td>15 à 25<td>45 s</tr><tr><td>Mobilité<td>2<td>30 à 60 s<td>15 s</tr></table>
<p>Pour la force, les études portent surtout sur des charges lourdes : 1 à 6 répétitions et 3 minutes de repos ou plus [1]. À la maison, les charges sont souvent plus légères. Le site compense avec des variantes plus dures. Il raccourcit aussi le repos pour tenir dans ta durée : si tu soulèves lourd, repose-toi plus longtemps.</p>
<p>Pour le muscle, un repos de plus d'une minute aide un peu, et rien ne montre un gain au-delà de 90 secondes [4]. Des charges légères marchent aussi, si l'effort est assez grand [5]. S'entraîner sans matériel ou avec un élastique donne de vrais résultats [2].</p>
<p>Pour la mobilité, vise 60 secondes en tout par étirement, au moins deux jours par semaine [3] [6].</p>
<h3>La progression</h3><p>Le programme ajoute une répétition, ou 5 secondes, toutes les deux semaines. Ta réponse compte plus : « Facile » en ajoute une, « Dur » en retire une. Au maximum de la fourchette, « Facile » augmente la charge d'environ 5 %, ou propose une variante plus dure. La littérature conseille 2 à 10 % [1].</p>
<p>Le site compte 1 minute pour enfiler le gilet lesté ou pour changer de poids entre deux exercices.</p>
<p>Cette minute, les pas de 5 secondes, les 3 minutes d'échauffement et les charges de départ sont nos choix. Aucune étude ne les fixe.</p>
<h3>Combien bouger ?</h3><p>L'OMS conseille aux adultes 150 à 300 minutes d'activité modérée par semaine, et du renforcement au moins deux jours par semaine [7]. La marche et le vélo de tous les jours comptent.</p>`,
  sources: "Sources", sourceNote: "Les muscles et les niveaux ont été comparés avec free-exercise-db, une base publique. Nous avons écrit les consignes et dessiné les personnages. Aucun professionnel de santé n'a relu ce site.",
},
en: {
  title: "Limber, your home training programme", other: "Français", otherCode: "fr", colon: ":",
  days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  moves: { legs: "Legs", push: "Push", pull: "Pull", core: "Core", cardio: "Cardio", mobility: "Mobility" },
  muscles: { q: "thighs", g: "glutes", h: "hamstrings", c: "calves", a: "inner thighs", p: "chest", d: "shoulders", r: "triceps", b: "back", i: "biceps", f: "forearms", l: "lower back", o: "abs", x: "obliques", n: "neck", j: "hip flexors", v: "heart and lungs" },
  goals: { R: ["General fitness", "Move more, get your breath back"], F: ["Strength", "Few repetitions, more rest"], M: ["Muscle", "Build muscle"], E: ["Endurance", "Keep going for longer"], S: ["Mobility", "Become more flexible"] },
  levels: [["Beginner", "I am starting or coming back"], ["Intermediate", "I train from time to time"], ["Advanced", "I train every week"]],
  groups: { home: "Around the house", small: "Small equipment", weights: "Weights", large: "Large equipment" },
  items: { ch: "Chair", tb: "Solid table", st: "Step or stairs", tw: "Towel", pk: "Loaded backpack", wb: "Water bottles", mt: "Mat", lb: "Long band", mn: "Mini-bands", jr: "Jump rope", aw: "Ab wheel", ph: "Push-up handles", ss: "Suspension straps", rg: "Gymnastic rings", fr: "Foam roller", bl: "Stability ball", md: "Medicine ball", sp: "Aerobic step", vs: "Weighted vest", an: "Ankle weights", db: "Dumbbells", kb: "Kettlebell", bb: "Barbell and plates", ez: "EZ bar", bn: "Bench", pb: "Pull-up bar", pr: "Parallel bars", rk: "Rack", bk: "Bike", tm: "Treadmill", rw: "Rowing machine", el: "Elliptical" },
  areas: { shoulders: "Shoulders", chest: "Chest", upperback: "Upper back", lowerback: "Lower back", arms: "Arms", wrists: "Wrists", abs: "Abs", hips: "Hips", glutes: "Glutes", thighs: "Thighs", knees: "Knees", calves: "Calves", ankles: "Ankles", cardio: "Cardio", mobility: "Mobility" }, much: "A lot", little: "A little", kit: "Equipment to prepare", and: " and ", addFree: "add a session", addTo: d => `Add to ${d}`, added: d => `Extra session added: ${d}.`, drop2: "Remove", dayWord: "Day", autoZones: "Areas suggested to complete your programme. Change them if you want.", voice: "Voice", voiceText: "Announces the next exercise, the sets and the equipment.", voiceOn: "Voice on.", noVoice: "Your browser has no English voice on this device.", setsOf: n => `${n} sets of`, gearWord: "Equipment", gearUsed: "Exercises per item this week", gearOut: "Not used this week", kilos: "kilos",
  zones: { legs: "Legs and glutes", chest: "Chest", shoulders: "Shoulders", back: "Back", arms: "Arms", core: "Abs", cardio: "Cardio", mobility: "Mobility" },

  zone: "Area", bare: "No equipment", shown: n => `${n} exercise${s(n)} shown`, keepThese: "Keep only these", dropThese: "Remove these", backThese: "Put these back", keepAll: "Keep all", dropAll: "Remove all", undo: "Undo this change",
  like: "I like it", liked: "favourite", free: "Extra session", freeText: "A short session, on the day you choose. Your programme does not change.", pickZone: "Choose at least one area.", short: "Your equipment and your level do not allow more.", replacesPaused: "It will replace your paused session.", freePaused: "Extra session, paused", drop: "Abandon", pausedLost: "Your paused session will be lost. Touch again to continue.",

  move: "Move", moveTitle: d => `Move the ${d[0].toUpperCase() + d.slice(1)} session`, moveText: "For this week only.", todayWord: "today", swapDay: "the two sessions change places",
  balance: "Balance of the week", balanceText: "Sets done and planned, by main muscle.", forgotten: z => `Nothing planned for: ${z}.`, setZones: "Choose my exercises", nudge: "Your log exists only in this browser. Export it so that you do not lose it.", later: "Later",
  nav: { today: "Today", prog: "Programme", stats: "Progress", set: "Settings" }, pages: "Pages",
  hello: "Your training programme, at home.", helloText: "With or without equipment. No account: everything stays in your browser.",
  how: [["You answer 5 questions", "Goals, level, days, equipment, exercises. It takes a minute."], ["You get 8 weeks of sessions", "You can change every exercise."], ["You train, the programme adapts", "After each exercise, you say if it was easy, right or hard."]],
  create: "Create my programme", importHave: "I already have a Limber file",
  q: [["What are your goals?", "Choose one or more. Your sessions mix them equally.", "Choose at least one goal.", "Goals"],
    ["What is your level?", "It sets how hard the exercises are and how many sets you do.", "Choose a level.", "Level"],
    ["When do you want to train?", "If you miss a day, your session waits for you. You lose nothing.", "Choose at least one day.", "Days and length"],
    ["What do you have at home?", "Nothing? Go on: your body weight is enough.", "", "Equipment"],
    ["Choose your exercises", "Filter, then keep or remove all that is shown. Touch ♡ to see an exercise more often.", "Keep at least one exercise.", "Exercises"]],
  step: n => `Question ${n} of 5`, editing: "Edit your programme", length: "Length of a session", back: "Back", next: "Continue", cancel: "Cancel", save: "Save",
  kept: (a, b) => `${a} of ${b} exercises kept`, none: "None, body weight", all: "All", search: "Search for an exercise", nothing: "No exercise here for your equipment and your level.",
  ready: "Your programme is ready", readyText: n => `8 weeks, ${n} session${s(n)} a week. Here is your first week. Tap ··· to change an exercise.`, keep: "Keep this programme", redo: "Change my answers",
  about: (n, m) => `${n} exercise${s(n)}, about ${m} min`, min: "min", reps: "reps", sec: "s", each: "each side",
  week: w => `Week ${w} of 8`, weekShort: w => `W${w}`, weekWord: "Week", count: (a, b) => `${a} of ${b} session${s(b)}`,
  rest: "rest", planned: "session planned", doneDay: "session done", isToday: "It is today.", anyDay: "You can do it now.", wasDone: m => `Session done: ${m} min. Well done.`,
  start: "Start", resume: "Resume", seeNext: "See the next one", didList: "What you did", list: "In this session",
  options: n => `Options for ${n}`, swap: "Change", see: "See the instructions", remove: "Remove from this session", never: "Never suggest again", add: "Add an exercise", reset: "Go back to the suggested session",
  neverDone: n => `${n}: removed from all your sessions. You can bring it back in Programme.`, lastOne: "Keep at least one exercise.",
  missing: l => `You kept no exercise for: ${l}. Other movements take their place.`,
  pick: "Choose an exercise", pickSwap: n => `Replace ${n}`, close: "Close", choose: "Choose",
  finished: "8 weeks done", finishedText: "The level you reached is the starting point of what comes next. Some of the exercises change.", again: "Start 8 more weeks",
  prog: "Your programme", progText: "It gets harder week by week, based on your answers.", isDone: ", done ✓", print: "Print", noLog: "No session logged that week.",
  answers: "Your answers", answersText: "Tap an answer to change it. Only the sessions to come change. Your log stays.", change: "Edit", updated: "Programme updated. Your log is kept.",
  empty: "Your progress will be here", emptyText: "Finish a session to see your minutes, your best sets and your history.", seeSession: "See my next session", demo: "Show a 4-week example", demoOn: "This is an example. Nothing is saved.", undemo: "Remove the example",
  stats: "Your progress", sessions: "sessions", minutes: "minutes", sets: "sets", exercises: "exercises", perWeek: "Minutes per week", best: "Best set", exercise: "Exercise", history: "History", wk: w => `Week ${w}`,
  settings: "Settings", colours: "Colours", themes: { auto: ["Automatic", "Follows your device"], light: ["Light", ""], night: ["Night", ""] }, language: "Language",
  sound: "Sound at the end of the rest", soundText: "Your phone also vibrates, if it can.",
  data: "My log", dataText: "It stays in this browser, which may delete it if you do not come back for a long time. Export it to keep it or to move it to another device.", export: "Export", import: "Import", wipeWhy: "To delete everything, history included:", fresh: "New programme", freshWhy: "Want something else? Go back to week 1. Your history and your weights stay.", freshText: "If you keep it, it replaces the current programme. Your history stays.", wipe: "Delete everything", wipeSure: "Confirm: delete everything", imported: "Log imported.", badFile: "This file is not a Limber log. Nothing has changed.", replace: "Replace the current log?", replaceText: "The file takes the place of the programme and the log in this browser.", replaceYes: "Replace",
  install: "Install Limber", installText: "The site works offline after your first visit. To use it like an app: on iPhone, tap Share, then “Add to Home Screen”. Elsewhere, open the browser menu.", installGo: "Install",
  pain: "If something hurts, stop and see a doctor.", howLink: "How the programme is made",
  beforeStart: "Before you start", warmup: "Warm-up", then: "Next", ready2: "Skip the warm-up", nextMove: "Next",
  breathe: "Breathe", skip: "Skip", plus: "+ 15 s", setOf: (a, b) => `Set ${a} of ${b}`, exOf: (a, b) => `Exercise ${a} of ${b}`,
  finishedEx: n => `${n}, done`, feel: "How was it?", feels: { "1": ["Easy", "A little more next time"], "0": ["Right", "Follow the programme"], "-1": ["Hard", "A little less next time"] },
  repsWord: "repetitions", secWord: "seconds", minWord: "minutes", eachWord: "each side", load: "Weight", loadText: "In one hand, or in all if there is a single weight", vestText: "From 1 to 20 kg", setLoad: "Set the weight", soLoad: "so", setup: m => `This includes ${m} min to change weights.`, prepare: item => `${item}: set the weight`, setupIn: "This time includes 1 minute to change the weight.", climb: (r, kg) => `When you manage ${r} and answer “Easy”, you move up to ${kg}.`, climbed: "You are at the maximum weight.", less: "Less", more: "More", lessLoad: "Less weight", moreLoad: "More weight",
  go: t => `Start ${t}`, getReady: "Get ready", switch: "Switch sides", stop: "Finish now", didSet: "Set done", skipEx: "Skip this exercise", quit: "Leave, I will resume later", paused: "Session paused. Tap “Resume” whenever you want.", restart: "Restart this session", skipped: "No exercise done: the session is not logged.",
  end: "Session done", changes: "What changes next time", noChange: "Nothing: the programme follows its course.", goOn: "Continue", seeStats: "See my progress",
  change1: (c, name) => c.k === "up" ? `Harder version: ${name}` : c.k === "down" ? `Easier version: ${name}` : `${c.v > 0 ? "+" : "−"} ${Math.abs(c.v)} ${c.k === "kg" ? "kg" : c.k === "time" ? "seconds" : "repetition" + s(Math.abs(c.v))}`,
  cantSave: "Your browser refuses to save. Export your log before you close the page.", printed: "Limber: 8-week programme",
  rules: `<h3>The sessions</h3><p>Every session starts with a 3-minute warm-up. The programme then alternates your goals, one exercise after the other. For each one it takes a different movement: legs, push, pull, core, cardio or mobility. The exercises that work the most muscles come first [1]. It stops when it reaches the length you chose.</p>
<p>An exercise you like goes before the others. This choice is ours.</p>
<h3>The equipment</h3><p>Your equipment goes before body weight when it serves your goal. For strength: weights, vest, rings, straps, bars. For muscle: the same, and bands. For endurance: bike, treadmill, rower, elliptical, rope, kettlebell, step and bands. For mobility: foam roller, towel, long band and large ball. For general fitness: almost everything. Your items take turns.</p><p>Medium or heavy weights build more strength than light ones. For muscle, the weight matters little if the effort is high [11]. The rest of this rating is ours.</p>
<p>An extra session leaves out the main muscles of the day before, the same day and the day after: they need about 48 hours of rest [3]. It then suggests the areas your week works least, with mobility or cardio. This calculation is ours.</p>
<h3>The areas</h3><p>In the list of exercises, “A lot” and “A little” give the effort asked of an area. For the knees and the ankles, we started from published measures [9] [10], then rated the other exercises by likeness. For the hips and the wrists, the rating is our estimate. It counts the effort, not the pressure of kneeling on the floor.</p>
<h3>Sets, repetitions and rest</h3><p>This is the intermediate setting. A beginner does one set less, with at least 2 sets. At the advanced level you do one more. In sessions of 10 and 20 minutes, the site limits the sets and the rest.</p>
<table><tr><th>Goal<th>Sets<th>Repetitions<th>Rest</tr><tr><td>General fitness<td>2<td>10 to 15<td>1 min</tr><tr><td>Strength<td>3<td>4 to 8<td>2 min 30</tr><tr><td>Muscle<td>3<td>8 to 12<td>1 min 15</tr><tr><td>Endurance<td>2<td>15 to 25<td>45 s</tr><tr><td>Mobility<td>2<td>30 to 60 s<td>15 s</tr></table>
<p>For strength, studies are mostly about heavy weights: 1 to 6 repetitions and 3 minutes of rest or more [1]. Weights at home are often lighter. The site makes up for it with harder versions. It also shortens the rest to fit the length you chose: if you lift heavy, rest for longer.</p>
<p>For muscle, resting for more than one minute helps a little, and nothing shows a gain beyond 90 seconds [4]. Light weights work too, if the effort is high enough [5]. Training without equipment or with a band gives real results [2].</p>
<p>For mobility, aim for 60 seconds in all per stretch, at least two days a week [3] [6].</p>
<h3>Progress</h3><p>The programme adds one repetition, or 5 seconds, every two weeks. Your answer counts for more: “Easy” adds one, “Hard” removes one. At the top of the range, “Easy” raises the weight by about 5%, or suggests a harder version. The literature advises 2 to 10% [1].</p>
<p>The site counts 1 minute to put on the weighted vest or to change the weight between two exercises.</p>
<p>That minute, the 5-second steps, the 3-minute warm-up and the starting weights are our own choices. No study sets them.</p>
<h3>How much to move?</h3><p>The WHO advises adults to do 150 to 300 minutes of moderate activity a week, and to strengthen their muscles on at least two days a week [7]. Everyday walking and cycling count.</p>`,
  sources: "Sources", sourceNote: "Muscles and levels were compared with free-exercise-db, a public database. We wrote the instructions and drew the characters. No health professional has reviewed this site.",
},
};
export const SOURCES = [
  ["ACSM, Progression Models in Resistance Training for Healthy Adults, 2009", "https://doi.org/10.1249/MSS.0b013e3181915670"],
  ["ACSM, resistance training guidelines update, 2026", "https://acsm.org/resistance-training-guidelines-update-2026/"],
  ["ACSM (Garber et al.), Quantity and Quality of Exercise, 2011", "https://doi.org/10.1249/MSS.0b013e318213fefb"],
  ["Singer et al., rest between sets and muscle growth, 2024", "https://doi.org/10.3389/fspor.2024.1429789"],
  ["Schoenfeld et al., Loading Recommendations, 2021", "https://doi.org/10.3390/sports9020032"],
  ["Warneke et al., stretching: international expert consensus, 2025", "https://doi.org/10.1016/j.jshs.2025.101067"],
  ["WHO (Bull et al.), guidelines on physical activity, 2020", "https://doi.org/10.1136/bjsports-2020-102955"],
  ["free-exercise-db, public domain", "https://github.com/yuhonas/free-exercise-db"],
  ["Song et al., knee loading across 35 exercises, 2023", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10315869/"],
  ["Baxter et al., Achilles tendon loading across exercises, 2021", "https://pubmed.ncbi.nlm.nih.gov/32658037/"],
  ["Lopez et al., load, muscle growth and strength: network meta-analysis, 2021", "https://pubmed.ncbi.nlm.nih.gov/33433148/"],
];
