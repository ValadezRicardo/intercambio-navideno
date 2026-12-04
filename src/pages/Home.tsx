import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, savedGroups } from '../lib/api'
import ExclusionEditor, { type Pair } from '../components/ExclusionEditor'
import PersonForm from '../components/PersonForm'
import { displayName, duplicateMessage, nameKey, type PersonName } from '../../api/_lib/names'
import { ChevronRight, FolderHeart, Gift, Loader2, Snowflake, Sparkles, TreePine, X } from 'lucide-react'

export default function Home() {
  const navigate = useNavigate()
  const [name, setName] = useState('Intercambio Familiar ' + new Date().getFullYear())
  const [eventDate, setEventDate] = useState(`${new Date().getFullYear()}-12-24`)
  const [maxPrice, setMaxPrice] = useState('500')
  const [message, setMessage] = useState('')
  const [people, setPeople] = useState<PersonName[]>([])
  const [exclusions, setExclusions] = useState<Pair[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const saved = savedGroups.list()

  const addPerson = (p: PersonName) => {
    const existing = people.find((x) => nameKey(x) === nameKey(p))
    if (existing) return duplicateMessage(displayName(existing))
    setPeople([...people, p])
    setError('')
    return null
  }

  const removePerson = (p: PersonName) => {
    const n = displayName(p)
    setPeople(people.filter((x) => nameKey(x) !== nameKey(p)))
    setExclusions(exclusions.filter((e) => e.a !== n && e.b !== n))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (people.length < 3) return setError('Agrega al menos 3 participantes')
    setLoading(true)
    setError('')
    try {
      const { groupId, adminToken } = await api.createGroup({
        name,
        eventDate: eventDate || null,
        maxPrice: Number(maxPrice) || 500,
        message: message || null,
        participants: people,
        exclusions: exclusions.map((x) => [x.a, x.b]),
      })
      savedGroups.add({ id: groupId, token: adminToken, name })
      navigate(`/organizar/${groupId}/${adminToken}`)
    } catch (err) {
      setError((err as Error).message)
      setLoading(false)
    }
  }

  return (
    <>
      <section className="hero">
        <div className="hero-icons"><span><Snowflake /></span><span className="main"><Gift /></span><span><TreePine /></span></div>
        <h1>Intercambio de regalos</h1>
        <p>Cada integrante registra 3 opciones de regalo (con costo y link de compra), hacemos el sorteo del amigo secreto, y el 24 de diciembre sorteamos el orden para pasar al pino.</p>
      </section>

      {saved.length > 0 && (
        <section className="card">
          <h2 className="title-icon"><FolderHeart /> Mis intercambios</h2>
          <ul className="list">
            {saved.map((g) => (
              <li key={g.id} className="list-item">
                <Link className="inline-icon" to={`/organizar/${g.id}/${g.token}`}><TreePine size={18} /> {g.name} <ChevronRight size={16} /></Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <form className="card" onSubmit={submit}>
        <h2 className="title-icon"><Sparkles /> Crear nuevo intercambio</h2>

        <label className="field">
          <span>Nombre</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required />
        </label>

        <div className="grid2">
          <label className="field">
            <span>Fecha del intercambio</span>
            <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
          </label>
          <label className="field">
            <span>Monto máximo por opción de regalo</span>
            <input type="number" min="1" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
          </label>
        </div>

        <label className="field">
          <span>Mensaje para todos (opcional)</span>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={2} maxLength={500} placeholder="Ej. Nos vemos en casa de la abuela a las 8pm" />
        </label>

        <div className="field">
          <span>Participantes ({people.length})</span>
          <p className="muted small">Nombre y apellidos de cada integrante. Si dos se llaman igual, agrégale un apodo a alguno.</p>
          <PersonForm onAdd={addPerson} />
          {people.length > 0 && (
            <ul className="chips">
              {people.map((p) => (
                <li key={nameKey(p)} className="chip">
                  {displayName(p)}
                  <button type="button" className="chip-x" aria-label={`Quitar ${displayName(p)}`} onClick={() => removePerson(p)}><X size={13} strokeWidth={3} /></button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {people.length >= 3 && (
          <div className="field">
            <span>Exclusiones (opcional)</span>
            <p className="muted small">Por ejemplo, para que los esposos no se toquen entre sí.</p>
            <ExclusionEditor options={people.map((p) => ({ value: displayName(p), label: displayName(p) }))} pairs={exclusions} onChange={setExclusions} />
          </div>
        )}

        {error && <p className="error">{error}</p>}

        <button className="btn primary big" disabled={loading}>
          {loading ? <><Loader2 className="spin" /> Creando…</> : <><Gift /> Crear intercambio</>}
        </button>
      </form>
    </>
  )
}
