import { useRef, useState } from 'react'
import html2canvas from 'html2canvas'

const SPORT_LABELS = { padel: 'Padel', pickleball: 'Pickleball', tennis: 'Tennis' }
const FORMAT_LABELS = {
  mexicano: 'Mexicano',
  americano: 'Americano',
  team_tournament: 'Team Tournament',
  king_of_court: 'King of the Court',
  round_robin: 'Round Robin',
  doubles_round_robin: 'Doubles Round Robin',
}

// ─── Story canvas — 360×640, captured at scale 3 → 1080×1920 ──────────────────
// Uses only inline styles with literal values; html2canvas can't resolve CSS vars.

function StoryCanvas({ canvasRef, leaderboard, sport, format, dateStr, bgPhoto, totalRounds, completedRounds }) {
  return (
    <div
      ref={canvasRef}
      style={{
        width: 360,
        height: 640,
        background: bgPhoto ? `url(${bgPhoto}) center/cover no-repeat` : '#2C4A35',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: '"DM Sans", system-ui, sans-serif',
        flexShrink: 0,
      }}
    >
      {/* Overlay — only active when there's a background photo */}
      {bgPhoto && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(to top, rgba(26,26,24,0.94) 0%, rgba(26,26,24,0.65) 55%, rgba(26,26,24,0.4) 100%)',
          }}
        />
      )}

      {/* Content layer */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          padding: '32px 26px 24px',
        }}
      >
        {/* Top row: wordmark + context */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 18,
          }}
        >
          <div>
            <p
              style={{
                fontFamily: '"DM Sans", system-ui, sans-serif',
                fontSize: 8,
                fontWeight: 500,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: 'rgba(245,240,232,0.45)',
                margin: '0 0 6px',
              }}
            >
              CourtMate
            </p>
            <p
              style={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontSize: 26,
                fontWeight: 700,
                color: '#F5F0E8',
                margin: 0,
                lineHeight: 1.05,
              }}
            >
              Final<br />Standings
            </p>
          </div>
          <div style={{ textAlign: 'right', paddingTop: 2 }}>
            <p
              style={{
                fontFamily: '"DM Sans", system-ui, sans-serif',
                fontSize: 8,
                fontWeight: 600,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: 'rgba(245,240,232,0.5)',
                margin: '0 0 3px',
              }}
            >
              {SPORT_LABELS[sport]}
            </p>
            <p
              style={{
                fontFamily: '"DM Sans", system-ui, sans-serif',
                fontSize: 8,
                fontWeight: 400,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'rgba(245,240,232,0.35)',
                margin: '0 0 3px',
              }}
            >
              {FORMAT_LABELS[format]}
            </p>
            <p
              style={{
                fontFamily: '"DM Sans", system-ui, sans-serif',
                fontSize: 8,
                fontWeight: 400,
                color: 'rgba(245,240,232,0.3)',
                margin: 0,
                letterSpacing: '0.04em',
              }}
            >
              {dateStr}
            </p>
          </div>
        </div>

        {/* Lime accent line */}
        <div style={{ width: 28, height: 2, background: '#E8F23A', marginBottom: 18 }} />

        {/* Round summary */}
        <p
          style={{
            fontFamily: '"DM Sans", system-ui, sans-serif',
            fontSize: 8,
            fontWeight: 500,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: 'rgba(245,240,232,0.4)',
            margin: '0 0 14px',
          }}
        >
          {completedRounds} round{completedRounds !== 1 ? 's' : ''} played
        </p>

        {/* Leaderboard rows */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {leaderboard.map((entry, i) => {
            const isFirst = i === 0
            const isTop3 = i < 3
            return (
              <div
                key={entry.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  paddingTop: 7,
                  paddingBottom: 7,
                  borderBottom: '1px solid rgba(245,240,232,0.09)',
                }}
              >
                <span
                  style={{
                    width: 16,
                    flexShrink: 0,
                    fontFamily: '"DM Sans", system-ui, sans-serif',
                    fontSize: isFirst ? 12 : 10,
                    fontWeight: 600,
                    color: isFirst ? '#E8F23A' : 'rgba(245,240,232,0.35)',
                  }}
                >
                  {entry.rank}
                </span>
                <span
                  style={{
                    flex: 1,
                    fontFamily: '"DM Sans", system-ui, sans-serif',
                    fontSize: isFirst ? 14 : isTop3 ? 13 : 12,
                    fontWeight: isTop3 ? 600 : 400,
                    color: isFirst
                      ? '#F5F0E8'
                      : isTop3
                      ? 'rgba(245,240,232,0.82)'
                      : 'rgba(245,240,232,0.55)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {entry.name}
                </span>
                <span
                  style={{
                    flexShrink: 0,
                    fontFamily: '"Playfair Display", Georgia, serif',
                    fontSize: isFirst ? 14 : 12,
                    fontWeight: 700,
                    color: isFirst ? '#E8F23A' : 'rgba(245,240,232,0.55)',
                  }}
                >
                  {entry.totalPoints}
                </span>
                <span
                  style={{
                    flexShrink: 0,
                    fontFamily: '"DM Sans", system-ui, sans-serif',
                    fontSize: 7,
                    fontWeight: 500,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: isFirst ? 'rgba(232,242,58,0.6)' : 'rgba(245,240,232,0.25)',
                    width: 16,
                  }}
                >
                  pts
                </span>
              </div>
            )
          })}
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: 14,
            marginTop: 4,
            borderTop: '1px solid rgba(245,240,232,0.1)',
          }}
        >
          <p
            style={{
              fontFamily: '"DM Sans", system-ui, sans-serif',
              fontSize: 7,
              fontWeight: 500,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: 'rgba(245,240,232,0.35)',
              margin: 0,
            }}
          >
            courtmate.app
          </p>
          {/* Logo mark */}
          <div
            style={{
              width: 20,
              height: 20,
              borderRadius: '50%',
              background: '#E8F23A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span
              style={{
                fontFamily: '"DM Sans", system-ui, sans-serif',
                fontSize: 7,
                fontWeight: 800,
                color: '#2C4A35',
                letterSpacing: '0.03em',
              }}
            >
              CM
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Main sheet ────────────────────────────────────────────────────────────────

export default function StoryGenerator({ session, leaderboard, onClose }) {
  const canvasRef = useRef(null)
  const fileRef = useRef(null)
  const [bgPhoto, setBgPhoto] = useState(null)
  const [saving, setSaving] = useState(false)

  const { sport, format, finalSnapshot } = session
  const completedRounds = finalSnapshot?.completedRounds ?? 0
  const totalRounds = finalSnapshot?.totalRounds ?? 0

  const dateStr = finalSnapshot?.date
    ? new Date(finalSnapshot.date + 'T12:00:00').toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })

  function handlePhotoChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setBgPhoto(ev.target.result)
    reader.readAsDataURL(file)
  }

  async function handleSave() {
    if (!canvasRef.current) return
    setSaving(true)

    try {
      await document.fonts.ready

      const canvas = await html2canvas(canvasRef.current, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        width: 360,
        height: 640,
        logging: false,
      })

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
      const url = URL.createObjectURL(blob)

      // Try Web Share API with file support (mobile)
      if (navigator.share && navigator.canShare) {
        const file = new File([blob], 'courtmate-results.png', { type: 'image/png' })
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({ files: [file], title: 'CourtMate Results' })
            URL.revokeObjectURL(url)
            setSaving(false)
            return
          } catch {
            // User cancelled share — fall through to download
          }
        }
      }

      // Fallback: trigger download
      const a = document.createElement('a')
      a.href = url
      a.download = 'courtmate-results.png'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Story generation failed:', err)
    }

    setSaving(false)
  }

  const canShare = typeof navigator !== 'undefined' && 'share' in navigator

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        background: 'rgba(26,26,24,0.7)',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        style={{
          background: '#F5F0E8',
          width: '100%',
          maxWidth: 560,
          margin: '0 auto',
          maxHeight: '92svh',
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
            <p
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.7rem',
                fontWeight: 500,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: '#B85C38',
                margin: '0 0 4px',
              }}
            >
              Share results
            </p>
            <p
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.375rem',
                fontWeight: 600,
                margin: 0,
              }}
            >
              Instagram Story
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

        {/* Scrollable body */}
        <div style={{ overflowY: 'auto', flex: 1 }}>

          {/* Background photo toggle */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '18px 24px',
              borderBottom: '1px solid #D4CFC4',
            }}
          >
            <div>
              <p style={{ fontSize: '0.875rem', fontWeight: 600, margin: '0 0 3px' }}>
                Background photo
              </p>
              <p
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.7rem',
                  fontWeight: 500,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'rgba(26,26,24,0.4)',
                  margin: 0,
                }}
              >
                Optional group photo
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {bgPhoto && (
                <button
                  type="button"
                  onClick={() => setBgPhoto(null)}
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.7rem',
                    fontWeight: 500,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: '#B85C38',
                    border: '1px solid #B85C38',
                    padding: '6px 12px',
                    background: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Remove
                </button>
              )}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.7rem',
                  fontWeight: 500,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: '#2C4A35',
                  border: '1px solid #2C4A35',
                  padding: '6px 12px',
                  background: 'none',
                  cursor: 'pointer',
                }}
              >
                {bgPhoto ? 'Change' : 'Add photo'}
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              style={{ display: 'none' }}
            />
          </div>

          {/* Story preview — scaled to 75% for display (270×480), captured at full 360×640 */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              padding: '28px 24px 0',
            }}
          >
            <div
              style={{
                transformOrigin: 'top center',
                transform: 'scale(0.75)',
                marginBottom: -160, // 640 * (1 - 0.75) = 160
              }}
            >
              <StoryCanvas
                canvasRef={canvasRef}
                leaderboard={leaderboard}
                sport={sport}
                format={format}
                dateStr={dateStr}
                bgPhoto={bgPhoto}
                totalRounds={totalRounds}
                completedRounds={completedRounds}
              />
            </div>
          </div>

          {/* Actions */}
          <div style={{ padding: '24px 24px 36px' }}>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              style={{
                width: '100%',
                padding: '15px 0',
                background: saving ? 'rgba(44,74,53,0.4)' : '#2C4A35',
                color: '#F5F0E8',
                border: 'none',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                cursor: saving ? 'not-allowed' : 'pointer',
              }}
            >
              {saving ? 'Generating…' : canShare ? 'Share image' : 'Save image'}
            </button>
            <p
              style={{
                textAlign: 'center',
                fontSize: '0.75rem',
                color: 'rgba(26,26,24,0.4)',
                marginTop: 12,
              }}
            >
              Saves as 1080 × 1920 px PNG
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
