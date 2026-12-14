import * as T from 'three/webgpu'

// Two narrow ribbons follow the actual wingtips as the Sunlark banks. Samples
// live in world space, so the old wake keeps its curve after a turn.
export function createWake(scene) {
  const count=32,step=1/26,paths=[]
  const a=new T.Vector3(),b=new T.Vector3(),normal=new T.Vector3(),towardEye=new T.Vector3()
  for(const side of [-1,1]) {
    const geom=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(new Float32Array(count*6),3)
    const color=new Float32Array(count*8),indices=[]
    for(let i=0;i<count;i++){
      const alpha=Math.sin(i/(count-1)*Math.PI)**.68
      for(let j=0;j<2;j++)color.set([.91,.96,.88,alpha],i*8+j*4)
      if(i<count-1){const k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2)}
    }
    const normals=new Float32Array(count*6)
    for(let i=1;i<normals.length;i+=3)normals[i]=1
    geom.setAttribute('normal',new T.BufferAttribute(normals,3))
    geom.setAttribute('position',pos);geom.setAttribute('color',new T.BufferAttribute(color,4));geom.setIndex(indices)
    const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.47,side:T.DoubleSide,depthWrite:false})
    const mesh=new T.Mesh(geom,mat);mesh.frustumCulled=false;mesh.renderOrder=2;mesh.visible=false;scene.add(mesh)
    paths.push({side,points:Array.from({length:count},()=>new T.Vector3()),pos,mesh})
  }
  let timer=0,ready=false
  function clear(){ready=false;timer=0;paths.forEach(p=>p.mesh.visible=false)}
  function update(dt,plane,camera,speed){
    if(speed<4){clear();return}
    timer+=dt
    plane.updateWorldMatrix(true,false)
    const sample=timer>=step
    if(sample)timer%=step
    for(const path of paths){
      const tip=a.set(path.side*3.78,.87,.16).applyMatrix4(plane.matrixWorld)
      if(!ready)path.points.forEach(p=>p.copy(tip))
      if(sample) {
        const back=path.points.pop();back.copy(tip);path.points.unshift(back)
      }
      path.points[0].copy(tip)
      path.mesh.visible=true;path.mesh.material.opacity=Math.min(.57,.16+speed*.014)
      for(let i=0;i<count;i++){
        const p=path.points[i]
        b.subVectors(path.points[Math.min(i+1,count-1)],path.points[Math.max(i-1,0)])
        towardEye.subVectors(camera.position,p)
        normal.crossVectors(b,towardEye).normalize().multiplyScalar(.022+i/count*.068)
        const drift=i/count*.20
        path.pos.setXYZ(i*2,p.x-normal.x,p.y-normal.y+drift,p.z-normal.z)
        path.pos.setXYZ(i*2+1,p.x+normal.x,p.y+normal.y+drift,p.z+normal.z)
      }
      path.pos.needsUpdate=true
    }
    ready=true
  }
  return {update,clear}
}
