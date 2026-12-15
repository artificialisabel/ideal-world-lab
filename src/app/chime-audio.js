import { chimeNotes } from './tunes.js'

// The same synthesized sound is used at the instrument and in the WAV download.
// A small off-pitch double and two shorter partials give the brass its shimmer.
export const rate = 24000
const samples = new Map()
export function chime(digit) {
  if (samples.has(digit)) return samples.get(digit)
  const f = 440 * 2 ** ((chimeNotes[digit-1]-69)/12)
  const voice = new Float32Array(rate * 3)
  for (const [ratio, strength, decay] of [[1,.29,2.1],[1.004,.097,2.45],[2.76,.061,4.7],[5.42,.021,8.3],[7.9,.012,14]]) {
    const pitch = 2*Math.PI*f*ratio/rate
    const fade = Math.exp(-decay/rate)
    let a = strength
    for (let i=0;i<voice.length;i++) {
      voice[i] += Math.sin(i*pitch)*a
      a *= fade
    }
  }
  for (let i=0;i<voice.length;i++) voice[i] *= Math.min(1, i/94, (voice.length-i)/1700)
  samples.set(digit,voice)
  return voice
}

// Render on a sample clock so a busy graphics frame never moves a note.
// A loop folds ringing tails back into its beginning to avoid a seam.
export function performanceSamples({beats,tempo}, loop=false) {
  const stride = rate*60/tempo
  const count = Math.round(stride*beats.length)
  const length = loop ? count : count + rate*3
  const result = new Float32Array(length)
  for (let step=0;step<beats.length;step++) {
    const digit = Number(beats[step])
    if (!digit) continue
    const voice = chime(digit)
    const start = Math.round(step*stride)
    for (let i=0;i<voice.length;i++) result[(i+start)%length] += voice[i]
  }
  return result
}

export function wavFile(tune) {
  const music = performanceSamples(tune)
  const bytes = new ArrayBuffer(44 + 2*music.length)
  const view = new DataView(bytes)
  const str = (off,s) => {for (let i=0;i<s.length;i++) view.setUint8(off+i,s.charCodeAt(i))}
  const u32 = (off,value) => view.setUint32(off,value,true)
  const u16 = (off,value) => view.setUint16(off,value,true)
  str(0,'RIFF'); u32(4,bytes.byteLength-8); str(8,'WAVE'); str(12,'fmt ')
  u32(16,16); u16(20,1); u16(22,1); u32(24,rate); u32(28,rate*2)
  u16(32,2); u16(34,16); str(36,'data'); u32(40,music.length*2)
  for (let i=0;i<music.length;i++) view.setInt16(44+2*i, Math.round(32767*Math.max(-1, Math.min(1,music[i]))),true)
  return new Blob([bytes],{type:'audio/wav'})
}

// Playing a key requests the instrument alone. The ambient sound setting
// controls flight and weather independently.
export function instrument(volume, unavailable) {
  let context, out, current, frame
  const buffers = new Map()
  function voice(data, key) {
    try {
      if (!context) {
        const Audio = window.AudioContext || window.webkitAudioContext
        context = new Audio()
        out = context.createGain()
        out.gain.value = volume
        out.connect(context.destination)
      }
      if (context.state !== 'running') context.resume().catch(unavailable)
      const source = context.createBufferSource()
      let buffer = key && buffers.get(key)
      if (!buffer) {
        buffer = context.createBuffer(1,data.length,rate)
        buffer.copyToChannel(data,0)
        if (key) buffers.set(key,buffer)
      }
      source.buffer=buffer
      source.connect(out)
      return source
    } catch { unavailable(); return null }
  }
  function stop() {
    cancelAnimationFrame(frame)
    if (current) { current.onended=null; current.stop(); current=null }
  }
  function play(tune, loop, onBeat, onEnd) {
    stop()
    const source = voice(performanceSamples(tune,loop))
    if (!source) { onEnd(); return }
    current = source
    source.loop = loop
    source.onended = () => { if (current === source) { current=null; onEnd() } }
    const start = context.currentTime + .035
    source.start(start)
    let last = -1
    function tick() {
      if (source !== current) return
      const elapsed = context.currentTime - start
      const beat = Math.floor((loop ? elapsed % source.buffer.duration : elapsed)*tune.tempo/60)
      if (beat >= 16 && !loop) { onBeat(-1); return }
      if (beat >= 0 && beat !== last) { last=beat; onBeat(beat%16) }
      frame = requestAnimationFrame(tick)
    }
    tick()
  }
  return {
    play, stop,
    strike(digit) { voice(chime(digit),digit)?.start() },
    close() { stop(); context?.close().catch(()=>{}) },
  }
}
