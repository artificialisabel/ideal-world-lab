import * as T from 'three/webgpu'

// An eight takes two bars in 4/4 at 60 bpm. Both halves meet at the
// centre, so a skater can enter from the path without a jump in position.
export function figureEight(beat,pond){
  const a=beat*Math.PI/4
  const span=pond.radius*.46
  const dx=Math.cos(a),dz=Math.cos(2*a)
  return {
    x:pond.center.x+span*Math.sin(a),z:pond.center.z+.5*span*Math.sin(2*a),
    yaw:Math.atan2(-dx,-dz),
    speed:Math.hypot(dx,dz)*span*Math.PI/4,
  }
}

// Keep the glide short enough for the small pond. Integrate linear drag
// analytically so a slow frame gives the same stopping distance.
export function glide(velocity,targetX,targetZ,dt){
  const drag=(targetX||targetZ)?5.8:2.1
  const k=1-Math.exp(-drag*dt)
  const x=targetX*dt+(velocity.x-targetX)*k/drag
  const z=targetZ*dt+(velocity.z-targetZ)*k/drag
  velocity.x+=(targetX-velocity.x)*k
  velocity.z+=(targetZ-velocity.z)*k
  return {x,z}
}

// Two thin, tapering grooves. Use the actual positions of both boots so
// a lifted foot leaves a gap, and leave old tracks behind as the ice clears.
export function bladeMarks(scene,blades) {
  const capacity=384,buffer=new Float32Array(capacity*18),colors=new Float32Array(capacity*24)
  const birth=new Float32Array(capacity).fill(-100)
  colors.fill(1)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(buffer,3).setUsage(T.DynamicDrawUsage))
  geo.setAttribute('color',new T.BufferAttribute(colors,4).setUsage(T.DynamicDrawUsage))
  const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false})
  const tracks=new T.Mesh(geo,mat)
  tracks.name='Silver tracery'
  tracks.renderOrder=2
  mat.forceSinglePass=true
  tracks.frustumCulled=tracks.visible=false
  scene.add(tracks)
  const here=new T.Vector3()
  const last=blades.map(()=>new T.Vector3())
  let index=0,stamp=-100,linked=false
  function draw(pond,onIce,t) {
    if(!pond?.frozen){
      if(tracks.visible){birth.fill(-100);stamp=-100}
      tracks.visible=linked=false
      return
    }
    const y=pond.center.y+.018
    if(onIce)blades.forEach((blade,i)=>{
      blade.getWorldPosition(here)
      const p=last[i],dx=here.x-p.x,dz=here.z-p.z,d=Math.hypot(dx,dz)
      if(linked&&d<.048)return
      if(linked&&d<.7&&here.y<y+.15&&p.y<y+.15){
        const x=.029*dz/d,z=-.029*dx/d
        buffer.set([p.x-x,y,p.z-z, p.x+x,y,p.z+z, here.x+x,y,here.z+z,
                    p.x-x,y,p.z-z, here.x+x,y,here.z+z, here.x-x,y,here.z-z],index*18)
        birth[index]=stamp=t
        index=(index+1)%capacity
        geo.attributes.position.needsUpdate=true
      }
      p.copy(here)
    })
    linked=onIce
    tracks.visible=t-stamp<8
    if(!tracks.visible)return
    for(let j=0;j<capacity;j++){
      const alpha=.78*Math.max(0,1-(t-birth[j])/8)
      for(let i=0;i<6;i++)colors[j*24+i*4+3]=alpha
    }
    geo.attributes.color.needsUpdate=true
  }
  return {draw}
}
