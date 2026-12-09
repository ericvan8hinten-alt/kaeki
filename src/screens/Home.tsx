import { useEffect, useMemo, useState } from 'react'
import type { Ctx } from '../App'
import { imageUrl, score10 } from '../lib/api'
import { ART_STYLES, fmtDe } from '../lib/constants'
import { dayNumber, MEDALS, topUsers } from '../lib/derive'
import { supabase } from '../lib/supabase'
import { PostCard } from '../components/PostCard'
import { Avatar, Icon, ICONS } from '../components/ui'

export function Home({ ctx, loading }: { ctx: Ctx; loading: boolean }) {
  const { posts } = ctx
  const [offset, setOffset] = useState(0)
  const [members, setMembers] = useState<number | null>(null)

  useEffect(() => {
    supabase.from('profiles').select('id', { count: 'exact', head: true }).then(({ count }) => setMembers(count ?? null))
  }, [])

  const arts = useMemo(() => posts.filter((p) => p.cat === 'artwork').sort((a, b) => a.id - b.id), [posts])
  const day = dayNumber(offset)
  const hero = arts.length ? arts[((day % arts.length) + arts.length) % arts.length] : null
  const style = ART_STYLES[((day % 4) + 4) % 4]
  const dayLabel = offset === 0 ? 'Heute' : offset === -1 ? 'Gestern' : offset < 0 ? `vor ${-offset} Tagen` : offset === 1 ? 'Morgen' : `in ${offset} Tagen`

  const votes = posts.reduce((a, p) => a + p.votes, 0)
  const comments = posts.reduce((a, p) => a + p.comment_count, 0)
  const stats = [
    { icon: ICONS.user, label: 'Käker', value: members ?? '–', sub: 'Mitglieder' },
    { icon: ICONS.camera, label: 'Beiträge', value: posts.length, sub: `${arts.length} Artworks` },
    { icon: ICONS.star, label: 'Bewertungen', value: votes, sub: 'insgesamt' },
    { icon: ICONS.chat, label: 'Kommentare', value: comments, sub: 'insgesamt' },
  ]
  const top = topUsers(posts).slice(0, 10)

  return (
    <div className="scroll" style={{ paddingBottom: 110 }}>
      <div className="hero-head">
        <div className="row">
          <img src={import.meta.env.BASE_URL + 'icon.svg'} width={38} height={38} alt="" style={{ borderRadius: 10 }} />
          <span className="display" style={{ fontSize: 36, fontWeight: 700, letterSpacing: 2 }}>KÄKI</span>
        </div>
        <div className="row">
          <button onClick={() => { ctx.setFilter('all'); ctx.go({ name: 'feed' }) }} className="row" style={{ flex: 1, height: 52, border: 0, borderRadius: 16, background: '#fff', padding: '0 16px', color: '#6B5240', fontSize: 16 }}>
            <Icon d={ICONS.search} size={22} color="#6B5240" /> Suchen
          </button>
          <button className="icon-btn" onClick={() => ctx.go({ name: 'upload' })} aria-label="Foto aufnehmen" style={{ width: 52, height: 52, borderRadius: 16, background: '#fff' }}>
            <Icon d={ICONS.camera} />
          </button>
        </div>
      </div>

      <section className="col" style={{ padding: '22px 20px 0', gap: 12 }}>
        <div className="between">
          <span className="col"><span className="h2">Artwork des Tages</span><span className="sub">{dayLabel} · Stil: {style.label}</span></span>
          <span className="row" style={{ gap: 6 }}>
            <button className="icon-btn" style={{ background: 'var(--sand)', width: 40, height: 40 }} onClick={() => setOffset(offset - 1)} aria-label="Vorheriger Tag"><Icon d={ICONS.back} size={18} width={2.4} /></button>
            <button className="icon-btn" style={{ background: 'var(--sand)', width: 40, height: 40 }} onClick={() => setOffset(offset + 1)} aria-label="Nächster Tag"><Icon d={ICONS.next} size={18} width={2.4} /></button>
          </span>
        </div>
        {hero ? (
          <button onClick={() => ctx.open(hero.id)} style={{ height: 240, border: 0, borderRadius: 24, background: style.bg, position: 'relative', overflow: 'hidden', padding: 0 }}>
            <img src={imageUrl(hero.image_path)} alt={hero.title} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: style.filter, mixBlendMode: style.label === 'Monochrom' ? 'multiply' : 'normal' }} />
            <span style={{ position: 'absolute', left: 14, top: 14, background: '#fff', borderRadius: 12, padding: '5px 10px', fontSize: 12, fontWeight: 800, letterSpacing: 1 }}>ARTWORK</span>
            <span className="between" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '14px 16px', background: 'rgba(28,18,11,.72)', color: '#fff', textAlign: 'left' }}>
              <span className="col"><span className="display" style={{ fontSize: 18, fontWeight: 600 }}>{hero.title}</span><span style={{ fontSize: 13 }}>von {hero.username}</span></span>
              <span className="display" style={{ fontSize: 22, fontWeight: 700 }}>{hero.votes ? fmtDe(score10(hero)) : '–'}</span>
            </span>
          </button>
        ) : (
          <button onClick={() => ctx.go({ name: 'upload' })} className="card col" style={{ border: '3px dashed #D9BF9C', background: '#FBF1E3', height: 160, alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <strong>Noch kein Artwork</strong><span className="sub">Lade das erste hoch, es erscheint dann hier.</span>
          </button>
        )}
      </section>

      <section className="col" style={{ paddingTop: 26, gap: 12 }}>
        <span className="h2" style={{ padding: '0 20px' }}>App-Statistik</span>
        <div className="hscroll">
          {stats.map((s) => (
            <div key={s.label} className="stat">
              <Icon d={s.icon} size={26} color="#C47A2C" />
              <span style={{ fontSize: 14 }}>{s.label}</span>
              <span className="display" style={{ fontSize: 26, fontWeight: 700 }}>{s.value}</span>
              <span style={{ alignSelf: 'flex-start', background: 'var(--green-bg)', color: 'var(--green)', borderRadius: 8, padding: '2px 8px', fontSize: 12, fontWeight: 700 }}>{s.sub}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="col" style={{ paddingTop: 26, gap: 12 }}>
        <div className="between" style={{ padding: '0 20px' }}>
          <span className="col"><span className="h2">Top-Käker</span><span className="sub">nach Ø-Score ihrer Beiträge</span></span>
          <button className="pill" onClick={() => ctx.go({ name: 'ranks' })}>Alle</button>
        </div>
        {top.length ? (
          <div className="hscroll">
            {top.map((u, i) => (
              <div key={u.id} className="col" style={{ flex: 'none', width: 140, height: 170, borderRadius: 20, background: 'var(--sand)', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                <span style={{ position: 'relative' }}>
                  <span className="avatar display" style={{ width: 84, height: 84, background: '#fff', fontSize: 30 }}>{u.name.charAt(0).toUpperCase()}</span>
                  <span style={{ position: 'absolute', right: -6, bottom: -4, width: 34, height: 34, borderRadius: 17, background: MEDALS[i] ?? '#E6D6C0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, border: '3px solid var(--sand)' }}>{i + 1}</span>
                </span>
                <span className="ellipsis" style={{ fontSize: 15, fontWeight: 700, maxWidth: 120 }}>{u.name}</span>
              </div>
            ))}
          </div>
        ) : <p className="sub" style={{ padding: '0 20px', margin: 0 }}>Sobald Beiträge bewertet sind, erscheinen hier die Besten.</p>}
      </section>

      <section className="col" style={{ padding: '26px 20px 0', gap: 12 }}>
        <div className="between">
          <span className="h2">Neueste Beiträge</span>
          <button className="pill" onClick={() => { ctx.setFilter('all'); ctx.go({ name: 'feed' }) }}>Alle</button>
        </div>
        {loading && !posts.length && <p className="sub">Lädt …</p>}
        {!loading && !posts.length && (
          <div className="card col" style={{ alignItems: 'center', gap: 10, padding: 20 }}>
            <Avatar name="K" size={44} />
            <strong>Noch ist hier nichts los.</strong>
            <span className="sub" style={{ textAlign: 'center' }}>Tippe auf ＋ und lade den ersten Beitrag hoch.</span>
          </div>
        )}
        <div className="grid2" style={{ gap: '16px 14px' }}>
          {posts.slice(0, 4).map((p) => (
            <PostCard key={p.id} post={p} veiled={ctx.isVeiled(p.id)} fav={ctx.mine.favs.has(p.id)}
              onReveal={() => ctx.reveal(p.id)} onOpen={() => ctx.open(p.id)} onFav={() => ctx.toggleFav(p.id)} />
          ))}
        </div>
      </section>
    </div>
  )
}
