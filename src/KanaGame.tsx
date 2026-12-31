import { say } from './QuizView'
import { useSaved } from './useSaved'
import Fx from './Fx'
import { sound } from './sound'
import { tr } from './i18n'
import { useState } from 'react'
import { HIRA, KATA } from './kana'
import { makeQ, shuffle, type Q } from './quiz'
import Write from './Write'

const ALL = [...HIRA, ...KATA]

// 10 soal baru: huruf dari ronde sebelumnya tidak dipakai lagi
function newRound(used: string[]): { qs: Q[]; chars: string[] } {
  const picks = shuffle(ALL.filter(([c]) => !used.includes(c))).slice(0, 10)
  const qs = picks.map(([c, r]) => Math.random() < 0.5
    ? ({ ...makeQ('Cara baca {x}?', r, ALL.map(z => z[1])), v: { x: c } })
    : ({ ...makeQ('Mana huruf “{x}”?', c, (HIRA.some(h => h[0] === c) ? HIRA : KATA).map(z => z[0])), v: { x: r } }))
  return { qs, chars: picks.map(p => p[0]) }
}

export default function KanaGame() {
  const [round, setRound] = useSaved('kana.round', () => newRound([]))
  const [i, setI] = useSaved('kana.i', 0)
  const [right, setRight] = useSaved('kana.right', 0)
  const [picked, setPicked] = useSaved('kana.picked', '')
  const [open, setOpen] = useSaved('kana.open', false)
  const [writing, setWriting] = useState('')
  const reset = () => { setRound(newRound(round.chars)); setI(0); setRight(0); setPicked('') }
  const q = round.qs[i]
  return <>
    <details className="card" open={open} onToggle={e => setOpen(e.currentTarget.open)}><summary>{tr('Tebak kana (buat seru-seruan, tidak disimpan)')}</summary>
      {q ? <>
        <div key={i} className={`enter ${picked ? (picked === q.a ? 'win' : 'lose') : ''}`}>{picked === q.a && <Fx />}<p className="text-2xl">{tr(q.q, q.v)}</p>
        <div className="grid grid-cols-2">{q.o.map(o => <button key={o} disabled={picked !== ''}
          className={`btn text-xl ${picked && o === q.a ? '!border-green-600 !text-green-600' : picked === o ? '!border-red-600 !text-red-600' : ''}`}
          onClick={() => { setPicked(o); sound(o === q.a); if (o === q.a) setTimeout(() => say(/[ぁ-ヶ]/.test(q.a) ? q.a : q.v?.x ?? ''), 350); if (o === q.a) setRight(right + 1) }}>{o}</button>)}</div>
        {picked && <button className="btn primary" onClick={() => { setI(i + 1); setPicked('') }}>{tr('Lanjut')}</button>}</div>
      </> : <p className="text-2xl">{tr('Benar {r} dari {n}', { r: right, n: round.qs.length })} 🎉</p>}
      <button className="btn" onClick={reset}>{tr('Acak lagi')}</button>
    </details>
    <details className="card"><summary>{tr('Latihan menulis kana')}</summary>
      <button className="btn primary" onClick={() => setWriting(shuffle(ALL.filter(z => z[0] !== writing))[0][0])}>{tr('Huruf acak')}</button>
      {writing && <><p>{tr('Bunyi')}: <b>{ALL.find(z => z[0] === writing)![1]}</b></p><Write char={writing} /></>}
    </details>
  </>
}
