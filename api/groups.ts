import type { VercelRequest } from '@vercel/node'
import { db } from './_lib/supabase.js'
import { HttpError, cleanText, newToken, route } from './_lib/http.js'
import { displayName, duplicateMessage, nameKey, normalizePerson, validatePerson } from './_lib/names.js'
import type { CreateGroupBody, CreateGroupResponse } from './_lib/types.js'

const MAX_PARTICIPANTS = 60

// POST /api/groups → crea un intercambio con sus participantes
export default route({
  async POST(req: VercelRequest): Promise<CreateGroupResponse> {
    const body = (req.body ?? {}) as Partial<CreateGroupBody>
    const name = cleanText(body.name, 100, 'Nombre del intercambio', true)!
    const maxPrice = body.maxPrice === undefined || body.maxPrice === null ? 500 : Number(body.maxPrice)
    if (!Number.isFinite(maxPrice) || maxPrice <= 0 || maxPrice > 100_000) throw new HttpError(400, 'Monto máximo inválido')
    const message = cleanText(body.message, 500, 'Mensaje')
    const eventDate = cleanText(body.eventDate, 10, 'Fecha')
    if (eventDate && !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) throw new HttpError(400, 'Fecha inválida')

    if (!Array.isArray(body.participants)) throw new HttpError(400, 'Faltan participantes')
    const persons = body.participants.map((p, i) => {
      const err = validatePerson(p)
      if (err) throw new HttpError(400, `Participante ${i + 1}: ${err}`)
      return normalizePerson(p)
    })
    const keys = persons.map(nameKey)
    const dupIndex = keys.findIndex((k, i) => keys.indexOf(k) !== i)
    if (dupIndex >= 0) throw new HttpError(400, duplicateMessage(displayName(persons[keys.indexOf(keys[dupIndex])])))
    const names = persons
    if (names.length < 3) throw new HttpError(400, 'Se necesitan al menos 3 participantes')
    if (names.length > MAX_PARTICIPANTS) throw new HttpError(400, `Máximo ${MAX_PARTICIPANTS} participantes`)

    const adminToken = newToken()
    const { data: group, error } = await db()
      .from('groups')
      .insert({ name, max_price: maxPrice, message, event_date: eventDate, admin_token: adminToken })
      .select('id')
      .single<{ id: string }>()
    if (error) throw error

    try {
      const { data: people, error: pErr } = await db()
        .from('participants')
        .insert(persons.map((p) => ({ group_id: group.id, first_name: p.firstName, last_name: p.lastName, nickname: p.nickname, token: newToken() })))
        .select('id, name')
      if (pErr) throw pErr

      const idByName = new Map(people.map((p) => [p.name.toLocaleLowerCase('es'), p.id as string]))
      const exclusions = (Array.isArray(body.exclusions) ? body.exclusions : [])
        .map(([a, b]) => [idByName.get(String(a).trim().toLocaleLowerCase('es')), idByName.get(String(b).trim().toLocaleLowerCase('es'))])
        .filter((pair): pair is [string, string] => !!pair[0] && !!pair[1] && pair[0] !== pair[1])
      if (exclusions.length) {
        const { error: eErr } = await db()
          .from('exclusions')
          .upsert(exclusions.map(([a, b]) => ({ group_id: group.id, a_id: a, b_id: b })), { ignoreDuplicates: true })
        if (eErr) throw eErr
      }
    } catch (err) {
      await db().from('groups').delete().eq('id', group.id) // rollback manual (cascade)
      throw err
    }

    return { groupId: group.id, adminToken }
  },
})
