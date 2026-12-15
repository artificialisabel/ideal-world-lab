// A two-character coordinate fits every point on the 64 × 42 sketch pad.
// The west lawn is widest along Z. The camera looks east while we draw.
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
export const markLimit=160, trailLimit=46, step=.15
const mark=(x,y)=>[Math.round(x),Math.round(y)]

export function meadowDesigns(){
  const star=Array.from({length:11},(_,i)=>{
    const a=i*Math.PI/5,r=i%2?8.5:19
    return mark(31.5+r*Math.sin(a),20.5-r*Math.cos(a))
  })
  const clover=Array.from({length:81},(_,i)=>{
    const a=i*Math.PI/40,r=13.6+5.6*Math.cos(4*a)
    return mark(31.5+r*Math.sin(a),20.5-r*Math.cos(a))
  })
  const spiral=Array.from({length:85},(_,i)=>{
    const a=i*Math.PI/20,r=1+i*.22
    return mark(31.5+r*Math.cos(a),20.5+r*Math.sin(a))
  })
  return {Star:star,Clover:clover,Spiral:spiral}
}

export function trailLength(points){
  let distance=0
  for(let i=1;i<points.length;i++){
    distance+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1])
  }
  return distance*step
}

export function validTrail(points){
  if(!Array.isArray(points)||points.length<2||points.length>markLimit)return false
  for(const point of points){
    if(!Array.isArray(point)||point.length!==2)return false
    const [x,y]=point
    if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>63||y<0||y>41)return false
  }
  const length=trailLength(points)
  return length>=.6&&length<=trailLimit
}

export function readMeadow(hash){
  if(!hash.startsWith('#meadow='))return null
  const data=hash.slice(8)
  if(data.length>markLimit*2||data.length%2)return null
  const points=[]
  for(let i=0;i<data.length;i+=2)points.push([alphabet.indexOf(data[i]),alphabet.indexOf(data[i+1])])
  return validTrail(points)?points:null
}

export function meadowHash(points){
  if(!validTrail(points))return null
  return '#meadow='+points.map(([x,y])=>alphabet[x]+alphabet[y]).join('')
}

export function traceMeadow(points,spot,safe){
  if(!validTrail(points))return []
  // Fit the whole line, including between pen marks, into navigable
  // grass. If the survey changes we can move the line in from the edge.
  for(const size of [1,.95,.9,.85,.8,.75,.7]){
    const path=points.map(([u,v])=>({x:spot.x-2-(v-20.5)*size*step,z:spot.z-1+(u-31.5)*size*step}))
    const clear=path.every(({x,z},i)=>{
      const prev=path[i-1]||path[i]
      const n=Math.ceil(Math.hypot(prev.x-x,prev.z-z)/.12)
      for(let j=0;j<n;j++){
        if(!safe(x+(prev.x-x)*j/n,z+(prev.z-z)*j/n))return false
      }
      return safe(x,z)
    })
    if(clear)return path
  }
  return []
}
