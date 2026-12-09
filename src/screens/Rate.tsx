import { useMemo, useState } from 'react'
import type { Ctx } from '../App'
import type { NewPost, Post, RatingInput } from '../lib/api'
import { createPost, imageUrl, saveRating } from '../lib/api'
import { BRISTOL_LABEL, COLORS, colorOf, CRITERIA, PLACES, STATE_ICON, STATES, thickWord } from '../lib/constants'
import { Bar, Bristol, Icon, ICONS, Slider } from '../components/ui'

type Props = { ctx: Ctx; post?: Post; draft?: NewPost; onDone?: () => void }
type CritId = (typeof CRITERIA)[number]['id']

export function Rate({ ctx, post, draft, onDone }: Props) {
  const self = Boolean(draft)
  const [tab, setTab] = useState<'quick' | 'detail'>('detail')
  const [quick, setQuick] = useState(0)
  const [d, setD] = useState<Record<CritId | 'design', number>>({ form: 0, farbe: 0, geruch: 0, konsistenz: 0, design: 0 })
  const [artOn, setArtOn] = useState(self ? draft!.cat === 'artwork' : post!.cat === 'artwork')
  const [bristol, setBristol] = useState(post ? Math.round(post.avg_bristol) : 4)
  const [thick, setThick] = useState(post ? Math.round(post.avg_thick) : 50)
  const [color, setColor] = useState(post?.color ?? 'braun')
  const [state, setState] = useState(post?.state ?? 'fest')
  const [place, setPlace] = useState(post?.place ?? 'zuhause')
  const [review, setReview] = useState('')
  const [note, setNote] = useState('')
  const [showReview, setShowReview] = useState(false)
  const [showNote, setShowNote] = useState(false)
  const [busy, setBusy] = useState(false)
  const preview = useMemo(() => (draft ? URL.createObjectURL(draft.file) : post ? imageUrl(post.image_path) : ''), [draft, post])

  const total = tab === 'quick' ? quick : CRITERIA.reduce((a, c) => a + d[c.id] * c.w, 0) / 100
  const sliders: { id: CritId | 'design'; label: string }[] = [...(artOn ? [{ id: 'design' as const, label: 'Design / künstlerischer Eindruck' }] : []), ...CRITERIA]

  const save = async () => {
    if (total <= 0 || busy) return
    const detail = tab === 'detail'
    const r: RatingInput = {
      overall: Math.round(total * 10) / 10,
      form: detail ? d.form : null, farbe: detail ? d.farbe : null, geruch: detail ? d.geruch : null,
      konsistenz: detail ? d.konsistenz : null, design: detail && artOn ? d.design || null : null,
      bristol, thick, review, note,
    }
    setBusy(true)
    try {
      if (self && draft) {
        await createPost(ctx.userId, { ...draft, color, state, place }, r)
        await ctx.refresh()
        onDone?.()
        ctx.setFilter('all')
        ctx.go({ name: 'feed' })
        ctx.toast('Gespeichert & gespült! Jetzt kann die Community bewerten.')
      } else if (post) {
        await saveRating(post.id, r)
        await ctx.refresh()
        ctx.back()
        ctx.toast('Gespeichert & gespült! Danke für deine Bewertung.')
      }
    } catch (e) {
      ctx.toast('Speichern fehlgeschlagen: ' + (e instanceof Error ? e.message : e))
    } finally {
      setBusy(false)
    }
  }

  const share = async () => {
    const url = location.origin + location.pathname
    try {
      if (navigator.share) await navigator.share({ title: 'KÄKI', url })
      else { await navigator.clipboard.writeText(url); ctx.toast('Link kopiert') }
    } catch { /* abgebrochen */ }
  }

  const expander = (label: string, open: boolean, toggle: () => void) => (
    <button onClick={toggle} aria-expanded={open} className="between" style={{ height: 52, border: 0, background: 'transparent', padding: 0, fontSize: 17, fontWeight: 700 }}>
      {label}<span style={{ fontSize: 28, fontWeight: 400, lineHeight: 1 }}>{open ? '−' : '+'}</span>
    </button>
  )

  return (
    <>
      <Bar title={self ? 'Selbst bewerten' : 'Bewerten'} onBack={ctx.back}>
        <button className="icon-btn" onClick={share} aria-label="Teilen"><Icon d={ICONS.share} size={22} /></button>
      </Bar>
      <div className="scroll">
        <div className="col" style={{ padding: '8px 20px 24px', gap: 18 }}>
          <div className="row" style={{ gap: 12, padding: '8px 0 14px', borderBottom: '1.5px solid var(--line)' }}>
            <img src={preview} alt="" style={{ width: 56, height: 56, borderRadius: 14, objectFit: 'cover', flex: 'none', background: 'var(--sand)', filter: ctx.blur && post && !ctx.revealed.has(post.id) ? 'blur(6px)' : 'none' }} />
            <span className="col" style={{ minWidth: 0 }}>
              <span className="display ellipsis" style={{ fontSize: 17, fontWeight: 600 }}>{self ? draft!.title || 'Neuer Beitrag' : post!.title}</span>
              <span className="sub">{self ? `${draft!.cat === 'artwork' ? 'Artwork' : 'Alltag'} · deine Selbsteinschätzung` : `von ${post!.username}`}</span>
            </span>
          </div>

          <div className="col">
            {expander('Rezension schreiben', showReview, () => setShowReview(!showReview))}
            {showReview && (
              <label><span className="sr">Rezension</span>
                <textarea className="textarea" value={review} onChange={(e) => setReview(e.target.value)} placeholder="Öffentlich, erscheint als Kommentar …" maxLength={1000} /></label>
            )}
            {expander('Private Notiz schreiben', showNote, () => setShowNote(!showNote))}
            {showNote && (
              <label><span className="sr">Private Notiz</span>
                <textarea className="textarea" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Nur für dich sichtbar …" maxLength={2000} /></label>
            )}
          </div>

          <div className="seg">
            <button className={tab === 'quick' ? 'on' : ''} onClick={() => setTab('quick')}>Schnellbewertung</button>
            <button className={tab === 'detail' ? 'on' : ''} onClick={() => setTab('detail')}>Detailbewertung</button>
          </div>

          {tab === 'detail' ? (
            <div className="col" style={{ gap: 14 }}>
              <div className="between" style={{ minHeight: 44 }}>
                <span style={{ fontSize: 17, fontWeight: 700 }}>Design bewerten <span className="sub" style={{ fontWeight: 600 }}>· für Artwork</span></span>
                <button className={`switch${artOn ? ' on' : ''}`} role="switch" aria-checked={artOn} aria-label="Design bewerten" onClick={() => setArtOn(!artOn)}><span /></button>
              </div>
              {sliders.map((s) => (
                <Slider key={s.id} label={s.label} value={d[s.id]} onChange={(v) => setD({ ...d, [s.id]: v })} />
              ))}
            </div>
          ) : (
            <Slider label="Gesamteindruck" value={quick} onChange={setQuick} />
          )}
          <div className="between" style={{ alignItems: 'baseline', paddingBottom: 6, borderBottom: '1.5px solid var(--line)' }}>
            <span style={{ fontSize: 18, fontWeight: 700 }}>Gesamt</span>
            <span className="display" style={{ fontSize: 24, fontWeight: 700, color: '#9A4F1C' }}>{total.toFixed(1)}</span>
          </div>

          <section className="col" style={{ gap: 12 }}>
            <span style={{ fontSize: 18, fontWeight: 700 }}>Form <span className="sub" style={{ fontSize: 14, fontWeight: 600 }}>· Bristol-Skala</span></span>
            <div className="grid4">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <button key={n} className={`tile${bristol === n ? ' on' : ''}`} style={{ height: 74 }} onClick={() => setBristol(n)} aria-label={`Typ ${n}: ${BRISTOL_LABEL[n]}`} aria-pressed={bristol === n}>
                  <Bristol n={n} />Typ {n}
                </button>
              ))}
            </div>
            <span className="sub">Typ {bristol} · {BRISTOL_LABEL[bristol]}</span>
          </section>

          <section className="col" style={{ gap: 12 }}>
            <span style={{ fontSize: 18, fontWeight: 700 }}>Aggregatzustand</span>
            <div className="grid4">
              {STATES.map((s) => (
                <button key={s} className={`tile${state === s ? ' on' : ''}`} style={{ height: 74 }} onClick={() => setState(s)} aria-pressed={state === s}>
                  <Icon d={STATE_ICON[s]} size={28} width={1.8} />{s}
                </button>
              ))}
            </div>
          </section>

          <section className="col" style={{ gap: 8 }}>
            <Slider label="Dicke" value={thick} onChange={setThick} min={1} max={100} step={1} right={thickWord(thick)} />
            <div className="between sub" style={{ fontSize: 12 }}><span>dünn</span><span>dick</span></div>
          </section>

          <section className="col" style={{ gap: 12 }}>
            <span style={{ fontSize: 18, fontWeight: 700 }}>Farbe <span className="sub" style={{ fontSize: 14, fontWeight: 600 }}>· {colorOf(color).label}</span></span>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              {COLORS.map((c) => (
                <button key={c.id} onClick={() => setColor(c.id)} aria-label={c.label} aria-pressed={color === c.id}
                  style={{ width: 46, height: 46, borderRadius: 23, background: c.hex, border: `3px solid ${color === c.id ? '#3B2416' : 'transparent'}`, boxShadow: 'inset 0 0 0 2px #FFFBF5' }} />
              ))}
            </div>
          </section>

          <section className="col" style={{ gap: 12 }}>
            <span style={{ fontSize: 18, fontWeight: 700 }}>Wo ist es passiert?</span>
            <div className="grid2" style={{ gap: 10 }}>
              {PLACES.map((p) => (
                <button key={p.id} className={`tile${place === p.id ? ' on' : ''}`} style={{ height: 96, borderRadius: 18, fontSize: 15, gap: 8 }} onClick={() => setPlace(p.id)} aria-pressed={place === p.id}>
                  <Icon d={p.icon} size={36} width={1.6} />{p.label}
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
      <div style={{ padding: '10px 20px calc(env(safe-area-inset-bottom) + 14px)', borderTop: '1px solid var(--line)', background: 'var(--cream)' }}>
        <button className="btn" onClick={save} disabled={total <= 0 || busy} style={{ height: 56, borderRadius: 28 }}>
          {busy ? (self ? 'Wird hochgeladen …' : 'Wird gespeichert …') : 'Speichern & Spülen'}
        </button>
      </div>
    </>
  )
}
