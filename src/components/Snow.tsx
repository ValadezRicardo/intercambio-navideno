import { useMemo } from 'react'
import { Snowflake } from 'lucide-react'

export default function Snow({ count = 45 }: { count?: number }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 0.5 + Math.random() * 1.1,
        duration: 8 + Math.random() * 12,
        delay: -Math.random() * 20,
        opacity: 0.3 + Math.random() * 0.6,
      })),
    [count],
  )
  return (
    <div className="snow" aria-hidden>
      {flakes.map((f) => (
        <span
          key={f.id}
          style={{
            left: `${f.left}%`,
            fontSize: `${f.size}rem`,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            opacity: f.opacity,
          }}
        >
          <Snowflake size="1em" strokeWidth={1.6} />
        </span>
      ))}
    </div>
  )
}
