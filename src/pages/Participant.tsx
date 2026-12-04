import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import type { MeView } from '../../api/_lib/types'
import { api } from '../lib/api'
import { daysUntil, formatDate, money } from '../lib/format'
import OptionsEditor from '../components/OptionsEditor'
import OptionCard from '../components/OptionCard'
import TurnOrder from '../components/TurnOrder'
import FamilyPhoto from '../components/FamilyPhoto'
import { AlertCircle, CalendarDays, Camera, EyeOff, Gift, Heart, ListChecks, Loader2, Lock, PartyPopper, TreePine, Wallet } from 'lucide-react'

export default function Participant() {
  const { token = '' } = useParams()
  const [view, setView] = useState<MeView | null>(null)
  const [error, setError] = useState('')
  const revealKey = `revelado-${token}`
  const [revealed, setRevealed] = useState(() => localStorage.getItem(revealKey) === '1')
  const [busyOption, setBusyOption] = useState<string | null>(null)

  const load = useCallback(() => api.getMe(token).then(setView).catch((e) => setError(e.message)), [token])
  useEffect(() => { load() }, [load])

  if (!view) {
    return <div className="card center">{error ? <p className="error inline-icon"><AlertCircle size={18} /> {error}</p> : <p className="inline-icon"><Loader2 className="spin" /> Cargando…</p>}</div>
  }

  const { group, me, giftee, turnOrder, progress } = view
  const days = daysUntil(group.eventDate)
  const myTurn = turnOrder?.find((t) => t.isMe)

  const reveal = () => {
    localStorage.setItem(revealKey, '1')
    setRevealed(true)
  }

  const toggle = async (optionId: string, chosen: boolean) => {
    setBusyOption(optionId)
    try {
      await api.chooseOption(token, optionId, chosen)
      await load()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusyOption(null)
    }
  }

  return (
    <>
      <section className="card center">
        <p className="eyebrow">{group.name}</p>
        <h1>¡Hola, {me.nickname || me.firstName}!</h1>
        <div className="meta center-row">
          {group.eventDate && <span><CalendarDays size={17} /> {formatDate(group.eventDate)}</span>}
          <span><Wallet size={17} /> Máx. {money(group.maxPrice)} por opción</span>
        </div>
        {!group.finished && days !== null && days > 0 && <p className="countdown">Faltan <strong>{days}</strong> {days === 1 ? 'día' : 'días'}</p>}
        {!group.finished && days === 0 && <p className="countdown inline-icon"><PartyPopper /> ¡Hoy es el intercambio!</p>}
        {group.message && <p className="message">“{group.message}”</p>}
      </section>

      {group.finished && (
        <section className="card center">
          <h2 className="title-icon"><Camera /> Recuerdo familiar</h2>
          {group.photoUrl ? (
            <FamilyPhoto group={group} />
          ) : (
            <p className="muted">El anfitrión subirá pronto la foto de toda la familia. Estará disponible 7 días para que la descargues.</p>
          )}
          <p className="inline-icon">¡Gracias por participar! Feliz Navidad <Heart size={17} fill="currentColor" className="heart" /></p>
        </section>
      )}

      {turnOrder && (
        <section className="card">
          <h2 className="title-icon"><TreePine /> Orden para pasar al pino</h2>
          {myTurn && <p className="countdown center">Te toca pasar en el lugar <strong>#{myTurn.position}</strong></p>}
          <TurnOrder turns={turnOrder} />
        </section>
      )}

      <section className="card">
        {!group.drawn || !giftee ? (
          <div className="center">
            <div className="gift idle"><Gift /></div>
            <h2>Aún no se hace el sorteo</h2>
            <p className="muted">Mientras, registra tus 3 opciones de regalo. Ya van <strong>{progress.withOptions} de {progress.total}</strong> integrantes con opciones.</p>
          </div>
        ) : !revealed ? (
          <div className="center">
            <button className="gift" onClick={reveal} aria-label="Abrir regalo"><Gift /></button>
            <h2>Toca el regalo para descubrir a quién le regalas</h2>
            <p className="muted small inline-icon"><EyeOff size={16} /> Asegúrate de que nadie esté viendo tu pantalla</p>
          </div>
        ) : (
          <div className="reveal">
            <p className="center">Le regalas a…</p>
            <div className="giftee center">{giftee.name}</div>
            <p className="muted small center inline-icon"><Lock size={15} /> ¡Shhh! Es secreto</p>
            <h3 className="title-icon"><Gift size={22} /> Sus opciones de regalo</h3>
            {giftee.options.length ? (
              <>
                <p className="muted small">Marca cuál (o cuáles) le vas a regalar. {giftee.name} no verá lo que elegiste.</p>
                <div className="option-list">
                  {giftee.options.map((o) => (
                    <OptionCard
                      key={o.id}
                      option={o}
                      chosen={o.chosen}
                      busy={busyOption === o.id || group.finished}
                      onToggle={group.finished ? undefined : () => toggle(o.id, !o.chosen)}
                    />
                  ))}
                </div>
              </>
            ) : (
              <p className="muted">{giftee.name} todavía no registra sus opciones. Vuelve más tarde a este mismo enlace.</p>
            )}
          </div>
        )}
      </section>

      <section className="card">
        <h2 className="title-icon"><ListChecks /> Mis 3 opciones de regalo</h2>
        <p className="muted small">
          Quien te toque verá qué te gustaría, cuánto cuesta y dónde comprarlo. Máximo <strong>{money(group.maxPrice)}</strong> por opción.
        </p>
        <OptionsEditor
          initial={me.options}
          maxPrice={group.maxPrice}
          locked={group.finished}
          onSave={async (options) => {
            await api.saveOptions(token, options)
            await load()
          }}
        />
      </section>

      {error && <p className="error card">{error}</p>}
    </>
  )
}
