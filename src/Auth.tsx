import { tr } from './i18n'
import { useState, type FormEvent } from 'react'
import { db } from './supabase'

type Note = { type: 'bad' | 'good' | 'info'; text: string } | null
const ERRORS: Record<string, string> = {
  invalid_credentials: 'Email atau kata sandi salah.',
  user_already_exists: 'Email ini sudah terdaftar. Silakan masuk.',
  weak_password: 'Kata sandi terlalu lemah. Buat yang lebih panjang.',
  otp_expired: 'Kode salah atau sudah kedaluwarsa. Minta kode baru.',
  over_email_send_rate_limit: 'Terlalu sering mengirim email. Tunggu sebentar lalu coba lagi.',
}

export default function Auth() {
  const [mode, setMode] = useState<'login' | 'signup' | 'otp'>('login')
  const [email, setEmail] = useState('')
  const [note, setNote] = useState<Note>(null)
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)
  const fail = (e: { code?: string; message: string }) => setNote({ type: 'bad', text: ERRORS[e.code ?? ''] ? tr(ERRORS[e.code ?? '']) : e.message })
  const sent = () => { setMode('otp'); setNote({ type: 'good', text: tr('Kode sudah dikirim ke {e}. Cek juga folder spam.', { e: email }) }) }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    if (mode === 'signup' && f.password !== f.confirm) return setNote({ type: 'bad', text: tr('Kedua kata sandi tidak sama.') })
    setBusy(true)
    setNote({ type: 'info', text: tr('Memproses…') })
    if (mode === 'otp') {
      const { error } = await db.auth.verifyOtp({ email, token: f.code.trim(), type: 'email' })
      if (error) fail(error)
    } else if (mode === 'signup') {
      const { data, error } = await db.auth.signUp({ email, password: f.password, options: { data: { name: f.name } } })
      if (error) fail(error)
      else if (data.user?.identities?.length === 0) fail({ code: 'user_already_exists', message: '' })
      else if (!data.session) sent()
    } else {
      const { error } = await db.auth.signInWithPassword({ email, password: f.password })
      if (error?.code === 'email_not_confirmed') { setMode('otp'); setNote({ type: 'info', text: tr('Email belum diverifikasi. Tekan “Kirim ulang kode”.') }) }
      else if (error) fail(error)
    }
    setBusy(false)
  }

  async function resend() {
    const { error } = await db.auth.resend({ type: 'signup', email })
    if (error) fail(error); else sent()
  }
  const go = (m: 'login' | 'signup') => { setMode(m); setNote(null) }

  return (
    <form key={mode} onSubmit={submit} className="card mx-auto mt-10 max-w-sm space-y-3">
      <h1 className="text-3xl font-bold">道 Michi</h1>
      <p>{mode === 'otp' ? tr('Masukkan kode dari email kamu') : mode === 'signup' ? tr('Buat akun dan mulai perjalananmu') : tr('Lanjutkan perjalanan belajarmu')}</p>
      {note && <p role="alert" className={`note ${note.type}`}>{note.text}</p>}
      {mode === 'signup' && <input className="field" name="name" placeholder={tr('Nama')} required />}
      {mode !== 'otp' && <>
        <input className="field" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
        <div className="relative">
          <input className="field !pr-12" name="password" type={show ? 'text' : 'password'} placeholder={tr('Kata sandi (min. 6)')} minLength={6} required />
          <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-xl" onClick={() => setShow(!show)} aria-label="password">
            <span className={show ? 'akar-icons--eye' : 'akar-icons--eye-closed'} aria-hidden />
          </button>
        </div>
      </>}
      {mode === 'signup' && <input className="field" name="confirm" type={show ? 'text' : 'password'} placeholder={tr('Ulangi kata sandi')} required />}
      {mode === 'otp' && <input className="field text-center text-2xl tracking-widest" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6,10}" placeholder={tr('Kode OTP')} required />}
      <button className="btn primary w-full" disabled={busy}>{mode === 'otp' ? tr('Verifikasi') : mode === 'signup' ? tr('Daftar') : tr('Masuk')}</button>
      {mode === 'otp' && <button type="button" className="btn w-full" onClick={resend}>{tr('Kirim ulang kode')}</button>}
      <button type="button" className="underline" onClick={() => go(mode === 'login' ? 'signup' : 'login')}>{mode === 'login' ? tr('Belum punya akun? Daftar') : tr('Kembali ke halaman masuk')}</button>
    </form>
  )
}
