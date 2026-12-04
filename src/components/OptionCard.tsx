import type { GiftOption } from '../../api/_lib/types'
import { money } from '../lib/format'
import { Check, Circle, ExternalLink, ShoppingCart } from 'lucide-react'

interface Props {
  option: GiftOption
  chosen?: boolean
  onToggle?: () => void
  busy?: boolean
}

export default function OptionCard({ option, chosen, onToggle, busy }: Props) {
  let host = ''
  try {
    host = new URL(option.url).hostname.replace(/^www\./, '')
  } catch { /* link inválido */ }

  return (
    <div className={`option-card ${chosen ? 'chosen' : ''}`}>
      <div className="option-main">
        <span className="option-num">{option.position}</span>
        <div>
          <strong>{option.title}</strong>
          <div className="option-meta">
            <span className="price">{money(option.price)}</span>
            {host && <span className="muted small">· {host}</span>}
          </div>
        </div>
      </div>
      <div className="option-actions">
        <a className="btn small ghost" href={option.url} target="_blank" rel="noopener noreferrer"><ShoppingCart size={15} /> Comprar <ExternalLink size={13} /></a>
        {onToggle && (
          <button className={`btn small ${chosen ? '' : 'ghost'}`} onClick={onToggle} disabled={busy}>
            {chosen ? <><Check size={15} strokeWidth={3} /> Lo regalaré</> : <><Circle size={15} /> Elegir</>}
          </button>
        )}
      </div>
    </div>
  )
}
