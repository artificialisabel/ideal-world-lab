import * as T from 'three/webgpu'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { places } from '../app/places.js'

const pauseAtPort = 12
const cruiseSpeed = 7.6
const up = new T.Vector3(0, 1, 0)
const skyways = {
  haven: [[8, 18, 55], [-46, 26, 35]],
  orchard: [[-118, 34, -45], [-100, 42, -114], [-46, 46, -176], [34, 43, -187]],
  archive: [[65, 39, -112], [69, 34, -86]],
  mill: [[158, 27, -91], [150, 37, -36]],
  observatory: [[148, 43, 13], [148, 40, 82], [76, 32, 91], [48, 20, 64]],
}

function makeVessel() {
  const group = new T.Group()
  group.name = 'The Wayfarer, public sky ferry'
  const batches = new Map()
  const ink = 0x315856, jade = 0x44867b, wood = 0xae794c, cream = 0xffebbe
  const gold = 0xe6a343, red = 0xc4573e, dark = 0x594538
  const matrix = new T.Matrix4(), quat = new T.Quaternion()
  function part(geometry, shade, x=0, y=0, z=0, rx=0, ry=0, rz=0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    quat.setFromEuler(new T.Euler(rx,ry,rz))
    matrix.makeRotationFromQuaternion(quat).setPosition(x,y,z)
    g.applyMatrix4(matrix)
    g.deleteAttribute('uv')
    if (!batches.has(shade)) batches.set(shade, [])
    batches.get(shade).push(g)
  }
  function box(x,y,z,w,h,l,c) {
    part(new T.BoxGeometry(w,h,l),c,x,y,z)
  }
  function ball(x,y,z,w,h,l,c) {
    part(new T.SphereGeometry(1,12,8).scale(w,h,l),c,x,y,z)
  }
  function rod(a,b,r,c) {
    const start = new T.Vector3(...a), end = new T.Vector3(...b)
    const axis = end.clone().sub(start)
    const g = new T.CylinderGeometry(r,r,axis.length(),6)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,axis.normalize()))
    const mid = start.lerp(end,.5)
    part(g,c,mid.x,mid.y,mid.z)
  }

  // Each transverse frame has a narrow keel, rounded bilge and broad gunwale.
  const ribs = [[-4.65,.09,.44],[-4.0,.84,.23],[-3.1,1.43,.09],[-1.8,1.58,0],
    [1.7,1.58,0],[3.0,1.41,.06],[3.9,1.01,.20],[4.25,.53,.32]]
  function hullPoint([z,width,rise], s, side) {
    const [x,y] = [[.04,-.65],[.66,-.43],[.92,-.10],[1,.08],[1,.24],[.96,.37]][s]
    return [x*width*side,y+rise,z]
  }
  function quad(a,b,c,d,shade) {
    const g = new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3))
    g.computeVertexNormals()
    part(g,shade)
  }
  for(let j=1;j<ribs.length;j++) {
    for(const side of [-1,1]) {
      for(let s=0;s<5;s++) {
        const face=[hullPoint(ribs[j-1],s,side),hullPoint(ribs[j],s,side),
          hullPoint(ribs[j],s+1,side),hullPoint(ribs[j-1],s+1,side)]
        quad(...(side===1?face.reverse():face),[ink,jade,jade,cream,ink][s])
      }
    }
    const a=ribs[j-1],b=ribs[j]
    quad(hullPoint(a,5,-1),hullPoint(b,5,-1),hullPoint(b,5,1),hullPoint(a,5,1),wood)
  }
  for(const rib of [ribs[0],ribs.at(-1)]){
    for(let s=0;s<5;s++)quad(hullPoint(rib,s,-1),hullPoint(rib,s,1),hullPoint(rib,s+1,1),hullPoint(rib,s+1,-1),[ink,jade,jade,cream,ink][s])
  }
  for(const [z,w,rise] of ribs.slice(1,-1)) {
    for(const s of [-1,1]) {
      rod([s*w*.96,.35+rise,z],[s*w*.96,1.04+rise,z],.038,cream)
    }
  }
  for(const side of [-1,1]) {
    for(let i=1;i<ribs.length;i++) {
      const [az,aw,ah]=ribs[i-1],[bz,bw,bh]=ribs[i]
      rod([aw*.96*side,1.04+ah,az],[bw*.96*side,1.04+bh,bz],.055,ink)
    }
  }
  for(const z of [-1.65,.4,2.15]) {
    box(0,.76,z,2.53,.11,.56,wood)
    box(0,1.04,z+.22,2.53,.39,.11,ink)
    for(const x of [-.92,.92])box(x,.58,z,.12,.35,.40,dark)
  }
  // Residents ride the same circuit as the visitor.
  for(const [x,z,coat,skin,hair] of [[-.68,-1.65,red,0xb57753,dark],
    [.63,.4,0x657da0,0xd3a17b,0x613d30],[-.71,2.15,0xead298,0x91674f,0x493a35]]) {
    ball(x,1.11,z,.24,.31,.21,coat)
    ball(x,1.54,z-.025,.21,.24,.20,skin)
    ball(x,1.67,z,.22,.14,.205,hair)
    for(const side of [-1,1]){ball(x+side*.085,1.54,z-.202,.025,.027,.016,dark);box(x+side*.105,.74,z-.24,.16,.13,.37,dark)}
  }
  // The gas envelope is sewn from long strips of sun-colored sailcloth.
  const count=24, rings=18
  function envelope(t,a) {
    const sin=Math.sin(t)
    return [Math.cos(a)*sin*2.2,4.56+Math.sin(a)*sin*2.12,Math.cos(t)*6.43]
  }
  for(let j=0;j<rings;j++)for(let i=0;i<count;i++){
    const t=j*Math.PI/rings,next=(j+1)*Math.PI/rings,a=i*Math.PI*2/count,b=(i+1)*Math.PI*2/count
    const shade=j===1||j===16?jade:j===2||j===15?cream:(i%8<2?0xe7aa55:i%8===2||i%8===7?0xf0c178:0xffda99)
    quad(envelope(t,a),envelope(t,b),envelope(next,b),envelope(next,a),shade)
  }
  for(const side of [-1,1])for(const z of [-2.75,2.75]){
    rod([side*1.30,.56,z],[side*1.78,3.69,z],.034,dark)
    rod([side*1.30,.56,z],[side*1.9,3.88,z*-0.19],.027,dark)
  }
  // Vertical tail, horizontal stabilizers and two electric screw propellers.
  const tail = new T.Shape()
  tail.moveTo(4.35,4.95);tail.lineTo(5.85,6.65);tail.quadraticCurveTo(6.56,6.77,6.71,6.42)
  tail.lineTo(6.57,4.50);tail.closePath()
  part(new T.ExtrudeGeometry(tail,{depth:.08,bevelEnabled:false}).rotateY(-Math.PI/2),jade)
  for(const s of [-1,1]) {
    ball(s*1.42,4.42,5.17,1.63,.13,.78,jade)
    box(s*1.6,1.20,2.72,.94,.14,.22,ink)
    ball(s*2.04,1.24,2.75,.33,.32,.67,gold)
  }
  for(const [shade,list] of batches) {
    const material=new T.MeshStandardMaterial({color:shade,roughness:.79,side:T.DoubleSide})
    const mesh=new T.Mesh(mergeGeometries(list),material)
    mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
  }
  const screws=[]
  for(const x of [-2.04,2.04]) {
    const rotor=new T.Group()
    const blade=new T.Mesh(new T.SphereGeometry(1,8,5),new T.MeshStandardMaterial({color:wood}))
    blade.scale.set(.15,.89,.06);rotor.add(blade)
    const cap=new T.Mesh(new T.SphereGeometry(.13,10,6),new T.MeshStandardMaterial({color:gold}));rotor.add(cap)
    rotor.position.set(x,1.24,3.38);group.add(rotor);screws.push(rotor)
  }
  const paper=document.createElement('canvas');paper.width=512;paper.height=96
  const ctx=paper.getContext('2d')
  ctx.fillStyle='#265b55';ctx.fillRect(0,0,512,96);ctx.strokeStyle='#e8c68a';ctx.lineWidth=4;ctx.strokeRect(5,5,502,86)
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff1ce';ctx.font='600 49px Georgia, serif';ctx.fillText('W A Y F A R E R',256,50)
  const texture=new T.CanvasTexture(paper);texture.colorSpace=T.SRGBColorSpace
  const enamel=new T.MeshStandardMaterial({map:texture,roughness:.75})
  for(const s of [-1,1]){
    const sign=new T.Mesh(new T.PlaneGeometry(3.18,.6),enamel)
    sign.position.set(s*1.61,.43,.17);sign.rotation.y=s*Math.PI/2;group.add(sign)
  }
  return {group,screws}
}

export function createFerry(world,scene) {
  const {group,screws}=makeVessel()
  scene.add(group)
  const ports=places.map(place=>{
    const pad=world.landingPads.find(p=>p.id===place.id).position
    const out=new T.Vector3(pad.x-place.x,0,pad.z-place.z).normalize()
    const tangent=new T.Vector3(-out.z,0,out.x)
    const berth=pad.clone().addScaledVector(out,6.8);berth.y+=.45
    return {id:place.id,center:new T.Vector3(place.x,place.y,place.z),berth,out,tangent}
  })
  const corridor=(port,side,along,away,lift)=>{
    const point=port.berth.clone().addScaledVector(port.tangent,side*along).addScaledVector(port.out,away)
    point.y+=port.id==='haven'&&side===-1?lift*2.1:lift
    return point
  }
  const routes=ports.map((port,i)=>{
    const next=ports[(i+1)%ports.length]
    const path=new T.CatmullRomCurve3([
      port.berth,corridor(port,1,9,1.3,2),corridor(port,1,16,5.8,8),
      ...skyways[port.id].map(p=>new T.Vector3(...p)),
      corridor(next,-1,16,5.8,8),corridor(next,-1,9,1.3,2),next.berth
    ])
    return {path,seconds:Math.max(15,path.getLength()/cruiseSpeed)}
  })
  const direction=new T.Vector3(),ahead=new T.Vector3(),deckEye=new T.Vector3(0,1.92,-2.54),scenery=new T.Vector3()
  let stop=1,clock=3,underway=false,deck=false,angle=.56,elevation=.22,distance=1,spin=0
  const state={from:'',to:'',docked:true,progress:0,remaining:0,position:group.position}
  function frame(t){
    const part=routes[stop]
    const progress=underway?Math.min(1,clock/part.seconds):0
    // Ease away from both piers while keeping constant speed through the middle.
    const ramp=.15
    const travel=progress<ramp?progress*progress/(2*ramp*(1-ramp)):
      progress>1-ramp?1-(1-progress)**2/(2*ramp*(1-ramp)):(progress-ramp/2)/(1-ramp)
    part.path.getPointAt(travel,group.position)
    part.path.getTangentAt(travel,direction)
    if(!underway)direction.copy(ports[stop].tangent)
    group.position.y+=Math.sin(t*1.2)*.055
    group.rotation.set(underway?direction.y*.16:0,Math.atan2(-direction.x,-direction.z),Math.sin(t*.75)*.018,'YXZ')
    const viewBlend=T.MathUtils.smoothstep(progress,.24,.81)
    scenery.lerpVectors(ports[stop].center,ports[(stop+1)%ports.length].center,viewBlend)
    state.from=ports[stop].id;state.to=ports[(stop+1)%ports.length].id;state.docked=!underway
    state.progress=progress;state.remaining=Math.max(0,(underway?part.seconds:pauseAtPort)-clock)
  }
  function nextPort() {stop=(stop+1)%ports.length;clock=0;underway=false;frame(0)}
  function update(dt,t) {
    clock+=dt
    if(!underway&&clock>=pauseAtPort){clock-=pauseAtPort;underway=true}
    if(underway&&clock>=routes[stop].seconds){clock-=routes[stop].seconds;stop=(stop+1)%ports.length;underway=false}
    spin+=dt*(underway?21:3)
    for(const screw of screws)screw.rotation.z=spin
    frame(t)
  }
  function board(id) {
    stop=Math.max(0,ports.findIndex(p=>p.id===id));clock=pauseAtPort-4
    underway=false;deck=false;angle=.56;elevation=.22;distance=1;frame(0)
  }
  function cameraView(camera,portrait) {
    const base=group.position
    if(deck) {
      group.updateWorldMatrix(true,false)
      camera.position.copy(deckEye).applyMatrix4(group.matrixWorld)
      ahead.set(Math.sin(angle),Math.tan(elevation),-Math.cos(angle)).multiplyScalar(18)
      ahead.add(deckEye).applyMatrix4(group.matrixWorld)
    }else {
      const heading=Math.atan2(base.x-scenery.x,base.z-scenery.z)+angle-.45
      const boom=(portrait?24:17.5)*distance,horizontal=Math.cos(elevation)*boom
      camera.position.set(base.x+Math.sin(heading)*horizontal,base.y+2.2+boom*Math.sin(elevation),base.z+Math.cos(heading)*horizontal)
      ahead.copy(base);ahead.y+=2.3
    }
    camera.up.copy(up);camera.lookAt(ahead)
  }
  function orbit(dx,dy) {
    angle-=dx*.006
    elevation=T.MathUtils.clamp(elevation+dy*.004,deck?-.65:-.06,deck?.85:1.15)
  }
  function zoom(factor){distance=T.MathUtils.clamp(distance*factor,.75,2.3)}
  function switchView(){deck=!deck;angle=deck?0:.56;elevation=deck?.03:.22;return deck}
  function snapshot() {
    return {mode:'ferry',island:ports[stop].id,clock,underway,deck,angle,elevation,distance}
  }
  function restore(saved) {
    board(saved.island)
    underway=saved.underway;clock=Math.min(saved.clock,underway?routes[stop].seconds:pauseAtPort)
    deck=saved.deck;angle=saved.angle;elevation=saved.elevation;distance=saved.distance
    frame(0)
  }
  function depart(){if(!underway){clock=pauseAtPort;update(0,0)}}
  frame(0)
  return {group,state,board,update,orbit,zoom,switchView,cameraView,nextPort,depart,snapshot,restore}
}
