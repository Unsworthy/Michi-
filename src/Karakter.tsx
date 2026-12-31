import { useState } from 'react'
import { tr } from './i18n'
import './gerak.css'

// [level minimal, hiasan]
const HIASAN: [number, string][] = [[1, ''], [2, '🎀'], [4, '🎓'], [6, '⛑️'], [8, '🎩'], [10, '👑']]
const XP_PER_LEVEL = 300

export default function Karakter({ lessons, scores }: { lessons: number; scores: number[] }) {
  // XP: 50 per pelajaran lulus, ditambah sepersepuluh nilai tiap tes
  const xp = lessons * 50 + scores.reduce((sum, s) => sum + Math.round(s / 10), 0)
  const level = Math.floor(xp / XP_PER_LEVEL) + 1
  const [hat, setHat] = useState(localStorage.getItem('hiasan') ?? '')
  const [hewan, setHewan] = useState(localStorage.getItem('hewan') ?? '🦊')
  const [jump, setJump] = useState(0)
  const pick = (key: string, value: string, set: (v: string) => void) => { localStorage.setItem(key, value); set(value) }

  return <section className="card text-center">
    <button key={jump} className="pop relative cursor-pointer" onClick={() => setJump(jump + 1)}>
      <span className="ngambang text-8xl">{hewan}</span>
      {hat && <span className="ngambang absolute -top-4 left-1/2 -translate-x-1/2 text-5xl">{hat}</span>}
    </button>
    <p className="text-xl font-bold">Level {level}</p>
    <progress value={xp % XP_PER_LEVEL} max={XP_PER_LEVEL} />
    <small>{tr('{n} XP lagi untuk naik level', { n: XP_PER_LEVEL - (xp % XP_PER_LEVEL) })}</small>
    <div>{['🦊', '🐱', '🐼', '🐸', '🐶'].map(a => <button key={a} className={`btn text-2xl ${hewan === a ? 'primary' : ''}`} onClick={() => pick('hewan', a, setHewan)}>{a}</button>)}</div>
    <div>{HIASAN.map(([min, h]) => <button key={min} disabled={level < min} className={`btn text-xl disabled:opacity-40 ${hat === h ? 'primary' : ''}`}
      onClick={() => pick('hiasan', h, setHat)}>{level < min ? `🔒 Lv${min}` : h || '🚫'}</button>)}</div>
  </section>
}

export function Sakura() {
  return <div className="sakura" aria-hidden>{Array.from({ length: 8 }, (_, i) =>
    <span key={i} style={{ left: `${i * 13}%`, animationDuration: `${11 + (i % 4) * 3}s`, animationDelay: `${-i * 2}s` }}>🌸</span>)}</div>
}
