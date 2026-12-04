import { HttpError } from './http.js'
import { isUuid } from './groups.js'
import type { GiftOptionInput } from './types.js'

export const MAX_OPTIONS = 3

/** Valida las opciones de regalo que manda un participante. */
export function parseOptions(input: unknown, maxPrice: number): GiftOptionInput[] {
  if (!Array.isArray(input)) throw new HttpError(400, 'Opciones inválidas')
  if (input.length > MAX_OPTIONS) throw new HttpError(400, `Máximo ${MAX_OPTIONS} opciones de regalo`)

  return input.map((raw, i) => {
    const n = i + 1
    const o = (raw ?? {}) as Record<string, unknown>
    const title = typeof o.title === 'string' ? o.title.trim() : ''
    if (!title) throw new HttpError(400, `Opción ${n}: escribe qué regalo es`)
    if (title.length > 120) throw new HttpError(400, `Opción ${n}: la descripción es muy larga (máx. 120)`)

    const price = typeof o.price === 'number' ? o.price : Number(o.price)
    if (!Number.isFinite(price) || price <= 0) throw new HttpError(400, `Opción ${n}: el costo debe ser mayor a 0`)
    if (price > maxPrice) throw new HttpError(400, `Opción ${n}: el costo no puede superar $${maxPrice}`)

    const url = typeof o.url === 'string' ? o.url.trim() : ''
    let parsed: URL
    try {
      parsed = new URL(url)
    } catch {
      throw new HttpError(400, `Opción ${n}: el link de compra no es válido`)
    }
    if (!/^https?:$/.test(parsed.protocol) || url.length > 1000) throw new HttpError(400, `Opción ${n}: el link debe empezar con http(s)://`)

    return { id: isUuid(o.id) ? o.id : undefined, title, price: Math.round(price * 100) / 100, url }
  })
}
