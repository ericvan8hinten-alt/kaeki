import type { Ctx } from '../App'
import { fmt1, fmtDe } from '../lib/constants'
import { MEDALS, topUsers } from '../lib/derive'
import { Bar } from '../components/ui'

export function Ranks({ ctx }: { ctx: Ctx }) {
  const rated = ctx.posts.filter((p) => p.votes > 0)
  const top = topUsers(ctx.posts)
  const best = <K extends 'avg_design' | 'avg_geruch' | 'avg_thick' | 'comment_count'>(k: K) =>
    [...rated].filter((p) => p[k] != null).sort((a, b) => Number(b[k]) - Number(a[k]))[0]
  const d = best('avg_design'), g = best('avg_geruch'), t = best('avg_thick'), c = best('comment_count')
  const cats = [
    d && { label: 'Bestes Design', p: d, v: `${fmt1(d.avg_design ?? 0)} / 5` },
    g && { label: 'Stärkster Geruch', p: g, v: `${fmt1(g.avg_geruch ?? 0)} / 5` },
    t && { label: 'Am dicksten', p: t, v: `${Math.round(t.avg_thick)} / 100` },
    c && { label: 'Meist diskutiert', p: c, v: `${c.comment_count} Kommentare` },
  ].filter(Boolean) as { label: string; p: (typeof rated)[number]; v: string }[]

  return (
    <>
      <Bar title="Ranglisten" onBack={ctx.back} />
      <div className="scroll">
        <div className="pad">
          <span className="h2" style={{ fontSize: 20 }}>Top-Käker</span>
          {top.length ? (
            <div className="card" style={{ padding: '4px 14px', borderRadius: 20 }}>
              {top.map((u, i) => (
                <div key={u.id} className="row" style={{ gap: 12, padding: '10px 0' }}>
                  <span className="avatar" style={{ width: 32, height: 32, background: MEDALS[i] ?? '#E6D6C0', fontSize: 14 }}>{i + 1}</span>
                  <span className="col" style={{ flex: 1, minWidth: 0 }}>
                    <span className="ellipsis" style={{ fontWeight: 800, fontSize: 15 }}>{u.name}{u.id === ctx.userId ? ' (du)' : ''}</span>
                    <span className="sub" style={{ fontSize: 12 }}>{u.n} {u.n === 1 ? 'Beitrag' : 'Beiträge'}</span>
                  </span>
                  <span style={{ fontWeight: 800 }}>Ø {fmtDe(u.avg)}</span>
                </div>
              ))}
            </div>
          ) : <p className="sub" style={{ margin: 0 }}>Noch keine bewerteten Beiträge.</p>}
          {cats.length > 0 && <span className="h2" style={{ fontSize: 20 }}>Bestwerte pro Kategorie</span>}
          <div className="grid2" style={{ gap: 10 }}>
            {cats.map((k) => (
              <button key={k.label} onClick={() => ctx.open(k.p.id)} className="card col" style={{ border: 0, textAlign: 'left', gap: 4, padding: 14 }}>
                <span className="sub" style={{ fontSize: 12, fontWeight: 800 }}>{k.label}</span>
                <span className="ellipsis" style={{ fontSize: 14, fontWeight: 800, maxWidth: '100%' }}>{k.p.title}</span>
                <span className="sub" style={{ fontSize: 12 }}>{k.v}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
