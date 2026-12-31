import { trLabel } from './i18n'
import Confirm from './Confirm'
import { useSaved, forget } from './useSaved'
import { tr } from './i18n'
import { useState } from 'react'
import type { Q } from './quiz'
export const say = (t: string) => {
  const u = new SpeechSynthesisUtterance(t)
  u.lang = 'ja-JP'
  const voice = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-').startsWith('ja'))
  if (voice) u.voice = voice
  speechSynthesis.cancel()
  speechSynthesis.speak(u)
}
import { romajiOn } from './reading'
import Back from './Back'
import Fx from './Fx'
import { sound } from './sound'
export default function Quiz({ title, questions, onFinish, onClose }: { title: string; questions: Q[]; onFinish: (score: number) => Promise<string | null>; onClose: () => void }) {
  const id = `quiz:${title}:${questions[0].q}:${questions[0].o.join('|')}:`
  const [i, setI] = useSaved(id + 'i', 0)
  const [right, setRight] = useSaved(id + 'right', 0)
  const [picked, setPicked] = useSaved<string | null>(id + 'picked', null)
  const [score, setScore] = useSaved<number | null>(id + 'score', null)
  const [asking, setAsking] = useState(false)
  const close = () => { onClose(); setTimeout(() => forget(id)) }
  const [error, setError] = useState<string | null>(null)
  const q = questions[i]
  async function next() {
    if (i + 1 < questions.length) { setI(i + 1); setPicked(null); return }
    const s = Math.round((right / questions.length) * 100)
    setScore(s)
    setError(await onFinish(s))
  }
  if (score !== null) return (
    <div className="card enter">{score >= 70 && <Fx />}<h2>{trLabel(title)}</h2><p className="text-5xl pop">{score}%</p>
      <p>{score >= 70 ? tr('Lulus target latihan.') : tr('Belum 70%, ulangi lagi.')}</p>
      {error && <p className="text-red-600">Gagal menyimpan: {error}</p>}
      <button className="btn" onClick={close}>{tr('Kembali')}</button></div>
  )
  return (
    <>
    <Back label={tr('Keluar dari tes')} onClick={() => setAsking(true)} />
    {asking && <Confirm onNo={() => setAsking(false)} onYes={close} />}
    <div key={i} className={`card enter ${picked ? (picked === q.a ? 'win' : 'lose') : ''}`}>{picked === q.a && <Fx />}<small>{trLabel(title)}, {tr('soal {i} dari {n}', { i: i + 1, n: questions.length })}</small>
      <progress value={i + 1} max={questions.length} />
      <h3 className="my-2 text-xl">{tr(q.q, q.v && { x: tr(q.v.x) })}</h3>
      {romajiOn() && q.r && <p className="opacity-70">{q.r}</p>}
      {q.s && <button className="btn" onClick={() => say(q.s!)}>{tr('Putar suara')}</button>}
      {q.o.map(o => (
        <button key={o} disabled={picked !== null} className={`btn block w-full text-left ${picked && o === q.a ? '!border-green-600 !text-green-600' : picked === o ? '!border-red-600 !text-red-600' : ''}`}
          onClick={() => { setPicked(o); sound(o === q.a); if (o === q.a && q.n) setTimeout(() => say(q.n!), 350); if (o === q.a) setRight(right + 1) }}>{o}</button>
      ))}
      {picked && <><p className="pop text-xl">{picked === q.a ? '⭕ 正解！' : '❌ 残念…'}</p><p>{q.x && tr(q.x)}</p><button className="btn primary" onClick={next}>{tr('Lanjut')}</button></>}
    </div>
    </>
  )
}
