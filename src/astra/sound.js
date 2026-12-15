import { createBand } from './band.js'
// The islands share a five-note tuning. Wind, engines, rain, footsteps, bells
// and the whale's call are synthesized after the visitor enables audio.
export function createSoundscape() {
  let band,context,master,hush,crunch,airVolume,rainVolume,motorVolume,motor
  const skatingTune=[392,493.88,587.33,659.25,783.99,0,587.33,493.88,440,523.25,659.25,587.33,493.88,392,0,0]
  let lastAnswer=-1,lastStroke=-1
  let nextDrop=0,nextBird=0,nextIslandNote=0,nextFoot=0,nextChime=0,nextWhale=0
  let active=false,paused=false,volume=.66,voices=0
  const glass=[],pad=[],scale=[261.63,329.63,392,440,523.25]
  const names=['haven','orchard','archive','mill','observatory']
  function noiseBuffer(seconds,white=false) {
    const buffer=context.createBuffer(1,context.sampleRate*seconds,context.sampleRate)
    const wave=buffer.getChannelData(0)
    let last=0
    for(let i=0;i<wave.length;i++){
      const n=Math.random()*2-1
      last=.94*last+.06*n;wave[i]=white?n:last*3.8
    }
    return buffer
  }
  function noise(seconds,type,frequency,white) {
    const source=context.createBufferSource();source.buffer=noiseBuffer(seconds,white);source.loop=true
    const filter=context.createBiquadFilter();filter.type=type;filter.frequency.value=frequency
    const gain=context.createGain();gain.gain.value=0;source.connect(filter).connect(gain).connect(master);source.start()
    return gain
  }
  function setup() {
    if(context)return true
    const Context=window.AudioContext||window.webkitAudioContext
    if(!Context)return false
    context=new Context()
    master=context.createGain();master.gain.value=0;hush=context.createBiquadFilter()
    hush.type='highshelf';hush.frequency.value=1150
    master.connect(hush).connect(context.destination)
    crunch=noise(3,'bandpass',1980,false)
    band=createBand(context,master)
    airVolume=noise(4,'lowpass',820,false)
    rainVolume=noise(3,'highpass',1750,true)
    motor=context.createOscillator();motor.type='triangle';motor.frequency.value=43
    motorVolume=context.createGain();motorVolume.gain.value=0;motor.connect(motorVolume).connect(master);motor.start()
    for(const freq of scale){
      const osc=context.createOscillator(),gain=context.createGain()
      osc.type='sine';osc.frequency.value=freq*.5;gain.gain.value=0;osc.connect(gain).connect(master);osc.start();pad.push(gain)
    }
    for(const freq of [196,293.66,392.5,493.88,587.33,786]){
      const wave=context.createOscillator(),gain=context.createGain()
      wave.frequency.value=freq
      gain.gain.value=0;wave.connect(gain).connect(master);wave.start()
      glass.push(gain)
    }
    return true
  }
  function rustle(leaves,strength,pan){
    if(!context||!active||paused)return
    const now=context.currentTime
    const source=context.createBufferSource(),gain=context.createGain(),filter=context.createBiquadFilter()
    source.buffer=noiseBuffer(leaves?.61:.24,true)
    filter.type='bandpass'
    filter.frequency.value=leaves?3350:720
    filter.frequency.exponentialRampToValueAtTime(leaves?1500:245,now+(leaves?.58:.16))
    gain.gain.value=.0001
    const peak=strength*(leaves?.089:.16)
    gain.gain.exponentialRampToValueAtTime(peak,now+.012)
    if(leaves){
      for(let i=1;i<6;i++)gain.gain.linearRampToValueAtTime(peak*(i%2?.2:.75),now+i*.068)
    }else tone(152,now,.12,.064*strength,'triangle',48,pan)
    gain.gain.exponentialRampToValueAtTime(.0001,now+(leaves?.58:.21))
    source.connect(filter).connect(gain)
    if(context.createStereoPanner()){
      const panner=context.createStereoPanner()
      panner.pan.value=pan;gain.connect(panner).connect(master)
    }else gain.connect(master)
    source.start()
  }
  function mix() {if(master)master.gain.setTargetAtTime(active&&!paused?volume:0,context.currentTime,.15)}
  function enable(value) {
    active=value
    if(!value)band?.fade()
    if(value){
      try{if(!setup()){active=false;return false}context.resume().catch(()=>{})}catch{active=false;return false}
    }
    mix();return active&&!!context
  }
  function tone(frequency,time,duration,level,type='sine',end=frequency,pan=0) {
    if(!active||!context||paused||voices>32)return
    const osc=context.createOscillator(),gain=context.createGain()
    osc.type=type;osc.frequency.setValueAtTime(frequency,time);osc.frequency.exponentialRampToValueAtTime(end,time+duration)
    gain.gain.setValueAtTime(.0001,time);gain.gain.exponentialRampToValueAtTime(level,time+Math.min(.06,duration*.16))
    gain.gain.exponentialRampToValueAtTime(.0001,time+duration);osc.connect(gain)
    let panner
    if(pan&&context.createStereoPanner){panner=context.createStereoPanner();panner.pan.value=pan;gain.connect(panner).connect(master)}
    else gain.connect(master)
    voices++;osc.start(time);osc.stop(time+duration+.02)
    osc.onended=()=>{voices--;osc.disconnect();gain.disconnect();panner?.disconnect()}
  }
  function bell(pitch,time,level,pan=0){
    tone(pitch,time,2.7,level,'sine',pitch,pan)
    tone(pitch*2.01,time,1.2,level*.21,'sine',pitch*2,pan)
    tone(pitch*3.98,time,.65,level*.07,'sine',pitch*3.98,pan)
  }
  function meteor(count,big,pan) {
    if(!context || !active || paused)return
    const pitch=[880,1174.66,987.77,1318.51,783.99][count%5]
    bell(big ? pitch/2 : pitch,context.currentTime,big ? .059 : .031,pan)
  }
  let lastGreeting = -1
  function greet(pitch, id) {
    if (!context || !active || paused || context.currentTime - lastGreeting < .6) return
    lastGreeting = context.currentTime
    const voice = [1, 1.125, 1.25, 1.5][id.length % 4] * pitch
    tone(voice, lastGreeting, .16, .026, 'sine', voice * 1.09)
    tone(voice * 1.25, lastGreeting + .115, .29, .021, 'sine', voice * 1.2)
  }
  function bark() {
    if (!active || !context || paused) return
    const t = context.currentTime
    for (const [delay, pitch] of [[0,337],[.18,297]]) {
      tone(pitch,t+delay,.145,.037,'triangle',pitch*.51,.22)
      tone(pitch*1.63,t+delay,.082,.015,'sine',pitch*1.3,.22)
    }
  }
  function chime(pitch,finale=false) {
    if(!context)return
    const chord=finale?[1,1.25,1.5,2,2.5]:[1,1.5,2]
    chord.forEach((n,i)=>tone(pitch*n,context.currentTime+i*.19,2.35,.10/(1+i*.4),'sine',pitch*n,(i-1)*.15))
  }
  function rainbow(){
    if(!context)return
    const notes=[261.63,329.63,392,523.25,659.25,783.99,1046.5]
    notes.forEach((pitch,i)=>tone(pitch,context.currentTime+.164*i,3.2,.083-i*.006,'sine',pitch,(i-3)*.22))
  }
  function update(speed,flying,env={}) {
    if(!context||!active||paused)return
    const now=context.currentTime,near=Math.max(0,1-(env.distance||0)/86),region=env.island||'haven'
    band.update(env.dance,env.bandDistance,env.score)
    // At the end of each two-bar phrase the sky whale answers the fiddle.
    if(env.whaleChoir>.2 && env.dance && env.bandDistance<34) {
      const phrase=Math.floor(env.dance.beat/8)
      const offset=env.dance.beat%8
      if(phrase!==lastAnswer && offset>=5 && offset<5.55) {
        lastAnswer=phrase
        const fundamental=[98,87.31,110,130.81][phrase%4]
        const level=env.whaleChoir*(1-env.bandDistance/34)*.057
        for(const harmonic of [1,2,3]) {
          const pitch=fundamental*harmonic
          tone(pitch*1.46,now,1.1,level/harmonic,'sine',pitch,env.whalePan*.74)
          tone(pitch,now+.78,.93,level*.7/harmonic,'sine',pitch*1.03,env.whalePan*.9)
        }
      }
    }
    const light=env.aurora||0
    glass.forEach((g,i)=>{
      const swell=.79+.21*Math.sin(now*(.35+.07*i)+i*1.62)
      g.gain.setTargetAtTime(.031*light**(1+i*.23)*swell/(1+i*.21),now,.42)
    })
    const snow=env.snow||0
    hush.gain.setTargetAtTime(-6*snow,now,.25)
    motor.frequency.setTargetAtTime(39+speed*1.4,now,.22)
    motorVolume.gain.setTargetAtTime(flying?.013+speed*.00055:0,now,.3)
    airVolume.gain.setTargetAtTime((.07+speed*.0037)*(1-.50*snow),now,.45)
    const shower=env.shower||0
    rainVolume.gain.setTargetAtTime((region==='archive'?.020*near*(1-snow):0)+shower*.047,now,.52)
    if(shower>.05&&now>nextDrop){
      const pitch=490+Math.random()*670
      const pan=Math.max(-1,Math.min(1,env.showerPan+(Math.random()-.5)*.74))
      tone(pitch,now,.048+Math.random()*.096,.019*shower,'sine',pitch*1.63,pan)
      nextDrop=now+.039+Math.random()*.15
    }
    const lit=env.lit||[]
    pad.forEach((gain,i)=>gain.gain.setTargetAtTime(lit.includes(names[i])?(names[i]===region?.009:.0032):0,now,1.6))
    if(env.skateBeat!=null){
      const stroke=Math.floor(env.skateBeat*2)
      if(stroke!==lastStroke){
        lastStroke=stroke
        const pitch=skatingTune[stroke%16]
        if(pitch)bell(pitch,now,.048,Math.sin(env.skateBeat*Math.PI/4)*.54)
        if(stroke%4===0)tone([196,246.94,220,196][(stroke/4)%4],now,2.6,.054,'sine')
      }
    }else lastStroke=-1
    if(env.steps>1.0&&now>nextFoot){
      nextFoot=now+Math.max(.19,.43-env.steps*.027)
      if(env.skating){
        nextFoot=now+.57
        crunch.gain.setTargetAtTime(.078,now,.078)
        crunch.gain.setTargetAtTime(0,now+.15,.098)
      }else{
        tone(94,now,.07,.032*(1-.42*snow),'triangle',48)
        if(snow>.05){
          crunch.gain.setTargetAtTime(.095*snow,now,.012)
          crunch.gain.setTargetAtTime(.048*snow,now+.03,.009)
          crunch.gain.setTargetAtTime(0,now+.06,.038)
        }
      }
    }
    if(env.chimes&&now>nextChime){
      nextChime=now+1.5+Math.random()*2.0
      bell(scale[Math.floor(Math.random()*scale.length)]*1.5,now,.074,(Math.random()-.5)*.8)
    }
    if(env.whale&&now>nextWhale){
      nextWhale=now+10+Math.random()*4
      tone(124,now,2.2,.045,'sine',76,-.25);tone(76,now+1.6,1.8,.032,'sine',100,.18)
    }
    if((region==='orchard'||region==='haven')&&!env.night&&near>.2&&now>nextBird){
      nextBird=now+4+Math.random()*(region==='orchard'?6:13)
      const f=1550+Math.random()*670,p=(Math.random()-.5)*1.2
      tone(f,now,.12,.020*near,'sine',f*1.32,p);tone(f*1.17,now+.16,.16,.017*near,'sine',f*.88,p)
    }
    if(now>nextIslandNote&&near>.16){
      nextIslandNote=now+5+Math.random()*8
      const p=(Math.random()-.5)*.7
      if(region==='haven')bell(392,now,.027*near,p)
      else if(region==='archive'){
        for(let i=0;i<3;i++)tone(scale[(i+1)%5]*2,now+i*.29,.35,.014*near,'sine',scale[(i+1)%5]*1.96,p)
      }else if(region==='mill'){
        for(let i=0;i<3;i++)tone(108+i*5,now+i*.58,.09,.022*near,'triangle',62,p)
      }else if(region==='observatory')bell(scale[Math.floor(Math.random()*5)]*2,now,.030*near,p)
    }
  }
  function suspend(value){if(value)band?.fade();paused=value;mix()}
  function setVolume(value){volume=Math.max(0,Math.min(1,value));mix()}
  return {pauseBand:()=>band?.fade(),enable,rainbow,rustle,bark,greet,chime,meteor,update,suspend,setVolume}
}
