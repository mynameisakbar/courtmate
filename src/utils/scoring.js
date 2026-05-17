import { loadSession, updateSession } from './storage'

export function validateScore(a, b, scoringSystem) {
  const numA = Number(a)
  const numB = Number(b)

  if (!Number.isInteger(numA) || !Number.isInteger(numB) || numA < 0 || numB < 0) {
    return { valid: false, error: 'Enter valid scores.' }
  }

  if (scoringSystem === 'timed') {
    return { valid: true }
  }

  const targets = { rally_16: 16, rally_21: 21, rally_11: 11 }
  const target = targets[scoringSystem]

  if (target) {
    const winner = Math.max(numA, numB)
    const diff = Math.abs(numA - numB)
    if (winner < target) {
      return { valid: false, error: `Winner must reach ${target}.` }
    }
    if (diff < 2) {
      return { valid: false, error: 'Win by 2 required.' }
    }
    return { valid: true }
  }

  // tennis: accept any non-negative scores
  return { valid: true }
}

export function submitMatchScore(sessionId, roundNumber, matchId, scoreA, scoreB) {
  const session = loadSession(sessionId)
  if (!session?.rotationSchedule) return null

  const updatedRounds = session.rotationSchedule.rounds.map((round) => {
    if (round.roundNumber !== roundNumber) return round
    return {
      ...round,
      matches: round.matches.map((match) => {
        if (match.id !== matchId) return match
        return {
          ...match,
          scoreA: parseInt(scoreA, 10),
          scoreB: parseInt(scoreB, 10),
          completed: true,
        }
      }),
    }
  })

  return updateSession(sessionId, {
    rotationSchedule: {
      ...session.rotationSchedule,
      rounds: updatedRounds,
    },
  })
}
