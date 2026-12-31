import { tr } from './i18n'
import { LEVELS, lessonCount, type Data, type Level } from './quiz'

const PASS: Record<Level, number> = { N5: 80, N4: 90, N3: 95, N2: 90, N1: 100 }
const DESC: Record<Level, string> = { N5: 'Kalimat sehari-hari sederhana', N4: 'Dasar lanjutan', N3: 'Menengah', N2: 'Menengah atas', N1: 'Mahir' }
type Result = { kind: string; level: Level | null; score: number }

export default function Tracker({ data, done, history, onStudy }: { data: Data; done: Set<string>; history: Result[]; onStudy: (l: Level) => void }) {
  const all = LEVELS.reduce((sum, l) => sum + lessonCount(data, l), 0)
  const percent = Math.round((done.size / all) * 100)
  const average = history.length ? Math.round(history.reduce((s, h) => s + h.score, 0) / history.length) : 0
  const levels = LEVELS.map(l => {
    const total = lessonCount(data, l)
    const n = [...done].filter(k => k.startsWith(l)).length
    const mocks = history.filter(h => h.kind === 'simulasi' && h.level === l).slice(0, 2)
    const ready = n / total >= 0.8 && mocks.length === 2 && mocks.every(m => m.score >= 70)
    return { l, total, n, ready, mocks }
  })
  const current = levels.find(x => !x.ready)?.l

  return <>
    <section className="card summary">
      <div className="ring" style={{ background: `conic-gradient(#c8402f ${percent}%, #8883 0)` }}><span>{percent}%</span></div>
      <div className="flex-1">
        <h2 className="text-xl font-bold">{tr('Perjalananmu')}</h2>
        <div className="stats">
          <div><b>{done.size}</b><small>{tr('Pelajaran')}</small></div>
          <div><b>{history.length}</b><small>{tr('Tes dikerjakan')}</small></div>
          <div><b>{average}%</b><small>{tr('Rata-rata')}</small></div>
        </div>
      </div>
    </section>
    <ol className="road">
      {levels.map(({ l, total, n, ready, mocks }) => <li key={l} className={ready ? 'ready' : ''}>
        <div className={`card level ${l === current ? 'now' : ''}`}>
          <div className="flex items-center gap-3">
            <span className="badge">{l}</span>
            <div className="flex-1"><b>{tr(DESC[l])}</b><br /><small>{tr('{n} dari {total} pelajaran', { n, total })}</small></div>
            <span className="chip">{ready ? tr('Siap coba ujian') : `${Math.round((n / total) * 100)}%`}</span>
          </div>
          <progress value={n} max={total} />
          <small>{tr('Simulasi terakhir: {m}. Ujian asli lulus di {p}/180.', { m: mocks.length ? mocks.map(m => `${m.score}%`).join(', ') : tr('belum ada'), p: PASS[l] })}</small>
          {l === current && <button className="btn primary w-full" onClick={() => onStudy(l)}>{tr('Lanjut belajar')}</button>}
        </div>
      </li>)}
    </ol>
  </>
}
