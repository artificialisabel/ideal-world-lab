import * as T from 'three/webgpu'

// A small crystal printed on a translucent halo. Seen from further away,
// the six arms blend into one soft speck.
function crystal(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=64
  const c=canvas.getContext('2d')
  c.translate(32,32)
  const halo=c.createRadialGradient(0,0,1,0,0,32)
  halo.addColorStop(0,'#ffffff')
  halo.addColorStop(.52,'#ffffffac')
  halo.addColorStop(1,'#ffffff00')
  c.fillStyle=halo
  c.fillRect(-32,-32,64,64)
  c.lineWidth=4
  c.lineCap='round'
  c.strokeStyle='white'
  for(let i=0;i<6;i++){
    c.rotate(Math.PI/3)
    c.beginPath()
    c.moveTo(0,0);c.lineTo(0,26)
    c.moveTo(-6,19);c.lineTo(0,12);c.lineTo(6,19)
    c.stroke()
  }
  return new T.CanvasTexture(canvas)
}

export function wrapSnow(offset,span){
  return offset-span*Math.floor(offset/span+.5)
}

export function createFlurries(scene,shelter,reduced) {
  let seed=11373
  const random=()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
  const flakes=Array.from({length:3400},(_,i)=>{
    const close=i%5===0
    const span=close?19:62
    return {
      x:random()*span,y:random()*span,z:random()*span,span,
      phase:random()*6.28,rate:.65+random()*.71,
      drift:random()*.56+.5,
      size:(.48+random()**2*1.12)*(close?.068:.124),
    }
  })
  const material=new T.MeshBasicMaterial({
    map:crystal(),transparent:true,depthWrite:false,toneMapped:false,fog:false,
  })
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(),material,flakes.length)
  mesh.name='Winter · drifting crystals'
  // Keep the default usage. For large instance counts the node renderer
  // copies the version into its interleaved buffer on needsUpdate only
  // with this path. DynamicDrawUsage left flakes at the initial camera.
  mesh.renderOrder=4
  mesh.frustumCulled=mesh.visible=false
  scene.add(mesh)
  const pos=new T.Vector3(),look=new T.Vector3(),obj=new T.Object3D()
  const smooth=T.MathUtils.smoothstep
  let time=0,last=0
  function draw(camera,elapsed,level,lightweight) {
    time+=T.MathUtils.clamp(elapsed-last,0,.1)*(reduced?.27:1)
    last=elapsed
    mesh.visible=level>.001
    if(!mesh.visible)return
    const max=(lightweight?1650:flakes.length)*(reduced?.49:1)
    const wind=.68*time+.8*Math.sin(time*.43)
    const eye=camera.position
    camera.getWorldDirection(look)
    const width=Math.tan(T.MathUtils.degToRad(camera.fov)*.5)
    // Only reject what is safely outside the lens, including a shifted
    // film gate in the opening tableau and the close-up workshop views.
    const limit=camera.view?.enabled ? .15 : 1/Math.sqrt(1+width*width*(2+camera.aspect**2))
    let n=0
    for(let i=0;i<max;i++){
      const f=flakes[i]
      const p=f.phase+time*f.rate*1.42
      pos.set(
        wrapSnow(f.x+wind*f.drift+Math.sin(p)*.48-eye.x,f.span),
        wrapSnow(f.y-time*f.rate*1.15-eye.y,f.span),
        wrapSnow(f.z+.32*time*f.drift+Math.cos(p*.69)*.41-eye.z,f.span),
      )
      const d=pos.length()
      if(d>f.span*.49 || d<.68 || pos.dot(look)<d*limit-.18)continue
      pos.add(eye)
      const height=shelter(pos.x,pos.z)
      if(pos.y<height)continue
      const size=f.size*smooth(d,.68,2.65)*(1-smooth(d,f.span*.38,f.span*.49))*
        (.84+.16*Math.sin(p*2))*Math.min(1,width*2)*smooth(pos.y-height,0,.36)
      obj.position.copy(pos)
      obj.quaternion.copy(camera.quaternion)
      obj.rotateZ(p*.72)
      obj.scale.set(size,size,1)
      obj.updateMatrix()
      mesh.setMatrixAt(n++,obj.matrix)
    }
    mesh.count=n
    mesh.instanceMatrix.needsUpdate=true
    material.opacity=level*.96
  }
  return {draw}
}
