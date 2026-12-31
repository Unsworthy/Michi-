import { useEffect, useState } from 'react'
import { db } from './supabase'
import { tr } from './i18n'
import { LEVELS } from './quiz'

const AVATARS = ['🦊', '🐱', '🐼', '🐸', '🐉', '🥷', '👘', '🍣', '🌸', '⛩️', '🗻', '🎌']
type P = { name: string; avatar: string; bio: string; target: string }

export default function Profile({ lessons, tests, average }: { lessons: number; tests: number; average: number }) {
  const [p, setP] = useState<P>({ name: '', avatar: '🦊', bio: '', target: 'N5' })
  const [id, setId] = useState('')
  const [note, setNote] = useState({ type: '', text: '' })

  useEffect(() => {
    db.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      setId(user.id)
      const { data, error } = await db.from('profiles').select('name,avatar,bio,target').eq('id', user.id).maybeSingle()
      if (error) setNote({ type: 'bad', text: error.message })
      else if (data) setP(data as P)
    })
  }, [])

  async function save() {
    const { error } = await db.from('profiles').upsert({ id, ...p })
    setNote(error ? { type: 'bad', text: error.message } : { type: 'good', text: tr('Profil tersimpan.') })
  }

  const title = lessons >= 100 ? 'Sensei 先生' : lessons >= 30 ? 'Senpai 先輩' : lessons >= 5 ? 'Gakusei 学生' : 'Shoshinsha 初心者'

  // gambar kartu di canvas lalu unduh sebagai PNG
  function download() {
    const c = document.createElement('canvas')
    c.width = 1000; c.height = 600
    const g = c.getContext('2d')!
    const sky = g.createLinearGradient(0, 0, 1000, 600)
    sky.addColorStop(0, '#2b1b5a'); sky.addColorStop(0.6, '#a8356f'); sky.addColorStop(1, '#ff8a5c')
    g.fillStyle = sky; g.fillRect(0, 0, 1000, 600)
    g.fillStyle = '#fff'; g.textAlign = 'center'
    g.font = '130px sans-serif'; g.fillText(p.avatar, 500, 170)
    g.font = 'bold 56px sans-serif'; g.fillText(p.name || 'Michi', 500, 260, 900)
    g.font = '32px sans-serif'; g.fillText(`${title} · ${tr('Target')} ${p.target}`, 500, 312)
    g.fillText(p.bio, 500, 368, 900)
    const stats: [number | string, string][] = [[lessons, tr('Pelajaran')], [tests, tr('Tes dikerjakan')], [`${average}%`, tr('Rata-rata')]]
    stats.forEach(([value, label], i) => {
      g.font = 'bold 60px sans-serif'; g.fillText(String(value), 220 + i * 280, 470)
      g.font = '28px sans-serif'; g.fillText(label, 220 + i * 280, 512)
    })
    g.font = '24px sans-serif'; g.fillText('道 Michi', 500, 570)
    const a = document.createElement('a')
    a.href = c.toDataURL('image/png'); a.download = 'kartu-michi.png'; a.click()
  }

  return <>
    <section className="hero text-center">
      <div className="text-7xl">{p.avatar}</div>
      <h2 className="text-2xl font-bold">{p.name || 'Michi'}</h2>
      <p>{title} · {tr('Target')} {p.target}</p>
      <p>{p.bio}</p>
      <div className="stats"><div><b>{lessons}</b><small>{tr('Pelajaran')}</small></div><div><b>{tests}</b><small>{tr('Tes dikerjakan')}</small></div><div><b>{average}%</b><small>{tr('Rata-rata')}</small></div></div>
    </section>
    <button className="btn primary w-full" onClick={download}>📸 {tr('Unduh kartu pamer')}</button>

    <section className="card space-y-3">
      <h3 className="font-bold">{tr('Edit profil')}</h3>
      <input className="field" maxLength={30} value={p.name} placeholder={tr('Nama')} onChange={e => setP({ ...p, name: e.target.value })} />
      <input className="field" maxLength={100} value={p.bio} placeholder="Bio" onChange={e => setP({ ...p, bio: e.target.value })} />
      <div className="grid grid-cols-6">{AVATARS.map(a => <button key={a} className={`btn text-2xl ${p.avatar === a ? 'primary' : ''}`} onClick={() => setP({ ...p, avatar: a })}>{a}</button>)}</div>
      <div>{LEVELS.map(l => <button key={l} className={`btn ${p.target === l ? 'primary' : ''}`} onClick={() => setP({ ...p, target: l })}>{l}</button>)}</div>
      <button className="btn primary w-full" disabled={!id} onClick={save}>{tr('Simpan')}</button>
      {note.text && <p role="status" className={`note ${note.type}`}>{note.text}</p>}
    </section>
  </>
}
