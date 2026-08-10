import { useNavigate } from 'react-router-dom'

export default function NotFound() {
  const navigate = useNavigate()
  return (
    <div
      style={{
        minHeight: '100svh',
        background: '#fefae0',
        color: '#01472e',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '0 32px',
      }}
    >
      <p className="small-caps" style={{ opacity: 0.4, marginBottom: 16 }}>404</p>
      <h1
        style={{
          fontFamily: '"Anton", sans-serif',
          fontSize: 'clamp(3rem, 15vw, 8rem)',
          letterSpacing: '-0.05em',
          lineHeight: 0.85,
          color: '#01472e',
          margin: '0 0 24px',
        }}
      >
        NOTHING<br />HERE.
      </h1>
      <p
        style={{
          fontFamily: '"Inter", system-ui, sans-serif',
          fontSize: '0.9375rem',
          color: '#01472e',
          opacity: 0.6,
          marginBottom: 40,
        }}
      >
        That page doesn't exist or has been removed.
      </p>
      <button
        type="button"
        onClick={() => navigate('/')}
        style={{
          background: '#01472e',
          color: '#ccd5ae',
          border: 'none',
          borderRadius: '100px',
          padding: '14px 36px',
          fontFamily: '"Inter", system-ui, sans-serif',
          fontSize: '0.7rem',
          fontWeight: 700,
          letterSpacing: '0.3em',
          textTransform: 'uppercase',
          cursor: 'pointer',
          transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
          boxShadow: '0 8px 30px rgba(1, 71, 46, 0.2)',
        }}
        onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.04)')}
        onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
      >
        Back to home
      </button>
    </div>
  )
}
