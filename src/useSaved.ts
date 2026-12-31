import { useEffect, useState } from 'react'

const PREFIX = 'sesi:'

// seperti useState, tapi nilainya bertahan saat halaman dimuat ulang
export function useSaved<T>(key: string, initial: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    const saved = localStorage.getItem(PREFIX + key)
    if (saved !== null) return JSON.parse(saved) as T
    return typeof initial === 'function' ? (initial as () => T)() : initial
  })
  useEffect(() => { localStorage.setItem(PREFIX + key, JSON.stringify(value)) }, [key, value])
  return [value, setValue] as const
}

// hapus simpanan yang kuncinya diawali `start` (kosong = semua)
export function forget(start = '') {
  Object.keys(localStorage).filter(k => k.startsWith(PREFIX + start)).forEach(k => localStorage.removeItem(k))
}
