import { db } from './supabase.js'
import { HttpError, safeEqual } from './http.js'
import type { GroupInfo } from './types.js'

export const PHOTO_BUCKET = 'family-photos'
/** La foto familiar se elimina 7 días después de subirse. */
export const PHOTO_TTL_MS = 7 * 24 * 60 * 60 * 1000

export interface GroupRow {
  id: string
  name: string
  event_date: string | null
  max_price: number | string
  message: string | null
  admin_token: string
  drawn_at: string | null
  turns_drawn_at: string | null
  finished_at: string | null
  photo_path: string | null
  photo_uploaded_at: string | null
}

/** Fecha de hoy (YYYY-MM-DD) en México. */
export const todayInMexico = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' })

export const turnsAvailable = (g: GroupRow) => !g.event_date || todayInMexico() >= g.event_date

export async function toGroupInfo(g: GroupRow): Promise<GroupInfo> {
  let photoUrl: string | null = null
  let photoDownloadUrl: string | null = null
  let photoExpiresAt: string | null = null
  const uploaded = g.photo_uploaded_at ? new Date(g.photo_uploaded_at).getTime() : null
  // Doble seguro: aunque el cron de limpieza no haya corrido, una foto vencida ya no se muestra
  if (g.photo_path && uploaded && Date.now() < uploaded + PHOTO_TTL_MS) {
    photoExpiresAt = new Date(uploaded + PHOTO_TTL_MS).toISOString()
    const bucket = db().storage.from(PHOTO_BUCKET)
    const [view, download] = await Promise.all([
      bucket.createSignedUrl(g.photo_path, 60 * 60 * 6),
      bucket.createSignedUrl(g.photo_path, 60 * 60 * 6, { download: 'foto-familiar-navidad.jpg' }),
    ])
    photoUrl = view.data?.signedUrl ?? null
    photoDownloadUrl = download.data?.signedUrl ?? null
  }
  return {
    id: g.id,
    name: g.name,
    eventDate: g.event_date,
    maxPrice: Number(g.max_price),
    message: g.message,
    drawn: !!g.drawn_at,
    turnsDrawn: !!g.turns_drawn_at,
    turnsAvailable: turnsAvailable(g),
    finished: !!g.finished_at,
    photoUrl,
    photoDownloadUrl,
    photoExpiresAt,
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const isUuid = (s: unknown): s is string => typeof s === 'string' && UUID_RE.test(s)

/** Carga el grupo y verifica el token de administrador. */
export async function loadGroupAsAdmin(id: string, token: string): Promise<GroupRow> {
  if (!isUuid(id)) throw new HttpError(404, 'Intercambio no encontrado')
  const { data, error } = await db().from('groups').select('*').eq('id', id).maybeSingle<GroupRow>()
  if (error) throw error
  if (!data || !safeEqual(data.admin_token, token)) throw new HttpError(404, 'Intercambio no encontrado')
  return data
}
