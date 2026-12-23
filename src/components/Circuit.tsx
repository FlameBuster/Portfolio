const CELL = 64 // matches the grid in index.css
const across = [2, 5, 9, 12]
const down = [3, 11, 17]

const Circuit = () => (
  <div className="circuit" aria-hidden="true">
    {across.map((n, i) => (
      <span key={n} className="x" style={{ top: n * CELL, animationDelay: `${i * 2.3}s` }} />
    ))}
    {down.map((n, i) => (
      <span key={n} className="y" style={{ left: n * CELL, animationDelay: `${1 + i * 3.1}s` }} />
    ))}
  </div>
)

export default Circuit
