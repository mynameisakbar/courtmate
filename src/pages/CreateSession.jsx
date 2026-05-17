import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { nanoid } from 'nanoid'
import { generateSessionId } from '../utils/idGenerator'
import { saveSession, markAsOrganizer } from '../utils/storage'

// ─── Data ────────────────────────────────────────────────────────────────────

const SPORTS = [
  { id: 'padel', label: 'Padel' },
  { id: 'pickleball', label: 'Pickleball' },
  { id: 'tennis', label: 'Tennis' },
]

const FORMATS = {
  padel: [
    {
      id: 'mexicano',
      label: 'Mexicano',
      desc: 'Everyone plays with different partners each round. Best for mixing and meeting players!',
    },
    {
      id: 'americano',
      label: 'Americano',
      desc: 'Stick with one partner, face different opponents. Good for competitive duos.',
    },
    {
      id: 'team_tournament',
      label: 'Team Tournament',
      desc: 'Fixed teams compete bracket-style. Classic tournament format.',
    },
  ],
  pickleball: [
    {
      id: 'king_of_court',
      label: 'King of the Court',
      desc: 'Winners move up courts, losers move down. Non-stop action!',
    },
    {
      id: 'round_robin',
      label: 'Round Robin',
      desc: 'Everyone plays everyone. Fair and complete competition.',
    },
  ],
  tennis: [
    {
      id: 'doubles_round_robin',
      label: 'Doubles Round Robin',
      desc: 'Rotate partners and opponents. Social and competitive.',
    },
  ],
}

const SCORING = [
  { id: 'rally_16', label: 'Rally to 16', sub: 'Win by 2' },
  { id: 'rally_21', label: 'Rally to 21', sub: 'Win by 2' },
  { id: 'rally_11', label: 'Rally to 11', sub: '' },
  { id: 'tennis', label: 'Traditional Tennis', sub: 'Games & sets' },
  { id: 'timed', label: 'Timed Rounds', sub: '10 / 15 / 20 min' },
]

const DURATIONS = ['1 hr', '1.5 hr', '2 hr', '2.5 hr', '3 hr']

const DURATION_MINUTES = { '1 hr': 60, '1.5 hr': 90, '2 hr': 120, '2.5 hr': 150, '3 hr': 180 }

// ─── Sub-components ───────────────────────────────────────────────────────────

function StepIndicator({ current, total }) {
  return (
    <div className="flex items-center gap-2 mb-8">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-0.5 flex-1 transition-colors duration-300 ${
            i < current ? 'bg-[#2C4A35]' : 'bg-[#1A1A18]/15'
          }`}
        />
      ))}
    </div>
  )
}

function SelectCard({ selected, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left p-5 border transition-colors duration-150 ${
        selected
          ? 'border-[#2C4A35] bg-[#2C4A35]/5'
          : 'border-[#1A1A18]/15 bg-[#EDE8DC] hover:border-[#2C4A35]/40'
      }`}
    >
      {children}
    </button>
  )
}

function NavButtons({ onBack, onNext, nextLabel = 'Continue', nextDisabled }) {
  return (
    <div className="flex gap-3 mt-8">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="flex-1 py-4 border border-[#1A1A18]/20 text-sm font-sans font-medium text-[#1A1A18]/60 hover:border-[#1A1A18]/40 transition-colors"
        >
          Back
        </button>
      )}
      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled}
        className={`flex-1 py-4 text-sm font-sans font-semibold uppercase tracking-wide transition-opacity ${
          nextDisabled
            ? 'bg-[#1A1A18]/10 text-[#1A1A18]/30 cursor-not-allowed'
            : 'bg-[#2C4A35] text-[#F5F0E8] hover:opacity-90'
        }`}
      >
        {nextLabel}
      </button>
    </div>
  )
}

// ─── Step 1: Sport ────────────────────────────────────────────────────────────

function StepSport({ value, onChange }) {
  return (
    <div>
      <p className="small-caps text-[#B85C38] mb-2">Step 1 of 4</p>
      <h2 className="font-display text-3xl font-semibold mb-1">What are you playing?</h2>
      <p className="text-sm text-[#1A1A18]/50 mb-8">Choose your sport to see the right formats.</p>
      <div className="flex flex-col gap-3">
        {SPORTS.map((s) => (
          <SelectCard key={s.id} selected={value === s.id} onClick={() => onChange(s.id)}>
            <span className="font-display text-xl font-semibold">{s.label}</span>
          </SelectCard>
        ))}
      </div>
    </div>
  )
}

// ─── Step 2: Format ───────────────────────────────────────────────────────────

function StepFormat({ sport, value, onChange }) {
  const formats = FORMATS[sport] || []
  const sportLabel = SPORTS.find((s) => s.id === sport)?.label

  return (
    <div>
      <p className="small-caps text-[#B85C38] mb-2">Step 2 of 4</p>
      <h2 className="font-display text-3xl font-semibold mb-1">Pick a format</h2>
      <p className="text-sm text-[#1A1A18]/50 mb-8">{sportLabel} formats available for your session.</p>
      <div className="flex flex-col gap-3">
        {formats.map((f) => (
          <SelectCard key={f.id} selected={value === f.id} onClick={() => onChange(f.id)}>
            <p className="font-display text-lg font-semibold mb-1">{f.label}</p>
            <p className="text-sm text-[#1A1A18]/55 leading-relaxed">{f.desc}</p>
          </SelectCard>
        ))}
      </div>
    </div>
  )
}

// ─── Step 3: Details ──────────────────────────────────────────────────────────

function StepDetails({ players, onAddPlayer, onRemovePlayer, scoring, onScoring, duration, onDuration }) {
  const inputRef = useRef(null)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [pendingDup, setPendingDup] = useState(null) // { original, suggested }

  function commitAdd(name) {
    onAddPlayer(name)
    setDraft('')
    setError('')
    setPendingDup(null)
    inputRef.current?.focus()
  }

  function handleAdd() {
    const name = draft.trim()
    if (!name) return
    if (players.length >= 12) {
      setError('Maximum 12 players.')
      return
    }
    const normalized = name.toLowerCase()
    const dupCount = players.filter((p) => p.name.toLowerCase() === normalized).length
    if (dupCount > 0) {
      setPendingDup({ original: name, suggested: `${name} ${dupCount + 1}` })
      return
    }
    commitAdd(name)
  }

  function handleKey(e) {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (pendingDup) {
        commitAdd(pendingDup.suggested)
      } else {
        handleAdd()
      }
    }
    if (e.key === 'Escape' && pendingDup) {
      setPendingDup(null)
    }
  }

  return (
    <div>
      <p className="small-caps text-[#B85C38] mb-2">Step 3 of 4</p>
      <h2 className="font-display text-3xl font-semibold mb-1">Session details</h2>
      <p className="text-sm text-[#1A1A18]/50 mb-8">Add players and choose how you'll play.</p>

      {/* Players */}
      <div className="mb-8">
        <p className="small-caps text-[#1A1A18]/60 mb-3">
          Players <span className="text-[#2C4A35]">{players.length}</span>/12 · min 4
        </p>

        {players.length === 0 && (
          <p className="text-sm text-[#1A1A18]/40 italic mb-4">Add your players to get started.</p>
        )}

        {players.length > 0 && (
          <ul className="flex flex-col gap-2 mb-4">
            {players.map((p) => (
              <li key={p.id} className="flex items-center justify-between bg-[#EDE8DC] px-4 py-3">
                <span className="text-sm font-medium">{p.name}</span>
                <button
                  type="button"
                  onClick={() => onRemovePlayer(p.id)}
                  aria-label={`Remove ${p.name}`}
                  className="text-[#1A1A18]/30 hover:text-[#B85C38] text-lg leading-none transition-colors ml-3"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={draft}
            onChange={(e) => { setDraft(e.target.value); setPendingDup(null) }}
            onKeyDown={handleKey}
            placeholder="Player name"
            maxLength={32}
            className="flex-1 bg-[#EDE8DC] border border-[#1A1A18]/15 px-4 py-3 text-sm font-sans placeholder-[#1A1A18]/30 focus:outline-none focus:border-[#2C4A35] transition-colors"
          />
          <button
            type="button"
            onClick={handleAdd}
            disabled={!draft.trim() || players.length >= 12}
            className="px-5 py-3 bg-[#2C4A35] text-[#F5F0E8] text-sm font-semibold disabled:opacity-30 transition-opacity"
          >
            Add
          </button>
        </div>

        {/* Duplicate name prompt */}
        {pendingDup && (
          <div className="mt-2 bg-[#EDE8DC] px-4 py-3 flex items-center justify-between gap-3">
            <p className="text-sm text-[#1A1A18]/70">
              Add as <span className="font-semibold">"{pendingDup.suggested}"</span>?
            </p>
            <div className="flex gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => commitAdd(pendingDup.suggested)}
                className="small-caps text-[#2C4A35] border border-[#2C4A35] px-3 py-1.5 text-xs hover:bg-[#2C4A35] hover:text-[#F5F0E8] transition-colors"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => { setPendingDup(null); inputRef.current?.focus() }}
                className="small-caps text-[#1A1A18]/50 border border-[#1A1A18]/20 px-3 py-1.5 text-xs hover:border-[#1A1A18]/40 transition-colors"
              >
                No
              </button>
            </div>
          </div>
        )}

        {error && <p className="text-xs text-[#B85C38] mt-2">{error}</p>}
      </div>

      {/* Duration */}
      <div className="mb-8">
        <p className="small-caps text-[#1A1A18]/60 mb-3">Session duration</p>
        <div className="flex gap-2 flex-wrap">
          {DURATIONS.map((d) => (
            <button
              type="button"
              key={d}
              onClick={() => onDuration(d)}
              className={`px-4 py-2 text-sm font-medium border transition-colors ${
                duration === d
                  ? 'border-[#2C4A35] bg-[#2C4A35] text-[#F5F0E8]'
                  : 'border-[#1A1A18]/15 text-[#1A1A18]/70 hover:border-[#2C4A35]/40'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Scoring */}
      <div>
        <p className="small-caps text-[#1A1A18]/60 mb-3">Scoring system</p>
        <div className="flex flex-col gap-2">
          {SCORING.map((s) => (
            <SelectCard key={s.id} selected={scoring === s.id} onClick={() => onScoring(s.id)}>
              <div className="flex items-center justify-between">
                <span className="font-sans text-sm font-semibold">{s.label}</span>
                {s.sub && <span className="text-xs text-[#1A1A18]/40">{s.sub}</span>}
              </div>
            </SelectCard>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Step 4: Review ───────────────────────────────────────────────────────────

function StepReview({ sport, format, players, scoring, duration }) {
  const sportLabel = SPORTS.find((s) => s.id === sport)?.label
  const formatLabel = FORMATS[sport]?.find((f) => f.id === format)?.label
  const scoringLabel = SCORING.find((s) => s.id === scoring)?.label

  const rows = [
    { label: 'Sport', value: sportLabel },
    { label: 'Format', value: formatLabel },
    { label: 'Players', value: `${players.length} players` },
    { label: 'Duration', value: duration },
    { label: 'Scoring', value: scoringLabel },
  ]

  return (
    <div>
      <p className="small-caps text-[#B85C38] mb-2">Step 4 of 4</p>
      <h2 className="font-display text-3xl font-semibold mb-1">Ready to play?</h2>
      <p className="text-sm text-[#1A1A18]/50 mb-8">Review your session before creating.</p>

      <div className="bg-[#EDE8DC] divide-y divide-[#1A1A18]/10 mb-6">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between items-center px-5 py-4">
            <span className="small-caps text-[#1A1A18]/50">{r.label}</span>
            <span className="font-display text-base font-semibold">{r.value}</span>
          </div>
        ))}
      </div>

      <div className="bg-[#EDE8DC] px-5 py-4">
        <p className="small-caps text-[#1A1A18]/50 mb-3">Players</p>
        <div className="flex flex-wrap gap-2">
          {players.map((p) => (
            <span key={p.id} className="text-sm font-medium bg-[#F5F0E8] px-3 py-1.5">
              {p.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function CreateSession() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)

  const [sport, setSport] = useState(null)
  const [format, setFormat] = useState(null)
  const [players, setPlayers] = useState([])
  const [scoring, setScoring] = useState('rally_16')
  const [duration, setDuration] = useState('2 hr')

  function addPlayer(name) {
    setPlayers((ps) => [...ps, { id: nanoid(), name }])
  }

  function removePlayer(id) {
    setPlayers((ps) => ps.filter((p) => p.id !== id))
  }

  function handleSportChange(s) {
    setSport(s)
    setFormat(null)
  }

  function handleCreate() {
    const id = generateSessionId()
    const session = {
      id,
      createdAt: Date.now(),
      sport,
      format,
      players,
      duration: DURATION_MINUTES[duration],
      scoringSystem: scoring,
      status: 'active',
      rotationSchedule: null,
      scores: [],
      leaderboard: [],
    }
    saveSession(session)
    markAsOrganizer(id)
    navigate(`/session/${id}`)
  }

  const canProceed = {
    1: !!sport,
    2: !!format,
    3: players.length >= 4 && !!scoring && !!duration,
    4: true,
  }

  function next() {
    if (step < 4) setStep((s) => s + 1)
    else handleCreate()
  }

  function back() {
    setStep((s) => s - 1)
  }

  return (
    <div className="min-h-svh bg-[#F5F0E8]">
      {/* Top bar */}
      <div className="sticky top-0 bg-[#F5F0E8]/95 backdrop-blur-sm z-10 px-6 py-4 flex items-center justify-between border-b border-[#1A1A18]/8">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="font-display text-lg font-semibold tracking-tight"
        >
          CourtMate
        </button>
        <p className="small-caps text-[#1A1A18]/40">New session</p>
      </div>

      <div className="max-w-lg mx-auto px-6 py-8">
        <StepIndicator current={step} total={4} />

        {step === 1 && (
          <StepSport value={sport} onChange={handleSportChange} />
        )}
        {step === 2 && (
          <StepFormat sport={sport} value={format} onChange={setFormat} />
        )}
        {step === 3 && (
          <StepDetails
            players={players}
            onAddPlayer={addPlayer}
            onRemovePlayer={removePlayer}
            scoring={scoring}
            onScoring={setScoring}
            duration={duration}
            onDuration={setDuration}
          />
        )}
        {step === 4 && (
          <StepReview
            sport={sport}
            format={format}
            players={players}
            scoring={scoring}
            duration={duration}
          />
        )}

        <NavButtons
          onBack={step > 1 ? back : null}
          onNext={next}
          nextLabel={step === 4 ? 'Create session' : 'Continue'}
          nextDisabled={!canProceed[step]}
        />
      </div>
    </div>
  )
}
