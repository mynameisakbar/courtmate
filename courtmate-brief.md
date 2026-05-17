# Courtmate — Build Brief

## What We're Building
Courtmate is a mobile-first web app for organizing casual racket sports sessions (padel, pickleball, tennis). No downloads, no mandatory accounts. Organizer creates a session, shares a unique link, players join and track scores and standings in real time.

## Design Direction
Sporty heritage luxury. Old-money tennis club meets modern lifestyle brand.
References: Golden Oaks Country Club, Health and Wellness Club NY typography, vintage Wimbledon aesthetic.
Target user: Urban young professional, lifestyle-oriented recreational player.

## Design Tokens
- Background: #F5F0E8 (ecru)
- Surface: #EDE8DC (warm cream)
- Accent Primary: #2C4A35 (forest green)
- Accent Secondary: #B85C38 (terracotta)
- Text: #1A1A18 (near-black)
- Highlight: #E8F23A (muted yellow, use sparingly)
- Heading font: Playfair Display — condensed for hero, regular for subheadings, italic for script moments
- Body font: DM Sans — letter-spacing: 0.02em body, 0.15em small caps labels
- UI feel: generous whitespace, no drop shadows, minimal borders, subtle film grain on hero sections

## Empty States
Typography only, no illustrations.
- Pre-score: "Round 1 hasn't started yet." / small caps: "SCORES APPEAR AFTER EACH ROUND"
- No players: "Add your players to get started."
- Session closed: "That's a wrap." / small caps: "VIEW THE FINAL STANDINGS BELOW"

## Tech Stack
- React + Tailwind CSS (custom design tokens in tailwind.config.js)
- Zustand for state management
- React Router for session URLs
- Firebase Firestore for real-time sync and shareable links
- html2canvas for Instagram Story image export

## Screen List
1. Landing page — editorial, brand-heavy
2. Session setup flow — sport > players > format > scoring > link generated
3. Session dashboard — current round, score entry, live leaderboard
4. Results / closed session view — final leaderboard, IG Story export, share link

## URL Structure
- app.com/ > landing page
- app.com/session/[unique-id] > active session
- app.com/session/[unique-id]?closed=true > read-only archived session

## User Roles
- Organizer: full control, tied to localStorage (no login required)
- Participant (with link): can view and enter scores
- Viewer (closed session): read-only

## Game Formats
Padel: Mexicano (rotating partners/opponents, individual scoring), Americano (fixed partners, team scoring), Team Tournament (bracket)
Pickleball: King of the Court (winners move up), Round Robin (everyone plays everyone)
Tennis: Doubles Round Robin (all pair combinations, individual points)

## Scoring Options
- Rally to 16 (win by 2)
- Rally to 21 (win by 2)
- Rally to 11
- Traditional Tennis (games/sets)
- Timed Rounds (10/15/20 min)

## Instagram Story Generator
- 1080x1920px PNG via html2canvas
- Top 3 players large, full leaderboard below
- Optional group photo background overlay
- App branding bottom corner

## MVP Scope — V1 Only
Build: session creation, rotation schedules (Mexicano/Americano/Round Robin), Firebase shareable links, batch score entry, live leaderboard, session closure, IG Story export, mobile-responsive UI.

Do NOT build yet: countdown timer, multi-court, skill ratings, CSV export, PWA, custom branding, session history.

## Build Order
1. React + Tailwind setup with custom tokens in tailwind.config.js
2. Firebase config via .env (never hardcode credentials)
3. Landing page (editorial hero, format explainer, how it works, CTA)
4. Session setup flow (multi-step form)
5. Session dashboard (score entry + live leaderboard)
6. Results view + IG Story generator
7. Wire Firebase for real-time sync

## Rules
- Mobile-first on every screen
- Never hardcode credentials — always use .env for Firebase config
- One file per screen, shared components in /components
- Build and approve UI first, then layer in Firebase

## Additional Visual Direction (Session Dashboard)

Before building Phase 2, apply these visual treatments:

1. Leaderboard and score rows: label/value pair layout. Left-aligned player name, right-aligned score. Thin 1px dividers in #D4CFC4. Row padding 16px vertical. No card borders or shadows. Feel: luxury hotel receipt, not SaaS table.

2. Rotation schedule: style like a golf scorecard. Rounds are rows, courts are columns. Dashed column separators in #D4CFC4. Header row in DM Sans small caps, letter-spacing: 0.15em. Round numbers bold and left-anchored. Score cells center-aligned, monospaced. Empty cells show the full grid structure — the grid is the UI.

3. Overall page restraint: increase all section padding. Default breathing room should feel like too much, then pull back 20%. Reference: therochambeauclub.com — very little on screen at any one time.

4. Landing page hero fixes: add noise/grain texture on green bg (5-8% opacity), faint court line graphic behind text (10-15% opacity), CTA button as white outline (hover: fill white, text forest green), letter-spacing on small caps label minimum 0.25em.