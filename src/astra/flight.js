import { northernPassage } from './northern-passage.js'
import { Vector3, MathUtils } from 'three/webgpu'

const { clamp, damp } = MathUtils
const wrap = angle => Math.atan2(Math.sin(angle),Math.cos(angle))
const forward = new Vector3()
const to = new Vector3()

// Sample the upper surface of opaque scenery once. A pilot can skim a roof or a
// treetop without running triangle raycasts on every frame.
function elevationChart(island) {
  const extent = island.radius * 1.55
  const step = 1.45
  const n = Math.ceil(2*extent/step)+1
  const values = new Float32Array(n*n).fill(-Infinity)
  const underside = new Float32Array(n*n).fill(Infinity)
  const a = new Vector3(), b = new Vector3(), c = new Vector3()
  const ox = island.center.x-extent, oz = island.center.z-extent
  island.group.updateWorldMatrix(true,true)
  island.group.traverse(mesh=>{
    if (!mesh.isMesh || mesh.isInstancedMesh || !mesh.castShadow || mesh.material.transparent) return
    const pos=mesh.geometry.attributes.position
    const idx=mesh.geometry.index
    const count=idx?.count ?? pos.count
    const read=(out,i)=>out.fromBufferAttribute(pos,idx?idx.getX(i):i).applyMatrix4(mesh.matrixWorld)
    for(let i=0;i<count;i+=3) {
      read(a,i);read(b,i+1);read(c,i+2)
      const x0=Math.max(0,Math.ceil((Math.min(a.x,b.x,c.x)-ox)/step))
      const x1=Math.min(n-1,Math.floor((Math.max(a.x,b.x,c.x)-ox)/step))
      const z0=Math.max(0,Math.ceil((Math.min(a.z,b.z,c.z)-oz)/step))
      const z1=Math.min(n-1,Math.floor((Math.max(a.z,b.z,c.z)-oz)/step))
      const det=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z)
      if(Math.abs(det)<1e-6) continue
      for(let iz=z0;iz<=z1;iz++) for(let ix=x0;ix<=x1;ix++) {
        const px=ox+ix*step-c.x, pz=oz+iz*step-c.z
        const u=((b.z-c.z)*px+(c.x-b.x)*pz)/det
        const v=((c.z-a.z)*px+(a.x-c.x)*pz)/det
        if(u<0 || v<0 || u+v>1) continue
        const j=iz*n+ix
        const y=c.y+(a.y-c.y)*u+(b.y-c.y)*v
        values[j]=Math.max(values[j],y)
        underside[j]=Math.min(underside[j],y)
      }
    }
  })
  return (x,z,below=false)=>{
    const ix=Math.round((x-ox)/step),iz=Math.round((z-oz)/step)
    if(ix<0||ix>=n||iz<0||iz>=n) return below?Infinity:-Infinity
    return (below?underside:values)[iz*n+ix]
  }
}

export function createFlight(world,pocket) {
  world.group.updateWorldMatrix(true,true)
  const terrain=pocket?[...world.islands,pocket]:world.islands
  const heights = terrain.map(elevationChart)
  let outOfDate=false
  function refresh(){
    if(!outOfDate)return
    heights[terrain.length-1]=elevationChart(pocket)
    outOfDate=false
  }
  let extra
  function shelter(x,z){
    refresh()
    extra??=world.secretIsles.map(elevationChart)
    let h=-Infinity
    for(const sample of heights)h=Math.max(h,sample(x,z))
    for(const sample of extra)h=Math.max(h,sample(x,z))
    return h
  }
  const pos = new Vector3()
  const held = new Set()
  const stick = {x:0,y:0}
  const state = {pos,yaw:0,pitch:0,bank:0,speed:0,course:'haven',guided:true,hover:false,near:null,nearest:'haven',distance:0}
  const approach = new Vector3()
  const detour = []
  const beacons = Object.fromEntries(world.beacons.map(b=>[b.id,b]))
  function lights(){
    clear()
    state.tour=northernPassage()
    state.tour.advance(state,0)
    state.course='observatory';state.guided=true;state.hover=false
    measure()
  }
  function plot(id) {
    state.tour=null
    state.course=id;state.guided=true;state.hover=false
    const b=beacons[id]
    to.copy(pos).sub(b.position).setY(0)
    if(to.lengthSq()<.01) to.set(1,0,1)
    approach.copy(b.position).addScaledVector(to.normalize(), b.radius*.72)
    approach.y+=.75
    detour.length=0
    for(const island of world.islands) {
      const dx=pos.x-island.center.x,dz=pos.z-island.center.z,d=Math.hypot(dx,dz)
      if(pos.y<island.topY-3 && d<island.radius*1.6) {
        const dir=new Vector3(dx,0,dz)
        if(dir.lengthSq()<.01)dir.set(1,0,0)
        const exit=island.center.clone().addScaledVector(dir.normalize(),island.radius*1.72)
        exit.y=pos.y
        detour.push(exit,exit.clone().setY(Math.max(island.topY+12,approach.y+6)))
        break
      }
    }
  }
  function restore(snapshot) {
    state.tour=null
    pos.fromArray(snapshot.pos)
    const floor=floorAt(pos.x,pos.z,pos.y),ceiling=ceilingAt(pos.x,pos.z,pos.y)
    pos.y=clamp(pos.y,floor,ceiling)
    state.yaw=snapshot.yaw;state.pitch=state.bank=0;state.speed=snapshot.speed
    state.course=snapshot.course;state.guided=snapshot.guided;state.hover=snapshot.hover
    clear()
    if(state.guided)plot(state.course)
    measure()
  }
  function stage(position,target,id) {
    state.tour=null
    pos.fromArray(position);state.course=id;state.guided=false;state.hover=false;state.speed=10.5
    state.yaw=Math.atan2(pos.x-target.x,pos.z-target.z);state.pitch=state.bank=0
    clear();measure()
  }
  function launch(id) {
    const b=beacons[id]
    pos.copy(b.position).add(new Vector3(38,1,49))
    state.speed=8;state.pitch=0;state.bank=0;state.near=null
    state.yaw=Math.atan2(pos.x-b.position.x,pos.z-b.position.z)
    clear();plot(id);measure()
  }
  function clear() { held.clear();stick.x=0;stick.y=0 }
  function toggleHover() { state.tour=null;state.guided=false;state.hover=!state.hover }
  function toggleGuide() {
    if(state.guided) {state.tour=null;state.guided=false;state.hover=false}
    else plot(state.course)
  }
  function floorAt(x,z,altitude=Infinity) {
    refresh()
    let h=-59
    for(let i=0;i<heights.length;i++) {
      if(altitude>=terrain[i].topY-3)h=Math.max(h,heights[i](x,z)+2.1)
    }
    for(const rock of world.ambient.islets) {
      if(altitude>=rock.center.y-2 && Math.hypot(x-rock.center.x,z-rock.center.z)<rock.radius)
        h=Math.max(h,rock.center.y+2.0)
    }
    return h
  }
  function ceilingAt(x,z,altitude) {
    let ceiling=Infinity
    for(let i=0;i<heights.length;i++) {
      if(altitude<terrain[i].topY-3)ceiling=Math.min(ceiling,heights[i](x,z,true)-1.5)
    }
    return ceiling
  }
  function measure() {
    let nearest=null, near=null, dist=Infinity, dNear=Infinity
    for (const b of world.beacons) {
      const d=pos.distanceTo(b.position)
      if(d<dist) {dist=d;nearest=b.id}
      if(d<=b.radius+1.7 && d<dNear) {near=b.id;dNear=d}
    }
    state.nearest=nearest;state.near=near;state.distance=pos.distanceTo(beacons[state.course].position)
  }
  function update(dt) {
    const turn=clamp(Number(held.has('KeyD')||held.has('ArrowRight'))-Number(held.has('KeyA')||held.has('ArrowLeft'))+stick.x,-1,1)
    const climb=clamp(Number(held.has('KeyW')||held.has('ArrowUp'))-Number(held.has('KeyS')||held.has('ArrowDown'))+stick.y,-1,1)
    const boost=held.has('ShiftLeft')||held.has('ShiftRight')||held.has('boost')
    if(turn || climb || boost) {state.tour=null;state.guided=false;state.hover=false}
    if(state.tour){
      if(state.tour.advance(state,dt))plot('observatory')
      measure()
      return
    }
    let speed=state.hover?0:boost?25:10.5
    let bank=-turn*.47, pitch=climb*.30, vy=climb*(boost?11:7.6)
    if (state.guided) {
      if(detour.length && pos.distanceTo(detour[0])<1.05)detour.shift()
      const dest=detour[0]||approach
      to.copy(dest).sub(pos)
      const horizontal=Math.hypot(to.x,to.z)
      const heading=Math.atan2(-to.x,-to.z)
      const error=wrap(heading-state.yaw)
      if(horizontal>.4) state.yaw+=clamp(error,-dt*1.65,dt*1.65)
      const rise=detour.length?0:Math.min(10,horizontal*.27)
      vy=clamp((dest.y+rise-pos.y)*1.6,-9,10)
      speed=clamp(horizontal*.92,0,16)*clamp(1-Math.abs(error)*.55,.12,1)
      if(horizontal<.28) speed=0
      bank=clamp(error*1.18,-.45,.45)
      pitch=clamp(vy*.035,-.26,.26)
    } else state.yaw-=turn*dt*(state.speed>19?1.26:1.55)
    state.speed=damp(state.speed,speed,state.guided?4:2.2,dt)
    state.bank=damp(state.bank,bank,4.5,dt)
    state.pitch=damp(state.pitch,pitch,3.8,dt)
    forward.set(-Math.sin(state.yaw),0,-Math.cos(state.yaw))
    const ahead=Math.max(1.5,state.speed*.55)
    const ax=pos.x+forward.x*ahead,az=pos.z+forward.z*ahead
    const minY=Math.max(floorAt(pos.x,pos.z,pos.y),floorAt(ax,az,pos.y))
    const maxY=Math.min(ceilingAt(pos.x,pos.z,pos.y),ceilingAt(ax,az,pos.y))
    pos.addScaledVector(forward,state.speed*dt)
    pos.y+=vy*dt
    if(pos.y<minY) pos.y=damp(pos.y,minY,8,dt)
    if(pos.y>maxY)pos.y=damp(pos.y,maxY,8,dt)
    pos.y=clamp(pos.y,-59,89)
    // A gentle return course keeps open-sky flights within the chart.
    if(!state.guided && (pos.x < -215 || pos.x > 228 || pos.z < -268 || pos.z > 180)) plot(state.nearest)
    measure()
  }
  return {state,held,stick,launch,lights,stage,restore,plot,update,clear,toggleHover,toggleGuide,beacons,floorAt,shelter,rechart(){outOfDate=true}}
}
