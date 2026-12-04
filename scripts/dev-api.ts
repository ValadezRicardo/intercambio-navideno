/**
 * Servidor local que imita las Serverless Functions de Vercel.
 * Mapea /api/<nombre> → api/<nombre>.ts (mismo contrato que en producción).
 * En Vercel no se usa: allí cada archivo de /api es una función.
 */
import { createServer, type ServerResponse } from 'node:http'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import groups from '../api/groups.js'
import admin from '../api/admin.js'
import me from '../api/me.js'

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.warn('⚠️  Faltan variables en .env (copia .env.example a .env y llénalo)')
}

const routes: Record<string, (req: VercelRequest, res: VercelResponse) => unknown> = { groups, admin, me }
const PORT = Number(process.env.API_PORT ?? 8787)

createServer(async (rawReq, rawRes) => {
  const url = new URL(rawReq.url ?? '/', `http://${rawReq.headers.host}`)
  const handler = routes[url.pathname.replace(/^\/api\//, '').replace(/\/$/, '')]

  const res = rawRes as ServerResponse & VercelResponse
  res.status = (code: number) => ((res.statusCode = code), res)
  res.json = (data: unknown) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify(data))
    return res
  }
  if (!handler) return res.status(404).json({ error: 'No encontrado' })

  const chunks: Buffer[] = []
  for await (const c of rawReq) chunks.push(c as Buffer)
  const raw = Buffer.concat(chunks).toString('utf8')
  let body: unknown = undefined
  try {
    body = raw ? JSON.parse(raw) : undefined
  } catch {
    return res.status(400).json({ error: 'JSON inválido' })
  }

  const req = Object.assign(rawReq, {
    query: Object.fromEntries(url.searchParams),
    body,
    cookies: {},
  }) as VercelRequest

  await handler(req, res)
  console.log(`${rawReq.method} ${url.pathname} → ${res.statusCode}`)
}).listen(PORT, () => console.log(`API local en http://localhost:${PORT}`))
