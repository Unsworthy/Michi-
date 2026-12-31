import { tr } from './i18n'
import Confirm from './Confirm'
import { useSaved } from './useSaved'
import { useState } from 'react'
import { toRomaji } from 'wanakana'
import { db } from './supabase'
import { say } from './QuizView'
import { sound } from './sound'
import Back from './Back'
import Fx from './Fx'
import { shuffle } from './quiz'

// [gambar, kata]. Gambar boleh emoji, atau file di folder public, misalnya '/quiz/tas.png'
const SOAL: [string, string][] = [
  ['/quiz/1f535.svg', 'あおい'], ['/quiz/1f534.svg', 'あかい'], ['/quiz/1f392.svg', 'かばん'], ['/quiz/1f431.svg', 'ねこ'], ['/quiz/1f436.svg', 'いぬ'], ['/quiz/1f41f.svg', 'さかな'],
  ['/quiz/1f34e.svg', 'りんご'], ['/quiz/1f35a.svg', 'ごはん'], ['/quiz/1f4a7.svg', 'みず'], ['/quiz/1f4d6.svg', 'ほん'], ['/quiz/270f.svg', 'えんぴつ'], ['/quiz/1f697.svg', 'くるま'],
  ['/quiz/1f6b2.svg', 'じてんしゃ'], ['/quiz/1f3eb.svg', 'がっこう'], ['/quiz/2602.svg', 'かさ'], ['/quiz/231a.svg', 'とけい'], ['/quiz/1f45e.svg', 'くつ'], ['/quiz/1f338.svg', 'さくら'],
  ['/quiz/26f0.svg', 'やま'], ['/quiz/1f3e0.svg', 'いえ'],
]

function newRound() {
  return shuffle(SOAL).slice(0, 10).map(([img, kata]) => {
    const answer = toRomaji(kata)
    const others = shuffle(SOAL.map(s => toRomaji(s[1])).filter(r => r !== answer)).slice(0, 3)
    return { img, kata, answer, options: shuffle([answer, ...others]) }
  })
}

export default function GambarQuiz() {
  const [round, setRound] = useSaved<ReturnType<typeof newRound> | null>('gambar.round', null)
  const [i, setI] = useSaved('gambar.i', 0)
  const [right, setRight] = useSaved('gambar.right', 0)
  const [picked, setPicked] = useSaved('gambar.picked', '')
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState('')
  const start = () => { setRound(newRound()); setI(0); setRight(0); setPicked(''); setError('') }

  if (!round) return <button className="btn primary w-full" onClick={start}>🖼️ {tr('Latihan soal bergambar')}</button>

  const q = round[i]
  const score = Math.round((right / round.length) * 100)

  async function next() {
    setI(i + 1); setPicked('')
    if (i + 1 === round!.length) {
      const { error } = await db.from('attempts').insert({ kind: 'latihan', label: 'Soal bergambar', score })
      setError(error?.message ?? '')
    }
  }

  return <>
    <Back label={tr('Tutup latihan')} onClick={() => q ? setAsking(true) : setRound(null)} />
    {asking && <Confirm onNo={() => setAsking(false)} onYes={() => { setAsking(false); setRound(null) }} />}
    {q ? <div key={i} className={`card enter ${picked ? (picked === q.answer ? 'win' : 'lose') : ''}`}>
      {picked === q.answer && <Fx />}
      <small>{tr('soal {i} dari {n}', { i: i + 1, n: round.length })}</small>
      <div className="my-3 grid place-items-center rounded-xl bg-gray-200 p-4">
        {q.img.startsWith('/') ? <img src={import.meta.env.BASE_URL + q.img.slice(1)} alt="" className="ngambang h-44 w-44" /> : <span className="text-8xl">{q.img}</span>}
      </div>
      <p>{tr('Ubah ke Romaji (huruf Latin)!')}</p>
      <button className="text-3xl" onClick={() => say(q.kata)}>「{q.kata}」🔊</button>
      <div className="grid grid-cols-2">{q.options.map((o, n) => <button key={o} disabled={picked !== ''}
        className={`btn text-left ${picked && o === q.answer ? '!border-green-600 !text-green-600' : picked === o ? '!border-red-600 !text-red-600' : ''}`}
        onClick={() => { setPicked(o); sound(o === q.answer); if (o === q.answer) setTimeout(() => say(q.kata), 350); if (o === q.answer) setRight(right + 1) }}>{'abcd'[n]}) {o}</button>)}</div>
      {picked && <button className="btn primary w-full" onClick={next}>{tr('Lanjut')}</button>}
      <p className="mt-2 text-xs opacity-70">Twemoji (CC BY 4.0)</p>
    </div> : <div className="card enter text-center">
      {score >= 70 && <Fx />}
      <p className="pop text-5xl">{score}%</p>
      <p>{tr('Benar {r} dari {n}', { r: right, n: round.length })}</p>
      {error && <p className="note bad">{tr('Gagal menyimpan')}: {error}</p>}
      <button className="btn primary" onClick={start}>{tr('Acak lagi')}</button>
    </div>}
  </>
}
