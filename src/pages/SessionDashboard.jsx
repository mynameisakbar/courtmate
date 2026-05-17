import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { loadSession, updateSession, isOrganizer, isSessionExpired } from '../utils/storage'
import { generateRotationSchedule, generateNextKingRound } from '../utils/rotationAlgorithms'
import { calculateLeaderboard } from '../utils/leaderboard'
import ScoreEntrySheet from '../components/ScoreEntrySheet'
import StoryGenerator from '../components/StoryGenerator'

const SPORT_LABELS = {
  padel: 'Padel',
  pickleball: 'Pickleball',
  tennis: 'Tennis',
}

const FORMAT_LABELS = {
  mexicano: 'Mexicano',
  americano: 'Americano',
  team_tournament: 'Team Tournament',
  king_of_court: 'King of the Court',
  round_robin: 'Round Robin',
  doubles_round_robin: 'Doubles Round Robin',
}

const SCORING_LABELS = {
  rally_16: 'Rally to 16',
  rally_21: 'Rally to 21',
  rally_11: 'Rally to 11',
  tennis: 'Traditional Tennis',
  timed: 'Timed Rounds',
}

function firstName(name) {
  return (name || '').split(' ')[0].slice(0, 10)
}

// ─── Skeleton loading state ────────────────────────────────────────────────────

const PULSE = { animation: 'cm-pulse 1.6s ease-in-out infinite', borderRadius: 2 }

function Bone({ w, h, style = {} }) {
  return (
    <div style={{ width: w, height: h, background: 'rgba(26,26,24,0.09)', ...PULSE, ...style }} />
  )
}

function DashboardSkeleton() {
  return (
    <div style={{ minHeight: '100svh', background: '#F5F0E8' }}>
      {/* Header */}
      <div style={{ borderBottom: '1px solid rgba(26,26,24,0.1)', padding: '14px 24px' }}>
        <div style={{ maxWidth: 560, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 12 }}>
          <Bone w={18} h={18} />
          <Bone w={160} h={14} />
          <Bone w={56} h={28} style={{ marginLeft: 'auto' }} />
        </div>
      </div>

      {/* Info strip */}
      <div style={{ background: '#2C4A35', padding: '28px 24px 32px' }}>
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
          <div style={{ display: 'flex', gap: 12, marginBottom: 18 }}>
            {[72, 88, 100].map((w) => (
              <Bone key={w} w={w} h={11} style={{ background: 'rgba(245,240,232,0.15)' }} />
            ))}
          </div>
          <Bone w={80} h={10} style={{ background: 'rgba(245,240,232,0.15)', marginBottom: 10 }} />
          <Bone w={110} h={40} style={{ background: 'rgba(245,240,232,0.2)' }} />
        </div>
      </div>

      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        {/* This round */}
        <div style={{ padding: '44px 24px 0' }}>
          <Bone w={72} h={10} style={{ marginBottom: 24 }} />
          {[0, 1].map((i) => (
            <div
              key={i}
              style={{ paddingTop: 18, paddingBottom: 18, borderBottom: '1px solid #D4CFC4' }}
            >
              <Bone w={48} h={9} style={{ marginBottom: 12 }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
                  <Bone w="75%" h={13} />
                  <Bone w="55%" h={13} />
                </div>
                <Bone w={36} h={13} />
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 7,
                    alignItems: 'flex-end',
                  }}
                >
                  <Bone w="75%" h={13} />
                  <Bone w="55%" h={13} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Standings */}
        <div style={{ padding: '52px 24px 0' }}>
          <Bone w={72} h={10} style={{ marginBottom: 24 }} />
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                paddingTop: 16,
                paddingBottom: 16,
                borderBottom: '1px solid #D4CFC4',
              }}
            >
              <Bone w={14} h={11} />
              <Bone w="55%" h={13} />
              <Bone w={28} h={13} style={{ marginLeft: 'auto' }} />
              <Bone w={28} h={13} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── This-round match card ─────────────────────────────────────────────────────

function MatchCard({ match }) {
  return (
    <div
      style={{ paddingTop: 18, paddingBottom: 18, borderBottom: '1px solid #D4CFC4' }}
      className="last:border-b-0"
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 10,
        }}
      >
        <p className="small-caps" style={{ color: 'rgba(26,26,24,0.35)' }}>
          Court {match.court}
        </p>
        {match.completed && (
          <p className="small-caps" style={{ color: '#2C4A35' }}>Done</p>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.4 }}>{match.teamA[0]}</p>
          {match.teamA[1] && (
            <p style={{ fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.4 }}>{match.teamA[1]}</p>
          )}
        </div>
        <div style={{ textAlign: 'center', minWidth: 56 }}>
          {match.completed ? (
            <p
              className="font-display"
              style={{ fontSize: '1.125rem', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
            >
              {match.scoreA} – {match.scoreB}
            </p>
          ) : (
            <p className="small-caps" style={{ color: 'rgba(26,26,24,0.25)' }}>vs</p>
          )}
        </div>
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

// ─── Bye card (this-round section) ────────────────────────────────────────────

function ByeCard({ name }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 16,
        paddingBottom: 16,
        borderBottom: '1px solid #D4CFC4',
      }}
      className="last:border-b-0"
    >
      <p style={{ fontSize: '0.875rem', fontWeight: 600 }}>{name}</p>
      <p className="small-caps" style={{ color: 'rgba(26,26,24,0.35)' }}>Bye this round</p>
    </div>
  )
}

// ─── Golf scorecard grid ───────────────────────────────────────────────────────

function ScorecardGrid({ rounds, currentRoundIndex }) {
  if (!rounds.length) return null

  const courtCount = Math.max(...rounds.flatMap((r) => r.matches.map((m) => m.court)))
  const courts = Array.from({ length: courtCount }, (_, i) => i + 1)

  const thStyle = {
    paddingTop: 12,
    paddingBottom: 12,
    fontFamily: 'var(--font-sans)',
    fontSize: '0.7rem',
    fontWeight: 500,
    letterSpacing: '0.15em',
    textTransform: 'uppercase',
    color: 'rgba(26,26,24,0.4)',
    borderBottom: '1px solid #D4CFC4',
    whiteSpace: 'nowrap',
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table
        style={{
          width: '100%',
          minWidth: `${80 + courts.length * 156}px`,
          borderCollapse: 'collapse',
        }}
      >
        <thead>
          <tr>
            <th style={{ ...thStyle, width: 72, paddingRight: 16, textAlign: 'left' }}>Round</th>
            {courts.map((c) => (
              <th
                key={c}
                style={{
                  ...thStyle,
                  paddingLeft: 16,
                  paddingRight: 16,
                  textAlign: 'center',
                  borderLeft: '1px dashed #D4CFC4',
                }}
              >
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
              <tr
                key={round.roundNumber}
                style={{ background: isCurrent ? 'rgba(44,74,53,0.04)' : 'transparent' }}
              >
                {/* Round number + optional bye names */}
                <td
                  style={{
                    paddingTop: 16,
                    paddingBottom: 16,
                    paddingRight: 16,
                    borderBottom: '1px solid #D4CFC4',
                    verticalAlign: 'middle',
                  }}
                >
                  <span
                    className="font-display"
                    style={{
                      fontSize: '0.875rem',
                      fontWeight: 700,
                      color: isDone
                        ? 'rgba(26,26,24,0.28)'
                        : isCurrent
                        ? '#2C4A35'
                        : '#1A1A18',
                    }}
                  >
                    {round.roundNumber}
                  </span>
                  {isCurrent && (
                    <span
                      style={{
                        display: 'block',
                        fontFamily: 'var(--font-sans)',
                        fontSize: '0.55rem',
                        fontWeight: 500,
                        letterSpacing: '0.15em',
                        textTransform: 'uppercase',
                        color: '#2C4A35',
                        marginTop: 3,
                      }}
                    >
                      Now
                    </span>
                  )}
                  {round.bye?.length > 0 && (
                    <span
                      style={{
                        display: 'block',
                        fontFamily: 'var(--font-sans)',
                        fontSize: '0.6rem',
                        color: 'rgba(26,26,24,0.32)',
                        marginTop: 4,
                        lineHeight: 1.4,
                      }}
                    >
                      {round.bye.join(', ')} — bye
                    </span>
                  )}
                </td>

                {/* Match cells */}
                {courts.map((c) => {
                  const match = round.matches.find((m) => m.court === c)
                  if (!match) {
                    return (
                      <td
                        key={c}
                        style={{
                          padding: 16,
                          borderBottom: '1px solid #D4CFC4',
                          borderLeft: '1px dashed #D4CFC4',
                          textAlign: 'center',
                          color: '#D4CFC4',
                          fontFamily: 'monospace',
                        }}
                      >
                        —
                      </td>
                    )
                  }
                  return (
                    <td
                      key={c}
                      style={{
                        padding: '14px 16px',
                        borderBottom: '1px solid #D4CFC4',
                        borderLeft: '1px dashed #D4CFC4',
                        textAlign: 'center',
                        verticalAlign: 'middle',
                        minWidth: 148,
                      }}
                    >
                      <div style={{ marginBottom: 8 }}>
                        <p
                          style={{
                            fontSize: '0.65rem',
                            color: 'rgba(26,26,24,0.5)',
                            lineHeight: 1.5,
                            marginBottom: 1,
                          }}
                        >
                          {firstName(match.teamA[0])}
                          {match.teamA[1] ? ` · ${firstName(match.teamA[1])}` : ''}
                        </p>
                        <p
                          style={{
                            fontSize: '0.55rem',
                            color: 'rgba(26,26,24,0.25)',
                            letterSpacing: '0.1em',
                            textTransform: 'uppercase',
                            marginBottom: 1,
                          }}
                        >
                          vs
                        </p>
                        <p
                          style={{
                            fontSize: '0.65rem',
                            color: 'rgba(26,26,24,0.5)',
                            lineHeight: 1.5,
                          }}
                        >
                          {firstName(match.teamB[0])}
                          {match.teamB[1] ? ` · ${firstName(match.teamB[1])}` : ''}
                        </p>
                      </div>
                      <div
                        style={{
                          fontFamily: 'monospace',
                          fontSize: '0.875rem',
                          fontWeight: 600,
                          color: match.completed ? '#1A1A18' : '#D4CFC4',
                          letterSpacing: '0.04em',
                        }}
                      >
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

// ─── Leaderboard row — hotel receipt ──────────────────────────────────────────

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
        borderBottom: '1px solid #D4CFC4',
      }}
      className="last:border-b-0"
    >
      <span
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '0.7rem',
          fontWeight: 500,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: 'rgba(26,26,24,0.28)',
          width: 20,
          flexShrink: 0,
        }}
      >
        {rank}
      </span>
      <span style={{ flex: 1, fontSize: '0.875rem' }}>{entry.name}</span>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, textAlign: 'right' }}>
        <div>
          <span
            className="font-display"
            style={{ fontSize: '1rem', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
          >
            {hasPlayed ? entry.wins : '—'}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.7rem',
              fontWeight: 500,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'rgba(26,26,24,0.35)',
              marginLeft: 3,
            }}
          >
            w
          </span>
        </div>
        <div>
          <span
            className="font-display"
            style={{ fontSize: '1rem', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
          >
            {hasPlayed ? entry.totalPoints : '—'}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.7rem',
              fontWeight: 500,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'rgba(26,26,24,0.35)',
              marginLeft: 3,
            }}
          >
            pts
          </span>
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
    if (!raw) { setNotFound(true); return }

    let s = raw
    if (!s.rotationSchedule) {
      const schedule = generateRotationSchedule(
        s.format,
        s.players,
        s.scoringSystem,
        s.duration,
      )
      s = updateSession(id, { rotationSchedule: schedule })
    }
    setSession(s)
  }, [id])

  const refresh = useCallback(() => {
    const s = loadSession(id)
    if (s) setSession(s)
  }, [id])

  // ─── Not found ───────────────────────────────────────────────────────────────

  if (notFound) {
    return (
      <div
        style={{
          minHeight: '100svh',
          background: '#F5F0E8',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '0 32px',
        }}
      >
        <p
          className="small-caps"
          style={{ color: 'rgba(26,26,24,0.35)', marginBottom: 16 }}
        >
          Session not found
        </p>
        <h1
          className="font-display"
          style={{ fontSize: '2rem', fontWeight: 600, marginBottom: 14, lineHeight: 1.15 }}
        >
          This link doesn't<br />match any session.
        </h1>
        <p
          style={{
            fontSize: '0.875rem',
            color: 'rgba(26,26,24,0.5)',
            lineHeight: 1.65,
            maxWidth: 300,
            marginBottom: 36,
          }}
        >
          Sessions are stored on the device that created them.
          Make sure you're using the original link from that device.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 280 }}>
          <button
            type="button"
            onClick={() => navigate('/create')}
            style={{
              padding: '13px 0',
              background: '#2C4A35',
              color: '#F5F0E8',
              border: 'none',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.8125rem',
              fontWeight: 600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            Start a new session
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            style={{
              padding: '13px 0',
              background: 'none',
              border: '1px solid rgba(26,26,24,0.2)',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
              color: '#1A1A18',
            }}
          >
            Back to home
          </button>
        </div>
      </div>
    )
  }

  // ─── Loading ─────────────────────────────────────────────────────────────────

  if (!session) {
    return <DashboardSkeleton />
  }

  // ─── Session ready ────────────────────────────────────────────────────────────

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
    const snapshot = {
      sessionId: id,
      sport,
      format,
      date: localDate,
      players,
      finalLeaderboard: leaderboard,
      totalRounds: rounds.length,
      completedRounds,
    }
    updateSession(id, { status: 'closed', finalSnapshot: snapshot })
    setEndConfirm(false)
    navigate(`/session/${id}?closed=true`)
  }

  function handleScoreUpdate(updatedSession) {
    const updatedRounds = updatedSession.rotationSchedule?.rounds ?? []
    const updatedCurrentIdx = updatedRounds.findIndex(
      (r) => !r.matches.every((m) => m.completed),
    )

    if (updatedSession.format === 'king_of_court' && updatedCurrentIdx === -1) {
      const nextNum = updatedRounds.length + 1
      const newRound = generateNextKingRound(updatedSession.players, updatedRounds, nextNum)
      const saved = updateSession(id, {
        rotationSchedule: {
          ...updatedSession.rotationSchedule,
          rounds: [...updatedRounds, newRound],
        },
      })
      setSession(saved ?? updatedSession)
    } else {
      setSession(updatedSession)
    }
  }

  return (
    <div
      style={{
        minHeight: '100svh',
        background: '#F5F0E8',
        paddingBottom: sessionClosed ? 60 : 120,
      }}
    >
      {/* Sticky header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          background: 'rgba(245,240,232,0.95)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          borderBottom: '1px solid rgba(26,26,24,0.1)',
        }}
      >
        <div
          style={{
            maxWidth: 560,
            margin: '0 auto',
            padding: '14px 24px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <button
            type="button"
            onClick={() => navigate('/')}
            style={{
              color: 'rgba(26,26,24,0.4)',
              fontSize: '1.125rem',
              flexShrink: 0,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
              lineHeight: 1,
            }}
            aria-label="Home"
          >
            ←
          </button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p
              className="font-display"
              style={{
                fontSize: '0.9375rem',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                margin: 0,
              }}
            >
              {SPORT_LABELS[sport]} · {FORMAT_LABELS[format]}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <button
              type="button"
              onClick={handleShare}
              className="small-caps"
              style={{
                color: '#2C4A35',
                border: '1px solid #2C4A35',
                padding: '6px 14px',
                background: 'none',
                cursor: 'pointer',
              }}
            >
              {copied ? 'Copied!' : 'Share'}
            </button>
            {organizer && !sessionClosed && (
              <button
                type="button"
                onClick={() => setEndConfirm(true)}
                className="small-caps"
                style={{
                  color: '#B85C38',
                  border: '1px solid #B85C38',
                  padding: '6px 14px',
                  background: 'none',
                  cursor: 'pointer',
                }}
              >
                End
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Session expiry warning */}
      {isSessionExpired(session) && (
        <div style={{ background: '#B85C38', color: '#F5F0E8', padding: '10px 24px' }}>
          <p style={{ maxWidth: 560, margin: '0 auto', fontSize: '0.8125rem', lineHeight: 1.5 }}>
            This session is over 30 days old. Results are read-only.
          </p>
        </div>
      )}

      {/* Guest notice — non-organizers on active sessions */}
      {!organizer && !sessionClosed && (
        <div style={{ background: 'rgba(26,26,24,0.05)', borderBottom: '1px solid rgba(26,26,24,0.08)', padding: '8px 24px' }}>
          <p style={{ maxWidth: 560, margin: '0 auto', fontSize: '0.75rem', color: 'rgba(26,26,24,0.45)', letterSpacing: '0.01em' }}>
            Viewing as guest · Only the organizer can end this session
          </p>
        </div>
      )}

      <div style={{ maxWidth: 560, margin: '0 auto' }}>

        {/* Session info strip */}
        <div style={{ background: '#2C4A35', color: '#F5F0E8', padding: '28px 24px 32px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px', marginBottom: 18 }}>
            <span style={{ fontSize: '0.875rem', opacity: 0.7 }}>{players.length} players</span>
            <span style={{ fontSize: '0.875rem', opacity: 0.7 }}>{duration / 60}hr session</span>
            <span style={{ fontSize: '0.875rem', opacity: 0.7 }}>{SCORING_LABELS[scoringSystem]}</span>
          </div>
          {sessionClosed ? (
            <div>
              <p className="font-display" style={{ fontSize: '1.625rem', fontWeight: 600, margin: 0 }}>
                That's a wrap.
              </p>
              <p className="small-caps" style={{ color: '#E8F23A', marginTop: 8, letterSpacing: '0.15em' }}>
                View the final standings below
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <div>
                <p className="small-caps" style={{ color: 'rgba(245,240,232,0.5)', marginBottom: 6 }}>
                  Current round
                </p>
                <p
                  className="font-display"
                  style={{ fontSize: '2.25rem', fontWeight: 600, margin: 0, lineHeight: 1 }}
                >
                  {currentRound}{' '}
                  <span style={{ color: 'rgba(245,240,232,0.4)', fontSize: '1.375rem', fontWeight: 400 }}>
                    of {rounds.length}
                  </span>
                </p>
              </div>
              <p
                className="small-caps"
                style={{
                  color: '#E8F23A',
                  fontSize: '0.65rem',
                  letterSpacing: '0.15em',
                  textAlign: 'right',
                  margin: 0,
                }}
              >
                {rotationSchedule?.estimatedDuration}
              </p>
            </div>
          )}
        </div>

        {/* Current round — matches + byes */}
        {!sessionClosed && rounds.length > 0 && currentRoundIndex !== -1 && (
          <section style={{ padding: '44px 24px 0' }}>
            <p className="small-caps" style={{ color: '#B85C38', margin: '0 0 24px' }}>
              This round
            </p>
            <div>
              {rounds[currentRoundIndex].matches.map((m) => (
                <MatchCard key={m.id} match={m} />
              ))}
              {rounds[currentRoundIndex].bye?.map((name) => (
                <ByeCard key={name} name={name} />
              ))}
            </div>
          </section>
        )}

        {/* All rounds complete */}
        {!sessionClosed && currentRoundIndex === -1 && rounds.length > 0 && (
          <div style={{ padding: '64px 24px', textAlign: 'center' }}>
            <p className="font-display" style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: 10 }}>
              All rounds complete.
            </p>
            <p className="small-caps" style={{ color: 'rgba(26,26,24,0.4)' }}>
              End the session to lock the standings.
            </p>
          </div>
        )}

        {/* Schedule — golf scorecard (always visible) */}
        {rounds.length > 0 && (
          <section style={{ marginTop: 52 }}>
            <p
              className="small-caps"
              style={{ color: 'rgba(26,26,24,0.4)', padding: '0 24px', marginBottom: 20 }}
            >
              Schedule
            </p>
            <div style={{ paddingLeft: 24, overflowX: 'auto' }}>
              <div style={{ paddingRight: 24 }}>
                <ScorecardGrid rounds={rounds} currentRoundIndex={currentRoundIndex} />
              </div>
            </div>
          </section>
        )}

        {/* Standings — hotel receipt rows */}
        <section style={{ padding: '52px 24px 44px' }}>
          <p className="small-caps" style={{ color: '#B85C38', marginBottom: 24 }}>
            {sessionClosed ? 'Final standings' : 'Standings'}
          </p>
          <div>
            {leaderboard.map((entry) => (
              <LeaderboardRow key={entry.id} entry={entry} rank={entry.rank} />
            ))}
          </div>
        </section>

        {/* Share section — closed sessions only */}
        {sessionClosed && (
          <section style={{ padding: '0 24px 56px' }}>
            <p className="small-caps" style={{ color: 'rgba(26,26,24,0.4)', marginBottom: 20 }}>
              Share
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <button
                type="button"
                onClick={handleShare}
                style={{
                  width: '100%',
                  padding: '14px 0',
                  border: '1px solid rgba(26,26,24,0.2)',
                  background: 'none',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  letterSpacing: '0.05em',
                  cursor: 'pointer',
                  color: '#1A1A18',
                }}
              >
                {copied ? 'Link copied' : 'Copy session link'}
              </button>
              <button
                type="button"
                onClick={() => setStoryOpen(true)}
                style={{
                  width: '100%',
                  padding: '14px 0',
                  background: '#2C4A35',
                  color: '#F5F0E8',
                  border: 'none',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  letterSpacing: '0.05em',
                  cursor: 'pointer',
                }}
              >
                Create Instagram Story
              </button>
            </div>
          </section>
        )}

      </div>

      {/* FAB — Enter Scores */}
      {!sessionClosed && currentRoundIndex !== -1 && (
        <div
          style={{
            position: 'fixed',
            bottom: 28,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            padding: '0 24px',
            zIndex: 10,
          }}
        >
          <button
            type="button"
            onClick={() => setScoreEntryOpen(true)}
            style={{
              width: '100%',
              maxWidth: 260,
              padding: '15px 0',
              background: '#2C4A35',
              color: '#F5F0E8',
              fontSize: '0.8125rem',
              fontWeight: 600,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              border: 'none',
              fontFamily: 'var(--font-sans)',
            }}
          >
            Enter Scores
          </button>
        </div>
      )}

      {/* Score entry sheet */}
      {scoreEntryOpen && currentRoundIndex !== -1 && (
        <ScoreEntrySheet
          session={session}
          currentRoundIndex={currentRoundIndex}
          onClose={() => setScoreEntryOpen(false)}
          onUpdate={handleScoreUpdate}
        />
      )}

      {/* Instagram Story generator */}
      {storyOpen && (
        <StoryGenerator
          session={session}
          leaderboard={leaderboard}
          onClose={() => setStoryOpen(false)}
        />
      )}

      {/* End session confirmation */}
      {endConfirm && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(26,26,24,0.6)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            zIndex: 30,
            padding: 24,
          }}
        >
          <div style={{ background: '#F5F0E8', width: '100%', maxWidth: 560, padding: 32 }}>
            <h3 className="font-display" style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: 10 }}>
              End this session?
            </h3>
            <p
              style={{
                fontSize: '0.875rem',
                color: 'rgba(26,26,24,0.6)',
                marginBottom: 32,
                lineHeight: 1.65,
              }}
            >
              The session will be locked. Scores can no longer be entered.
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                type="button"
                onClick={() => setEndConfirm(false)}
                style={{
                  flex: 1,
                  padding: '14px 0',
                  border: '1px solid rgba(26,26,24,0.2)',
                  background: 'none',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleEndSession}
                style={{
                  flex: 1,
                  padding: '14px 0',
                  background: '#B85C38',
                  color: '#F5F0E8',
                  border: 'none',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-sans)',
                }}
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
