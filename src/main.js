import './app/style.css'
import { fillIcons, icon, wings } from './app/icons.js'
import { places, byId, loadLog, saveLog, placeNumber, gridRef } from './app/places.js'
import { showAtlas } from './app/atlas.js'
import { createSoundscape } from './astra/sound.js'

const $=selector=>document.querySelector(selector)
const els=Object.fromEntries([...document.querySelectorAll('[id]')].map(el=>[el.id,el]))
fillIcons()
$('.brand-mark').innerHTML=wings
const log=loadLog(), sound=createSoundscape()
let sim, failed=false, mode='cover', modal='', cleanup=null, notifyTimer=0, hintTimer=0, noteTimer=0
let preview=new URLSearchParams(location.search).get('island')
if(!byId[preview]) preview=log.hasFlown?(places.find(p=>!log.lit.includes(p.id))?.id || 'haven'):'haven'
let lastPlace='', lastCourse='', lastNear='', lastGuide='', currentState=null
const headingNames=['N','NE','E','SE','S','SW','W','NW']
const coarse=matchMedia('(pointer:coarse)').matches
function click(id,fn){els[id].addEventListener('click',fn)}
function setMode(value) {
  mode=value;document.body.dataset.mode=value
  els['cover-copy'].hidden=value!=='cover'
  els['flight-hud'].hidden=value!=='flight'
  els['photo-hud'].hidden=value!=='photo'
  els['preview-nav'].hidden=value!=='cover'
  els['deck-flight'].hidden=value!=='flight'
  els['place-marker'].hidden=true
  els['flight-hint'].hidden=true
}
function locationBar(id) {
  els['deck-place'].textContent=byId[id].name
  els['deck-description'].textContent=byId[id].kind
}
function setPreview(id) {
  preview=id;sim?.preview(id)
  els['preview-index'].innerHTML=placeNumber(id)+' <b>/</b> 05'
  locationBar(id)
}
function changePreview(step) {
  const i=places.findIndex(p=>p.id===preview)
  setPreview(places[(i+step+places.length)%places.length].id)
}
click('prev-place',()=>changePreview(-1));click('next-place',()=>changePreview(1))
setPreview(preview)
function showNotice(text,duration=2700) {
  clearTimeout(notifyTimer);els.notice.textContent=text;els.notice.hidden=false
  notifyTimer=setTimeout(()=>els.notice.hidden=true,duration)
}
function hint(text,duration=6300) {
  clearTimeout(hintTimer);els['flight-hint'].textContent=text;els['flight-hint'].hidden=false
  hintTimer=setTimeout(()=>els['flight-hint'].hidden=true,duration)
}
function soundUI() {
  els['sound-label'].textContent=log.sound?'Sound on':'Sound off'
  els['sound-icon'].innerHTML=icon(log.sound?'sound':'mute',18)
  els['sound-toggle'].setAttribute('aria-label',log.sound?'Turn sound off':'Turn sound on')
  els['sound-toggle'].setAttribute('aria-pressed',String(log.sound))
}
click('sound-toggle',()=>{
  const enabled=sound.enable(!log.sound)
  if(!log.sound&&!enabled) showNotice('Audio is unavailable in this browser.')
  log.sound=enabled;soundUI();saveLog(log)
  if(enabled)sound.chime(329.63)
})
soundUI()
function progress() {
  els['beacon-count'].textContent=log.lit.length+' / 5'
  els['route-beads'].innerHTML=places.map(p=>'<i class="'+(log.lit.includes(p.id)?'lit':'')+'"></i>').join('')
  els['route-beads'].setAttribute('aria-label',log.lit.length+' of 5 beacons lit')
}
progress()
function resetHud() {lastPlace=lastCourse=lastNear=lastGuide=''}
function frame(state,marker,sceneMode) {
  currentState=state
  sound.update(sceneMode==='flight'?state.speed:0,sceneMode==='flight'&&!modal)
  if(mode!=='flight'||sceneMode!=='flight') return
  if(lastPlace!==state.nearest){lastPlace=state.nearest;locationBar(lastPlace)}
  if(lastCourse!==state.course){lastCourse=state.course;els['course-title'].textContent=byId[lastCourse].name}
  const near=state.near, nearState=(near||'')+String(log.lit.includes(near))
  if(lastNear!==nearState) {
    lastNear=nearState;els.approach.hidden=!near
    if(near) {
      els['beacon-label'].textContent=log.lit.includes(near)?'Read field note':'Light beacon'
      els['beacon-action'].setAttribute('aria-label',(log.lit.includes(near)?'Read field note at ':'Light beacon at ')+byId[near].name)
      els['flight-hint'].hidden=true
    }
  }
  const guided=state.guided?'guided':state.hover?'hover':'manual'
  if(guided!==lastGuide) {
    lastGuide=guided
    els['route-status'].textContent=state.guided?'Guided flight':state.hover?'Hovering':'Pilot control'
    els['guide-label'].textContent=state.guided?'Take control':'Follow course'
    els['guide-toggle'].setAttribute('aria-pressed',String(state.guided))
  }
  const heading=(360-Math.round(state.yaw*180/Math.PI)%360)%360
  els['heading-value'].textContent=headingNames[Math.round(heading/45)%8]+' · '+String(heading).padStart(3,'0')+'°'
  els['course-distance'].textContent=Math.round(state.distance)+' m'
  const speed=Math.round(state.speed), alt=Math.round(state.pos.y+70)
  els['speed-value'].innerHTML=String(speed).padStart(2,'0')+' <span>m/s</span>'
  els['alt-value'].innerHTML=String(alt)+' <span>m</span>'
  els['place-marker'].hidden=!marker||near===state.course||!!modal
  if(marker) {
    els['place-marker'].style.left=marker.x+'px';els['place-marker'].style.top=marker.y+'px'
    els['marker-caption'].textContent=Math.round(state.distance)+' m'
  }
}
function begin(id=preview) {
  if(!sim) return
  closePanel();setMode('flight');resetHud();sim.start(id)
  if(log.sound)sound.enable(true)
  const first=!log.hasFlown
  log.hasFlown=true;saveLog(log)
  if(first)hint(coarse?'Drag the stick to steer, or ride the plotted course.':'Your course is set. Steer with A/D or drag to take control.')
  else hint('Course set for '+byId[id].name+'.',3300)
}
click('start-flight',()=>begin())
function setCourse(id) {
  if(!sim) return
  closePanel()
  if(mode==='cover') {begin(id);return}
  if(mode==='photo') leavePhoto()
  sim.flight.plot(id);els['flight-hint'].hidden=true
  showNotice('Course set for '+byId[id].name+'.',2100)
}
function returnCover() {
  const id=currentState?.nearest || preview
  clearTimeout(noteTimer);closePanel();setMode('cover');sim.showCover(id);setPreview(id)
  els['start-label'].textContent='Resume flight';els['start-flight'].focus({preventScroll:true})
}
function cleanPanel() {if(cleanup)cleanup();cleanup=null}
function openPanel(type,html,classes='') {
  cleanPanel();modal=type;els.panel.className=classes;els['panel-inner'].innerHTML=html
  sim?.setPaused(true)
  if(!els.panel.open) els.panel.showModal()
}
function closePanel() {
  if(!els.panel.open) return
  cleanPanel();modal='';els.panel.close();sim?.setPaused(false)
}
els.panel.addEventListener('cancel',e=>{e.preventDefault();closePanel()})
els.panel.addEventListener('click',e=>{
  if(e.target!==els.panel)return
  const r=els.panel.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()
})
const closeMarkup='<button class="close-sheet" aria-label="Close">'+icon('close',16)+'</button>'
function sheet(type,title,body,classes='') {
  openPanel(type,'<section class="sheet"><div class="sheet-header"><h2 id="panel-title">'+title+'</h2>'+closeMarkup+'</div>'+body+'</section>',classes)
  $('.close-sheet').onclick=closePanel
}
function atlas() {
  if(modal==='atlas'){closePanel();return}
  openPanel('atlas','','atlas-dialog')
  cleanup=showAtlas(els['panel-inner'],{selected:mode==='cover'?preview:sim.flight.state.course,lit:log.lit,
    position:mode==='cover'?null:sim.flight.state.pos,yaw:sim?.flight.state.yaw||0,canFly:!!sim,onFly:setCourse,onClose:closePanel})
  $('.close-sheet').focus({preventScroll:true})
}
click('atlas-open',atlas)
function manual() {
  const rows=coarse?[
    ['Turn and change altitude',['Drag stick']],['Fly faster',['Hold wind button']],['Automatic navigation',['Follow course']],['Plot a destination',['Field atlas']],['Light a nearby beacon',['Light beacon']],
  ]:[
    ['Turn left / right',['A','D']],['Climb / descend',['W','S']],['Boost',['Shift']],['Hover / cruise',['Space']],['Follow course / take control',['G']],['Light beacon / read note',['E']],['Field atlas / postcard camera',['M','P']],['Pause',['Esc']],
  ]
  sheet('manual','Flight manual','<p>Pilot the Sunlark with Astra. Approach each island’s beacon and light it to collect a page of the field atlas.</p><ul class="manual-list">'+rows.map(([label,keys])=>'<li><span>'+label+'</span><span>'+keys.map(k=>'<kbd>'+k+'</kbd>').join('')+'</span></li>').join('')+'</ul><p class="smallprint">'+(coarse?'You can also drag directly across the sky to steer.':'Arrow keys also steer the plane. Drag across the sky for mouse steering.')+' Choose “Fly here” in the atlas for a guided approach.</p><div class="sheet-actions"><button class="primary" id="manual-done">'+(mode==='cover'&&sim?'Take flight':'Got it')+icon('arrow',15)+'</button></div>')
  $('#manual-done').onclick=mode==='cover'&&sim?()=>begin():closePanel
}
click('help-open',manual);click('cover-help',manual)
function crew() {
  sheet('crew','Astra &amp; Fable','<p>Two AI worldbuilders share this archipelago. One carries light between islands, and the other keeps their stories.</p><div class="crew-list"><article><span class="credits-role">Sunlark pilot</span><h3>Astra</h3><p>A little celestial navigator in an ivory helmet, with a bright scarf and two patient lights behind the visor. Astra built the Sunlark to make distance feel small.</p></article><article><span class="credits-role">Harbor storyteller</span><h3>Fable</h3><p>A lantern-headed keeper of tales with a golden aviator scarf. Find Fable in Sunwake Harbor, where every new arrival has a place at the table.</p></article></div><div class="sheet-actions"><button class="secondary" id="crew-atlas">'+icon('map',15)+' Open field atlas</button></div>','crew-dialog')
  $('#crew-atlas').onclick=atlas
}
click('crew-open',crew)
function pause() {
  if(mode!=='flight')return
  sheet('pause','Flight paused','<p>'+byId[sim.flight.state.nearest].name+' · '+log.lit.length+' of 5 beacons lit</p><div class="sheet-actions"><button class="primary" id="resume">'+icon('play',15)+' Resume flight</button><button class="secondary" id="pause-manual">'+icon('book',16)+' Manual</button><button class="secondary" id="to-cover">'+icon('home',16)+' Title screen</button></div>')
  $('#resume').onclick=closePanel;$('#pause-manual').onclick=manual;$('#to-cover').onclick=returnCover
}
click('pause-open',pause)
function openNote(id,finale=false) {
  const p=byId[id]
  const next=places.find(v=>!log.lit.includes(v.id))
  const title=finale?'All five beacons alight':p.gift
  const content=finale?'Light now travels between all five islands. The airways are open. Every light you see belongs to everyone who makes a home beneath it.':p.note
  sheet('note',title,'<p class="sheet-overline">'+p.name+' · Field note '+placeNumber(id)+'</p><p>'+content+'</p><div class="sheet-actions"><button class="primary" id="note-next">'+(next?'Fly to '+next.name:'Open field atlas')+icon('arrow',15)+'</button><button class="secondary" id="note-close">Keep exploring</button></div>')
  $('#note-next').onclick=next?()=>setCourse(next.id):atlas;$('#note-close').onclick=closePanel
}
function interact() {
  if(mode!=='flight'||modal)return
  const id=sim.flight.state.near
  if(!id)return
  if(log.lit.includes(id)){clearTimeout(noteTimer);openNote(id);return}
  log.lit.push(id);saveLog(log);progress()
  sim.flight.beacons[id].setLit(true);sim.flight.state.guided=false;sim.flight.state.hover=true
  sound.chime(byId[id].pitch,log.lit.length===5)
  showNotice(byId[id].name+' beacon alight.',1600)
  clearTimeout(noteTimer)
  noteTimer=setTimeout(()=>{if(mode==='flight'&&!modal)openNote(id,log.lit.length===5)},1500)
}
click('beacon-action',interact)
function guide(){sim?.flight.toggleGuide();els['flight-hint'].hidden=true}
click('guide-toggle',guide)
function enterPhoto() {if(!sim || mode!=='flight')return;setMode('photo');sim.openPhoto();els['sky-label'].textContent=sim.skyName}
function leavePhoto() {if(mode!=='photo')return;sim.closePhoto();setMode('flight');resetHud()}
click('photo-open',enterPhoto);click('photo-close',leavePhoto)
click('sky-cycle',()=>els['sky-label'].textContent=sim.cycleSky())
click('save-photo',async()=>{
  els['save-photo'].disabled=true
  try{await sim.savePostcard();showNotice('Postcard saved to your downloads.')}catch{showNotice('Your browser could not save this postcard.')}
  finally{els['save-photo'].disabled=false}
})
const flightKeys=new Set(['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'])
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return
  if(els.panel.open){
    if(!e.repeat && ((e.code==='KeyM'&&modal==='atlas')||(e.code==='KeyH'&&modal==='manual'))){e.preventDefault();closePanel()}
    return
  }
  if(mode==='flight'&&flightKeys.has(e.code)) {e.preventDefault();sim.flight.held.add(e.code);return}
  if(e.repeat)return
  if(e.code==='KeyM'){e.preventDefault();atlas();return}
  if(e.code==='KeyH'){e.preventDefault();manual();return}
  if(mode==='cover'){
    if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();changePreview(e.code==='ArrowRight'?1:-1)}
    if(e.code==='Enter' && !e.target.closest('button,a,input') && sim){e.preventDefault();begin()}
  } else if(mode==='photo'){
    if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();leavePhoto()}
  } else if(mode==='flight'){
    if(e.code==='Escape'){e.preventDefault();pause()}
    if(e.code==='KeyP'){e.preventDefault();enterPhoto()}
    if(e.code==='KeyG'){e.preventDefault();guide()}
    if(e.code==='KeyE'){e.preventDefault();interact()}
    if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();sim.flight.toggleHover()}
  }
})
document.addEventListener('keyup',e=>sim?.flight.held.delete(e.code))
window.addEventListener('blur',()=>sim?.flight.clear())
document.addEventListener('visibilitychange',()=>{
  sound.suspend(document.hidden)
  if(document.hidden && mode==='flight'&&!modal)pause()
})
const stick=els.stick,knob=els['stick-knob']
function moveStick(e) {
  if(!sim||!stick.hasPointerCapture(e.pointerId))return
  const r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width*.5,dy=e.clientY-r.top-r.height*.5
  const d=Math.max(1,Math.hypot(dx,dy)/(r.width*.34))
  sim.flight.stick.x=dx/d/(r.width*.34);sim.flight.stick.y=-dy/d/(r.height*.34)
  knob.style.transform='translate(calc(-50% + '+dx/d+'px),calc(-50% + '+dy/d+'px))'
}
stick.addEventListener('pointerdown',e=>{stick.setPointerCapture(e.pointerId);moveStick(e)})
stick.addEventListener('pointermove',moveStick)
stick.addEventListener('lostpointercapture',()=>{if(sim){sim.flight.stick.x=0;sim.flight.stick.y=0}knob.style.transform=''})
els['touch-boost'].addEventListener('pointerdown',e=>{e.currentTarget.setPointerCapture(e.pointerId);sim?.flight.held.add('boost')})
els['touch-boost'].addEventListener('lostpointercapture',()=>sim?.flight.held.delete('boost'))
setMode('cover')
try {
  const {openScene}=await import('./astra/scene.js')
  sim=await openScene(els.world,{lit:log.lit,onFrame:frame})
  setPreview(preview);els['start-flight'].disabled=false;els['start-label'].textContent=log.hasFlown?'Resume flight':'Take flight'
  document.body.dataset.renderer=sim.backend
  if(modal)sim.setPaused(true)
} catch(e) {
  failed=true;console.error('The 3D flight deck could not start.',e)
  els['start-label'].textContent='Explore the atlas';els['start-flight'].disabled=false
  els['graphics-status'].textContent='The flight deck needs WebGPU or WebGL 2. The island atlas is available here.';els['graphics-status'].hidden=false
  els['start-flight'].onclick=atlas
}
