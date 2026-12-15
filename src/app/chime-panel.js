import { icon } from './icons.js'
import { loadTune, saveTune, noteNames, blank, firstTune, tuneHash, tuneName, replaceBeat } from './tunes.js'
import { instrument, wavFile } from './chime-audio.js'
import './chime-panel.css'

const markup = (guest, scene) => `
  <header class="music-bar">
    <h2 id="panel-title">${icon('music',23)} Cloud chimes</h2>
    <div>
      ${guest && scene ? '<button id="chime-visit" class="quiet-link">Visit the Teahouse</button>' : ''}
      <button id="tune-share" class="secondary" aria-label="Share tune">${icon('link',16)} <span>Share</span></button>
      <button id="tune-export" class="secondary" aria-label="Download WAV">${icon('download',16)} <span>WAV</span></button>
      <button class="close-sheet" aria-label="Close">${icon('close',16)}</button>
    </div>
  </header>
  <div class="music-stage ${scene ? '' : 'painted-tubes'}" role="group" aria-label="Eight chimes">
    ${noteNames.slice(1).map((note,i)=>`<button class="chime-key" data-note="${i+1}" aria-keyshortcuts="${i+1}" aria-label="Chime ${i+1}, ${note}" style="--n:${i}"><span>${note}<small>${i+1}</small></span></button>`).join('')}
  </div>
  <section class="music-desk">
    <div class="music-content">
      <div class="music-score-heading">
        <input type="text" id="tune-name" placeholder="Title your tune" aria-label="Title of your tune" maxlength="40" autocomplete="off">
        <label>Tempo <input type="range" id="tune-tempo" min="60" max="180" value="112"><output id="tune-bpm" for="tune-tempo"></output></label>
      </div>
      <div class="music-score" role="group" aria-label="Select a beat">
        ${Array.from({length:16},(_,i)=>`<button class="music-beat" data-beat="${i}"><span></span></button>`).join('')}
      </div>
      <div class="music-controls">
        <button id="tune-play" class="primary"></button>
        <label class="music-loop"><input type="checkbox" id="tune-loop"> Loop</label>
        <button id="tune-rest" class="secondary" aria-keyshortcuts="0">Rest</button>
        <button id="tune-undo" class="secondary" aria-label="Undo edit">${icon('undo',15)}<span>Undo</span></button>
        <button id="tune-clear" class="quiet-link">Clear</button>
        <button id="tune-example" class="quiet-link">Try a tune</button>
      </div>
      <div class="music-info">
        <p id="tune-status" role="status"></p>
        <button id="tune-keep" class="quiet-link" ${guest ? '' : 'hidden'}>Save as my tune</button>
      </div>
      <div hidden id="tune-copy"><input readonly aria-label="Tune link"><button class="secondary">Done</button></div>
    </div>
  </section>`

export function chimePanel(node, {scene, guest, close, visit, volume}) {
  node.innerHTML = markup(guest,scene)
  const get = selector => node.querySelector(selector)
  const keys = [...node.querySelectorAll('.chime-key')]
  const beats = [...node.querySelectorAll('.music-beat')]
  const title = get('#tune-name'), tempo = get('#tune-tempo')
  const status = get('#tune-status'), play = get('#tune-play'), loop = get('#tune-loop')
  const info = text => {status.textContent = text}
  const audio = instrument(volume, () => info('Audio unavailable. You can still download a WAV.'))
  const undo = [], timers = []
  const shared = Boolean(guest)
  let track = guest ? {...guest} : loadTune() || {name:'', beats:blank, tempo:112}
  let step = 0, playing = false
  const instructions = 'Tap a chime or use keys 1–8. Select a beat to change it.'
  info(shared ? 'A tune from a visitor. Try an edit or play it as it arrived.' : instructions)
  if (scene) scene.open(get('.music-stage'),keys)

  function draw() {
    const empty = track.beats === blank
    if (title.value !== track.name) title.value=track.name
    tempo.value=track.tempo
    get('#tune-bpm').value=track.tempo+' bpm'
    for (const [i,button] of beats.entries()) {
      const digit = Number(track.beats[i])
      button.setAttribute('aria-label', 'Beat '+(i+1)+', '+noteNames[digit])
      button.setAttribute('aria-pressed', String(i === step))
      button.classList.toggle('filled', digit !== 0)
      button.style.setProperty('--pitch', digit)
      button.firstElementChild.textContent = digit ? noteNames[digit] : '·'
    }
    get('#tune-undo').disabled = undo.length === 0
    get('#tune-clear').disabled = empty
    get('#tune-share').disabled = empty
    get('#tune-export').disabled = empty
    get('#tune-keep').disabled = empty
    play.disabled = empty
    play.innerHTML = playing ? icon('stop',14)+' Stop' : icon('play',14)+' Play'
    loop.disabled = playing
  }
  function change() {
    if (!shared && !saveTune(track)) info('Saving is unavailable. Share a link to keep your tune.')
    else if (shared) info('Editing a visitor’s tune. Your own tune is unchanged.')
    else info('Saved on this device. Select a beat to change it.')
    get('#tune-copy').hidden=true
    draw()
  }
  function flash(digit) {
    if (!digit) return
    const key = keys[digit-1]
    scene?.strike(digit-1)
    clearTimeout(timers[digit])
    key.classList.add('struck')
    timers[digit]=setTimeout(()=>key.classList.remove('struck'),350)
  }
  function stop() {
    if (!playing) return
    playing=false
    audio.stop()
    beats.forEach(button => button.classList.remove('sounding'))
    draw()
  }
  function stash() {
    stop()
    undo.push({...track, step})
    if (undo.length > 48) undo.shift()
  }
  function strike(digit) {
    stash()
    if (digit) { audio.strike(digit); flash(digit) }
    track.beats = replaceBeat(track.beats,step,digit)
    step = (step+1)%16
    change()
  }
  function togglePlay() {
    if (playing) { stop(); return }
    if (track.beats === blank) return
    playing=true
    draw()
    audio.play(track,loop.checked,index=>{
      beats.forEach((button,i)=>button.classList.toggle('sounding', i===index))
      if (index>=0) flash(Number(track.beats[index]))
    },stop)
  }

  for (const [i,key] of keys.entries()) key.onclick=()=>strike(i+1)
  for (const [i,button] of beats.entries()) button.onclick=()=>{
    stop()
    step=i
    draw()
    const digit = Number(track.beats[i])
    if (digit) { audio.strike(digit); flash(digit) }
    info('Beat '+(step+1)+' selected. Choose a chime or a rest.')
  }
  title.oninput=()=>{track.name=title.value;change()}
  tempo.oninput=()=>{stop();track.tempo=Number(tempo.value);change()}
  play.onclick=togglePlay
  get('#tune-rest').onclick=()=>strike(0)
  get('#tune-clear').onclick=()=>{stash();track.beats=blank;step=0;change()}
  get('#tune-undo').onclick=()=>{
    stop()
    const previous=undo.pop()
    step=previous.step
    track.beats=previous.beats
    if (previous.example) { track.name=previous.name; track.tempo=previous.tempo }
    change()
  }
  get('#tune-example').onclick=()=>{
    stash()
    undo.at(-1).example=true
    track={...firstTune}
    step=0
    change()
    togglePlay()
  }
  get('#tune-keep').onclick=()=>info(saveTune(track) ? 'Saved as your own tune on this device.' : 'Use Share to keep a copy.')
  get('#tune-share').onclick=async()=>{
    const url=new URL(location.href)
    url.search=''
    url.hash=tuneHash(track)
    try { await navigator.clipboard.writeText(url.href); info('Tune link copied. Anyone with it can play your melody.') }
    catch {
      get('#tune-copy').hidden=false
      const input=get('#tune-copy input')
      input.value=url.href
      input.focus()
      input.select()
      info('Copy this link to share your tune.')
    }
  }
  get('#tune-copy button').onclick=()=>{get('#tune-copy').hidden=true;get('#tune-share').focus()}
  get('#tune-export').onclick=()=>{
    const link=document.createElement('a')
    link.download='Common Sky — '+tuneName(track.name).replace(/[\\/:*?"<>|]/g,'-')+'.wav'
    link.href=URL.createObjectURL(wavFile(track))
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),60000)
  }
  get('.close-sheet').onclick=close
  if (get('#chime-visit')) get('#chime-visit').onclick=visit
  function shortcut(e) {
    if (e.target.closest('input') || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
    if (/^[0-8]$/.test(e.key)) {e.preventDefault();strike(Number(e.key))}
    else if (e.code==='KeyP') {e.preventDefault(); togglePlay()}
  }
  function hide() {if (document.hidden) stop()}
  document.addEventListener('keydown',shortcut)
  document.addEventListener('visibilitychange',hide)
  draw()
  return ()=>{
    document.removeEventListener('keydown',shortcut)
    document.removeEventListener('visibilitychange',hide)
    timers.forEach(timer=>clearTimeout(timer))
    audio.close()
    scene?.close()
  }
}
