import type { AdminAction, AdminView, CreateGroupBody, CreateGroupResponse, GiftOptionInput, MeView } from '../../api/_lib/types'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? `Error ${res.status}`)
  return data as T
}

const q = (params: Record<string, string>) => new URLSearchParams(params).toString()

export const api = {
  createGroup: (body: CreateGroupBody) =>
    request<CreateGroupResponse>('/api/groups', { method: 'POST', body: JSON.stringify(body) }),

  getAdmin: (id: string, token: string) => request<AdminView>(`/api/admin?${q({ id, token })}`),

  adminAction: (id: string, token: string, action: AdminAction) =>
    request<AdminView>(`/api/admin?${q({ id, token })}`, { method: 'POST', body: JSON.stringify(action) }),

  getMe: (token: string) => request<MeView>(`/api/me?${q({ token })}`),

  saveOptions: (token: string, options: GiftOptionInput[]) =>
    request<{ ok: true }>(`/api/me?${q({ token })}`, { method: 'PUT', body: JSON.stringify({ options }) }),

  chooseOption: (token: string, optionId: string, chosen: boolean) =>
    request<{ ok: true }>(`/api/me?${q({ token })}`, { method: 'POST', body: JSON.stringify({ action: 'choose', optionId, chosen }) }),
}

// Recordar en este navegador los intercambios que organizo
const KEY = 'intercambios-organizados'
export interface SavedGroup { id: string; token: string; name: string }

export const savedGroups = {
  list: (): SavedGroup[] => {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? '[]')
    } catch {
      return []
    }
  },
  add(g: SavedGroup) {
    localStorage.setItem(KEY, JSON.stringify([g, ...this.list().filter((x) => x.id !== g.id)]))
  },
  remove(id: string) {
    localStorage.setItem(KEY, JSON.stringify(this.list().filter((x) => x.id !== id)))
  },
}
