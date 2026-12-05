import { supabase } from './supabaseClient'

export async function fetchGames() {
  // 1. Read from cache immediately (0ms wait)
  const cached = localStorage.getItem('vault_games_cache')
  const cachedData = cached ? JSON.parse(cached) : null

  // 2. Create a background fetch with a strict 3.5-second timeout
  const fetchPromise = supabase
    .from('games')
    .select('*, categories(name), game_tags(tags(id, name, tag_group))')
    .neq('status', 'archived')
    .order('name', { ascending: true })

  // The timeout race
  const timeoutPromise = new Promise((_, reject) => 
    setTimeout(() => reject(new Error('Timeout')), 3500)
  )

  try {
    // Wait for either the data or the timeout
    const { data, error } = await Promise.race([fetchPromise, timeoutPromise])
    
    if (error) throw error

    // If successful, save to cache and return fresh data
    if (data) {
      localStorage.setItem('vault_games_cache', JSON.stringify(data))
      return { data, error: null, fromCache: false }
    }
  } catch (err) {
    // If offline or slow, and we have cache, silently return the cache
    if (cachedData) {
      return { data: cachedData, error: null, fromCache: true }
    }
    // If no cache and no internet, show the error
    return { data: [], error: err }
  }

  return { data: [], error: new Error('Unknown error') }
}

// Fetch one game by id, with category name.
export async function fetchGameById(id) {
  const { data, error } = await supabase
    .from('games')
    .select('*, categories(name)')
    .eq('id', id)
    .single()

  if (error) {
    // Offline fallback: Look in the cache
    const cachedList = localStorage.getItem('vault_games_cache')
    if (cachedList) {
      const games = JSON.parse(cachedList)
      const cachedGame = games.find(g => g.id === id)
      if (cachedGame) return { data: cachedGame, error: null }
    }
  }

  return { data, error }
}

// Count games that aren't archived
export async function countGames() {
  const { count, error } = await supabase
    .from('games')
    .select('*', { count: 'exact', head: true })   // head:true = return count only, no rows
    .neq('status', 'archived')
  return { count, error }
}

// Fetch the N most recently added games (for "recently added" panel)
export async function fetchRecentGames(limit = 5) {
  const { data, error } = await supabase
    .from('games')
    .select('*, categories(name)')
    .neq('status', 'archived')
    .order('created_at', { ascending: false })
    .limit(limit)
  return { data, error }
}

// Fetch games flagged as favourites
export async function fetchFavourites() {
  const { data, error } = await supabase
    .from('games')
    .select('*, categories(name)')
    .eq('is_favourite', true)
    .neq('status', 'archived')
    .order('name', { ascending: true })
  return { data, error }
}

// Fetch games needing review (data quality nudges)
export async function fetchNeedsReview() {
  const { data, error } = await supabase
    .from('games')
    .select('*, categories(name)')
    .or('testing_status.eq.needs_review,group_size_confidence.eq.unassessed')
    .neq('status', 'archived')
    .order('name', { ascending: true })
  return { data, error }
}

// ---------- Create ----------
export async function createGame(payload) {
  const { data, error } = await supabase
    .from('games')
    .insert(payload)
    .select()
    .single()
  return { data, error }
}

// ---------- Update ----------
export async function updateGame(id, payload) {
  const { data, error } = await supabase
    .from('games')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  return { data, error }
}

// ---------- Archive (soft delete) ----------
export async function archiveGame(id) {
  const { data, error } = await supabase
    .from('games')
    .update({ status: 'archived' })
    .eq('id', id)
    .select()
    .single()
  return { data, error }
}

// ---------- Toggle favourite ----------
export async function setFavourite(id, isFavourite) {
  const { data, error } = await supabase
    .from('games')
    .update({ is_favourite: isFavourite })
    .eq('id', id)
    .select()
    .single()
  return { data, error }
}

// ---------- Tags: attach & detach ----------
// Replace all tags on a game with the given array of tag IDs.
export async function setGameTags(gameId, tagIds) {
  // Simplest reliable strategy: delete then re-insert.
  const del = await supabase.from('game_tags').delete().eq('game_id', gameId)
  if (del.error) return { error: del.error }
  if (tagIds.length === 0) return { error: null }

  const rows = tagIds.map((tag_id) => ({ game_id: gameId, tag_id }))
  const ins = await supabase.from('game_tags').insert(rows)
  return { error: ins.error }
}

// ---------- Variations ----------
export async function setGameVariations(gameId, variations) {
  const del = await supabase.from('game_variations').delete().eq('game_id', gameId)
  if (del.error) return { error: del.error }
  if (variations.length === 0) return { error: null }
  const rows = variations.map((v, i) => ({
    game_id: gameId,
    title: v.title || null,
    description: v.description,
    variation_type: v.variation_type || 'other',
    sort_order: i,
  }))
  const ins = await supabase.from('game_variations').insert(rows)
  return { error: ins.error }
}

// ---------- Adaptations ----------
export async function setGameAdaptations(gameId, adaptations) {
  const del = await supabase.from('game_adaptations').delete().eq('game_id', gameId)
  if (del.error) return { error: del.error }
  if (adaptations.length === 0) return { error: null }
  const rows = adaptations.map((a, i) => ({
    game_id: gameId,
    title: a.title || null,
    description: a.description,
    sort_order: i,
  }))
  const ins = await supabase.from('game_adaptations').insert(rows)
  return { error: ins.error }
}

// ---------- Fetch a game with ALL its related data ----------
export async function fetchGameFull(id) {
  // 1. Read specific game from cache instantly
  const cached = localStorage.getItem(`vault_game_full_${id}`)
  const cachedData = cached ? JSON.parse(cached) : null

  // 2. Background fetch with 3.5s timeout
  const fetchPromise = supabase
    .from('games')
    .select(`
      *,
      categories(name),
      game_tags(tags(id, name, tag_group)),
      game_variations(id, title, description, variation_type, sort_order),
      game_adaptations(id, title, description, sort_order)
    `)
    .eq('id', id)
    .single()

  const timeoutPromise = new Promise((_, reject) => 
    setTimeout(() => reject(new Error('Timeout')), 3500)
  )

  try {
    const { data, error } = await Promise.race([fetchPromise, timeoutPromise])
    if (error) throw error

    if (data) {
      localStorage.setItem(`vault_game_full_${id}`, JSON.stringify(data))
      return { data, error: null }
    }
  } catch (err) {
    if (cachedData) {
      return { data: cachedData, error: null }
    }
    return { data: null, error: err }
  }

  return { data: null, error: new Error('Unknown error') }
}

// ---------- Play session + feedback ----------
export async function createPlaySession({ gameId, playedOn, groupSize, durationMinutes, notes }) {
  const { data, error } = await supabase
    .from('play_sessions')
    .insert({
      game_id: gameId,
      played_on: playedOn,
      group_size: groupSize,
      duration_minutes: durationMinutes,
      notes,
    })
    .select()
    .single()
  return { data, error }
}

export async function createFeedback({ playSessionId, enjoyment, easeOfExplanation, playAgain, notes }) {
  const { data, error } = await supabase
    .from('feedback')
    .insert({
      play_session_id: playSessionId,
      enjoyment,
      ease_of_explanation: easeOfExplanation,
      play_again: playAgain,
      notes,
    })
    .select()
    .single()
  return { data, error }
}

export async function fetchArchivedGames() {
  const { data, error } = await supabase
    .from('games')
    .select('*, categories(name)')
    .eq('status', 'archived')
    .order('updated_at', { ascending: false })
  return { data, error }
}

export async function restoreGame(id) {
  const { data, error } = await supabase
    .from('games')
    .update({ status: 'active' })
    .eq('id', id)
    .select()
    .single()
  return { data, error }
}

// ---------- Play sessions ----------
export async function fetchPlaySessions(limit = 100) {
  const { data, error } = await supabase
    .from('play_sessions')
    .select('*, games(id, name, categories(name))')
    .order('played_on', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit)
  return { data, error }
}

// ---------- Needs-review games ----------
export async function fetchGamesNeedingReview() {
  const { data, error } = await supabase
    .from('games')
    .select('*, categories(name)')
    .or('testing_status.eq.needs_review,group_size_confidence.eq.unassessed')
    .neq('status', 'archived')
    .order('name', { ascending: true })
  return { data, error }
}

// ---------- Public (anon) queries ----------
// These work without authentication. RLS enforces that only public,
// active games are visible.

export async function fetchPublicGames() {
  const { data, error } = await supabase
    .from('games')
    .select('*, categories(name), game_tags(tags(id, name, tag_group))')
    .eq('is_public', true)
    .eq('status', 'active')
    .order('name', { ascending: true })
  return { data, error }
}

export async function fetchPublicGameById(id) {
  const { data, error } = await supabase
    .from('games')
    .select(`
      *,
      categories(name),
      game_tags(tags(id, name, tag_group)),
      game_variations(id, title, description, variation_type, sort_order),
      game_adaptations(id, title, description, sort_order)
    `)
    .eq('id', id)
    .eq('is_public', true)
    .eq('status', 'active')
    .single()
  return { data, error }
}

// ---------- Analytics ----------

// Sessions recorded this calendar month
export async function countSessionsThisMonth() {
  const now = new Date()
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .slice(0, 10)
  const { count, error } = await supabase
    .from('play_sessions')
    .select('*', { count: 'exact', head: true })
    .gte('played_on', firstOfMonth)
  return { count, error }
}

// Sessions per month for the last N months (default 6)
// Returns an array of { month: "YYYY-MM", label: "Dec", count: N } oldest first.
export async function fetchSessionsPerMonth(months = 6) {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1)
    .toISOString()
    .slice(0, 10)

  const { data, error } = await supabase
    .from('play_sessions')
    .select('played_on')
    .gte('played_on', start)

  if (error) return { data: [], error }

  // Group by month locally
  const counts = new Map()
  // Pre-seed every month in the range with zero
  for (let i = 0; i < months; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1) + i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString(undefined, { month: 'short' })
    counts.set(key, { month: key, label, count: 0 })
  }
  for (const row of data || []) {
    const key = row.played_on.slice(0, 7) // "YYYY-MM"
    if (counts.has(key)) {
      counts.get(key).count += 1
    }
  }

  return { data: Array.from(counts.values()), error: null }
}

// Most-played games, top N (default 5)
// Returns { id, name, count }[]
export async function fetchMostPlayed(limit = 5) {
  const { data, error } = await supabase
    .from('play_sessions')
    .select('game_id, games(id, name)')

  if (error) return { data: [], error }

  const counts = new Map()
  for (const row of data || []) {
    if (!row.game_id) continue
    const name = row.games?.name || 'Unknown'
    if (!counts.has(row.game_id)) {
      counts.set(row.game_id, { id: row.game_id, name, count: 0 })
    }
    counts.get(row.game_id).count += 1
  }

  const sorted = Array.from(counts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)

  return { data: sorted, error: null }
}