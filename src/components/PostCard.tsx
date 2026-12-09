import type { Post } from '../lib/api'
import { imageUrl, score10 } from '../lib/api'
import { fmtDe } from '../lib/constants'
import { Avatar, Icon, ICONS } from './ui'

type Props = {
  post: Post
  veiled: boolean
  fav: boolean
  onReveal: () => void
  onOpen: () => void
  onFav: () => void
  meta?: string
}

export function PostCard({ post, veiled, fav, onReveal, onOpen, onFav, meta }: Props) {
  return (
    <article className="col" style={{ gap: 8, minWidth: 0 }}>
      <div style={{ position: 'relative' }}>
        <button className="thumb" onClick={veiled ? onReveal : onOpen} aria-label={veiled ? 'Bild ansehen' : `Beitrag öffnen: ${post.title}`}>
          <img src={imageUrl(post.image_path)} alt="" loading="lazy" style={{ filter: veiled ? 'blur(18px)' : 'none' }} />
          {veiled && <span className="veil">Antippen</span>}
          {post.cat === 'artwork' && <span className="tag">ARTWORK</span>}
        </button>
        <button className="heart" onClick={onFav} aria-label={fav ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen'}>
          <Icon d={ICONS.heart} size={20} color={fav ? '#C2412D' : '#3B2416'} fill={fav ? '#C2412D' : 'none'} />
        </button>
      </div>
      <button onClick={onOpen} className="col" style={{ border: 0, background: 'transparent', padding: 0, textAlign: 'left', gap: 4, minWidth: 0 }}>
        <span className="row" style={{ gap: 8, minWidth: 0 }}>
          <Avatar name={post.username} />
          <span className="ellipsis" style={{ fontSize: 13, fontWeight: 800 }}>Von {post.username}</span>
        </span>
        <span className="ellipsis" style={{ fontSize: 15 }}>{post.title}</span>
        <span style={{ fontSize: 15, fontWeight: 800, color: '#9A4F1C' }}>
          {post.votes ? fmtDe(score10(post)) : '–'}{' '}
          <span style={{ fontWeight: 600, color: '#6B5240', fontSize: 13 }}>· {meta ?? `${post.votes} Bew.`}</span>
        </span>
      </button>
    </article>
  )
}
