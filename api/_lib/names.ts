// Nombres de integrantes: Nombre + Apellidos (obligatorios) + Apodo (opcional).
// Sin imports: lo usan la API y el frontend.

export interface PersonName {
  firstName: string
  lastName: string
  nickname?: string | null
}

export const NAME_LIMITS = { firstName: 40, lastName: 60, nickname: 30 } as const

const clean = (s: unknown) => (typeof s === 'string' ? s.trim().replace(/\s+/g, ' ') : '')

/** Igual que la columna generada `participants.name` en la base de datos. */
export function displayName(p: PersonName): string {
  const base = `${clean(p.firstName)} ${clean(p.lastName)}`.trim()
  const nick = clean(p.nickname)
  return nick ? `${base} (${nick})` : base
}

export const nameKey = (p: PersonName) => displayName(p).toLocaleLowerCase('es')

/** Devuelve el error de validación (en español) o null si es válido. */
export function validatePerson(p: Partial<PersonName> | null | undefined): string | null {
  const first = clean(p?.firstName)
  const last = clean(p?.lastName)
  const nick = clean(p?.nickname)
  if (!first) return 'Escribe el nombre'
  if (!last) return `Escribe los apellidos de ${first}`
  if (first.length > NAME_LIMITS.firstName) return `El nombre es muy largo (máx. ${NAME_LIMITS.firstName})`
  if (last.length > NAME_LIMITS.lastName) return `Los apellidos son muy largos (máx. ${NAME_LIMITS.lastName})`
  if (nick.length > NAME_LIMITS.nickname) return `El apodo es muy largo (máx. ${NAME_LIMITS.nickname})`
  return null
}

export function normalizePerson(p: Partial<PersonName>): PersonName {
  const nick = clean(p.nickname)
  return { firstName: clean(p.firstName), lastName: clean(p.lastName), nickname: nick || null }
}

/** Mensaje cuando un integrante ya está registrado en el intercambio. */
export const duplicateMessage = (name: string) =>
  `"${name}" ya está registrado. Para distinguirlos, escribe su nombre completo (con segundo nombre o ambos apellidos) o agrégale un apodo.`
