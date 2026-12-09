import type { Post } from './api'
import { score10 } from './api'

export type TopUser = { id: string; name: string; n: number; avg: number }

export function topUsers(posts: Post[]): TopUser[] {
  const m = new Map<string, TopUser & { sum: number }>()
  for (const p of posts) {
    if (!p.votes) continue
    const u = m.get(p.user_id) ?? { id: p.user_id, name: p.username, n: 0, avg: 0, sum: 0 }
    u.n++
    u.sum += score10(p)
    m.set(p.user_id, u)
  }
  return [...m.values()].map((u) => ({ id: u.id, name: u.name, n: u.n, avg: u.sum / u.n })).sort((a, b) => b.avg - a.avg)
}

export const dayNumber = (offset = 0) => {
  const d = new Date()
  return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000)) + offset
}

export const MEDALS = ['#E8A93B', '#BDB5AB', '#C98A5A']
