// Point allocation per spec Phase 3A
const POINTS_WIN = 3
const POINTS_LOSS = 1
const POINTS_TIE = 2

export function calculateLeaderboard(players, rounds) {
  // Initialise stats for every player
  const stats = {}
  players.forEach((p) => {
    stats[p.id] = {
      id: p.id,
      name: p.name,
      totalPoints: 0,
      gamesPlayed: 0,
      wins: 0,
      losses: 0,
      ties: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      winPercentage: 0,
      rank: 0,
    }
  })

  // Process completed matches
  rounds.forEach((round) => {
    round.matches.forEach((match) => {
      if (!match.completed || match.scoreA === null || match.scoreB === null) return

      const { teamAIds, teamBIds, scoreA, scoreB } = match

      const aWon = scoreA > scoreB
      const bWon = scoreB > scoreA
      const tied = scoreA === scoreB

      const aPoints = tied ? POINTS_TIE : aWon ? POINTS_WIN : POINTS_LOSS
      const bPoints = tied ? POINTS_TIE : bWon ? POINTS_WIN : POINTS_LOSS

      teamAIds?.forEach((id) => {
        if (!stats[id]) return
        stats[id].gamesPlayed++
        stats[id].totalPoints += aPoints
        stats[id].pointsFor += scoreA
        stats[id].pointsAgainst += scoreB
        if (aWon) stats[id].wins++
        else if (bWon) stats[id].losses++
        else stats[id].ties++
      })

      teamBIds?.forEach((id) => {
        if (!stats[id]) return
        stats[id].gamesPlayed++
        stats[id].totalPoints += bPoints
        stats[id].pointsFor += scoreB
        stats[id].pointsAgainst += scoreA
        if (bWon) stats[id].wins++
        else if (aWon) stats[id].losses++
        else stats[id].ties++
      })
    })

    // Bye players get the average points per match (always 2) when the round finishes
    const roundComplete = round.matches.length > 0 && round.matches.every((m) => m.completed)
    if (roundComplete && round.byeIds?.length > 0) {
      round.byeIds.forEach((id) => {
        if (!stats[id]) return
        stats[id].totalPoints += POINTS_TIE
      })
    }
  })

  // Calculate win percentage
  Object.values(stats).forEach((s) => {
    s.winPercentage = s.gamesPlayed > 0 ? Math.round((s.wins / s.gamesPlayed) * 100 * 10) / 10 : 0
    s.pointDiff = s.pointsFor - s.pointsAgainst
  })

  // Rank: 1st totalPoints, 2nd winPercentage, 3rd pointDiff
  const ranked = Object.values(stats).sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints
    if (b.winPercentage !== a.winPercentage) return b.winPercentage - a.winPercentage
    return b.pointDiff - a.pointDiff
  })

  ranked.forEach((s, i) => {
    s.rank = i + 1
  })

  return ranked
}
