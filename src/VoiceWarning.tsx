import { tr } from './i18n'
import { useEffect, useState } from 'react'

export default function VoiceWarning() {
  const [missing, setMissing] = useState(false)
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    const check = () => setMissing(!speechSynthesis.getVoices().some(v => v.lang.startsWith('ja')))
    // daftar suara dimuat belakangan, jadi tunggu sebentar sebelum menyimpulkan
    const timer = setTimeout(check, 1500)
    speechSynthesis.addEventListener('voiceschanged', check)
    return () => { clearTimeout(timer); speechSynthesis.removeEventListener('voiceschanged', check) }
  }, [])
  if (!missing || hidden) return null
  return <div className="note bad" role="alert">
    <b>{tr('Suara Jepang tidak tersedia di browser ini.')}</b><br />
    {tr('Coba buka di Microsoft Edge atau Google Chrome, atau pasang suara Japanese di perangkatmu.')}
    <br /><button className="btn" onClick={() => setHidden(true)}>{tr('Mengerti')}</button>
  </div>
}
