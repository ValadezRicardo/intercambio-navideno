import { useState } from 'react'
import type { GiftOption, GiftOptionInput } from '../../api/_lib/types'
import { money } from '../lib/format'
import { CheckCircle2, Gift, Loader2, Save } from 'lucide-react'

interface Draft { id?: string; title: string; price: string; url: string }

const toDrafts = (opts: GiftOption[]): Draft[] =>
  [0, 1, 2].map((i) => {
    const o = opts[i]
    return o ? { id: o.id, title: o.title, price: String(o.price), url: o.url } : { title: '', price: '', url: '' }
  })

interface Props {
  initial: GiftOption[]
  maxPrice: number
  locked?: boolean
  onSave: (options: GiftOptionInput[]) => Promise<void>
}

/** Las 3 opciones de regalo de un participante: qué, cuánto cuesta y dónde comprarlo. */
export default function OptionsEditor({ initial, maxPrice, locked, onSave }: Props) {
  const [drafts, setDrafts] = useState<Draft[]>(() => toDrafts(initial))
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [error, setError] = useState('')

  const update = (i: number, patch: Partial<Draft>) => {
    setDrafts(drafts.map((d, j) => (j === i ? { ...d, ...patch } : d)))
    setState('idle')
  }

  const save = async () => {
    setError('')
    const filled = drafts.filter((d) => d.title.trim() || d.price.trim() || d.url.trim())
    for (const [i, d] of filled.entries()) {
      const price = Number(d.price)
      if (!d.title.trim()) return setError(`Opción ${i + 1}: escribe qué regalo es`)
      if (!Number.isFinite(price) || price <= 0) return setError(`Opción ${i + 1}: pon un costo válido`)
      if (price > maxPrice) return setError(`Opción ${i + 1}: el costo no puede superar ${money(maxPrice)}`)
      if (!/^https?:\/\/.+/i.test(d.url.trim())) return setError(`Opción ${i + 1}: pega el link de compra (https://…)`)
    }
    setState('saving')
    try {
      await onSave(filled.map((d) => ({ id: d.id, title: d.title.trim(), price: Number(d.price), url: d.url.trim() })))
      setState('saved')
    } catch (e) {
      setError((e as Error).message)
      setState('idle')
    }
  }

  return (
    <div className="options-editor">
      {drafts.map((d, i) => {
        const over = Number(d.price) > maxPrice
        return (
          <fieldset key={i} className="option-slot" disabled={locked}>
            <legend><Gift size={16} /> Opción {i + 1}</legend>
            <input value={d.title} onChange={(e) => update(i, { title: e.target.value })} placeholder="¿Qué te gustaría? Ej. Bufanda roja de lana" maxLength={120} />
            <div className="option-row">
              <label className={`price-input ${over ? 'invalid' : ''}`}>
                <span>$</span>
                <input type="number" inputMode="decimal" min="1" max={maxPrice} step="0.01" value={d.price} onChange={(e) => update(i, { price: e.target.value })} placeholder="Costo" />
              </label>
              <input type="url" value={d.url} onChange={(e) => update(i, { url: e.target.value })} placeholder="Link de compra (Amazon, Liverpool, Mercado Libre…)" maxLength={1000} />
            </div>
            {over && <p className="error small">Máximo {money(maxPrice)} por opción</p>}
          </fieldset>
        )
      })}
      {error && <p className="error">{error}</p>}
      {!locked && (
        <div className="row">
          <button className="btn primary" onClick={save} disabled={state === 'saving'}>
            {state === 'saving' ? <><Loader2 size={18} className="spin" /> Guardando…</> : <><Save size={18} /> Guardar mis opciones</>}
          </button>
          {state === 'saved' && <span className="ok inline-icon"><CheckCircle2 size={18} /> ¡Guardado!</span>}
        </div>
      )}
    </div>
  )
}
