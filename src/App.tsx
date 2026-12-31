import { trLabel } from './i18n'
import { useSaved, forget } from './useSaved'
import { tr, getLang, setLang } from './i18n'
import { useCallback, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { db } from './supabase'
import Auth from './Auth'
import Quiz, { say } from './QuizView'
import { HIRA, KATA } from './kana'
import { meaning, romaji, romajiOn, setRomaji } from './reading'
import KanjiTab from './KanjiTab'
import Tracker from './Tracker'
import Back from './Back'
import VoiceWarning from './VoiceWarning'
import Profile from './Profile'
import Karakter, { Sakura } from './Karakter'
import KanaGame from './KanaGame'
import GambarQuiz from './GambarQuiz'
import { X } from './content.js'
import { LEVELS, buildQuiz, lesson, lessonCount, makeQ, shuffle, type Data, type Level, type Q } from './quiz'

type Attempt = { id: number; kind: string; label: string; level: Level | null; score: number; created_at: string }
type Running = { title: string; questions: Q[]; kind: string; level: Level | null; lessons?: number[] }
const TABS = ['Tracker', 'Belajar', 'Kanji', 'Latihan', 'Riwayat'] as const
export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  const [lang, set] = useState(getLang())
  const [latin, setLatin] = useState(romajiOn())
  return <>
    <div className="langs">{([['id', 'Indonesia'], ['en', 'English'], ['ja', '日本語']] as const).map(([k, label]) =>
      <button key={k} className={lang === k ? 'on' : ''} onClick={() => { setLang(k); set(k) }}>{label}</button>)}
      <button className={latin ? 'on' : ''} aria-pressed={latin} onClick={() => { setRomaji(!latin); setLatin(!latin) }}>Romaji</button></div>
    {session ? <Home key={session.user.id} /> : <Auth />}
  </>
}

function Home() {
  const latin = romajiOn()
  const [data, setData] = useState<Data>()
  const [done, setDone] = useState(new Set<string>())
  const [history, setHistory] = useState<Attempt[]>([])
  const [tab, setTab] = useSaved<(typeof TABS)[number] | 'Profil'>('tab', 'Tracker')
  const [level, setLevel] = useSaved<Level>('level', 'N5')
  const [open, setOpen] = useSaved<number | null>('open', null)
  const [run, setRun] = useSaved<Running | null>('run', null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const [p, a] = await Promise.all([
      db.from('lesson_progress').select('level,lesson'),
      db.from('attempts').select('*').order('created_at', { ascending: false }).limit(1000),
    ])
    setError(p.error?.message ?? a.error?.message ?? '')
    setDone(new Set(p.data?.map(r => `${r.level}-${r.lesson}`)))
    setHistory((a.data ?? []) as Attempt[])
  }, [])
  useEffect(() => { load(); fetch(`${import.meta.env.BASE_URL}data.json`).then(r => r.json()).then(setData) }, [load])

  async function finish(r: Running, score: number) {
    const { error } = await db.from('attempts').insert({ kind: r.kind, label: r.title, level: r.level, score })
    if (error) return error.message
    if ((r.kind === 'pelajaran' || r.kind === 'ujian') && score >= 70) {
      const res = await db.from('lesson_progress').upsert(r.lessons!.map(lesson => ({ level: r.level, lesson })))
      if (res.error) return res.error.message
    }
    await load()
    return null
  }

  if (!data) return <p className="p-6">Memuat materi…</p>
  if (run) return <main><Quiz title={run.title} questions={run.questions} onFinish={s => finish(run, s)} onClose={() => { setRun(null); scrollTo(0, 0) }} /></main>

  const count = lessonCount(data, level)
  const current = open === null ? null : lesson(data, level, open)
  const levels = <div>{LEVELS.map(l => <button key={l} className={`btn ${l === level ? 'primary' : ''}`} onClick={() => { setLevel(l); setOpen(null) }}>{l}</button>)}</div>
  const startQuiz = (kind: string, title: string, lessons: number[], n: number, one?: number) =>
    setRun({ kind, title, level, lessons, questions: buildQuiz(data, level, lessons, n) })

  return (
    <main>
      <Sakura />
      <header className="hero">
        <div className="flex items-center justify-between"><h1 className="text-3xl font-bold">道 Michi</h1><div><button className="btn" onClick={() => setTab('Profil')}>👤 {tr('Profil')}</button><button className="btn" onClick={() => { forget(); db.auth.signOut() }}>{tr('Keluar')}</button></div></div>
        <p>{tr('Michi artinya “jalan”. {n} pelajaran sudah kamu lewati.', { n: done.size })}</p>
      </header>
      <nav className="tabs">{TABS.map(t => <button key={t} className={t === tab ? 'on' : ''} onClick={() => setTab(t)}>{tr(t)}</button>)}</nav>
      {error && <p className="note bad">{error}</p>}
      <VoiceWarning />

      {tab === 'Tracker' && <Karakter lessons={done.size} scores={history.map(h => h.score)} />}
      {tab === 'Tracker' && <Tracker data={data} done={done} history={history}
        onStudy={l => { setLevel(l); setOpen(null); setTab('Belajar'); scrollTo(0, 0) }} />}

      {tab === 'Profil' && <Profile lessons={done.size} tests={history.length}
        average={history.length ? Math.round(history.reduce((s, h) => s + h.score, 0) / history.length) : 0} />}

      {tab === 'Belajar' && <>
        {([['Hiragana', HIRA], ['Katakana', KATA]] as const).map(([name, list]) => <details key={name} className="card">
          <summary>{tr('Tahap 0')}: {name}</summary>
          <div className="grid grid-cols-5 gap-1">{list.map(([c, r]) => <button key={c} className="btn" onClick={() => say(c)}><span className="text-2xl">{c}</span><br /><small>{r}</small></button>)}</div>
          <button className="btn primary" onClick={() => setRun({ kind: 'kana', title: `Kuis ${name}`, level: null, questions: shuffle([...list]).slice(0, 15).map(([c, r]) => ({ ...makeQ('Cara baca {x}', r, list.map(z => z[1])), v: { x: c }, n: c })) })}>{tr('Kuis')} {name}</button>
        </details>)}
        {levels}
        {current ? <>
          <Back label={tr('Daftar pelajaran')} onClick={() => setOpen(null)} />
          <button className="btn primary" onClick={() => startQuiz('pelajaran', `${level} pelajaran ${open! + 1}`, [open!], 10, open!)}>{tr('Tes pelajaran ini')}</button>
          {current.grammar && <div className="card cursor-pointer" onClick={() => say(current.grammar[2])}><b>{current.grammar[0]}</b>: {tr(current.grammar[1])}<br />🔊 {current.grammar[2]}{latin && <><br /><small>{romaji((data as unknown as { gr: Record<string, string> }).gr[current.grammar[2]])}</small></>}</div>}
          {current.kanji.map(k => <div key={k[0]} className="card cursor-pointer" onClick={() => say(k[1].split('、')[0].replace(/[.-]/g, ''))}><span className="text-3xl">{k[0]}</span> 🔊 {meaning(k, 3, 2)}<br /><small>{k[1]}</small>{latin && <><br /><small>{romaji(k[1])}</small></>}</div>)}
          {current.words.map((w, i) => <div key={i} className="card cursor-pointer" onClick={() => say(w[1] || w[0])}><b>{w[0]}</b> {w[1]} 🔊{latin && <i className="opacity-70"> {romaji(w[1] || w[0])}</i>}<br />{meaning(w, 4, 2)}<br /><small onClick={e => { e.stopPropagation(); say(w[3].split(' / ')[0]) }}>{w[3] && '🔊 '}{w[3]}</small>{latin && w[5] && <><br /><small className="opacity-70">{romaji(w[5])}</small></>}</div>)}
        </> : <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: count }, (_, i) => {
            const end = i % 5 === 4 || i === count - 1
            const from = i - (i % 5)
            return <div key={i} className="contents">
              <button className={`btn ${done.has(`${level}-${i}`) ? '!border-green-600 !text-green-600' : ''}`} onClick={() => setOpen(i)}>{i + 1}</button>
              {end && <button className="btn col-span-5" onClick={() => startQuiz('ujian', `Ujian ${level} ${from + 1}–${i + 1}`, Array.from({ length: i - from + 1 }, (_, j) => from + j), 24)}>{tr('Ujian')} {from + 1}–{i + 1}</button>}
            </div>
          })}
        </div>}
      </>}

      {tab === 'Kanji' && <KanjiTab data={data} />}

      {tab === 'Latihan' && <><GambarQuiz /><KanaGame />{levels}
        <p className="note">{tr('JFT-Basic: 145 = A1, 175 = A2.1, 200 = A2 (dari 250). SSW terdiri dari jenjang 1 dan 2; latihan di sini setingkat dasar (SSW 1).')}</p>
        <button className="btn primary" onClick={() => startQuiz('simulasi', `Simulasi ${level}`, [...Array(count).keys()], 40)}>{tr('Mulai simulasi')} {level}</button>
        {Object.entries(X as Record<string, string[][]>).map(([name, list]) =>
          <button key={name} className="btn" onClick={() => setRun({ kind: 'latihan', title: name, level: null, questions: shuffle(list).map(([q, a, w, x, s]) => makeQ(q, a, w.split('|'), x, s)) })}>{trLabel(name)}</button>)}
      </>}

      {tab === 'Riwayat' && (history.length === 0 ? <p>{tr('Belum ada riwayat. Kerjakan satu tes dulu.')}</p> : history.map(h =>
        <div key={h.id} className="card flex justify-between"><span>{trLabel(h.label)}<br /><small>{new Date(h.created_at).toLocaleString({ id: 'id-ID', en: 'en-GB', ja: 'ja-JP' }[getLang()])}</small></span><b>{h.score}%</b></div>))}
      <p className="mt-6 text-sm opacity-70">{tr('Kosakata dan kanji')}: OpenJLPT (CC BY-SA 4.0), JMdict/KANJIDIC (EDRDG), Tatoeba, Jonathan Waller.</p>
    </main>
  )
}
