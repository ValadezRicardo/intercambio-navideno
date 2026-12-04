import type { VercelRequest, VercelResponse } from '@vercel/node'
import { db } from './_lib/supabase.js'
import { safeEqual } from './_lib/http.js'
import { PHOTO_BUCKET, PHOTO_TTL_MS } from './_lib/groups.js'

/**
 * GET /api/cleanup — elimina las fotos familiares con más de 7 días.
 * Lo ejecuta el cron diario de Vercel (vercel.json), que manda
 * "Authorization: Bearer <CRON_SECRET>". Nadie más puede llamarlo.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store')
  const secret = process.env.CRON_SECRET
  if (!secret || !safeEqual(req.headers.authorization ?? '', `Bearer ${secret}`)) {
    return res.status(401).json({ error: 'No autorizado' })
  }

  try {
    const cutoff = new Date(Date.now() - PHOTO_TTL_MS).toISOString()
    const { data: expired, error } = await db()
      .from('groups')
      .select('id, photo_path')
      .not('photo_path', 'is', null)
      .lt('photo_uploaded_at', cutoff)
    if (error) throw error

    let deleted = 0
    for (const g of expired) {
      // Borra todo lo de la carpeta del grupo (incluye fotos reemplazadas que hubieran quedado)
      const { data: files, error: lErr } = await db().storage.from(PHOTO_BUCKET).list(g.id)
      if (lErr) throw lErr
      const paths = [...new Set([g.photo_path as string, ...files.map((f) => `${g.id}/${f.name}`)])]
      const { error: rErr } = await db().storage.from(PHOTO_BUCKET).remove(paths)
      if (rErr) throw rErr
      const { error: uErr } = await db().from('groups').update({ photo_path: null, photo_uploaded_at: null }).eq('id', g.id)
      if (uErr) throw uErr
      deleted++
    }
    console.log(`cleanup: ${deleted} foto(s) eliminada(s)`)
    return res.status(200).json({ deleted })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Error en la limpieza' })
  }
}
