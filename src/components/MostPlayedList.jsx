import { Link } from 'react-router-dom'

export default function MostPlayedList({ data }) {
  if (data.length === 0) {
    return (
      <p className="muted">
        No play sessions recorded yet. Pick a game and record what happens.
      </p>
    )
  }

  const max = Math.max(1, ...data.map((d) => d.count))

  return (
    <ul className="most-played">
      {data.map((d) => (
        <li key={d.id} className="most-played-row">
          <Link to={`/library/${d.id}`} className="most-played-name" title={d.name}>
            {d.name}
          </Link>
          <div className="most-played-bar-wrap">
            <div
              className="most-played-bar"
              style={{ width: `${(d.count / max) * 100}%` }}
            />
          </div>
          <span className="most-played-count">{d.count}</span>
        </li>
      ))}
    </ul>
  )
}