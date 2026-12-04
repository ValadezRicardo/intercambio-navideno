import { randomInt } from 'node:crypto'

/**
 * Sorteo: asigna a cada persona alguien a quien regalar.
 * - Nadie se regala a sí mismo.
 * - Se respetan las exclusiones (en ambos sentidos).
 * - Si se puede, se evita que dos personas se regalen mutuamente (A→B y B→A).
 * Usa backtracking aleatorio: con familias de tamaño normal es instantáneo.
 */
export function drawAssignments(
  ids: string[],
  exclusions: Array<[string, string]>,
): Map<string, string> | null {
  if (ids.length < 3) return null

  const blocked = new Set<string>()
  for (const [a, b] of exclusions) {
    blocked.add(`${a}|${b}`)
    blocked.add(`${b}|${a}`)
  }

  const attempt = (avoidMutual: boolean): Map<string, string> | null => {
    const givers = shuffle(ids)
    const result = new Map<string, string>()
    const taken = new Set<string>()
    let steps = 0

    const solve = (i: number): boolean => {
      if (++steps > 200_000) return false
      if (i === givers.length) return true
      const giver = givers[i]
      for (const receiver of shuffle(ids)) {
        if (receiver === giver || taken.has(receiver) || blocked.has(`${giver}|${receiver}`)) continue
        if (avoidMutual && result.get(receiver) === giver) continue
        result.set(giver, receiver)
        taken.add(receiver)
        if (solve(i + 1)) return true
        result.delete(giver)
        taken.delete(receiver)
      }
      return false
    }

    return solve(0) ? result : null
  }

  return (ids.length > 3 ? attempt(true) : null) ?? attempt(false)
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
