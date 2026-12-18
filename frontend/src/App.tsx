import { useEffect, useState } from 'react'

export default function App() {
  const [status, setStatus] = useState('...')
  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((body: { status: string }) => setStatus(body.status))
      .catch(() => setStatus('sin conexión'))
  }, [])
  return (
    <main style={{ padding: 40 }}>
      <h1>Accountable</h1>
      <p className="num">API: {status}</p>
    </main>
  )
}
