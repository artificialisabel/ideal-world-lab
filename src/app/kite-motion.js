// Directions are fractions of the camera frame. The world projects them onto
// a sphere around the reel, so the string keeps its length at the edges.
const tracks=[
  [[.73,.31],[.38,.52],[.22,.25],[.54,.29],[.77,.54]],
  [[.26,.44],[.58,.23],[.76,.45],[.41,.37],[.25,.23]],
  [[.61,.55],[.75,.28],[.41,.23],[.22,.53],[.54,.39]],
]
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
export function makeFlight(reduced=false){
  const aim={x:.48,y:.36}, travel={x:.48,y:.36,vx:0,vy:0}
  const goal={x:0,y:0}
  let time=0,score=0,round=0,age=0
  function steer(x,y){
    aim.x=clamp(x,.115,.885)
    aim.y=clamp(y,.16,.655)
  }
  function update(seconds,aspect){
    // Substep a damped spring. Sudden gusts at the target, and the pilot's
    // pull on the string, both decay before crossing the next light.
    const {min,max}=Math
    let rest=min(.1,seconds)
    while(rest>0){
      const dt=min(rest,1/120)
      rest-=dt
      time+=dt
      age+=dt
      const x=aim.x+(reduced?0:.014*Math.sin(time*2.2)/max(.8,aspect))
      const y=aim.y+(reduced?0:.012*Math.cos(time*1.7))
      travel.vx+=((x-travel.x)*60-12*travel.vx)*dt
      travel.vy+=((y-travel.y)*60-12*travel.vy)*dt
      travel.x+=travel.vx*dt
      travel.y+=travel.vy*dt
    }
    if(score===5)return false
    const [x,y]=tracks[round][score]
    const dx=reduced?0:.023*Math.sin(time*1.14+score*3)
    goal.x=x+dx/max(.8,aspect)
    goal.y=y+(reduced?0:.016*Math.cos(time+score))
    if(age>.32 && Math.hypot((goal.x-travel.x)*clamp(aspect,.65,1.85),goal.y-travel.y)<.079){
      score++
      age=0
      return true
    }
    return false
  }
  function restart(){score=0;round=(round+1)%tracks.length;age=0}
  return {aim,travel,goal,steer,update,restart,get score(){return score},get age(){return age}}
}
