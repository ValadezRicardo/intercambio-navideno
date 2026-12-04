import { useState } from 'react'
import { Ban, Plus, X } from 'lucide-react'

export interface Pair { a: string; b: string }

interface Props {
  options: { value: string; label: string }[]
  pairs: Pair[]
  onChange: (pairs: Pair[]) => void
  disabled?: boolean
}

/** Parejas que no pueden regalarse entre sí (p. ej. esposos). */
export default function ExclusionEditor({ options, pairs, onChange, disabled }: Props) {
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const label = (v: string) => options.find((o) => o.value === v)?.label ?? '¿?'
  const exists = pairs.some((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a))
  const canAdd = a && b && a !== b && !exists

  return (
    <div className="exclusions">
      {pairs.length > 0 && (
        <ul className="chips">
          {pairs.map((p, i) => (
            <li key={`${p.a}-${p.b}`} className="chip">
              {label(p.a)} <Ban size={15} className="ban" /> {label(p.b)}
              {!disabled && (
                <button type="button" className="chip-x" aria-label="Quitar" onClick={() => onChange(pairs.filter((_, j) => j !== i))}>
                  <X size={13} strokeWidth={3} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {!disabled && options.length >= 2 && (
        <div className="row">
          <select value={a} onChange={(e) => setA(e.target.value)}>
            <option value="">Persona…</option>
            {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <span className="muted">no se regala con</span>
          <select value={b} onChange={(e) => setB(e.target.value)}>
            <option value="">Persona…</option>
            {options.filter((o) => o.value !== a).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <button
            type="button"
            className="btn small"
            disabled={!canAdd}
            onClick={() => {
              onChange([...pairs, { a, b }])
              setA('')
              setB('')
            }}
          >
            <Plus size={16} /> Agregar
          </button>
        </div>
      )}
    </div>
  )
}
