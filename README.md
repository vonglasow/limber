# Limber

A home training programme that adapts to you.

You answer five questions: goals, level, days, equipment, exercises. The page
gives you eight weeks of sessions, guides you through each one with an animated
character and a timer, and adjusts the next ones to your answers.

You can filter the exercises by area and by equipment to keep or remove many at
once, mark favourites, move a session to another day, or plan an extra session that
completes the programme. The voice of the device announces what comes next.

The page is static: no server, no account, no tracker, no request to another
site. The programme and the log stay in the browser. The interface is in
English and in French, and works offline after the first visit.

## See the page

    python3 -m http.server 8080 --directory site

## Check

You need Node 20 or later.

    node --test test/*.test.mjs

`tools/sheet.html` shows every exercise in its first and last pose. Serve the
root of the repository to open it.

`tools/compare_muscles.mjs` compares the muscles of our exercises with
free-exercise-db.

## How it works

- `site/model.js` makes the programme. It has no access to the page, and the
  tests call it directly.
- `site/exercises.js` is the catalogue, one line per exercise. The format is
  described at the top of the file.
- `site/poses.js` and `site/figure.js` draw the characters. A pose gives the
  position of the hips, hands and feet; the elbows and knees are computed.
- `site/sw.js` keeps the offline copy. Add each new file to its list.

## Sources and rights

- Code, texts and drawings: [MIT](LICENSE) licence.
- Sets, repetitions, rest and progress follow published guidelines. The
  Settings page of the site lists them, and says which choices are ours.
- Muscles were compared with
  [free-exercise-db](https://github.com/yuhonas/free-exercise-db), public
  domain. No text or image comes from it.

No health professional has reviewed this site. If something hurts, stop and
see a doctor.
