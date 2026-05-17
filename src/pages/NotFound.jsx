import { useNavigate } from 'react-router-dom'

export default function NotFound() {
  const navigate = useNavigate()
  return (
    <div className="min-h-svh bg-[#F5F0E8] flex flex-col items-center justify-center text-center px-6">
      <p className="small-caps text-[#1A1A18]/40 mb-4">404</p>
      <h1 className="font-display text-4xl font-semibold mb-4">Nothing here.</h1>
      <p className="text-sm text-[#1A1A18]/60 mb-8">That page doesn't exist or has been removed.</p>
      <button
        type="button"
        onClick={() => navigate('/')}
        className="small-caps text-[#2C4A35] border border-[#2C4A35] px-6 py-3 hover:bg-[#2C4A35] hover:text-[#F5F0E8] transition-colors"
      >
        Back to home
      </button>
    </div>
  )
}
