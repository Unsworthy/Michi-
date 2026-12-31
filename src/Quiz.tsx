import { useState } from 'react'
import type { Q } from './quiz'
export const say = (t: string) => { const u = new SpeechSynthesisUtterance(t); u.lang = 'ja-JP'; speechSynthesis.cancel(); speechSynthesis.speak(u) }
export default function Quiz({ title, questions, onFinish, onClose }: { title: string; questions: Q[]; onFinish: (score: number) => Promise<string | null>; onClose: () => void }) {
  const [i, setI] = useState(0)
  const [right, setRight] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const q = questions[i]
  async function next() {
    if (i + 1 < questions.length) { setI(i + 1); setPicked(null); return }
    const s = Math.round((right / questions.length) * 100)
    setScore(s)
    setError(await onFinish(s))
  }
  if (score !== null) return (
    <div className="card"><h2>{title}</h2><p className="text-3xl">{score}%</p>
      <p>{score >= 70 ? 'Lulus target latihan.' : 'Belum 70%, ulangi lagi.'}</p>
      {error && <p className="text-red-600">Gagal menyimpan: {error}</p>}
      <button className="btn" onClick={onClose}>Kembali</button></div>
  )
  return (
    <div className="card"><small>{title}, soal {i + 1} dari {questions.length}</small>
      <h3 className="my-2 text-xl">{q.q}</h3>
      {q.s && <button className="btn" onClick={() => say(q.s!)}>Putar suara</button>}
      {q.o.map(o => (
        <button key={o} disabled={picked !== null} className={`btn block w-full text-left ${picked && o === q.a ? '!border-green-600 !text-green-600' : picked === o ? '!border-red-600 !text-red-600' : ''}`}
          onClick={() => { setPicked(o); if (o === q.a) setRight(right + 1) }}>{o}</button>
      ))}
      {picked && <><p>{q.x}</p><button className="btn primary" onClick={next}>Lanjut</button></>}
    </div>
  )
}
