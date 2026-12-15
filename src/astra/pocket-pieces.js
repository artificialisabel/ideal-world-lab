// The little buildings are a walking scale model. Everything solid fits
// inside the four-metre square, leaving a footpath between any two plots.
const red=0xbc5136,clay=0xe98252,wood=0x935d41,dark=0x583b33,brass=0xf5ba4b
const cream=0xffebbf,teal=0x2d7876,slate=0x36526b,stone=0xabb1a3,glass=0x34506b,light=0xffe9b8
const pi=Math.PI

export function pocketPiece(kit,type,arms=type==='path'?5:0){
  const {Builder}=kit
  const b=new Builder(),water=new Builder(),wheel=new Builder(),glow=new Builder()
  const rng=kit.makeRng(376)
  const box=(w,h,d,x,y,z,color,rot)=>b.box(w,h,d,{pos:[x,y,z],color,rot})
  const post=(r,h,x,y,z,color,n=10)=>b.cyl(r,r,h,n,{pos:[x,y,z],color})
  const roof=(r,h,y,color,n=12)=>b.cone(r,h,n,{pos:[0,y,0],color})
  const dot=(r,x,y,z,color,scale=[1,1,1])=>b.ball(r,0,{pos:[x,y,z],color,scale})
  const pot=(x,z,color)=>{
    b.cyl(.23,.14,.31,7,{pos:[x,.16,z],color:clay})
    dot(.24,x,.39,z,0x508958)
    for(let i=0;i<4;i++)dot(.094,x+.18*Math.sin(i*1.6),.56,z+.18*Math.cos(i*1.6),color)
  }
  const lamp=(x,z)=>{
    kit.lamp(b,x,0,z,{ground:()=>.01})
    box(.26,.34,.26,x,2.13,z,light)
  }
  const pennant=(y)=>{
    post(.033,1.18,0,y+.42,0,wood)
    dot(.092,0,y+1.03,0,brass)
    b.tris([[0,y+.42,0],[0,y+.92,0],[1.1,y+.69,.05],[0,y+.92,0],[0,y+.42,0],[1.1,y+.69,.05]].flat(),{color:red})
  }
  const door=(z)=>{
    box(.86,1.84,.14,0,.87,z,dark)
    box(.72,1.71,.13,0,.84,z+.04,teal)
    box(.38,.45,.08,0,1.22,z+.1,glass)
    dot(.076,.21,.79,z+.15,brass)
    box(1,.13,.46,0,.07,z+.17,stone)
  }
  if(arms){
    const slab=(x,z)=>box(.906,.09,.907,x,.015,z,rng()>.42?0xe5bc88:0xf1cf9f,[0,rng.range(-.02,.02),0])
    if(type==='arch'||type==='path'){
      for(const x of [-.48,.48])for(const z of [-.48,.48])slab(x,z)
    }
    for(let side=0;side<4;side++)if(arms&(1<<side)){
      b.push({rot:[0,side*pi/2,0]})
      for(const x of [-.48,.48]){
        if(type==='arch'||type==='path')slab(x,1.44)
        box(.906,.09,.42,x,.015,2.16,0xe5bc88)
        if(type!=='arch'&&type!=='path')box(.9,.09,.64,x,.015,1.59,0xf1cf9f)
      }
      b.pop()
    }
  }
  switch(type){
    case 'cottage':
    case 'bakery': {
      const bakery=type==='bakery'
      const roofColor=bakery?teal:red
      kit.house(b,0,-.10,0,{w:3.08,d:2.36,h:2.55,roof:roofColor,
        wall:bakery?0xffd685:cream,door:bakery?red:teal,awning:bakery?red:null})
      door(1.21)
      for(const sign of [-1,1]){
        box(.74,.18,.34,sign*.94,1.21,1.37,wood)
        for(let i=-1;i<=1;i++)dot(.138,sign*.94+.205*i,1.39,1.38,i?0xcd5748:brass)
        box(.13,2.68,.13,sign*1.47,1.31,1.16,wood)
      }
      if(bakery){
        box(1.24,.55,.12,0,2.42,1.29,wood)
        dot(.38,0,2.42,1.39,0xf3ba61,[1.28,.60,.47])
        for(const x of [-.19,0,.19])box(.042,.19,.045,x,2.46,1.56,cream,[0,0,-.42])
        kit.barrel(b,1.42,0,1.67,.85)
      }else{
        b.cyl(.293,.293,.11,12,{pos:[0,3.06,1.52],rot:[pi/2,0,0],color:glass})
        box(.056,.58,.048,0,3.06,1.59,wood)
        box(.58,.056,.048,0,3.06,1.59,wood)
        pot(-1.33,1.69,red)
      }
      break
    }
    case 'mill': {
      b.cyl(.93,1.35,4.48,12,{pos:[0,2.18,0],color:cream})
      post(1.37,.23,0,.12,0,stone)
      post(1.11,.19,0,4.38,0,dark)
      roof(1.31,1.36,5.11,red)
      dot(.16,0,5.83,0,brass)
      door(1.29)
      for(const s of [-1,1])box(.12,.66,.35,s*1.05,3.03,0,glass)
      for(let i=0;i<4;i++){
        wheel.push({rot:[0,0,i*pi/2]})
        wheel.box(.096,1.99,.11,{pos:[0,.93,0],color:dark})
        wheel.box(.41,1.39,.064,{pos:[.23,1.17,-.02],color:cream})
        for(let j=0;j<5;j++)wheel.box(.41,.044,.075,{pos:[.23,.52+j*.321,0],color:j===4?red:wood})
        wheel.pop()
      }
      wheel.ball(.22,1,{color:brass})
      break
    }
    case 'tower':
      b.cyl(.94,1.37,4.62,12,{pos:[0,2.23,0],color:0xf7ca8e})
      for(let j=0;j<3;j++)post(1.32-j*.13,.36,0,.75+1.43*j,0,red,12)
      door(1.31)
      post(1.6,.29,0,4.52,0,slate,12)
      post(.73,1.4,0,5.32,0,light,8)
      for(let i=0;i<8;i++){
        const a=i*pi/4
        post(.06,1.52,.84*Math.sin(a),5.35,.84*Math.cos(a),slate)
        post(.045,.76,1.49*Math.sin(a),4.99,1.49*Math.cos(a),wood)
      }
      b.torus(1.49,.05,5,16,{pos:[0,5.37,0],rot:[pi/2,0,0],color:dark})
      roof(1.26,1.14,6.5,teal,8)
      pennant(7)
      break
    case 'arch':
      for(const s of [-1,1]){
        box(.23,2.98,.4,s*1.42,1.44,0,wood)
        box(.47,.62,.53,s*1.42,.27,0,stone)
        box(.17,.98,.21,s*1.13,2.48,0,dark,[0,0,-s*.78])
        for(let i=0;i<4;i++)dot(.32,s*1.5,.72+.53*i,.17,0x417952,[.92,1.32,.74])
        pot(s*1.51,.62,0xf3a393)
      }
      box(3.84,.26,.67,0,2.99,0,dark)
      for(let i=-5;i<=5;i++){
        dot(.33,i*.314,3.22+.11*Math.cos(i),0,0x609f57,[1.62,1,1.18])
        dot(.15,i*.314,3+.19*Math.cos(i),.36,i%2?0xf09587:cream)
      }
      for(let i=-1;i<=1;i++){
        post(.021,.48,i*.67,2.87,0,dark)
        dot(.20,i*.67,2.53,0,light,[.89,1.33,.89])
      }
      break
    case 'bench':
      for(const x of [-.96,.96]){
        for(const z of [-.26,.26])box(.13,.56,.13,x,.24,z,dark)
        box(.14,1.21,.14,x,.58,-.35,wood,[-.1,0,0])
      }
      for(let i=-1;i<=1;i++)box(2.61,.095,.223,0,.54,.243*i,wood)
      for(let i=0;i<2;i++)box(2.61,.18,.1,0,.84+i*.23,-.373-.04*i,0xd07c45,[-.13,0,0])
      lamp(1.56,-.33)
      pot(-1.56,0,brass)
      break
    case 'tent':
      b.gable(3.26,2.29,2.72,{pos:[0,-.05,0],color:0xf6a643})
      b.gable(2.1,1.87,.08,{pos:[0,-.03,1.39],color:dark})
      for(const s of [-1,1])box(.084,2.89,.085,s*.79,1.07,1.47,dark,[0,0,s*.62])
      box(.098,.12,3.32,0,2.23,0,wood)
      box(1.42,.064,.71,0,.023,1.69,teal)
      kit.crate(b,-1.54,0,1.64,.55)
      break
    case 'fountain':
      for(const [r,h,y] of [[1.67,.28,.13],[.38,1.34,.72],[.86,.18,1.31],[.22,.84,1.69],[.51,.18,2.06]])post(r,h,0,y,0,stone,16)
      b.torus(1.55,.139,6,20,{pos:[0,.37,0],rot:[pi/2,0,0],color:cream})
      water.cyl(1.52,1.52,.08,20,{pos:[0,.31,0]})
      for(let j=0;j<8;j++){
        const a=j*pi/4
        for(const [r,y] of [[.78,.88],[.46,1.72]])water.cyl(.06,.11,.93,6,{pos:[r*Math.sin(a),y,r*Math.cos(a)]})
      }
      dot(.25,0,2.35,0,brass)
      break
    case 'bell': {
      for(const s of [-1,1])box(.25,2.95,.33,s*.96,1.39,0,red)
      box(2.76,.24,.71,0,2.84,0,dark)
      b.gable(3.2,.72,1.52,{pos:[0,2.95,0],color:teal})
      // Rotate the bell from its hinge. Keep offsets local to the hanger.
      const metal=new Builder()
      metal.cyl(.067,.067,.8,10,{pos:[0,-.25,0],color:wood})
      metal.cyl(.32,.59,.89,12,{pos:[0,-.72,0],color:brass})
      metal.cyl(.65,.65,.13,12,{pos:[0,-1.16,0],color:0xc48637})
      metal.ball(.16,0,{pos:[0,-1.28,0],color:dark})
      metal.cyl(.023,.023,.87,10,{pos:[0,-1.72,0],color:cream})
      metal.ball(.1,0,{pos:[0,-2.12,0],color:red})
      const shell=metal.build(),frame=b.build()
      shell.position.y=2.7;shell.name='Bell'
      frame.add(shell)
      return frame
    }
    case 'path':
      for(let i=0;i<4;i++)dot(.14,1.25,.065,i*.4-1.2,stone,[1,.51,1.36])
      break
    case 'cedar':
      for(const [x,z,s] of [[.56,-.42,1.08],[-.72,.33,.73],[.79,.81,.51]]){
        post(.13*s,1.5*s,x,.71*s,z,dark,6)
        b.leafy(()=>{for(let j=0;j<3;j++)b.cone((1.12-j*.18)*s,2.05*s,8,{pos:[x,(1.77+j*.88)*s,z],color:[0x276358,0x357865,0x549969][j]})})
      }
      kit.rock(b,-1.36,0,-.84,.52)
      break
    case 'cherry':
      kit.tree(b,0,0,0,1.51,{rng,leaf:0xf5988e,leaf2:0xffbeac,blobs:6,fruit:0xba424c})
      for(let i=0;i<32;i++)dot(.095,rng.range(-1.84,1.84),.036,rng.range(-1.84,1.84),i%2?0xffbcb0:0xffebbd,[1,.38,.82])
      break
    case 'meadow':
      for(let i=-1;i<=1;i++){
        box(3.42,.104,.74,0,.03,i*.92,0x936043)
        for(let j=-3;j<=3;j++){
          const x=j*.46,z=i*.92+rng.range(-.15,.15),h=rng.range(.4,.83)
          post(.028,h,x,h*.5,z,0x457637,5)
          dot(.153,x,h,z,[0xfbcb42,0xfe8267,0xffeca6][i+1],[1,1.43,1])
          dot(.18,x-.062,h*.47,z,0x578e43,[.77,1.1,.45])
        }
      }
      break
    case 'fire':
      for(let i=0;i<10;i++)dot(.265,.82*Math.sin(i*pi/5),.12,.82*Math.cos(i*pi/5),i%2?slate:stone)
      for(const s of [-1,1]){
        box(.27,.23,1.49,0,.21,0,wood,[0,s*.68,0])
        b.cyl(.22,.23,1.94,9,{pos:[1.42*s,.203,0],rot:[pi/2,0,0],color:wood})
      }
      for(let i=-1;i<=1;i++)glow.cone(.34,i?1:1.46,7,{pos:[.23*i,i?.61:.89,.13*i],rot:[0,0,-.28*i],color:i?0xff8135:0xffd558})
      break
    case 'pond':
      post(1.7,.07,0,-.006,0,0xd6b684,15)
      water.cyl(1.58,1.58,.05,20,{pos:[0,.069,0]})
      for(let i=0;i<14;i++)dot(rng.range(.14,.31),1.66*Math.sin(i*pi/7),.051,1.66*Math.cos(i*pi/7),stone,[1.4,.87,1.25])
      for(const [x,z] of [[.91,-.36],[-.47,.31],[-.18,.94]]){
        post(.31,.04,x,.12,z,0x6ca95f,8)
        dot(.147,x,.216,z,0xffb8b6)
        dot(.078,x,.324,z,brass)
      }
      break
  }
  const mesh=b.build()
  if(water.pos.length)mesh.add(water.build(kit.materials.water,{cast:false}))
  if(wheel.pos.length){
    const sails=wheel.build()
    sails.name='Sails';sails.position.set(0,3.71,1.44)
    mesh.add(sails)
  }
  if(glow.pos.length){
    const flame=glow.build(kit.materials.glow,{cast:false})
    flame.name='Flame';mesh.add(flame)
  }
  return mesh
}
