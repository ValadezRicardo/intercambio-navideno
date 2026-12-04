import type { VercelRequest } from '@vercel/node'
import { db } from './_lib/supabase.js'
import { HttpError, queryParam, route } from './_lib/http.js'
import { toGroupInfo, type GroupRow } from './_lib/groups.js'
import { parseOptions } from './_lib/options.js'
import type { GiftOption, MeAction, MeView } from './_lib/types.js'

interface ParticipantRow {
  id: string
  name: string
  first_name: string
  nickname: string | null
  group_id: string
  assigned_to_id: string | null
  viewed_at: string | null
  group: GroupRow
}

interface OptionRow {
  id: string
  participant_id: string
  position: number
  title: string
  price: number | string
  url: string
  chosen: boolean
}

const toOption = (o: OptionRow): GiftOption => ({ id: o.id, position: o.position, title: o.title, price: Number(o.price), url: o.url })

async function loadMe(token: string): Promise<ParticipantRow> {
  if (token.length > 64) throw new HttpError(404, 'Enlace no válido')
  const { data, error } = await db()
    .from('participants')
    .select('id, name, first_name, nickname, group_id, assigned_to_id, viewed_at, group:groups(*)')
    .eq('token', token)
    .maybeSingle<ParticipantRow>()
  if (error) throw error
  if (!data) throw new HttpError(404, 'Enlace no válido')
  return data
}

// GET  /api/me?token=...  → mi tablero: mis opciones, a quién le regalo y sus opciones, orden del pino
// PUT  /api/me?token=...  → guardar mis opciones de regalo { options: [...] }
// POST /api/me?token=...  → { action: 'choose', optionId, chosen } marcar qué le voy a regalar
export default route({
  async GET(req: VercelRequest): Promise<MeView> {
    const me = await loadMe(queryParam(req, 'token'))
    const g = me.group

    const [people, opts, info] = await Promise.all([
      db().from('participants').select('id, name, turn_order').eq('group_id', g.id),
      db().from('gift_options').select('id, participant_id, position, title, price, url, chosen').eq('group_id', g.id).order('position'),
      toGroupInfo(g),
    ])
    if (people.error) throw people.error
    if (opts.error) throw opts.error
    const options = opts.data as OptionRow[]

    let giftee: MeView['giftee'] = null
    if (g.drawn_at && me.assigned_to_id) {
      const person = people.data.find((p) => p.id === me.assigned_to_id)
      if (person) {
        giftee = {
          name: person.name,
          options: options.filter((o) => o.participant_id === person.id).map((o) => ({ ...toOption(o), chosen: o.chosen })),
        }
        if (!me.viewed_at) await db().from('participants').update({ viewed_at: new Date().toISOString() }).eq('id', me.id)
      }
    }

    const turnOrder = g.turns_drawn_at
      ? people.data
          .filter((p) => p.turn_order != null)
          .sort((a, b) => a.turn_order - b.turn_order)
          .map((p) => ({ position: p.turn_order as number, name: p.name, isMe: p.id === me.id }))
      : null

    return {
      group: info,
      me: { name: me.name, firstName: me.first_name, nickname: me.nickname, options: options.filter((o) => o.participant_id === me.id).map(toOption) },
      giftee,
      turnOrder,
      progress: { total: people.data.length, withOptions: new Set(options.map((o) => o.participant_id)).size },
    }
  },

  async PUT(req: VercelRequest) {
    const me = await loadMe(queryParam(req, 'token'))
    if (me.group.finished_at) throw new HttpError(409, 'El intercambio ya finalizó')
    const input = parseOptions((req.body ?? {}).options, Number(me.group.max_price))

    const { data: existing, error } = await db().from('gift_options').select('id').eq('participant_id', me.id)
    if (error) throw error
    const existingIds = new Set(existing.map((o) => o.id))
    const keepIds = new Set(input.map((o) => o.id).filter((id): id is string => !!id && existingIds.has(id)))

    const toDelete = [...existingIds].filter((id) => !keepIds.has(id))
    if (toDelete.length) {
      const { error: dErr } = await db().from('gift_options').delete().in('id', toDelete)
      if (dErr) throw dErr
    }
    for (const [i, o] of input.entries()) {
      const row = { title: o.title, price: o.price, url: o.url, position: i + 1 }
      const { error: wErr } =
        o.id && keepIds.has(o.id)
          ? await db().from('gift_options').update(row).eq('id', o.id)
          : await db().from('gift_options').insert({ ...row, group_id: me.group_id, participant_id: me.id })
      if (wErr) throw wErr
    }
    return { ok: true }
  },

  async POST(req: VercelRequest) {
    const me = await loadMe(queryParam(req, 'token'))
    const body = (req.body ?? {}) as MeAction
    if (body.action !== 'choose') throw new HttpError(400, 'Acción desconocida')
    if (!me.group.drawn_at || !me.assigned_to_id) throw new HttpError(409, 'Aún no se hace el sorteo')
    if (me.group.finished_at) throw new HttpError(409, 'El intercambio ya finalizó')

    const { data, error } = await db()
      .from('gift_options')
      .update({ chosen: !!body.chosen })
      .eq('id', String(body.optionId))
      .eq('participant_id', me.assigned_to_id) // solo opciones de mi amigo secreto
      .select('id')
    if (error) throw error
    if (!data.length) throw new HttpError(404, 'Opción no encontrada')
    return { ok: true }
  },
})
