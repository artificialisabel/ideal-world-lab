import { Ray,Vector3 } from 'three/webgpu'

// The walking survey provides world-space triangles. A short camera boom only
// visits a few horizontal buckets, even inside the rotunda or under a tree.
export function collectSightlines(originX,originZ,width) {
  const size=3.4, columns=Math.ceil(width/size)+1
  const buckets=Array.from({length:columns*columns},()=>[])
  let vertices=[]
  const col=x=>Math.max(0,Math.min(columns-1,Math.floor((x-originX)/size)))
  const row=z=>Math.max(0,Math.min(columns-1,Math.floor((z-originZ)/size)))
  function add(a,b,c) {
    const index=vertices.length/9
    vertices.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z)
    const x0=col(Math.min(a.x,b.x,c.x)),x1=col(Math.max(a.x,b.x,c.x))
    const z0=row(Math.min(a.z,b.z,c.z)),z1=row(Math.max(a.z,b.z,c.z))
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)buckets[z*columns+x].push(index)
  }
  function finish() {
    const data=new Float32Array(vertices)
    vertices=null
    const seen=new Uint32Array(data.length/9),ray=new Ray()
    const a=new Vector3(),b=new Vector3(),c=new Vector3(),hit=new Vector3()
    const from=new Vector3(Infinity,Infinity,Infinity),to=new Vector3()
    let query=0,distance=Infinity
    return (start,end)=>{
      if(from.distanceToSquared(start)<.000016 && to.distanceToSquared(end)<.000016)return distance
      from.copy(start);to.copy(end)
      const length=start.distanceTo(end)
      ray.origin.copy(start);ray.direction.subVectors(end,start).normalize()
      distance=length
      const x0=col(Math.min(start.x,end.x)),x1=col(Math.max(start.x,end.x))
      const z0=row(Math.min(start.z,end.z)),z1=row(Math.max(start.z,end.z))
      query++
      for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
        for(const index of buckets[z*columns+x]){
          if(seen[index]===query)continue
          seen[index]=query
          const offset=index*9
          a.fromArray(data,offset);b.fromArray(data,offset+3);c.fromArray(data,offset+6)
          if(ray.intersectTriangle(a,b,c,false,hit)){
            const d=start.distanceTo(hit)
            if(d>.10&&d<distance)distance=d
          }
        }
      }
      return distance
    }
  }
  return {add,finish}
}
