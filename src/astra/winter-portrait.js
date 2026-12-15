import { Vector3 } from 'three/webgpu'

// The pilot steps beside the snowperson for the photograph. Only the
// model moves. The original walking position stays in the shore survey.
export function framePair(map,friend,visitors=[]){
  const origin=friend.position, facing=friend.g.rotation.y
  // The Harbor has bunting over the jetty. At the Orchard we are
  // between a notice board and an apple tree. Start in the clear.
  const preferred={
    captain:{offset:.37,side:-1,elevation:.51,distance:3.8},
    windfall:{offset:-.37,side:1,elevation:.31,distance:3.55},
  }[friend.id]
  const distance=preferred?.distance||4.22
  let best=null
  const ray=new Vector3()
  for(const offset of [0,.37,-.37,.78,-.78,1.2,-1.2]){
    const azimuth=facing+offset
    const x=Math.sin(azimuth),z=Math.cos(azimuth)
    for(const side of [1,-1]){
      const feet=origin.clone()
      feet.x+=z*1.22*side+x*.21
      feet.z-=x*1.22*side-z*.21
      if(!map.safe(feet.x,feet.z))continue
      feet.y=map.height(feet.x,feet.z)
      if(Math.abs(feet.y-origin.y)>.57)continue
      const target=feet.clone().lerp(origin,.5)
      target.y+=.96
      for(const elevation of [.12,.31,.51,.74]){
        const eye=new Vector3(x*Math.cos(elevation),Math.sin(elevation),z*Math.cos(elevation))
          .multiplyScalar(distance).add(target)
        const reach=map.cameraDistance(target,eye)
        if(reach<distance-.18)continue
        let cost=elevation+Math.abs(offset)*.47+Math.abs(feet.y-origin.y)*.43
        if(preferred&&preferred.side===side&&offset===preferred.offset&&elevation===preferred.elevation)cost-=4
        if(best&&cost>=best.cost)continue
        for(const other of visitors){
          const dx=other.x-target.x,dz=other.z-target.z
          const f=(dx*x+dz*z)/(distance*Math.cos(elevation))
          if(f<0||f>1||other.y+1.85<target.y+f*(eye.y-target.y))continue
          if(Math.abs(dx*z-dz*x)<1.27*(1-f)+.49)cost+=3
        }
        for(const subject of [origin,feet]){
          for(const [h,w] of [[1.6,0],[1.32,.34],[1.32,-.34],[.82,0],[.22,0]]){
            ray.set(subject.x+z*w,subject.y+h,subject.z-x*w)
            if(map.cameraDistance(ray,eye)<ray.distanceTo(eye)-.12)cost+=2
          }
        }
        if(!best||cost<best.cost)best={azimuth,elevation,distance,target,feet,side,cost}
      }
    }
  }
  if(best){
    const {target,azimuth}=best
    const x=target.x+.69*Math.sin(azimuth),z=target.z+.69*Math.cos(azimuth)
    if(map.safe(x,z)&&Math.abs(map.height(x,z)-origin.y)<.37)best.dog=new Vector3(x,map.height(x,z),z)
  }
  return best
}
