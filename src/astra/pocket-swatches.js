import * as T from 'three/webgpu'

// Paint the actual building triangles onto the small tool buttons. This runs
// once without a second GPU context and works in the offline edition too.
export function swatch(model){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=120
  const c=canvas.getContext('2d')
  const faces=[],bounds=new T.Box2()
  const view=new T.Vector3(.51,.56,1).normalize()
  const light=new T.Vector3(-.53,1,.48).normalize()
  const right=new T.Vector3(view.z,0,-view.x).normalize()
  const up=view.clone().cross(right)
  const v=new T.Vector3(),color=new T.Color()
  model.updateWorldMatrix(true,true)
  model.traverse(mesh=>{
    if(!mesh.isMesh || mesh.renderOrder===2)return
    const {position,normal,color:paint}=mesh.geometry.attributes
    for(let i=0;i<position.count;i+=3){
      v.fromBufferAttribute(normal,i).transformDirection(mesh.matrixWorld)
      if(v.dot(view)<.001)continue
      if(mesh.material.vertexColors||mesh.material.isSnowy)color.fromBufferAttribute(paint,i)
      else color.copy(mesh.material.color)
      color.multiplyScalar(.62+.54*Math.max(0,v.dot(light)))
      const points=[]
      let z=0
      for(let k=0;k<3;k++){
        v.fromBufferAttribute(position,i+k).applyMatrix4(mesh.matrixWorld)
        const p=new T.Vector2(v.dot(right),-v.dot(up))
        bounds.expandByPoint(p)
        points.push(p)
        z+=v.dot(view)
      }
      faces.push({z,color:color.getStyle(),points})
    }
  })
  const size=bounds.getSize(new T.Vector2()),mid=bounds.getCenter(new T.Vector2())
  const scale=108/Math.max(size.x,size.y)
  c.translate(60,60);c.scale(scale,scale);c.translate(-mid.x,-mid.y)
  c.lineWidth=.83/scale
  c.lineJoin='round'
  for(const {color,points:[a,b,d]} of faces.sort((a,b)=>a.z-b.z)){
    c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(d.x,d.y);c.closePath()
    c.fillStyle=c.strokeStyle=color
    c.fill();c.stroke()
  }
  return canvas
}
