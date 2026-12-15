import { pocketCard } from './pocket-card.js'
import { seasonClock } from '../app/seasons.js'
import { createPocketIsland } from './pocket-island.js'
import { pocketStudio } from './pocket-studio.js'
import { createKiteField } from './kites.js'
import { createChimeStage } from './chimes.js'
import { rainCamera } from './rain-walk.js'
import * as T from 'three/webgpu'
import { createWorld } from '../fable/world.js'
import { createAircraft } from './aircraft.js'
import { createSky, skies } from './sky.js'
import { createFlight } from './flight.js'
import { createConstellation,paintWallChart } from './constellation.js'
import { firstChart } from '../app/stars.js'
import { createTrails } from './trails.js'
import { createFerry } from './ferry.js'
import { createAurora } from './aurora.js'
import { createWake } from './wake.js'
import { getLivery } from '../app/courses.js'
import { createSkyPost } from './post.js'
import { createShore } from './shore.js'
import { createGarden } from './garden.js'
import { createGarland } from './flowers.js'
import { byId, chartIsland, ports, gridRef } from '../app/places.js'

const clamp = T.MathUtils.clamp

export async function openScene(host, options) {
  // The signs are drawn to canvas once, including on a cold first visit.
  // Start font requests alongside GPU initialization, with a fallback for
  // unavailable fonts so a poor connection cannot strand the loading screen.
  const signFaces=['italic 40px "Instrument Serif"','40px "Instrument Serif"','600 20px "DM Sans"']
  const signFonts = Promise.race([
    Promise.allSettled(signFaces.map(face=>document.fonts?.load(face))),
    new Promise(resolve=>setTimeout(resolve,2500)),
  ])
  const forced = new URLSearchParams(location.search).get('renderer') === 'webgl'
  const make = forceWebGL => new T.WebGPURenderer({antialias:true,alpha:false,forceWebGL,powerPreference:'high-performance'})
  let renderer=make(forced)
  try { await renderer.init() } catch(error) {
    if(forced) throw error
    renderer=make(true)
    await renderer.init()
  }
  const inputs=new AbortController()
  function configure(device){
    device.domElement.setAttribute('aria-label','The Common Sky archipelago')
    device.domElement.style.visibility='hidden'
    host.append(device.domElement)
    device.setPixelRatio(Math.min(devicePixelRatio||1,1.65))
    device.shadowMap.enabled=true;device.shadowMap.type=T.PCFShadowMap
    device.toneMapping=T.ACESFilmicToneMapping;device.toneMappingExposure=1.0
  }
  configure(renderer)
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(45,1,.3,850)
  const sky=createSky(scene),constellation=createConstellation(scene),aurora=createAurora(scene)
  let activeChart=options.chart||firstChart,watchFrom='cover',watchSky=0,watchAz=0,watchEl=0,watchZoom=1
  constellation.set(activeChart)
  await signFonts
  const world=createWorld({THREE:T,scene,renderer})
  scene.add(world.group)
  paintWallChart(world.starChartFrame,activeChart)
  let chartKey=JSON.stringify(activeChart)
  const ferry=createFerry(world,scene)
  const plane=createAircraft()
  scene.add(plane.group)
  const pocket=createPocketIsland(world,options.pocket)
  const shore=createShore(world,scene,pocket.island)
  // A warm circle of light follows the walker. Keep the light in the scene
  // across presets so the renderer can reuse its pipelines.
  const lamp = new T.PointLight(0xffddae,0,5.3,1.65)
  scene.add(lamp)
  const dogAt=new T.Vector3()
  let pairPortrait=false,winterPose=null
  function walkingLight() {
    const portrait = mode==='photo' && photoFrom==='shore' && !festival
    const bright = sky.preset===2 ? 1 : sky.preset===1 ? .43 : 0
    lamp.intensity = (mode==='shore' || portrait) ? bright * (portrait ? 5.4 : 2.75) : 0
    if (!lamp.intensity) return
    if (portrait) {
      lamp.position.copy(camera.position).sub(photoTarget).normalize().multiplyScalar(1.95).add(photoTarget)
      lamp.position.y+=1.12
    } else {
      const s=shore.state
      lamp.position.set(s.pos.x-Math.sin(s.yaw)*.62,s.pos.y+2.45,s.pos.z-Math.cos(s.yaw)*.62)
    }
  }
  shore.state.eyeLevel=options.log.eyeLevel
  const post=createSkyPost(world,plane,shore.avatar)
  post.sync(options.log)
  const flight=createFlight(world,pocket.island)
  const trails=createTrails(scene,options.onGate,options.onFinish)
  const wake=createWake(scene)
  const {state}=flight
  let cockpit=options.log.cockpit,quality=options.log.quality,adaptiveCap=1.65,slowTime=0,dirty=true
  function setLivery(id){const paint=getLivery(id);plane.setLivery(paint.id);shore.avatar.setScarf(paint.body);dirty=true}
  function setQuality(id) {
    quality=id;adaptiveCap=1.65;slowTime=0
    const limit=id==='light'?.88:id==='full'?2:adaptiveCap
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,limit))
    sky.setLightweight(id==='light');dirty=true
  }
  setLivery(options.log.livery);setQuality(quality);sky.applySky(options.log.sky)
  let landing=null,photoFrom='flight',festival=false,festivalSky=0
  for(const id of options.lit) flight.beacons[id]?.setLit(true)

  let mode='cover', preview='haven', paused=false, elapsed=0, previous=0, lastHud=-1, smoothCamera=false
  let width=1,height=1, photoAz=0, photoEl=.31,photoDist=73, drag=null
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const season=seasonClock(options.log.season,world)
  let snow=0,lastSnow
  function weather(dt){
    snow=season(studio?.active?studio.season:options.log.season,reduced?2:dt*.34)
    if(shore.state.watchingLights&&(options.log.season!=='summer'||sky.preset!==2))shore.state.watchingLights=false
    if(options.log.season!=='winter' && shore.state.snowFriend)shore.stand()
    if(options.log.season!=='winter' && shore.state.figure?.waiting)shore.state.figure=null
    if(options.log.season!=='autumn' && shore.state.goTo==='leaf-wait')shore.state.goTo=null
    if(lastSnow!==snow){
      world.setSnow(snow)
      sky.setWinter(snow,flight.shelter,reduced)
      lastSnow=snow
    }
    world.setNight([0,.6,1][sky.preset])
  }
  let kiteField,studio
  let lastPlan=options.pocket.plan
  function buildPocket(design){
    pocket.build(design)
    if(lastPlan===design.plan)return
    lastPlan=design.plan
    flight.rechart()
    shore.resurvey()
    dirty=true
  }
  const chimes=createChimeStage(world,scene,sky,shore.avatar.group)
  const garden=createGarden(world,scene,sky,options.beds,reduced)
  const setCrown=createGarland(world.kit,shore.avatar.head,plane.pilot)
  setCrown(options.crown)
  const aim=new T.Vector3(), eye=new T.Vector3(), target=new T.Vector3(), desired=new T.Vector3()
  const focus=new T.Vector3(), right=new T.Vector3(), viewAxis=new T.Vector3(), temp=new T.Vector3()
  const photoTarget=new T.Vector3()
  const coverAngles={haven:.68,orchard:1.2,archive:-.78,mill:.86,observatory:.67}
  function resize() {
    dirty=true
    width=Math.max(1,host.clientWidth)
    height=Math.max(1,host.clientHeight)
    renderer.setSize(width,height,false)
    camera.aspect=width/height
    updateProjection()
  }
  function updateProjection() {
    camera.clearViewOffset()
    camera.fov=mode==='flight'&&cockpit?clamp(2*Math.atan(.48/camera.aspect)*180/Math.PI,76,114):['flight','landing'].includes(mode)?57:mode==='shore'?(shore.state.firstPerson?65:54):mode==='ferry'?55:mode==='photo'?46:43
    // Portrait phone screens need more vertical space to fit both
    // figures without retreating behind trees and notice boards.
    if(mode==='photo'&&winterPose){
      const span=Math.max(1.79,1.7/camera.aspect)
      camera.fov=clamp(2*Math.atan(span/winterPose.distance)*180/Math.PI,46,109)
    }
    if(mode==='stars')camera.fov=clamp((camera.aspect<1?2*Math.atan(.62/camera.aspect)*180/Math.PI:46)*watchZoom,20,116)
    if(mode==='cover') {
      const portrait=width<=650 || width/height<.95
      camera.setViewOffset(width,height,portrait?0:-.184*width,portrait?.155*height:0,width,height)
    }
    camera.updateProjectionMatrix()
  }
  const observer=new ResizeObserver(resize);observer.observe(host);resize()
  function coverCamera(t) {
    const p=byId[preview]
    const a=coverAngles[preview]+(reduced?0:.035*Math.sin(t*.07))
    const portrait=width<=650 || width/height<.95
    const d=portrait?Math.max(71,64*height/width):Math.max(73,84*(1.6/Math.max(1.25,width/height))**.5)
    focus.set(p.x,p.y-.9,p.z)
    viewAxis.set(Math.sin(a),0,Math.cos(a))
    right.set(Math.cos(a),0,-Math.sin(a))
    eye.copy(focus).addScaledVector(viewAxis,d*.955);eye.y+=d*.290
    target.copy(focus)
    const near = portrait ? d*.39 : d*.54
    plane.group.position.copy(focus).addScaledVector(viewAxis,near).addScaledVector(right,portrait?-9.3:-10.5)
    plane.group.position.y+=portrait?6.6:6.2
    const drift=reduced?0:Math.sin(t*.8)
    plane.group.position.y+=drift*.15
    plane.group.rotation.set(.06,a-.72, -.13+drift*.014,'YXZ')
    sky.lightAt(focus)
  }
  function chaseCamera(dt) {
    const yaw=state.yaw
    const z=Math.cos(yaw),x=Math.sin(yaw)
    const boom = (width < 650 ? 12.7 : 10.8) + state.speed*.062
    eye.copy(state.pos)
    eye.x+=x*boom;eye.y+=4.1+state.speed*.024;eye.z+=z*boom
    const floor=flight.floorAt(eye.x,eye.z,state.pos.y)
    eye.y=Math.max(eye.y,Math.min(state.pos.y+10,floor+.55))
    target.copy(state.pos)
    target.x-=x*5.7;target.z-=z*5.7;target.y+=.65+state.pitch*5.5
    plane.group.position.copy(state.pos)
    plane.group.position.y+=Math.sin(elapsed*2)*.040
    plane.group.rotation.set(state.pitch,state.yaw,state.bank,'YXZ')
    plane.setCockpit(mode==='flight'&&cockpit)
    if(mode==='flight'&&cockpit) {
      plane.instruments(state.speed,state.pos.y+70,state.yaw)
      plane.group.updateWorldMatrix(true,false)
      camera.position.set(0,1.28,.37).applyMatrix4(plane.group.matrixWorld)
      aim.set(0,1.75,-21).applyMatrix4(plane.group.matrixWorld)
      camera.up.set(0,1,0).applyQuaternion(plane.group.quaternion)
      if(reduced)camera.up.lerp(up,.75).normalize()
      camera.lookAt(aim);sky.lightAt(state.pos);return
    }
    camera.up.set(0,1,0)
    if(smoothCamera && !reduced) {
      camera.position.lerp(eye,1-Math.exp(-dt*4.9))
      aim.lerp(target,1-Math.exp(-dt*6.8))
    } else {camera.position.copy(eye);aim.copy(target)}
    camera.lookAt(aim)
    sky.lightAt(state.pos)
  }
  function postcardCamera() {
    const cp=Math.cos(photoEl)
    eye.set(Math.sin(photoAz)*cp,Math.sin(photoEl),Math.cos(photoAz)*cp).multiplyScalar(photoDist).add(photoTarget)
    target.copy(photoTarget)
    sky.lightAt(photoTarget)
  }
  function shoreCamera(dt,immediate=false) {
    const s=shore.state
    shore.avatar.group.visible=!s.firstPerson
    if(s.firstPerson){
      camera.position.copy(shore.avatar.group.position);camera.position.y+=1.50
      const cp=Math.cos(s.eyePitch)
      target.set(-Math.sin(s.azimuth)*cp,Math.sin(s.eyePitch),-Math.cos(s.azimuth)*cp).add(camera.position)
      camera.up.copy(up);camera.lookAt(target);sky.lightAt(s.pos)
      return
    }
    // On a phone the fireflies sketch in the foreground. Aim lower to
    // keep Astra's face above the drawing as they gather.
    target.copy(s.pos);target.y+=s.watchingLights&&width<height?.17:1.13
    if(s.near?.id==='archive-bedtime' && world.bedtime.active) {
      target.lerp(world.bedtime.position,.58)
      target.y=s.pos.y+1.2
    }
    if(s.seated) {
      target.copy(shore.avatar.group.position)
      target.y+=1.18
      const ahead=s.seated.id==='orchard-swing' ? 0 : s.seated.id==='archive-rug' ? 1.46 : 1.1
      target.x-=Math.sin(s.yaw)*ahead
      target.z-=Math.cos(s.yaw)*ahead
    }
    if(s.figure){
      target.lerp(s.figure.center,.92)
      target.y=s.figure.center.y+.75
    }
    if(s.dancing){
      target.lerp(world.dance.position,.70)
      target.y=world.dance.position.y+.97
    }
    if(s.peal){
      const {point}=s.peal.bell
      const k=.39*Math.min(1,3/Math.max(.01,Math.hypot(point.x-s.pos.x,point.z-s.pos.z)))
      target.x+=(point.x-s.pos.x)*k;target.z+=(point.z-s.pos.z)*k;target.y+=.35
    }
    const rain=s.rainWalk&&rainCamera(s,world.drizzle,target,camera.aspect)
    const indoorBoom=s.dancing ? 24 : Math.max(2.65,shore.headroom(target)*1.38-.75)
    const boom=rain?.zoom??Math.min(indoorBoom,s.zoom*(width/height<.9?(s.dancing?1.53:s.figure?1.45:1.16):1))
    const elevation = rain?rain.elevation:s.dancing && width/height<.9 ? Math.min(1.24,s.elevation+.30) : s.elevation
    const horizontal=Math.cos(elevation)*boom
    desired.set(Math.sin(s.azimuth)*horizontal,Math.sin(elevation)*boom,Math.cos(s.azimuth)*horizontal).add(target)
    eye.copy(desired)
    let clear=s.dancing||rain ? boom : shore.cameraDistance(target,desired)
    if(clear<boom-.02)eye.lerpVectors(target,desired,Math.max(.45,clear-.24)/boom)
    if(clear<1.45){
      // A narrow trunk or pier post can block the center of the boom. Look
      // past its shoulder before bringing the camera inside Astra's helmet.
      const reach=Math.min(3.6,boom),run=Math.cos(s.elevation)*reach
      for(const offset of [-.75,.75,-1.4,1.4]){
        const angle=s.azimuth+offset
        temp.set(Math.sin(angle)*run,Math.sin(s.elevation)*reach,Math.cos(angle)*run).add(target)
        const space=shore.cameraDistance(target,temp)
        if(space>clear+.38){clear=space;eye.lerpVectors(target,temp,Math.max(.45,space-.24)/reach)}
        if(clear>2.8)break
      }
    }
    if(immediate||reduced){camera.position.copy(eye);aim.copy(target)}
    else{camera.position.lerp(eye,1-Math.exp(-dt*9));aim.lerp(target,1-Math.exp(-dt*12))}
    camera.lookAt(aim);sky.lightAt(s.pos)
  }
  const up=new T.Vector3(0,1,0)
  function resetView(){wake.clear();plane.setCockpit(false);camera.up.set(0,1,0);dirty=true}
  function startTrail(id) {
    resetView();shore.exit();plane.setParked(false);landing=null
    const run=trails.start(id)
    flight.stage(run.course.start,run.points[0].position,run.course.home)
    mode='flight';paused=false;updateProjection();smoothCamera=false;chaseCamera(0);smoothCamera=true
  }
  function cancelLanding(id) {
    landing=null;mode='flight';flight.plot(id);updateProjection();dirty=true
  }
  function setEyeLevel(value){
    if(shore.state.rainWalk||shore.state.peal)shore.stand()
    shore.state.watchingLights=false;shore.state.gazing=false;shore.state.eyeLevel=value;dirty=true;updateProjection()
    if(mode==='shore')shoreCamera(0,true)
  }
  function setCockpit(value){cockpit=value;resetView();updateProjection();if(mode==='flight')chaseCamera(0)}
  function land(id) {
    trails.stop();resetView()
    if(mode==='shore'&&shore.state.id===id)return
    if(mode==='shore')takeOff()
    if(mode==='photo')closePhoto()
    if(mode==='cover')start(id)
    const pad=shore.padFor(id),p=ports[id]
    const out=new T.Vector3(pad.x-p.x,0,pad.z-p.z).normalize()
    const finish=pad.clone();finish.y+=.93
    const distance=state.pos.distanceTo(finish)
    const lift=clamp(distance*.15+5,8,27)
    const a=state.pos.clone().add(new T.Vector3(-Math.sin(state.yaw)*9,lift,-Math.cos(state.yaw)*9))
    const b=finish.clone().addScaledVector(out,17);b.y+=Math.min(18,lift*.68)
    landing={id,pad,curve:new T.CubicBezierCurve3(state.pos.clone(),a,b,finish),
      time:0,duration:clamp(distance/14,3.6,15),yaw:Math.atan2(out.x,out.z)}
    mode='landing';paused=false;flight.clear();updateProjection()
  }
  function moorAt(id) {
    const pad=shore.padFor(id),p=ports[id]
    state.pos.copy(pad);state.pos.y+=.93
    state.yaw=Math.atan2(pad.x-p.x,pad.z-p.z);state.pitch=state.bank=state.speed=0;state.nearest=id
    plane.group.position.copy(state.pos);plane.group.rotation.set(0,state.yaw,0,'YXZ');plane.setParked(true)
  }
  function finishLanding() {
    if(!landing)return
    const id=landing.id;landing=null
    moorAt(id);shore.enter(id);mode='shore';updateProjection();shoreCamera(0,true)
    options.onArrival(id)
  }
  function snapshot() {
    const effective=mode==='photo'?photoFrom:mode==='stars'?watchFrom:mode
    if(effective==='ferry')return ferry.snapshot()
    if(effective!=='shore'&&effective!=='flight')return null
    const walk=effective==='shore',s=walk?shore.state:state
    const round=v=>Math.round(v*100)/100
    const yaw=v=>Math.atan2(Math.sin(v),Math.cos(v))
    return {mode:effective,island:walk?s.id:s.nearest,pos:s.pos.toArray().map(round),yaw:yaw(s.yaw),
      ...(walk?{azimuth:yaw(s.azimuth),elevation:round(s.elevation),eyePitch:round(s.eyePitch),zoom:round(s.zoom)}:
        {course:s.course,guided:s.guided,hover:s.hover,speed:round(s.speed)})}
  }
  function restoreCheckpoint(saved) {
    trails.stop();resetView();landing=null;paused=false
    if(saved.mode==='ferry'){
      boardFerry(saved.island);ferry.restore(saved)
    }else if(saved.mode==='shore'){
      moorAt(saved.island);shore.restore(saved);mode='shore';updateProjection();shoreCamera(0,true)
      options.onArrival(saved.island,true)
    }else{
      shore.exit();plane.setParked(false);flight.restore(saved);mode='flight';updateProjection()
      smoothCamera=false;chaseCamera(0);smoothCamera=true
    }
    lastHud=-1
  }
  function approachPad(dt) {
    if(!landing)return
    landing.time+=dt
    const f=Math.min(1,landing.time/landing.duration)
    const t=1-Math.pow(1-f,1.45)
    landing.curve.getPointAt(t,state.pos);landing.curve.getTangentAt(t,temp)
    const yaw=Math.atan2(-temp.x,-temp.z)
    const delta=Math.atan2(Math.sin(yaw-state.yaw),Math.cos(yaw-state.yaw))
    state.yaw+=delta*(1-Math.exp(-dt*5));state.bank=clamp(delta*.6,-.37,.37)*(1-f)
    state.pitch=clamp(temp.y*.5,-.24,.24)*(1-f)
    state.speed=(1-f)*14
    chaseCamera(dt)
    if(f===1)finishLanding()
  }
  function boardFerry(id) {
    trails.stop();resetView();shore.exit();flight.clear();landing=null
    moorAt(id);ferry.board(id);mode='ferry';paused=false;updateProjection()
    ferry.cameraView(camera,width/height<1);sky.lightAt(ferry.state.position);lastHud=-1
  }
  function disembark(id=ferry.state.from) {
    moorAt(id);shore.enter(id);mode='shore';updateProjection();shoreCamera(0,true)
    options.onArrival(id)
  }
  function takeOff() {
    const id=shore.state.id||state.course, pad=shore.padFor(id),p=ports[id]
    shore.exit();plane.setParked(false);landing=null
    flight.launch(chartIsland(id))
    const out=new T.Vector3(pad.x-p.x,0,pad.z-p.z).normalize()
    state.pos.copy(pad).addScaledVector(out,7);state.pos.y+=6.2
    state.yaw=Math.atan2(out.x,out.z);state.speed=5;flight.plot(chartIsland(id))
    mode='flight';paused=false;updateProjection();smoothCamera=false;chaseCamera(0);smoothCamera=true
  }
  function start(id,lights=false) {
    trails.stop();resetView();shore.exit();plane.setParked(false);landing=null;preview=id;mode='flight';paused=false
    if(lights)flight.lights()
    else flight.launch(id)
    updateProjection()
    smoothCamera=false;chaseCamera(0);smoothCamera=true;lastHud=-1
  }
  function showCover(id) {trails.stop();resetView();shore.exit();plane.setParked(false);landing=null;mode='cover';preview=id;paused=false;flight.clear();updateProjection();lastHud=-1}
  function dogNearby() {
    const dog=world.dog
    return dog.island===shore.state.id && dog.position.distanceTo(shore.state.pos)<3
  }
  function endPose(){
    if(!winterPose)return
    winterPose=null
    updateProjection()
    shore.syncSeat()
    shore.avatar.group.rotation.y=shore.state.yaw
    shore.avatar.update(0,elapsed,0)
  }
  function composePortrait(together) {
    endPose()
    if(together&&shore.state.snowFriend){
      winterPose=shore.withSnowfolk(post.boxes[shore.state.id])
      if(winterPose){
        const {feet,azimuth,elevation,distance,target,side}=winterPose
        pairPortrait=false
        photoTarget.copy(target)
        photoDist=distance;photoAz=azimuth;photoEl=elevation
        updateProjection()
        shore.avatar.group.position.copy(feet)
        shore.avatar.group.rotation.y=azimuth-Math.PI-side*.16
        dirty=true
        return true
      }
    }
    pairPortrait = together && !shore.state.snowFriend && dogNearby()
    photoTarget.copy(shore.avatar.group.position)
    if(pairPortrait)photoTarget.lerp(world.dog.position,.5)
    photoTarget.y+=pairPortrait ? .85 : .98
    const portrait=shore.portrait(photoTarget,pairPortrait?world.dog.position:null,camera.aspect,post.boxes[shore.state.id])
    photoDist=portrait.distance;photoAz=portrait.azimuth;photoEl=portrait.elevation
    if(!shore.state.seated)shore.avatar.group.rotation.y=photoAz-Math.PI-.18
    dirty=true
    return pairPortrait
  }
  function openPhoto() {
    if(mode!=='flight'&&mode!=='shore') return
    resetView();photoFrom=mode;mode='photo';flight.clear();shore.clear()
    if(photoFrom==='shore'){
      shore.avatar.group.visible=true
      updateProjection()
      return composePortrait(!!shore.state.snowFriend)
    }
    const place=byId[state.nearest]
    const distance=state.pos.distanceTo(temp.set(place.x,place.y,place.z))
    if(distance<61) {
      photoTarget.set(place.x,place.y+2,place.z)
      photoDist=width/height<1?95:75
      photoAz=Math.atan2(camera.position.x-place.x,camera.position.z-place.z)
      photoEl=.37
    } else {
      photoTarget.copy(state.pos);photoDist=13;photoAz=state.yaw+1.1;photoEl=.24
    }
    updateProjection()
  }
  function openFestival(){
    endPose()
    if(mode!=='photo')photoFrom=mode
    if(!festival)festivalSky=sky.preset
    festival=true;mode='photo';resetView();flight.clear();shore.clear();paused=false
    photoTarget.set(21,22,-50);photoAz=.38;photoEl=.18;photoDist=width/height<1?241:171
    sky.applySky(2);updateProjection();postcardCamera();camera.position.copy(eye);camera.lookAt(target)
  }
  function closePhoto() {
    endPose()
    pairPortrait=false
    if(festival){sky.applySky(festivalSky);festival=false}
    mode=photoFrom;updateProjection();dirty=true
    if(mode==='shore')shoreCamera(0,true)
    if(mode==='flight'){smoothCamera=false;chaseCamera(0);smoothCamera=true}
    if(mode==='ferry')ferry.cameraView(camera,width/height<1)
    if(mode==='stars')telescopeCamera()
    return mode
  }
  function setPaused(v) {dirty=true;paused=v;flight.clear();shore.clear();drag=null}

  const pointers=new Map()
  let pinch=0
  function span() {const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
  host.addEventListener('pointerdown',e=>{
    if(paused || !['flight','shore','photo','stars','ferry'].includes(mode) || e.button!==0) return
    host.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,id:e.pointerId,moved:false}
    if((mode==='photo'||mode==='shore'||mode==='stars'||mode==='ferry') && pointers.size===2) pinch=span()
  },{signal:inputs.signal})
  host.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId)||!drag) return
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>5)drag.moved=true
    if(mode==='photo'||mode==='shore'||mode==='stars'||mode==='ferry') {
      if(pointers.size===2) {
        const distance=span()
        if(pinch>1 && distance>1) {if(mode==='ferry')ferry.zoom(pinch/distance);else if(mode==='stars')telescopeZoom(pinch/distance);else if(mode==='photo')photoDist=clamp(photoDist*pinch/distance,festival?25:3.2,festival?330:160);else shore.zoom(pinch/distance)}
        drag.moved=true
        pinch=distance
      } else if(mode==='ferry')ferry.orbit(e.clientX-drag.x,e.clientY-drag.y)
      else if(mode==='stars')panSky(e.clientX-drag.x,e.clientY-drag.y)
      else if(mode==='shore')shore.orbit(e.clientX-drag.x,e.clientY-drag.y)
      else {
        photoAz-=(e.clientX-drag.x)*.007
        photoEl=clamp(photoEl+(e.clientY-drag.y)*.004,-.45,1.36)
      }
      drag.x=e.clientX;drag.y=e.clientY
    } else if(mode==='flight' && drag.id===e.pointerId) {
      flight.stick.x=clamp((e.clientX-drag.x)/80,-1,1)
      flight.stick.y=clamp((drag.y-e.clientY)/70,-1,1)
    }
  },{signal:inputs.signal})
  const raycaster=new T.Raycaster(),ndc=new T.Vector2()
  function release(e) {
    if(mode==='shore'&&drag&&!drag.moved&&pointers.size===1&&e.type==='pointerup'&&!paused) {
      const rect=host.getBoundingClientRect()
      ndc.set((e.clientX-rect.left)/width*2-1,-(e.clientY-rect.top)/height*2+1)
      raycaster.setFromCamera(ndc,camera)
      const island=world.islands.find(i=>i.id===shore.state.id) || world.secretIsles.find(i=>i.id===shore.state.id) || pocket.island
      const hit=raycaster.intersectObject(island.group,true).find(h=>h.object.isMesh&&!h.object.material.transparent)
      if(hit)shore.walkTo(hit.point.x,hit.point.z)
    }
    pointers.delete(e.pointerId)
    if(pointers.size) {
      const [id,p]=pointers.entries().next().value
      drag={id,...p,sx:p.x,sy:p.y,moved:true}
    } else {drag=null;flight.stick.x=0;flight.stick.y=0}
  }
  host.addEventListener('pointerup',release,{signal:inputs.signal});host.addEventListener('pointercancel',release,{signal:inputs.signal})
  host.addEventListener('wheel',e=>{
    if(mode==='photo'&&!paused) {e.preventDefault();photoDist=clamp(photoDist*Math.exp(e.deltaY*.001),festival?25:3.2,festival?330:160)}
    if(mode==='ferry'&&!paused){e.preventDefault();ferry.zoom(Math.exp(e.deltaY*.001))}
    if(mode==='stars'&&!paused){e.preventDefault();telescopeZoom(Math.exp(e.deltaY*.001))}
    if(mode==='shore'&&!paused){e.preventDefault();shore.zoom(Math.exp(e.deltaY*.001))}
  },{passive:false,signal:inputs.signal})
  function panSky(dx,dy) {watchAz=clamp(watchAz-dx*.0022,-.65,.65);watchEl=clamp(watchEl+dy*.0019,-.39,.48);dirty=true}
  function telescopeZoom(factor){watchZoom=clamp(watchZoom*factor,.48,1.5);updateProjection();dirty=true}
  function centerChart(){watchAz=watchEl=0;watchZoom=1;updateProjection();dirty=true}
  function setChart(chart){
    chart=chart||firstChart
    const key=JSON.stringify(chart)
    if(key===chartKey)return
    chartKey=key;activeChart=chart;constellation.set(chart);paintWallChart(world.starChartFrame,chart);dirty=true
  }
  function faceWallChart(){
    const frame=world.starChartFrame,s=shore.state
    if(!frame||mode!=='shore'||s.id!=='observatory')return
    const dx=frame.center.x-s.pos.x,dz=frame.center.z-s.pos.z,dy=frame.center.y-s.pos.y-1.5
    s.azimuth=Math.atan2(-dx,-dz);s.eyePitch=Math.atan2(dy,Math.hypot(dx,dz))
    setEyeLevel(true)
  }
  function watchStars() {
    if(mode!=='stars'){watchFrom=mode;watchSky=sky.preset}
    resetView();flight.clear();shore.clear();paused=false;mode='stars'
    sky.applySky(2);centerChart()
  }
  function unwatch() {
    mode=watchFrom;sky.applySky(watchSky);updateProjection();dirty=true
    if(mode==='flight'){smoothCamera=false;chaseCamera(0);smoothCamera=true}
    if(mode==='shore')shoreCamera(0,true)
    return mode
  }
  function telescopeCamera() {
    const az=Math.atan2(constellation.direction.x,-constellation.direction.z)+watchAz
    const el=Math.asin(constellation.direction.y)+watchEl
    camera.position.set(98,43,32)
    target.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)).add(camera.position)
    camera.up.set(0,1,0);camera.lookAt(target)
    return {az:((Math.round(az*180/Math.PI)%360)+360)%360,el:Math.round(el*180/Math.PI)}
  }
  let bearings=null
  function setSky(i) {dirty=true;if(mode==='stars')watchSky=i;else if(festival)festivalSky=i;else sky.applySky(i);return skies[i].name}
  function marker() {
    temp.copy(trails.target||flight.beacons[state.course].position)
    if(!trails.active)temp.y+=2.8
    temp.applyMatrix4(camera.matrixWorldInverse)
    const behind=temp.z>=-.05
    let x,y
    if(behind){x=temp.x<0?-width:width*2;y=height*.5}
    else {temp.applyMatrix4(camera.projectionMatrix);x=(temp.x+1)*.5*width;y=(1-temp.y)*.5*height}
    const insetX=width<600?27:42,insetY=height<450?46:72
    const off=behind||x<insetX||x>width-insetX||y<insetY||y>height-insetY
    const angle=Math.atan2(y-height*.5,x-width*.5)
    if(off) {
      const cx=width*.5,cy=height*.5
      const k=Math.min((cx-insetX)/Math.max(.001,Math.abs(x-cx)),(cy-insetY)/Math.max(.001,Math.abs(y-cy)))
      x=cx+(x-cx)*k;y=cy+(y-cy)*k
      if(x<240&&y<145)y=145
    }
    return {x,y,off,angle}
  }
  function draw(now) {
    const raw=previous?(now-previous)/1000:.016
    const dt=Math.min(raw,.10);previous=now
    if(document.hidden)return
    weather(paused&&!studio?.active?0:dt)
    if(studio?.active){
      lamp.intensity=0
      elapsed+=dt
      world.update(dt,elapsed)
      pocket.update(elapsed)
      studio.draw(renderer,dt,width,height,elapsed)
      return
    }
    if(kiteField?.active){
      lamp.intensity=0
      elapsed+=dt
      kiteField.draw(renderer,dt,width,height,elapsed)
      return
    }
    if(chimes.active){lamp.intensity=0;chimes.draw(renderer,dt);return}
    if(garden.active){lamp.intensity=0;garden.draw(renderer, dt);return}
    if(paused&&!dirty)return
    dirty=false
    if(!paused&&quality==='auto'&&elapsed>3) {
      slowTime=raw>.035&&raw<.20?slowTime+dt:Math.max(0,slowTime-dt*.23)
      if(slowTime>2.8 && renderer.getPixelRatio()>.84){
        adaptiveCap=Math.max(.82,renderer.getPixelRatio()-.22);renderer.setPixelRatio(adaptiveCap)
        sky.setLightweight(adaptiveCap<1.05);slowTime=0
      }
    }
    if(!paused){elapsed+=dt;ferry.update(dt,elapsed)}
    if(mode==='cover') {
      coverCamera(elapsed)
      camera.position.copy(eye);camera.lookAt(target)
    } else if(mode==='flight') {
      if(!paused)flight.update(dt)
      chaseCamera(dt)
      if(!paused){wake.update(dt,plane.group,camera,state.speed);trails.update(dt,elapsed,state.pos)}
    } else if(mode==='ferry'){ferry.cameraView(camera,width/height<1);sky.lightAt(ferry.state.position)}
    else if(mode==='stars'){bearings=telescopeCamera()}
    else if(mode==='landing') {if(!paused)approachPad(dt)}
    else if(mode==='shore'){
      const first=camera.fov===65
      if(!paused)shore.update(dt,elapsed)
      if(first!==shore.state.firstPerson)updateProjection()
      shoreCamera(dt,first!==shore.state.firstPerson)
    }
    else {
      postcardCamera();camera.position.copy(eye);camera.lookAt(target)
    }
    if(mode!=='shore'&&!(mode==='photo'&&photoFrom==='shore'))plane.update(elapsed,mode==='cover'?7:state.speed)
    shore.drawTracks(elapsed,mode==='shore')
    walkingLight()
    world.folk.setListening(mode==='shore' && !shore.state.peal && !shore.state.watchingLights && !shore.state.rainWalk && !shore.state.dancing && !shore.state.figure && !shore.state.snowFriend && shore.state.goTo!=='dance')
    world.drizzle.tracing=mode==='shore'&&shore.state.goTo==='rain-path'
    world.update(paused?0:dt,elapsed)
    pocket.update(elapsed)
    if(shore.state.seated)shore.syncSeat()
    if(winterPose){
      if(shore.state.snowFriend){
        shore.avatar.update(dt,elapsed,0)
        shore.avatar.wave(winterPose.side,reduced?0:elapsed)
      }else composePortrait(false)
    }
    if(world.avatar?.lookAt) world.avatar.lookAt(mode==='ferry'?ferry.state.position:mode==='shore'||(mode==='photo'&&photoFrom==='shore')?shore.avatar.group.position:plane.group.position)
    sky.update(elapsed,camera);constellation.update(elapsed,camera,sky.preset===2,mode==='stars')
    aurora.update(elapsed,camera,sky.preset===2&&options.log.lit.length===5&&snow<.5,reduced)
    renderView(camera)
    if(now-lastHud>95 || lastHud===-1) {
      options.onFrame(state,mode==='flight'?marker():null,mode,shore.state,bearings)
      lastHud=now
    }
  }
  coverCamera(0);camera.position.copy(eye);camera.lookAt(target);sky.update(0,camera)
  let rebuilding=false,lastRecovery=-Infinity
  function releaseDevice(device){
    device.domElement.remove()
    try{device.dispose()}catch{}
  }
  async function firstFrame(){
    await renderer.compileAsync(scene,camera)
    dirty=true;previous=0;draw(performance.now())
    renderer.domElement.style.visibility='visible'
  }
  async function webGLReplacement(){
    const previous=renderer,next=make(true)
    await previous.setAnimationLoop(null)
    try{
      await next.init()
      renderer=next;configure(next);setQuality(quality);resize()
      await firstFrame()
    }catch(error){
      releaseDevice(next)
      throw error
    }finally{releaseDevice(previous)}
  }
  function stopRendering(){
    observer.disconnect();inputs.abort()
    renderer.setAnimationLoop(null).catch(()=>{})
    renderer.domElement.remove()
  }
  function watchDevice(device){
    const lost=device.onDeviceLost.bind(device)
    device.onDeviceLost=info=>{
      lost(info)
      if(device!==renderer||rebuilding)return
      rebuilding=true
      void (async()=>{
        options.onRecovery?.('restoring')
        try{
          const now=performance.now()
          if(now-lastRecovery<20000)throw new Error('The replacement device was lost.')
          lastRecovery=now
          await webGLReplacement()
          watchDevice(renderer)
          await renderer.setAnimationLoop(draw)
          options.onRecovery?.('ready')
        }catch{
          stopRendering();options.onRecovery?.('atlas')
        }finally{rebuilding=false}
      })()
    }
  }
  try{
    try{await firstFrame()}
    catch(error){
      if(forced||!renderer.backend.isWebGPUBackend)throw error
      await webGLReplacement()
    }
    watchDevice(renderer)
    await renderer.setAnimationLoop(draw)
  }catch(error){stopRendering();throw error}
  function renderView(view){
    const dog=world.dog.group
    const pose=mode==='photo'&&view===camera&&!festival&&(pairPortrait||winterPose?.dog&&dogNearby())
    if(!pose){renderer.render(scene,view);return}
    // The dog poses only during the exposure. His walk, paw prints
    // and position for the next frame never see the camera mark.
    const yaw=dog.rotation.y
    dogAt.copy(dog.position)
    try{
      if(winterPose)dog.position.copy(winterPose.dog)
      dog.rotation.y=photoAz+.16
      renderer.render(scene,view)
    }finally{
      dog.position.copy(dogAt);dog.rotation.y=yaw
    }
  }
  async function takePostcard(shoreTitle) {
    const lightDrawing=mode==='shore'&&world.fireflies.drawing
    await document.fonts.ready
    const kite=kiteField?.active
    renderView(kite?kiteField.camera:camera)
    const out=document.createElement('canvas')
    const w=1440,border=30,footer=105
    const h=Math.round((w-2*border)*height/width)
    out.width=w;out.height=h+border*2+footer
    const c=out.getContext('2d')
    c.fillStyle='#f8f3e2';c.fillRect(0,0,out.width,out.height)
    c.drawImage(renderer.domElement,border,border,w-border*2,h)
    c.fillStyle='#284741';c.font='48px "Instrument Serif", Georgia, serif'
    const p=ports[kite?'mill':mode==='ferry'?ferry.state.from:mode==='shore'||photoFrom==='shore'?shore.state.id:state.nearest]
    const watching=!kite && mode==='stars',title=mode==='shore'&&shoreTitle?shoreTitle:winterPose&&!kite?'Astra and '+shore.state.snowFriend.name.replace(/^The /,'the '):lightDrawing?'Fireflies draw '+lightDrawing+' · '+p.name:kite?kiteField.name+' · Windward Mill':festival?'The Lantern Festival':watching?activeChart.name:mode==='ferry'?'Aboard the Wayfarer':p.id==='pocket'?pocket.island.name:p.name
    c.fillText(title,border,border+h+62,w-2*border-235)
    c.fillStyle='#5d6e60';c.font='15px "IBM Plex Mono", monospace'
    c.fillText(festival&&!kite?'COMMON SKY  /  FIVE-ISLAND LANTERN FESTIVAL':watching?'COMMON SKY  /  STARFALL OBSERVATORY':'COMMON SKY  /  '+gridRef(p.x,p.z)+'  /  '+skies[sky.preset].name.toUpperCase(),border,border+h+91)
    c.textAlign='right';c.fillStyle='#a65133';c.font='italic 30px "Instrument Serif", Georgia, serif'
    c.fillText('Astra & Fable',w-border,border+h+69)
    const blob=await new Promise(resolve=>out.toBlob(resolve,'image/png'))
    if(!blob) throw new Error('Postcard export unavailable')
    const small=document.createElement('canvas'),ratio=Math.min(360/out.width,400/out.height)
    small.width=Math.max(1,Math.round(out.width*ratio));small.height=Math.max(1,Math.round(out.height*ratio))
    small.getContext('2d').drawImage(out,0,0,small.width,small.height)
    const thumbnail=await new Promise(resolve=>small.toBlob(resolve,'image/webp',.78))
    return {blob,thumbnail:thumbnail||blob,title,island:watching?'observatory':p.id,light:festival&&!kite?'Lantern festival':skies[sky.preset].name,
      filename:'Common Sky — '+title.replace(/[\/:*?"<>|]/g,'-')+'.png'}

  }
  return {dogNearby,composePortrait,chimes,garden,setCrown,ferry,boardFerry,disembark,start,showCover,snapshot,restoreCheckpoint,watchStars,unwatch,centerChart,faceWallChart,panSky,telescopeZoom,setChart,land,takeOff,startTrail,trails,cancelLanding,setCockpit,setEyeLevel,setQuality,setLivery,finishLanding,shore,post,setPaused,openPhoto,openFestival,closePhoto,takePostcard,setSky,flight,world,
    pocket,buildPocket,printPocket:design=>pocketCard(renderer,scene,studio,design),
    get studio(){
      return studio??=pocketStudio(pocket,world,scene,sky,shore.avatar.group,plane.group,reduced)
    },
    get snow(){return snow},
    get elapsed(){return elapsed},
    get kite() {
      return kiteField??=createKiteField(world,scene,sky,shore.avatar.group,plane.group,reduced)
    },
    panFor(position) {
      right.setFromMatrixColumn(camera.matrixWorld,0)
      return clamp(right.dot(temp.subVectors(position,camera.position).normalize()),-1,1)
    },
    preview(id){preview=id},cycleSky(){return setSky((sky.preset+1)%skies.length)},
    get photoIsland(){return festival?'haven':photoFrom==='shore'?shore.state.id:photoFrom==='ferry'?ferry.state.from:state.nearest},
    get skyName(){return skies[sky.preset].name},get skyIndex(){return sky.preset},
    get backend(){return renderer.backend.isWebGPUBackend?'WebGPU':'WebGL 2'},
  }
}
