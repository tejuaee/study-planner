# Study Planner

A simple study planner that runs entirely in your browser — no account, no server, nothing to install.
English and Mongolian (Монгол) interface.

**Open it:** https://tejuaee.github.io/study-planner/

## What it does

- **Terms** — set up a season or term (e.g. "Fall 2026") with start and end dates, and switch between terms.
- **Subjects** — each subject gets its own colour.
- **Tasks** — homework, reading, projects and exams, each with a due date. Tick them off as you go.
- **This week** — a Monday–Sunday board of what's due, with today highlighted and overdue work pulled to the top.
- **Progress** — how far into the term you are, completion per subject, and a countdown to upcoming exams.
- **Backup** — export your plan as a JSON file and import it on another device or browser.

Your data is stored in your browser's local storage. Clearing site data removes it, so export a backup now and then.

## Run it locally

```sh
npm start          # serves the folder at http://localhost:8080
npm test           # runs the data-layer tests (Node 20+)
```

No build step: it's plain HTML, CSS and JavaScript modules.

## Project layout

```
index.html          page shell
styles.css          light/dark themes, responsive layout
js/store.js         data model + localStorage persistence
js/i18n.js          English / Mongolian strings
js/ui.js            DOM helpers and shared widgets
js/app.js           header, tabs, rendering
js/views/           week, tasks, progress, settings
tests/              node --test suite for the store
```

## License

MIT
