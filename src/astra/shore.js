import { bellNotes, plots } from '../app/pocket.js'
import { traceMeadow } from '../app/meadow.js'
import { meadowPath, meadowBounds, walkMeadow } from './rain-walk.js'
import { framePair } from './winter-portrait.js'
import * as T from 'three/webgpu'
import { collectSightlines } from './sightlines.js'
import { figureEight, glide, bladeMarks } from './skating.js'
import { createNavigator } from './navigator.js'

const clamp=T.MathUtils.clamp
const TAU=Math.PI*2
const dirs=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]]

// A small navigation grid is baked on the first landing. Walkable triangles
// include real steps, docks and paths. Walls, trunks and railings block travel.
function survey(island,pad) {
  const stride=.48
  const half=Math.max(island.radius*1.52,Math.hypot(pad.x-island.center.x,pad.z-island.center.z)+4)
  const n=Math.ceil(2*half/stride)+1, ox=island.center.x-half,oz=island.center.z-half
  const blockers=collectSightlines(ox,oz,half*2)
  const ground=new Float32Array(n*n).fill(-Infinity),ref=new Float32Array(n*n),wall=new Uint8Array(n*n)
  const cell=(x,z)=>{const i=Math.round((x-ox)/stride),j=Math.round((z-oz)/stride);return i<0||j<0||i>=n||j>=n?-1:j*n+i}
  const coords=id=>({x:ox+(id%n)*stride,z:oz+Math.floor(id/n)*stride})
  for(let iz=0;iz<n;iz++)for(let ix=0;ix<n;ix++) {
    const x=ox+ix*stride,z=oz+iz*stride
    ref[iz*n+ix]=Math.hypot(x-island.center.x,z-island.center.z)>island.radius*.95?pad.y:island.heightAt(x,z)
  }
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),ab=new T.Vector3(),ac=new T.Vector3(),normal=new T.Vector3()
  function blockEdge(from,to,low,high) {
    const length=Math.hypot(to.x-from.x,to.z-from.z)
    const steps=Math.max(1,Math.ceil(length/(stride*.68)))
    for(let i=0;i<=steps;i++) {
      const t=i/steps,id=cell(from.x+(to.x-from.x)*t,from.z+(to.z-from.z)*t)
      if(id>=0 && low<ref[id]+1.38 && high>ref[id]+.52)wall[id]=1
    }
  }
  island.group.updateWorldMatrix(true,true)
  island.group.traverse(mesh=>{
    if(!mesh.isMesh || mesh.isInstancedMesh || !mesh.castShadow || mesh.material.transparent)return
    const pos=mesh.geometry.attributes.position,idx=mesh.geometry.index
    function read(out,k){out.fromBufferAttribute(pos,idx?idx.getX(k):k).applyMatrix4(mesh.matrixWorld)}
    for(let i=0;i<(idx?.count??pos.count);i+=3) {
      read(a,i);read(b,i+1);read(c,i+2)
      const low=Math.min(a.y,b.y,c.y),high=Math.max(a.y,b.y,c.y)
      if(high<island.topY-3 || low>island.topY+24)continue
      blockers.add(a,b,c)
      if(low>island.topY+12)continue
      normal.crossVectors(ab.subVectors(b,a),ac.subVectors(c,a)).normalize()
      if(Math.abs(normal.y)<.55 && high-low>.29) {
        blockEdge(a,b,low,high);blockEdge(b,c,low,high);blockEdge(c,a,low,high)
      }
      if(normal.y<.52)continue
      const det=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z)
      if(Math.abs(det)<.00001)continue
      const x0=Math.max(0,Math.ceil((Math.min(a.x,b.x,c.x)-ox)/stride)),x1=Math.min(n-1,Math.floor((Math.max(a.x,b.x,c.x)-ox)/stride))
      const z0=Math.max(0,Math.ceil((Math.min(a.z,b.z,c.z)-oz)/stride)),z1=Math.min(n-1,Math.floor((Math.max(a.z,b.z,c.z)-oz)/stride))
      for(let iz=z0;iz<=z1;iz++)for(let ix=x0;ix<=x1;ix++) {
        const px=ox+ix*stride-c.x,pz=oz+iz*stride-c.z
        const u=((b.z-c.z)*px+(c.x-b.x)*pz)/det,v=((c.z-a.z)*px+(a.x-c.x)*pz)/det
        if(u<-.0001||v<-.0001||u+v>1.0001)continue
        const y=c.y+(a.y-c.y)*u+(b.y-c.y)*v,id=iz*n+ix
        if(y>=ref[id]-1.55 && y<=ref[id]+.57)ground[id]=Math.max(ground[id],y)
        else if(y>ref[id]+.57 && y<ref[id]+1.45)wall[id]=1
      }
    }
  })
  const connected=new Int32Array(n*n).fill(-1),queue=new Int32Array(n*n)
  let count=0,best=-1,largest=0
  const valid=i=>i>=0&&i<n*n&&!wall[i]&&Number.isFinite(ground[i])
  function next(i,dx,dz) {
    const x=i%n+dx,z=Math.floor(i/n)+dz
    if(x<0||z<0||x>=n||z>=n)return -1
    const j=z*n+x
    if(!valid(j)||Math.abs(ground[j]-ground[i])>.74)return -1
    if(dx&&dz&&(!valid(i+dx)||!valid(i+dz*n)))return -1
    return j
  }
  for(let i=0;i<n*n;i++) {
    if(!valid(i)||connected[i]!==-1)continue
    let head=0,tail=1;queue[0]=i;connected[i]=count
    while(head<tail) {
      const here=queue[head++]
      for(const [dx,dz] of dirs) {
        const j=next(here,dx,dz)
        if(j>=0&&connected[j]===-1){connected[j]=count;queue[tail++]=j}
      }
    }
    if(tail>largest){largest=tail;best=count}count++
  }
  if(best===-1)throw new Error('No walkable ground on '+island.id)
  function safe(x,z) {const i=cell(x,z);return i!==-1&&connected[i]===best}
  const candidates=[]
  for(let i=0;i<n*n;i++)if(connected[i]===best)candidates.push(i)
  function closest(x,z) {
    const direct=cell(x,z)
    if(direct>=0&&connected[direct]===best)return direct
    let out=candidates[0],bestD=Infinity
    for(const i of candidates){const p=coords(i),d=(p.x-x)**2+(p.z-z)**2;if(d<bestD){bestD=d;out=i}}
    return out
  }
  function clearLine(a,b) {
    const d=Math.hypot(a.x-b.x,a.z-b.z),steps=Math.ceil(d/(stride*.60))
    let last=ground[cell(a.x,a.z)]
    for(let k=1;k<=steps;k++){const f=k/steps,x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f, id=cell(x,z)
      if(id<0||connected[id]!==best||Math.abs(ground[id]-last)>.74)return false;last=ground[id]}
    return true
  }
  function path(from,x,z) {
    const start=closest(from.x,from.z),end=closest(x,z)
    if(start===end)return [coords(end)]
    const parents=new Int32Array(n*n).fill(-1)
    queue[0]=start;parents[start]=start
    let head=0,tail=1
    while(head<tail&&parents[end]===-1) {
      const here=queue[head++]
      for(const [dx,dz] of dirs) {
        const j=next(here,dx,dz)
        if(j>=0&&connected[j]===best&&parents[j]===-1){parents[j]=here;queue[tail++]=j}
      }
    }
    if(parents[end]===-1)return []
    const raw=[]
    for(let p=end;p!==start;p=parents[p])raw.push(coords(p))
    raw.push(coords(start));raw.reverse()
    const route=[coords(start)]
    let anchor=0
    while(anchor<raw.length-1) {
      let i=anchor+1
      while(i+1<raw.length && clearLine(raw[anchor],raw[i+1]))i++
      route.push(raw[i]);anchor=i
    }
    return route
  }
  return {safe,closest,coords,path,cameraDistance:blockers.finish(),height(x,z){return ground[closest(x,z)]}}
}

export function createShore(world,scene,pocket) {
  const pond=world.ponds.find(p=>p.island==='haven')
  const avatar=createNavigator()
  scene.add(avatar.group)
  const marks=bladeMarks(scene,avatar.blades)
  const velocity={x:0,z:0}
  const cache=new Map(),held=new Set(),stick={x:0,y:0},pos=new T.Vector3()
  const state={pos,skating:false,figure:null,dancing:false,seated:null,seat:null,gazing:false,watchingLights:false,get firstPerson(){return !this.peal&&!this.rainWalk&&!this.watchingLights&&(this.eyeLevel||this.gazing)},eyeLevel:false,eyePitch:0,id:null,near:null,goTo:null,speed:0,yaw:0,azimuth:.70,elevation:.44,zoom:9.6,locations:[]}
  let map,route=[],goal=null,lastCeiling=Infinity
  let personGoal = null
  const lastRoofPoint=new T.Vector3(Infinity,Infinity,Infinity),roofEnd=new T.Vector3()
  function headroom(point){
    if(lastRoofPoint.distanceToSquared(point)>.008){
      lastRoofPoint.copy(point);roofEnd.copy(point);roofEnd.y+=12
      lastCeiling=map.cameraDistance(point,roofEnd)
    }
    return lastCeiling
  }
  const ringMat=new T.MeshBasicMaterial({color:0xffdf8e,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false})
  const ring=new T.Mesh(new T.RingGeometry(.36,.42,32).rotateX(-Math.PI/2),ringMat)
  ring.visible=false;scene.add(ring)
  const glowMaterial=new T.MeshBasicMaterial({color:0xc67643,transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false})
  const disk=new T.Mesh(new T.CircleGeometry(.39,32).rotateX(-Math.PI/2),glowMaterial);ring.add(disk)

  const islands = [...world.islands, ...world.secretIsles, pocket]
  const pads = [...world.landingPads, ...world.secretIsles.map(i => i.pad),pocket.pad]
  function padFor(id) {
    const pad=pads.find(p=>p.id===id)
    if(pad)return pad.position.clone()
    const island=islands.find(i=>i.id===id)
    const x=island.center.x+island.radius*.52,z=island.center.z+island.radius*.53
    return new T.Vector3(x,island.heightAt(x,z)+.1,z)
  }
  function clear(){held.clear();stick.x=stick.y=0}
  let helping
  function stand() {
    state.peal=null
    if(state.rainWalk&&['drizzle','heart-start','rain-path'].includes(state.goTo)){
      state.goTo=null;route=[];goal=null;ring.visible=false
    }
    state.rainWalk=null
    state.watchingLights=false
    state.snowFriend=null
    state.figure=null
    state.gazing=state.dancing=false
    if(!state.seated)return
    state.seated=null
    world.folk.setSeated(null)
  }
  function findSeat(id) {
    return world.seats.find(s=>s.id===id && s.island===state.id)
  }
  function sit(id) {
    const seat=findSeat(id)
    if(seat)walkTo(seat.approach.x,seat.approach.z,'seat:'+id)
  }
  function takeSeat(seat) {
    state.seated=seat
    state.yaw=state.azimuth=seat.yaw
    state.eyePitch=-.08
    state.zoom=5.75
    state.elevation=.26
    if(seat.island==='pocket'){
      state.azimuth+=2.66
      state.elevation=.31
    }
    if(['teahouse','haven-circle','mill-gallery','orchard-treehouse'].includes(seat.id)){
      state.gazing=true
      state.eyePitch={'mill-gallery':.18,'haven-circle':.41,'orchard-treehouse':.08,teahouse:-.20}[seat.id]
      if(seat.id==='mill-gallery')state.azimuth-=.23
    } else if(seat.id==='orchard-supper') {
      state.gazing=window.innerWidth<window.innerHeight
      state.azimuth=state.gazing?seat.yaw:2.5
      state.elevation=.27
      state.zoom=6.2
    } else if(seat.id==='archive-rug'){
      state.azimuth=world.bedtime.active?-2.24:seat.yaw
      state.zoom=7.25
      state.elevation=.36
    } else if(seat.id==='observatory-ring') {
      state.gazing=true
      state.eyePitch=.23
    } else if(seat.id==='orchard-swing') {
      state.azimuth+=2.65
      state.zoom=7.7
    }
    world.folk.setSeated(seat.id)
  }
  function enter(id) {
    stand()
    state.skating=false;velocity.x=velocity.z=0
    state.id=id;const island=islands.find(i=>i.id===id),pad=padFor(id)
    if(!cache.has(id))cache.set(id,survey(island,pad))
    map=cache.get(id);lastRoofPoint.set(Infinity,Infinity,Infinity)
    const toward=new T.Vector3().subVectors(island.center,pad).setY(0).normalize()
    const gate=pads.find(p=>p.id===id)?.shore || pad
    const spawn=map.coords(map.closest(gate.x+toward.x*1.6,gate.z+toward.z*1.6))
    pos.set(spawn.x,map.height(spawn.x,spawn.z),spawn.z)
    state.yaw=Math.atan2(-toward.x,-toward.z);state.azimuth=state.yaw
    state.elevation=.42;state.eyePitch=0;state.zoom=9.6;state.speed=0;state.goTo=null
    route=[];goal=null;personGoal=null;clear()
    state.locations=world.places.filter(p=>p.island===id && !p.secret).map(p=>{
      const point=map.coords(map.closest(p.position.x,p.position.z))
      return {...p,point}
    })
    if(id==='pocket'){
      for(const piece of pocket.pieces){
        if(piece.type!=='bell')continue
        const {x,z}=piece.position
        const key=plots[piece.i].col+4
        const [note,pitch]=bellNotes[key-1]
        state.locations.push({id:'pocket-bell',island:id,name:'Ring the bell · '+note,radius:4.9,point:{x,z},pitch,note,key,plot:piece.i,facing:piece.yaw})
      }
    }
    if (island.chimesStand) {
      const point = map.coords(map.closest(island.chimesStand.x, island.chimesStand.z))
      state.locations.push({id:'cloud-chimes', island:id, name:'Play the cloud chimes', radius:4, point})
    }
    avatar.group.visible=true;avatar.group.position.copy(pos);avatar.group.rotation.y=state.yaw;measure()
  }
  function resurvey(){
    cache.delete('pocket')
  }
  function restore(snapshot) {
    enter(snapshot.island)
    const [x,,z]=snapshot.pos
    const point=map.safe(x,z)?{x,z}:map.coords(map.closest(x,z))
    pos.set(point.x,map.height(point.x,point.z),point.z)
    state.yaw=snapshot.yaw;state.eyePitch=snapshot.eyePitch||0;state.azimuth=snapshot.azimuth;state.elevation=snapshot.elevation;state.zoom=snapshot.zoom
    avatar.group.position.copy(pos);avatar.group.rotation.y=state.yaw;measure()
  }
  function exit(){clear();stand();route=[];goal=null;personGoal=null;avatar.group.visible=false;ring.visible=false}
  function walkTo(x,z,id=null) {
    stand()
    personGoal = null
    route=map.path(pos,x,z)
    if(route.length===0)return
    goal=route[route.length-1];state.goTo=id
    ring.position.set(goal.x,map.height(goal.x,goal.z)+.06,goal.z);ring.visible=true
  }
  function visit(id) {const p=state.locations.find(v=>v.id===id);if(p)walkTo(p.point.x,p.point.z,id)}

  function bells(){
    return state.locations.filter(p=>p.id==='pocket-bell').sort((a,b)=>a.key-b.key)
  }
  function bellWalk(peal={notes:bells(),index:0}){
    const bell=peal.notes[peal.index]
    if(!bell){state.peal=null;return}
    const {point,facing}=bell
    let x=point.x,z=point.z
    for(const dir of [facing,facing+Math.PI,facing+Math.PI*.5,facing-Math.PI*.5]){
      const tx=point.x+Math.sin(dir)*1.87,tz=point.z+Math.cos(dir)*1.87
      if(!map.safe(tx,tz))continue
      x=tx;z=tz;break
    }
    walkTo(x,z,'bell-walk')
    state.peal=peal
    peal.bell=bell
    if(!peal.index){
      state.azimuth=.45;state.elevation=.48;state.zoom=8.5
    }
  }
  function snowman(){
    return state.id==='pocket'?(world.mayor.home?world.mayor:null):world.snowfolk.find(p=>p.island===state.id)
  }
  function meetSnow(){
    const person=snowman()
    if(!person)return
    // Stand on the side with the carrot nose. Check the line of sight
    // as well as the ground when trees or buildings crowd a plot.
    const middle=person.position
    const face=person.g.rotation.y
    const look=middle.clone();look.y+=1.08
    const ideal=window.innerWidth<window.innerHeight?2.85:2.36
    let best=Infinity,destination
    for(const distance of [2.36,2.85,1.93,3.24]){
      for(let j=0;j<20;j++){
        const a=face+j*TAU/20
        const x=middle.x+Math.sin(a)*distance,z=middle.z+Math.cos(a)*distance
        if(!map.safe(x,z))continue
        const spot=map.coords(map.closest(x,z))
        const eye=new T.Vector3(spot.x,map.height(spot.x,spot.z)+1.5,spot.z)
        const blocked=map.cameraDistance(eye,look)<eye.distanceTo(look)-.31
        const score=1-Math.cos(a-face)+Math.abs(distance-ideal)*.55+Math.abs(eye.y-look.y-.45)*.26+(blocked?6:0)
        if(score<best){best=score;destination=spot}
      }
    }
    if(destination)walkTo(destination.x,destination.z,'snowfolk')
  }
  function helpSnow(person){
    helping={person,goal:Math.min(1,person.made+.37)}
  }
  let pendingMarks=null
  function drawTrail(marks){
    const visit=state.rainWalk
    if(!visit)return false
    const path=traceMeadow(marks,world.drizzle.spot.position,map.safe)
    if(!path.length)return false
    visit.path=path
    visit.bounds=meadowBounds(path)
    visit.custom=true
    return true
  }
  function rainStep(id){
    const {drizzle}=world,visit=state.rainWalk
    if(!visit)return
    if(id==='meet-cloud'){
      visit.seeking=.9
      walkTo(drizzle.position.x,drizzle.position.z,'drizzle')
    }else if(id==='heart-walk'&&visit.path.length){
      visit.loop=true
      const start=visit.path[0]
      walkTo(start.x,start.z,'heart-start')
      state.azimuth=drizzle.spot.yaw
    }
    state.rainWalk=visit
  }
  function rainTime(dt){
    const {drizzle}=world,visit=state.rainWalk
    if(!visit)return
    if(visit.rainbow!==null){
      visit.rainbow+=dt
      if(visit.rainbow>16)state.rainWalk=null
    }else if(drizzle.state==='away'){
      if(!drizzle.call())state.rainWalk=null
    }else if(drizzle.state==='waiting'){
      visit.wait+=dt
      // A cloud can drift from the patch of grass the visitor selected.
      // Once the first route ends, follow her until we're in the shower.
      if(visit.custom&&visit.wait>4.4&&visit.seeking===undefined)rainStep('meet-cloud')
      if(visit.seeking!==undefined){
        visit.seeking-=dt
        if(!state.goTo&&visit.seeking<=0&&Math.hypot(pos.x-drizzle.position.x,pos.z-drizzle.position.z)>1.45)
          rainStep('meet-cloud')
      }
    }else if(drizzle.state==='following'&&visit.custom&&!visit.loop&&!state.goTo){
      rainStep('heart-walk')
    }else if(drizzle.state==='leaving'&&visit.wait>0)state.rainWalk=null
    if(!state.rainWalk&&['heart-start','rain-path'].includes(state.goTo)){
      route=[];state.goTo=null
    }
  }
  function outing(id,marks=null){
    if(id==='drizzle'){
      pendingMarks=marks
      const {position}=world.drizzle.spot
      walkTo(position.x,position.z,'west-lawn')
    }else if(id==='fireflies'){
      const {position}=world.fireflies.spot
      walkTo(position.x,position.z,id)
    }else if(id==='ducks'){
      // Stop on the south bank, looking at the water, out of the way of
      // the little family that will swim over to investigate.
      walkTo(pond.center.x-.91,pond.center.z+3.51,id)
    }else{
      const pile=world.pastimes.piles.find(p=>p.id===state.id)
      if(pile){
        state.zoom=6.7;state.elevation=.63;state.azimuth=-1.93
        walkTo(pile.position.x,pile.position.z+2.94,'leaf-start')
      }
    }
  }
  function skate(){
    if(pond && state.id==='haven')walkTo(pond.center.x,pond.center.z,'skate')
  }
  function joinDance() {
    if(state.id!=='haven')return
    const center=world.dance.position
    let best=Infinity, spot
    // The ring opens for a visitor. Enter from the south, clear of
    // the jetty sign and the postbox, with the band across the well.
    for (let i=0;i<32;i++) {
      const angle=i*TAU/32
      const x=center.x+2.66*Math.sin(angle),z=center.z+2.66*Math.cos(angle)
      if(!map.safe(x,z))continue
      const cost=Math.hypot(x-pos.x,z-pos.z)*.025-Math.cos(angle+.18)
      if(cost<best){best=cost;spot={x,z}}
    }
    if (spot)walkTo(spot.x,spot.z,'dance')
  }
  function visitPerson(person) {
    if (person.island !== state.id) return
    const here = person.position
    const others = world.folk.people.filter(p => p !== person && p.position.distanceTo(here) < 4)
    let best = Infinity, destination = here
    // Leave room to talk. At a shared table, stand on the side closest to
    // the intended speaker, even if another seat is a little nearer the path.
    for (const radius of [1.4, .92, 1.96]) {
      for (let step = 0; step < 16; step++) {
        const angle = TAU * step / 16
        const x = here.x + radius * Math.sin(angle), z = here.z + radius * Math.cos(angle)
        if (!map.safe(x, z)) continue
        const point = map.coords(map.closest(x, z))
        const standing = new T.Vector3(point.x, map.height(point.x, point.z), point.z)
        const distance = standing.distanceTo(here)
        let penalty = Math.abs(distance - 1.35) + standing.distanceTo(pos) * .04
        for (const other of others) penalty += Math.max(0, distance + 1 - standing.distanceTo(other.position)) * 3
        if (penalty < best) { best = penalty; destination = point }
      }
    }
    walkTo(destination.x, destination.z, 'person')
    personGoal = { person, start: here.clone() }
  }
  function measure() {
    let best=null,dist=Infinity
    for(const p of state.locations) {
      const d=Math.hypot(pos.x-p.point.x,pos.z-p.point.z)
      const reach=p.id==='haven-pond'?4.55:clamp(p.radius*.57,2.25,4.0)
      if(d<dist && d<reach){dist=d;best=p}
    }
    if(state.seated) {
      const seatId=state.seated.id
      const site={'orchard-supper':'orchard-table','archive-rug':'archive-bedtime','observatory-ring':'obs-ring'}[seatId]||seatId
      best=state.locations.find(p=>p.id===site) || best
    }
    state.near=best
    state.seat=state.seated
    if(!state.seated && !state.dancing && !state.goTo) {
      let closest=3.15
      for(const seat of world.seats) {
        if(seat.island!==state.id)continue
        const d=Math.min(pos.distanceTo(seat.approach),pos.distanceTo(seat.position))
        if(d<closest){state.seat=seat;closest=d}
      }
    }
  }
  function move(dx,dz) {
    const x=pos.x+dx,z=pos.z+dz
    if(map.safe(x,z)){pos.x=x;pos.z=z;return true}
    if(map.safe(x,pos.z)){pos.x=x;return Math.abs(dx)>.0001}
    if(map.safe(pos.x,z)){pos.z=z;return Math.abs(dz)>.0001}
    return false
  }
  function drawTracks(t,walking){
    marks.draw(pond,walking&&state.skating,t)
  }
  function update(dt,t) {
    if (personGoal && personGoal.person.position.distanceTo(personGoal.start) > .85) {
      visitPerson(personGoal.person)
    }
    rainTime(dt)
    if(state.peal&&!state.goTo&&(state.peal.rest-=dt)<=0)bellWalk(state.peal)
    if(helping){
      const {person,goal}=helping
      if(person.made>=goal||world.snow<.6)helping=null
      else person.made=Math.min(goal,person.made+dt*.8)
    }
    if(state.goTo==='leaf-wait' && world.autumn>.85){
      const pile=world.pastimes.piles.find(p=>p.id===state.id)
      if(pile)walkTo(pile.position.x,pile.position.z,'leaves')
    }
    const arrows=Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft'))
    if(state.firstPerson)state.azimuth=(state.azimuth-arrows*dt*1.65)%TAU
    let turn=Number(held.has('KeyD'))-Number(held.has('KeyA'))+(state.firstPerson?0:arrows)+stick.x
    let up=Number(held.has('KeyW')||held.has('ArrowUp'))-Number(held.has('KeyS')||held.has('ArrowDown'))+stick.y
    const mag=Math.hypot(turn,up)
    const joining = state.goTo === 'dance'
    const destination=state.goTo
    const bedtime = state.goTo === 'archive-bedtime'
    const walkingToInstrument = state.goTo === 'cloud-chimes'
    let following=false
    let dx=0,dz=0,speed=held.has('ShiftLeft')||held.has('ShiftRight')?6.3:4.1
    if(mag>.06){
      const k=Math.max(1,mag);turn/=k;up/=k
      dx=Math.cos(state.azimuth)*turn-Math.sin(state.azimuth)*up
      dz=-Math.sin(state.azimuth)*turn-Math.cos(state.azimuth)*up
      route=[];goal=null;personGoal=null;ring.visible=false;state.goTo=null;stand()
    } else if(destination==='rain-path'&&state.rainWalk){
      const next=state.rainWalk.trail(dt)
      dx=next.x-pos.x;dz=next.z-pos.z
      const distance=Math.hypot(dx,dz)
      speed=distance/Math.max(dt,.0001)
      if(distance){dx/=distance;dz/=distance}
      following=true
      if(next.done)state.goTo=null
    } else if(route.length) {
      following=true
      const dest=route[0],x=dest.x-pos.x,z=dest.z-pos.z,distance=Math.hypot(x,z)
      if(distance>.001){dx=x/distance;dz=z/distance;speed=Math.min(speed,distance/Math.max(.001,dt))}
      if(distance<=speed*dt+.001){route.shift();if(!route.length){goal=null;ring.visible=false;state.goTo=null}}
    }
    const onIce=()=>state.id==='haven' && pond?.frozen &&
      Math.hypot(pos.x-pond.center.x,pos.z-pond.center.z)<pond.radius*.88
    if(state.figure && !onIce() && !state.figure.waiting)state.figure=null
    let moving=false
    if(following) {
      // The route already follows surveyed ground. Reach each waypoint exactly
      // so a small steering error cannot accumulate at the next corner.
      pos.x+=dx*dt*speed;pos.z+=dz*dt*speed
      moving=speed>.01 && (dx!==0||dz!==0)
    } else if(state.figure && pond?.frozen){
      state.figure.waiting=false
      state.figure.beat+=dt
      const point=figureEight(state.figure.beat,pond)
      pos.x=point.x;pos.z=point.z
      speed=point.speed;dx=-Math.sin(point.yaw);dz=-Math.cos(point.yaw)
      moving=true
    } else if(onIce()){
      const step=glide(velocity,dx*speed,dz*speed,dt)
      dx=step.x;dz=step.z;speed=Math.hypot(velocity.x,velocity.z)
      moving=speed>.04 && move(dx,dz)
    } else {
      velocity.x=velocity.z=0
      if(dx||dz)moving=move(dx*dt*speed,dz*dt*speed)
    }
    if(moving) {
      const angle=Math.atan2(-dx,-dz),delta=Math.atan2(Math.sin(angle-state.yaw),Math.cos(angle-state.yaw))
      state.yaw+=delta*(1-Math.exp(-dt*13))
    }
    if(following && !route.length && !state.goTo) {
      if(destination==='snowfolk'){
        const who=snowman()
        if(who){
          state.snowFriend=who
          state.gazing=true
          state.azimuth=state.yaw=Math.atan2(pos.x-who.position.x,pos.z-who.position.z)
          const d=Math.hypot(pos.x-who.position.x,pos.z-who.position.z)
          state.eyePitch=Math.atan2(who.position.y+.92*who.g.scale.y-pos.y-1.5,d)
        }
      }
      if(destination==='leaf-start')state.goTo='leaf-wait'
      if(destination==='bell-walk'&&state.peal){
        const peal=state.peal
        state.yaw=Math.atan2(pos.x-peal.bell.point.x,pos.z-peal.bell.point.z)
        state.onBell?.(peal.bell)
        peal.index++
        peal.rest=.89
      }
      if(destination==='west-lawn'){
        const {spot}=world.drizzle
        state.rainWalk={wait:0,rainbow:null,path:meadowPath(spot.position,map.safe)}
        if(pendingMarks){drawTrail(pendingMarks);pendingMarks=null}
        state.azimuth=spot.yaw;state.yaw=spot.yaw+Math.PI-.21
        state.zoom=9.4;state.elevation=.22
        world.drizzle.newPage()
        world.drizzle.call()
      }
      if(destination==='heart-start'&&state.rainWalk){
        state.rainWalk.trail=walkMeadow([{x:pos.x,z:pos.z},...state.rainWalk.path],world.drizzle.rain)
        state.goTo='rain-path'
      }
      if(destination==='rain-path'&&state.rainWalk){
        state.rainWalk.finished=true
        state.yaw=world.drizzle.spot.yaw+Math.PI-.12
      }
      if(destination==='fireflies'){
        world.fireflies.invite()
        state.watchingLights=true
        state.azimuth=world.fireflies.spot.yaw
        state.yaw=state.azimuth+Math.PI-.35
        state.elevation=.22;state.zoom=6.85
      }
      if(destination==='ducks'){
        state.gazing=true
        state.azimuth=state.yaw=Math.atan2(pos.x-pond.center.x,pos.z-pond.center.z)
        state.zoom=4.36;state.elevation=.54;state.eyePitch=-.54
      }
      if(destination==='skate' && pond){
        state.figure={beat:0,waiting:!pond.frozen,center:pond.center}
        state.azimuth=-.22;state.elevation=.61;state.zoom=8.6
      }
      if(destination?.startsWith('seat:'))takeSeat(findSeat(destination.slice(5)))
      if(destination==='mill-kites') {
        state.gazing=true
        state.azimuth=state.yaw=-.46
        state.eyePitch=.62
      }
    }
    if (bedtime && following && !route.length) {
      const reader = world.bedtime.position
      state.yaw=Math.atan2(pos.x-reader.x,pos.z-reader.z)
      state.azimuth=-2.24
      state.eyePitch=-.14
      state.elevation=.36
      state.zoom=7.25
    }
    if (joining && following && !route.length) {
      const center=world.dance.position
      state.yaw=Math.atan2(pos.x-center.x,pos.z-center.z)
      state.azimuth=-1.56
      state.elevation=.47
      state.zoom=8.6
      state.dancing=true
    }
    if (walkingToInstrument && following && !route.length) {
      const tubes = world.secretIsles.find(i => i.id === state.id).chimes
      const center = tubes[0].position.clone().lerp(tubes[7].position,.5)
      state.yaw = Math.atan2(pos.x - center.x, pos.z - center.z)
      state.azimuth = state.yaw
      state.eyePitch = 0
    }
    if (personGoal && !route.length) {
      const at = personGoal.person.position
      state.yaw = Math.atan2(pos.x - at.x, pos.z - at.z)
      state.azimuth = state.yaw
      state.eyePitch = -.27
      personGoal = null
    }
    state.speed=moving?speed:0
    state.skating=!!onIce()
    const ground=map.height(pos.x,pos.z)
    const y=state.skating?Math.max(ground,pond.center.y):ground
    pos.y=T.MathUtils.damp(pos.y,y,14,dt)
    syncSeat()
    avatar.group.rotation.y=state.yaw
    avatar.update(dt,t,state.speed,state.dancing ? world.dance.beat : null,state.seated,state.skating)
    if(goal)ring.scale.setScalar(1+Math.sin(t*4)*.10)
    measure()
  }
  // The seat can move independently of the walkable ground (the swing).
  // The navigation point stays on the path, ready for the next step.
  function syncSeat(){
    if(!state.seated){avatar.group.position.copy(pos);return}
    avatar.group.position.copy(state.seated.position)
    avatar.group.position.y-=.58
  }
  function orbit(dx,dy){
    state.azimuth=(state.azimuth-dx*.007)%TAU
    if(state.firstPerson)state.eyePitch=clamp(state.eyePitch-dy*.0045,-1.15,1.10)
    else state.elevation=clamp(state.elevation+dy*.004,.12,1.20)
  }
  function zoom(factor){state.zoom=clamp(state.zoom*factor,4.2,16)}

  // Check visibility from the visor, shoulders and boots. With Ballast,
  // look across the line between both friends, leaving room for his ears.
  function portrait(target, dog=null, aspect=1, mailbox=null) {
    const point = new T.Vector3(), eye = new T.Vector3()
    const preferred = dog ? Math.atan2(dog.x-pos.x,dog.z-pos.z) + Math.PI*.5 : state.yaw + Math.PI
    const ideal = dog ? Math.max(4.38,(dog.distanceTo(pos)+1.62)/(.78*aspect)) : 4.38
    const locals = world.folk.people.filter(p=>p.island===state.id && p.position.distanceTo(target)<ideal+1)
    if(mailbox)locals.push({position:mailbox})
    const silhouette = [[1.55,-.4],[1.55,.4],[1.55,0],[1.83,0],[.94,0],[.94,-.46],[.94,.46],[.18,-.25],[.18,.25]]
    const paws = [[1.07,0],[.98,-.26],[.98,.26],[.75,0],[.62,-.24],[.62,.24],[.32,0]]
    let best, score = -Infinity
    const angles = dog ? [0,Math.PI,.3,-.3,Math.PI-.3,Math.PI+.3,.66,-.66,Math.PI-.66,Math.PI+.66,1,-1,Math.PI-1,Math.PI+1] :
      [.35,-.35,0,.76,-.76,1.2,-1.2,1.75,-1.75,2.4,-2.4,Math.PI]
    for (const offset of angles) {
      const azimuth = preferred + offset
      const x = Math.sin(azimuth), z = Math.cos(azimuth)
      const penalty = dog ? Math.abs(Math.sin(offset)) : Math.abs(offset)*.35
      for (const elevation of [.16,.39,.63,.89]) {
        const direction = new T.Vector3(x * Math.cos(elevation),Math.sin(elevation),z * Math.cos(elevation))
        eye.copy(target).addScaledVector(direction, ideal)
        const distance = Math.max(.2, map.cameraDistance(target,eye) - .38)
        let value = distance - penalty - elevation * 2.6
        if (value <= score) continue
        eye.copy(target).addScaledVector(direction, distance)
        // People and their belongings move independently of the ground mesh.
        // Penalize figures between the lens and either subject in screen space.
        for (const {position} of locals) {
          const dx=position.x-target.x, dz=position.z-target.z
          const along=dx*x+dz*z, across=Math.abs(dx*z-dz*x)
          const fraction=along/(distance*Math.cos(elevation))
          if(fraction<-.25||fraction>1.13||target.y+fraction*distance*Math.sin(elevation)>position.y+1.88)continue
          const width=(dog ? dog.distanceTo(pos)*.5+.65 : .64)*Math.max(.1,1-fraction)
          if(across<width+.67)value-=fraction>0 ? ideal+2 : 1.85
        }
        if (value <= score) continue
        const blocked=(origin,points)=>{
          let count=0
          for(const [height,side] of points) {
            point.set(origin.x+z*side,origin.y+height,origin.z-x*side)
            if(map.cameraDistance(point,eye)<point.distanceTo(eye)-.05)count++
          }
          return count
        }
        const misses=blocked(avatar.group.position,silhouette)+(dog ? 2*blocked(dog,paws) : 0)
        if(misses)value-=ideal+1+misses
        if (value > score) {
          best = {azimuth,elevation,distance:Math.max(1.6,distance)}
          score=value
        }
        if(score>ideal-1.08)return best
      }
    }
    return best
  }
  function withSnowfolk(mailbox){
    const friend=state.snowFriend
    if(!friend||friend.made<1)return null
    const locals=world.folk.people.filter(p=>p.island===state.id).map(p=>p.position)
    if(mailbox)locals.push(mailbox)
    if(world.dog.island===state.id)locals.push(world.dog.position)
    return framePair(map,friend,locals)
  }
  return {state,avatar,bells,bellWalk,drawTrail,rainStep,withSnowfolk,held,stick,resurvey,sit,stand,syncSeat,padFor,headroom,portrait,cameraDistance:(from,to)=>map.cameraDistance(from,to),enter,restore,exit,clear,walkTo,visit,visitPerson,joinDance,skate,outing,drawTracks,snowman,meetSnow,helpSnow,update,orbit,zoom}
}
