import { useState } from 'react'
import { validateScore, submitMatchScore } from '../utils/scoring'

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
          borderBottom: '1px solid rgba(1,71,46,0.1)',
        }}
        className="row-divider"
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <p className="small-caps" style={{ color: 'rgba(1,71,46,0.4)' }}>Court {match.court}</p>
          <p className="small-caps" style={{ color: '#01472e' }}>Done</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.4, color: '#01472e' }}>{match.teamA[0]}</p>
            {match.teamA[1] && (
              <p style={{ fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.4, color: '#01472e' }}>{match.teamA[1]}</p>
            )}
          </div>
          <p
            className="font-display"
            style={{ fontSize: '1.25rem', fontVariantNumeric: 'tabular-nums', color: '#01472e' }}
          >
            {match.scoreA} – {match.scoreB}
          </p>
          <div style={{ flex: 1, textAlign: 'right' }}>
            <p style={{ fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.4, color: '#01472e' }}>{match.teamB[0]}</p>
            {match.teamB[1] && (
              <p style={{ fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.4, color: '#01472e' }}>{match.teamB[1]}</p>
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
        borderBottom: '1px solid rgba(1,71,46,0.1)',
      }}
      className="row-divider"
    >
      <p className="small-caps" style={{ color: 'rgba(1,71,46,0.4)', marginBottom: 14 }}>
        Court {match.court}
      </p>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: error ? 10 : 14 }}>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '0.8125rem', fontWeight: 600, lineHeight: 1.4, color: '#01472e' }}>{match.teamA[0]}</p>
          {match.teamA[1] && (
            <p style={{ fontSize: '0.8125rem', fontWeight: 600, lineHeight: 1.4, color: '#01472e' }}>{match.teamA[1]}</p>
          )}
        </div>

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
              width: 52,
              height: 52,
              textAlign: 'center',
              fontFamily: '"Anton", sans-serif',
              fontSize: '1.375rem',
              color: '#01472e',
              background: '#e9edc9',
              border: '1.5px solid rgba(163,177,138,0.6)',
              outline: 'none',
              borderRadius: '0.75rem',
              MozAppearance: 'textfield',
              WebkitAppearance: 'none',
              transition: 'border-color 0.15s',
            }}
            onFocus={(e) => (e.target.style.borderColor = '#01472e')}
            onBlur={(e) => (e.target.style.borderColor = 'rgba(163,177,138,0.6)')}
          />
          <span className="small-caps" style={{ color: 'rgba(1,71,46,0.3)', fontSize: '0.75rem' }}>–</span>
          <input
            type="number"
            inputMode="numeric"
            min="0"
            max="99"
            value={scoreB}
            onChange={(e) => { setScoreB(e.target.value); setError('') }}
            placeholder="—"
            style={{
              width: 52,
              height: 52,
              textAlign: 'center',
              fontFamily: '"Anton", sans-serif',
              fontSize: '1.375rem',
              color: '#01472e',
              background: '#e9edc9',
              border: '1.5px solid rgba(163,177,138,0.6)',
              outline: 'none',
              borderRadius: '0.75rem',
              MozAppearance: 'textfield',
              WebkitAppearance: 'none',
              transition: 'border-color 0.15s',
            }}
            onFocus={(e) => (e.target.style.borderColor = '#01472e')}
            onBlur={(e) => (e.target.style.borderColor = 'rgba(163,177,138,0.6)')}
          />
        </div>

        <div style={{ flex: 1, textAlign: 'right' }}>
          <p style={{ fontSize: '0.8125rem', fontWeight: 600, lineHeight: 1.4, color: '#01472e' }}>{match.teamB[0]}</p>
          {match.teamB[1] && (
            <p style={{ fontSize: '0.8125rem', fontWeight: 600, lineHeight: 1.4, color: '#01472e' }}>{match.teamB[1]}</p>
          )}
        </div>
      </div>

      {error && (
        <p style={{ fontSize: '0.75rem', color: '#b91c1c', marginBottom: 10 }}>{error}</p>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={!canSubmit}
        style={{
          width: '100%',
          padding: '13px 0',
          background: canSubmit ? '#01472e' : 'rgba(1,71,46,0.07)',
          color: canSubmit ? '#ccd5ae' : 'rgba(1,71,46,0.3)',
          border: 'none',
          borderRadius: '100px',
          fontFamily: '"Inter", system-ui, sans-serif',
          fontSize: '0.7rem',
          fontWeight: 700,
          letterSpacing: '0.25em',
          textTransform: 'uppercase',
          cursor: canSubmit ? 'pointer' : 'not-allowed',
          transition: 'background 0.2s',
        }}
      >
        Submit score
      </button>
    </div>
  )
}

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
        background: 'rgba(1,71,46,0.5)',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        style={{
          background: '#fefae0',
          width: '100%',
          maxWidth: 560,
          margin: '0 auto',
          maxHeight: '88svh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '2.5rem 2.5rem 0 0',
        }}
      >
        {/* Handle pill */}
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 14 }}>
          <div style={{ width: 36, height: 4, borderRadius: 100, background: 'rgba(1,71,46,0.15)' }} />
        </div>

        {/* Sheet header */}
        <div
          style={{
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 24px 20px',
            borderBottom: '1px solid rgba(1,71,46,0.1)',
          }}
        >
          <div>
            <p className="small-caps" style={{ color: 'rgba(1,71,46,0.45)', marginBottom: 4 }}>Score entry</p>
            <p
              className="font-display"
              style={{ fontSize: '1.5rem', margin: 0, color: '#01472e' }}
            >
              Round {round.roundNumber}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              width: 36,
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'rgba(1,71,46,0.4)',
              fontSize: '1.25rem',
              lineHeight: 1,
              background: 'rgba(1,71,46,0.06)',
              border: 'none',
              borderRadius: '50%',
              cursor: 'pointer',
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
            <p style={{ fontSize: '0.75rem', color: 'rgba(1,71,46,0.4)', padding: '16px 0' }}>
              Sitting out: {round.bye.join(', ')}
            </p>
          )}

          {allDone && (
            <div style={{ paddingTop: 24, paddingBottom: 36, textAlign: 'center' }}>
              <p className="small-caps" style={{ color: '#01472e', marginBottom: 20 }}>
                Round {round.roundNumber} complete
              </p>
              <button
                type="button"
                onClick={onClose}
                style={{
                  width: '100%',
                  padding: '15px 0',
                  background: '#01472e',
                  color: '#ccd5ae',
                  border: 'none',
                  borderRadius: '100px',
                  fontFamily: '"Inter", system-ui, sans-serif',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  letterSpacing: '0.25em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  boxShadow: '0 8px 24px rgba(1,71,46,0.2)',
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
