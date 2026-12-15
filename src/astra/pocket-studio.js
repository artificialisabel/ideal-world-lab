import * as T from 'three/webgpu'
import { swatch } from './pocket-swatches.js'
import { plots, spacing, tileAt } from '../app/pocket.js'

export function pocketStudio(site,world,scene,sky,avatar,plane,reduced){
  const {center}=site.island
  const stamps=new Map()
  function thumbnail(type){
    if(!stamps.has(type))stamps.set(type,swatch(site.model(type)))
    return stamps.get(type)
  }
  const camera=new T.PerspectiveCamera(32,1,.35,850)
  const eye=new T.Vector3(),target=new T.Vector3()
  const ray=new T.Raycaster(),point=new T.Vector3()
  const meadow=new T.Plane(new T.Vector3(0,1,0),-center.y)
  const layer=new T.Group()
  layer.position.copy(center)
  layer.visible=false
  scene.add(layer)
  const corners=[]
  const s=spacing/2-.19
  for(const {x,z} of plots)for(const a of [-1,1])for(const b of [-1,1]){
    corners.push(x+a*(s-.65),.153,z+b*s,x+a*s,.153,z+b*s,
      x+a*s,.153,z+b*(s-.65),x+a*s,.153,z+b*s)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(corners,3))
  const guides=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xfff7db,transparent:true,opacity:.78,toneMapped:false}))
  layer.add(guides)
  const hover=new T.Group()
  layer.add(hover)
  const mat=new T.MeshBasicMaterial({color:0xffcc51,toneMapped:false,transparent:true,opacity:.3,depthWrite:false,depthTest:false})
  const fill=new T.Mesh(new T.PlaneGeometry(4.56,4.56).rotateX(-Math.PI/2),mat)
  fill.renderOrder=5;hover.add(fill)
  const outline=mat.clone()
  outline.opacity=1
  for(let i=0;i<4;i++){
    const side=new T.Mesh(new T.BoxGeometry(4.62,.09,.115),outline)
    side.rotation.y=i*Math.PI/2
    side.position.set(2.25*Math.sin(side.rotation.y),0,2.25*Math.cos(side.rotation.y))
    side.renderOrder=6;hover.add(side)
  }
  let season='summer',time=0
  let panel,previous,azimuth=.31,turn=0,zoom=1,lastWidth,lastHeight
  let selected=-1,peek=false,anchor=-1
  const origin=new T.Vector3()
  function highlight(i,erase=false){
    selected=i
    hover.visible=i>=0
    if(i<0)return
    const {x,z}=plots[i]
    hover.position.set(x,.21,z)
    mat.color.set(erase?0xff6940:0xffd360);outline.color.copy(mat.color)
  }
  function start(element,settings){
    panel=element
    previous={whale:world.whale.group.visible,avatar:avatar.visible,plane:plane.visible,light:sky.preset}
    season=settings.season
    if(settings.hour!==sky.preset)sky.applySky(settings.hour)
    avatar.visible=plane.visible=world.callers.visible=world.whale.group.visible=false
    layer.visible=true
    turn=0;azimuth=.31;zoom=1;anchor=-1;peek=false;guides.visible=true
    origin.copy(center)
    highlight(-1)
  }
  function stop(){
    if(!panel)return
    panel=null;layer.visible=false
    avatar.visible=previous.avatar;plane.visible=previous.plane;world.callers.visible=true
    world.whale.group.visible=previous.whale
    sky.applySky(previous.light)
    sky.lightAt(center)
  }
  function draw(renderer,dt,width,height,t){
    lastWidth=width;lastHeight=height;time=t
    const r=panel.getBoundingClientRect()
    if(r.width<1||r.height<1)return
    const goal=turn*Math.PI/2+.31
    azimuth=reduced?goal:T.MathUtils.damp(azimuth,goal,11,dt)
    const elevation=peek?.47:.99
    const distance=Math.max(peek?35:39,42*r.height/r.width)/(2*Math.tan(camera.fov*Math.PI/360)*zoom)
    const reach=Math.max(0,1-1/zoom)
    target.copy(center)
    if(anchor>=0){
      target.x+=plots[anchor].x*reach
      target.z+=plots[anchor].z*reach
    }
    target.y+=peek?1.27:.68
    origin.lerp(target,reduced?1:1-Math.exp(-dt*10))
    eye.set(Math.sin(azimuth)*Math.cos(elevation),Math.sin(elevation),Math.cos(azimuth)*Math.cos(elevation)).multiplyScalar(distance).add(origin)
    camera.position.copy(eye);camera.lookAt(origin)
    camera.setViewOffset(r.width,r.height,-r.left,-r.top,width,height)
    sky.lightAt(center);sky.update(t,camera)
    renderer.render(scene,camera)
  }
  function pick(x,y){
    if(!panel||!lastWidth)return -1
    ray.setFromCamera({x:x/lastWidth*2-1,y:1-y/lastHeight*2},camera)
    if(!ray.ray.intersectPlane(meadow,point))return -1
    const xCell=(point.x-center.x)/spacing,zCell=(point.z-center.z)/spacing
    const i=tileAt(Math.round(xCell),Math.round(zCell))
    // A high roof can project onto the plot behind it. Honour a direct
    // hit on a building but always reserve the middle of each plot for
    // tapping that plot, even in rows of tall towers on a small screen.
    if(i>=0 && Math.hypot(xCell-plots[i].col,zCell-plots[i].row)<.25)return i
    const hit=ray.intersectObjects(site.village.children,false)[0]
    return hit?.object.userData.plot??i
  }
  return {
    start,stop,draw,pick,highlight,thumbnail,camera,
    get season(){return season},
    get hour(){return sky.preset},
    changeSeason(id){season=id},
    postcard(w,h){
      const view=new T.PerspectiveCamera(33,w/h,.35,850)
      const distance=39.5/(2*Math.tan(view.fov*Math.PI/360))
      const angle=.55
      const look=center.clone()
      look.y-=2.84;look.z+=1.68
      view.position.set(Math.sin(azimuth)*Math.cos(angle),Math.sin(angle),Math.cos(azimuth)*Math.cos(angle)).multiplyScalar(distance).add(look)
      view.lookAt(look)
      sky.update(time,view)
      layer.visible=false
      return {view,resolution:new T.Vector2(),restore(){layer.visible=true}}
    },
    get active(){return !!panel},get turn(){return turn},
    orbit(step){turn+=step},
    magnify(k){
      if(k>1&&selected>=0)anchor=selected
      zoom=T.MathUtils.clamp(zoom*k,.82,1.9)
      if(zoom<=1)anchor=-1
      return zoom
    },
    look(v){peek=v;guides.visible=!v;highlight(-1)},
    light(){sky.applySky((sky.preset+1)%3);return sky.preset},
  }
}
