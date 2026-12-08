// Tipos compartidos entre la API y el frontend (solo tipos).
import type { PersonName } from './names.js'
export type { PersonName }

export interface GroupInfo {
  id: string
  name: string
  eventDate: string | null
  maxPrice: number
  message: string | null
  /** Ya se hizo el sorteo de amigo secreto */
  drawn: boolean
  /** Ya se hizo el sorteo del pino (orden de turnos) */
  turnsDrawn: boolean
  /** Hoy es (o ya pasó) la fecha del intercambio: se puede hacer el sorteo del pino */
  turnsAvailable: boolean
  finished: boolean
  photoUrl: string | null
  /** Misma foto, pero el navegador la descarga en vez de abrirla */
  photoDownloadUrl: string | null
  /** Cuándo se elimina la foto (ISO) */
  photoExpiresAt: string | null
}

export interface GiftOption {
  id: string
  position: number
  title: string
  price: number
  url: string
}

export interface GiftOptionInput {
  id?: string
  title: string
  price: number
  url: string
}

export interface TurnEntry {
  position: number
  name: string
  isMe?: boolean
}

export interface CreateGroupBody {
  name: string
  eventDate?: string | null
  maxPrice?: number
  message?: string | null
  participants: PersonName[]
  /** Parejas (por nombre completo) que no pueden regalarse entre sí */
  exclusions?: [string, string][]
}

export interface CreateGroupResponse {
  groupId: string
  adminToken: string
}

export interface AdminParticipant {
  id: string
  name: string
  firstName: string
  nickname: string | null
  token: string
  viewed: boolean
  optionsCount: number
  /** Su amigo secreto ya marcó qué le va a regalar (no revela quién es) */
  giftChosen: boolean
  turnOrder: number | null
}

export interface AdminView {
  group: GroupInfo
  participants: AdminParticipant[]
  exclusions: { a: string; b: string }[]
}

export type AdminAction =
  | { action: 'draw' }
  | { action: 'reset' }
  | { action: 'drawTurns' }
  | { action: 'finish' }
  | { action: 'uploadPhoto'; dataUrl: string }
  | { action: 'setEventDate'; eventDate: string | null }
  | { action: 'setMaxPrice'; maxPrice: number }
  | ({ action: 'addParticipant' } & PersonName)
  | { action: 'removeParticipant'; participantId: string }
  | { action: 'setExclusions'; exclusions: { a: string; b: string }[] }

export interface MeView {
  group: GroupInfo
  me: { name: string; firstName: string; nickname: string | null; options: GiftOption[] }
  giftee: { name: string; options: (GiftOption & { chosen: boolean })[] } | null
  turnOrder: TurnEntry[] | null
  progress: { total: number; withOptions: number }
}

export type MeAction = { action: 'choose'; optionId: string; chosen: boolean }
