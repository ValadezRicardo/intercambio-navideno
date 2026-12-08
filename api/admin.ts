import type { VercelRequest } from '@vercel/node'
import { db } from './_lib/supabase.js'
import { HttpError, cleanText, newToken, queryParam, route } from './_lib/http.js'
import { PHOTO_BUCKET, loadGroupAsAdmin, toGroupInfo, turnsAvailable, type GroupRow } from './_lib/groups.js'
import { drawAssignments, shuffle } from './_lib/draw.js'
import { displayName, duplicateMessage, normalizePerson, validatePerson } from './_lib/names.js'
import type { AdminAction, AdminView } from './_lib/types.js'

async function buildView(group: GroupRow): Promise<AdminView> {
  const [people, excl, opts, info] = await Promise.all([
    db().from('participants').select('id, name, first_name, nickname, token, viewed_at, turn_order').eq('group_id', group.id).order('created_at'),
    db().from('exclusions').select('a_id, b_id').eq('group_id', group.id),
    db().from('gift_options').select('participant_id, chosen').eq('group_id', group.id),
    toGroupInfo(group),
  ])
  for (const r of [people, excl, opts]) if (r.error) throw r.error
  return {
    group: info,
    participants: people.data!.map((p) => {
      const mine = opts.data!.filter((o) => o.participant_id === p.id)
      return {
        id: p.id,
        name: p.name,
        firstName: p.first_name,
        nickname: p.nickname,
        token: p.token,
        viewed: !!p.viewed_at,
        optionsCount: mine.length,
        giftChosen: mine.some((o) => o.chosen),
        turnOrder: p.turn_order,
      }
    }),
    exclusions: excl.data!.map((e) => ({ a: e.a_id, b: e.b_id })),
  }
}

function requireNotDrawn(group: GroupRow) {
  if (group.drawn_at) throw new HttpError(409, 'El sorteo ya se hizo. Reinícialo para hacer cambios.')
}

const check = <T extends { error: unknown }>(r: T): T => {
  if (r.error) throw r.error
  return r
}

// GET  /api/admin?id=...&token=...  → vista del organizador (sin revelar quién le regala a quién)
// POST /api/admin?id=...&token=...  → acciones del organizador
export default route({
  async GET(req: VercelRequest) {
    return buildView(await loadGroupAsAdmin(queryParam(req, 'id'), queryParam(req, 'token')))
  },

  async POST(req: VercelRequest) {
    const group = await loadGroupAsAdmin(queryParam(req, 'id'), queryParam(req, 'token'))
    const body = (req.body ?? {}) as AdminAction

    switch (body.action) {
      case 'draw': {
        requireNotDrawn(group)
        const [{ data: people }, { data: excl }] = await Promise.all([
          db().from('participants').select('id').eq('group_id', group.id).then(check),
          db().from('exclusions').select('a_id, b_id').eq('group_id', group.id).then(check),
        ])
        if (people!.length < 3) throw new HttpError(400, 'Se necesitan al menos 3 participantes')
        const result = drawAssignments(
          people!.map((p) => p.id),
          excl!.map((e) => [e.a_id, e.b_id] as [string, string]),
        )
        if (!result) throw new HttpError(422, 'No hay forma de sortear con esas exclusiones. Quita alguna e intenta de nuevo.')
        const pairs = [...result].map(([giver, receiver]) => ({ giver, receiver }))
        const { error } = await db().rpc('apply_draw', { p_group: group.id, p_pairs: pairs })
        if (error) {
          if (error.message.includes('ALREADY_DRAWN')) throw new HttpError(409, 'El sorteo ya se hizo')
          throw error
        }
        break
      }

      case 'drawTurns': {
        if (!group.drawn_at) throw new HttpError(409, 'Primero haz el sorteo de amigo secreto')
        if (group.turns_drawn_at) throw new HttpError(409, 'El sorteo del pino ya se hizo')
        if (!turnsAvailable(group)) throw new HttpError(409, 'El sorteo del pino se habilita el día del intercambio')
        const { data: people } = await db().from('participants').select('id').eq('group_id', group.id).then(check)
        const { error } = await db().rpc('apply_turns', { p_group: group.id, p_order: shuffle(people!.map((p) => p.id)) })
        if (error) {
          if (error.message.includes('TURNS_NOT_ALLOWED')) throw new HttpError(409, 'El sorteo del pino ya se hizo')
          throw error
        }
        break
      }

      case 'finish': {
        if (!group.turns_drawn_at) throw new HttpError(409, 'Primero haz el sorteo del pino')
        await db().from('groups').update({ finished_at: new Date().toISOString() }).eq('id', group.id).then(check)
        break
      }

      case 'uploadPhoto': {
        if (!group.finished_at) throw new HttpError(409, 'La foto se sube al finalizar el intercambio')
        const m = /^data:(image\/(jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(body.dataUrl ?? ''))
        if (!m) throw new HttpError(400, 'La foto debe ser JPG, PNG o WEBP')
        const bytes = Buffer.from(m[3], 'base64')
        if (bytes.length > 4 * 1024 * 1024) throw new HttpError(413, 'La foto es demasiado grande (máx. 4 MB)')
        const path = `${group.id}/familia-${Date.now()}.${m[2] === 'jpeg' ? 'jpg' : m[2]}`
        const { error } = await db().storage.from(PHOTO_BUCKET).upload(path, bytes, { contentType: m[1] })
        if (error) throw error
        await db().from('groups').update({ photo_path: path, photo_uploaded_at: new Date().toISOString() }).eq('id', group.id).then(check)
        if (group.photo_path) await db().storage.from(PHOTO_BUCKET).remove([group.photo_path])
        break
      }

      case 'setEventDate': {
        if (group.turns_drawn_at) throw new HttpError(409, 'El sorteo del pino ya se hizo')
        const d = cleanText(body.eventDate, 10, 'Fecha')
        if (d && !/^\d{4}-\d{2}-\d{2}$/.test(d)) throw new HttpError(400, 'Fecha inválida')
        await db().from('groups').update({ event_date: d }).eq('id', group.id).then(check)
        break
      }

      case 'setMaxPrice': {
        if (group.finished_at) throw new HttpError(409, 'El intercambio ya finalizó')
        const maxPrice = Number(body.maxPrice)
        if (!Number.isFinite(maxPrice) || maxPrice <= 0 || maxPrice > 100_000) throw new HttpError(400, 'Monto máximo inválido')
        // No dejar opciones ya registradas por encima del nuevo tope
        const { data: top } = await db()
          .from('gift_options')
          .select('price')
          .eq('group_id', group.id)
          .order('price', { ascending: false })
          .limit(1)
          .then(check)
        const highest = top?.[0] ? Number(top[0].price) : 0
        if (maxPrice < highest) {
          throw new HttpError(409, `Ya hay una opción de regalo de $${highest}. El monto máximo no puede ser menor que eso.`)
        }
        await db().from('groups').update({ max_price: maxPrice }).eq('id', group.id).then(check)
        break
      }

      case 'reset': {
        if (group.finished_at) throw new HttpError(409, 'El intercambio ya finalizó')
        await db().from('participants').update({ assigned_to_id: null, viewed_at: null, turn_order: null }).eq('group_id', group.id).then(check)
        await db().from('gift_options').update({ chosen: false }).eq('group_id', group.id).then(check)
        await db().from('groups').update({ drawn_at: null, turns_drawn_at: null }).eq('id', group.id).then(check)
        break
      }

      case 'addParticipant': {
        requireNotDrawn(group)
        const invalid = validatePerson(body)
        if (invalid) throw new HttpError(400, invalid)
        const p = normalizePerson(body)
        const { error } = await db()
          .from('participants')
          .insert({ group_id: group.id, first_name: p.firstName, last_name: p.lastName, nickname: p.nickname, token: newToken() })
        if (error) {
          if (error.code === '23505') throw new HttpError(409, duplicateMessage(displayName(p)))
          throw error
        }
        break
      }

      case 'removeParticipant': {
        requireNotDrawn(group)
        await db().from('participants').delete().eq('group_id', group.id).eq('id', String(body.participantId)).then(check)
        break
      }

      case 'setExclusions': {
        requireNotDrawn(group)
        if (!Array.isArray(body.exclusions)) throw new HttpError(400, 'Exclusiones inválidas')
        const { data: people } = await db().from('participants').select('id').eq('group_id', group.id).then(check)
        const valid = new Set(people!.map((p) => p.id))
        const rows = body.exclusions
          .filter((e) => valid.has(e.a) && valid.has(e.b) && e.a !== e.b)
          .map((e) => ({ group_id: group.id, a_id: e.a, b_id: e.b }))
        await db().from('exclusions').delete().eq('group_id', group.id).then(check)
        if (rows.length) await db().from('exclusions').upsert(rows, { ignoreDuplicates: true }).then(check)
        break
      }

      default:
        throw new HttpError(400, 'Acción desconocida')
    }

    return buildView(await loadGroupAsAdmin(group.id, group.admin_token))
  },
})
