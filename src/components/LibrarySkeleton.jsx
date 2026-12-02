export default function LibrarySkeleton() {
  return (
    <div className="game-grid">
      {/* Show 6 fake cards */}
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <div key={i} className="skeleton-card">
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line skeleton-desc" />
          <div className="skeleton-line skeleton-desc short" />
          <div className="skeleton-line skeleton-meta" />
        </div>
      ))}
    </div>
  )
}