import { useState } from 'react'
import { validateScore, submitMatchScore } from '../utils/scoring'

// ─── Single match score entry ──────────────────────────────────────────────────

function MatchEntry({ match, sessionId, roundNumber, scoringSystem, onSubmitted }) {
  const [scoreA, setScoreA] = useState('')
  const [scoreB, setScoreB] = useState('')
  const [error, setError] = useState('')

  if (match.completed) {
    return (
      <div
        style={{
          paddingTop: 20,
          paddingBottom: 20,
          borderBottom: '1px solid #D4CFC4',
        }}
        className="last:border-b-0"
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <p className="small-caps" style={{ color: 'rgba(26,26,24,0.35)' }}>Court {match.court}</p>
          <p className="small-caps" style={{ color: '#2C4A35' }}>Done</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.4 }}>{match.teamA[0]}</p>
            {match.teamA[1] && (
              <p style={{ fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.4 }}>{match.teamA[1]}</p>
            )}
          </div>
          <p
            className="font-display"
            style={{ fontSize: '1.25rem', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
          >
            {match.scoreA} – {match.scoreB}
          </p>
          <div style={{ flex: 1, textAlign: 'right' }}>
            <p style={{ fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.4 }}>{match.teamB[0]}</p>
            {match.teamB[1] && (
              <p style={{ fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.4 }}>{match.teamB[1]}</p>
            )}
          </div>
        </div>
      </div>
    )
  }

  function handleSubmit() {
    const result = validateScore(scoreA, scoreB, scoringSystem)
    if (!result.valid) {
      setError(result.error)
      return
    }
    setError('')
    const updated = submitMatchScore(sessionId, roundNumber, match.id, scoreA, scoreB)
    if (updated) onSubmitted(updated)
  }

  const canSubmit = scoreA !== '' && scoreB !== ''

  return (
    <div
      style={{
        paddingTop: 20,
        paddingBottom: 20,
        borderBottom: '1px solid #D4CFC4',
      }}
      className="last:border-b-0"
    >
      <p className="small-caps" style={{ color: 'rgba(26,26,24,0.35)', marginBottom: 14 }}>
        Court {match.court}
      </p>

      {/* Teams with score inputs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: error ? 10 : 14 }}>
        {/* Team A */}
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '0.8125rem', fontWeight: 600, lineHeight: 1.4 }}>{match.teamA[0]}</p>
          {match.teamA[1] && (
            <p style={{ fontSize: '0.8125rem', fontWeight: 600, lineHeight: 1.4 }}>{match.teamA[1]}</p>
          )}
        </div>

        {/* Score inputs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <input
            type="number"
            inputMode="numeric"
            min="0"
            max="99"
            value={scoreA}
            onChange={(e) => { setScoreA(e.target.value); setError('') }}
            placeholder="—"
            style={{
              width: 48,
              height: 48,
              textAlign: 'center',
              fontFamily: 'var(--font-display)',
              fontSize: '1.25rem',
              fontWeight: 600,
              background: '#EDE8DC',
              border: '1px solid rgba(26,26,24,0.15)',
              outline: 'none',
              MozAppearance: 'textfield',
              WebkitAppearance: 'none',
            }}
            onFocus={(e) => (e.target.style.borderColor = '#2C4A35')}
            onBlur={(e) => (e.target.style.borderColor = 'rgba(26,26,24,0.15)')}
          />
          <span className="small-caps" style={{ color: 'rgba(26,26,24,0.3)', fontSize: '0.75rem' }}>–</span>
          <input
            type="number"
            inputMode="numeric"
            min="0"
            max="99"
            value={scoreB}
            onChange={(e) => { setScoreB(e.target.value); setError('') }}
            placeholder="—"
            style={{
              width: 48,
              height: 48,
              textAlign: 'center',
              fontFamily: 'var(--font-display)',
              fontSize: '1.25rem',
              fontWeight: 600,
              background: '#EDE8DC',
              border: '1px solid rgba(26,26,24,0.15)',
              outline: 'none',
              MozAppearance: 'textfield',
              WebkitAppearance: 'none',
            }}
            onFocus={(e) => (e.target.style.borderColor = '#2C4A35')}
            onBlur={(e) => (e.target.style.borderColor = 'rgba(26,26,24,0.15)')}
          />
        </div>

        {/* Team B */}
        <div style={{ flex: 1, textAlign: 'right' }}>
          <p style={{ fontSize: '0.8125rem', fontWeight: 600, lineHeight: 1.4 }}>{match.teamB[0]}</p>
          {match.teamB[1] && (
            <p style={{ fontSize: '0.8125rem', fontWeight: 600, lineHeight: 1.4 }}>{match.teamB[1]}</p>
          )}
        </div>
      </div>

      {error && (
        <p style={{ fontSize: '0.75rem', color: '#B85C38', marginBottom: 10 }}>{error}</p>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={!canSubmit}
        style={{
          width: '100%',
          padding: '12px 0',
          background: canSubmit ? '#2C4A35' : 'rgba(26,26,24,0.08)',
          color: canSubmit ? '#F5F0E8' : 'rgba(26,26,24,0.3)',
          border: 'none',
          fontFamily: 'var(--font-sans)',
          fontSize: '0.7rem',
          fontWeight: 500,
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          cursor: canSubmit ? 'pointer' : 'not-allowed',
          transition: 'background 0.15s',
        }}
      >
        Submit score
      </button>
    </div>
  )
}

// ─── Sheet ────────────────────────────────────────────────────────────────────

export default function ScoreEntrySheet({ session, currentRoundIndex, onClose, onUpdate }) {
  const rounds = session.rotationSchedule?.rounds ?? []
  const round = rounds[currentRoundIndex]

  if (!round) return null

  const allDone = round.matches.every((m) => m.completed)

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 40,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        background: 'rgba(26,26,24,0.55)',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        style={{
          background: '#F5F0E8',
          width: '100%',
          maxWidth: 560,
          margin: '0 auto',
          maxHeight: '88svh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Sheet header */}
        <div
          style={{
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 24px',
            borderBottom: '1px solid #D4CFC4',
          }}
        >
          <div>
            <p className="small-caps" style={{ color: '#B85C38', marginBottom: 4 }}>Score entry</p>
            <p className="font-display" style={{ fontSize: '1.375rem', fontWeight: 600, margin: 0 }}>
              Round {round.roundNumber}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              color: 'rgba(26,26,24,0.35)',
              fontSize: '1.5rem',
              lineHeight: 1,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px 8px',
            }}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Scrollable content */}
        <div style={{ overflowY: 'auto', flex: 1, padding: '0 24px' }}>
          {round.matches.map((match) => (
            <MatchEntry
              key={match.id}
              match={match}
              sessionId={session.id}
              roundNumber={round.roundNumber}
              scoringSystem={session.scoringSystem}
              onSubmitted={onUpdate}
            />
          ))}

          {round.bye?.length > 0 && (
            <p style={{ fontSize: '0.75rem', color: 'rgba(26,26,24,0.4)', padding: '16px 0' }}>
              Sitting out: {round.bye.join(', ')}
            </p>
          )}

          {allDone && (
            <div style={{ paddingTop: 24, paddingBottom: 32, textAlign: 'center' }}>
              <p className="small-caps" style={{ color: '#2C4A35', marginBottom: 20 }}>
                Round {round.roundNumber} complete
              </p>
              <button
                type="button"
                onClick={onClose}
                style={{
                  width: '100%',
                  padding: '15px 0',
                  background: '#2C4A35',
                  color: '#F5F0E8',
                  border: 'none',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.7rem',
                  fontWeight: 500,
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                }}
              >
                Back to session
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
