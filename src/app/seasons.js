export const seasons=[
  {id:'spring',label:'Spring',icon:'flower',line:'Petals & ducklings',snow:0,trees:-1},
  {id:'summer',label:'Summer',icon:'sprout',line:'Green canopies',snow:0,trees:0},
  {id:'autumn',label:'Autumn',icon:'leaf',line:'Copper leaves',snow:0,trees:1},
  {id:'winter',label:'Winter',icon:'snow',line:'Snow & ice',snow:1,trees:0},
]
export const seasonById=id=>seasons.find(s=>s.id===id)||seasons[1]

// One canopy changes colour. It has to pass through green between blossom
// and autumn, including when reduced motion makes the switch instantaneous.
export function seasonClock(initial,world){
  let {snow,trees}=seasonById(initial)
  let previous
  function apply(){
    if(previous===trees)return
    if((trees>=0&&previous<0)||(trees<=0&&previous>0)){
      if(previous<0)world.setBlossom(0)
      else world.setAutumn(0)
    }
    if(trees>0)world.setAutumn(trees)
    if(trees<0)world.setBlossom(-trees)
    previous=trees
  }
  apply()
  return (id,step)=>{
    const goal=seasonById(id)
    const toward=(a,b)=>a+Math.max(-step,Math.min(step,b-a))
    snow=toward(snow,goal.snow)
    trees=toward(trees,goal.trees)
    apply()
    return snow
  }
}
