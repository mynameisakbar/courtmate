import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { nanoid } from 'nanoid'
import { generateSessionId } from '../utils/idGenerator'
import { markAsOrganizer, saveSession } from '../utils/storage'
import './CreateSession.css'

const SPORTS = [{ id: 'padel', label: 'Padel' }, { id: 'pickleball', label: 'Pickleball' }, { id: 'tennis', label: 'Tennis' }]
const FORMATS = {
  padel: [{ id: 'mexicano', label: 'Mexicano' }, { id: 'americano', label: 'Americano' }, { id: 'team_tournament', label: 'Team Tournament' }],
  pickleball: [{ id: 'king_of_court', label: 'King of the Court' }, { id: 'round_robin', label: 'Round Robin' }],
  tennis: [{ id: 'doubles_round_robin', label: 'Doubles Round Robin' }],
}
const SCORING = [
  { id: 'rally_16', label: 'Rally to 16', sub: 'Win by 2' },
  { id: 'rally_21', label: 'Rally to 21' },
  { id: 'rally_11', label: 'Rally to 11' },
  { id: 'tennis', label: 'Traditional Tennis' },
  { id: 'timed', label: 'Timed Rounds' },
]
const DURATIONS = ['1 hr', '1.5 hr', '2 hr', '2.5 hr', '3 hr']
const DURATION_MINUTES = { '1 hr': 60, '1.5 hr': 90, '2 hr': 120, '2.5 hr': 150, '3 hr': 180 }

function Progress({ step }) {
  return <div className="create-progress"><div className="create-progress-bars">{[1, 2, 3, 4].map((item) => <span key={item} className={item <= step ? 'is-active' : ''} />)}</div><p>Step {step} of 4</p></div>
}

function Heading({ eyebrow, title, children }) {
  return <div className="create-title"><h1>{title}</h1>{children || <p>{eyebrow}</p>}</div>
}

function SelectCard({ selected, onClick, children, className = '' }) {
  return <button type="button" className={`create-card ${selected ? 'is-selected' : ''} ${className}`} onClick={onClick}>{children}</button>
}

function Actions({ onBack, onNext, label, disabled }) {
  return <div className={`create-actions ${onBack ? 'has-back' : ''}`}>
    {onBack && <button type="button" className="create-action create-back" onClick={onBack}>BACK</button>}
    <button type="button" className="create-action create-next" onClick={onNext} disabled={disabled}>{label}</button>
  </div>
}

function StepSport({ value, onChange }) {
  return <>
    <Heading title={<>WHAT ARE YOU<br />PLAYING?</>}><p>Choose your sport to see the right formats.</p></Heading>
    <div className="create-card-list sport-list">{SPORTS.map((sport) => <SelectCard key={sport.id} selected={value === sport.id} onClick={() => onChange(sport.id)}>{sport.label.toUpperCase()}</SelectCard>)}</div>
  </>
}

function StepFormat({ sport, value, onChange }) {
  const sportLabel = SPORTS.find((item) => item.id === sport)?.label
  return <>
    <Heading title="PICK A FORMAT"><p>{sportLabel} formats available for your session.</p></Heading>
    <div className="create-card-list format-list">{(FORMATS[sport] || []).map((format) => <SelectCard key={format.id} selected={value === format.id} onClick={() => onChange(format.id)}>{format.label.toUpperCase()}</SelectCard>)}</div>
  </>
}

function StepDetails({ players, onAddPlayer, onRemovePlayer, scoring, onScoring, duration, onDuration }) {
  const inputRef = useRef(null)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [pendingDup, setPendingDup] = useState(null)

  function commitAdd(name) { onAddPlayer(name); setDraft(''); setError(''); setPendingDup(null); inputRef.current?.focus() }
  function handleAdd() {
    const name = draft.trim()
    if (!name) return
    if (players.length >= 12) { setError('Maximum 12 players.'); return }
    const duplicateCount = players.filter((player) => player.name.toLowerCase() === name.toLowerCase()).length
    if (duplicateCount) { setPendingDup({ suggested: `${name} ${duplicateCount + 1}` }); return }
    commitAdd(name)
  }
  function handleKey(event) {
    if (event.key === 'Enter') { event.preventDefault(); pendingDup ? commitAdd(pendingDup.suggested) : handleAdd() }
    if (event.key === 'Escape') setPendingDup(null)
  }

  return <>
    <Heading title={<>SESSION<br />DETAILS</>}><p>Add players and choose how you'll play.</p></Heading>
    <div className="details-group players-group">
      <p className="field-label">Players {players.length}/12 · min 4</p>
      {players.map((player) => <div className="player-chip" key={player.id}><span>{player.name}</span><button type="button" onClick={() => onRemovePlayer(player.id)} aria-label={`Remove ${player.name}`}>×</button></div>)}
      <div className="add-player"><input ref={inputRef} value={draft} onChange={(event) => { setDraft(event.target.value); setPendingDup(null) }} onKeyDown={handleKey} placeholder="Player name" maxLength={32} /><button type="button" onClick={handleAdd} disabled={!draft.trim() || players.length >= 12}>ADD</button></div>
      {pendingDup && <p className="duplicate-note">Add as <strong>{pendingDup.suggested}</strong>? <button type="button" onClick={() => commitAdd(pendingDup.suggested)}>YES</button><button type="button" onClick={() => setPendingDup(null)}>NO</button></p>}
      {error && <p className="form-error">{error}</p>}
    </div>
    <div className="details-group duration-group"><p className="field-label">Session duration</p><div className="duration-options">{DURATIONS.map((item) => <button key={item} type="button" className={duration === item ? 'is-selected' : ''} onClick={() => onDuration(item)}>{item}</button>)}</div></div>
    <div className="details-group scoring-group"><p className="field-label">Scoring system</p><div className="scoring-options">{SCORING.map((item) => <SelectCard key={item.id} selected={scoring === item.id} onClick={() => onScoring(item.id)}><span>{item.label}</span>{item.sub && <small>{item.sub}</small>}</SelectCard>)}</div></div>
  </>
}

function StepReview({ sport, format, players, scoring, duration }) {
  const sportLabel = SPORTS.find((item) => item.id === sport)?.label
  const formatLabel = FORMATS[sport]?.find((item) => item.id === format)?.label
  const scoringLabel = SCORING.find((item) => item.id === scoring)?.label
  const rows = [['Sport', sportLabel], ['Format', formatLabel], ['Players', `${players.length} players`], ['Duration', duration], ['Scoring', scoringLabel]]
  return <>
    <Heading title={<>READY TO<br />PLAY?</>}><p>Review your session before creating.</p></Heading>
    <div className="review-card">{rows.map(([label, value]) => <div className="review-row" key={label}><span>{label}</span><strong>{value?.toUpperCase()}</strong></div>)}</div>
    <div className="review-players"><p>Players</p><div>{players.map((player) => <span key={player.id}>{player.name}</span>)}</div></div>
  </>
}

export default function CreateSession() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [sport, setSport] = useState(null)
  const [format, setFormat] = useState(null)
  const [players, setPlayers] = useState([])
  const [scoring, setScoring] = useState('rally_16')
  const [duration, setDuration] = useState('2 hr')
  const addPlayer = (name) => setPlayers((current) => [...current, { id: nanoid(), name }])
  const handleCreate = () => { const id = generateSessionId(); saveSession({ id, createdAt: Date.now(), sport, format, players, duration: DURATION_MINUTES[duration], scoringSystem: scoring, status: 'active', rotationSchedule: null, scores: [], leaderboard: [] }); markAsOrganizer(id); navigate(`/session/${id}`) }
  const canProceed = { 1: !!sport, 2: !!format, 3: players.length >= 4 && !!scoring && !!duration, 4: true }
  const next = () => step < 4 ? setStep((current) => current + 1) : handleCreate()

  return <main className="create-session">
    <header className="create-topbar"><button type="button" onClick={() => navigate('/')}>— COURTMATE</button><p>NEW SESSION</p></header>
    <div className="create-content"><Progress step={step} />
      {step === 1 && <StepSport value={sport} onChange={(value) => { setSport(value); setFormat(null) }} />}
      {step === 2 && <StepFormat sport={sport} value={format} onChange={setFormat} />}
      {step === 3 && <StepDetails players={players} onAddPlayer={addPlayer} onRemovePlayer={(id) => setPlayers((current) => current.filter((player) => player.id !== id))} scoring={scoring} onScoring={setScoring} duration={duration} onDuration={setDuration} />}
      {step === 4 && <StepReview sport={sport} format={format} players={players} scoring={scoring} duration={duration} />}
      <div className="create-spacer" />
      <Actions onBack={step > 1 ? () => setStep((current) => current - 1) : null} onNext={next} label={step === 4 ? 'CREATE SESSION' : 'CONTINUE'} disabled={!canProceed[step]} />
    </div>
  </main>
}
