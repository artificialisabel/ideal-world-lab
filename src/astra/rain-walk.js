// The long axis of the west lawn runs north–south. Seen from the cloud
// bank the point of this heart is nearest the viewer, facing west.
export function meadowPath(spot,safe){
  for(const scale of [1,.93,.85,.78]){
    const points=[]
    for(let i=0;i<=128;i++){
      const a=i*Math.PI/64
      const x=spot.x-2+scale*.225*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))
      const z=spot.z-1+scale*5.43*Math.sin(a)**3
      if(!safe(x,z))break
      points.push({x,z})
    }
    if(points.length===129)return points
  }
  return []
}

// Separate the prompts from the weather itself. Anyone can also meet
// Drizzle by simply walking up to her on a spring or summer afternoon.
export function rainAction(walk,cloud){
  const visit=walk.rainWalk
  if(!visit||walk.goTo||(visit.custom&&!visit.loop))return null
  if(cloud.state==='waiting'&&visit.seeking===undefined&&visit.wait>4.3)return {id:'meet-cloud',label:'Walk to Drizzle',glyph:'rain'}
  if(cloud.state==='following'){
    if(visit.loop&&visit.finished&&cloud.rain>.095)return {id:'flower-card',label:'Save the meadow',glyph:'camera'}
    if(visit.path.length&&cloud.rain>.64)return {id:'heart-walk',label:'Grow a heart',glyph:'flower'}
  }
  if(visit.rainbow>=2&&visit.rainbow<14)return {id:'rainbow-card',label:'Save the rainbow',glyph:'camera'}
  return null
}

export function meadowBounds(path){
  const xs=path.map(p=>p.x),zs=path.map(p=>p.z)
  const left=Math.min(...zs),right=Math.max(...zs)
  const top=Math.max(...xs),bottom=Math.min(...xs)
  return {x:(top+bottom)/2,z:(left+right)/2,width:right-left,height:top-bottom}
}

export function rainCamera(walk,cloud,target,aspect){
  const visit=walk.rainWalk
  const high=visit.loop&&cloud.state==='following'&&cloud.rain>.095
  if(high){
    target.copy(cloud.spot.position)
    if(visit.custom){
      // Keep a small drawing legible on a tall phone while leaving space
      // for the cloud and the postcard controls at either end.
      const {x,z,width,height}=visit.bounds
      target.x=x;target.z=z;target.y+=.65
      const zoom=Math.max(9.6,height*1.42+2.3,Math.max(8.4,width*1.17+2.2)/aspect)
      return {zoom,elevation:1.33}
    }
    target.x-=2;target.z-=1;target.y+=.65
    return {zoom:Math.max(13.7,13.2/aspect),elevation:1.29}
  }
  const waiting=cloud.state==='waiting'
  if(waiting){
    const weight=.48*Math.min(1,visit.wait/3)
    target.x+=(cloud.position.x-target.x)*weight
    target.z+=(cloud.position.z-target.z)*weight
  }
  target.y+=visit.rainbow===null?1.03:.58
  return {zoom:Math.max(9.35,(waiting?9.3:8.5)/aspect),elevation:.18}
}

// Leave time after the walk to appreciate the flowers and save a picture,
// even if the visitor spent a while watching the rain before setting out.
export function walkMeadow(points,remaining){
  const lengths=[0]
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    lengths.push(lengths[i-1]+Math.hypot(b.x-a.x,b.z-a.z))
  }
  const last=points.length-1
  const seconds=Math.max(12,Math.min(29,48*remaining-14))
  let elapsed=0,i=1
  return dt=>{
    elapsed+=dt
    if(elapsed>=seconds||last===0)return {...points[last],done:true}
    const distance=elapsed/seconds*lengths[last]
    while(i<last&&lengths[i]<=distance)i++
    const a=points[i-1],b=points[i]
    const mix=(distance-lengths[i-1])/(lengths[i]-lengths[i-1]||1)
    return {x:a.x+(b.x-a.x)*mix,z:a.z+(b.z-a.z)*mix,done:false}
  }
}
