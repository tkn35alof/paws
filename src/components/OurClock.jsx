import { useEffect, useState } from 'react'

const at = (o) => new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', ...o })
const TIME = at({ hour: 'numeric', minute: '2-digit' }), PARTS = at({ hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })

/** The home page's clock, showing the real time in the Philippines */
export function OurClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 5000); return () => clearInterval(t) }, [])
  const [h, m] = ['hour', 'minute'].map((k) => Number(PARTS.formatToParts(now).find((p) => p.type === k).value))
  const day = h >= 6 && h < 18
  return (
    <div className={`p-clock${day ? ' day' : ''}`}>
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <circle className="face" cx="100" cy="100" r="96" />
        {Array.from({ length: 12 }, (_, i) => <line key={i} className="tick" x1="100" y1="14" x2="100" y2={i % 3 ? 21 : 28} transform={`rotate(${i * 30} 100 100)`} />)}
        <line className="hour" x1="100" y1="100" x2="100" y2="56" transform={`rotate(${h * 30 + m / 2} 100 100)`} />
        <line className="minute" x1="100" y1="100" x2="100" y2="30" transform={`rotate(${m * 6} 100 100)`} />
        <circle className="pin" cx="100" cy="100" r="6" />
      </svg>
      <p>It’s {TIME.format(now)} where we are, in the Philippines.</p>
    </div>
  )
}
