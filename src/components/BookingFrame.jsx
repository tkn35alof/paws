import { useEffect, useRef, useState } from 'react'

// Our own booking page (/book, passed on by vercel.json). It tells us its height, so it never scrolls inside the page.
export function BookingFrame() {
  const frame = useRef(null)
  const [height, setHeight] = useState(560)
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow || e.data?.book !== 'size') return
      setHeight(Math.min(3000, Math.max(200, Number(e.data.height) || 0)))
    }
    addEventListener('message', onMessage)
    return () => removeEventListener('message', onMessage)
  }, [])
  return (
    <iframe
      ref={frame}
      src="/book?look=dark"
      title="Book a discovery call"
      loading="lazy"
      style={{ width: '100%', height, border: 'none', display: 'block' }}
    />
  )
}
