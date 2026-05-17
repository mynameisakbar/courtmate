This is the implementation prompts for Courtmate

## What to Ignore / Superseded

- All color palette references (orange/red for padel, green/yellow for pickleball, etc.) — replaced by design tokens in main PRD
- Design inspiration references (Strava, Kahoot, Splitwise, Apple Health) — replaced by moodboard direction
- "Energetic sports theme, bright accent colors" — replaced by sporty heritage luxury direction
- Phase 6A animation suggestions — reference only, apply judgment based on brand feel

---

## Phase 1: Foundation

### 1A: Project Setup

Create a mobile-first React web app for managing racket sports sessions (padel, pickleball, tennis).

Tech stack:

- React 18+ with Vite
- Tailwind CSS (mobile-first breakpoints, custom tokens from main PRD)
- React Router for URL-based sessions
- No backend yet (localStorage only for now)

Initialize with:

1. Clean landing page with "Start New Session" CTA
2. Basic routing: / → Landing, /create → Session creation, /session/:id → Dashboard
3. Mobile-optimized layout (max-width 600px primary)

Folder structure:

- /components
- /pages
- /utils
- /hooks

### 1B: Session Creation Flow

Build the session creation wizard:

Step 1 — Sport Selection: Three cards: Padel, Pickleball, Tennis

Step 2 — Game Format Selection:

Padel:

- Mexicano: "Everyone plays with different partners each round. Best for mixing and meeting players!"
- Americano: "Stick with one partner, face different opponents. Good for competitive duos."
- Team Tournament: "Fixed teams compete bracket-style. Classic tournament format."

Pickleball:

- King of the Court: "Winners move up courts, losers move down. Non-stop action!"
- Round Robin: "Everyone plays everyone. Fair and complete competition."

Tennis:

- Doubles Round Robin: "Rotate partners and opponents. Social and competitive."

Step 3 — Session Details:

- Player names (dynamic add/remove, min 4, max 12)
- Session duration (1hr, 1.5hr, 2hr, 2.5hr, 3hr)
- Scoring system: Rally to 16 (default), Rally to 21, Traditional Tennis, Timed Rounds

Step 4 — Review and Create:

- Summary of all selections
- Generate unique ID (nanoid)
- Redirect to /session/:id

---

## Phase 2: Rotation Logic

### 2A: Rotation Algorithm *(Use this verbatim)*

Create utility function: generateRotationSchedule(format, players, scoringSystem)

Mexicano logic:

1. Calculate total possible pairings: C(n,2)
2. Generate all unique pairs
3. Create rounds where no player appears twice
4. Distribute pairs across courts (4 players per match)
5. Minimize repeated opponents

Americano logic: Fixed partner pairs, rotate opponent pairs each round, round-robin style.

King of the Court: Court hierarchy, winners move up, losers move down, track individual points, dynamic pairing each round.

Return format:

```
{
  rounds: [
    {
      roundNumber: 1,
      matches: [
        {
          court: 1,
          teamA: ["Player 1", "Player 2"],
          teamB: ["Player 3", "Player 4"],
          scoreA: null,
          scoreB: null,
          completed: false
        }
      ]
    }
  ],
  estimatedDuration: "1h 45min"
}
```

Edge cases to handle:

- Odd number of players (one sits out, rotates fairly)
- Minimum players (4)
- Maximum rounds calculation

### 2B: Session Dashboard

Layout:

1. Header (sticky): sport icon, share button, End Session button (organizer only)
2. Session info card: player count, duration, scoring, current round indicator
3. Rotation schedule (collapsible): all rounds, current highlighted, completed collapsed
4. Live leaderboard: rank, name, points, wins, win %. Top 3 medals.
5. Floating action buttons: Enter Scores, View Full Schedule

---

## Phase 3: Scoring

### 3A: Score Entry

Rally scoring validation: winner must reach target, win by 2.

Traditional Tennis: set scores, tiebreak handling.

Timed rounds: no validation, highest wins.

Point allocation (default Mexicano):

- Winning team: 3 points each
- Losing team: 1 point each
- Tie: 2 points each (timed rounds)

On score submit: mark match complete → calculate player points → update stats → recalculate leaderboard → save to localStorage → trigger re-render.

### 3B: Leaderboard

Player stats structure:

```
{
  name: "Akbar",
  totalPoints: 45,
  gamesPlayed: 7,
  wins: 5,
  losses: 2,
  pointsFor: 112,
  pointsAgainst: 98,
  winPercentage: 71.4,
  rank: 1
}
```

Ranking: Primary = Total Points. Tiebreaker 1 = Win %. Tiebreaker 2 = Point Differential. Tiebreaker 3 = Head-to-head.

---

## Phase 4: Session Closure

### 4A: End Session

On confirmation: set status = "closed", generate final results snapshot, redirect to /session/:id?closed=true, show sharing options.

Final results snapshot:

```
{
  sessionId: "abc123",
  sport: "Padel",
  format: "Mexicano",
  date: "2026-04-26",
  players: [...],
  finalLeaderboard: [...],
  totalRounds: 7,
  completedRounds: 7
}
```

### 4B: Instagram Story Generator

1080x1920px canvas via html2canvas. Top 3 podium, full leaderboard list, optional group photo background, app branding bottom corner. Download as PNG, Web Share API on mobile.

---

## Phase 5: Firebase *(Use schema verbatim)*

### 5A: Firestore Schema

```
Collection: sessions
Document ID: {sessionId}
{
  id: "abc123",
  createdAt: timestamp,
  createdBy: "anonymousUserId",
  sport: "Padel",
  format: "Mexicano",
  players: [...],
  duration: 120,
  scoringSystem: "Rally to 16",
  status: "active" | "closed",
  rotationSchedule: {...},
  scores: [
    {
      roundNumber: 1,
      court: 1,
      teamA: [...],
      teamB: [...],
      scoreA: 16,
      scoreB: 12,
      submittedBy: "anonymousUserId",
      submittedAt: timestamp
    }
  ],
  leaderboard: [...]
}
```

Security rules: sessions readable by anyone with session ID, writable only during active status.

Sync logic: check localStorage first (instant load) → subscribe to Firestore onSnapshot → merge remote changes → optimistic UI updates → queue writes offline.

---

## Phase 6: Edge Cases *(Reference when polishing)*

### 6B: Edge Cases to Handle

- Odd players: one sits out per round, rotates fairly, gets average points of round
- Incomplete sessions: allow partial results, normalize points/game for rankings
- Duplicate names: detect on entry, prompt "Akbar 2?"
- Organizer device switch: V1 = show read-only warning, defer reclaim to V2
- Session expiry: archive after 30 days, show warning
- Timezone: store UTC, display local

---

## Phase 7: QA Checklist

- [ ]  iPhone Safari
- [ ]  Android Chrome
- [ ]  iPad
- [ ]  All formats: Mexicano, Americano, King of Court, Round Robin
- [ ]  All scoring: Rally 16, Rally 21, Tennis, Timed
- [ ]  Min players (4), max players (12), odd players (5, 7, 9, 11)
- [ ]  Real-time sync on 2 devices simultaneously
- [ ]  Instagram Story image quality on phone
- [ ]  Session closure locks editing properly

---

## Deployment

Recommended: Firebase Hosting (co-located with Firestore, good Asia-Pacific latency for Singapore).

Alternative: Vercel (simpler CI/CD from Git).

Environment variables: Firebase config keys always via .env, never hardcoded. Set production env vars in hosting dashboard.

Pre-launch: error monitoring (Sentry), privacy policy page, demo session for showing features.