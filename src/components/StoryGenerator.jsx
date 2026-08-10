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

function StoryCanvas({ canvasRef, leaderboard, sport, format, dateStr, bgPhoto, completedRounds }) {
  return (
    <div
      ref={canvasRef}
      style={{
        width: 360,
        height: 640,
        background: bgPhoto ? `url(${bgPhoto}) center/cover no-repeat` : '#01472e',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: 'system-ui, sans-serif',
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
              'linear-gradient(to top, rgba(1,71,46,0.96) 0%, rgba(1,71,46,0.72) 55%, rgba(1,71,46,0.45) 100%)',
          }}
        />
      )}

      {/* Subtle texture overlay for visual depth */}
      {!bgPhoto && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse at 80% 20%, rgba(204,213,174,0.08) 0%, transparent 60%)',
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
                fontFamily: 'system-ui, sans-serif',
                fontSize: 8,
                fontWeight: 700,
                letterSpacing: '0.28em',
                textTransform: 'uppercase',
                color: 'rgba(204,213,174,0.5)',
                margin: '0 0 6px',
              }}
            >
              CourtMate
            </p>
            <p
              style={{
                fontFamily: 'system-ui, sans-serif',
                fontSize: 28,
                fontWeight: 700,
                color: '#ccd5ae',
                margin: 0,
                lineHeight: 0.9,
                letterSpacing: '-0.03em',
                textTransform: 'uppercase',
              }}
            >
              Final<br />Standings
            </p>
          </div>
          <div style={{ textAlign: 'right', paddingTop: 2 }}>
            <p
              style={{
                fontFamily: 'system-ui, sans-serif',
                fontSize: 8,
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'rgba(204,213,174,0.6)',
                margin: '0 0 3px',
              }}
            >
              {SPORT_LABELS[sport]}
            </p>
            <p
              style={{
                fontFamily: 'system-ui, sans-serif',
                fontSize: 8,
                fontWeight: 400,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'rgba(204,213,174,0.4)',
                margin: '0 0 3px',
              }}
            >
              {FORMAT_LABELS[format]}
            </p>
            <p
              style={{
                fontFamily: 'system-ui, sans-serif',
                fontSize: 8,
                fontWeight: 400,
                color: 'rgba(204,213,174,0.3)',
                margin: 0,
                letterSpacing: '0.04em',
              }}
            >
              {dateStr}
            </p>
          </div>
        </div>

        {/* Accent line */}
        <div style={{ width: 28, height: 2, background: 'rgba(204,213,174,0.4)', marginBottom: 18, borderRadius: 2 }} />

        {/* Round summary */}
        <p
          style={{
            fontFamily: 'system-ui, sans-serif',
            fontSize: 8,
            fontWeight: 600,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: 'rgba(204,213,174,0.45)',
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
                  borderBottom: '1px solid rgba(204,213,174,0.12)',
                }}
              >
                <span
                  style={{
                    width: 16,
                    flexShrink: 0,
                    fontFamily: 'system-ui, sans-serif',
                    fontSize: isFirst ? 12 : 10,
                    fontWeight: 700,
                    color: isFirst ? 'rgba(204,213,174,0.95)' : 'rgba(204,213,174,0.35)',
                  }}
                >
                  {entry.rank}
                </span>
                <span
                  style={{
                    flex: 1,
                    fontFamily: 'system-ui, sans-serif',
                    fontSize: isFirst ? 14 : isTop3 ? 13 : 12,
                    fontWeight: isTop3 ? 600 : 400,
                    color: isFirst
                      ? '#ccd5ae'
                      : isTop3
                      ? 'rgba(204,213,174,0.8)'
                      : 'rgba(204,213,174,0.5)',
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
                    fontFamily: 'system-ui, sans-serif',
                    fontSize: isFirst ? 15 : 12,
                    fontWeight: 700,
                    color: isFirst ? '#ccd5ae' : 'rgba(204,213,174,0.55)',
                  }}
                >
                  {entry.totalPoints}
                </span>
                <span
                  style={{
                    flexShrink: 0,
                    fontFamily: 'system-ui, sans-serif',
                    fontSize: 7,
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'rgba(204,213,174,0.25)',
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
            borderTop: '1px solid rgba(204,213,174,0.15)',
          }}
        >
          <p
            style={{
              fontFamily: 'system-ui, sans-serif',
              fontSize: 7,
              fontWeight: 600,
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              color: 'rgba(204,213,174,0.35)',
              margin: 0,
            }}
          >
            courtmate.app
          </p>
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: '50%',
              border: '1.5px solid rgba(204,213,174,0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span
              style={{
                fontFamily: 'system-ui, sans-serif',
                fontSize: 7,
                fontWeight: 800,
                color: 'rgba(204,213,174,0.75)',
                letterSpacing: '0.04em',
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
        background: 'rgba(1,71,46,0.6)',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        style={{
          background: '#fefae0',
          width: '100%',
          maxWidth: 560,
          margin: '0 auto',
          maxHeight: '92svh',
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
            <p className="small-caps" style={{ color: 'rgba(1,71,46,0.45)', marginBottom: 4 }}>
              Share results
            </p>
            <p
              className="font-display"
              style={{ fontSize: '1.5rem', margin: 0, color: '#01472e' }}
            >
              Instagram Story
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

        {/* Scrollable body */}
        <div style={{ overflowY: 'auto', flex: 1 }}>

          {/* Background photo toggle */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '18px 24px',
              borderBottom: '1px solid rgba(1,71,46,0.1)',
            }}
          >
            <div>
              <p style={{ fontSize: '0.875rem', fontWeight: 600, margin: '0 0 3px', color: '#01472e' }}>
                Background photo
              </p>
              <p className="small-caps" style={{ color: 'rgba(1,71,46,0.4)', margin: 0 }}>
                Optional group photo
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {bgPhoto && (
                <button
                  type="button"
                  onClick={() => setBgPhoto(null)}
                  style={{
                    fontFamily: '"Inter", system-ui, sans-serif',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                    color: '#b91c1c',
                    border: '1.5px solid #b91c1c',
                    padding: '7px 14px',
                    background: 'none',
                    cursor: 'pointer',
                    borderRadius: '100px',
                  }}
                >
                  Remove
                </button>
              )}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                style={{
                  fontFamily: '"Inter", system-ui, sans-serif',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: '#01472e',
                  border: '1.5px solid rgba(1,71,46,0.3)',
                  padding: '7px 14px',
                  background: 'none',
                  cursor: 'pointer',
                  borderRadius: '100px',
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
                marginBottom: -160,
                borderRadius: '1.25rem',
                overflow: 'hidden',
                boxShadow: '0 16px 48px rgba(1,71,46,0.25)',
              }}
            >
              <StoryCanvas
                canvasRef={canvasRef}
                leaderboard={leaderboard}
                sport={sport}
                format={format}
                dateStr={dateStr}
                bgPhoto={bgPhoto}
                completedRounds={completedRounds}
              />
            </div>
          </div>

          {/* Actions */}
          <div style={{ padding: '24px 24px 40px' }}>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              style={{
                width: '100%',
                padding: '15px 0',
                background: saving ? 'rgba(1,71,46,0.35)' : '#01472e',
                color: '#ccd5ae',
                border: 'none',
                borderRadius: '100px',
                fontFamily: '"Inter", system-ui, sans-serif',
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '0.25em',
                textTransform: 'uppercase',
                cursor: saving ? 'not-allowed' : 'pointer',
                boxShadow: saving ? 'none' : '0 8px 28px rgba(1,71,46,0.25)',
                transition: 'background 0.2s, box-shadow 0.2s',
              }}
            >
              {saving ? 'Generating…' : canShare ? 'Share image' : 'Save image'}
            </button>
            <p
              style={{
                textAlign: 'center',
                fontSize: '0.75rem',
                color: 'rgba(1,71,46,0.4)',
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
