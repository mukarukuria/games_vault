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