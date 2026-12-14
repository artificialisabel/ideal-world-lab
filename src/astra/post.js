import * as T from 'three/webgpu'
import { parcels } from '../app/parcels.js'

const red=0xbe583a,teal=0x31655f,brass=0xd3a34d,cream=0xffebbc,wood=0x986b42,ink=0x2b4543
function makeBox(kit) {
  const b=new kit.Builder()
  b.cyl(.48,.55,.14,8,{pos:[0,.07,0],color:0xc4bb9c})
  b.cyl(.15,.23,1.0,8,{pos:[0,.64,0],color:teal})
  for(const y of [.23,.86,1.06])b.cyl(.20,.20,.068,8,{pos:[0,y,0],color:brass})
  b.box(1.02,.66,.72,{pos:[0,1.39,0],color:red})
  b.cyl(.39,.39,1.05,14,{pos:[0,1.70,0],rot:[0,0,Math.PI/2],scale:[1,1,.94],color:red})
  b.box(1.10,.07,.80,{pos:[0,1.09,0],color:teal})
  b.box(.72,.098,.042,{pos:[0,1.64,.371],color:brass})
  b.box(.60,.048,.047,{pos:[0,1.636,.382],color:ink})
  b.box(.47,.245,.027,{pos:[0,1.365,.377],color:cream})
  for(const side of [-1,1]){
    b.box(.251,.025,.030,{pos:[side*.101,1.395,.394],rot:[0,0,side*.53],color:teal})
  }
  b.box(.047,.51,.045,{pos:[.565,1.74,.02],color:ink})
  b.box(.23,.135,.037,{pos:[.658,1.947,.02],color:brass})
  return b.build()
}

function parcelModel(kit) {
  const b=new kit.Builder()
  b.box(.65,.49,.49,{pos:[0,.25,0],color:0xc49b62})
  b.box(.68,.035,.067,{pos:[0,.505,0],color:cream})
  b.box(.055,.51,.51,{pos:[-.12,.252,0],color:0xe5c085})
  b.box(.067,.022,.51,{pos:[.19,.511,0],color:teal})
  b.box(.17,.015,.14,{pos:[.087,.512,.145],rot:[0,.13,0],color:cream})
  b.box(.093,.017,.08,{pos:[.089,.52,.143],rot:[0,.13,0],color:red})
  return b.build()
}

function makeGift(kit,id) {
  const b=new kit.Builder()
  if(id==='seeds'){
    b.cyl(.44,.33,.63,12,{pos:[0,.32,0],color:0xc17b50})
    b.cyl(.48,.46,.10,12,{pos:[0,.65,0],color:0xc68c5f})
    b.cyl(.425,.425,.026,12,{pos:[0,.707,0],color:0x604e38})
    b.cyl(.035,.062,1.12,7,{pos:[0,1.22,0],rot:[.10,0,-.05],color:wood})
    for(const [x,y,z,rz] of [[-.19,1.13,0,.55],[.21,1.36,.02,-.55],[-.12,1.57,-.03,.46],[.11,1.79,-.04,-.40]]){
      b.ball(.22,1,{pos:[x,y,z],scale:[1,.45,.54],rot:[0,0,rz],color:y>1.4?0x75aa69:0x4e8c5d})
    }
  }else if(id==='apples'||id==='bread'){
    b.box(1.32,.12,.84,{pos:[0,.09,0],color:wood})
    for(const sx of [-1,1])for(const sz of [-1,1])b.box(.079,.49,.079,{pos:[sx*.61,.28,sz*.37],color:wood})
    for(const h of [.20,.39]){
      for(const side of [-1,1]){
        b.box(1.34,.12,.05,{pos:[0,h,side*.407],color:0xb99263})
        b.box(.052,.12,.79,{pos:[side*.65,h,0],color:0xb99263})
      }
    }
    if(id==='apples'){
      for(let i=0;i<10;i++){
        const x=((i%4)-1.5)*.28+(i>=8?.15:0),z=(Math.floor(i/4)-.6)*.25
        const y=i>=8?.53:.37
        b.ball(.194,1,{pos:[x,y,z],scale:[1,.93,.94],color:[0xc85e38,0xd59b41,0xbb6233][i%3]})
        b.box(.023,.087,.022,{pos:[x+.018,y+.19,z],rot:[0,0,-.18],color:wood})
      }
    }else{
      for(let i=0;i<3;i++){
        const x=(i-1)*.355
        b.ball(.37,1,{pos:[x,.43,0],scale:[.54,.56,1.18],color:0xbd8546})
        for(const z of [-.15,.02,.18])b.box(.16,.024,.026,{pos:[x,.616,z],rot:[0,-.36,0],color:0xeac885})
      }
    }
  }else if(id==='chart'){
    for(const s of [-1,1])b.box(.065,.91,.075,{pos:[s*.50,.46,0],color:wood})
    b.push({pos:[0,1.0,0],rot:[-.36,0,0]})
    b.box(1.35,.88,.09,{color:wood});b.box(1.24,.78,.03,{pos:[0,0,.062],color:0x527a82})
    const stars=[[-.45,-.2],[-.37,.13],[-.03,.23],[.15,.08],[.44,.26],[.40,-.21]]
    for(let i=0;i<stars.length;i++){
      const [x,y]=stars[i];b.octa(.034,{pos:[x,y,.086],color:cream})
      if(i){const [px,py]=stars[i-1];b.box(Math.hypot(x-px,y-py),.013,.015,{pos:[(x+px)/2,(y+py)/2,.081],rot:[0,0,Math.atan2(y-py,x-px)],color:brass})}
    }
    b.pop()
  }else{
    b.cyl(.45,.52,.18,8,{pos:[0,.09,0],color:0xc4bb9c})
    b.cyl(.11,.18,.91,8,{pos:[0,.60,0],color:teal})
    b.push({pos:[0,1.23,0],rot:[.36,0,0]})
    b.cyl(.5,.40,.13,20,{color:brass});b.cyl(.43,.43,.025,20,{pos:[0,.081,0],color:cream})
    b.tris([0,.10,-.34,-.075,.10,.035,.075,.10,.035],{color:red})
    b.tris([0,.10,.34,.075,.10,.035,-.075,.10,.035],{color:teal})
    b.ball(.064,0,{pos:[0,.117,0],color:brass});b.pop()
  }
  return b.build()
}

export function createSkyPost(world,plane,walker) {
  const {kit}=world,boxes={},gifts={}
  for(const packet of parcels){
    const island=world.islands.find(i=>i.id===packet.from)
    const pad=world.landingPads.find(p=>p.id===packet.from)
    const inward=island.center.clone().sub(pad.position).setY(0).normalize()
    const right=new T.Vector3(-inward.z,0,inward.x)
    const position=pad.shore.clone().addScaledVector(inward,2.4).addScaledVector(right,2.1)
    position.y=island.heightAt(position.x,position.z)
    const box=makeBox(kit);box.position.copy(position).sub(island.center)
    box.rotation.y=Math.atan2(-inward.x,-inward.z)
    island.group.add(box)
    boxes[packet.from]=position
    const destination=world.islands.find(i=>i.id===packet.to)
    const site=world.places.find(p=>p.id===packet.recipient)
    const offsets={seeds:[2.8,1.4],apples:[1.4,2.1],bread:[2.0,1.3],chart:[2.3,1.2],compass:[1.5,2.6]}
    const [dx,dz]=offsets[packet.id]
    const gift=makeGift(kit,packet.id)
    const x=site.position.x+dx,z=site.position.z+dz
    gift.position.set(x,destination.heightAt(x,z),z).sub(destination.center);gift.rotation.y=.31
    gift.visible=false;destination.group.add(gift);gifts[packet.id]=gift
  }
  const cargo=parcelModel(kit);cargo.position.set(0,.42,1.33);plane.group.add(cargo)
  const hand=parcelModel(kit);hand.scale.setScalar(.69);hand.position.set(-.35,.42,-.16);walker.group.add(hand)
  function sync(log){
    cargo.visible=hand.visible=!!log.cargo
    for(const id in gifts)gifts[id].visible=log.delivered.includes(id)
  }
  return {boxes,sync}
}
