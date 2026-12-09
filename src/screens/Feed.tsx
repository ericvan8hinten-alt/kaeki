import { useMemo, useState } from 'react'
import type { Ctx } from '../App'
import { score10 } from '../lib/api'
import { PostCard } from '../components/PostCard'
import { Icon, ICONS } from '../components/ui'

export type Filter = 'all' | 'artwork' | 'top' | 'fav'
const TITLES: Record<Filter, string> = { all: 'Entdecken', artwork: 'Artwork', top: 'Top bewertet', fav: 'Favoriten' }

export function Feed({ ctx, filter }: { ctx: Ctx; filter: Filter }) {
  const [q, setQ] = useState('')
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    let l = ctx.posts.filter((p) => {
      if (filter === 'artwork' && p.cat !== 'artwork') return false
      if (filter === 'fav' && !ctx.mine.favs.has(p.id)) return false
      if (s && !(p.title + ' ' + p.username).toLowerCase().includes(s)) return false
      return true
    })
    if (filter === 'top') l = [...l].sort((a, b) => score10(b) - score10(a))
    return l
  }, [ctx.posts, ctx.mine.favs, filter, q])

  return (
    <>
      <div className="col" style={{ padding: 'calc(env(safe-area-inset-top) + 24px) 20px 12px', gap: 12 }}>
        <div className="between">
          <span className="h1" style={{ fontSize: 26 }}>{TITLES[filter]}</span>
          <button onClick={() => ctx.setBlur(!ctx.blur)} className="row" style={{ height: 38, padding: '0 12px', border: 0, borderRadius: 19, background: 'var(--sand)', fontSize: 13, fontWeight: 700, gap: 6 }} aria-pressed={ctx.blur}>
            <Icon d={ICONS.eye} size={18} /> {ctx.blur ? 'Unschärfe an' : 'Unschärfe aus'}
          </button>
        </div>
        <label className="row" style={{ height: 50, borderRadius: 25, background: 'var(--sand)', padding: '0 18px' }}>
          <Icon d={ICONS.search} size={20} color="#6B5240" />
          <span className="sr">Suche</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Suche etwas Besonderes" style={{ flex: 1, minWidth: 0, border: 0, background: 'transparent', fontSize: 16, outline: 'none' }} />
        </label>
        <div className="row" style={{ gap: 8, overflowX: 'auto' }}>
          {(Object.keys(TITLES) as Filter[]).map((f) => (
            <button key={f} className={`chip${filter === f ? ' on' : ''}`} onClick={() => ctx.setFilter(f)}>{f === 'all' ? 'Alle' : TITLES[f]}</button>
          ))}
        </div>
      </div>
      <div className="scroll" style={{ padding: '6px 20px 120px' }}>
        {!list.length && (
          <p className="sub" style={{ textAlign: 'center', margin: '24px 0', fontSize: 15 }}>
            {filter === 'fav' ? 'Noch keine Favoriten. Tippe auf das Herz bei einem Beitrag.' : 'Nichts gefunden.'}
          </p>
        )}
        <div className="grid2" style={{ gap: '18px 14px' }}>
          {list.map((p) => (
            <PostCard key={p.id} post={p} veiled={ctx.isVeiled(p.id)} fav={ctx.mine.favs.has(p.id)}
              onReveal={() => ctx.reveal(p.id)} onOpen={() => ctx.open(p.id)} onFav={() => ctx.toggleFav(p.id)} />
          ))}
        </div>
      </div>
    </>
  )
}
