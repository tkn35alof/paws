import { useEffect, useRef, useState } from 'react'

// A page of our own (/book or /form/…, passed on by vercel.json) shown inside this one.
// It tells us its height, so it never scrolls inside the page.
export function HqFrame({ src, title, start = 560 }) {
  const frame = useRef(null)
  const [height, setHeight] = useState(start)
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return
      if (e.data?.book !== 'size' && e.data?.form !== 'size') return
      setHeight(Math.min(3000, Math.max(120, Number(e.data.height) || 0)))
    }
    addEventListener('message', onMessage)
    return () => removeEventListener('message', onMessage)
  }, [])
  return (
    <iframe ref={frame} src={src} title={title} loading="lazy"
      style={{ width: '100%', height, border: 'none', display: 'block' }} />
  )
}
