// The dance animation owns the clock. A loop starts at the matching offset.
// If a slow or hidden tab loses the beat, crossfade onto the dancers' time.
export function createBand(context, master) {
  let worker, scoreKey, track, source, level, origin=0
  function fade() {
    if(!source)return
    const now=context.currentTime
    level.gain.setTargetAtTime(0,now,.06)
    source.stop(now+.35)
    source=null
  }
  function prepare(bpm,score) {
    worker?.terminate()
    track=null
    fade()
    try { worker=new Worker(new URL('./reel-worker.js',import.meta.url),{type:'module'}) }
    catch { return }
    worker.onmessage=({data:{left,right,rate}})=>{
      track=context.createBuffer(2,left.length,rate)
      track.copyToChannel(left,0)
      track.copyToChannel(right,1)
      worker.terminate()
      worker=null
    }
    worker.postMessage({tempo:bpm,score})
  }
  function update(dance, distance, score) {
    if (!dance || dance.active<.025 || distance>=38) {fade();return}
    const key=dance.bpm+'-'+score
    if (scoreKey!==key) {scoreKey=key;prepare(dance.bpm,score)}
    if (!track)return
    const now=context.currentTime
    const elapsed=dance.beat*60/dance.bpm
    if (!source || Math.abs(now-origin-elapsed)>.14) {
      fade()
      const node=context.createBufferSource(), gain=context.createGain()
      node.buffer=track
      node.loop=true
      node.connect(gain).connect(master)
      node.onended=()=>{node.disconnect();gain.disconnect()}
      gain.gain.value=0
      node.start(now,elapsed%track.duration)
      source=node
      level=gain
      origin=now-elapsed
    }
    const near=Math.min(1,(38-distance)/31)
    level.gain.setTargetAtTime(.55*near*near*dance.active,now,.095)
  }
  return {update,fade}
}
