import { useEffect, useState } from 'react'
import type { Ctx } from '../App'
import type { Comment, Post } from '../lib/api'
import { addComment, blockUser, deletePost, imageUrl, loadComments, loadNote, report, score10, setReaction } from '../lib/api'
import { BRISTOL_LABEL, colorOf, fmt1, fmtDe, placeOf, REACTIONS, thickWord, timeAgo } from '../lib/constants'
import { Bar, Icon, ICONS } from '../components/ui'

export function Detail({ ctx, post }: { ctx: Ctx; post: Post }) {
  const [comments, setComments] = useState<Comment[]>([])
  const [note, setNote] = useState('')
  const [text, setText] = useState('')
  const [menu, setMenu] = useState(false)
  const [busy, setBusy] = useState(false)
  const isMine = post.user_id === ctx.userId
  const rated = ctx.mine.rated.has(post.id)
  const myReaction = ctx.mine.reactions.get(post.id) ?? null
  const fav = ctx.mine.favs.has(post.id)

  useEffect(() => {
    loadComments(post.id).then(setComments).catch(() => {})
    loadNote(post.id).then(setNote).catch(() => {})
  }, [post.id, post.comment_count])

  const t = Math.round(post.avg_bristol)
  const facts = [
    { k: 'Form', v: `Typ ${t} · ${BRISTOL_LABEL[t]}` },
    { k: 'Dicke', v: `${thickWord(post.avg_thick)} (${Math.round(post.avg_thick)}/100)` },
    { k: 'Farbe', v: colorOf(post.color).label },
    { k: 'Aggregatzustand', v: post.state },
    { k: 'Geruch', v: post.avg_geruch != null ? `${fmt1(post.avg_geruch)} / 5` : '–' },
    { k: 'Design', v: post.avg_design != null ? `${fmt1(post.avg_design)} / 5` : '–' },
    { k: 'Ort', v: placeOf(post.place).label },
    { k: 'Gesamt', v: post.votes ? `${fmt1(post.avg_overall)} / 5` : '–' },
  ]

  const react = async (kind: string) => {
    const next = myReaction === kind ? null : kind
    try { await setReaction(post.id, ctx.userId, next); await ctx.refresh() } catch (e) { ctx.toast('Fehler: ' + (e as Error).message) }
  }
  const send = async () => {
    const body = text.trim()
    if (!body) return
    setBusy(true)
    try { await addComment(post.id, body); setText(''); setComments(await loadComments(post.id)); ctx.refresh() }
    catch (e) { ctx.toast('Fehler: ' + (e as Error).message) } finally { setBusy(false) }
  }
  const doReport = async () => { setMenu(false); try { await report(post.id); ctx.toast('Danke! Der Beitrag wird geprüft.') } catch (e) { ctx.toast('Fehler: ' + (e as Error).message) } }
  const doBlock = async () => {
    setMenu(false)
    if (!confirm(`${post.username} blockieren? Du siehst dann keine Beiträge mehr von dieser Person.`)) return
    try { await blockUser(post.user_id); await ctx.refresh(); ctx.back(); ctx.toast('Nutzer blockiert') } catch (e) { ctx.toast('Fehler: ' + (e as Error).message) }
  }
  const doDelete = async () => {
    setMenu(false)
    if (!confirm('Diesen Beitrag wirklich löschen?')) return
    try { await deletePost(post); await ctx.refresh(); ctx.back(); ctx.toast('Beitrag gelöscht') } catch (e) { ctx.toast('Fehler: ' + (e as Error).message) }
  }

  return (
    <>
      <Bar title={post.title} onBack={ctx.back}>
        <button className="icon-btn" onClick={() => ctx.toggleFav(post.id)} aria-label={fav ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen'}>
          <Icon d={ICONS.heart} size={22} fill={fav ? '#C2412D' : 'none'} color={fav ? '#C2412D' : '#3B2416'} />
        </button>
        <button className="icon-btn" onClick={() => setMenu(!menu)} aria-label="Weitere Optionen" aria-expanded={menu}>
          <Icon d={ICONS.dots} size={24} width={3.2} />
        </button>
      </Bar>
      {menu && (
        <div className="menu">
          {!isMine && <button onClick={doReport}>Beitrag melden</button>}
          {!isMine && <button onClick={doBlock}>{post.username} blockieren</button>}
          {isMine && <button onClick={doDelete} style={{ color: 'var(--red)' }}>Beitrag löschen</button>}
          <button onClick={() => setMenu(false)}>Abbrechen</button>
        </div>
      )}
      <div className="scroll" onClick={() => menu && setMenu(false)}>
        <div className="pad">
          <div style={{ position: 'relative', borderRadius: 24, overflow: 'hidden', background: 'var(--sand)' }}>
            <img src={imageUrl(post.image_path)} alt={`Typ ${t}, ${BRISTOL_LABEL[t]}`} style={{ width: '100%', maxHeight: 420, objectFit: 'cover', display: 'block' }} />
            {post.cat === 'artwork' && <span className="tag" style={{ top: 12, left: 12, bottom: 'auto', fontSize: 12, padding: '4px 10px' }}>ARTWORK</span>}
          </div>
          <div className="between">
            <span className="sub" style={{ fontSize: 14 }}>von <b style={{ color: '#3B2416' }}>{post.username}</b> · {timeAgo(post.created_at)}</span>
            <span className="row" style={{ gap: 4, alignItems: 'baseline' }}>
              <span className="display" style={{ fontSize: 30, fontWeight: 700, color: '#9A4F1C' }}>{post.votes ? fmtDe(score10(post)) : '–'}</span>
              <span className="sub">/ 10</span>
            </span>
          </div>
          <div className="grid2" style={{ gap: 10 }}>
            {facts.map((f) => (
              <div key={f.k} className="card col" style={{ gap: 2, borderRadius: 16 }}>
                <span className="sub" style={{ fontSize: 12, fontWeight: 700 }}>{f.k}</span>
                <span style={{ fontSize: 14, fontWeight: 800 }}>{f.v}</span>
              </div>
            ))}
          </div>
          <span className="sub" style={{ fontSize: 12, marginTop: -6 }}>Gesamtscore aus {post.votes} {post.votes === 1 ? 'Bewertung' : 'Bewertungen'}</span>
          {note && (
            <div className="col" style={{ border: '2px dashed #D9BF9C', borderRadius: 16, padding: '10px 14px', gap: 2 }}>
              <span className="sub" style={{ fontSize: 12, fontWeight: 800 }}>Deine private Notiz · nur für dich</span>
              <span style={{ fontSize: 14, lineHeight: 1.4, whiteSpace: 'pre-wrap' }}>{note}</span>
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
            {REACTIONS.map((r) => (
              <button key={r.id} onClick={() => react(r.id)} aria-pressed={myReaction === r.id}
                style={{ height: 44, border: `2px solid ${myReaction === r.id ? '#9A4F1C' : '#E6D6C0'}`, borderRadius: 22, background: myReaction === r.id ? 'var(--sel)' : '#fff', fontSize: 13, fontWeight: 800 }}>
                {r.label} · {post[r.id]}
              </button>
            ))}
          </div>
          {rated ? (
            <div className="row" style={{ height: 52, borderRadius: 26, background: 'var(--green-bg)', color: 'var(--green)', fontWeight: 800, justifyContent: 'center' }}>
              {isMine ? 'Deine Selbsteinschätzung ist gespeichert' : 'Du hast diesen Beitrag bewertet'}
            </div>
          ) : (
            <button className="btn" onClick={() => ctx.go({ name: 'rate', id: post.id })}>Jetzt bewerten</button>
          )}
          <span className="h2" style={{ fontSize: 20, marginTop: 6 }}>Kommentare</span>
          {comments.map((c) => (
            <div key={c.id} className="card col" style={{ gap: 2, borderRadius: 16 }}>
              <span style={{ fontSize: 13, fontWeight: 800 }}>{c.username} <span className="sub" style={{ fontWeight: 600 }}>· {timeAgo(c.created_at)}</span></span>
              <span style={{ fontSize: 14, lineHeight: 1.4, whiteSpace: 'pre-wrap' }}>{c.body}</span>
            </div>
          ))}
          {!comments.length && <p className="sub" style={{ margin: 0, fontSize: 14 }}>Noch keine Kommentare. Schreib den ersten.</p>}
          <div className="row" style={{ gap: 8 }}>
            <label style={{ flex: 1, display: 'flex' }}>
              <span className="sr">Kommentar schreiben</span>
              <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Kommentar schreiben …" maxLength={1000}
                onKeyDown={(e) => e.key === 'Enter' && send()} style={{ height: 46, borderRadius: 23 }} />
            </label>
            <button className="pill" style={{ height: 46, borderRadius: 23 }} onClick={send} disabled={busy}>Senden</button>
          </div>
        </div>
      </div>
    </>
  )
}
