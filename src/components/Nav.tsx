import { Icon, ICONS } from './ui'

export type Tab = 'home' | 'feed' | 'fav' | 'me'

export function Nav({ active, go, onPlus }: { active: Tab | null; go: (t: Tab) => void; onPlus: () => void }) {
  const items: { id: Tab; label: string; icon: string }[] = [
    { id: 'home', label: 'Home', icon: ICONS.home },
    { id: 'feed', label: 'Entdecken', icon: ICONS.search },
    { id: 'fav', label: 'Favoriten', icon: ICONS.heart },
    { id: 'me', label: 'Du', icon: ICONS.user },
  ]
  const btn = (it: (typeof items)[number]) => (
    <button key={it.id} className={`nav-item${active === it.id ? ' on' : ''}`} onClick={() => go(it.id)} aria-label={it.label} aria-current={active === it.id ? 'page' : undefined}>
      <Icon d={it.icon} />
      {active === it.id && <span>{it.label}</span>}
    </button>
  )
  return (
    <nav className="nav">
      {btn(items[0])}
      {btn(items[1])}
      <button className="nav-plus" onClick={onPlus} aria-label="Beitrag hochladen">
        <Icon d={ICONS.plus} size={26} color="#fff" width={2.6} />
      </button>
      {btn(items[2])}
      {btn(items[3])}
    </nav>
  )
}
