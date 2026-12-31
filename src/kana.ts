export const HIRA = 'あa いi うu えe おo かka きki くku けke こko さsa しshi すsu せse そso たta ちchi つtsu てte とto なna にni ぬnu ねne のno はha ひhi ふfu へhe ほho まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa をwo んn'.split(' ').map(x => [x[0], x.slice(1)])
export const KATA = HIRA.map(([c, r]) => [String.fromCharCode(c.charCodeAt(0) + 96), r])
