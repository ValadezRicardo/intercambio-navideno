import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import type { AdminAction, AdminView } from '../../api/_lib/types'
import { api, savedGroups } from '../lib/api'
import { adminUrl, daysUntil, formatDate, money, participantUrl, resizeImage } from '../lib/format'
import CopyButton from '../components/CopyButton'
import ExclusionEditor from '../components/ExclusionEditor'
import TurnOrder from '../components/TurnOrder'
import HostWords from '../components/HostWords'
import PersonForm from '../components/PersonForm'
import FamilyPhoto from '../components/FamilyPhoto'
import { AlertCircle, BadgeCheck, Ban, CalendarDays, Camera, Check, Dices, Eye, Gift, Hourglass, ImagePlus, KeyRound, Loader2, Lock, PartyPopper, RefreshCw, RotateCcw, Shuffle, Trash2, TreePine, Users, Wallet } from 'lucide-react'

const STEPS = ['Opciones de regalo', 'Amigo secreto', 'Sorteo del pino', 'Foto familiar']

export default function Admin() {
  const { id = '', token = '' } = useParams()
  const [view, setView] = useState<AdminView | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [dateDraft, setDateDraft] = useState<string | null>(null)
  const [priceDraft, setPriceDraft] = useState<string | null>(null)

  useEffect(() => {
    api
      .getAdmin(id, token)
      .then((v) => {
        setView(v)
        savedGroups.add({ id, token, name: v.group.name })
      })
      .catch((e) => {
        // Si el intercambio ya no existe, se quita de "Mis intercambios"
        if (e.message === 'Intercambio no encontrado') savedGroups.remove(id)
        setError(e.message)
      })
  }, [id, token])

  const run = async (action: AdminAction) => {
    setBusy(true)
    setError('')
    try {
      setView(await api.adminAction(id, token, action))
      return true
    } catch (e) {
      setError((e as Error).message)
      return false
    } finally {
      setBusy(false)
    }
  }

  if (!view) {
    return <div className="card center">{error ? <p className="error inline-icon"><AlertCircle size={18} /> {error}</p> : <p className="inline-icon"><Loader2 className="spin" /> Cargando…</p>}</div>
  }

  const { group, participants } = view
  const { drawn, turnsDrawn, finished } = group
  const days = daysUntil(group.eventDate)
  const step = finished ? 3 : turnsDrawn ? 2 : drawn ? 1 : 0
  const withOptions = participants.filter((p) => p.optionsCount > 0).length
  const viewedCount = participants.filter((p) => p.viewed).length
  const chosenCount = participants.filter((p) => p.giftChosen).length
  const turns = participants
    .filter((p) => p.turnOrder != null)
    .sort((a, b) => a.turnOrder! - b.turnOrder!)
    .map((p) => ({ position: p.turnOrder!, name: p.name }))

  // Solo texto (sin emojis): WhatsApp a veces los muestra como "�" al abrir el enlace compartido
  const shareText = (name: string, tok: string) =>
    `¡Hola ${name}! Este es tu enlace secreto para el intercambio navideño "${group.name}". ` +
    `Ahí registras tus 3 opciones de regalo (máximo ${money(group.maxPrice)} cada una) y, después del sorteo, verás a quién le regalas. ` +
    `No lo compartas con nadie: ${participantUrl(tok)}`
  const whatsappUrl = (text: string) => `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`

  const uploadPhoto = async (file: File) => {
    setBusy(true)
    setError('')
    try {
      const dataUrl = await resizeImage(file)
      setView(await api.adminAction(id, token, { action: 'uploadPhoto', dataUrl }))
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <section className="card">
        <p className="eyebrow">Panel del organizador</p>
        <h1>{group.name}</h1>
        <div className="meta">
          {group.eventDate && <span><CalendarDays size={17} /> {formatDate(group.eventDate)}{days !== null && days > 0 && ` · faltan ${days} días`}</span>}
          <span><Wallet size={17} /> Máx. {money(group.maxPrice)} por opción</span>
          <span><Users size={17} /> {participants.length} participantes</span>
        </div>
        {group.message && <p className="message">“{group.message}”</p>}
        {!turnsDrawn && (
          <div className="row">
            <span className="small"><strong>Fecha del intercambio:</strong></span>
            <input type="date" value={dateDraft ?? group.eventDate ?? ''} onChange={(e) => setDateDraft(e.target.value)} className="date-inline" />
            {dateDraft !== null && dateDraft !== (group.eventDate ?? '') && (
              <button className="btn small" disabled={busy} onClick={async () => { if (await run({ action: 'setEventDate', eventDate: dateDraft || null })) setDateDraft(null) }}>
                Guardar fecha
              </button>
            )}
          </div>
        )}
        {!finished && (
          <form
            className="row"
            onSubmit={async (e) => {
              e.preventDefault()
              if (priceDraft !== null && (await run({ action: 'setMaxPrice', maxPrice: Number(priceDraft) }))) setPriceDraft(null)
            }}
          >
            <label className="small" htmlFor="max-price"><strong>Monto máximo por opción:</strong></label>
            <input
              id="max-price"
              className="price-inline"
              type="number"
              inputMode="decimal"
              min="1"
              max="100000"
              step="0.01"
              required
              value={priceDraft ?? String(group.maxPrice)}
              onChange={(e) => setPriceDraft(e.target.value)}
            />
            {priceDraft !== null && Number(priceDraft) !== group.maxPrice && (
              <button className="btn small" disabled={busy}>Guardar monto</button>
            )}
          </form>
        )}
        {error && priceDraft !== null && <p className="error small">{error}</p>}
        <div className="notice">
          <span className="inline-icon"><KeyRound size={18} /> Guarda este enlace: es el único acceso al panel.</span>
          <CopyButton text={adminUrl(id, token)} label="Copiar enlace del panel" />
        </div>
      </section>

      <ol className="steps">
        {STEPS.map((s, i) => (
          <li key={s} className={i < step ? 'done' : i === step ? 'current' : ''}>
            <span>{i < step ? <Check size={16} strokeWidth={3} /> : i + 1}</span>
            {s}
          </li>
        ))}
      </ol>

      <section className="card">
        <div className="section-head">
          <h2 className="title-icon"><Users /> Participantes</h2>
          <span className="badge">{withOptions}/{participants.length} con opciones</span>
        </div>
        <p className="muted small">
          {drawn
            ? <>Nadie (ni tú) puede ver quién le tocó a quién. {viewedCount}/{participants.length} ya vieron su resultado · {chosenCount}/{participants.length} ya tienen regalo elegido.</>
            : 'Comparte a cada quien su enlace para que registre sus 3 opciones de regalo antes del sorteo.'}
        </p>
        <ul className="people">
          {participants.map((p) => (
            <li key={p.id} className="person">
              <div className="person-name">
                {p.turnOrder != null && <span className="turn-num small-num">{p.turnOrder}</span>}
                <strong>{p.name}</strong>
                <span className="status">
                  <span title="Opciones de regalo registradas" className={`pill ${p.optionsCount === 3 ? 'ok-pill' : ''}`}><Gift size={13} /> {p.optionsCount}/3</span>
                  {drawn && (p.viewed ? <span className="st st-ok" title="Ya vio a quién le regala"><Eye size={16} /></span> : <span className="st" title="Aún no ve su resultado"><Hourglass size={16} /></span>)}
                  {drawn && p.giftChosen && <span className="st st-ok" title="Su amigo secreto ya eligió qué regalarle"><BadgeCheck size={16} /></span>}
                </span>
              </div>
              <div className="person-actions">
                <CopyButton text={participantUrl(p.token)} label="Copiar enlace" />
                <a className="btn small whatsapp" href={whatsappUrl(shareText(p.nickname || p.firstName, p.token))} target="_blank" rel="noreferrer">
                  WhatsApp
                </a>
                {!drawn && (
                  <button className="btn small ghost danger" disabled={busy} onClick={() => run({ action: 'removeParticipant', participantId: p.id })} aria-label={`Quitar a ${p.name}`}>
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
        {!drawn && (
          <>
            <p className="muted small add-label">Agregar a alguien más:</p>
            <PersonForm
              busy={busy}
              onAdd={async (p) => {
                try {
                  setView(await api.adminAction(id, token, { action: 'addParticipant', ...p }))
                  return null
                } catch (e) {
                  return (e as Error).message
                }
              }}
            />
          </>
        )}
      </section>

      {!drawn && (
        <section className="card">
          <h2 className="title-icon"><Ban /> Exclusiones</h2>
          <p className="muted small">Parejas que no pueden regalarse entre sí.</p>
          <ExclusionEditor
            options={participants.map((p) => ({ value: p.id, label: p.name }))}
            pairs={view.exclusions}
            disabled={busy}
            onChange={(pairs) => run({ action: 'setExclusions', exclusions: pairs })}
          />
        </section>
      )}

      {error && <p className="error card">{error}</p>}

      {/* Etapa 2: sorteo de amigo secreto */}
      {!drawn && (
        <section className="card center">
          <h2 className="title-icon center-row"><Shuffle /> Sorteo del amigo secreto</h2>
          {withOptions < participants.length && (
            <p className="muted small">Faltan {participants.length - withOptions} por registrar opciones. Puedes sortear igual: podrán registrarlas después.</p>
          )}
          <button className="btn primary big" disabled={busy || participants.length < 3} onClick={() => run({ action: 'draw' })}>
            {busy ? <><Loader2 className="spin" /> Sorteando…</> : <><Dices /> ¡Hacer el sorteo!</>}
          </button>
          {participants.length < 3 && <p className="muted small">Se necesitan al menos 3 personas.</p>}
        </section>
      )}

      {/* Etapa 3: sorteo del pino (día del intercambio) */}
      {drawn && (
        <section className="card center">
          <h2 className="title-icon center-row"><TreePine /> Sorteo del pino</h2>
          {!turnsDrawn ? (
            <>
              <p className="muted">El día del intercambio se sortea el orden en que cada quien pasa al pino a escoger el regalo que va a entregar.</p>
              <button className="btn primary big" disabled={busy || !group.turnsAvailable} onClick={() => run({ action: 'drawTurns' })}>
                {group.turnsAvailable ? <><Dices /> Sortear orden para pasar al pino</> : <><Lock /> Se habilita el {formatDate(group.eventDate)}</>}
              </button>
            </>
          ) : (
            <>
              <TurnOrder turns={turns} />
              {!finished && (
                <button className="btn primary big" disabled={busy} onClick={() => run({ action: 'finish' })}>
                  <PartyPopper /> Finalizar intercambio
                </button>
              )}
            </>
          )}
        </section>
      )}

      {/* Etapa 4: foto familiar */}
      {finished && (
        <section className="card center">
          <h2 className="title-icon center-row"><Camera /> Foto familiar de recuerdo</h2>
          {group.photoUrl ? (
            <FamilyPhoto group={group} />
          ) : (
            <p>
              ¡Terminó el intercambio! Tómense una foto con toda la familia y súbela aquí para compartirla como recuerdo. Todos podrán verla y
              descargarla durante 7 días; después se elimina automáticamente.
            </p>
          )}
          <label className={`btn ${group.photoUrl ? 'ghost' : 'primary big'} file-btn`}>
            {busy ? <><Loader2 className="spin" /> Subiendo…</> : group.photoUrl ? <><RefreshCw size={18} /> Cambiar foto</> : <><ImagePlus /> Subir foto familiar</>}
            <input type="file" accept="image/*" hidden disabled={busy} onChange={(e) => e.target.files?.[0] && uploadPhoto(e.target.files[0])} />
          </label>
        </section>
      )}

      <HostWords defaultOpen={turnsDrawn} />

      {drawn && !finished && (
        <section className="center">
          {confirmReset ? (
            <div className="card stack">
              <p>¿Seguro? Se borrarán las asignaciones, los regalos elegidos y el orden del pino.</p>
              <div className="row center-row">
                <button className="btn danger" disabled={busy} onClick={async () => { await run({ action: 'reset' }); setConfirmReset(false) }}>Sí, reiniciar</button>
                <button className="btn ghost" onClick={() => setConfirmReset(false)}>Cancelar</button>
              </div>
            </div>
          ) : (
            <button className="btn small ghost light" onClick={() => setConfirmReset(true)}><RotateCcw size={15} /> Reiniciar sorteo</button>
          )}
        </section>
      )}
    </>
  )
}
