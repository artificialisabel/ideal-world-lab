import { CatmullRomCurve3, Vector3 } from 'three/webgpu'

// Cross the southern curtain over Pocket Island, climb through the long
// northwestern fold, then run alongside the lights on the way to Starfall.
export function northernPassage(){
  const path=new CatmullRomCurve3([
    [-46,42,102],[-71,62,66],[-78,84,25],[-95,82,-25],[-111,67,-72],
    [-91,83,-111],[-51,86,-98],[-18,78,-74],[17,86,-59],
    [52,85,-97],[86,83,-131],[125,80,-113],[137,64,-68],[117,46,-28],
  ].map(p=>new Vector3(...p)))
  const length=path.getLength(),speed=12.6
  const tangent=new Vector3(),later=new Vector3()
  let distance=0
  return {
    get remaining(){return length-distance},
    advance(state,dt){
      distance=Math.min(length,distance+speed*dt)
      const t=distance/length
      path.getPointAt(t,state.pos)
      path.getTangentAt(t,tangent)
      path.getTangentAt(Math.min(1,t+.014),later)
      state.yaw=Math.atan2(-tangent.x,-tangent.z)
      state.speed=Math.hypot(tangent.x,tangent.z)*speed
      state.pitch=Math.asin(tangent.y)*.72
      const delta=Math.atan2(-later.x,-later.z)-state.yaw
      state.bank=Math.max(-.41,Math.min(.41,Math.sin(delta)*1.18))
      return distance===length
    },
  }
}
