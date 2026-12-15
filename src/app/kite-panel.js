import { icon } from './icons.js'
import './kite-panel.css'

function letter() {
  return `<div id="kite-letter" role="dialog" aria-modal="true" aria-label="A letter on the string" hidden>
    <article>
      <svg viewBox="0 0 100 132" aria-hidden="true">
        <path d="M62 69Q71 93 40 92T12 117" stroke="#7d623b" fill="none" stroke-width="1.4"/>
        <path fill="#d35e35" d="M48 81L62 88L65 76L45 91ZM19 88L13 101L30 102L24 90Z"/>
        <path fill="#226972" d="M40 4L11 38L63 75L76 19Z"/>
        <path fill="#59afa6" d="M40 4L51 26L76 19ZM11 38L51 26L63 75Z"/>
        <path fill="#ffcc66" d="M49 19L40 33L56 42L60 25Z"/>
      </svg>
      <h3>Dear Whoever,</h3>
      <p>If you can read this then it worked. What’s it like where you are? I am nine. Please let some string out.</p>
      <p><i>Love, Solveig</i></p>
      <button id="more-string" class="primary">Let out more string ${icon('kite',16)}</button>
      <button id="kite-visit" class="quiet-link">Visit Solveig</button>
    </article>
  </div>`
}

const names=['Kingfisher','Emperor moth','Sun carp']
const key='common-sky-kite-v1'
function savedPattern(){
  try{return names.indexOf(localStorage.getItem(key))}catch{return -1}
}

export function kitePanel(root,{field,close,sound,save,sky,onRead,visit}){
  let art=Math.max(0,savedPattern()),messageTimer,following=false
  const held=new Set()
  root.innerHTML=`
    <div class="kite-sky" tabindex="0" role="application" aria-label="Fly the kite with the arrow keys or by dragging. Space follows the next spark."></div>
    <div class="kite-header">
      <div class="kite-title"><h2 id="panel-title">The lantern kite</h2>
        <div id="kite-score" role="status"></div>
        <button id="caught-letter" hidden>${icon('mail',15)} Read letter</button>
      </div>
      <div class="kite-tools">
        <button class="hud-icon" id="kite-light" aria-label="Change sky"></button>
        <button class="hud-icon" id="kite-picture" aria-label="Save kite postcard" title="Save postcard">${icon('camera',19)}</button>
        <button class="hud-icon close-sheet" aria-label="Close">${icon('close',19)}</button>
      </div>
    </div>
    <div class="kite-bar">
      <div class="kite-instructions" id="kite-text" role="status"></div>
      <div class="kite-swatches">
        ${names.map((name,i)=>'<button class="hud-button" data-fabric="'+i+'" aria-label="'+name+'"><i></i><span>'+name+'</span></button>').join('')}
        <button id="kite-again" class="primary" hidden>Go again ${icon('reset',16)}</button>
      </div>
    </div>
    ${letter()}`
  const get=s=>root.querySelector(s)
  const stage=get('.kite-sky'), again=get('#kite-again')
  const help=matchMedia('(pointer:coarse)').matches?'Tap a spark or drag the kite to catch its light.':'Drag or use the arrow keys to catch a spark. Space follows one.'
  let caption=help
  function say(text){
    clearTimeout(messageTimer)
    get('#kite-text').textContent=text
    messageTimer=setTimeout(()=>get('#kite-text').textContent=caption,3200)
  }
  function choose(i) {
    art=i
    field.choose(i)
    for(const b of root.querySelectorAll('[data-fabric]'))b.setAttribute('aria-pressed',String(Number(b.dataset.fabric)===i))
    try{localStorage.setItem(key,names[i])}catch{/* A private flight is fine. */}
  }
  function showScore(n){
    const box=get('#kite-score')
    box.dataset.count=n
    box.innerHTML='<span aria-hidden="true">'+Array.from({length:5},(_,i)=>'<i class="'+(i<n?'kindled':'')+'"></i>').join('')+'</span> '+n+' / 5'
    again.hidden=n!==5
    following=false
    if(n)sound.chime([261.63,293.66,329.63,392,523.25][n-1],n===5)
    caption=n===5?'Five lights caught! Try a postcard.':n?'Catch the next spark.':help
    clearTimeout(messageTimer)
    get('#kite-text').textContent=caption
  }
  function onMove(flight,dt,aspect){
    if(following && flight.score<5){flight.steer(flight.goal.x,flight.goal.y);return}
    const x=Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft'))
    const y=Number(held.has('ArrowDown'))-Number(held.has('ArrowUp'))
    if(x||y)flight.steer(flight.aim.x+.53*dt*x/Math.max(.85,aspect),flight.aim.y+.48*dt*y)
  }
  function aim(e){
    const r=stage.getBoundingClientRect()
    following=false
    field.steer((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
  }
  const note=get('#kite-letter'),mail=get('#caught-letter')
  let sent=false,answered=false
  function received(){
    if(!answered){onRead();answered=true}
  }
  function onLetter(){
    mail.hidden=false
    say('A letter caught on the string!')
    sound.chime(440)
  }
  function read(open){
    held.clear()
    following=false
    for(const el of root.children)if(el!==note)el.inert=open
    note.hidden=!open
    if(open)get('#more-string').focus({preventScroll:true})
    else {received();stage.focus({preventScroll:true})}
  }
  mail.onclick=()=>read(true)
  get('#kite-visit').onclick=()=>{
    read(false)
    visit()
  }
  get('#more-string').onclick=()=>{
    read(false)
    if(sent)return
    sent=true
    field.release()
    say('The wind carries the letter on to the next island.')
    mail.lastChild.textContent=' Read again'
    get('#more-string').textContent='Back to the kite'
  }
  function press(e){
    if(!note.hidden){
      if(e.key==='Escape'){e.preventDefault();read(false)}
      return
    }
    if(e.code==='Space' && e.target===stage){
      e.preventDefault()
      if(!e.repeat)following=true
    }
    if(!e.code.startsWith('Arrow'))return
    following=false
    held.add(e.code)
    e.preventDefault()
  }
  const release=e=>held.delete(e.code)
  const clear=()=>held.clear()
  const light=get('#kite-light')
  function showLight(index){
    light.innerHTML=icon(['sun','sunset','moon'][index],19)
    light.title=['Morning light','Apricot dusk','Blue hour'][index]+' · Change sky'
  }
  stage.onpointerdown=e=>{
    if(e.button!==0)return
    stage.focus({preventScroll:true})
    stage.setPointerCapture(e.pointerId)
    aim(e)
  }
  stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))aim(e)}
  root.addEventListener('keydown',press)
  window.addEventListener('keyup',release)
  window.addEventListener('blur',clear)
  again.onclick=()=>{field.restart();showScore(0);stage.focus({preventScroll:true})}
  light.onclick=()=>{showLight(field.light());stage.focus({preventScroll:true})}
  get('#kite-picture').onclick=()=>save(get('#kite-picture'),say)
  get('.close-sheet').onclick=close
  for(const b of root.querySelectorAll('[data-fabric]'))b.onclick=()=>{choose(Number(b.dataset.fabric));stage.focus({preventScroll:true})}
  field.open({art,onScore:showScore,onMove,onLetter})
  showLight(sky)
  showScore(0)
  choose(art)
  stage.focus({preventScroll:true})
  return ()=>{
    clearTimeout(messageTimer)
    root.removeEventListener('keydown',press)
    window.removeEventListener('keyup',release)
    window.removeEventListener('blur',clear)
    if(!note.hidden)received()
    field.close()
  }
}
