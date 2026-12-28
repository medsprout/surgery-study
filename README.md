# شرح الجراحة

Interactive surgery revision site for third-year medical students (Al-Ameed University). Arabic interface, English medical terms. Everything comes from the 11 course lectures; each heading and question gives its slide number.

- 11 lectures in 43 short parts, 14 draggable drawings, 2 calculators
- 420 questions in the lessons plus Paper 1 (60 questions, also as a PDF)
- Mock exam in the college format: 50 SBA + 10 matching, with answers after each question or a timed Exam Mode (2 hours)
- Mistake log, saved questions, number cards, search, light and dark mode, works offline

No framework and no server. Progress is stored in the browser only (`localStorage`, keys `surgStudy.*`).

## Edit the content

Lessons and questions are plain text in `src/`. After a change:

    python3 tools/build.py

The script checks the questions (five options, one answer, a reason for each wrong option, slide inside the part) and writes `data/*.js`. Drawings are in `js/art.js`, the app in `js/app.js`, styles in `css/app.css`. Run it after any change to css or js too: it marks their addresses in `index.html`, so visitors get the update at once. After changing the list of files, raise the version in `sw.js`.

## Counter

On `medsprout.github.io` the site counts users (each browser once), visits and people here now, through the free Abacus service. It sends no names, answers or progress. Only the owner's devices show the numbers, and they are never counted. Opening the site with `#v-off` at the end of the address hides the numbers on a device and keeps it uncounted.

## Run it

    python3 -m http.server

For GitHub Pages: Settings, Pages, deploy from the main branch, root folder.

Fonts: Alexandria and IBM Plex Sans Arabic, SIL Open Font License 1.1.
