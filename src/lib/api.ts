import { supabase } from './supabase'
import { prepareImage } from './image'

export type Post = {
  id: number
  user_id: string
  username: string
  cat: 'alltag' | 'artwork'
  title: string
  image_path: string
  bristol: number
  thick: number
  color: string
  state: string
  place: string
  created_at: string
  votes: number
  avg_overall: number
  avg_design: number | null
  avg_geruch: number | null
  avg_bristol: number
  avg_thick: number
  comment_count: number
  respekt: number
  lachen: number
  uff: number
}

export type Comment = { id: number; post_id: number; user_id: string; body: string; created_at: string; username: string }

export type Mine = {
  rated: Set<number>
  favs: Set<number>
  reactions: Map<number, string>
  blocked: Set<string>
}

export const imageUrl = (path: string) => supabase.storage.from('posts').getPublicUrl(path).data.publicUrl
export const score10 = (p: Post) => Number(p.avg_overall) * 2

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message)
  return res.data
}

export async function loadPosts(): Promise<Post[]> {
  const data = check(await supabase.from('post_stats').select('*').order('created_at', { ascending: false }).limit(300))
  return (data ?? []).map((p: Post) => ({
    ...p,
    avg_overall: Number(p.avg_overall),
    avg_design: p.avg_design == null ? null : Number(p.avg_design),
    avg_geruch: p.avg_geruch == null ? null : Number(p.avg_geruch),
    avg_bristol: Number(p.avg_bristol),
    avg_thick: Number(p.avg_thick),
    votes: Number(p.votes),
    comment_count: Number(p.comment_count),
    respekt: Number(p.respekt),
    lachen: Number(p.lachen),
    uff: Number(p.uff),
  }))
}

export async function loadMine(userId: string): Promise<Mine> {
  const [r, f, x, b] = await Promise.all([
    supabase.from('ratings').select('post_id').eq('user_id', userId),
    supabase.from('favorites').select('post_id'),
    supabase.from('reactions').select('post_id, kind').eq('user_id', userId),
    supabase.from('blocks').select('blocked_id'),
  ])
  return {
    rated: new Set((check(r) ?? []).map((o: { post_id: number }) => o.post_id)),
    favs: new Set((check(f) ?? []).map((o: { post_id: number }) => o.post_id)),
    reactions: new Map((check(x) ?? []).map((o: { post_id: number; kind: string }) => [o.post_id, o.kind] as [number, string])),
    blocked: new Set((check(b) ?? []).map((o: { blocked_id: string }) => o.blocked_id)),
  }
}

export async function loadComments(postId: number): Promise<Comment[]> {
  const data = check(
    await supabase.from('comments').select('id, post_id, user_id, body, created_at, profiles(username)').eq('post_id', postId).order('created_at'),
  )
  return (data ?? []).map((c: Record<string, unknown>) => ({
    ...(c as unknown as Comment),
    username: ((c.profiles as { username?: string } | null)?.username) ?? '?',
  }))
}

export async function loadNote(postId: number): Promise<string> {
  const data = check(await supabase.from('notes').select('body').eq('post_id', postId).maybeSingle())
  return (data as { body?: string } | null)?.body ?? ''
}

export async function addComment(postId: number, body: string) {
  check(await supabase.from('comments').insert({ post_id: postId, body }))
}

export async function setFavorite(postId: number, on: boolean) {
  if (on) check(await supabase.from('favorites').insert({ post_id: postId }))
  else check(await supabase.from('favorites').delete().eq('post_id', postId))
}

export async function setReaction(postId: number, userId: string, kind: string | null) {
  if (kind) check(await supabase.from('reactions').upsert({ post_id: postId, user_id: userId, kind }))
  else check(await supabase.from('reactions').delete().eq('post_id', postId).eq('user_id', userId))
}

export async function report(postId: number) {
  check(await supabase.from('reports').insert({ post_id: postId }))
}

export async function blockUser(userId: string) {
  check(await supabase.from('blocks').insert({ blocked_id: userId }))
}

export async function deletePost(p: Post) {
  await supabase.storage.from('posts').remove([p.image_path])
  check(await supabase.from('posts').delete().eq('id', p.id))
}

export type RatingInput = {
  overall: number
  form: number | null
  farbe: number | null
  geruch: number | null
  konsistenz: number | null
  design: number | null
  bristol: number
  thick: number
  review: string
  note: string
}

export async function saveRating(postId: number, r: RatingInput) {
  check(
    await supabase.from('ratings').insert({
      post_id: postId, overall: r.overall, form: r.form, farbe: r.farbe, geruch: r.geruch,
      konsistenz: r.konsistenz, design: r.design, bristol: r.bristol, thick: r.thick,
    }),
  )
  if (r.review.trim()) await addComment(postId, r.review.trim())
  if (r.note.trim()) check(await supabase.from('notes').upsert({ post_id: postId, body: r.note.trim() }))
}

export type NewPost = { file: File; cat: 'alltag' | 'artwork'; title: string; color: string; state: string; place: string }

export async function createPost(userId: string, np: NewPost, r: RatingInput): Promise<number> {
  const blob = await prepareImage(np.file)
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`
  check(await supabase.storage.from('posts').upload(path, blob, { contentType: 'image/jpeg', upsert: false }))
  const row = check(
    await supabase
      .from('posts')
      .insert({
        cat: np.cat, title: np.title.trim() || 'Ohne Titel', image_path: path, bristol: r.bristol,
        thick: r.thick, color: np.color, state: np.state, place: np.place,
      })
      .select('id')
      .single(),
  ) as { id: number }
  await saveRating(row.id, r)
  return row.id
}

export async function deleteAccount(userId: string) {
  const { data } = await supabase.storage.from('posts').list(userId, { limit: 1000 })
  if (data && data.length) await supabase.storage.from('posts').remove(data.map((f) => `${userId}/${f.name}`))
  check(await supabase.rpc('delete_my_account'))
  await supabase.auth.signOut()
}
