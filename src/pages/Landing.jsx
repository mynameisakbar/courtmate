import { useNavigate } from 'react-router-dom'
import './Landing.css'

const sports = [
  ['PADEL', 'Full wall rules & doubles rotation', '/figma/circle-dot.svg'],
  ['PICKLEBALL', 'Kitchen boundary & tournament modes', '/figma/circle.svg'],
  ['TENNIS', 'Singles or doubles match metrics', '/figma/activity.svg'],
]

const steps = [
  ['1', 'SELECT SPORT & PLAYERS', 'Quickly populate your match with doubles or singles configurations using club directory sync.'],
  ['2', 'REALTIME MATCH KEEPER', 'Tap to score each rally on your phone screen or sync directly with your smartwatch overlay.'],
  ['3', 'REVIEW PERFORMANCE', 'Publish results to your club, analyze unforced error trends, and prepare for the next competitive iteration.'],
]

const Divider = () => <img className="court-divider" src="/figma/section-divider.svg" alt="" />

export default function Landing() {
  const navigate = useNavigate()
  const startSession = () => navigate('/create')

  return (
    <main className="court-landing">
      <header className="court-header">
        <div className="court-brand">COURTMATE <span>V2.0</span></div>
        <button type="button" className="court-menu" onClick={() => document.querySelector('#sports')?.scrollIntoView({ behavior: 'smooth' })}>MENU</button>
      </header>
      <Divider />

      <section className="court-hero">
        <img className="court-hero-art" src="/figma/hero-bg.png" alt="Padel court at sunset" />
        <div className="court-hero-overlay" />
        <div className="court-hero-content">
          <img className="court-rule" src="/figma/top-rule.svg" alt="" />
          <div className="court-title-group"><p className="court-kicker">The</p><h1>Courtmate</h1></div>
          <img className="court-rule" src="/figma/mid-rule.svg" alt="" />
          <div className="court-tagline-group"><p className="court-tagline">Score. Track. Compete.</p><p className="court-subtagline">The new standard for court play.</p></div>
          <button type="button" className="court-primary" onClick={startSession}>START FIRST SESSION</button>
        </div>
      </section>

      <section className="court-section court-highlights">
        <div className="court-section-heading"><p>PLATFORM HIGHLIGHTS</p><h2>BUILT FOR PERFORMANCE.</h2></div>
        <div className="court-feature-grid">
          <article className="court-feature-card"><div><strong>01</strong><img src="/figma/bolt.svg" alt="" /></div><h3>ROTATION &amp; SERVE TRACKER</h3><p>Never argue about court positioning again. Fluid rotation assistants handle server swaps instantly on court.</p></article>
          <article className="court-feature-card"><div><strong>02</strong><img src="/figma/trending-up.svg" alt="" /></div><h3>SOPHISTICATED METRICS</h3><p>Track win ratios, unforced errors, and personal Elo ratings per sport. Designed for clean, analytical digestion.</p></article>
        </div>
      </section>

      <Divider />
      <section id="sports" className="court-section court-sports">
        <div className="court-section-heading"><p>THREE COURTMATE DISCIPLINES</p><h2>EVERY RACKET SPORT.</h2></div>
        <div className="court-sport-list">{sports.map(([name, description, icon]) => <button type="button" key={name} className="court-sport" onClick={startSession}><span><strong>{name}</strong><small>{description}</small></span><img src={icon} alt="" /></button>)}</div>
      </section>

      <section className="court-section court-how">
        <div className="court-section-heading"><p>THE PROCESS</p><h2>HOW TO PLAY.</h2></div>
        <div className="court-step-list">{steps.map(([number, title, description]) => <article className="court-step" key={number}><span>{number}</span><div><h3>{title}</h3><p>{description}</p></div></article>)}</div>
      </section>

      <Divider />
      <section className="court-final">
        <img className="court-final-lines" src="/figma/abstract-court-lines.svg" alt="" />
        <div className="court-final-content"><p>JOIN THE LOCAL RANKINGS</p><h2>READY TO<br />ROTATE?</h2></div>
        <button type="button" className="court-primary" onClick={startSession}>START A SESSION</button>
      </section>

      <footer className="court-footer"><div><strong>COURTMATE</strong><span>© 2026 COURTMATE INC.</span></div><nav><span>PRIVACY</span><span>TERMS</span><span>CONTACT</span></nav></footer>
    </main>
  )
}
