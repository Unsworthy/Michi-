let ctx: AudioContext | undefined
export function sound(correct: boolean) {
  ctx ??= new AudioContext()
  const notes = correct ? [660, 880] : [220, 160]
  notes.forEach((freq, i) => {
    const osc = ctx!.createOscillator(), gain = ctx!.createGain(), at = ctx!.currentTime + i * 0.12
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.12, at)
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.15)
    osc.connect(gain).connect(ctx!.destination)
    osc.start(at); osc.stop(at + 0.15)
  })
}
