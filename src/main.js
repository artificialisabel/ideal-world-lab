import './app/style.css'
import './app/cover.css'
import { fillIcons, icon, wings } from './app/icons.js'
import { winterGuide, inviteMayor } from './app/winter-guide.js'
import { meadowPanel } from './app/meadow-panel.js'
import { readMeadow } from './app/meadow.js'
import { rainAction } from './astra/rain-walk.js'
import { bySnowId } from './app/snowfolk.js'
import { seasonPanel } from './app/season-panel.js'
import { seasons, seasonById } from './app/seasons.js'
import { pocketPanel } from './app/pocket-panel.js'
import { pocketBook, readPocket, pocketLight } from './app/pocket.js'
import { places, byId, ports, chartIsland, loadLog, saveLog, refreshLog, placeNumber, gridRef } from './app/places.js'
import { showAtlas } from './app/atlas.js'
import { createAlbum,downloadImage } from './app/postcard-album.js'
import { keepPhoto } from './app/photo-store.js'
import { mountOfflineControl } from './app/offline.js'
import { showIslanders, peopleMet, rememberGreeting } from './app/islanders.js'
import { showPilotLog } from './app/pilot-log.js'
import { showTimetable,saveTicket,ferryCaption } from './app/wayfarer.js'
import { firstChart,readSharedChart,chartLink } from './app/stars.js'
import { chartEditor } from './app/chart-editor.js'
import { createWorkshop } from './app/workshop.js'
import { clockTime } from './app/courses.js'
import { createPostOffice } from './app/post-office.js'
import { parcelById,parcels } from './app/parcels.js'
import { notebookRows } from './app/notebook.js'
import { PLACES,FABLES,FABLE_LINES,FABLE_TALK } from './fable/stories.js'
import { createSoundscape } from './astra/sound.js'

import { createSeedLibrary, readGardenLink } from './app/seeds.js'
import { books, readBookLink } from './app/storybooks/stories.js'
import { libraryView } from './app/storybooks/library.js'
import { kitePanel } from './app/kite-panel.js'
import { evening, eveningStops } from './app/evening.js'
import { loadTune, readTune, blank } from './app/tunes.js'
import { chimePanel } from './app/chime-panel.js'
import { gardenPanel } from './app/garden-panel.js'

const $=selector=>document.querySelector(selector)
const els=Object.fromEntries([...document.querySelectorAll('[id]')].map(el=>[el.id,el]))
fillIcons()
$('.brand-mark').innerHTML=wings
const log=loadLog(), sound=createSoundscape()
const pockets=pocketBook(readPocket(location.hash))
function requestedMusic() {
  const tune=log.playOwn && loadTune()
  return tune && tune.beats!==blank ? tune.beats : null
}
let bandRequest=requestedMusic()
sound.setVolume(log.volume)
const library=createSeedLibrary(), homeGarden=library.garden()
let visitingGarden=readGardenLink(location.hash)
let guestBook=readBookLink(location.hash)
let guestTune=readTune(location.hash)
let guestChart=readSharedChart(location.hash),currentChart=guestChart||log.chart||firstChart
let postOffice,workshop,album,trailHud=''
let ferryKey=''
let pendingVisit=null, shoreNearby=null, flyby=null, sketchAt=Infinity
let sim, mode='cover', modal='', cleanup=null, notifyTimer=0, hintTimer=0, noteTimer=0
const entryParams=new URLSearchParams(location.search)
const paperEdition=entryParams.get('view')==='atlas'
let preview=entryParams.get('island')
if(location.hash==='#snowfolk'&&!paperEdition)log.season='winter'
const initialSeason=seasons.find(s=>'#'+s.id===location.hash)
const outingSeasons={drizzle:'spring',skate:'winter',aurora:'winter',ducks:'spring',leaves:'autumn',fireflies:'summer'}
const linkedTrip=()=>Object.hasOwn(outingSeasons,location.hash.slice(1))?location.hash.slice(1):null
const initialTrip=linkedTrip()
if((initialSeason||initialTrip)&&!paperEdition){
  log.season=initialSeason?.id||outingSeasons[initialTrip]
  log.sky=log.season==='winter'||initialTrip==='fireflies'?2:0
  preview=initialTrip==='fireflies'?'mill':'haven'
}
let beforeSnow=log.season==='winter'?'summer':log.season
if(guestChart||guestTune)preview='observatory'
if(visitingGarden)preview='orchard'
if(guestBook)preview='archive'
if(!byId[preview]) preview=chartIsland(log.checkpoint?.island) || (log.hasFlown?(places.find(p=>!log.lit.includes(p.id))?.id || 'haven'):'haven')
let lastSavedAt=0
let lastPlace='', lastCourse='', lastNear='', lastGuide='', currentState=null
const headingNames=['N','NE','E','SE','S','SW','W','NW']
function unlockSound() {
  if(log.sound)sound.enable(true)
  document.removeEventListener('pointerdown',unlockSound,true)
  document.removeEventListener('keydown',unlockSound,true)
}
document.addEventListener('pointerdown',unlockSound,true)
document.addEventListener('keydown',unlockSound,true)
const coarse=matchMedia('(pointer:coarse)').matches
function click(id,fn){els[id].addEventListener('click',fn)}
let dogIsland = null
let lastSpeech = null
function listen(greeting) {
  if (mode !== 'shore' || modal || greeting === lastSpeech) return
  if (greeting && greeting.island !== sim.shore.state.id) return
  const caption = els['shore-caption']
  lastSpeech = greeting
  if (!greeting) { caption.replaceChildren(); return }
  const name = document.createElement('strong')
  name.textContent = greeting.who
  caption.replaceChildren(name, greeting.line)
  if (rememberGreeting(log, greeting)) saveLog(log)
  if (log.sound) sound.greet(ports[greeting.island].pitch, greeting.id)
}
function updateCaptions() {
  sim?.world.folk.setBubbleVisible(!log.captions && mode === 'shore' && !modal && !sim.shore.state.dancing)
  els['shore-caption'].classList.toggle('sr-only', !log.captions)
  if (mode !== 'shore' && lastSpeech) {
    lastSpeech = null
    els['shore-caption'].replaceChildren()
  }
}
function setMode(value) {
  mode=value;document.body.dataset.mode=value;updateCaptions()
  els['cover-copy'].hidden=value!=='cover'
  els['flight-hud'].hidden=value!=='flight'
  els['shore-hud'].hidden=value!=='shore'
  els['landing-hud'].hidden=value!=='landing'
  els['deck-shore'].hidden=value!=='shore'
  els['photo-hud'].hidden=value!=='photo'
  els['stars-hud'].hidden=value!=='stars'
  els['ferry-hud'].hidden=value!=='ferry'
  els['preview-nav'].hidden=value!=='cover'
  els['deck-flight'].hidden=value!=='flight'
  els['place-marker'].hidden=true
  els['flight-hint'].hidden=true
}
function locationBar(id) {
  els['deck-place'].textContent=ports[id].name
  els['deck-description'].textContent=ports[id].kind
}
function weatherButtons(){
  const {id,label,icon:glyph}=seasonById(log.season)
  const dial=els['cover-snow']
  dial.firstElementChild.innerHTML=icon(glyph,17)
  dial.lastElementChild.textContent=label
  dial.title=label+' · Choose a season (Y)'
  dial.setAttribute('aria-label',dial.title)
  dial.setAttribute('aria-pressed',id!=='summer')
  els['photo-snow'].setAttribute('aria-pressed',id==='winter')
  els['photo-snow'].title=(id==='winter'?'End winter':'Let it snow')+' (N)'
}
function setSeason(id){
  if(!sim)return
  if(log.season!=='winter')beforeSnow=log.season
  if(id!=='winter'&&mode==='photo'&&sim.shore.state.snowFriend){
    sim.composePortrait(false)
    els['pair-photo'].hidden=true
  }
  log.season=id
  if(linkedTrip()||['#winter','#summer','#autumn','#spring','#seasons','#snowfolk'].includes(location.hash))history.replaceState(null,'',location.pathname+location.search)
  weatherButtons();saveLog(log)
}
function toggleSnow(){
  setSeason(log.season==='winter'?beforeSnow:'winter')
}
function chooseSeason(){
  if(!sim)return
  seasonPanel({sheet,guide:openWinterGuide,sketch:openMeadow,current:log.season,choose:id=>{closePanel();setSeason(id)},outing:seasonTrip})
}
let latestTrail=null
function openMeadow(initial=latestTrail){
  if(!sim)return
  meadowPanel({sheet,initial,plant:marks=>{
    latestTrail=marks
    const shore=sim.shore
    if(mode==='shore'&&rainAction(shore.state,sim.world.drizzle)?.id==='heart-walk'){
      if(!shore.drawTrail(marks)){
        document.querySelector('#meadow-status').textContent='The trail runs off the lawn. Try a smaller shape.'
        return
      }
      closePanel()
      shore.rainStep('heart-walk')
    }else{
      if(log.season!=='spring')setSeason('spring')
      changeLight(0)
      land('haven',{marks})
    }
  }})
}
function seasonTrip(id){
  if(!sim)return
  const target=outingSeasons[id]
  if(log.season!==target)setSeason(target)
  if(id==='skate'){goSkating();return}
  if(id==='aurora'){flyAurora();return}
  if(id==='fireflies'){changeLight(2);land(sim.world.fireflies.spot.island,id);return}
  changeLight(0)
  land('haven',id)
}
function coverClock() {
  weatherButtons()
  els['cover-hours'].hidden=!sim
  if(!sim)return
  document.body.dataset.hour=['morning','sunset','night'][log.sky]
  const button=els['cover-sky']
  const label=sim.skyName
  button.firstElementChild.innerHTML=icon(['sun','sunset','moon'][log.sky],17)
  button.lastElementChild.textContent=label
  button.title=label+' · Change time of day'
  button.setAttribute('aria-label',button.title)
}
function setPreview(id) {
  coverClock()
  preview=id;sim?.preview(id)
  if(!sim){
    const art=import.meta.env.BASE_URL+'plates/'
    els['poster-wide'].src=art+(id==='haven'?'approach-wide':id)+'.webp'
    els['poster-narrow'].srcset=art+(id==='haven'?'approach-narrow':id)+'.webp'
  }
  els['preview-index'].innerHTML=placeNumber(id)+' <b>/</b> 05'
  locationBar(id)
  if(sim)els['start-label'].textContent=resumeLabel()
}
function resumeLabel(){return chartIsland(log.checkpoint?.island)===preview?(log.checkpoint.mode==='ferry'?'Resume passage':log.checkpoint.mode==='shore'?'Resume walk':'Resume flight'):'Take flight'}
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
  els['sound-toggle'].setAttribute('aria-label',log.sound?'Sound on, turn sound off':'Sound off, turn sound on')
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
function resetHud() {
  flyby=null
  if(mode!=='shore')shoreNearby=null
  lastPlace=lastCourse=lastNear=lastGuide=trailHud=''
  els['course-label'].textContent='Plotted course';els['land-open'].hidden=false;progress()
}
function frame(state,marker,sceneMode,walk,bearings) {
  currentState=state
  const now=performance.now()
  if(!modal && ['flight','shore','ferry'].includes(sceneMode) && now-lastSavedAt>3500)checkpoint()
  if(log.sound){
    const isWalk=sceneMode==='shore',isFlight=sceneMode==='flight',isStars=sceneMode==='stars'
    const sailing=sceneMode==='ferry'&&sim?.ferry.state
    const island=sailing?(sailing.docked||sailing.progress<.5?sailing.from:sailing.to):isWalk?walk.id:isStars?'observatory':sceneMode==='cover'?preview:state.nearest
    const here=sailing?sailing.position:isWalk?walk.pos:state.pos,p=ports[island]||byId.haven
    const closeTo=id=>{
      if(!isFlight||!sim)return false
      const site=sim.world.places.find(s=>s.id===id)
      return site&&here.distanceTo(site.position)<site.radius*1.3
    }
    const whale=sim?.world.whale
    const shower=isWalk&&!modal&&sim?.world.drizzle
    const raining=shower&&(shower.state==='waiting'||shower.state==='following')
    sound.update(isFlight?state.speed:0,isFlight&&!modal,{
      dance:!modal && (isWalk || isFlight || sailing || mode==='photo') ? sim?.world.dance : null,
      bandDistance:sim && here.distanceTo(sim.world.dance.position),score:bandRequest,
      shower:raining?Math.max(0,1-here.distanceTo(shower.position)/16)*(.6+.4*shower.rain):0,
      showerPan:raining?sim.panFor(shower.position):0,
      whaleChoir:whale?.listening,whalePan:whale?.listening>.1 ? sim.panFor(whale.position) : 0,
      aurora:isFlight&&!modal?sim?.world.aurora.touch:0,snow:sim?.snow,island,lit:log.lit,night:isStars||sim?.skyIndex===2,distance:isStars||sceneMode==='cover'?12:Math.hypot(here.x-p.x,here.z-p.z),
      skating:isWalk&&walk.skating,skateBeat:isWalk&&!modal&&walk.skating?walk.figure?.beat:null,
      steps:isWalk&&!modal?walk.speed:0,chimes:closeTo('mill-chimes'),whale:closeTo('sky-whale'),
    })
  }
  if(mode==='ferry'&&sceneMode==='ferry'&&sim){ferryHud();return}
  if(mode==='stars'&&sceneMode==='stars'&&bearings) {
    els['telescope-readout'].textContent='AZ '+String(bearings.az).padStart(3,'0')+'°  /  ALT '+bearings.el+'°'
    return
  }
  if(mode==='shore'&&sceneMode==='shore') {
    listen(sim.world.folk.speaking)
    const dog=sim.world.dog
    if (!modal && dog.island===walk.id && dog.state==='follow' && dogIsland!==walk.id) {
      dogIsland=walk.id
      sound.bark()
    }
    if(els['shore-eye'].getAttribute('aria-pressed')!==String(walk.firstPerson)){
      els['shore-eye'].setAttribute('aria-pressed',String(walk.firstPerson))
      els['shore-eye'].lastElementChild.textContent=walk.firstPerson?'Follow view':'Eye level'
    }
    const previous=shoreNearby
    const rain=rainAction(walk,sim.world.drizzle)
    shoreNearby=walk.rainWalk||walk.goTo==='west-lawn'||walk.goTo==='snowfolk'||walk.goTo==='fireflies'||walk.watchingLights?null:walk.near
    const pier=sim.world.landingPads.find(p=>p.id===walk.id)?.shore
    const kettle=walk.seated?.id==='teahouse'
    const listening = kettle || (walk.near?.id==='archive-bedtime' && sim.world.bedtime.active)
    const gathering=eveningStops.some(stop=>stop.site===walk.near?.id)
    const danceRange=walk.id==='haven'?walk.pos.distanceTo(sim.world.dance.position):Infinity
    els['shore-ferry'].hidden=walk.dancing || walk.seated || gathering || danceRange<3.6||!pier||Math.hypot(walk.pos.x-pier.x,walk.pos.z-pier.z)>5.5
    els['shore-dance'].hidden=!walk.dancing && !gathering && (danceRange>6.7 || !els['shore-ferry'].hidden)
    if(walk.dancing && sim.skyIndex===0)walk.dancing=false
    if(els['shore-dance'].getAttribute('aria-pressed')!==String(walk.dancing)){
      updateCaptions()
      els['shore-dance'].setAttribute('aria-pressed',String(walk.dancing))
      els['shore-dance'].lastElementChild.textContent=walk.dancing?'Stop dancing':'After dark'
    }
    const deliver=postOffice.recipientWithinReach(),box=!walk.seated && !listening && postOffice.atBox(walk.id)
    const sit=els['shore-sit']
    sit.hidden=!walk.seat
    if(walk.seat) {
      sit.title=walk.seated?'Stand up (X)':walk.seat.name+' (X)'
      sit.setAttribute('aria-pressed',String(!!walk.seated))
      sit.querySelector('span:nth-child(2)').textContent=walk.seated?'Stand':'Sit'
    }
    const friend=sim.shore.snowman()
    const closeFriend=friend && !walk.seated && !walk.dancing && !walk.goTo && !walk.figure &&
      sim.snow>.6 && (walk.snowFriend===friend||(!walk.near && friend.position.distanceTo(walk.pos)<3.1))
    const drawing=sim.world.fireflies.drawing
    const showLights=drawing&&sim.elapsed>=sketchAt&&!shoreNearby&&!walk.goTo&&!walk.figure&&!kettle&&!walk.dancing&&!walk.firstPerson&&!closeFriend
    if(rain)shoreNearby=rain
    if(showLights)shoreNearby={id:'firefly-sketch'}
    if(closeFriend)shoreNearby={id:'winter-friend',friend,ready:friend.made===1}
    if(walk.figure)shoreNearby={id:'stop-skating'}
    if(kettle)shoreNearby={id:'kettle-story'}
    if(closeFriend && (previous?.friend!==friend||previous.ready!==(friend.made===1))){
      els['navigation-status'].textContent=friend.name+' is within reach. '+(friend.made===1?'Say hello.':'Add a scoop of snow.')
    }else if(shoreNearby===walk.near&&walk.near&&previous?.id!==walk.near.id)els['navigation-status'].textContent=walk.near.name+' is within reach.'
    const sketch=els['shore-sketch']
    sketch.hidden=rain?.id!=='heart-walk'&&rain?.id!=='rainbow-card'
    if(!sketch.hidden)sketch.lastChild.textContent=rain.id==='heart-walk'?'Draw a trail':'Draw again'
    els['shore-interact'].hidden=!shoreNearby
    els['shore-mail'].hidden=!deliver&&!box
    els['shore-mail-label'].textContent=deliver?'Deliver parcel':'Sky post'
    els['shore-approach'].hidden=walk.dancing || (!shoreNearby&&!box&&!deliver&&!walk.seat) || !!modal
    if(shoreNearby || walk.seated)els['flight-hint'].hidden=true
    if(shoreNearby){
      const glyph=els['shore-interact'].firstElementChild
      const type=rain?rain.glyph:showLights?'camera':closeFriend?'snow':'book'
      if(glyph.dataset.icon!==type){glyph.dataset.icon=type;glyph.innerHTML=icon(type,17)}
    }
    if(rain)els['shore-prompt'].textContent=rain.label
    else if(showLights)els['shore-prompt'].textContent='Save postcard'
    else if(closeFriend)els['shore-prompt'].textContent=friend.made<1?'Add a scoop of snow':'Say hello'
    else if(shoreNearby)els['shore-prompt'].textContent=walk.figure?'Stop skating':listening?'Read along':walk.near.id==='haven-circle'?'Talk to Fable':walk.near.name
    return
  }
  if(mode!=='flight'||sceneMode!=='flight') return
  if(lastPlace!==state.nearest){lastPlace=state.nearest;locationBar(lastPlace)}
  if(state.tour){
    if(trailHud!=='aurora'){
      trailHud='aurora';flyby=null
      els['course-label'].textContent='Northern passage'
      els['course-title'].textContent='Aurora flight'
      els['guide-label'].textContent='Take control'
      els['guide-toggle'].setAttribute('aria-pressed','true')
      els['beacon-count'].textContent='Guided'
      els['route-beads'].replaceChildren()
      els.approach.hidden=true
    }
    els['route-status'].textContent=sim.world.aurora.touch>.65?'Inside the lights':'To Starfall'
    readouts(state,null,state.tour.remaining,true)
    return
  }
  const trial=sim?.trails.active
  if(trial){
    const tag=trial.course.id+trial.index
    if(trailHud!==tag) {
      trailHud=tag;els['course-label'].textContent='Wind trail';els['course-title'].textContent=trial.course.name
      els['beacon-count'].textContent=(trial.index+1)+' / '+trial.points.length;els['guide-label'].textContent='Leave trail'
      els['land-open'].hidden=true;els.approach.hidden=true
      els['route-beads'].innerHTML=trial.points.map((_,i)=>'<i class="'+(i<trial.index?'lit':'')+'"></i>').join('')
      els['route-beads'].setAttribute('aria-label',trial.index+' gates cleared')
    }
    els['route-status'].textContent=clockTime(trial.time)
    readouts(state,marker,state.pos.distanceTo(sim.trails.target),false);return
  }
  if(trailHud)resetHud()
  const cargo=parcelById[log.cargo]
  if(lastCourse!==state.course){lastCourse=state.course;els['course-title'].textContent=byId[lastCourse].name}
  const near=state.near
  flyby=null
  let dd=Infinity
  if(!near && sim)for(const place of sim.world.places) {
    const distance=state.pos.distanceTo(place.position)
    if(distance<place.radius && distance<dd){dd=distance;flyby=place}
  }
  if(sim && !near && state.pos.distanceTo(sim.pocket.island.center)<38){
    flyby={id:'pocket',name:'Pocket Island'}
  }
  if(flyby?.secret&&!log.discoveries.includes(flyby.id)){
    log.discoveries.push(flyby.id);saveLog(log);sound.chime(byId[flyby.island].pitch*.5)
    showNotice('New sighting · '+flyby.name,3300)
  }
  els['land-open'].lastElementChild.textContent=flyby?.id==='pocket'?'Land on Pocket Island':flyby?.id==='obs-teahouse'?'Land at Teahouse':cargo&&state.nearest===cargo.to?'Deliver':'Land'
  const nearState=(near||flyby?.id||'')+String(log.lit.includes(near))
  if(lastNear!==nearState) {
    lastNear=nearState;els.approach.hidden=!near&&!flyby
    if(near)els['navigation-status'].textContent=byId[near].name+' beacon within reach. '+(log.lit.includes(near)?'Press E to read its field note.':'Press E to light it.')
    else if(flyby)els['navigation-status'].textContent=flyby.name+' is within reach.'
    if(near) {
      els['beacon-label'].textContent=log.lit.includes(near)?'Read field note':'Light beacon'
      els['beacon-action'].setAttribute('aria-label',(log.lit.includes(near)?'Read field note at ':'Light beacon at ')+byId[near].name)
      els['flight-hint'].hidden=true
    } else if(flyby) {
      els['beacon-label'].textContent=flyby.id==='haven-circle'?'Talk to Fable':flyby.name
      els['beacon-action'].setAttribute('aria-label','Discover '+flyby.name)
    }
  }
  const guided=state.guided?'guided':state.hover?'hover':'manual'
  if(guided!==lastGuide) {
    lastGuide=guided
    els['route-status'].textContent=state.guided?'Guided flight':state.hover?'Hovering':'Pilot control'
    els['guide-label'].textContent=state.guided?'Take control':'Follow course'
    els['guide-toggle'].setAttribute('aria-pressed',String(state.guided))
  }
  readouts(state,marker,state.distance,near===state.course)
}
function readouts(state,marker,distance,hideMarker) {
  const heading=(360-Math.round(state.yaw*180/Math.PI)%360)%360
  els['heading-value'].textContent=headingNames[Math.round(heading/45)%8]+' · '+String(heading).padStart(3,'0')+'°'
  els['course-distance'].textContent=Math.round(distance)+' m'
  const speed=Math.round(state.speed),alt=Math.round(state.pos.y+70)
  if(els['speed-value'].dataset.v!==String(speed)){els['speed-value'].dataset.v=speed;els['speed-value'].innerHTML=String(speed).padStart(2,'0')+' <span>m/s</span>'}
  if(els['alt-value'].dataset.v!==String(alt)){els['alt-value'].dataset.v=alt;els['alt-value'].innerHTML=alt+' <span>m</span>'}
  els['place-marker'].hidden=!marker||hideMarker||!!modal
  if(marker) {
    els['place-marker'].style.left=marker.x+'px';els['place-marker'].style.top=marker.y+'px'
    els['marker-caption'].textContent=Math.round(distance)+' m'
    const dot=els['place-marker'].firstElementChild
    if(dot.dataset.off!==String(marker.off)){dot.dataset.off=marker.off;dot.innerHTML=icon(marker.off?'arrow':'spark',14)}
    dot.style.transform=marker.off?'rotate('+marker.angle+'rad)':''
  }
}
function leaveViewingModes(){
  if(mode==='photo')leavePhoto()
  if(mode==='stars')leaveStars()
}
function begin(id=preview,lights=false) {
  if(!sim) return
  leaveViewingModes()
  closePanel();setMode('flight');resetHud();sim.start(id,lights)
  els.viewport.focus({preventScroll:true})
  if(log.sound)sound.enable(true)
  const first=!log.hasFlown
  log.hasFlown=true;saveLog(log)
  if(first)hint(coarse?'Drag the stick to steer, or ride the plotted course.':'Your course is set. Steer with A/D or drag to take control.')
  else hint('Course set for '+byId[id].name+'.',3300)
}
function checkpoint(){
  const snap=sim?.snapshot()
  if(!snap)return
  lastSavedAt=performance.now()
  if(JSON.stringify(snap)!==JSON.stringify(log.checkpoint)){log.checkpoint=snap;saveLog(log)}
}
function beginDefault(){
  const saved=log.checkpoint
  if(!sim)return
  if(!saved||chartIsland(saved.island)!==preview){begin();return}
  closePanel();setMode(saved.mode);resetHud();sim.restoreCheckpoint(saved);locationBar(saved.island)
  if(saved.mode==='ferry'){ferryKey='';ferryHud();els['ferry-view'].lastElementChild.textContent=saved.deck?'Outside view':'Deck view'}
  els.viewport.focus({preventScroll:true});if(log.sound)sound.enable(true)
  showNotice('Welcome back to '+ports[saved.island].name+'.',2000)
}
click('start-flight',beginDefault)
function setCourse(id) {
  if(!sim) return
  leaveViewingModes()
  sim.trails.stop();resetHud();closePanel()
  if(mode==='cover'||mode==='ferry') {begin(id);return}
  if(mode==='shore')depart()
  if(mode==='landing'){sim.cancelLanding(id);setMode('flight')}
  sim.flight.plot(id);els['flight-hint'].hidden=true
  showNotice('Course set for '+byId[id].name+'.',2100)
}
function returnCover() {
  checkpoint()
  const id=chartIsland(mode==='shore'?sim.shore.state.id:currentState?.nearest || preview)
  clearTimeout(noteTimer);closePanel();setMode('cover');sim.showCover(id);setPreview(id)
  els['start-label'].textContent=resumeLabel();els['start-flight'].focus({preventScroll:true})
}
function cleanPanel() {
  if(cleanup)cleanup()
  if(modal==='chimes')bandRequest=requestedMusic()
  cleanup=null
}
function openPanel(type,html,classes='') {
  const changed=modal!==type
  cleanPanel();modal=type;els.panel.className=classes;els['panel-inner'].innerHTML=html
  sim?.setPaused(true);sound.pauseBand();updateCaptions()
  if(!els.panel.open)els.panel.showModal()
  else if(changed)els.panel.querySelector('.close-sheet')?.focus({preventScroll:true})
  if(changed)els.panel.scrollTop=0
}
function closePanel() {
  if(!els.panel.open) return
  cleanPanel();modal='';els.panel.close();sim?.setPaused(false);updateCaptions()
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
function currentIsland() {
  if(mode==='photo')return sim.photoIsland
  if(mode==='cover')return preview
  if(mode==='stars')return 'observatory'
  if(mode==='ferry')return sim.ferry.state.from
  if(mode==='shore')return sim.shore.state.id
  return sim.flight.state.course
}
function errandStatus() {
  const task = sim?.world.folk.carrying
  els['shore-count'].hidden = !!task
  els.carrying.hidden = !task
  if (!task) return
  els.carrying.textContent = 'For ' + task.toWho.split(',')[0]
  els.carrying.insertAdjacentHTML('beforeend', icon('arrow',13))
  els.carrying.title = 'Carrying ' + task.label + ' for ' + task.toWho + ' at ' + byId[task.toIsland].name
  els.carrying.setAttribute('aria-label', els.carrying.title + '. View errands.')
}
function saveErrand(task) {
  if (task.state === 'done' && !log.errands.includes(task.id)) log.errands.push(task.id)
  log.carrying = sim.world.folk.carrying?.id || null
  saveLog(log)
  errandStatus()
  if (task.state === 'carried') showNotice(els.carrying.title, 5200)
  if (task.state === 'done') {
    showNotice('Delivered to ' + task.toWho.split(',')[0] + ' · ' + log.errands.length + ' errands complete', 3700)
    sound.chime(byId[task.toIsland].pitch * .75)
  }
}
function restoreErrands() {
  sim.world.folk.setErrands({done:log.errands, carrying:log.carrying})
  errandStatus()
}
click('carrying',()=>islanders('errands'))
function islanders(island=currentIsland()) {
  showIslanders({sheet, log, island, people:sim?.world.folk.people, errands:sim?.world.folk.errands(),
    visit:person=>land(person.island,person),
    setCaptions:enabled=>{log.captions=enabled;saveLog(log);updateCaptions()}})
}
function readingRoom(selected,readAlong=false,firstPage=0) {
  const bedtime=sim?.world.bedtime
  const start=selected || books.find(book=>book.title===bedtime?.title) || books[Math.floor(Date.now()/86400000)%books.length]
  const leaf=readAlong && bedtime?.active ? Math.max(0,bedtime.line+1) : firstPage
  openPanel('reading','','book-dialog')
  cleanup=libraryView(els['panel-inner'],{start,leaf,close:closePanel})
  $('.close-sheet').focus({preventScroll:true})
}
function openChimes(guest=null) {
  openPanel('chimes','','chime-dialog')
  cleanup=chimePanel(els['panel-inner'],{
    scene:sim?.chimes, guest, volume:log.volume, close:closePanel,
    visit:()=>{
      if(!log.discoveries.includes('obs-teahouse')){
        log.discoveries.push('obs-teahouse');saveLog(log)
      }
      land('teahouse','cloud-chimes')
    },
  })
}
function changeLight(index) {
  closePanel()
  leaveViewingModes()
  log.sky=index
  sim.setSky(index)
  coverClock()
  saveLog(log)
}
function openKite(){
  if(!sim)return
  openPanel('kite','','kite-dialog')
  cleanup=kitePanel(els['panel-inner'],{
    field:sim.kite,sky:sim.skyIndex,sound,close:closePanel,onRead:()=>sim.world.folk.letterRead(),
    visit:()=>land('mill',sim.world.folk.people.find(p=>p.id==='mill-solveig')),
    save:(button,announce)=>saveCard(button,()=>sim.takePostcard(),announce),
  })
}
function flyAurora(){
  if(!sim)return
  if(log.season!=='winter')setSeason('winter')
  changeLight(2)
  begin('observatory',true)
  hint('Follow the lights to Starfall. Steer to take control.',5000)
}
function afterDark() {
  if(!sim)return
  evening({sheet,log,aurora:enabled=>{
    log.sound=sound.enable(enabled);soundUI();flyAurora()
  },read:()=>readingRoom(),bedtime:sim.world.bedtime,
    visit:({site,island,seat},enabled,score)=>{
      log.sound=sound.enable(enabled)
      soundUI()
      const dance=site==='haven-well'
      if(dance) {
        bandRequest=score
        log.playOwn=!!score
        log.eyeLevel=false
        sim.setEyeLevel(false)
      }
      changeLight(2)
      land(island,dance?'dance':seat?'seat:'+seat:site)
    },
    daylight:()=>changeLight(0),
    openChimes:()=>openChimes(),
  })
}
click('shore-dance',()=>{
  if(sim.shore.state.dancing)sim.shore.state.dancing=false
  else afterDark()
})
function openPocket(){
  if(!sim)return
  openPanel('pocket','','isle-dialog')
  const before=sim.shore.state.id==='pocket'?sim.snapshot():null
  const oldPlan=pockets.design.plan
  const finish=pocketPanel(els['panel-inner'],{
    book:pockets,studio:sim.studio,build:sim.buildPocket,close:closePanel,sound,
    settings:pocketLight(location.hash)||{hour:log.sky,season:log.season},
    save:(button,design,notify)=>saveCard(button,()=>sim.printPocket(design),notify),
    land:({hour,season})=>{
      closePanel()
      if(log.season!==season)setSeason(season)
      if(log.sky!==hour)changeLight(hour)
      land('pocket')
    },
    changed(){
      if(location.hash.startsWith('#isle='))history.replaceState(null,'',location.pathname+location.search+'#isle')
    },
  })
  cleanup=()=>{
    finish()
    if(before?.mode==='shore'){
      if(oldPlan!==pockets.design.plan)sim.shore.restore(before)
      els['shore-name'].textContent=pockets.design.name
    }
  }
}
click('pocket-open',openPocket)
function snowVisit(person){
  if(person.island==='pocket'&&!sim.world.mayor.home){inviteMayor(sheet,openPocket);return}
  if(person.island==='teahouse'&&!log.discoveries.includes('obs-teahouse'))log.discoveries.push('obs-teahouse')
  setSeason('winter')
  land(person.island,'snowfolk')
}
function openWinterGuide(person,justMet=false){
  const together=person&&mode==='shore'&&sim.shore.state.snowFriend?.id===person.id
  const portrait=together?()=>{closePanel();enterPhoto()}:null
  winterGuide({sheet,log,travel:sim?snowVisit:null,portrait},person,justMet||together)
}
function goSkating(){
  if(!sim)return
  if(log.season!=='winter')toggleSnow()
  land('haven','skate')
}
function pilotLog() {
  showPilotLog({sheet,log,openGarden,seedCount:library.packets().length,locations:sim?.world.places||PLACES,canFly:!!sim,
    openReading:()=>readingRoom(),openEvening:afterDark,openKite,goSkating,openMeadow,openWinterGuide,chooseSeason,openPocket,openChimes:()=>openChimes(),openIslanders:()=>islanders(),met:peopleMet(log),openBook:journal,openPost:()=>postOffice.open(),openTrails:()=>workshop.trails(),
    openFestival:festival,openAlbum:()=>album.open(),openFerry:()=>timetable(currentIsland()),openStars:watchStars,read:readDiscovery})
  mountOfflineControl($('.sheet'))
}
function openGarden() {
  clearTimeout(noteTimer)
  openPanel('garden','','garden-dialog')
  cleanup=gardenPanel(els['panel-inner'], {
    library, visitor:visitingGarden, scene:sim?.garden, close:closePanel, saveCard,
    wear:beds=>sim?.setCrown(beds),
    chime:note=>sound.chime(note), walk:sim?()=>land('orchard','orchard-garden'):null,
    goHome(){
      visitingGarden=null
      history.replaceState(null,'',location.pathname+location.search)
      openGarden()
    },
  })
}
click('garden-open',openGarden)
function timetable(id=currentIsland()){
  id=chartIsland(id)
  if(!sim)return
  showTimetable({sheet,log,selected:id,board:boardFerry,async download(button){
    button.disabled=true
    try{await saveTicket(log);showNotice('Passage ticket saved.')}
    catch{showNotice('Your browser could not save this ticket.')}
    finally{button.disabled=false}
  }})
}
function boardFerry(id){
  closePanel();clearTimeout(noteTimer);pendingVisit=null;ferryKey=''
  leaveViewingModes()
  sim.boardFerry(id);setMode('ferry');ferryHud();checkpoint()
  els['ferry-view'].lastElementChild.textContent='Deck view'
  els.viewport.focus({preventScroll:true})
  if(log.sound)sound.enable(true)
}
function ferryHud(){
  const s=sim.ferry.state,key=s.from+String(s.docked)
  if(key!==ferryKey){
    ferryKey=key;locationBar(s.docked?s.from:s.to)
    els['ferry-status'].textContent=s.docked?'At the landing':'Next landing'
    els['ferry-port'].textContent=byId[s.docked?s.from:s.to].name
    els['ferry-caption'].textContent=ferryCaption(s)
    els['navigation-status'].textContent=(s.docked?'Arrived at ':'Underway to ')+byId[s.docked?s.from:s.to].name+'.'
    els['ferry-next'].textContent=s.docked?'Depart now':'Skip to landing'
    els['ferry-ashore'].hidden=!s.docked
    if(s.docked&&!log.ferryStops.includes(s.from)){
      log.ferryStops.push(s.from);log.hasFlown=true;saveLog(log)
      sound.chime(byId[s.from].pitch*.75,log.ferryStops.length===5)
    }
  }
  els['ferry-eta'].textContent=(s.docked?'Departs':'Arrives')+' in '+Math.ceil(s.remaining)+' s'
  els['ferry-progress'].style.width=(s.docked?100:s.progress*100)+'%'
}
click('ferry-ashore',()=>sim.disembark())
click('ferry-next',()=>{if(sim.ferry.state.docked)sim.ferry.depart();else sim.ferry.nextPort();ferryHud()})
click('ferry-menu',()=>timetable(sim.ferry.state.from))
click('ferry-view',()=>{els['ferry-view'].lastElementChild.textContent=sim.ferry.switchView()?'Outside view':'Deck view'})
click('ferry-photo',()=>saveCard(els['ferry-photo']))
function atlas(selection) {
  const chosen=typeof selection==='string'&&byId[selection]?selection:null
  if(modal==='atlas'&&!chosen){closePanel();return}
  openPanel('atlas','','atlas-dialog')
  cleanup=showAtlas(els['panel-inner'],{selected:chosen||chartIsland(currentIsland()),lit:log.lit,onGarden:openGarden,
    ferry:sim?.ferry.state,position:mode==='ferry'?null:mode==='cover'||mode==='stars'||mode==='photo'?null:mode==='shore'?sim.shore.state.pos:sim.flight.state.pos,yaw:mode==='ferry'?sim.ferry.group.rotation.y:mode==='shore'?sim.shore.state.yaw:sim?.flight.state.yaw||0,canFly:!!sim,onFly:setCourse,onLand:land,onNotebook:journal,onObserve:watchStars,onLight:paperLight,onFerry:timetable,onLog:pilotLog,onClose:closePanel})
  $('.close-sheet').focus({preventScroll:true})
}
click('atlas-open',atlas)
click('log-open',pilotLog)
click('cover-evening',afterDark)
click('cover-snow',chooseSeason)
click('photo-snow',toggleSnow)
click('cover-sky',()=>changeLight((log.sky+1)%3))
function flightManual() {
  const rows=coarse?[
    ['Turn and change altitude',['Drag stick']],['Fly faster',['Hold wind button']],['Automatic navigation',['Follow course']],['Plot a destination',['Field atlas']],['Light a nearby beacon',['Light beacon']],
  ]:[
    ['Turn left / right',['A','D']],['Climb / descend',['W','S']],['Boost',['Shift']],['Hover / cruise',['Space']],['Follow course / take control',['G']],['Light beacon / read note',['E']],['Field atlas / pilot log',['M','I']],['Postcard camera',['P']],['Sit / stand on foot',['X']],['Land / take off',['L']],['Build an island',['U']],['Seasons / snowfall',['Y','N']],['Pause',['Esc']],
  ]
  sheet('manual','Flight manual','<p>Pilot the Sunlark with Astra. Approach each island’s beacon and light it to collect a page of the field atlas.</p><ul class="manual-list">'+rows.map(([label,keys])=>'<li><span>'+label+'</span><span>'+keys.map(k=>'<kbd>'+k+'</kbd>').join('')+'</span></li>').join('')+'</ul><p class="smallprint">'+(coarse?'You can also drag directly across the sky to steer.':'Arrow keys also steer the plane. Drag across the sky for mouse steering.')+' Choose “Fly here” in the atlas for a guided approach, or “Visit on foot” to land. Ashore, use WASD or click a path to walk. Drag to look around, press V for an eye-level view, and press J for the island notebook.</p><div class="sheet-actions"><button class="primary" id="manual-done">'+(mode==='cover'&&sim?resumeLabel():'Got it')+icon('arrow',15)+'</button></div>')
  $('#manual-done').onclick=mode==='cover'&&sim?beginDefault:closePanel
  if(sim){
    const options=document.createElement('button');options.className='secondary';options.textContent='Flight settings'
    options.onclick=()=>workshop.settings();$('.sheet-actions').append(options)
  }
}
function manual() {
  const paper=document.body.dataset.edition==='atlas'
  if(paper){
    sheet('manual','Atlas guide','<p>Choose an island on the chart and light its beacon to collect a field note. When all five are alight, the harbor sends you a lantern festival postcard.</p><p>Open an island notebook to read its stories. At Sunwake Harbor you can sit with Fable. At Starfall Observatory you can draw a constellation and share it with a friend.</p><div class="sheet-actions"><button class="primary" id="guide-atlas">Open field atlas</button><button class="secondary" id="guide-log">Pilot log</button></div>')
    $('#guide-atlas').onclick=()=>atlas(preview);$('#guide-log').onclick=pilotLog
  }else flightManual()
  const edition=document.createElement('a'),url=new URL(location.href)
  if(paper){url.searchParams.delete('view');edition.textContent='Open 3D flight deck'}
  else {url.searchParams.set('view','atlas');edition.textContent='Open illustrated edition'}
  edition.className='edition-link';edition.href=url.href;$('.sheet').append(edition)
}
click('help-open',manual);click('cover-ferry',()=>sim?timetable(preview):pilotLog())
function crew() {
  sheet('crew','Astra &amp; Fable','<p>GPT-6.3 Astra and Claude Fable 5.2 built this archipelago together. One carries light between islands, and the other keeps their stories.</p><div class="crew-list"><article><img class="crew-portrait" src="'+import.meta.env.BASE_URL+'plates/astra.webp" alt="Astra in an ivory flight helmet and teal jacket"><span class="credits-role">Sunlark pilot</span><h3>Astra</h3><p>A little celestial navigator in an ivory helmet, with a bright scarf and two patient lights behind the visor. Astra built the Sunlark to make distance feel small.</p></article><article><img class="crew-portrait" src="'+import.meta.env.BASE_URL+'plates/fable.webp" alt="Fable holding an open book beneath a crown of sparks"><span class="credits-role">Harbor storyteller</span><h3>Fable</h3><p>A lantern-headed keeper of tales with a golden aviator scarf. Find Fable in Sunwake Harbor, where every new arrival has a place at the table.</p></article></div><div class="sheet-actions"><button class="secondary" id="crew-atlas">'+icon('map',15)+' Open field atlas</button></div>','crew-dialog')
  $('#crew-atlas').onclick=atlas
  if(sim){
    const meet=document.createElement('button');meet.className='primary';meet.innerHTML=icon('pin',15)+' Meet Fable'
    meet.onclick=()=>land('haven','haven-circle');$('.sheet-actions').prepend(meet)
    const bench=document.createElement('button');bench.className='secondary';bench.textContent='Sunlark workshop'
    bench.onclick=()=>workshop.open();$('.sheet-actions').append(bench)
  }
}
click('crew-open',crew)
function pause() {
  if(mode!=='flight'&&mode!=='shore')return
  sheet('pause',mode==='shore'?'Walk paused':'Flight paused','<p>'+ports[mode==='shore'?sim.shore.state.id:sim.flight.state.nearest].name+' · '+log.lit.length+' of 5 beacons lit</p><div class="sheet-actions"><button class="primary" id="resume">'+icon('play',15)+' Resume</button><button class="secondary" id="pause-manual">'+icon('book',16)+' Manual</button><button class="secondary" id="to-cover">'+icon('home',16)+' Title screen</button></div>')
  $('#resume').onclick=closePanel;$('#pause-manual').onclick=manual;$('#to-cover').onclick=returnCover
  const bench=document.createElement('button');bench.className='secondary';bench.textContent='Workshop';bench.onclick=()=>workshop.open()
  const settings=document.createElement('button');settings.className='secondary';settings.textContent='Settings';settings.onclick=()=>workshop.settings()
  const weather=document.createElement('button')
  weather.className='secondary'
  weather.innerHTML=icon(seasonById(log.season).icon,16)+' Seasons'
  weather.onclick=chooseSeason
  $('.sheet-actions').append(weather,bench,settings)
}
click('pause-open',pause)
function paperLight(id){
  if(!log.lit.includes(id)){log.lit.push(id);saveLog(log);progress();sound.chime(byId[id].pitch,log.lit.length===5)}
  setPreview(id);openNote(id,log.lit.length===5)
}
function openNote(id,finale=false) {
  const p=byId[id]
  const next=places.find(v=>!log.lit.includes(v.id))
  const title=finale?'All five beacons alight':p.gift
  const content=finale?'Light now travels between all five islands. The airways are open. Every light you see belongs to everyone who makes a home beneath it.':p.note
  sheet('note',title,'<p class="sheet-overline">'+p.name+' · Field note '+placeNumber(id)+'</p><p>'+content+'</p><div class="sheet-actions"><button class="primary" id="note-next">'+(next?(sim?'Fly to ':'Visit ')+next.name:'Open field atlas')+icon('arrow',15)+'</button><button class="secondary" id="note-close">Keep exploring</button></div>')
  if(finale){
    const watch=document.createElement('button');watch.className='primary';watch.id='festival-open';watch.innerHTML=icon('spark',15)+(sim?' Watch the lantern festival':' Open festival postcard')
    watch.onclick=festival;$('.sheet-actions').prepend(watch);$('#note-next').className='secondary'
  }
  $('#note-next').onclick=next?()=>sim?setCourse(next.id):atlas(next.id):atlas;$('#note-close').onclick=closePanel
}
function interact() {
  if(mode!=='flight'||modal||sim.trails.active)return
  const id=sim.flight.state.near
  if(!id){if(flyby)readDiscovery(flyby);return}
  if(log.lit.includes(id)){clearTimeout(noteTimer);openNote(id);return}
  log.lit.push(id);saveLog(log);progress()
  sim.flight.beacons[id].setLit(true);sim.flight.state.guided=false;sim.flight.state.hover=true
  sound.chime(byId[id].pitch,log.lit.length===5)
  showNotice(byId[id].name+' beacon alight.',1600)
  clearTimeout(noteTimer)
  noteTimer=setTimeout(()=>{if(mode==='flight'&&!modal)openNote(id,log.lit.length===5)},1500)
}
click('beacon-action',interact)
function guide(){if(sim?.trails.active){sim.trails.stop();resetHud();showNotice('Back in free flight.');return}sim?.flight.toggleGuide();els['flight-hint'].hidden=true}
click('guide-toggle',guide)
function festival(){
  if(log.lit.length!==5)return
  if(!sim){
    const image=import.meta.env.BASE_URL+'plates/festival.webp'
    sheet('festival-paper','The lantern festival','<img class="festival-print" width="1440" height="919" src="'+image+'" alt="The five floating islands at night, linked by golden lights below a green aurora."><p>From the Sunwake lookout, the keeper can count every lamp you lit.</p><div class="sheet-actions"><button class="primary" id="paper-print">'+icon('download',15)+' Save postcard</button><button class="secondary" id="paper-album">Postcard album</button></div>')
    $('#paper-print').onclick=()=>saveCard($('#paper-print'),async()=>{
      const response=await fetch(image)
      if(!response.ok)throw new Error('Festival postcard unavailable')
      const blob=await response.blob()
      return {blob,thumbnail:blob,title:'The Lantern Festival',island:'haven',light:'Lantern festival',filename:'Common Sky — The Lantern Festival.webp'}
    })
    $('#paper-album').onclick=()=>album.open()
    return
  }
  closePanel();clearTimeout(noteTimer)
  if(mode==='landing')sim.finishLanding()
  els['pair-photo'].hidden=true;sim.openFestival();setMode('photo');els['sky-cycle'].hidden=true
  els['deck-place'].textContent='Lantern festival';els['deck-description'].textContent='Five-island lookout'
}
function enterPhoto() {
  if(!sim || !['flight','shore'].includes(mode))return
  els.notice.hidden=true
  els['sky-cycle'].hidden=false
  const button=els['pair-photo'],friend=mode==='shore'&&sim.shore.state.snowFriend
  const canPose=mode==='shore'&&(friend?friend.made===1:sim.dogNearby())
  setMode('photo')
  const posed=sim.openPhoto()
  button.hidden=!canPose||(friend&&!posed)
  button.innerHTML=icon(friend?'snow':'paw',16)+' With '+(friend?friend.name.replace(/^The /,'the '):'Ballast')
  button.setAttribute('aria-pressed',String(!!posed))
  els['sky-label'].textContent=sim.skyName
}
click('pair-photo',()=>{
  const together=els['pair-photo'].getAttribute('aria-pressed')!=='true'
  const posed=sim.composePortrait(together)
  els['pair-photo'].setAttribute('aria-pressed',String(!!posed))
})
function leavePhoto() {
  if(mode!=='photo')return
  setMode(sim.closePhoto());resetHud();els['sky-cycle'].hidden=false
  if(mode==='ferry'){ferryKey='';ferryHud()}
  else if(mode==='cover')setPreview(preview)
  else locationBar(mode==='shore'?sim.shore.state.id:mode==='stars'?'observatory':sim.flight.state.nearest)
}
click('photo-open',enterPhoto);click('photo-close',leavePhoto)
click('sky-cycle',()=>{els['sky-label'].textContent=sim.cycleSky();log.sky=sim.skyIndex;saveLog(log)})
async function saveCard(button,take=()=>sim.takePostcard(),notify=showNotice){
  button.disabled=true
  try{
    const photo=await take()
    downloadImage(photo.blob,photo.filename)
    try{await keepPhoto(photo);notify('Postcard saved to your album and downloads.')}
    catch{notify('Postcard downloaded. Album storage is unavailable.')}
  }catch{notify('Your browser could not save this postcard.')}
  finally{button.disabled=false}
}
album=createAlbum({sheet,cleanup:fn=>{cleanup=fn},notify:showNotice,canPhotograph:()=>!!sim,
  openCamera:()=>{
    closePanel()
    if(mode==='cover')begin(preview)
    if(mode==='landing')sim.finishLanding()
    if(mode==='stars'||mode==='ferry'){saveCard(els[mode==='stars'?'stars-postcard':'ferry-photo']);return}
    if(mode!=='photo')enterPhoto()
  },
})
click('photo-album',()=>album.open())

click('save-photo',()=>saveCard(els['save-photo']))
click('stars-postcard',()=>saveCard(els['stars-postcard']))
const flightKeys=new Set(['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'])
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return
  if(els.panel.open){
    if(!e.repeat && ((e.code==='KeyM'&&modal==='atlas')||(e.code==='KeyH'&&modal==='manual'))){e.preventDefault();closePanel()}
    return
  }
  if((mode==='flight'||mode==='shore')&&flightKeys.has(e.code)) {e.preventDefault();(mode==='shore'?sim.shore:sim.flight).held.add(e.code);return}
  if(e.repeat)return
  if(e.code==='KeyY'&&sim){e.preventDefault();chooseSeason();return}
  if(e.code==='KeyU'&&sim){e.preventDefault();openPocket();return}
  if(e.code==='KeyN'&&sim){e.preventDefault();toggleSnow();return}
  if(e.code==='KeyI'){e.preventDefault();pilotLog();return}
  if(e.code==='KeyM'){e.preventDefault();atlas();return}
  if(e.code==='KeyH'){e.preventDefault();manual();return}
  if(e.code==='KeyB'){e.preventDefault();postOffice.open();return}
  if(mode==='stars'){
    if(e.code==='Escape'){e.preventDefault();leaveStars()}
    if(e.code==='Home'){e.preventDefault();sim.centerChart()}
    const pan={ArrowLeft:[18,0],ArrowRight:[-18,0],ArrowUp:[0,18],ArrowDown:[0,-18]}[e.code]
    if(pan){e.preventDefault();sim.panSky(...pan)}
    if(e.code==='Equal'||e.code==='Minus'){e.preventDefault();sim.telescopeZoom(e.code==='Equal'?.88:1.12)}
  } else if(mode==='ferry'){
    if(e.code==='Escape'){e.preventDefault();timetable(sim.ferry.state.from)}
    if(e.code==='KeyV'){e.preventDefault();els['ferry-view'].click()}
    if(e.code==='KeyP'){e.preventDefault();els['ferry-photo'].click()}
    if(e.code==='KeyL'&&sim.ferry.state.docked){e.preventDefault();sim.disembark()}
    if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();sim.ferry.orbit(e.code==='ArrowLeft'?28:-28,0)}
  } else if(mode==='shore'){
    if(e.code==='Escape'){e.preventDefault();pause()}
    if(e.code==='KeyL'){e.preventDefault();depart()}
    if(sim.shore.state.id==='pocket'&&/^Digit[1-7]$/.test(e.code)){
      const bell=sim.shore.bells().find(b=>b.key===Number(e.key))
      if(bell){e.preventDefault();ringBell(bell)}
    }
    if(e.code==='KeyV'){e.preventDefault();els['shore-eye'].click()}
    if(sim.shore.state.firstPerson&&(e.code==='PageUp'||e.code==='PageDown')){e.preventDefault();sim.shore.orbit(0,e.code==='PageUp'?-20:20)}
    if(e.code==='KeyF'&&!els['shore-ferry'].hidden){e.preventDefault();els['shore-ferry'].click()}
    if(e.code==='KeyX'&&!els['shore-sit'].hidden){e.preventDefault();els['shore-sit'].click()}
    if(e.code==='KeyJ'){e.preventDefault();journal(sim.shore.state.id)}
    if(e.code==='KeyP'){e.preventDefault();enterPhoto()}
    if(e.code==='KeyE'){
      e.preventDefault()
      if(postOffice.recipientWithinReach())postOffice.deliver()
      else if(shoreNearby)readDiscovery(shoreNearby)
      else if(postOffice.atBox(sim.shore.state.id))localPost()
    }
  } else if(mode==='cover'){
    if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();changePreview(e.code==='ArrowRight'?1:-1)}
    if(e.code==='Enter' && !e.target.closest('button,a,input') && sim){e.preventDefault();beginDefault()}
  } else if(mode==='photo'){
    if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();leavePhoto()}
  } else if(mode==='flight'){
    if(e.code==='Escape'){e.preventDefault();pause()}
    if(e.code==='KeyP'){e.preventDefault();enterPhoto()}
    if(e.code==='KeyL'&&!sim.trails.active){e.preventDefault();els['land-open'].click()}
    if(e.code==='KeyV'){e.preventDefault();log.cockpit=!log.cockpit;saveLog(log);sim.setCockpit(log.cockpit);showNotice(log.cockpit?'Cockpit view':'Chase view',1200)}
    if(e.code==='KeyG'){e.preventDefault();guide()}
    if(e.code==='KeyE'){e.preventDefault();interact()}
    if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();sim.flight.toggleHover()}
  }
})
document.addEventListener('keyup',e=>{sim?.flight.held.delete(e.code);sim?.shore.held.delete(e.code)})
window.addEventListener('blur',()=>{sim?.flight.clear();sim?.shore.clear()})
window.addEventListener('pagehide',checkpoint)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)checkpoint()
  sound.suspend(document.hidden)
  if(document.hidden && ['flight','shore'].includes(mode)&&!modal)pause()
})
const stick=els.stick,knob=els['stick-knob']
function moveStick(e) {
  if(!sim||!stick.hasPointerCapture(e.pointerId))return
  const r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width*.5,dy=e.clientY-r.top-r.height*.5
  const d=Math.max(1,Math.hypot(dx,dy)/(r.width*.34))
  const active=mode==='shore'?sim.shore:sim.flight
  active.stick.x=dx/d/(r.width*.34);active.stick.y=-dy/d/(r.height*.34)
  knob.style.transform='translate(calc(-50% + '+dx/d+'px),calc(-50% + '+dy/d+'px))'
}
stick.addEventListener('pointerdown',e=>{stick.setPointerCapture(e.pointerId);moveStick(e)})
stick.addEventListener('pointermove',moveStick)
stick.addEventListener('lostpointercapture',()=>{if(sim){sim.flight.stick.x=0;sim.flight.stick.y=0;sim.shore.stick.x=0;sim.shore.stick.y=0}knob.style.transform=''})
els['touch-boost'].addEventListener('pointerdown',e=>{e.currentTarget.setPointerCapture(e.pointerId);sim?.flight.held.add('boost')})
els['touch-boost'].addEventListener('lostpointercapture',()=>sim?.flight.held.delete('boost'))
function land(id,visit=null) {
  if(!sim)return
  closePanel();clearTimeout(noteTimer)
  leaveViewingModes()
  if(mode==='ferry'){pendingVisit=visit;sim.disembark(id);return}
  if(mode==='shore'&&sim.shore.state.id===id){if(visit)walkToVisit(id,visit);return}
  if(mode==='cover')begin(chartIsland(id))
  pendingVisit=visit
  sim.land(id);setMode('landing');locationBar(id)
  els['landing-label'].textContent='Landing at '+ports[id].name
}
function arrived(id,resumed=false) {
  dogIsland=null
  els['shore-approach'].hidden=true
  shoreNearby=null
  setMode('shore');locationBar(id)
  els['shore-name'].textContent=id==='pocket'?pockets.design.name:ports[id].name
  els['shore-grid'].textContent=gridRef(ports[id].x,ports[id].z)
  shoreCount()
  els.viewport.focus({preventScroll:true})
  if(pendingVisit){walkToVisit(id,pendingVisit);pendingVisit=null}
  else if(id==='pocket'&&sim.shore.bells().length>1)hint('Open the notebook to walk the bells.',5500)
  else if(!resumed)hint(coarse?'Tap a path to walk. Drag the sky to look around.':'Click a path or use WASD to walk. Drag to look around.',5000)
}
function walkToVisit(island,id) {
  if(id==='snowfolk'){
    sim.shore.meetSnow()
    hint('Walking to '+sim.shore.snowman().name.replace(/^The /,'the '),2700)
  }else if(id==='drizzle'||id?.marks){
    sim.shore.outing('drizzle',id.marks)
    hint('Watch for a little cloud on the west lawn.',12000)
  }else if(id==='fireflies'){
    sim.shore.outing(id)
    hint('Walking to the west lawn. Stand still and watch the fireflies.',10800)
  }else if(id==='ducks'||id==='leaves'){
    sim.shore.outing(id)
    hint(id==='ducks'?'Stand still at the edge and the ducks will come to you.':'Run through a leaf pile to send the leaves flying.',4500)
  } else if(id==='skate'){
    sim.shore.skate()
    hint('Walking to Fallwater Pond for a figure eight.',3600)
  } else if(id==='dance'){
    sim.shore.joinDance()
    hint('Walk in any direction to leave the dance.',3800)
  } else if(typeof id==='object') {
    sim.shore.visitPerson(id)
    hint('Walking to '+id.who.split(',')[0],2600)
  } else if(id.startsWith('seat:')) {
    const seat=sim.world.seats.find(s=>s.id===id.slice(5))
    sim.shore.sit(seat.id)
    hint('Walking to a seat · '+seat.name,2600)
  } else if(id==='postbox') {
    const box=sim.post.boxes[island]
    sim.shore.walkTo(box.x,box.z)
  } else {
    sim.shore.visit(id)
    if(sim.skyIndex===2 && eveningStops.some(stop=>stop.site===id)) {
      hint('Walking to '+sim.shore.state.locations.find(p=>p.id===id).name,2400)
    }
  }
}
function shoreCount() {
  if(sim.shore.state.id==='pocket'){
    els['shore-count'].textContent='Pocket Island'
    return
  }
  if(sim.shore.state.id==='teahouse'){
    els['shore-count'].textContent='Above the clouds'
    return
  }
  const places=sim.shore.state.locations
  els['shore-count'].textContent=places.filter(p=>log.discoveries.includes(p.id)).length+' / '+places.length+' discoveries'
}
function depart() {
  closePanel();pendingVisit=null;sim.takeOff();setMode('flight');resetHud()
  els.viewport.focus({preventScroll:true})
  hint('Back aboard the Sunlark.',2100)
}
function journal(id) {
  const locals = document.createElement('button')
  locals.className = 'secondary'
  locals.id = 'journal-people'
  locals.innerHTML = icon('speech',15) + (sim ? ' Islanders &amp; errands' : ' Island greetings')
  locals.onclick = () => islanders(id)
  if(id==='pocket'){
    sheet('journal','Pocket Island','<p class="sheet-overline" id="village-name"></p><p class="discovery-quote" id="village-note"></p><div class="sheet-actions"><button class="primary" id="edit-village">'+icon('home',16)+' Build &amp; share</button></div>')
    $('#village-name').textContent=pockets.design.name
    $('#village-note').textContent=pockets.design.note||'Leave a welcome note for the next visitor.'
    $('#edit-village').onclick=openPocket
    const bells=sim.shore.bells()
    if(bells.length){
      const keys=[...new Set(bells.map(b=>b.key))]
      const help=document.createElement('p')
      help.textContent='Bells sound higher from west to east. '+(coarse?'Stand beside one to ring it.':'Play with '+(keys.length===7?'keys 1–7':'key'+(keys.length>1?'s ':' ')+keys.join(', '))+'.')
      const walk=document.createElement('button')
      walk.id='walk-bells';walk.className='secondary'
      walk.textContent=log.sound?'Walk the bells':'Turn sound on & walk the bells'
      walk.onclick=()=>{
        if(!log.sound){log.sound=sound.enable(true);saveLog(log);soundUI()}
        closePanel()
        sim.shore.bellWalk()
        hint('Walk in any direction to leave the bell walk.',3500)
      }
      $('.sheet-actions').before(help)
      $('.sheet-actions').append(walk)
    }
    offerSeats(id)
    return
  }
  if (id === 'teahouse') {
    sheet('journal','Cloudtop Teahouse','<p>Through the moon gate, someone keeps the kettle warm. Try the brass chimes beside the pavilion.</p>' +
      '<div class="sheet-actions"><button id="chime-walk" class="primary">Walk to the chimes ' + icon('arrow',14) + '</button></div>')
    $('.sheet-actions').append(locals)
    offerSeats(id)
    $('#chime-walk').onclick=()=>land('teahouse','cloud-chimes')
    return
  }
  if(!sim){
    const entries=PLACES.filter(p=>p.island===id&&(!p.secret||log.discoveries.includes(p.id)))
    const rows=entries.map(p=>'<details name="atlas-stories" data-entry="'+p.id+'"><summary>'+p.name+'</summary><p>'+p.text+'</p></details>').join('')
    sheet('journal','Island notebook','<p>'+byId[id].name+'</p><div id="talk-pages">'+rows+'</div><div class="sheet-actions"><button class="secondary" id="paper-back">'+icon('map',14)+' Field atlas</button></div>')
    document.querySelectorAll('[data-entry]').forEach(el=>el.addEventListener('toggle',()=>{
      if(el.open&&!log.discoveries.includes(el.dataset.entry)){log.discoveries.push(el.dataset.entry);saveLog(log)}
    }))
    $('#paper-back').onclick=()=>atlas(id)
    $('.sheet-actions').append(locals)
    const special={haven:['Sit with Fable',conversation],orchard:['Tend the garden',openGarden],archive:['Postcard album',()=>album.open()],observatory:['Draw a star chart',editChart]}[id]
    if(special){
      const link=document.createElement('button');link.className='secondary';link.textContent=special[0];link.onclick=special[1];$('.sheet-actions').append(link)
    }
    return
  }
  sheet('journal','Island notebook',notebookRows(id,sim.world.places,log.discoveries))
  $('.journal-list').before(locals)
  if(id==='haven')offerSkating($('.journal-list'))
  offerSeats(id)
  document.querySelectorAll('[data-read]').forEach(button=>button.onclick=()=>readDiscovery(sim.world.places.find(p=>p.id===button.dataset.read)))
  document.querySelectorAll('[data-visit]').forEach(button=>button.onclick=()=>land(id,button.dataset.visit))
}
function offerSeats(id) {
  const seats=sim.world.seats.filter(s=>s.island===id)
  if(!seats.length)return
  const list=document.createElement('div')
  list.className='journal-seats'
  list.innerHTML='<h3>Places to sit</h3>'
  for(const seat of seats) {
    const button=document.createElement('button')
    button.className='secondary'
    button.dataset.seat=seat.id
    button.innerHTML=icon('seat',15)+' '+seat.name
    button.onclick=()=>land(id,'seat:'+seat.id)
    list.append(button)
  }
  $('.sheet').append(list)
}
function offerSkating(before){
  const button=document.createElement('button')
  button.className='secondary'
  button.id='go-skating'
  button.innerHTML=icon('snow',16)+(log.season==='winter'?' Skate a figure eight':' Let it snow & skate')
  button.onclick=goSkating
  if(before)before.before(button)
  else $('.sheet-actions').prepend(button)
}
function ringBell(bell){
  sim.pocket.ring(bell.plot,sim.elapsed)
  if(log.sound)sound.chime(bell.pitch)
  showNotice(log.sound?'Bell '+bell.key+' · '+bell.note:'Turn sound on to hear the bell.',1250)
}
function readDiscovery(p) {
  if(p.id==='meet-cloud'||p.id==='heart-walk'){
    sim.shore.rainStep(p.id)
    if(p.id==='heart-walk')hint('Walk in any direction to leave the trail.',3500)
    return
  }
  if(p.id==='rainbow-card'||p.id==='flower-card'){
    const title=p.id==='rainbow-card'?'Drizzle’s rainbow':sim.shore.state.rainWalk?.custom?'My flower trail':'A heart on the west lawn'
    saveCard(els['shore-interact'],()=>sim.takePostcard(title))
    return
  }
  if(p.id==='firefly-sketch'){
    if(sim.world.fireflies.drawing)saveCard(els['shore-interact'])
    return
  }
  if(p.id==='winter-friend'){
    const {friend}=p
    if(friend.made<1){
      sim.shore.helpSnow(friend)
      sound.rustle(false,1,0)
      return
    }
    sim.shore.state.snowFriend=friend
    const first=!log.snowfolk.includes(friend.id)
    if(first){
      log.snowfolk.push(friend.id);saveLog(log)
      sound.chime(261.63*2**(log.snowfolk.length/12),log.snowfolk.length===7)
    }
    openWinterGuide(bySnowId(friend.id),first)
    return
  }
  if(p.id==='pocket'){openPocket();return}
  if(p.id==='pocket-bell'){ringBell(p);return}
  if(p.id==='stop-skating'){sim.shore.stand();return}
  if(p.id==='kettle-story'){
    const book=books.find(b=>b.id==='kettle')
    const line=sim.world.folk.speaking?.line
    readingRoom(book,false,Math.max(0,book.pages.findIndex(p=>p.text===line)))
    return
  }
  if(p.id==='archive-bedtime' && sim?.world.bedtime.active && mode==='shore' && sim.shore.state.near?.id===p.id){
    if(!log.discoveries.includes(p.id)){log.discoveries.push(p.id);saveLog(log);shoreCount()}
    readingRoom(null,true)
    return
  }
  if(p.id==='cloud-chimes'){openChimes();return}
  if(!log.discoveries.includes(p.id)) {
    log.discoveries.push(p.id);saveLog(log);sound.chime(byId[p.island].pitch*.75)
    if(mode==='shore')shoreCount()
  }
  const storyteller=p.id==='haven-circle'
  sheet('discovery',storyteller?'Fable, the storyteller':p.name,'<p class="sheet-overline">'+byId[p.island].name+' · Island notebook</p><p class="discovery-quote">'+p.text+'</p>'+(storyteller?'<p>“'+sim.world.avatar.say()+'”</p>':'')+'<div class="sheet-actions"><button class="primary" id="discovery-close">Keep exploring '+icon('arrow',15)+'</button><button class="secondary" id="discovery-book">'+icon('book',15)+' Notebook</button></div>')
  $('#discovery-close').onclick=closePanel;$('#discovery-book').onclick=()=>journal(p.island)
  if(sim && p.id==='haven-pond')offerSkating()
  if (p.id === 'obs-teahouse') {
    const chimeButton = document.createElement('button')
    chimeButton.className='secondary'
    chimeButton.innerHTML=icon('music',15)+' Play the chimes'
    chimeButton.onclick=()=>openChimes()
    $('.sheet-actions').prepend(chimeButton)
  }
  if (sim && p.id === 'obs-teahouse') {
    const visit = document.createElement('button')
    visit.className='secondary'
    visit.id='visit-teahouse'
    visit.textContent='Land at the Teahouse'
    visit.onclick=()=>land('teahouse')
    $('.sheet-actions').prepend(visit)
  }
  if(sim && eveningStops.some(stop=>stop.site===p.id)){
    const danceButton=document.createElement('button')
    danceButton.className='secondary'
    danceButton.innerHTML=icon('music',15)+' After dark'
    danceButton.onclick=afterDark
    $('.sheet-actions').prepend(danceButton)
  }
  if(sim && p.id==='mill-kites'){
    const fly=document.createElement('button')
    fly.className='secondary'
    fly.id='fly-kite'
    fly.innerHTML=icon('kite',16)+' Fly a lantern kite'
    fly.onclick=openKite
    $('.sheet-actions').prepend(fly)
  }
  if(p.id==='orchard-garden'||p.id==='orchard-seeds'){
    const tend=document.createElement('button');tend.className='secondary';tend.textContent='Tend the garden'
    tend.onclick=openGarden;$('.sheet-actions').prepend(tend)
  }
  if(p.id==='archive-reading'||p.id==='archive-bedtime'){
    const read=document.createElement('button');read.className='secondary';read.textContent='Read the storybooks'
    read.onclick=()=>readingRoom();$('.sheet-actions').prepend(read)
  }
  if(p.id==='archive-reading'){
    const open=document.createElement('button');open.className='secondary';open.textContent='Open the postcard album'
    open.onclick=()=>album.open();$('.sheet-actions').prepend(open)
  }
  if(sim&&(/dock|jetty|berth/.test(p.id))){
    const ferry=document.createElement('button');ferry.className='secondary';ferry.textContent='Island ferry'
    ferry.onclick=()=>timetable(p.island);$('.sheet-actions').append(ferry)
  }
  if(p.id==='obs-starroom'&&sim?.world.starChartFrame&&mode==='shore'&&sim.shore.state.id==='observatory'){
    const card=document.createElement('button');card.className='secondary';card.textContent='View the wall chart'
    card.onclick=()=>{closePanel();log.eyeLevel=true;saveLog(log);sim.faceWallChart();showNotice(currentChart===firstChart?'The Unnamed Stars':currentChart.name)}
    $('.sheet-actions').append(card)
  }
  if(['obs-dome','obs-armillary','obs-telescope','obs-starroom'].includes(p.id)){
    const watch=document.createElement('button');watch.className='secondary';watch.textContent='Look through the telescope'
    watch.onclick=watchStars;$('.sheet-actions').prepend(watch)
  }
  if(p.id==='haven-berth'){
    const open=document.createElement('button');open.className='secondary';open.textContent='Open workshop'
    open.onclick=()=>workshop.open();$('.sheet-actions').prepend(open)
  }
  if(storyteller){
    const talk=document.createElement('button');talk.className='secondary';talk.textContent='Sit with Fable'
    talk.onclick=conversation;$('.sheet-actions').prepend(talk)
  }
}
function conversation() {
  const avatar=sim?.world.avatar||{say:()=>FABLE_LINES[log.lit.length],talk:FABLE_TALK,fables:FABLES,
    fableFor:id=>log.lit.includes(id)?FABLES.find(f=>f.id===id):null}
  const tabs='<div class="talk-tabs"><button class="talk-tab active" id="ask-tab">Questions</button><button class="talk-tab" id="fables-tab">Island fables</button></div><div id="talk-pages"></div>'
  sheet('conversation','The Story Circle','<p>“'+avatar.say()+'”</p>'+tabs+'<div class="sheet-actions"><button class="secondary" id="leave-circle">Return to the island</button></div>')
  function pages(fables) {
    $('#ask-tab').classList.toggle('active',!fables);$('#fables-tab').classList.toggle('active',fables)
    const rows=fables?avatar.fables.map(f=>({q:f.title,a:avatar.fableFor(f.id)?.text,where:byId[f.id].name})):avatar.talk
    $('#talk-pages').innerHTML=rows.map(item=>item.a?'<details name="fable-stories"><summary>'+item.q+'</summary><p>'+item.a+'</p></details>':'<p class="locked-story">'+icon('spark',14)+' Light the beacon at '+item.where+'.</p>').join('')
  }
  $('#ask-tab').onclick=()=>pages(false);$('#fables-tab').onclick=()=>pages(true);$('#leave-circle').onclick=closePanel;pages(false)
}
function beginTrail(id) {
  leaveViewingModes()
  closePanel();clearTimeout(noteTimer);setMode('flight');resetHud()
  sim.startTrail(id);els.viewport.focus({preventScroll:true})
  log.hasFlown=true;saveLog(log);if(log.sound)sound.enable(true)
  hint(coarse?'Use the stick to fly through the brass hoops.':'Fly through the brass hoops. A/D to turn, W/S to climb or descend.',4900)
}
function gatePassed(run){
  sound.chime([261.63,293.66,329.63,392,440][(run.index-1)%5])
}
function finishTrail(course,time){
  const previous=log.best[course.id];log.best[course.id]=Math.min(previous||Infinity,time);saveLog(log)
  sim.flight.state.guided=false;sim.flight.state.hover=true
  sound.chime(392,true);resetHud()
  sheet('trail-result','Trail complete','<p class="sheet-overline">'+course.name+'</p><p class="trail-time">'+clockTime(time)+'</p><p>'+course.gates.length+' gates cleared.'+(previous?' Previous best '+clockTime(previous)+'.':' Your first time is in the flight log.')+'</p><div class="sheet-actions"><button class="primary" id="trial-free">Keep flying '+icon('arrow',15)+'</button><button class="secondary" id="trial-again">Fly again</button><button class="secondary" id="trial-select">Other trails</button></div>')
  $('#trial-free').onclick=closePanel;$('#trial-again').onclick=()=>beginTrail(course.id);$('#trial-select').onclick=()=>workshop.trails(course.id)
}
workshop=createWorkshop({sim:()=>sim,log,sheet,close:closePanel,write:()=>{saveLog(log);sound.setVolume(log.volume);updateCaptions()},launch:beginTrail})
function watchStars() {
  if(!sim){editChart();return}
  closePanel();clearTimeout(noteTimer)
  if(mode==='photo')leavePhoto()
  sim.setChart(currentChart);sim.watchStars();setMode('stars')
  els['observed-name'].textContent=currentChart.name
  locationBar('observatory');els.viewport.focus({preventScroll:true})
}
function leaveStars() {
  if(mode!=='stars')return
  const back=sim.unwatch();setMode(back);resetHud()
  if(back==='cover')setPreview(preview)
  else if(back==='ferry'){ferryKey='';ferryHud()}
  else if(back==='shore')locationBar(sim.shore.state.id)
  else locationBar(sim.flight.state.nearest)
  els.viewport.focus({preventScroll:true})
}
function editChart() {
  openPanel('star-editor','','star-dialog')
  cleanup=chartEditor(els['panel-inner'],guestChart||log.chart,chart=>{
    currentChart=chart;log.chart=chart;guestChart=null;saveLog(log)
    if(location.hash.startsWith('#stars='))history.replaceState(null,'',location.pathname+location.search)
    closePanel()
    if(sim){sim.setChart(chart);watchStars();showNotice('Constellation saved to your sky.')}
    else {
      sheet('saved-chart','Constellation saved','<p id="saved-chart-name"></p><div class="sheet-actions"><button class="primary" id="fallback-copy">Copy chart link</button><button class="secondary" id="revise-chart">Edit chart</button></div>')
      $('#saved-chart-name').textContent=chart.name;$('#fallback-copy').onclick=copyChart;$('#revise-chart').onclick=editChart
    }
  },closePanel)
}
async function copyChart() {
  const url=chartLink(currentChart)
  try {await navigator.clipboard.writeText(url);showNotice('Constellation link copied.')}
  catch {
    sheet('share-chart','Your constellation link','<p>Anyone opening this link can see your chart through the Starfall telescope.</p><label class="chart-name">Chart link<input id="portable-chart" readonly></label>')
    const input=$('#portable-chart');input.value=url;input.focus();input.select()
  }
}
click('stars-edit',editChart);click('stars-share',copyChart);click('stars-leave',leaveStars);click('stars-center',()=>sim.centerChart())
function localPost(){
  if(postOffice.recipientWithinReach())postOffice.deliver()
  else postOffice.open(parcels.find(p=>p.from===sim.shore.state.id)?.id)
}
function postalStatus(){
  els['cargo-dot'].hidden=!log.cargo
  els['post-open'].setAttribute('aria-label',log.cargo?'Sky post, carrying '+parcelById[log.cargo].name:'Sky post')
}
postOffice=createPostOffice({log,sim:()=>sim,mode:()=>mode,sheet,close:closePanel,land,course:setCourse,
  write(){saveLog(log);postalStatus()},ring:(pitch,complete)=>sound.chime(pitch,complete)})
postalStatus()
click('post-open',()=>postOffice.open());click('shore-mail',localPost)
click('land-open',()=>{
  if(flyby?.id==='pocket'){land('pocket');return}
  if(flyby?.id==='obs-teahouse'){land('teahouse');return}
  const id=sim.flight.state.nearest,p=parcelById[log.cargo]
  land(id,p?.to===id?p.recipient:null)
})
click('skip-landing',()=>{if(mode==='landing')sim.finishLanding()})
click('shore-ferry',()=>{
  sound.chime(byId[sim.shore.state.id].pitch*.6)
  timetable(sim.shore.state.id)
})
click('shore-sit',()=>{
  const {seat,seated}=sim.shore.state
  if(seated)sim.shore.stand()
  else if(seat)sim.shore.sit(seat.id)
  els.viewport.focus({preventScroll:true})
})
click('shore-eye',()=>{
  log.eyeLevel=!sim.shore.state.firstPerson;saveLog(log);sim.setEyeLevel(log.eyeLevel)
  if(log.eyeLevel)hint(coarse?'Drag the view to look around.':'Drag to look around. Arrow keys turn and walk.',3500)
})
click('take-off',depart);click('shore-pause',pause);click('shore-photo',enterPhoto)
click('journal-open',()=>journal(sim.shore.state.id))
click('shore-sketch',()=>openMeadow())
click('shore-interact',()=>{if(shoreNearby)readDiscovery(shoreNearby)})
window.addEventListener('hashchange',()=>{
  const island=readPocket(location.hash)
  if(island){
    if(modal==='pocket')closePanel()
    pockets.visit(island)
    sim?.buildPocket(island)
    if(sim&&mode==='shore'&&sim.shore.state.id==='pocket')sim.shore.enter('pocket')
    openPocket()
  }else if(location.hash==='#isle')openPocket()
  if(guestBook&&modal==='reading')closePanel()
  guestBook=readBookLink(location.hash)
  if(guestTune&&modal==='chimes')closePanel()
  guestTune=readTune(location.hash)
  const gardenLink=readGardenLink(location.hash)
  if(visitingGarden&&modal==='garden')closePanel()
  visitingGarden=gardenLink
  if(visitingGarden)openGarden()
  if(location.hash==='#snowfolk')openWinterGuide()
  const selected=seasons.find(s=>'#'+s.id===location.hash)
  if(selected&&sim){log.season=selected.id;weatherButtons();changeLight(selected.id==='winter'?2:0)}
  else if(location.hash==='#seasons')chooseSeason()
  else if(location.hash==='#meadow'||location.hash.startsWith('#meadow='))openMeadow(readMeadow(location.hash))
  else if(linkedTrip())seasonTrip(linkedTrip())
  else if(location.hash==='#kite')openKite()
  else if(location.hash==='#evening')afterDark()
  else if(guestBook)readingRoom(guestBook)
  else if(guestTune)openChimes(guestTune)
  const incoming=readSharedChart(location.hash)
  if(!incoming&&!guestChart)return
  guestChart=incoming;currentChart=guestChart||log.chart||firstChart
  if(sim){
    sim.setChart(currentChart)
    if(incoming)watchStars()
    else if(mode==='stars')els['observed-name'].textContent=currentChart.name
  }else if(document.body.dataset.edition==='atlas'&&incoming)editChart()
})
window.addEventListener('storage',event=>{
  if(event.key==='common-sky-chimes-v1')bandRequest=requestedMusic()
  if(library.ownsKey(event.key)){
    sim?.setCrown(library.crown())
    if(modal!=='garden')sim?.garden.sync(homeGarden.snapshot().beds)
  }
  if(event.key!=='common-sky-log-v1')return
  const {livery,cockpit,eyeLevel,quality,sky,carrying,errands,sound:wasOn}=log
  refreshLog(log);progress();postalStatus();soundUI();updateCaptions()
  bandRequest=requestedMusic()
  if(log.sound&&!wasOn&&!document.hidden&&navigator.userActivation?.hasBeenActive)sound.enable(true)
  sound.setVolume(log.volume)
  if(!log.sound)sound.enable(false)
  if(sim){
    sim.post.sync(log)
    if(carrying!==log.carrying || errands.length!==log.errands.length)restoreErrands()
    if(livery!==log.livery)sim.setLivery(log.livery)
    if(cockpit!==log.cockpit)sim.setCockpit(log.cockpit)
    if(eyeLevel!==log.eyeLevel)sim.setEyeLevel(log.eyeLevel)
    if(quality!==log.quality)sim.setQuality(log.quality)
    weatherButtons()
    if(sky!==log.sky){sim.setSky(log.sky);coverClock()}
    if(!guestChart){currentChart=log.chart||firstChart;sim.setChart(currentChart);els['observed-name'].textContent=currentChart.name}
    for(const b of sim.world.beacons)b.setLit(log.lit.includes(b.id))
    if(mode==='shore')shoreCount()
  }
})
function recoverGraphics(stage){
  if(!sim)return
  if(stage==='restoring'){checkpoint();showNotice('Reconnecting the flight deck.',9000);return}
  if(stage==='ready'){document.body.dataset.renderer=sim.backend;showNotice('Flight deck restored · '+sim.backend);return}
  checkpoint()
  if(!['album','star-editor'].includes(modal))closePanel()
  const island=chartIsland(currentIsland())
  sim=undefined;delete document.body.dataset.renderer
  setMode('cover');setPreview(island);els['cover-poster'].hidden=false
  illustrated('The graphics device disconnected. Your journey is saved in the illustrated atlas.')
}
function illustrated(status) {
  els['pocket-open'].hidden=true
  document.body.dataset.edition='atlas'
  els['help-open'].title='Atlas guide (H)';els['help-open'].setAttribute('aria-label','Atlas guide')
  els['cover-ferry'].textContent='Pilot log'
  els['start-label'].textContent='Explore the atlas';els['start-flight'].disabled=false
  els['graphics-status'].textContent=status;els['graphics-status'].hidden=false
  els['start-flight'].onclick=()=>atlas()
  if(location.hash==='#snowfolk'&&!modal)openWinterGuide()
  else if(guestBook&&!modal)readingRoom(guestBook)
  else if(visitingGarden&&!modal)openGarden()
  else if(guestChart&&!modal)editChart()
  else if(guestTune&&!modal)openChimes(guestTune)
}
setMode('cover')
if(paperEdition){
  illustrated('Illustrated edition')
  if(!modal)atlas(preview)
}else try {
  const {openScene}=await import('./astra/scene.js')
  sim=await openScene(els.world,{log,pocket:pockets.design,beds:homeGarden.snapshot().beds,crown:library.crown(),chart:currentChart,lit:log.lit,onFrame:frame,onArrival:arrived,onGate:gatePassed,onFinish:finishTrail,onRecovery:recoverGraphics})
  sim.world.meteors.onFall=({count,big,position})=>{
    if (!log.sound || modal || (mode!=='stars' && !(mode==='shore' && sim.shore.state.id==='observatory')))return
    sound.meteor(count,big,sim.panFor(position))
  }
  function nearbyRustle(position,leaves){
    if(!log.sound||modal||mode!=='shore')return
    const distance=sim.shore.state.pos.distanceTo(position)
    if(distance<22)sound.rustle(leaves,1-distance/22,sim.panFor(position))
  }
  sim.shore.state.onBell=ringBell
  sim.world.greatBook.onTurn=({near})=>{
    if(near&&log.sound&&!modal&&mode==='shore')sound.rustle(true,.64,-.14)
  }
  sim.world.drizzle.onFollow=()=>{
    if(modal||mode!=='shore')return
    if(log.sound)sound.chime(523.25)
    showNotice('Drizzle is following you. Walk to grow flowers.',4300)
  }
  sim.world.drizzle.onRainbow=({flowers})=>{
    if(modal||mode!=='shore')return
    if(log.sound)sound.rainbow()
    if(sim.shore.state.rainWalk)sim.shore.state.rainWalk.rainbow=0
    showNotice('Drizzle left a rainbow. '+flowers+' flowers are in bloom.',3500)
  }
  sim.world.fireflies.onDrawing=name=>{
    sketchAt=sim.elapsed+2.25
    if(modal||mode!=='shore')return
    if(log.sound)sound.chime(391.995)
    els['navigation-status'].textContent='The fireflies are drawing '+name+'.'
  }
  sim.world.pastimes.onLeaves=({position})=>nearbyRustle(position,true)
  sim.world.snowballs.onLand=({position})=>nearbyRustle(position,false)
  sim.world.folk.onSpeak=listen
  sim.world.folk.onErrand=saveErrand
  restoreErrands()
  updateCaptions()
  for(const beacon of sim.world.beacons)beacon.setLit(log.lit.includes(beacon.id))
  els['cover-ferry'].textContent='Ride the ferry';els['cover-poster'].hidden=true;setPreview(preview);els['start-flight'].disabled=false;els['start-label'].textContent=resumeLabel()
  document.body.dataset.renderer=sim.backend
  els['pocket-open'].hidden=false
  if((location.hash==='#isle'||pockets.guest)&&!modal)openPocket()
  else if(guestBook&&!modal)readingRoom(guestBook)
  else if(modal==='garden'||visitingGarden&&!modal)openGarden()
  else if(modal==='chimes'||guestTune&&!modal)openChimes(guestTune)
  else if(modal)sim.setPaused(true)
  else if(guestChart)watchStars()
  else if(location.hash==='#snowfolk')openWinterGuide()
  else if(location.hash==='#meadow'||location.hash.startsWith('#meadow='))openMeadow(readMeadow(location.hash))
  else if(initialTrip)seasonTrip(initialTrip)
  else if(location.hash==='#seasons')chooseSeason()
  else if(location.hash==='#kite')openKite()
  else if(location.hash==='#evening')afterDark()
} catch(e) {
  els.world.querySelector('canvas')?.remove()
  console.error('The 3D flight deck could not start.',e)
  illustrated('The flight deck needs WebGPU or WebGL 2. The illustrated atlas is available here.')
}
