# Courtmate

A mobile-first React app for organizing casual padel, pickleball, and tennis sessions. An organizer creates a session, enters scores, views standings, and can export a story-ready results image.

## Run locally

```bash
npm install
npm run dev
```

Other commands: `npm run lint`, `npm run build`, and `npm run preview`.

## How it works

- `src/main.jsx` boots React and loads global styles.
- `src/App.jsx` defines the landing (`/`), creation (`/create`), and session dashboard (`/session/:id`) routes.
- `src/pages/CreateSession.jsx` runs the four-step setup and saves a session.
- `src/pages/SessionDashboard.jsx` creates the schedule on first visit, renders standings, and handles closure, sharing, and score refreshes.
- `src/utils/rotationAlgorithms.js` builds schedules for each supported format; `leaderboard.js` derives rankings; `scoring.js` validates and persists score submissions.
- `src/utils/storage.js` is the persistence boundary. Sessions and organizer ownership are stored in the browser's `localStorage`.
- `src/components/ScoreEntrySheet.jsx` is the score-entry UI; `StoryGenerator.jsx` renders an exportable image with `html2canvas`.

## Important limitation

This version has no backend or real-time synchronization. A session link identifies the same local-storage key, but its data is only available in the browser profile where it was created. Sharing it with another device will show “Session not found.”
