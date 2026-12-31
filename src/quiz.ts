import { meaning, romaji } from './reading'
import { G } from './content.js'
export type Level = 'N5' | 'N4' | 'N3' | 'N2' | 'N1'
export type Data = Record<Level, { v: string[][]; k: string[][] }>
export type Q = { q: string; a: string; o: string[]; x?: string; s?: string; r?: string; n?: string; v?: Record<string, string> }
export const LEVELS: Level[] = ['N5', 'N4', 'N3', 'N2', 'N1']
const SIZE = 20
export const shuffle = <T,>(list: T[]) => {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
export const makeQ = (q: string, a: string, pool: string[], x?: string, s?: string): Q =>
  ({ q, a, x, s, o: shuffle([a, ...shuffle([...new Set(pool)].filter(p => p !== a)).slice(0, 3)]) })
export const lessonCount = (d: Data, l: Level) => Math.ceil(d[l].v.length / SIZE)
export const lesson = (d: Data, l: Level, i: number) => {
  const per = Math.ceil(d[l].k.length / lessonCount(d, l))
  return { words: d[l].v.slice(i * SIZE, (i + 1) * SIZE), kanji: d[l].k.slice(i * per, (i + 1) * per), grammar: (G as Record<Level, string[][]>)[l][i] }
}
export function buildQuiz(d: Data, l: Level, lessons: number[], n: number): Q[] {
  const parts = lessons.map(i => lesson(d, l, i))
  const words = shuffle(parts.flatMap(p => p.words)).slice(0, n)
  const kanji = shuffle(parts.flatMap(p => p.kanji)).slice(0, Math.floor(n / 3))
  const grammar = parts.map(p => p.grammar).filter(Boolean)
  return shuffle([
    ...words.map(w => ({ ...makeQ('Apa arti {x}?', meaning(w, 4, 2), d[l].v.filter(z => (meaning(z, 4, 2) === z[2]) === (meaning(w, 4, 2) === w[2])).map(z => meaning(z, 4, 2))), r: romaji(w[1] || w[0]), v: { x: w[0] }, n: w[1] || w[0] })),
    ...kanji.map(k => ({ ...makeQ('Arti kanji {x}?', meaning(k, 3, 2), d[l].k.map(z => meaning(z, 3, 2))), r: romaji(k[1]), v: { x: k[0] }, n: k[1].split('、')[0].replace(/[.-]/g, '') })),
    ...grammar.map(g => ({ ...makeQ('Pola mana yang berarti “{x}”?', g[0], (G as Record<Level, string[][]>)[l].map(z => z[0])), v: { x: g[1] } })),
  ])
}
