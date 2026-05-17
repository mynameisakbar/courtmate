import { useNavigate } from 'react-router-dom'

const formats = [
  {
    sport: 'Padel',
    modes: ['Mexicano', 'Americano', 'Team Tournament'],
    desc: 'Rotating partners. Individual glory.',
  },
  {
    sport: 'Pickleball',
    modes: ['King of the Court', 'Round Robin'],
    desc: 'Rise through the ranks. No excuses.',
  },
  {
    sport: 'Tennis',
    modes: ['Doubles Round Robin'],
    desc: 'Every pairing. Full standings.',
  },
]

const steps = [
  { n: '01', label: 'Create a session', sub: 'Pick your sport, format & scoring.' },
  { n: '02', label: 'Share the link', sub: 'No downloads. No accounts required.' },
  { n: '03', label: 'Play & track live', sub: 'Scores update in real time for everyone.' },
  { n: '04', label: 'Share the results', sub: 'Export a story-ready leaderboard image.' },
]

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="min-h-svh bg-[#F5F0E8] text-[#1A1A18]">

      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-5 max-w-5xl mx-auto">
        <span className="font-display text-xl font-semibold tracking-tight">CourtMate</span>
        <button
          type="button"
          onClick={() => navigate('/create')}
          className="small-caps text-[#2C4A35] border border-[#2C4A35] px-4 py-2 hover:bg-[#2C4A35] hover:text-[#F5F0E8] transition-colors duration-200"
        >
          Start a session
        </button>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#2C4A35] text-[#F5F0E8] px-6 py-28 md:py-44">

        {/* Court line graphic */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="100%" height="100%" fill="none" />
          {/* Outer court boundary */}
          <rect x="8%" y="8%" width="84%" height="84%" fill="none" stroke="white" strokeWidth="1" opacity="0.16" />
          {/* Service boxes — vertical centre line */}
          <line x1="50%" y1="8%" x2="50%" y2="92%" stroke="white" strokeWidth="1" opacity="0.13" />
          {/* Service line top */}
          <line x1="8%" y1="35%" x2="92%" y2="35%" stroke="white" strokeWidth="1" opacity="0.11" />
          {/* Service line bottom */}
          <line x1="8%" y1="65%" x2="92%" y2="65%" stroke="white" strokeWidth="1" opacity="0.11" />
          {/* Net / centre line */}
          <line x1="8%" y1="50%" x2="92%" y2="50%" stroke="white" strokeWidth="1.5" opacity="0.18" />
        </svg>

        {/* Noise grain overlay */}
        <svg aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
          <filter id="hero-noise">
            <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="4" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#hero-noise)" opacity="0.08" />
        </svg>

        <div className="relative max-w-3xl mx-auto text-center">
          <p
            className="text-[#E8F23A] font-sans font-medium mb-6 uppercase"
            style={{ fontSize: '0.65rem', letterSpacing: '0.28em' }}
          >
            The court organiser
          </p>
          <h1 className="font-display text-5xl md:text-7xl font-semibold leading-[1.05] tracking-tight mb-6">
            Run your session.<br />
            <em className="font-normal">Not the spreadsheet.</em>
          </h1>
          <p className="text-base md:text-lg text-[#EDE8DC]/80 max-w-lg mx-auto mb-10 leading-relaxed" style={{ letterSpacing: '0.02em' }}>
            Create a session, share a link, track scores and standings live. For padel, pickleball and tennis.
          </p>
          <button
            onClick={() => navigate('/create')}
            className="inline-block border-2 border-white bg-transparent text-white font-sans font-semibold px-8 py-4 text-sm tracking-wide uppercase hover:bg-white hover:text-[#2C4A35] transition-colors duration-200"
          >
            Create a free session
          </button>
        </div>
      </section>

      {/* Formats */}
      <section className="px-6 py-28 md:py-40 max-w-5xl mx-auto">
        <p className="small-caps text-[#B85C38] mb-3">Supported formats</p>
        <h2 className="font-display text-3xl md:text-4xl font-semibold mb-12">
          Every game. Every rotation.
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {formats.map((f) => (
            <div key={f.sport} className="bg-[#EDE8DC] p-6">
              <p className="small-caps text-[#2C4A35] mb-2">{f.sport}</p>
              <h3 className="font-display text-xl font-semibold mb-2">{f.modes.join(' · ')}</h3>
              <p className="text-sm text-[#1A1A18]/60 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-[#EDE8DC] px-6 py-28 md:py-40">
        <div className="max-w-5xl mx-auto">
          <p className="small-caps text-[#B85C38] mb-3">How it works</p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold mb-12">
            Up and running in two minutes.
          </h2>
          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((s) => (
              <div key={s.n}>
                <p className="font-display text-4xl font-semibold text-[#2C4A35]/20 mb-3">{s.n}</p>
                <h4 className="font-display text-lg font-semibold mb-1">{s.label}</h4>
                <p className="text-sm text-[#1A1A18]/60 leading-relaxed">{s.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA strip */}
      <section className="px-6 py-32 md:py-48 text-center max-w-2xl mx-auto">
        <h2 className="font-display text-3xl md:text-4xl font-semibold mb-4">
          Your next session starts here.
        </h2>
        <p className="text-sm text-[#1A1A18]/60 mb-8">No account. No app. Just a link.</p>
        <button
          type="button"
          onClick={() => navigate('/create')}
          className="bg-[#2C4A35] text-[#F5F0E8] font-sans font-semibold px-8 py-4 text-sm tracking-wide uppercase hover:opacity-90 transition-opacity"
        >
          Create a session
        </button>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1A1A18]/10 px-6 py-6 text-center">
        <p className="small-caps text-[#1A1A18]/40">CourtMate — Play More, Organise Less</p>
      </footer>

    </div>
  )
}
