export default function MonthlySessionsChart({ data }) {
  // data = [{ month: "YYYY-MM", label: "Dec", count: N }, ...]
  const max = Math.max(1, ...data.map((d) => d.count))
  const total = data.reduce((sum, d) => sum + d.count, 0)

  if (data.length === 0) {
    return <p className="muted">No session history yet.</p>
  }

  if (total === 0) {
    return (
      <p className="muted">
        No sessions recorded in the last {data.length} months. Use "Record a play session" on any game to start tracking.
      </p>
    )
  }

  return (
    <div className="monthly-chart">
      {data.map((d) => (
        <div key={d.month} className="monthly-chart-col">
          <div className="monthly-chart-count">
            {d.count > 0 ? d.count : ''}
          </div>
          <div className="monthly-chart-bar-wrap">
            <div
              className="monthly-chart-bar"
              style={{ height: `${(d.count / max) * 100}%` }}
              title={`${d.label}: ${d.count} session${d.count === 1 ? '' : 's'}`}
            />
          </div>
          <div className="monthly-chart-label">{d.label}</div>
        </div>
      ))}
    </div>
  )
}