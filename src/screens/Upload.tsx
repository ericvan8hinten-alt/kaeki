import { useEffect, useMemo, useRef, useState } from 'react'
import type { Ctx } from '../App'
import type { NewPost } from '../lib/api'
import { Icon, ICONS } from '../components/ui'

export function Upload({ ctx, onNext, draft }: { ctx: Ctx; onNext: (d: NewPost) => void; draft: NewPost | null }) {
  const [file, setFile] = useState<File | null>(draft?.file ?? null)
  const [cat, setCat] = useState<'alltag' | 'artwork'>(draft?.cat ?? 'alltag')
  const [title, setTitle] = useState(draft?.title ?? '')
  const camRef = useRef<HTMLInputElement>(null)
  const galRef = useRef<HTMLInputElement>(null)
  const url = useMemo(() => (file ? URL.createObjectURL(file) : ''), [file])
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (!f.type.startsWith('image/')) return ctx.toast('Bitte ein Foto auswählen.')
    if (f.size > 25 * 1024 * 1024) return ctx.toast('Das Foto ist zu groß (max. 25 MB).')
    setFile(f)
  }

  const cats = [
    { id: 'alltag' as const, label: 'Alltag', sub: 'Ganz normaler Beitrag' },
    { id: 'artwork' as const, label: 'Artwork', sub: 'Kann Artwork des Tages werden' },
  ]

  return (
    <>
      <div className="hero-head" style={{ paddingBottom: 18 }}><span className="h1">Neuer Beitrag</span></div>
      <div className="scroll">
        <div className="pad">
          <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={pick} />
          <input ref={galRef} type="file" accept="image/*" hidden onChange={pick} />
          {file ? (
            <div style={{ position: 'relative', height: 260, borderRadius: 24, overflow: 'hidden', background: 'var(--sand)' }}>
              <img src={url} alt="Vorschau" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <button onClick={() => setFile(null)} style={{ position: 'absolute', right: 12, top: 12, height: 36, padding: '0 12px', border: 0, borderRadius: 18, background: 'rgba(28,18,11,.8)', color: '#fff', fontSize: 13, fontWeight: 800 }}>Ändern</button>
            </div>
          ) : (
            <div className="col" style={{ height: 220, borderRadius: 24, border: '3px dashed #D9BF9C', background: '#FBF1E3', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 16 }}>
              <Icon d={ICONS.camera} size={46} color="#7A4A24" width={1.8} />
              <div className="row">
                <button className="btn" style={{ height: 46, width: 'auto', padding: '0 16px', fontSize: 14 }} onClick={() => camRef.current?.click()}>Foto aufnehmen</button>
                <button className="btn secondary" style={{ height: 46, width: 'auto', padding: '0 16px', fontSize: 14 }} onClick={() => galRef.current?.click()}>Aus Galerie</button>
              </div>
            </div>
          )}
          <div className="col" style={{ gap: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 700 }}>Kategorie</span>
            <div className="grid2" style={{ gap: 8 }}>
              {cats.map((c) => (
                <button key={c.id} className={`tile${cat === c.id ? ' on' : ''}`} onClick={() => setCat(c.id)} aria-pressed={cat === c.id}
                  style={{ minHeight: 60, alignItems: 'flex-start', padding: '8px 12px', textAlign: 'left', gap: 2 }}>
                  <span style={{ fontSize: 15, fontWeight: 800 }}>{c.label}</span><span className="sub" style={{ fontSize: 12 }}>{c.sub}</span>
                </button>
              ))}
            </div>
          </div>
          <label className="field">Titel (optional)
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="z. B. Montagmorgen-Edition" maxLength={80} />
          </label>
          <div className="info">
            <span style={{ flex: 'none' }}><Icon d={ICONS.shield} size={20} color="#2F4A1B" /></span>
            <span>Standort- und Gerätedaten werden vor dem Hochladen automatisch entfernt. Bitte nur Fotos vom Ergebnis, keine Personen.</span>
          </div>
          <button className="btn" disabled={!file} onClick={() => file && onNext({ file, cat, title, color: 'braun', state: 'fest', place: 'zuhause' })}>
            Weiter zur Selbsteinschätzung
          </button>
        </div>
      </div>
    </>
  )
}
