import { chimeNotes } from '../app/tunes.js'

// The Ferry Dog's Reel, for fiddle, button accordion and a little skin drum.
// Each phrase takes two bars. The last four bars answer the first four.
const phrases = [
  '1345303023403201',
  '3054645076402030',
  '1360543002345302',
  '3050676053421031',
]
const changes = [
  [36,52,55,60], [43,50,55,59], [45,52,57,60], [41,48,53,57],
  [36,52,55,60], [45,52,57,60], [43,50,55,59], [36,52,55,60],
]
const tau = Math.PI*2
const pitch = note => 440 * 2 ** ((note-69)/12)
const rate = 24000
export const reelLength = 32

export function arrangeReel(tempo, request) {
  const step = rate * 60 / tempo
  const length = Math.round(step*reelLength)
  const left = new Float32Array(length), right = new Float32Array(length)
  const custom = request && /^[0-8]{16}$/.test(request)
  let seed=23
  function noise() {
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    return seed/2147483648-1
  }
  // The end of a note or a reflection may cross the repeat.
  function note(at, duration, midi, level, kind, pan) {
    const begin=Math.round(at*step), n=Math.round(duration*step)
    const period=tau*pitch(midi)/rate
    const attack = kind==='drum' ? 27 : kind==='fiddle' ? 550 : 710
    let phase=0
    for(let i=0; i<n; i++){
      const s=i/rate, u=i/n
      const envelope=Math.min(1,i/attack,(n-i)/Math.min(1400,n/3)) * level
      let signal
      if(kind==='drum'){
        signal=(Math.sin(period*i+4*(1-Math.exp(-s*55)))+.52*noise()*Math.exp(-s*32))*Math.exp(-s*23)
      } else if(kind==='fiddle'){
        phase+=period*(1+.005*Math.sin(s*34)*Math.min(1,s*5)-.023*Math.exp(-s*49))
        const harmonics=.47*Math.sin(phase*2)+.21*Math.sin(phase*3)+.12*Math.sin(phase*4)+.06*Math.sin(phase*6)
        signal=(Math.sin(phase)+harmonics+.024*noise())*(1-u*.39)
      } else {
        phase+=period
        // Two reeds tuned just apart for a soft tremolo.
        signal=(.62*Math.sin(phase)+.38*Math.sin(phase*1.005)+.19*Math.sin(phase*2)+.14*Math.sin(phase*3))*(1-.3*u)
      }
      const sample=signal*envelope
      const k=(length+i+begin)%length
      left[k]+=sample*(1-pan)
      right[k]+=sample*(1+pan)
    }
  }

  for(let bar=0; bar<8; bar++){
    const chord=changes[bar]
    for(let quarter=0; quarter<4; quarter++) {
      const at=bar*4+quarter
      note(at,.38,quarter%2 ? 50 : 38,quarter%2 ? .14 : .205,'drum',.04)
      if(quarter%2===0){
        note(at,.77,chord[0]+(quarter ? 7 : 0),.134,'reeds',-.15)
      }else{
        for(const key of chord.slice(1))note(at+.01,.47,key,.053,'reeds',-.26)
      }
      if(bar%2 && quarter===3)note(at+.55,.23,55,.076,'drum',.18)
      if(custom) {
        const index=Number(request[at%16])
        if(index)note(at,.9,chimeNotes[index-1]+(bar>=4 && index<6 ? 12 : 0),.165,'fiddle',.24)
      }
    }
  }
  if(!custom) {
    const melody=phrases.join('')
    for(let i=0;i<melody.length;i++){
      const index=Number(melody[i])
      if(!index)continue
      const time=i*.5+(i%2?.048:0)
      const hold=melody[i+1]==='0'
      note(time,hold?.9:.46,chimeNotes[index-1],i%2?.126:.157,'fiddle',.22)
    }
  }
  // Two short reflections off opposite houses, with different delays.
  for(const [channel, delay] of [[left,.091],[right,.137]]){
    const dry=channel.slice()
    const gap=Math.round(delay*rate)
    for(let i=0;i<length;i++)channel[i]+=dry[(length+i-gap)%length]*.13+dry[(length+i-2*gap)%length]*.065
  }
  return {left,right,rate}
}
