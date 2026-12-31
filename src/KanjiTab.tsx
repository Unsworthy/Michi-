import { useSaved } from './useSaved'
import { tr } from './i18n'
import { useCallback, useEffect, useState } from 'react'
import { db } from './supabase'
import Quiz from './QuizView'
import { meaning, romaji, romajiOn } from './reading'
import Back from './Back'
import Write from './Write'
import { LEVELS, makeQ, shuffle, type Data, type Level, type Q } from './quiz'

const SIZE = 10
const setsIn = (d: Data, l: Level) => Math.ceil(d[l].k.length / SIZE)
const name = (l: Level, i: number) => `Kanji ${l} set ${i + 1}`

export default function KanjiTab({ data }: { data: Data }) {
  const [passed, setPassed] = useState(new Set<string>())
  const [level, setLevel] = useSaved<Level>('kanji.level', 'N5')
  const [set, setSet] = useSaved<number | null>('kanji.set', null)
  const [char, setChar] = useState('')
  const [questions, setQuestions] = useSaved<Q[] | null>('kanji.soal', null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { data: rows, error } = await db.from('attempts').select('label').eq('kind', 'kanji').gte('score', 70)
    setError(error?.message ?? '')
    setPassed(new Set(rows?.map(r => r.label as string)))
  }, [])
  useEffect(() => { load() }, [load])

  const count = (l: Level) => Array.from({ length: setsIn(data, l) }, (_, i) => name(l, i)).filter(n => passed.has(n)).length
  // level terbuka kalau semua set di level sebelumnya lulus
  const unlocked = (i: number) => LEVELS.slice(0, i).every(l => count(l) === setsIn(data, l))
  const list = set === null ? [] : data[level].k.slice(set * SIZE, (set + 1) * SIZE)

  if (questions) return <Quiz title={name(level, set!)} questions={questions} onClose={() => setQuestions(null)}
    onFinish={async score => {
      const { error } = await db.from('attempts').insert({ kind: 'kanji', label: name(level, set!), level, score })
      if (!error) await load()
      return error?.message ?? null
    }} />

  return <>
    {error && <p className="note bad">{error}</p>}
    <div>{LEVELS.map((l, i) => <button key={l} disabled={!unlocked(i)} className={`btn ${l === level ? 'primary' : ''} disabled:opacity-40`}
      onClick={() => { setLevel(l); setSet(null); setChar('') }}>{unlocked(i) ? '' : '🔒 '}{l}</button>)}</div>
    <p className="note">{tr('{a} dari {b} set lulus. Lulus semua set (nilai minimal 70%) untuk membuka level berikutnya.', { a: count(level), b: setsIn(data, level) })}</p>

    {set === null ? <div className="grid grid-cols-5 gap-1">
      {Array.from({ length: setsIn(data, level) }, (_, i) =>
        <button key={i} className={`btn ${passed.has(name(level, i)) ? '!border-green-600 !text-green-600' : ''}`} onClick={() => setSet(i)}>{i + 1}</button>)}
    </div> : <>
      <Back label={tr('Daftar set')} onClick={() => { setSet(null); setChar('') }} />
      <button className="btn primary" onClick={() => setQuestions(shuffle(list).map(k => ({ ...makeQ('Arti kanji {x}?', meaning(k, 3, 2), data[level].k.map(z => meaning(z, 3, 2))), r: romaji(k[1]), v: { x: k[0] }, n: k[1].split('、')[0].replace(/[.-]/g, '') })))}>{tr('Tes set ini')}</button>
      {char && <div className="card"><Write char={char} /></div>}
      {list.map(k => <div key={k[0]} className="card flex items-center justify-between">
        <div><span className="text-3xl">{k[0]}</span> {meaning(k, 3, 2)}<br /><small>{k[1]}</small>{romajiOn() && <><br /><small>{romaji(k[1])}</small></>}</div>
        <button className="btn" onClick={() => { setChar(k[0]); scrollTo(0, 0) }}>{tr('Latih tulis')}</button></div>)}
    </>}
  </>
}
