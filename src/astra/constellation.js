import * as T from 'three/webgpu'
import { stars,firstChart } from '../app/stars.js'

const center=new T.Vector3(-.60,.59,-.65).normalize()
const right=new T.Vector3().crossVectors(center,new T.Vector3(0,1,0)).normalize()
const up=new T.Vector3().crossVectors(right,center).normalize()
const directions=stars.map(p=>center.clone().addScaledVector(right,(p.x-.5)*1.06).addScaledVector(up,(.5-p.y)*.59).normalize())
export function createConstellation(scene) {
  const group=new T.Group();group.name='Starfall sky survey';scene.add(group)
  const paper=document.createElement('canvas');paper.width=paper.height=96
  const c=paper.getContext('2d');const halo=c.createRadialGradient(48,48,0,48,48,46)
  halo.addColorStop(0,'rgba(255,251,210,1)');halo.addColorStop(.09,'rgba(255,247,196,.96)')
  halo.addColorStop(.23,'rgba(255,220,150,.38)');halo.addColorStop(.52,'rgba(255,213,146,.09)');halo.addColorStop(1,'rgba(255,220,170,0)')
  c.fillStyle=halo;c.fillRect(0,0,96,96)
  c.beginPath();c.moveTo(48,15);c.lineTo(51,44);c.lineTo(76,48);c.lineTo(51,51);c.lineTo(48,80);c.lineTo(45,51);c.lineTo(20,48);c.lineTo(45,45);c.closePath();c.fillStyle='#fff6cc';c.fill()
  const texture=new T.CanvasTexture(paper);texture.colorSpace=T.SRGBColorSpace
  const spriteMat=new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false,fog:false,toneMapped:false})
  const points=directions.map((v,i)=>{
    const s=new T.Sprite(spriteMat);s.position.copy(v).multiplyScalar(490);s.scale.setScalar(3.3+(i%4)*.42);s.renderOrder=-60;group.add(s);return s
  })
  const geo=new T.BufferGeometry()
  const positions=new T.Float32BufferAttribute(new Float32Array(11*9*3),3)
  geo.setAttribute('position',positions)
  geo.boundingSphere=new T.Sphere(new T.Vector3(),491)
  const sample=new T.Vector3()
  const line=new T.Line(geo,new T.LineBasicMaterial({color:0xf7d798,transparent:true,opacity:.78,fog:false,depthWrite:false,toneMapped:false}))
  line.renderOrder=-61;group.add(line)
  let selected=new Set()
  function set(chart) {
    const shape=chart||firstChart
    selected=new Set(shape.points)
    let count=0
    // Great-circle interpolation keeps each connection on the celestial sphere.
    for(let i=1;i<shape.points.length;i++){
      const a=directions[shape.points[i-1]],b=directions[shape.points[i]]
      for(let j=0;j<=8;j++){
        sample.copy(a).lerp(b,j/8).normalize().multiplyScalar(490)
        positions.setXYZ(count++,sample.x,sample.y,sample.z)
      }
    }
    geo.setDrawRange(0,count)
    positions.needsUpdate=true
  }
  function update(t,camera,night,observing) {
    group.visible=night
    if(!night)return
    group.position.copy(camera.position)
    for(let i=0;i<points.length;i++){
      const chosen=selected.has(i),s=points[i]
      s.visible=chosen||observing
      s.scale.setScalar((chosen?5.3+(i%4)*.7:1.9)*(1+.05*Math.sin(t*1.4+i)))
    }
    line.material.opacity=observing?.85:.57
  }
  set(firstChart)
  return {set,update,direction:center}
}

// The same visitor sketch is exhibited on Fable's brass-framed paper chart.
export function paintWallChart(frame,chart) {
  if(!frame)return
  frame.redraw()
  if(chart&&chart!==firstChart){
    const c=frame.canvas.getContext('2d'),area=frame.plotArea
    const path=chart.points.map(i=>[area.x+stars[i].x*area.w,area.y+stars[i].y*area.h])
    c.save()
    c.lineWidth=2.9;c.strokeStyle='#f1ce86';c.shadowColor='#f4bb57';c.shadowBlur=4
    c.beginPath()
    path.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()
    for(const [x,y] of path){c.fillStyle='#fff2bd';c.beginPath();c.arc(x,y,4.5,0,Math.PI*2);c.fill()}
    c.shadowBlur=0;c.fillStyle='#18224a';c.fillRect(15,268,482,69)
    c.fillStyle='#fff3dc';c.font='italic 38px "Instrument Serif", Georgia, serif'
    c.textAlign='center';c.textBaseline='middle';c.fillText(chart.name,256,292,463)
    c.fillStyle='#e8bf76';c.font='600 13px "DM Sans", sans-serif'
    c.fillText(new Set(chart.points).size+' STARS  ·  STARFALL VISITOR SURVEY',256,325,463)
    c.restore()
  }
  frame.texture.needsUpdate=true
}
