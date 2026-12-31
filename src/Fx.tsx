import type { CSSProperties } from 'react'
export default function Fx() {
  return <span className="fx" aria-hidden>{Array.from({ length: 16 }, (_, i) =>
    <i key={i} style={{ '--a': `${i * 22.5}deg`, background: ['#c8402f', '#1d8a55', '#e8b23a', '#3b82c4'][i % 4] } as CSSProperties} />)}</span>
}
