import { randomBytes, timingSafeEqual } from 'node:crypto'
import type { VercelRequest, VercelResponse } from '@vercel/node'

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

export const newToken = () => randomBytes(18).toString('base64url')

export function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a)
  const bb = Buffer.from(b)
  return ba.length === bb.length && timingSafeEqual(ba, bb)
}

export function queryParam(req: VercelRequest, key: string): string {
  const v = req.query[key]
  const s = Array.isArray(v) ? v[0] : v
  if (!s) throw new HttpError(400, `Falta el parámetro "${key}"`)
  return s
}

export function cleanText(v: unknown, max: number, field: string, required = false): string | null {
  if (v === undefined || v === null || v === '') {
    if (required) throw new HttpError(400, `"${field}" es obligatorio`)
    return null
  }
  if (typeof v !== 'string') throw new HttpError(400, `"${field}" debe ser texto`)
  const s = v.trim()
  if (required && !s) throw new HttpError(400, `"${field}" es obligatorio`)
  if (s.length > max) throw new HttpError(400, `"${field}" es demasiado largo (máx. ${max})`)
  return s || null
}

type Handler = (req: VercelRequest, res: VercelResponse) => Promise<unknown>

/** Envuelve un handler: errores → JSON, sin caché. */
export function route(methods: Record<string, Handler>) {
  return async (req: VercelRequest, res: VercelResponse) => {
    res.setHeader('Cache-Control', 'no-store')
    const fn = methods[req.method ?? 'GET']
    if (!fn) {
      res.setHeader('Allow', Object.keys(methods).join(', '))
      return res.status(405).json({ error: 'Método no permitido' })
    }
    try {
      const data = await fn(req, res)
      if (!res.headersSent) res.status(200).json(data ?? { ok: true })
    } catch (err) {
      if (err instanceof HttpError) return res.status(err.status).json({ error: err.message })
      console.error(err)
      res.status(500).json({ error: 'Error interno del servidor' })
    }
  }
}
