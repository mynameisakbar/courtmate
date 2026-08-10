import { lazy, Suspense, useEffect, useState } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { loadSession, updateSession, isOrganizer, isSessionExpired } from '../utils/storage'
import { generateRotationSchedule, generateNextKingRound } from '../utils/rotationAlgorithms'
import { calculateLeaderboard } from '../utils/leaderboard'
import ScoreEntrySheet from '../components/ScoreEntrySheet'

const StoryGenerator = lazy(() => import('../components/StoryGenerator'))

const SPORT_LABELS = { padel: 'Padel', pickleball: 'Pickleball', tennis: 'Tennis' }
const FORMAT_LABELS = {
  mexicano: 'Mexicano', americano: 'Americano', team_tournament: 'Team Tournament',
  king_of_court: 'King of the Court', round_robin: 'Round Robin', doubles_round_robin: 'Doubles Round Robin',
}
const SCORING_LABELS = {
  rally_16: 'Rally to 16', rally_21: 'Rally to 21', rally_11: 'Rally to 11',
  tennis: 'Traditional Tennis', timed: 'Timed Rounds',
}

function firstName(name) { return (name || '').split(' ')[0].slice(0, 10) }

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const PULSE = { animation: 'cm-pulse 1.6s ease-in-out infinite', borderRadius: 8 }

function Bone({ w, h, style = {} }) {
  return <div style={{ width: w, height: h, background: 'rgba(1,71,46,0.08)', ...PULSE, ...style }} />
}

function DashboardSkeleton() {
  return (
    <div style={{ minHeight: '100svh', background: '#fefae0' }}>
      <div style={{ borderBottom: '1px solid rgba(1,71,46,0.08)', padding: '14px 24px' }}>
        <div style={{ maxWidth: 560, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 12 }}>
          <Bone w={120} h={16} />
          <Bone w={56} h={32} style={{ marginLeft: 'auto', borderRadius: 100 }} />
        </div>
      </div>
      <div style={{ background: '#01472e', padding: '28px 24px 36px' }}>
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
          <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
            {[72, 88, 100].map((w) => (
              <Bone key={w} w={w} h={11} style={{ background: 'rgba(204,213,174,0.2)' }} />
            ))}
          </div>
          <Bone w={110} h={44} style={{ background: 'rgba(204,213,174,0.2)', borderRadius: 8 }} />
        </div>
      </div>
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '40px 24px 0' }}>
        {[0, 1].map((i) => (
          <div key={i} style={{ background: '#e9edc9', borderRadius: '2rem', padding: 24, marginBottom: 16 }}>
            <Bone w={80} h={10} style={{ marginBottom: 18 }} />
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <Bone w="40%" h={14} />
              <Bone w={40} h={14} />
              <Bone w="40%" h={14} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Match card ───────────────────────────────────────────────────────────────

function MatchCard({ match }) {
  return (
    <div
      style={{
        paddingTop: 18,
        paddingBottom: 18,
        borderBottom: '1px solid rgba(1,71,46,0.1)',
      }}
      className="row-divider"
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <p className="small-caps" style={{ color: '#01472e', opacity: 0.4 }}>
          Court {match.court}
        </p>
        {match.completed && (
          <p className="small-caps" style={{ color: '#01472e', opacity: 0.7 }}>Done ✓</p>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '0.875rem', fontWeight: 700, lineHeight: 1.4, color: '#01472e', margin: 0 }}>{match.teamA[0]}</p>
          {match.teamA[1] && <p style={{ fontSize: '0.875rem', fontWeight: 700, lineHeight: 1.4, color: '#01472e', margin: 0 }}>{match.teamA[1]}</p>}
        </div>
        <div style={{ textAlign: 'center', minWidth: 56 }}>
          {match.completed ? (
            <p style={{ fontFamily: '"Anton", sans-serif', fontSize: '1.25rem', letterSpacing: '-0.03em', color: '#01472e', margin: 0, fontVariantNumeric: 'tabular-nums' }}>
              {match.scoreA} – {match.scoreB}
            </p>
          ) : (
            <p className="small-caps" style={{ color: '#01472e', opacity: 0.3 }}>vs</p>
          )}
        </div>
        <div style={{ flex: 1, textAlign: 'right' }}>
          <p style={{ fontSize: '0.875rem', fontWeight: 700, lineHeight: 1.4, color: '#01472e', margin: 0 }}>{match.teamB[0]}</p>
          {match.teamB[1] && <p style={{ fontSize: '0.875rem', fontWeight: 700, lineHeight: 1.4, color: '#01472e', margin: 0 }}>{match.teamB[1]}</p>}
        </div>
      </div>
    </div>
  )
}

function ByeCard({ name }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 16,
        paddingBottom: 16,
        borderBottom: '1px solid rgba(1,71,46,0.1)',
      }}
      className="row-divider"
    >
      <p style={{ fontSize: '0.875rem', fontWeight: 700, color: '#01472e', margin: 0 }}>{name}</p>
      <p className="small-caps" style={{ color: '#01472e', opacity: 0.35 }}>Bye this round</p>
    </div>
  )
}

// ─── Scorecard grid ───────────────────────────────────────────────────────────

function ScorecardGrid({ rounds, currentRoundIndex }) {
  if (!rounds.length) return null
  const courtCount = Math.max(...rounds.flatMap((r) => r.matches.map((m) => m.court)))
  const courts = Array.from({ length: courtCount }, (_, i) => i + 1)

  const thStyle = {
    paddingTop: 12,
    paddingBottom: 12,
    fontFamily: '"Inter", system-ui, sans-serif',
    fontSize: '0.65rem',
    fontWeight: 700,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    color: '#01472e',
    opacity: 0.45,
    borderBottom: '1px solid rgba(1,71,46,0.12)',
    whiteSpace: 'nowrap',
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', minWidth: `${80 + courts.length * 156}px`, borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ ...thStyle, width: 72, paddingRight: 16, textAlign: 'left' }}>Round</th>
            {courts.map((c) => (
              <th key={c} style={{ ...thStyle, paddingLeft: 16, paddingRight: 16, textAlign: 'center', borderLeft: '1px dashed rgba(1,71,46,0.15)' }}>
                Court {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rounds.map((round, idx) => {
            const isCurrent = idx === currentRoundIndex
            const isDone = round.matches.every((m) => m.completed)
            return (
              <tr key={round.roundNumber} style={{ background: isCurrent ? 'rgba(1,71,46,0.05)' : 'transparent' }}>
                <td style={{ paddingTop: 16, paddingBottom: 16, paddingRight: 16, borderBottom: '1px solid rgba(1,71,46,0.1)', verticalAlign: 'middle' }}>
                  <span style={{ fontFamily: '"Anton", sans-serif', fontSize: '0.875rem', letterSpacing: '-0.03em', color: isDone ? 'rgba(1,71,46,0.3)' : '#01472e' }}>
                    {round.roundNumber}
                  </span>
                  {isCurrent && (
                    <span style={{ display: 'block', fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.55rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#01472e', marginTop: 3 }}>
                      Now
                    </span>
                  )}
                  {round.bye?.length > 0 && (
                    <span style={{ display: 'block', fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.6rem', color: 'rgba(1,71,46,0.4)', marginTop: 4, lineHeight: 1.4 }}>
                      {round.bye.join(', ')} — bye
                    </span>
                  )}
                </td>
                {courts.map((c) => {
                  const match = round.matches.find((m) => m.court === c)
                  if (!match) {
                    return (
                      <td key={c} style={{ padding: 16, borderBottom: '1px solid rgba(1,71,46,0.1)', borderLeft: '1px dashed rgba(1,71,46,0.15)', textAlign: 'center', color: 'rgba(1,71,46,0.2)', fontFamily: 'monospace' }}>
                        —
                      </td>
                    )
                  }
                  return (
                    <td key={c} style={{ padding: '14px 16px', borderBottom: '1px solid rgba(1,71,46,0.1)', borderLeft: '1px dashed rgba(1,71,46,0.15)', textAlign: 'center', verticalAlign: 'middle', minWidth: 148 }}>
                      <div style={{ marginBottom: 6 }}>
                        <p style={{ fontSize: '0.65rem', color: 'rgba(1,71,46,0.5)', lineHeight: 1.5, marginBottom: 1 }}>
                          {firstName(match.teamA[0])}{match.teamA[1] ? ` · ${firstName(match.teamA[1])}` : ''}
                        </p>
                        <p style={{ fontSize: '0.55rem', color: 'rgba(1,71,46,0.25)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 1 }}>vs</p>
                        <p style={{ fontSize: '0.65rem', color: 'rgba(1,71,46,0.5)', lineHeight: 1.5 }}>
                          {firstName(match.teamB[0])}{match.teamB[1] ? ` · ${firstName(match.teamB[1])}` : ''}
                        </p>
                      </div>
                      <div style={{ fontFamily: '"Anton", sans-serif', fontSize: '0.875rem', letterSpacing: '-0.02em', color: match.completed ? '#01472e' : 'rgba(1,71,46,0.2)' }}>
                        {match.completed ? `${match.scoreA} – ${match.scoreB}` : '—'}
                      </div>
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

// ─── Leaderboard row ──────────────────────────────────────────────────────────

function LeaderboardRow({ entry, rank }) {
  const hasPlayed = entry.gamesPlayed > 0
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'baseline',
        gap: 12,
        paddingTop: 16,
        paddingBottom: 16,
        borderBottom: '1px solid rgba(1,71,46,0.1)',
      }}
      className="row-divider"
    >
      <span style={{ fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#01472e', opacity: 0.3, width: 20, flexShrink: 0 }}>
        {rank}
      </span>
      <span style={{ flex: 1, fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.9375rem', fontWeight: 700, color: '#01472e' }}>
        {entry.name}
      </span>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, textAlign: 'right' }}>
        <div>
          <span style={{ fontFamily: '"Anton", sans-serif', fontSize: '1.1rem', letterSpacing: '-0.02em', color: '#01472e', fontVariantNumeric: 'tabular-nums' }}>
            {hasPlayed ? entry.wins : '—'}
          </span>
          <span style={{ fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#01472e', opacity: 0.35, marginLeft: 3 }}>w</span>
        </div>
        <div>
          <span style={{ fontFamily: '"Anton", sans-serif', fontSize: '1.1rem', letterSpacing: '-0.02em', color: '#01472e', fontVariantNumeric: 'tabular-nums' }}>
            {hasPlayed ? entry.totalPoints : '—'}
          </span>
          <span style={{ fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#01472e', opacity: 0.35, marginLeft: 3 }}>pts</span>
        </div>
      </div>
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function SessionDashboard() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isClosed = searchParams.get('closed') === 'true'

  const [session, setSession] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [copied, setCopied] = useState(false)
  const [endConfirm, setEndConfirm] = useState(false)
  const [scoreEntryOpen, setScoreEntryOpen] = useState(false)
  const [storyOpen, setStoryOpen] = useState(false)

  const organizer = id ? isOrganizer(id) : false

  useEffect(() => {
    const raw = loadSession(id)
    if (!raw) {
      // Hydrating component state from browser storage is the purpose of this effect.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setNotFound(true)
      return
    }
    let s = raw
    if (!s.rotationSchedule) {
      const schedule = generateRotationSchedule(s.format, s.players, s.scoringSystem, s.duration)
      s = updateSession(id, { rotationSchedule: schedule })
    }
    setSession(s)
  }, [id])

  if (notFound) {
    return (
      <div style={{ minHeight: '100svh', background: '#fefae0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 32px' }}>
        <p className="small-caps" style={{ color: '#01472e', opacity: 0.4, marginBottom: 16 }}>Session not found</p>
        <h1 style={{ fontFamily: '"Anton", sans-serif', fontSize: 'clamp(2rem, 10vw, 5rem)', letterSpacing: '-0.05em', lineHeight: 0.85, color: '#01472e', margin: '0 0 20px' }}>
          WRONG<br />LINK.
        </h1>
        <p style={{ fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.9375rem', color: '#01472e', opacity: 0.55, lineHeight: 1.65, maxWidth: 300, marginBottom: 36 }}>
          Sessions are stored on the device that created them. Make sure you're using the original link.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 280 }}>
          <button
            type="button"
            onClick={() => navigate('/create')}
            style={{ padding: '15px 0', background: '#01472e', color: '#ccd5ae', border: 'none', borderRadius: '100px', fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', cursor: 'pointer', boxShadow: '0 8px 24px rgba(1,71,46,0.25)' }}
          >
            Start a new session
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            style={{ padding: '15px 0', background: 'none', border: '1.5px solid #a3b18a', borderRadius: '100px', fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', cursor: 'pointer', color: '#01472e' }}
          >
            Back to home
          </button>
        </div>
      </div>
    )
  }

  if (!session) return <DashboardSkeleton />

  const { rotationSchedule, players, sport, format, scoringSystem, duration, status } = session
  const rounds = rotationSchedule?.rounds ?? []
  const currentRoundIndex = rounds.findIndex((r) => !r.matches.every((m) => m.completed))
  const currentRound = currentRoundIndex === -1 ? rounds.length : currentRoundIndex + 1
  const leaderboard = calculateLeaderboard(players, rounds)
  const sessionClosed = isClosed || status === 'closed'

  function handleShare() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  function handleEndSession() {
    const completedRounds = rounds.filter((r) => r.matches.every((m) => m.completed)).length
    const now = new Date()
    const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    const snapshot = { sessionId: id, sport, format, date: localDate, players, finalLeaderboard: leaderboard, totalRounds: rounds.length, completedRounds }
    updateSession(id, { status: 'closed', finalSnapshot: snapshot })
    setEndConfirm(false)
    navigate(`/session/${id}?closed=true`)
  }

  function handleScoreUpdate(updatedSession) {
    const updatedRounds = updatedSession.rotationSchedule?.rounds ?? []
    const updatedCurrentIdx = updatedRounds.findIndex((r) => !r.matches.every((m) => m.completed))
    if (updatedSession.format === 'king_of_court' && updatedCurrentIdx === -1) {
      const nextNum = updatedRounds.length + 1
      const newRound = generateNextKingRound(updatedSession.players, updatedRounds, nextNum)
      const saved = updateSession(id, { rotationSchedule: { ...updatedSession.rotationSchedule, rounds: [...updatedRounds, newRound] } })
      setSession(saved ?? updatedSession)
    } else {
      setSession(updatedSession)
    }
  }

  return (
    <div style={{ minHeight: '100svh', background: '#fefae0', color: '#01472e', paddingBottom: sessionClosed ? 60 : 120 }}>

      {/* Sticky header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          background: 'rgba(254,250,224,0.92)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(1,71,46,0.08)',
        }}
      >
        <div style={{ maxWidth: 560, margin: '0 auto', padding: '14px 24px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            onClick={() => navigate('/')}
            style={{ color: 'rgba(1,71,46,0.45)', fontSize: '1.125rem', flexShrink: 0, background: 'none', border: 'none', cursor: 'pointer', padding: 0, lineHeight: 1 }}
            aria-label="Home"
          >
            ←
          </button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontFamily: '"Anton", sans-serif', fontSize: '0.875rem', letterSpacing: '-0.02em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', margin: 0, color: '#01472e' }}>
              {SPORT_LABELS[sport]} · {FORMAT_LABELS[format]}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <button
              type="button"
              onClick={handleShare}
              style={{
                color: '#01472e',
                border: '1.5px solid rgba(1,71,46,0.3)',
                borderRadius: '100px',
                padding: '6px 16px',
                background: 'none',
                cursor: 'pointer',
                fontFamily: '"Inter", system-ui, sans-serif',
                fontSize: '0.65rem',
                fontWeight: 700,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
              }}
            >
              {copied ? 'Copied!' : 'Share'}
            </button>
            {organizer && !sessionClosed && (
              <button
                type="button"
                onClick={() => setEndConfirm(true)}
                style={{
                  color: '#b91c1c',
                  border: '1.5px solid #b91c1c',
                  borderRadius: '100px',
                  padding: '6px 16px',
                  background: 'none',
                  cursor: 'pointer',
                  fontFamily: '"Inter", system-ui, sans-serif',
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                }}
              >
                End
              </button>
            )}
          </div>
        </div>
      </header>

      {isSessionExpired(session) && (
        <div style={{ background: '#b91c1c', color: '#fefae0', padding: '10px 24px' }}>
          <p style={{ maxWidth: 560, margin: '0 auto', fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.8125rem', lineHeight: 1.5 }}>
            This session is over 30 days old. Results are read-only.
          </p>
        </div>
      )}

      {!organizer && !sessionClosed && (
        <div style={{ background: 'rgba(1,71,46,0.05)', borderBottom: '1px solid rgba(1,71,46,0.08)', padding: '8px 24px' }}>
          <p style={{ maxWidth: 560, margin: '0 auto', fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.75rem', color: 'rgba(1,71,46,0.5)' }}>
            Viewing as guest · Only the organizer can end this session
          </p>
        </div>
      )}

      <div style={{ maxWidth: 560, margin: '0 auto' }}>

        {/* Session info strip */}
        <div style={{ background: '#01472e', color: '#ccd5ae', padding: '32px 24px 36px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px', marginBottom: 20 }}>
            <span style={{ fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.875rem', opacity: 0.65 }}>{players.length} players</span>
            <span style={{ fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.875rem', opacity: 0.65 }}>{duration / 60}hr session</span>
            <span style={{ fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.875rem', opacity: 0.65 }}>{SCORING_LABELS[scoringSystem]}</span>
          </div>
          {sessionClosed ? (
            <div>
              <p style={{ fontFamily: '"Anton", sans-serif', fontSize: '2rem', letterSpacing: '-0.04em', color: '#ccd5ae', margin: 0 }}>
                THAT'S A WRAP.
              </p>
              <p className="small-caps" style={{ color: 'rgba(204,213,174,0.6)', marginTop: 10 }}>
                View the final standings below
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <div>
                <p className="small-caps" style={{ color: 'rgba(204,213,174,0.5)', marginBottom: 8 }}>Current round</p>
                <p style={{ fontFamily: '"Anton", sans-serif', fontSize: '3rem', letterSpacing: '-0.04em', color: '#ccd5ae', margin: 0, lineHeight: 1 }}>
                  {currentRound}{' '}
                  <span style={{ color: 'rgba(204,213,174,0.35)', fontSize: '1.5rem' }}>of {rounds.length}</span>
                </p>
              </div>
              <p className="small-caps" style={{ color: 'rgba(204,213,174,0.5)', fontSize: '0.6rem', textAlign: 'right', margin: 0 }}>
                {rotationSchedule?.estimatedDuration}
              </p>
            </div>
          )}
        </div>

        {/* Current round */}
        {!sessionClosed && rounds.length > 0 && currentRoundIndex !== -1 && (
          <section style={{ padding: '32px 24px 0' }}>
            <p className="small-caps" style={{ color: '#01472e', opacity: 0.45, margin: '0 0 20px' }}>This round</p>
            <div
              style={{
                background: '#e9edc9',
                borderRadius: '2rem',
                padding: '8px 20px',
                boxShadow: '0 6px 24px rgba(1,71,46,0.08)',
              }}
            >
              {rounds[currentRoundIndex].matches.map((m) => (
                <MatchCard key={m.id} match={m} />
              ))}
              {rounds[currentRoundIndex].bye?.map((name) => (
                <ByeCard key={name} name={name} />
              ))}
            </div>
          </section>
        )}

        {!sessionClosed && currentRoundIndex === -1 && rounds.length > 0 && (
          <div style={{ padding: '64px 24px', textAlign: 'center' }}>
            <p style={{ fontFamily: '"Anton", sans-serif', fontSize: '1.75rem', letterSpacing: '-0.04em', color: '#01472e', marginBottom: 10 }}>
              ALL ROUNDS COMPLETE.
            </p>
            <p className="small-caps" style={{ color: '#01472e', opacity: 0.4 }}>
              End the session to lock the standings.
            </p>
          </div>
        )}

        {/* Schedule */}
        {rounds.length > 0 && (
          <section style={{ marginTop: 48 }}>
            <p className="small-caps" style={{ color: '#01472e', opacity: 0.4, padding: '0 24px', marginBottom: 16 }}>Schedule</p>
            <div style={{ paddingLeft: 24, overflowX: 'auto' }}>
              <div style={{ paddingRight: 24 }}>
                <ScorecardGrid rounds={rounds} currentRoundIndex={currentRoundIndex} />
              </div>
            </div>
          </section>
        )}

        {/* Standings */}
        <section style={{ padding: '48px 24px 44px' }}>
          <p className="small-caps" style={{ color: '#01472e', opacity: 0.45, marginBottom: 20 }}>
            {sessionClosed ? 'Final standings' : 'Standings'}
          </p>
          <div
            style={{
              background: '#e9edc9',
              borderRadius: '2rem',
              padding: '8px 20px',
              boxShadow: '0 6px 24px rgba(1,71,46,0.08)',
            }}
          >
            {leaderboard.map((entry) => (
              <LeaderboardRow key={entry.id} entry={entry} rank={entry.rank} />
            ))}
          </div>
        </section>

        {/* Share — closed sessions */}
        {sessionClosed && (
          <section style={{ padding: '0 24px 56px' }}>
            <p className="small-caps" style={{ color: '#01472e', opacity: 0.4, marginBottom: 20 }}>Share</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <button
                type="button"
                onClick={handleShare}
                style={{ width: '100%', padding: '15px 0', border: '1.5px solid #a3b18a', background: 'none', borderRadius: '100px', fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', cursor: 'pointer', color: '#01472e' }}
              >
                {copied ? 'Link copied ✓' : 'Copy session link'}
              </button>
              <button
                type="button"
                onClick={() => setStoryOpen(true)}
                style={{ width: '100%', padding: '15px 0', background: '#01472e', color: '#ccd5ae', border: 'none', borderRadius: '100px', fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', cursor: 'pointer', boxShadow: '0 8px 24px rgba(1,71,46,0.25)' }}
              >
                Create Instagram Story
              </button>
            </div>
          </section>
        )}

      </div>

      {/* FAB */}
      {!sessionClosed && currentRoundIndex !== -1 && (
        <div style={{ position: 'fixed', bottom: 28, left: 0, right: 0, display: 'flex', justifyContent: 'center', padding: '0 24px', zIndex: 10 }}>
          <button
            type="button"
            onClick={() => setScoreEntryOpen(true)}
            style={{
              width: '100%',
              maxWidth: 280,
              padding: '17px 0',
              background: '#01472e',
              color: '#ccd5ae',
              fontSize: '0.7rem',
              fontWeight: 700,
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              border: 'none',
              borderRadius: '100px',
              fontFamily: '"Inter", system-ui, sans-serif',
              boxShadow: '0 12px 36px rgba(1,71,46,0.35)',
            }}
          >
            Enter Scores
          </button>
        </div>
      )}

      {scoreEntryOpen && currentRoundIndex !== -1 && (
        <ScoreEntrySheet session={session} currentRoundIndex={currentRoundIndex} onClose={() => setScoreEntryOpen(false)} onUpdate={handleScoreUpdate} />
      )}

      {storyOpen && (
        <Suspense fallback={null}>
          <StoryGenerator session={session} leaderboard={leaderboard} onClose={() => setStoryOpen(false)} />
        </Suspense>
      )}

      {/* End confirm */}
      {endConfirm && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(1,71,46,0.5)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 30, padding: 24 }}
        >
          <div style={{ background: '#fefae0', width: '100%', maxWidth: 560, padding: 32, borderRadius: '2.5rem 2.5rem 0 0', boxShadow: '0 -16px 48px rgba(1,71,46,0.15)' }}>
            <h3 style={{ fontFamily: '"Anton", sans-serif', fontSize: '2rem', letterSpacing: '-0.04em', color: '#01472e', marginBottom: 12 }}>
              END SESSION?
            </h3>
            <p style={{ fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.9375rem', color: '#01472e', opacity: 0.6, marginBottom: 32, lineHeight: 1.65 }}>
              The session will be locked. Scores can no longer be entered.
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                type="button"
                onClick={() => setEndConfirm(false)}
                style={{ flex: 1, padding: '15px 0', border: '1.5px solid #a3b18a', background: 'none', borderRadius: '100px', fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', cursor: 'pointer', color: '#01472e' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleEndSession}
                style={{ flex: 1, padding: '15px 0', background: '#b91c1c', color: '#fefae0', border: 'none', borderRadius: '100px', fontFamily: '"Inter", system-ui, sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', cursor: 'pointer' }}
              >
                End session
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
