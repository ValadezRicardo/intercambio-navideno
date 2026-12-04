import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { NAME_LIMITS, normalizePerson, validatePerson, type PersonName } from '../../api/_lib/names'

interface Props {
  /** Devuelve un mensaje de error, o null si se agregó bien */
  onAdd: (p: PersonName) => string | null | Promise<string | null>
  busy?: boolean
}

/** Captura de un integrante: Nombre + Apellidos (obligatorios) y Apodo (opcional). */
export default function PersonForm({ onAdd, busy }: Props) {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState('')

  const submit = async () => {
    const invalid = validatePerson({ firstName, lastName, nickname })
    if (invalid) return setError(invalid)
    const err = await onAdd(normalizePerson({ firstName, lastName, nickname }))
    if (err) return setError(err)
    setFirstName('')
    setLastName('')
    setNickname('')
    setError('')
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      submit()
    }
  }

  return (
    <div className="person-form">
      <div className="person-fields">
        <input value={firstName} onChange={(e) => setFirstName(e.target.value)} onKeyDown={onKey} placeholder="Nombre" maxLength={NAME_LIMITS.firstName} aria-label="Nombre" />
        <input value={lastName} onChange={(e) => setLastName(e.target.value)} onKeyDown={onKey} placeholder="Apellidos" maxLength={NAME_LIMITS.lastName} aria-label="Apellidos" />
        <input value={nickname} onChange={(e) => setNickname(e.target.value)} onKeyDown={onKey} placeholder="Apodo (opcional)" maxLength={NAME_LIMITS.nickname} aria-label="Apodo (opcional)" />
        <button type="button" className="btn small" onClick={submit} disabled={busy}>
          <UserPlus size={16} /> Agregar
        </button>
      </div>
      {error && <p className="error small">{error}</p>}
    </div>
  )
}
