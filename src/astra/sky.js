import * as T from 'three/webgpu'
import { createFlurries } from './snow.js'

const overcast=[
  ['#8ba8c0','#c4d4e5','#e3e8ef','#c0d3e3','#9bbad2','#708daf'],
  ['#858eaf','#c0bfd8','#ffe3cd','#e7bbc2','#9a9ec5','#626f9a'],
  ['#394d6d','#526488','#9faec4','#6c799b','#344c73','#193055'],
]


function random(seed) {
  return () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296 }
}

export const skies = [
  { id: 'morning', name: 'Morning light', colors: ['#7faeba','#a1cfd3','#c4ded8','#94cedd','#61adc9','#438aa8'], fog: '#bbd6d3', sun: '#ffedc8', light: 2.12, sky: '#eaf4ed', ground: '#a6a290', cloud: '#fffbed' },
  { id: 'sunset', name: 'Apricot dusk', colors: ['#a5a6bb','#cec2c5','#ffd5aa','#efbdac','#b5a5bc','#717eaa'], fog: '#ead1c4', sun: '#ffcf96', light: 1.82, sky: '#f5d8ca', ground: '#95899f', cloud: '#ffd4bb' },
  { id: 'night', name: 'Blue hour', colors: ['#475d73','#5e7689','#a6b4b8','#778e9f','#3d587c','#203451'], fog: '#788e9e', sun: '#dceafa', light: .61, sky: '#bdcfee', ground: '#687b87', cloud: '#919ec2' },
]

export function createSky(scene) {
  const rand = random(621)
  const group = new T.Group()
  scene.add(group)
  const levels = [-1, -.24, -.015, .13, .48, 1]
  let preset = 0,lightweight=false,lastShadow=-10
  const sphere = new T.SphereGeometry(650,64,48)
  const vertices = sphere.attributes.position
  const colors = new Float32Array(vertices.count * 3)
  const skyColors = new T.BufferAttribute(colors,3)
  sphere.setAttribute('color',skyColors)
  const dome = new T.Mesh(sphere,new T.MeshBasicMaterial({ side:T.BackSide,vertexColors:true,depthWrite:false,fog:false,toneMapped:false }))
  dome.renderOrder = -100
  group.add(dome)
  const hemi = new T.HemisphereLight(0xfff3da,0x8da5a1,1.88)
  const sun = new T.DirectionalLight(0xffedcb,2.1)
  sun.position.set(-78,105,68)
  sun.castShadow = true
  sun.shadow.autoUpdate=false
  sun.shadow.needsUpdate=true
  sun.shadow.mapSize.set(1536,1536)
  Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:280})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = .065
  sun.shadow.bias = -.00025
  scene.add(hemi,sun,sun.target)
  scene.fog = new T.FogExp2(0xbad8d8,.0032)
  const billows = []
  const textures = []
  const loader = new T.TextureLoader()
  const nightMat=new T.MeshBasicMaterial({side:T.BackSide,depthWrite:false,fog:false,toneMapped:false})
  nightMat.color.setHex(0xc1cdeb)
  const nightDome=new T.Mesh(new T.SphereGeometry(618,72,48),nightMat)
  nightDome.visible=false;nightDome.renderOrder=-92;group.add(nightDome)
  let nightLoading=false,nightReady=false,moonLoading=false,moonReady=false
  const moon=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false}))
  moon.visible=false;moon.scale.set(20,20,1);moon.renderOrder=-45;group.add(moon)
  function loadMoon(){
    if(moonLoading)return
    moonLoading=true
    loader.load(import.meta.env.BASE_URL+'sky/moon.webp',texture=>{
      texture.colorSpace=T.SRGBColorSpace;moon.material.map=texture;moon.material.needsUpdate=true;moonReady=true
      moon.visible=preset===2;disk.visible=!moon.visible
    },undefined,()=>{moonLoading=false})
  }
  function loadNight() {
    if(nightLoading)return
    nightLoading=true
    loader.load(import.meta.env.BASE_URL+'sky/night-sky.webp',texture=>{
      texture.colorSpace=T.SRGBColorSpace
      nightMat.map=texture;nightMat.needsUpdate=true;nightReady=true;nightDome.visible=preset===2
    },undefined,()=>{nightLoading=false})
  }
  for (let i=0;i<6;i++) {
    const tex=loader.load(import.meta.env.BASE_URL+'sky/cumulus-'+i+'.webp')
    tex.colorSpace = T.SRGBColorSpace
    textures.push(tex)
  }
  function cloud(x,y,z,width,stretch,opacity,layer) {
    const mat = new T.SpriteMaterial({ map:textures[Math.floor(rand()*textures.length)],transparent:true,depthWrite:false,fog:true,toneMapped:false,color:0xfffbed,opacity })
    const mesh = new T.Sprite(mat)
    mesh.position.set(x,y,z)
    mesh.scale.set(width,width*.44*stretch,1)
    group.add(mesh)
    billows.push({mesh,x,z,wave:rand()*6,layer})
  }
  // Large shelves frame a lower sea of clouds. The playable airspace stays open.
  for (let i=0;i<68;i++) {
    const angle=rand()*Math.PI*2
    const distance = 155+rand()*238
    cloud(Math.cos(angle)*distance,-29+rand()*46,Math.sin(angle)*distance-44,
      74+rand()*93,.76+rand()*.5,.82+rand()*.16,1)
  }
  for (let i=0;i<63;i++) {
    cloud((rand()-.5)*580,-42-rand()*35,(rand()-.5)*560-42,74+rand()*99,.70+rand()*.60,.91,0)
  }
  // A few close puffs give a moving pilot parallax beneath the cliffs.
  for (const [x,y,z,w] of [[-52,-23,30,50],[51,-31,-5,62],[12,-29,-60,54],[102,-31,0,58],[-100,-25,-114,61],[62,-36,-136,62]]) {
    cloud(x,y,z,w,.9,.93,0)
  }
  const stars = new Float32Array(460*3)
  for(let i=0;i<stars.length;i+=3) {
    const a=rand()*Math.PI*2, h=.035+rand()*.95, r=Math.sqrt(1-h*h)
    stars[i]=Math.cos(a)*r*550;stars[i+1]=h*550;stars[i+2]=Math.sin(a)*r*550
  }
  const starGeo = new T.BufferGeometry()
  starGeo.setAttribute('position',new T.BufferAttribute(stars,3))
  const starfield = new T.Points(starGeo,new T.PointsMaterial({color:0xfff0d8,size:.72,transparent:true,opacity:.88,fog:false,depthWrite:false}))
  group.add(starfield)
  const diskMaterial = new T.MeshBasicMaterial({color:0xfff6d2,fog:false})
  const disk = new T.Mesh(new T.SphereGeometry(8.5,32,20),diskMaterial)
  group.add(disk)
  const c = new T.Color()
  const sunDirection = new T.Vector3(-.76,.21,-.62).normalize()
  const sunTint=new T.Color()
  let winter=0,dusting=0,flurries
  function setWinter(value,shelter,reduced){
    if(value>0)flurries??=createFlurries(scene,shelter,reduced)
    winter=value
    const amount=Math.round(value*40)/40
    if(amount===dusting)return
    dusting=amount
    applySky(preset)
  }
  function applySky(index) {
    preset=index
    const s=skies[index]
    const gradient=s.colors.map((h,i)=>new T.Color(h).lerp(c.set(overcast[index][i]),dusting))
    for(let i=0;i<vertices.count;i++) {
      const h=vertices.getY(i)/650
      let j=0
      while(j<levels.length-2 && h>levels[j+1]) j++
      const f=T.MathUtils.clamp((h-levels[j])/(levels[j+1]-levels[j]),0,1)
      c.copy(gradient[j]).lerp(gradient[j+1],f*f*(3-2*f))
      const facing=(vertices.getX(i)*sunDirection.x+vertices.getY(i)*sunDirection.y+vertices.getZ(i)*sunDirection.z)/650
      const glow=Math.exp((facing-1)*14)*(index===2?.12:.42)
      c.lerp(sunTint.set(index===2?'#b9cbd4':'#ffe5ac'),glow)
      skyColors.setXYZ(i,c.r,c.g,c.b)
    }
    skyColors.needsUpdate=true
    scene.background = gradient[1]
    scene.fog.color.set(s.fog).lerp(c.set(overcast[index][1]),dusting)
    scene.fog.density=.0032+.0021*dusting
    sun.color.set(s.sun);sun.intensity=s.light*(1-.22*dusting)
    hemi.color.set(s.sky);hemi.groundColor.set(s.ground).lerp(c.set(index===2?'#75869a':'#b3c2d2'),dusting)
    hemi.intensity = index === 2 ? .93 : 1.25
    billows.forEach(({mesh})=>mesh.material.color.set(s.cloud))
    if(index===2){loadNight();loadMoon()}
    moon.visible=index===2&&moonReady;disk.visible=!moon.visible
    nightDome.visible=index===2&&nightReady
    starfield.visible=index===2
    diskMaterial.color.set(index===2 ? 0xffe8c8 : 0xfff2c9)
    disk.scale.setScalar(index===1?1.3:.9)
  }
  applySky(0)
  function update(t,camera) {
    flurries?.draw(camera,t,winter,lightweight)
    if(t<lastShadow || t-lastShadow>(lightweight?.20:.065)){
      sun.shadow.needsUpdate=true;lastShadow=t
    }
    dome.position.copy(camera.position);nightDome.position.copy(camera.position)
    starfield.position.copy(camera.position)
    disk.position.copy(camera.position).addScaledVector(sunDirection,420);moon.position.copy(disk.position)
    for (const item of billows) {
      item.mesh.position.x=item.x+Math.sin(t*.018+item.wave)*(item.layer?3.0:1.8)
      item.mesh.position.z=item.z+Math.sin(t*.012+item.wave)*1.2
    }
  }
  const lightOffset = new T.Vector3(-68,104,64)
  function lightAt(focus) {
    sun.target.position.copy(focus)
    sun.position.copy(focus).add(lightOffset)
  }
  function setLightweight(value){
    lightweight=value
    billows.forEach(({mesh},i)=>{mesh.visible=!value || i%3!==0})
    sun.shadow.needsUpdate=true
  }
  return {update,setWinter,applySky,lightAt,setLightweight,get preset(){return preset}}
}
