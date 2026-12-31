import { tr } from './i18n'
import { useEffect, useRef, useState, type PointerEvent } from 'react'

export default function Write({ char }: { char: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const [guide, setGuide] = useState(true)
  const clear = () => canvas.current!.getContext('2d')!.clearRect(0, 0, 300, 300)
  useEffect(clear, [char])

  function draw(e: PointerEvent<HTMLCanvasElement>, start: boolean) {
    const c = canvas.current!, box = c.getBoundingClientRect(), g = c.getContext('2d')!
    const x = (e.clientX - box.left) * (300 / box.width), y = (e.clientY - box.top) * (300 / box.height)
    if (start) { drawing.current = true; c.setPointerCapture(e.pointerId); g.beginPath(); g.moveTo(x, y) }
    if (!drawing.current) return
    g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#c8402f'
    g.lineTo(x, y); g.stroke()
  }

  return (
    <div className="text-center">
      <div className="pad">
        {guide && <span>{char}</span>}
        <canvas ref={canvas} width={300} height={300} onPointerDown={e => draw(e, true)} onPointerMove={e => draw(e, false)}
          onPointerUp={() => { drawing.current = false }} onPointerCancel={() => { drawing.current = false }} />
      </div>
      <button className="btn" onClick={clear}>{tr('Hapus')}</button>
      <button className="btn" onClick={() => setGuide(!guide)}>{guide ? tr('Sembunyikan contoh') : tr('Tampilkan contoh')}</button>
    </div>
  )
}
