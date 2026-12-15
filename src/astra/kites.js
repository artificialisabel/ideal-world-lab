import * as T from 'three/webgpu'
import { createNavigator } from './navigator.js'
import { makeKitePaper, patterns } from './kite-paper.js'
import { makeFlight } from '../app/kite-motion.js'

const vec=()=>new T.Vector3()
const up=new T.Vector3(0,1,0)
const clamp=T.MathUtils.clamp
function painted(color) {
  return new T.MeshBasicMaterial({color,side:T.DoubleSide,toneMapped:false})
}
function cord(parent,count,radius,color) {
  const parts=new T.InstancedMesh(new T.CylinderGeometry(radius,radius,1,5),painted(color),count)
  parts.frustumCulled=false
  parent.add(parts)
  const end=vec(),link=new T.Object3D()
  return (points)=>{
    for(let i=0;i<count;i++){
      const a=points[i],b=points[i+1]
      end.subVectors(b,a)
      link.position.lerpVectors(a,b,.5)
      link.scale.y=end.length()+.005
      link.quaternion.setFromUnitVectors(up,end.normalize())
      link.updateMatrix()
      parts.setMatrixAt(i,link.matrix)
    }
    parts.instanceMatrix.needsUpdate=true
  }
}

// A ribbon of short links. The upper end follows the paper, the other
// points retain their momentum until tension travels down the tail.
function streamer(group,kit) {
  const n=21
  const pos=Array.from({length:n+1},vec),before=pos.map(vec)
  const delta=vec(),last=vec()
  const draw=cord(group,n,.023,0xdb5e39)
  const ties=[],colored=painted(0xff7340),pale=painted(0xffedac)
  const cloth=new T.ConeGeometry(.127,.26,4)
  for(let i=0;i<5;i++){
    const bow=new T.Group()
    for(const side of [-1,1]){
      const wing=new T.Mesh(cloth,i%2?colored:pale)
      wing.rotation.z=side*Math.PI/2
      wing.position.x=side*.13
      bow.add(wing)
    }
    const lantern=new T.Group()
    lantern.add(new T.Mesh(new T.IcosahedronGeometry(.145,1),painted(0xffdc6f)),kit.halo(0xff9d22,1.18,.9))
    bow.add(lantern)
    ties.push({bow,lantern})
    group.add(bow)
  }
  let primed=false
  function update(anchor,dt,t,score,wind,camera,scale){
    const length=.19*scale
    if(!primed || pos[0].distanceTo(anchor)>3){
      for(let i=0;i<=n;i++){
        pos[i].copy(anchor).addScaledVector(up,-length*i)
        before[i].copy(pos[i])
      }
      primed=true
    }
    const steps=Math.max(1,Math.ceil(dt/.016))
    const h=dt/steps
    for(let q=0;q<steps;q++){
      pos[0].lerp(anchor,1/(steps-q))
      for(let i=1;i<=n;i++){
        const p=pos[i]
        last.copy(p)
        delta.subVectors(p,before[i]).multiplyScalar(Math.exp(-h*3.2))
        p.add(delta).addScaledVector(wind,h*h*4)
        p.y-=h*h*8
        p.x+=Math.sin(3*t-i*.38)*h*h*6
        before[i].copy(last)
      }
      for(let loop=0;loop<9;loop++)for(let i=1;i<=n;i++){
        delta.subVectors(pos[i],pos[i-1])
        delta.multiplyScalar((1-length/Math.max(.0001,delta.length()))*(i===1?1:.5))
        pos[i].sub(delta)
        if(i>1)pos[i-1].add(delta)
      }
    }
    for(let i=0;i<5;i++){
      const {bow,lantern}=ties[i]
      bow.position.copy(pos[i*4+4])
      bow.quaternion.copy(camera.quaternion)
      bow.rotateZ(.34*Math.sin(3*t-i))
      bow.scale.setScalar(scale)
      lantern.visible=i<score
    }
    draw(pos)
  }
  return {update,reset(){primed=false}}
}

function makeSpark(kit) {
  const ring=new T.Group()
  // A folded eight-point star with a dark rim stays visible on bright clouds.
  const outline=new T.Shape()
  for(let i=0;i<16;i++){
    const r=i%2?.23:i%4===0?.70:.45
    const x=Math.cos(i*Math.PI/8)*r,y=Math.sin(i*Math.PI/8)*r
    if(i)outline.lineTo(x,y)
    else outline.moveTo(x,y)
  }
  outline.closePath()
  const star=new T.ShapeGeometry(outline)
  for(const [color,size,z] of [[0xa44920,1.09,0],[0xffbc21,1,.02],[0xfff9c8,.69,.04]]) {
    const m=new T.Mesh(star,painted(color))
    m.scale.setScalar(size)
    m.position.z=z
    ring.add(m)
  }
  const edge=new T.Mesh(new T.TorusGeometry(.85,.024,5,54),painted(0xfff9ce))
  ring.add(edge,kit.halo(0xffc531,2.6,.5))
  return ring
}

function makeLetter() {
  const model=new T.Group()
  const paper=new T.Mesh(new T.BoxGeometry(.72,.49,.022),painted(0xfff1c6))
  const fold=new T.BufferGeometry()
  fold.setAttribute('position',new T.Float32BufferAttribute([-.36,.245,.017,.36,.245,.017,0,-.04,.022],3))
  const seal=new T.Mesh(new T.CircleGeometry(.062,10),painted(0xb9442b))
  seal.position.set(0,-.025,.03)
  model.add(paper,new T.Mesh(fold,painted(0xf6be70)),seal)
  return model
}

export function createKiteField(world,scene,sky,shoreAvatar,plane,reduced) {
  const group=new T.Group()
  group.name='Windward lantern kite'
  scene.add(group)
  group.visible=false
  const camera=new T.PerspectiveCamera(60,1,.06,850)
  const mill=world.islands.find(i=>i.id==='mill')
  const anchor=mill.center.clone().add(new T.Vector3(-19,0,13))
  anchor.y=mill.heightAt(anchor.x,anchor.z)
  const wind=new T.Vector3(-.51,0,.86).normalize()
  const side=vec().crossVectors(wind,up)
  const pilot=createNavigator()
  pilot.group.position.copy(anchor)
  pilot.group.rotation.y=Math.atan2(-wind.x,-wind.z)
  pilot.group.visible=true
  const reel=new T.Mesh(new T.CylinderGeometry(.12,.12,.24,10),painted(0xffb850))
  reel.rotation.z=Math.PI/2
  reel.position.set(.08,-.4,0)
  pilot.hand.add(reel)
  const light=new T.PointLight(0xffdb89,4.2,6,1.75)
  light.position.copy(anchor).addScaledVector(wind,-1.24)
  light.position.y+=2.8
  const {sail,setPattern}=makeKitePaper()
  const tail=streamer(group,world.kit)
  const spark=makeSpark(world.kit)
  const letter=makeLetter(), incoming=vec(), pin=vec()
  group.add(pilot.group,sail,spark,light,letter)
  const line=cord(group,18,.012,0xfff3c9)
  const points=Array.from({length:19},vec)
  const origin=vec(),end=vec(),ray=vec(),offset=vec()
  let t=0,flight,previous,pattern=0,touch,finish,onMail
  let mail='waiting', mailTime=0, range=10.6
  function resize(aspect){
    camera.aspect=aspect
    const angle=aspect<.9?.91:1.04
    wind.set(-Math.cos(angle),0,Math.sin(angle))
    side.crossVectors(wind,up)
    pilot.group.rotation.y=Math.atan2(-wind.x,-wind.z)
    camera.position.copy(anchor).addScaledVector(wind,-5.3).addScaledVector(side,Math.min(1.25,aspect*.86))
    camera.position.y+=1.40
    camera.lookAt(offset.copy(camera.position).add(wind).addScaledVector(up,.24))
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function onString(target,x,y,distance){
    ray.set(2*x-1,1-2*y,.5).unproject(camera).sub(camera.position).normalize()
    offset.subVectors(origin,camera.position)
    const d=offset.dot(ray)
    const travel=d+Math.sqrt(Math.max(0,d*d+distance*distance-offset.lengthSq()))
    target.copy(camera.position).addScaledVector(ray,travel)
  }
  function open({art,onScore,onMove,onLetter}){
    mail='waiting'
    mailTime=0
    range=10.6
    onMail=onLetter
    letter.visible=false
    previous={plane:plane.visible,walker:shoreAvatar.visible,sky:sky.preset}
    plane.visible=shoreAvatar.visible=false
    group.visible=true
    touch=onMove
    finish=onScore
    flight=makeFlight(reduced)
    tail.reset()
    choose(art)
  }
  function choose(index){
    pattern=index
    setPattern(index)
    pilot.setScarf(patterns[index][5])
  }
  function close(){
    group.visible=false
    plane.visible=previous.plane
    shoreAvatar.visible=previous.walker
    sky.applySky(previous.sky)
    touch=finish=onMail=null
  }
  function deliver(dt,high,scale) {
    if(mail==='waiting' && high) {
      mail='falling'
      onString(incoming,1.12,-.08,9)
    }
    if(mail==='waiting' || mail==='gone')return
    letter.visible=true
    mailTime+=dt
    const catchTime=reduced?.05:1.8
    if(mail==='falling' && mailTime>=catchTime) {
      mail='caught'
      onMail()
    }
    if(mail==='released') {
      const u=Math.min(1,mailTime/(reduced?.1:2.4))
      letter.position.copy(pin).addScaledVector(wind,u*12).addScaledVector(up,u*17)
      letter.position.addScaledVector(side,2*Math.sin(5*u)*u)
      if(u===1){letter.visible=false;mail='gone'}
    } else {
      const p=points[8]
      const u=Math.min(1,mailTime/catchTime)
      letter.position.lerpVectors(incoming,p,u*(2-u))
      letter.position.addScaledVector(side,.36*Math.sin(9*u)*(1-u))
      letter.position.y+=.16*Math.sin(Math.PI*u)
      pin.copy(letter.position)
    }
    letter.quaternion.copy(camera.quaternion)
    const spin=mail==='caught'?.11:.51
    letter.rotateZ(-.16+spin*Math.sin(t*4.7))
    letter.rotateY(spin*Math.cos(t*5.2))
    letter.scale.setScalar(scale)
  }
  function release() {
    if(mail!=='caught')return
    mail='released'
    mailTime=0
    flight.steer(.53,.19)
  }
  function draw(renderer,dt,width,height,elapsed){
    t+=dt
    const aspect=width/height, scale=clamp(aspect*1.18,.59,1)
    if(camera.aspect!==aspect || camera.position.lengthSq()===0)resize(aspect)
    touch(flight,dt,aspect)
    const caught=flight.update(dt,aspect)
    const {travel,goal,score,age}=flight
    pilot.update(dt,t,0)
    pilot.holdString((.5-travel.x)*1.7,.65-travel.y)
    reel.getWorldPosition(origin)
    const extended=mail==='released'||mail==='gone'
    range=T.MathUtils.damp(range,extended ? 16 : 10.6,2.4,dt)
    onString(sail.position,travel.x,travel.y,range)
    sail.quaternion.copy(camera.quaternion)
    sail.rotateY((.5-travel.x)*.95)
    sail.rotateX(-.23+.1*Math.sin(t*2))
    sail.rotateZ(clamp(-travel.vx*.44,-.65,.65)+.10*Math.sin(t*2.8))
    sail.scale.setScalar(scale)
    sail.localToWorld(end.set(0,-1.49,-.06))
    tail.update(end,dt,t,score,wind,camera,scale)
    sail.localToWorld(end.set(0,.12,.14))
    for(let i=0;i<points.length;i++){
      const u=i/(points.length-1)
      const p=points[i].lerpVectors(origin,end,u)
      p.y-=.44*u*(1-u)
      p.addScaledVector(side,.15*Math.sin(t*1.8+u*3)*u*(1-u))
    }
    line(points)
    deliver(dt,travel.y<.285 || score===5,scale)
    spark.visible=score<5&&!caught
    if(spark.visible){
      onString(spark.position,goal.x,goal.y,range+.20)
      spark.quaternion.copy(camera.quaternion)
      spark.rotateZ(.22*Math.sin(t*1.53))
      spark.scale.setScalar(scale*Math.min(1,age*4)*(.95+.08*Math.sin(4*t)))
    }
    if(caught)finish(score)
    world.folk.setListening(false)
    world.update(dt,elapsed)
    sky.lightAt(anchor)
    sky.update(elapsed,camera)
    renderer.render(scene,camera)
  }
  return {open,close,draw,camera,choose,release,get active(){return group.visible},
    get name(){return patterns[pattern][0]},restart(){flight.restart()},
    steer(x,y){flight.steer(x,y)},light(){sky.applySky((sky.preset+1)%3);return sky.preset}}
}
