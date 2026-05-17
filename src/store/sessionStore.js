import { create } from 'zustand'

export const useSessionStore = create((set, get) => ({
  // Setup wizard state
  sport: null,
  players: [],
  format: null,
  scoring: null,
  sessionId: null,

  // Active session state
  rounds: [],
  currentRound: 1,
  status: 'setup', // 'setup' | 'active' | 'closed'

  setSport: (sport) => set({ sport }),

  addPlayer: (name) => set((s) => ({
    players: [...s.players, { id: crypto.randomUUID(), name: name.trim() }],
  })),

  removePlayer: (id) => set((s) => ({
    players: s.players.filter((p) => p.id !== id),
  })),

  setFormat: (format) => set({ format }),
  setScoring: (scoring) => set({ scoring }),
  setSessionId: (id) => set({ sessionId: id }),

  setRounds: (rounds) => set({ rounds }),
  setCurrentRound: (n) => set({ currentRound: n }),
  setStatus: (status) => set({ status }),

  submitScore: (matchId, scores) =>
    set((s) => ({
      rounds: s.rounds.map((round) => ({
        ...round,
        matches: round.matches.map((m) =>
          m.id === matchId ? { ...m, scores, completed: true } : m,
        ),
      })),
    })),

  resetSetup: () => set({
    sport: null,
    players: [],
    format: null,
    scoring: null,
    sessionId: null,
    rounds: [],
    currentRound: 1,
    status: 'setup',
  }),
}))
