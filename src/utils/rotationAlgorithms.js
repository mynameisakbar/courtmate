// ─── Helpers ──────────────────────────────────────────────────────────────────

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function matchMinutes(scoringSystem) {
  const map = {
    rally_16: 15,
    rally_21: 20,
    rally_11: 12,
    tennis: 35,
    timed: 15,
  }
  return map[scoringSystem] ?? 15
}

function formatDuration(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}min`
  if (m === 0) return `${h}h`
  return `${h}h ${m}min`
}

function makeMatchId(round, court) {
  return `r${round}_c${court}`
}

// ─── Mexicano ─────────────────────────────────────────────────────────────────
// Rotating partners and opponents, individual scoring.
// Uses circle-method rotation to maximise unique pairings across rounds.

function generateMexicano(players, maxRounds) {
  const n = players.length
  if (n < 4) return []

  const byeCount = n % 4
  const courtsPerRound = Math.floor(n / 4)

  // Shuffle for variety across different sessions
  const pool = shuffle([...players])

  // Circle method: fix pool[0], rotate pool[1..n-1]
  const fixed = pool[0]
  const rotating = pool.slice(1)

  const rounds = []

  for (let r = 0; r < maxRounds; r++) {
    // Rotate
    const shift = r % rotating.length
    const rotated = [...rotating.slice(shift), ...rotating.slice(0, shift)]
    const arrangement = [fixed, ...rotated]

    // Assign byes — cycle fairly through the arrangement
    const byes = []
    if (byeCount > 0) {
      const byeStart = (r * byeCount) % n
      for (let i = 0; i < byeCount; i++) {
        byes.push(arrangement[(byeStart + i) % n])
      }
    }

    const active = arrangement.filter((p) => !byes.includes(p))

    // Build matches: alternate pairing pattern each round to vary partners
    const matches = []
    for (let c = 0; c < courtsPerRound; c++) {
      const base = c * 4
      let teamA, teamB

      if (r % 2 === 0) {
        teamA = [active[base], active[base + 1]]
        teamB = [active[base + 2], active[base + 3]]
      } else {
        teamA = [active[base], active[base + 2]]
        teamB = [active[base + 1], active[base + 3]]
      }

      matches.push({
        id: makeMatchId(r + 1, c + 1),
        court: c + 1,
        teamA: teamA.map((p) => p.name),
        teamB: teamB.map((p) => p.name),
        teamAIds: teamA.map((p) => p.id),
        teamBIds: teamB.map((p) => p.id),
        scoreA: null,
        scoreB: null,
        completed: false,
      })
    }

    rounds.push({
      roundNumber: r + 1,
      matches,
      bye: byes.map((p) => p.name),
      byeIds: byes.map((p) => p.id),
    })
  }

  return rounds
}

// ─── Americano ────────────────────────────────────────────────────────────────
// Fixed partner pairs from the start, rotate which pairs face each other.

function generateAmericano(players, maxRounds) {
  const n = players.length
  if (n < 4) return []

  const shuffled = shuffle([...players])

  // Form fixed pairs: [0,1], [2,3], [4,5], ...
  const pairs = []
  for (let i = 0; i + 1 < shuffled.length; i += 2) {
    pairs.push([shuffled[i], shuffled[i + 1]])
  }
  if (shuffled.length % 2 !== 0) {
    // Odd player: fold last solo into last pair as a trio — assign bye instead
    pairs.push([shuffled[shuffled.length - 1]])
  }

  const numPairs = pairs.length
  const courtsPerRound = Math.floor(numPairs / 2)

  // Round-robin schedule for pairs (circle method on pair indices)
  const fixedPairIdx = 0
  const rotatingPairIdxs = pairs.slice(1).map((_, i) => i + 1)

  const rounds = []

  for (let r = 0; r < maxRounds; r++) {
    const shift = r % rotatingPairIdxs.length
    const rotated = [...rotatingPairIdxs.slice(shift), ...rotatingPairIdxs.slice(0, shift)]
    const arrangement = [fixedPairIdx, ...rotated]

    const byePairIdxs = numPairs % 2 !== 0 ? [arrangement[arrangement.length - 1]] : []
    const activePairs = arrangement.filter((_, i) => {
      if (numPairs % 2 !== 0 && i === arrangement.length - 1) return false
      return true
    })

    const matches = []
    for (let c = 0; c < courtsPerRound; c++) {
      const pA = pairs[activePairs[c * 2]]
      const pB = pairs[activePairs[c * 2 + 1]]

      if (!pA || !pB) continue

      matches.push({
        id: makeMatchId(r + 1, c + 1),
        court: c + 1,
        teamA: pA.map((p) => p.name),
        teamB: pB.map((p) => p.name),
        teamAIds: pA.map((p) => p.id),
        teamBIds: pB.map((p) => p.id),
        scoreA: null,
        scoreB: null,
        completed: false,
      })
    }

    const byeNames = byePairIdxs.flatMap((i) => pairs[i]?.map((p) => p.name) ?? [])
    const byeIds = byePairIdxs.flatMap((i) => pairs[i]?.map((p) => p.id) ?? [])

    rounds.push({ roundNumber: r + 1, matches, bye: byeNames, byeIds })
  }

  return rounds
}

// ─── King of the Court ────────────────────────────────────────────────────────
// Dynamic format: only generates round 1. Subsequent rounds are created after
// scores are entered (winners move up, losers move down).

function generateKingOfCourt(players) {
  const n = players.length
  if (n < 4) return []

  const shuffled = shuffle([...players])
  const courtsCount = Math.floor(n / 4)
  const byeCount = n % 4

  const matches = []
  for (let c = 0; c < courtsCount; c++) {
    const base = c * 4
    matches.push({
      id: makeMatchId(1, c + 1),
      court: c + 1,
      teamA: [shuffled[base].name, shuffled[base + 1].name],
      teamB: [shuffled[base + 2].name, shuffled[base + 3].name],
      teamAIds: [shuffled[base].id, shuffled[base + 1].id],
      teamBIds: [shuffled[base + 2].id, shuffled[base + 3].id],
      scoreA: null,
      scoreB: null,
      completed: false,
    })
  }

  const byeSlice = shuffled.slice(courtsCount * 4, courtsCount * 4 + byeCount)
  const bye = byeSlice.map((p) => p.name)
  const byeIds = byeSlice.map((p) => p.id)

  return [{ roundNumber: 1, matches, bye, byeIds, dynamic: true }]
}

// ─── Round Robin ──────────────────────────────────────────────────────────────
// Everyone plays everyone. Greedy partner-rotation using circle method.
// Equivalent to Mexicano but capped by total unique pairings.

function generateRoundRobin(players, maxRounds) {
  // C(n,2) unique pairs — that's the natural max for full round-robin
  const n = players.length
  const naturalMax = Math.floor((n * (n - 1)) / 2 / Math.floor(n / 4))
  const rounds = generateMexicano(players, Math.min(maxRounds, naturalMax))
  return rounds
}

// ─── Team Tournament ──────────────────────────────────────────────────────────
// Fixed teams in bracket-style. Treated as Americano for scheduling purposes.

function generateTeamTournament(players, maxRounds) {
  return generateAmericano(players, maxRounds)
}

// ─── Doubles Round Robin (Tennis) ─────────────────────────────────────────────

function generateDoublesRoundRobin(players, maxRounds) {
  return generateMexicano(players, maxRounds)
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function generateRotationSchedule(format, players, scoringSystem, durationMinutes) {
  const perMatch = matchMinutes(scoringSystem)
  const maxRounds = Math.max(1, Math.floor(durationMinutes / perMatch))

  let rounds

  switch (format) {
    case 'mexicano':
      rounds = generateMexicano(players, maxRounds)
      break
    case 'americano':
    case 'team_tournament':
      rounds = generateAmericano(players, maxRounds)
      break
    case 'king_of_court':
      rounds = generateKingOfCourt(players)
      break
    case 'round_robin':
      rounds = generateRoundRobin(players, maxRounds)
      break
    case 'doubles_round_robin':
      rounds = generateDoublesRoundRobin(players, maxRounds)
      break
    default:
      rounds = generateMexicano(players, maxRounds)
  }

  const totalMinutes = rounds.length * perMatch
  return {
    rounds,
    estimatedDuration: formatDuration(totalMinutes),
  }
}

// ─── King of the Court: next round from scores ────────────────────────────────
// Call this after scoring a King of the Court round.
// winners of higher courts stay, losers drop down.

export function generateNextKingRound(players, completedRounds, roundNumber) {
  const lastRound = completedRounds[completedRounds.length - 1]
  const sortedMatches = [...lastRound.matches].sort((a, b) => a.court - b.court)
  const numCourts = sortedMatches.length

  const lastByeIds = lastRound.byeIds ?? []

  // Build court assignments: winners stay on top courts, losers move down
  const courtWinners = sortedMatches.map((m) => {
    const aWon = (m.scoreA ?? 0) > (m.scoreB ?? 0)
    return {
      court: m.court,
      winners: aWon ? [...m.teamAIds] : [...m.teamBIds],
      losers: aWon ? [...m.teamBIds] : [...m.teamAIds],
    }
  })

  // Reassign: winners of court N move to court N-1 (higher), losers drop
  const newCourts = courtWinners.map((cw, i) => {
    const winnerIds = i > 0 ? courtWinners[i - 1].losers : cw.winners
    const loserIds = i < numCourts - 1 ? courtWinners[i + 1].winners : cw.losers
    return { court: cw.court, teamA: [...winnerIds], teamB: [...loserIds] }
  })

  // Rotate bye players into bottom court: bye player comes in, one loser goes out
  let newByeIds = []
  if (lastByeIds.length > 0 && numCourts > 0) {
    const bottom = newCourts[numCourts - 1]
    const pool = [...lastByeIds, ...bottom.teamB]
    bottom.teamB = pool.slice(0, 2)
    newByeIds = pool.slice(2)
  }

  const playerMap = Object.fromEntries(players.map((p) => [p.id, p]))

  const matches = newCourts.map((nc) => ({
    id: makeMatchId(roundNumber, nc.court),
    court: nc.court,
    teamA: nc.teamA.map((id) => playerMap[id]?.name ?? id),
    teamB: nc.teamB.map((id) => playerMap[id]?.name ?? id),
    teamAIds: nc.teamA,
    teamBIds: nc.teamB,
    scoreA: null,
    scoreB: null,
    completed: false,
  }))

  const bye = newByeIds.map((id) => playerMap[id]?.name ?? id)
  return { roundNumber, matches, bye, byeIds: newByeIds, dynamic: true }
}
