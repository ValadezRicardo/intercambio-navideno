import type { TurnEntry } from '../../api/_lib/types'

export default function TurnOrder({ turns }: { turns: TurnEntry[] }) {
  return (
    <ol className="turns">
      {turns.map((t) => (
        <li key={t.position} className={t.isMe ? 'me' : ''}>
          <span className="turn-num">{t.position}</span>
          <span>{t.name}{t.isMe && ' (tú)'}</span>
          {t.position === 1 && <span className="muted small">¡abre el intercambio!</span>}
        </li>
      ))}
    </ol>
  )
}
