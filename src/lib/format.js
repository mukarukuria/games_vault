// Format a play-time range: "5 min", "5–10 min", or "—"
export function formatTime(min, max) {
  if (!min && !max) return '—'
  if (min && max && min === max) return `${min} min`
  if (min && max) return `${min}–${max} min`
  if (min) return `${min}+ min`
  return `up to ${max} min`
}

// Format a group-size range: "6–20" or "—"
export function formatGroupSize(min, max) {
  if (!min && !max) return '—'
  if (min && max) return `${min}–${max}`
  if (min) return `${min}+`
  return `up to ${max}`
}

// Capitalise the first letter: "easy" → "Easy"
export function capitalise(str) {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

// Format an ISO timestamp as a friendly relative time: "5 min ago", "3 days ago", "2 months ago"
export function timeAgo(iso) {
  if (!iso) return ''
  const then = new Date(iso).getTime()
  const now = Date.now()
  const diffSec = Math.floor((now - then) / 1000)

  if (diffSec < 60) return 'just now'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin} min ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr} hr ago`
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay < 7) return `${diffDay} day${diffDay === 1 ? '' : 's'} ago`
  const diffWk = Math.floor(diffDay / 7)
  if (diffWk < 5) return `${diffWk} week${diffWk === 1 ? '' : 's'} ago`
  const diffMo = Math.floor(diffDay / 30)
  if (diffMo < 12) return `${diffMo} month${diffMo === 1 ? '' : 's'} ago`
  const diffYr = Math.floor(diffDay / 365)
  return `${diffYr} year${diffYr === 1 ? '' : 's'} ago`
}

// Category tint colours — used for game card left-border strips and chips.
// Keyed by category ID. Defaults to a neutral grey for unknown categories.
export const CATEGORY_COLORS = {
  1: { border: '#93c5fd', bg: '#dbeafe', text: '#1e40af' },  // Seated — blue
  2: { border: '#fdba74', bg: '#fed7aa', text: '#9a3412' },  // Moving — peach
  3: { border: '#c4b5fd', bg: '#e9d5ff', text: '#6b21a8' },  // Words — lavender
  4: { border: '#6ee7b7', bg: '#d1fae5', text: '#065f46' },  // Team — mint
  5: { border: '#fcd34d', bg: '#fef3c7', text: '#92400e' },  // Bible — amber
}

export function categoryColors(categoryId) {
  return CATEGORY_COLORS[categoryId] || {
    border: '#d5e6e0', bg: '#f0f7f5', text: '#67797d',
  }
}