export default function DashboardSkeleton() {
  return (
    <div className="skeleton-page">
      <div className="skeleton-stat-grid">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton-stat-card" />
        ))}
      </div>
      <div className="skeleton-block" style={{ height: 60 }} />
      <div className="skeleton-grid">
        <div className="skeleton-block" style={{ height: 180 }} />
        <div className="skeleton-block" style={{ height: 180 }} />
      </div>
    </div>
  )
}