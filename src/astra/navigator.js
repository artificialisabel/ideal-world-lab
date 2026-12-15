import * as T from 'three/webgpu'

// The same ivory helmet, amber eyes, brass headphones and vermilion scarf as the
// seated pilot. Limbs pivot at the hip and shoulder while the head stays level.
export function createNavigator() {
  const group=new T.Group(),rig=new T.Group()
  group.name='Astra, sun courier'
  group.add(rig)
  const standard=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.75,...extra})
  const porcelain=standard(0xffedcb), jacket=standard(0x37746d),dark=standard(0x214747),brass=standard(0xe6ad5e,{metalness:.25})
  const leather=standard(0x76503a),scarlet=standard(0xc65536),ink=standard(0x142e36,{roughness:.34})
  const light=standard(0xffe9a7,{emissive:0xffbe5a,emissiveIntensity:.7}), boots=standard(0x354845)
  const sphere=new T.SphereGeometry(1,16,12), box=new T.BoxGeometry(1,1,1), tube=new T.CylinderGeometry(1,1,1,14)
  function mesh(parent,geo,mat,pos,scale) {
    const m=new T.Mesh(geo,mat);m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m
  }
  const egg=(parent,mat,pos,scale)=>mesh(parent,sphere,mat,pos,scale)
  const block=(parent,mat,pos,scale)=>mesh(parent,box,mat,pos,scale)
  const cyl=(parent,mat,pos,scale)=>mesh(parent,tube,mat,pos,scale)
  const hips=new T.Group();hips.position.y=.67;rig.add(hips)
  egg(rig,jacket,[0,.91,.015],[.29,.36,.208])
  egg(rig,dark,[0,.71,.025],[.275,.20,.211])
  cyl(rig,leather,[0,.82,.016],[.294,.091,.218])
  block(rig,brass,[0,.82,-.199],[.111,.068,.035])
  // A stitched satchel and a folding solar collector ride on Astra's back.
  const pack=block(rig,leather,[0,.98,.236],[.37,.41,.17]);pack.rotation.x=-.06
  block(rig,brass,[0,1.014,.333],[.31,.27,.028])
  block(rig,dark,[0,1.014,.354],[.272,.231,.016])
  for(const x of [-.045,.045])block(rig,brass,[x,1.012,.366],[.009,.222,.008])
  block(rig,brass,[0,1.016,.367],[.27,.008,.008])
  for(const s of [-1,1]){
    const strap=block(rig,leather,[s*.167,1.007,-.145],[.052,.38,.048]);strap.rotation.z=s*-.16
  }
  const head=new T.Group();head.position.set(0,1.44,-.014);rig.add(head)
  egg(head,porcelain,[0,.016,.015],[.342,.323,.301])
  egg(head,brass,[0,-.015,-.207],[.281,.204,.139])
  egg(head,ink,[0,-.016,-.231],[.263,.179,.131])
  const eyes=[]
  for(const s of [-1,1]) {
    eyes.push(egg(head,light,[s*.105,-.006,-.352],[.032,.063,.017]))
    egg(head,brass,[s*.318,-.02,0],[.078,.137,.122])
    egg(head,dark,[s*.369,-.015,0],[.046,.094,.084])
    egg(head,brass,[s*.401,-.015,0],[.018,.054,.047])
  }
  egg(head,porcelain,[-.13,.059,-.331],[.042,.014,.011])
  const antenna=cyl(head,dark,[-.191,.317,.07],[.015,.25,.015]);antenna.rotation.z=.29
  egg(head,light,[-.225,.441,.07],[.041,.043,.041])
  const badge=new T.Mesh(new T.OctahedronGeometry(.07),brass)
  badge.position.set(.015,.235,-.185);badge.scale.set(.84,1,.24);head.add(badge)
  egg(rig,scarlet,[0,1.208,-.018],[.269,.105,.228])
  const scarf=new T.Group();scarf.position.set(.12,1.20,.17);rig.add(scarf)
  const tail=block(scarf,scarlet,[.075,-.115,.154],[.145,.075,.435]);tail.rotation.x=.55;tail.rotation.z=-.2
  const tail2=block(scarf,scarlet,[-.062,-.111,.122],[.113,.064,.315]);tail2.rotation.x=.68;tail2.rotation.z=.27
  const legs=[],arms=[],knees=[],blades=[]
  const silver=standard(0xc3dfeb,{metalness:.32,roughness:.26,emissive:0x354d56})
  for(const s of [-1,1]) {
    const leg=new T.Group();leg.position.set(s*.136,.68,.02);rig.add(leg);legs.push(leg)
    egg(leg,jacket,[0,-.139,0],[.117,.178,.132])
    const knee=new T.Group();knee.position.y=-.30;leg.add(knee);knees.push(knee)
    egg(knee,boots,[0,-.08,.003],[.111,.175,.117])
    egg(knee,leather,[0,-.246,-.039],[.125,.111,.187])
    block(knee,boots,[0,-.322,-.043],[.204,.048,.267])
    const blade=block(knee,silver,[0,-.385,-.045],[.03,.082,.425])
    blades.push(blade)
    blade.visible=false
    const arm=new T.Group();arm.position.set(s*.27,1.11,0);rig.add(arm);arms.push(arm)
    egg(arm,jacket,[s*.037,-.10,0],[.114,.153,.119])
    egg(arm,porcelain,[s*.071,-.27,-.019],[.082,.139,.087])
    egg(arm,brass,[s*.076,-.389,-.035],[.086,.087,.086])
    const cuff=cyl(arm,dark,[s*.076,-.33,-.033],[.087,.051,.088]);cuff.rotation.z=s*.08
  }
  group.visible=false
  const limbs = [...arms,...legs]
  let gait=0
  function update(dt,t,speed,beat=null,seated=false,skating=false) {
    gait+=dt*speed*2.6
    const strength=Math.min(1,speed/3.6)
    rig.position.y=.025+Math.abs(Math.sin(gait))*.058*strength
    rig.rotation.z=Math.cos(gait)*.026*strength
    head.rotation.z=-rig.rotation.z*.7
    head.rotation.y=Math.sin(t*1.1)*.033*(1-strength)
    legs[0].rotation.x=Math.sin(gait)*.6*strength;legs[1].rotation.x=-legs[0].rotation.x
    arms[0].rotation.x=-legs[0].rotation.x*.68;arms[1].rotation.x=-arms[0].rotation.x
    scarf.rotation.x=-.22-.10*Math.sin(t*4)-strength*.24
    rig.rotation.y=0
    rig.position.x=0
    for(const limb of limbs){limb.rotation.z=0;limb.rotation.y=0}
    const cushion=seated && ['archive-rug','observatory-ring','orchard-treehouse','haven-circle','teahouse'].includes(seated.id)
    for(const knee of knees)knee.rotation.x=seated?(cushion?-.44:-1.48):0
    for(const blade of blades)blade.visible=skating
    rig.rotation.x=0
    if(skating){
      const lean=Math.sin(gait*.37),glide=Math.min(1,speed/1.4)
      rig.position.y=.072+.022*Math.abs(lean)*glide
      rig.rotation.x=-.07*glide
      rig.rotation.z=lean*.13*glide
      head.rotation.z=-rig.rotation.z*.6
      head.rotation.y=lean*.21*glide
      scarf.rotation.x-=.26*glide
      for(let i=0;i<2;i++){
        const side=i?1:-1,push=Math.max(0,lean*side)*glide
        legs[i].rotation.x=.10-.56*push
        legs[i].rotation.z=side*(.1+.28*push)
        legs[i].rotation.y=-side*(.16+.32*push)
        knees[i].rotation.x=-.10-.22*push
        arms[i].rotation.z=side*(.44+glide*.91)
        arms[i].rotation.x=.23-lean*side*.38
      }
    }else if(seated) {
      rig.position.y=.04
      head.rotation.y=.30*Math.sin(t*.72)
      for(let i=0;i<2;i++) {
        legs[i].rotation.x=cushion?1.77:1.48
        legs[i].rotation.y=cushion?(i?-.34:.34):0
        if(seated.id==='orchard-swing'){
          arms[i].rotation.z=(i?1:-1)*2.87
          arms[i].rotation.x=.09
          legs[i].rotation.x+=.22*Math.sin(t*1.1)
        }else arms[i].rotation.x=(seated.id==='orchard-supper'?1.49:.72)+.12*Math.sin(t*2)
      }
    }
    if(beat!==null) {
      const swing=Math.sin(beat*Math.PI), sway=Math.sin(beat*Math.PI*.5)
      const phase=beat%1
      const spring=4*phase*(1-phase)
      const turn=Math.max(0,(beat%8-6)/2)
      rig.rotation.y=turn*turn*(3-2*turn)*Math.PI*2+sway*.16
      rig.position.x=sway*.16
      rig.position.y=.024+spring*.17
      rig.rotation.z=-sway*.115
      head.rotation.z=sway*.08
      head.rotation.y=-swing*.15
      for(let i=0;i<2;i++) {
        const side=i*2-1
        arms[i].rotation.z=side*(1.05+swing*side*.27+spring*.32)
        arms[i].rotation.x=.35-.44*sway*side
        legs[i].rotation.z=side*(.04+spring*.15)
        legs[i].rotation.x=side*swing*.42
      }
      scarf.rotation.x-=spring*.25
    }
    const blink=t%4.8
    for(const e of eyes)e.scale.y=.063*(blink>4.63?Math.max(.13,Math.abs(blink-4.715)/.085):1)
  }
  function holdString(bearing,lift) {
    head.rotation.x=.36+lift*.25
    head.rotation.y=bearing*.5
    arms[1].rotation.x=2.23+lift*.41
    arms[0].rotation.x=1.22
    arms[0].rotation.z=.34
    arms[1].rotation.z=-.18
    rig.rotation.y=bearing*.17
  }
  function wave(side,t) {
    const lift=side===1?arms[0]:arms[1]
    lift.rotation.z=-side*(2.17+.19*Math.sin(t*5))
    lift.rotation.x=.16
    head.rotation.z=-side*.09
  }
  return {group,head,blades,update,wave,holdString,hand:arms[1],setScarf(color){scarlet.color.set(color)}}
}
