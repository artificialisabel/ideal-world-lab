import * as T from 'three/webgpu'
import { createWorld } from '../fable/world.js'
import { createAircraft } from './aircraft.js'
import { createSky, skies } from './sky.js'
import { createFlight } from './flight.js'
import { byId, gridRef } from '../app/places.js'

const deg = T.MathUtils.degToRad
const clamp = T.MathUtils.clamp

export async function openScene(host, options) {
  const forced = new URLSearchParams(location.search).get('renderer') === 'webgl'
  const make = forceWebGL => new T.WebGPURenderer({antialias:true,alpha:false,forceWebGL,powerPreference:'high-performance'})
  let renderer=make(forced)
  try { await renderer.init() } catch(error) {
    if(forced) throw error
    renderer=make(true)
    await renderer.init()
  }
  renderer.domElement.setAttribute('aria-label','The Common Sky archipelago')
  host.append(renderer.domElement)
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1,1.65))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.0
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(45,1,.3,850)
  const sky=createSky(scene)
  const world=createWorld({THREE:T,scene,renderer})
  scene.add(world.group)
  const plane=createAircraft()
  scene.add(plane.group)
  const flight=createFlight(world)
  const {state}=flight
  for(const id of options.lit) flight.beacons[id]?.setLit(true)

  let mode='cover', preview='haven', paused=false, elapsed=0, previous=0, lastHud=-1, smoothCamera=false
  let width=1,height=1, photoAz=0, photoEl=.31,photoDist=73, drag=null
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const aim=new T.Vector3(), eye=new T.Vector3(), target=new T.Vector3(), desired=new T.Vector3()
  const focus=new T.Vector3(), right=new T.Vector3(), viewAxis=new T.Vector3(), temp=new T.Vector3()
  const photoTarget=new T.Vector3()
  const coverAngles={haven:.68,orchard:1.2,archive:-.78,mill:.86,observatory:.67}
  function resize() {
    width=Math.max(1,host.clientWidth)
    height=Math.max(1,host.clientHeight)
    renderer.setSize(width,height,false)
    camera.aspect=width/height
    updateProjection()
  }
  function updateProjection() {
    camera.clearViewOffset()
    camera.fov=mode==='flight'?57:mode==='photo'?46:43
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
    const floor=flight.floorAt(eye.x,eye.z)
    eye.y=Math.max(eye.y,Math.min(state.pos.y+10,floor+.55))
    target.copy(state.pos)
    target.x-=x*5.7;target.z-=z*5.7;target.y+=.65+state.pitch*5.5
    plane.group.position.copy(state.pos)
    plane.group.position.y+=Math.sin(elapsed*2)*.040
    plane.group.rotation.set(state.pitch,state.yaw,state.bank,'YXZ')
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
  function start(id) {
    preview=id;mode='flight';paused=false;flight.launch(id);updateProjection()
    smoothCamera=false;chaseCamera(0);smoothCamera=true;lastHud=-1
  }
  function showCover(id) {mode='cover';preview=id;paused=false;flight.clear();updateProjection();lastHud=-1}
  function openPhoto() {
    if(mode!=='flight') return
    mode='photo';flight.clear()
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
  function closePhoto() {mode='flight';updateProjection();smoothCamera=false;chaseCamera(0);smoothCamera=true}
  function setPaused(v) {paused=v;flight.clear();drag=null}

  const pointers=new Map()
  let pinch=0
  function span() {const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
  host.addEventListener('pointerdown',e=>{
    if(paused || mode==='cover' || e.button!==0) return
    host.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    drag={x:e.clientX,y:e.clientY,id:e.pointerId}
    if(mode==='photo' && pointers.size===2) pinch=span()
  })
  host.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId)||!drag) return
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(mode==='photo') {
      if(pointers.size===2) {
        const distance=span()
        if(pinch>1 && distance>1) photoDist=clamp(photoDist*pinch/distance,6,160)
        pinch=distance
      } else {
        photoAz-=(e.clientX-drag.x)*.007
        photoEl=clamp(photoEl+(e.clientY-drag.y)*.004,-.45,1.36)
      }
      drag.x=e.clientX;drag.y=e.clientY
    } else if(mode==='flight' && drag.id===e.pointerId) {
      flight.stick.x=clamp((e.clientX-drag.x)/80,-1,1)
      flight.stick.y=clamp((drag.y-e.clientY)/70,-1,1)
    }
  })
  function release(e) {
    pointers.delete(e.pointerId)
    if(pointers.size) {
      const [id,p]=pointers.entries().next().value
      drag={id,...p}
    } else {drag=null;flight.stick.x=0;flight.stick.y=0}
  }
  host.addEventListener('pointerup',release);host.addEventListener('pointercancel',release)
  host.addEventListener('wheel',e=>{
    if(mode==='photo'&&!paused) {e.preventDefault();photoDist=clamp(photoDist*Math.exp(e.deltaY*.001),6,160)}
  },{passive:false})
  function setSky(i) {sky.applySky(i);return skies[i].name}
  function marker() {
    const beacon=flight.beacons[state.course]
    temp.copy(beacon.position);temp.y+=2.8
    temp.project(camera)
    if(temp.z<0 || temp.z>=1 || Math.abs(temp.x)>.98 || Math.abs(temp.y)>.96) return null
    return {x:(temp.x+1)*.5*width,y:(1-temp.y)*.5*height}
  }
  function draw(now) {
    const dt=previous?Math.min((now-previous)/1000,.10):.016;previous=now
    if(document.hidden) return
    if(!paused) elapsed+=dt
    if(mode==='cover') {
      coverCamera(elapsed)
      camera.position.copy(eye);camera.lookAt(target)
    } else if(mode==='flight') {
      if(!paused) flight.update(dt)
      chaseCamera(dt)
    } else {
      postcardCamera();camera.position.copy(eye);camera.lookAt(target)
    }
    plane.update(elapsed,mode==='cover'?7:state.speed)
    world.update(paused?0:dt,elapsed)
    if(world.avatar?.lookAt) world.avatar.lookAt(plane.group.position)
    sky.update(elapsed,camera)
    renderer.render(scene,camera)
    if(now-lastHud>95 || lastHud===-1) {
      options.onFrame(state,mode==='flight'?marker():null,mode)
      lastHud=now
    }
  }
  draw(performance.now())
  renderer.setAnimationLoop(draw)
  async function savePostcard() {
    await document.fonts.ready
    renderer.render(scene,camera)
    const out=document.createElement('canvas')
    const w=1440,h=Math.round(w*height/width)
    const border=30, footer=105
    out.width=w;out.height=h+border*2+footer
    const c=out.getContext('2d')
    c.fillStyle='#f8f3e2';c.fillRect(0,0,out.width,out.height)
    c.drawImage(renderer.domElement,border,border,w-border*2,h)
    c.fillStyle='#284741';c.font='48px "Instrument Serif", Georgia, serif'
    const p=byId[state.nearest]
    c.fillText(p.name,border,border+h+62)
    c.fillStyle='#5d6e60';c.font='15px "IBM Plex Mono", monospace'
    c.fillText('COMMON SKY  /  '+gridRef(p.x,p.z)+'  /  '+skies[sky.preset].name.toUpperCase(),border,border+h+91)
    c.textAlign='right';c.fillStyle='#a65133';c.font='italic 30px "Instrument Serif", Georgia, serif'
    c.fillText('Astra & Fable',w-border,border+h+69)
    const blob=await new Promise(resolve=>out.toBlob(resolve,'image/png'))
    if(!blob) throw new Error('Postcard export unavailable')
    const url=URL.createObjectURL(blob),a=document.createElement('a')
    a.href=url;a.download='Common Sky — '+p.name+'.png';a.click()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
  }
  return {start,showCover,setPaused,openPhoto,closePhoto,savePostcard,setSky,flight,world,
    preview(id){preview=id},cycleSky(){return setSky((sky.preset+1)%skies.length)},
    get skyName(){return skies[sky.preset].name},
    backend:renderer.backend.isWebGPUBackend?'WebGPU':'WebGL 2',
  }
}
