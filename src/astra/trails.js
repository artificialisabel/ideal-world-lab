import * as T from 'three/webgpu'
import { courseById } from '../app/courses.js'

function createGate(index) {
  const group=new T.Group(),ring=new T.Group();group.add(ring)
  const dark=new T.MeshStandardMaterial({color:0x4e6862,roughness:.65})
  const gold=new T.MeshStandardMaterial({color:0xe5b05e,roughness:.57,metalness:.18})
  const red=new T.MeshStandardMaterial({color:0xd36540,roughness:.78,side:T.DoubleSide})
  const linen=new T.MeshStandardMaterial({color:0xffe0a0,roughness:.82,side:T.DoubleSide})
  const loop=new T.Mesh(new T.TorusGeometry(1,.023,7,72),gold)
  ring.add(loop)
  // Wrapped joints and silk pennants make the gate legible from either side.
  const flags=[]
  for(let i=0;i<8;i++) {
    const a=i*Math.PI/4
    const joint=new T.Mesh(new T.TorusGeometry(1,.032,7,4,.085),dark)
    joint.rotation.z=a-.043;ring.add(joint)
    if(i%2===0)continue
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.18,0,0,.12,-.24,.075],3));geo.computeVertexNormals()
    const flag=new T.Mesh(geo,i%4===1?red:linen)
    flag.position.set(Math.cos(a),Math.sin(a),0);flag.rotation.z=a-Math.PI/2;ring.add(flag)
    flags.push(flag)
  }
  const bead=new T.Mesh(new T.OctahedronGeometry(.096),red)
  bead.position.y=1.12;group.add(bead)
  group.visible=false
  function accent(active) {
    gold.color.setHex(active?0xefab46:0xaeb8a1);red.color.setHex(active?0xcb5635:0x8eaa99)
    loop.material.emissive.setHex(active?0x7b4a16:0);loop.material.emissiveIntensity=active?.25:0
    bead.visible=active
  }
  function animate(t) {
    flags.forEach((f,i)=>{f.rotation.x=.1+Math.sin(t*3.7+i+index)*.30})
    bead.rotation.y=t*1.3
  }
  return {group,accent,animate}
}

export function createTrails(scene,onGate,onFinish) {
  const gates=Array.from({length:3},(_,i)=>createGate(i))
  for(const g of gates)scene.add(g.group)
  const prev=new T.Vector3(),segment=new T.Vector3(),relative=new T.Vector3(),intersection=new T.Vector3()
  let active=null
  function layout() {
    gates.forEach((visual,i)=>{
      const gate=active?.points[active.index+i]
      visual.group.visible=!!gate
      if(!gate)return
      visual.group.position.copy(gate.position);visual.group.scale.setScalar(active.course.radius)
      visual.group.quaternion.setFromUnitVectors(zAxis,gate.normal);visual.accent(i===0)
    })
  }
  const zAxis=new T.Vector3(0,0,1)
  function start(id) {
    const course=courseById[id],startPos=new T.Vector3(...course.start)
    const centers=course.gates.map(p=>new T.Vector3(...p))
    const points=centers.map((position,i)=>{
      const before=i===0?startPos:centers[i-1],after=centers[i+1]||position
      return {position,normal:new T.Vector3().subVectors(after,before).normalize()}
    })
    active={course,points,index:0,time:0};prev.copy(startPos);layout()
    return active
  }
  function stop(){active=null;layout()}
  function update(dt,t,pos) {
    if(!active)return
    active.time+=dt;gates.forEach(g=>{if(g.group.visible)g.animate(t)})
    const gate=active.points[active.index]
    const from=relative.subVectors(prev,gate.position).dot(gate.normal)
    const to=relative.subVectors(pos,gate.position).dot(gate.normal)
    let through=pos.distanceToSquared(gate.position)<1.1
    if(from*to<=0 && Math.abs(from-to)>.0001) {
      intersection.copy(prev).addScaledVector(segment.subVectors(pos,prev),from/(from-to))
      through ||= intersection.distanceToSquared(gate.position)<=active.course.radius**2
    }
    prev.copy(pos)
    if(!through)return
    active.index++
    if(active.index===active.points.length) {
      const {course,time}=active;stop();onFinish(course,time)
    } else {layout();onGate(active)}
  }
  return {start,stop,update,get active(){return active},get target(){return active?.points[active.index].position}}
}
