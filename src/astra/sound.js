// All sounds are synthesized locally, from wind over canvas to the five beacon notes.
export function createSoundscape() {
  let context, master, airVolume, motorVolume, motor, nextBird = 0, active = false
  let paused = false
  function noiseBuffer(seconds) {
    const buffer=context.createBuffer(1,context.sampleRate*seconds,context.sampleRate)
    const wave=buffer.getChannelData(0)
    let last=0
    for(let i=0;i<wave.length;i++) {
      last = .94*last+.06*(Math.random()*2-1)
      wave[i]=last*3.8
    }
    return buffer
  }
  function setup() {
    if(context) return true
    const Context = window.AudioContext || window.webkitAudioContext
    if(!Context) return false
    context=new Context()
    master=context.createGain();master.gain.value=0;master.connect(context.destination)
    const wind=context.createBufferSource();wind.buffer=noiseBuffer(4);wind.loop=true
    const filter=context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=820
    airVolume=context.createGain();airVolume.gain.value=.09
    wind.connect(filter).connect(airVolume).connect(master);wind.start()
    motor=context.createOscillator();motor.type='triangle';motor.frequency.value=43
    motorVolume=context.createGain();motorVolume.gain.value=0
    motor.connect(motorVolume).connect(master);motor.start()
    return true
  }
  function gain() {
    if(master) master.gain.setTargetAtTime(active && !paused ? .66 : 0,context.currentTime,.18)
  }
  function enable(value) {
    active=value
    if(value && setup()) context.resume().catch(()=>{})
    gain()
    return active && !!context
  }
  function tone(frequency,time,duration,volume,type='sine',endFrequency=frequency) {
    if(!active || !context || paused) return
    const oscillator=context.createOscillator()
    const volumeNode=context.createGain()
    oscillator.type=type;oscillator.frequency.setValueAtTime(frequency,time)
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency,time+duration)
    volumeNode.gain.setValueAtTime(.0001,time)
    volumeNode.gain.exponentialRampToValueAtTime(volume,time+Math.min(.055,duration*.16))
    volumeNode.gain.exponentialRampToValueAtTime(.0001,time+duration)
    oscillator.connect(volumeNode).connect(master);oscillator.start(time);oscillator.stop(time+duration+.02)
    oscillator.onended=()=>{volumeNode.disconnect();oscillator.disconnect()}
  }
  function chime(pitch,finale=false) {
    if(!context) return
    const chord=finale?[1,1.25,1.5,2,2.5]:[1,1.5,2]
    chord.forEach((n,i)=>tone(pitch*n,context.currentTime+i*.19,2.5,.11/(1+i*.4)))
  }
  function update(speed,flying) {
    if(!context || !active || paused) return
    const now=context.currentTime
    motor.frequency.setTargetAtTime(39+speed*1.4,now,.22)
    motorVolume.gain.setTargetAtTime(flying?.016+speed*.0006:0,now,.3)
    airVolume.gain.setTargetAtTime(.085+speed*.004,now,.5)
    if(now>nextBird) {
      nextBird=now+5+Math.random()*11
      const p=1600+Math.random()*650
      tone(p,now,.12,.016,'sine',p*1.35)
      tone(p*1.17,now+.14,.16,.014,'sine',p*.85)
    }
  }
  function suspend(value) { paused=value;gain() }
  return {enable,chime,update,suspend}
}
