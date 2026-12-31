import { toRomaji } from 'wanakana'
import { getLang } from './i18n'
let on = localStorage.getItem('romaji') !== 'off'
export const romajiOn = () => on
export const setRomaji = (v: boolean) => { on = v; localStorage.setItem('romaji', v ? 'on' : 'off') }
export const romaji = (kana = '') => toRomaji(kana.replace(/[.-]/g, '')).replace(/。/g, '.').replace(/、/g, ',')
// pakai arti Indonesia kalau bahasa = id dan terjemahannya sudah ada
export const meaning = (row: string[], idAt: number, enAt: number) => (getLang() === 'id' && row[idAt]) || row[enAt]
