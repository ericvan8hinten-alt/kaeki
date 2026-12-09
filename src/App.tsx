import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { configured, supabase } from './lib/supabase'
import type { Mine, NewPost, Post } from './lib/api'
import { loadMine, loadPosts, setFavorite } from './lib/api'
import { Nav, type Tab } from './components/Nav'
import { Auth } from './screens/Auth'
import { Home } from './screens/Home'
import { Feed, type Filter } from './screens/Feed'
import { Detail } from './screens/Detail'
import { Rate } from './screens/Rate'
import { Upload } from './screens/Upload'
import { Ranks } from './screens/Ranks'
import { Profile } from './screens/Profile'

export type Screen =
  | { name: 'home' }
  | { name: 'feed' }
  | { name: 'detail'; id: number }
  | { name: 'rate'; id: number }
  | { name: 'upload' }
  | { name: 'self-rate' }
  | { name: 'ranks' }
  | { name: 'profile' }

export type Ctx = {
  userId: string
  username: string
  email: string
  posts: Post[]
  mine: Mine
  blur: boolean
  setBlur: (b: boolean) => void
  revealed: Set<number>
  reveal: (id: number) => void
  isVeiled: (id: number) => boolean
  toggleFav: (id: number) => void
  open: (id: number) => void
  go: (s: Screen) => void
  back: () => void
  toast: (msg: string) => void
  refresh: () => Promise<void>
  setFilter: (f: Filter) => void
}

const EMPTY: Mine = { rated: new Set(), favs: new Set(), reactions: new Map(), blocked: new Set() }

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)
  const [username, setUsername] = useState('')
  const [allPosts, setAllPosts] = useState<Post[]>([])
  const [mine, setMine] = useState<Mine>(EMPTY)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [stack, setStack] = useState<Screen[]>([{ name: 'home' }])
  const [filter, setFilter] = useState<Filter>('all')
  const [blur, setBlur] = useState(() => localStorage.getItem('kaeki-blur') !== '0')
  const [revealed, setRevealed] = useState<Set<number>>(new Set())
  const [toastMsg, setToastMsg] = useState('')
  const [draft, setDraft] = useState<NewPost | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  const userId = session?.user.id ?? ''

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const toast = useCallback((msg: string) => {
    window.clearTimeout(toastTimer.current)
    setToastMsg(msg)
    toastTimer.current = window.setTimeout(() => setToastMsg(''), 2600)
  }, [])

  const refresh = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    try {
      const [p, m, prof] = await Promise.all([
        loadPosts(),
        loadMine(userId),
        supabase.from('profiles').select('username').eq('id', userId).maybeSingle(),
      ])
      setAllPosts(p)
      setMine(m)
      setUsername((prof.data as { username?: string } | null)?.username ?? '')
      setLoadError('')
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    if (userId) refresh()
  }, [userId, refresh])

  useEffect(() => localStorage.setItem('kaeki-blur', blur ? '1' : '0'), [blur])

  const posts = useMemo(() => allPosts.filter((p) => !mine.blocked.has(p.user_id)), [allPosts, mine.blocked])
  const screen = stack[stack.length - 1]

  const go = useCallback((s: Screen) => {
    setStack((st) => (['home', 'feed', 'profile'].includes(s.name) ? [s] : [...st, s]))
  }, [])
  const back = useCallback(() => setStack((st) => (st.length > 1 ? st.slice(0, -1) : st)), [])

  const reveal = useCallback((id: number) => setRevealed((r) => new Set(r).add(id)), [])
  const isVeiled = useCallback((id: number) => blur && !revealed.has(id), [blur, revealed])
  const open = useCallback((id: number) => { reveal(id); go({ name: 'detail', id }) }, [go, reveal])

  const toggleFav = useCallback(async (id: number) => {
    const on = !mine.favs.has(id)
    setMine((m) => { const f = new Set(m.favs); if (on) f.add(id); else f.delete(id); return { ...m, favs: f } })
    try {
      await setFavorite(id, on)
      toast(on ? 'Zu Favoriten hinzugefügt' : 'Aus Favoriten entfernt')
    } catch (e) {
      toast('Fehler: ' + (e instanceof Error ? e.message : e))
    }
  }, [mine.favs, toast])

  if (!configured) {
    return (
      <div className="app"><div className="center">
        Die App ist noch nicht mit Supabase verbunden. Bitte VITE_SUPABASE_URL und VITE_SUPABASE_ANON_KEY setzen.
      </div></div>
    )
  }
  if (!ready) return <div className="app"><div className="center">Lädt …</div></div>
  if (!session) return <div className="app"><Auth /></div>

  const ctx: Ctx = {
    userId, username: username || (session.user.email ?? '').split('@')[0], email: session.user.email ?? '',
    posts, mine, blur, setBlur, revealed, reveal, isVeiled, toggleFav, open, go, back, toast, refresh, setFilter,
  }

  const navTab: Tab | null =
    screen.name === 'home' || screen.name === 'ranks' ? 'home'
      : screen.name === 'feed' ? (filter === 'fav' ? 'fav' : 'feed')
        : screen.name === 'profile' ? 'me' : null
  const showNav = screen.name !== 'rate' && screen.name !== 'self-rate'

  const goTab = (t: Tab) => {
    if (t === 'home') go({ name: 'home' })
    if (t === 'feed') { setFilter('all'); go({ name: 'feed' }) }
    if (t === 'fav') { setFilter('fav'); go({ name: 'feed' }) }
    if (t === 'me') go({ name: 'profile' })
  }

  const current = posts.find((p) => 'id' in screen && p.id === screen.id)

  return (
    <div className="app">
      {loadError && (
        <div className="info" style={{ margin: 12, background: '#F8DED9', color: '#7A1E14' }}>
          Daten konnten nicht geladen werden: {loadError}
        </div>
      )}
      {screen.name === 'home' && <Home ctx={ctx} loading={loading} />}
      {screen.name === 'feed' && <Feed ctx={ctx} filter={filter} />}
      {screen.name === 'detail' && (current ? <Detail ctx={ctx} post={current} /> : <Missing back={back} />)}
      {screen.name === 'rate' && (current ? <Rate ctx={ctx} post={current} /> : <Missing back={back} />)}
      {screen.name === 'upload' && <Upload ctx={ctx} onNext={(d) => { setDraft(d); go({ name: 'self-rate' }) }} draft={draft} />}
      {screen.name === 'self-rate' && draft && <Rate ctx={ctx} draft={draft} onDone={() => setDraft(null)} />}
      {screen.name === 'ranks' && <Ranks ctx={ctx} />}
      {screen.name === 'profile' && <Profile ctx={ctx} />}
      {showNav && <Nav active={navTab} go={goTab} onPlus={() => go({ name: 'upload' })} />}
      {toastMsg && <div className="toast" role="status">{toastMsg}</div>}
    </div>
  )
}

function Missing({ back }: { back: () => void }) {
  return (
    <div className="center col" style={{ gap: 16 }}>
      Dieser Beitrag ist nicht mehr verfügbar.
      <button className="pill" onClick={back}>Zurück</button>
    </div>
  )
}
