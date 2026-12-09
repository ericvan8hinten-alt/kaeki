import { useState } from 'react'
import type { Ctx } from '../App'
import { deleteAccount, score10 } from '../lib/api'
import { fmtDe } from '../lib/constants'
import { topUsers } from '../lib/derive'
import { supabase } from '../lib/supabase'

export function Profile({ ctx }: { ctx: Ctx }) {
  const [busy, setBusy] = useState(false)
  const mine = ctx.posts.filter((p) => p.user_id === ctx.userId)
  const arts = mine.filter((p) => p.cat === 'artwork').length
  const types = new Set(mine.map((p) => p.bristol)).size
  const rated = [...ctx.mine.rated].filter((id) => !mine.some((p) => p.id === id)).length
  const rank = topUsers(ctx.posts).findIndex((u) => u.id === ctx.userId)
  const ratedMine = mine.filter((p) => p.votes)
  const avg = ratedMine.length ? fmtDe(ratedMine.reduce((a, p) => a + score10(p), 0) / ratedMine.length) : '–'

  const tiles = [
    { n: mine.length, label: 'Beiträge' },
    { n: rated, label: 'Bewertet' },
    { n: ctx.mine.favs.size, label: 'Favoriten', tap: () => { ctx.setFilter('fav'); ctx.go({ name: 'feed' }) } },
    { n: avg, label: 'Ø Score' },
    { n: `${types}/7`, label: 'Typen gesammelt' },
    { n: arts, label: 'Artworks', tap: () => { ctx.setFilter('artwork'); ctx.go({ name: 'feed' }) } },
  ]
  const badges = [
    { on: mine.length > 0, name: 'Erster Upload', sub: mine.length > 0 ? 'Freigeschaltet' : 'Lade deinen ersten Beitrag hoch' },
    { on: arts > 0, name: 'Künstler', sub: arts > 0 ? 'Erstes Artwork' : 'Lade ein Artwork hoch' },
    { on: types >= 7, name: 'Alle 7 Typen', sub: `${types} von 7 gesammelt` },
    { on: rated >= 10, name: 'Kunstkritiker', sub: `${Math.min(rated, 10)} von 10 Bewertungen` },
    { on: mine.length >= 10, name: 'Stammgast', sub: `${Math.min(mine.length, 10)} von 10 Beiträgen` },
    { on: rank === 0, name: 'Thronfolger', sub: rank === 0 ? 'Platz 1 der Rangliste' : 'Erreiche Platz 1' },
  ]
  const joined = new Date().getFullYear()

  const changePw = async () => {
    const pw = prompt('Neues Passwort (mindestens 8 Zeichen):')
    if (!pw) return
    if (pw.length < 8) return ctx.toast('Mindestens 8 Zeichen, bitte.')
    const { error } = await supabase.auth.updateUser({ password: pw })
    ctx.toast(error ? 'Fehler: ' + error.message : 'Passwort geändert')
  }
  const del = async () => {
    if (!confirm('Konto und alle deine Beiträge endgültig löschen? Das kann nicht rückgängig gemacht werden.')) return
    setBusy(true)
    try { await deleteAccount(ctx.userId) } catch (e) { ctx.toast('Fehler: ' + (e as Error).message); setBusy(false) }
  }

  return (
    <div className="scroll" style={{ paddingBottom: 110 }}>
      <div className="hero-head" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 36px)', gap: 20 }}>
        <div className="row" style={{ gap: 16 }}>
          <span className="avatar display" style={{ width: 84, height: 84, background: '#fff', fontSize: 34 }}>{ctx.username.charAt(0).toUpperCase()}</span>
          <span className="col" style={{ minWidth: 0 }}>
            <span className="display ellipsis" style={{ fontSize: 26, fontWeight: 700 }}>{ctx.username}</span>
            <span style={{ fontSize: 15 }}>Ranking global: {rank >= 0 ? `#${rank + 1}` : '–'}</span>
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', textAlign: 'center' }}>
          <span className="col" style={{ borderRight: '1.5px solid #C48E4E' }}><span className="display" style={{ fontSize: 24, fontWeight: 700 }}>{mine.length}</span><span style={{ fontSize: 14 }}>Beiträge</span></span>
          <span className="col" style={{ borderRight: '1.5px solid #C48E4E' }}><span className="display" style={{ fontSize: 24, fontWeight: 700 }}>{mine.reduce((a, p) => a + p.votes, 0)}</span><span style={{ fontSize: 14 }}>Bewertungen erhalten</span></span>
          <span className="col"><span className="display" style={{ fontSize: 24, fontWeight: 700 }}>{joined}</span><span style={{ fontSize: 14 }}>Mitglied seit</span></span>
        </div>
      </div>
      <div className="pad" style={{ paddingTop: 20, paddingBottom: 20 }}>
        <div className="grid2">
          {tiles.map((t) => (
            <button key={t.label} onClick={t.tap} disabled={!t.tap} className="col" style={{ height: 84, border: 0, borderRadius: 18, background: 'var(--sand)', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
              <span className="display" style={{ fontSize: 26, fontWeight: 700 }}>{t.n}</span>
              <span style={{ fontSize: 14 }}>{t.label}{t.tap ? ' ›' : ''}</span>
            </button>
          ))}
        </div>
        <span className="col"><span className="h2">Meine Abzeichen</span><span style={{ fontSize: 14 }}>{badges.filter((b) => b.on).length} von {badges.length} Abzeichen</span></span>
        <div className="grid2" style={{ gap: 10 }}>
          {badges.map((b) => (
            <div key={b.name} className="col" style={{ borderRadius: 18, padding: '12px 14px', background: b.on ? '#3B2416' : 'var(--sand)', color: b.on ? '#fff' : '#6B5240', gap: 2 }}>
              <span style={{ fontSize: 14, fontWeight: 800 }}>{b.name}</span><span style={{ fontSize: 12 }}>{b.sub}</span>
            </div>
          ))}
        </div>
        <div className="col" style={{ borderRadius: 18, background: 'var(--sand)', overflow: 'hidden' }}>
          {[
            { label: `Angemeldet als ${ctx.email}`, tap: undefined, color: '#6B5240' },
            { label: 'Passwort ändern', tap: changePw },
            { label: 'Abmelden', tap: () => supabase.auth.signOut() },
            { label: busy ? 'Wird gelöscht …' : 'Konto löschen', tap: del, color: '#A3281C' },
          ].map((r, i, a) => (
            <button key={r.label} onClick={r.tap} disabled={!r.tap || busy}
              style={{ minHeight: 50, border: 0, borderBottom: i < a.length - 1 ? '1px solid #E6D6C0' : 0, background: 'transparent', textAlign: 'left', padding: '0 16px', fontSize: 15, fontWeight: 700, color: r.color ?? '#3B2416' }}>
              {r.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
