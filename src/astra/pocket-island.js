import * as T from 'three/webgpu'
import { pocket } from '../app/places.js'
import { plots, tile, links } from '../app/pocket.js'
import { pocketPiece } from './pocket-pieces.js'

function bedrock(kit){
  const b=new kit.Builder()
  kit.island(b,{
    radius:pocket.radius,depth:15,seed:905,lobes:.023,segments:56,rings:18,
    grass:0x85bb72,grassLight:0xb1d389,grassDeep:0x529a68,
    heightFn:(x,z,h,rn)=>-.33*T.MathUtils.smoothstep(rn,.916,1),
  })
  const rng=kit.makeRng(7753)
  for(let i=0;i<55;i++){
    const a=i*2.39996
    if(Math.abs(Math.sin(a))<.15 && Math.cos(a)>0)continue
    const x=Math.sin(a)*18.16,z=Math.cos(a)*18.16
    if(i%4===0)kit.rock(b,x,-.08,z,rng.range(.39,.9))
    else if(i%3===0)kit.bush(b,x,-.08,z,rng.range(.41,.86),i%2?0x45885c:0x72a74b)
    else kit.flowers(b,rng,x,z,.55,5,()=>-.08,[0xffbd67,0xffecdb,0xf59371])
  }
  // A boardwalk joins the south edge to the Sunlark's mooring.
  const plank=0xad7751,rope=0x775944
  for(let i=0;i<11;i++)b.box(3.24,.21,.56,{pos:[0,-.013,17.01+i*.59],color:i%2?plank:0xc28b62})
  for(const side of [-1,1]){
    b.box(.19,.42,7.18,{pos:[side*1.28,-.32,20.28],color:rope})
    for(let j=0;j<4;j++)b.cyl(.14,.18,1.88,8,{pos:[side*1.57,-.01,17.4+j*1.69],color:rope})
    b.box(.11,.13,5.45,{pos:[side*1.57,.82,20],color:plank})
    kit.lamp(b,side*1.6,0,17.46)
    b.box(.24,.34,.24,{pos:[side*1.6,2.13,17.46],color:0xffe9b8})
  }
  b.cyl(4.72,3.51,1.11,12,{pos:[0,-.47,25],color:rope})
  b.cyl(4.76,4.76,.16,12,{pos:[0,.08,25],color:plank})
  b.torus(3.96,.093,5,32,{pos:[0,.16,25],rot:[Math.PI/2,0,0],color:0xffdaa0})
  for(const x of [-2.36,2.36])kit.crate(b,x,.16,22.36,.71,.3)
  return b.build()
}

export function createPocketIsland(world,initial){
  const {kit}=world
  const group=new T.Group()
  group.name=pocket.name
  const center=new T.Vector3(pocket.x,pocket.y,pocket.z)
  group.position.copy(center)
  const south=z=>center.clone().add(new T.Vector3(0,.16,z))
  const pad={id:'pocket',position:south(25),shore:south(19.26),radius:4.76}
  const island={
    ...pocket,group,center,pad,shore:pad.shore,topY:center.y,pieces:[],
    heightAt(x,z){
      if(Math.abs(x-center.x)<1.64&&z>center.z+16.82)return center.y+.1
      return center.y-.33*T.MathUtils.smoothstep(Math.hypot(x-center.x,z-center.z)/pocket.radius,.916,1)
    },
    isGround(x,z){return Math.hypot(x-center.x,z-center.z)<pocket.radius*.95},
  }
  const models=new Map(),occupants=new Array(plots.length)
  const lod=new T.LOD()
  const village=new T.Group()
  lod.addLevel(village,0)
  lod.addLevel(new T.Group(),235)
  group.add(bedrock(kit),lod)
  world.group.add(group)
  let plan='',moving=[],lights=[]
  const model=(type,arms)=>{
    const key=type+(arms??(type==='path'?5:0))
    if(!models.has(key))models.set(key,pocketPiece(kit,type,arms))
    return models.get(key)
  }
  function build(design){
    island.name=design.name
    if(plan===design.plan)return
    const pieces=[]
    moving=[];lights=[]
    for(const [i,{x,z}] of plots.entries()){
      const {type,turn}=tile(design.plan,i)
      const yaw=turn*Math.PI/2
      const arms=links(design.plan,i)
      if(plan[i]!==design.plan[i]||arms!==occupants[i]?.userData.arms){
        occupants[i]?.removeFromParent()
        if(type==='grass')occupants[i]=null
        else{
          const object=model(type,arms).clone()
          object.userData.arms=arms
          object.userData.plot=i
          object.position.set(x,0,z)
          object.rotation.y=yaw
          object.name=type+' · '+plots[i].label
          occupants[i]=object
          village.add(object)
        }
      }
      const object=occupants[i]
      if(!object)continue
      pieces.push({type,position:object.position.clone().add(center),yaw,i})
      for(const part of object.children){
        if(part.isGroup)lights.push(part)
        if(part.name==='Sails'||part.name==='Flame')moving.push(part)
      }
    }
    plan=design.plan
    island.pieces=pieces
    // The shared builder's template is registered for nightfall. Its
    // lightweight clones follow the same switch, even when first placed.
    for(const g of lights)g.visible=kit.night.level>.01
    for(let i=world.seats.length-1;i>=0;i--)if(world.seats[i].island==='pocket')world.seats.splice(i,1)
    for(const {i,type,yaw,position} of pieces){
      if(type!=='bench')continue
      const front=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw))
      world.seats.push({
        id:'bench-'+i,island:'pocket',name:'Bench at '+plots[i].label,
        position:position.clone().add(new T.Vector3(0,.58,0)),
        approach:position.clone().addScaledVector(front,1.1),yaw:yaw+Math.PI,
      })
    }
    world.visitPocket(island)
  }
  const swings=new Map()
  function ring(plot,t){
    const bell=occupants[plot]?.getObjectByName('Bell')
    if(bell)swings.set(bell,t)
  }
  function update(t){
    for(const [bell,start] of swings){
      const age=t-start
      bell.rotation.x=.56*Math.sin(age*9.5)*Math.exp(-age*1.6)
      if(age>3){bell.rotation.x=0;swings.delete(bell)}
    }
    if(!village.visible)return
    for(const g of lights)g.visible=kit.night.level>.01
    for(const m of moving){
      if(m.name==='Sails')m.rotation.z=-.47*t-.34
      else m.scale.y=.96+.13*Math.sin(t*5.4)+.091*Math.sin(t*13.2)
    }
  }
  build(initial)
  return {island,model,build,update,village,ring}
}
