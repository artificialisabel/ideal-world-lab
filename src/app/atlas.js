import { places, byId, gridRef, placeNumber } from './places.js'
import { icon } from './icons.js'

const bounds = { left:-140,right:166,top:-195,bottom:92 }
const norm = p => [(p.x-bounds.left)/(bounds.right-bounds.left),(p.z-bounds.top)/(bounds.bottom-bounds.top)]
const coast = (a,seed) => 1+.086*Math.cos(a*3+seed)+.061*Math.sin(a*5-seed*.6)+.038*Math.sin(a*8+seed*.7)

export function showAtlas(container,{selected,lit,position,yaw,ferry,onFly,onLand,onNotebook,onObserve,onLight,onFerry,onLog,onClose,onGarden,canFly}) {
  container.innerHTML='<div class="atlas-head"><div><h2 id="panel-title">Field atlas</h2><span class="atlas-counter">'+lit.length+' of 5 beacons lit</span></div><button class="close-sheet" aria-label="Close atlas">'+icon('close',16)+'</button></div><div class="atlas-layout"><div class="chart" aria-label="Chart of the five islands"><canvas aria-hidden="true"></canvas></div><article class="atlas-details" aria-live="polite"></article></div><div class="atlas-foot"><span>'+icon('compass',14)+' Common Sky archipelago</span><div class="atlas-links"><button id="atlas-log">Pilot log</button>'+(canFly?'<button id="atlas-ferry">'+icon('ferry',14)+' Island ferry</button>':'')+'</div><span id="atlas-grid"></span></div>'
  container.querySelector('.close-sheet').onclick=onClose
  if(canFly)container.querySelector('#atlas-ferry').onclick=()=>onFerry(selected)
  container.querySelector('#atlas-log').onclick=onLog
  const chart=container.querySelector('.chart'), canvas=chart.querySelector('canvas')
  const pins=new Map()
  for(const place of places) {
    const pin=document.createElement('button')
    pin.className='chart-pin'+(lit.includes(place.id)?' lit':'')
    pin.setAttribute('aria-label',place.name+', '+(lit.includes(place.id)?'beacon lit':'unlit beacon'))
    pin.innerHTML='<span class="pin-dot"></span><span class="pin-name">'+place.name+'</span>'
    const [x,y]=norm(place)
    pin.style.left=(x*100)+'%';pin.style.top=(y*100)+'%'
    pin.onclick=()=>select(place.id);chart.append(pin);pins.set(place.id,pin)
  }
  if(ferry){
    const vessel=document.createElement('button'),[x,y]=norm(ferry.position)
    const port=ferry.docked?ferry.from:ferry.to
    vessel.className='transit-pin';vessel.innerHTML=icon('ferry',15)
    vessel.style.left=(x*100)+'%';vessel.style.top=(y*100)+'%'
    vessel.title='Wayfarer '+(ferry.docked?'at ':'sailing to ')+byId[port].name
    vessel.setAttribute('aria-label',vessel.title+', open ferry timetable')
    vessel.onclick=()=>onFerry(port);chart.append(vessel)
  }
  function select(id) {
    selected=id
    for(const [key,pin] of pins) {
      pin.classList.toggle('active',key===id)
      pin.setAttribute('aria-pressed',String(key===id))
    }
    const p=byId[id], isLit=lit.includes(id)
    container.querySelector('#atlas-grid').textContent='Grid '+gridRef(p.x,p.z)
    container.querySelector('.atlas-details').innerHTML='<div class="atlas-plate"><img src="'+import.meta.env.BASE_URL+'plates/'+p.id+'.webp" alt="'+p.name+' seen from the air"></div><div class="atlas-type">Island '+placeNumber(p.id)+' / '+p.kind+'</div><h3>'+p.name+'</h3><p>'+p.description+'</p><div class="atlas-status">'+icon(isLit?'sun':'spark',15)+(isLit?'Beacon alight':'Unlit beacon')+'</div>'+(isLit?'<details class="note-fold"><summary>Collected field note</summary><p class="atlas-note">'+p.note+'</p></details>':'')+(canFly?'<div class="atlas-actions"><button class="primary" id="atlas-fly">'+icon('plane',16)+' Fly here</button><button class="secondary" id="atlas-land">'+icon('pin',15)+' Visit on foot</button></div>':'')
    if(!canFly&&!isLit){
      const lamp=document.createElement('button');lamp.className='primary';lamp.id='paper-beacon'
      lamp.innerHTML=icon('spark',15)+' Light beacon';lamp.onclick=()=>onLight(id);container.querySelector('.atlas-details').append(lamp)
    }
    const book=document.createElement('button')
    book.className='atlas-notebook';book.innerHTML=icon('book',13)+' Island notebook';book.onclick=()=>onNotebook(id)
    container.querySelector('.atlas-details').append(book)
    if(id==='orchard'){
      const tend=document.createElement('button');tend.className='atlas-notebook'
      tend.innerHTML=icon('sprout',13)+' Common Garden';tend.onclick=onGarden;container.querySelector('.atlas-details').append(tend)
    }
    if(id==='observatory'){
      const watch=document.createElement('button');watch.className='atlas-notebook';watch.innerHTML=icon('spark',13)+' Starfall telescope'
      watch.onclick=onObserve;container.querySelector('.atlas-details').append(watch)
    }
    const fly=container.querySelector('#atlas-fly')
    if(fly) {fly.onclick=()=>onFly(id);container.querySelector('#atlas-land').onclick=()=>onLand(id)}
    draw()
  }
  function draw() {
    const w=chart.clientWidth,h=chart.clientHeight
    if(!w || !h) return
    const dpr=Math.min(devicePixelRatio,2)
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
    const c=canvas.getContext('2d');if(!c)return;c.scale(dpr,dpr)
    c.fillStyle='#e6ede0';c.fillRect(0,0,w,h)
    const pos=p=>{const [x,z]=norm(p);return [x*w,z*h]}
    // Coordinate squares share the same origin and scale as the flight deck.
    c.strokeStyle='#b6c7b76b';c.lineWidth=.7;c.fillStyle='#82998a';c.font='8px "IBM Plex Mono", monospace'
    for(let i=0;i<=10;i++) {
      const [x,y]=pos({x:-146+i*34,z:-190+i*30})
      c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.moveTo(0,y);c.lineTo(w,y);c.stroke()
      if(x>8&&x<w-20) c.fillText(String.fromCharCode(65+i),x+4,12)
      if(y>10&&y<h-15) c.fillText(i+1,5,y+10)
    }
    // Streamlines are a cartographic description of the prevailing westerly wind.
    c.strokeStyle='#9fb8b38c';c.lineWidth=.8
    for(const [ox,oy,angle,scale] of [[.02,.48,-.23,.77],[.26,.12,-.24,.58],[.38,.82,-.21,.93],[.78,.43,-.31,.55],[.78,.89,-.26,.64],[.06,.87,-.1,.65]]) {
      c.save();c.translate(ox*w,oy*h);c.rotate(angle);c.scale(scale,scale)
      for(let i=0;i<3;i++){c.beginPath();c.moveTo(i*5,i*4);c.bezierCurveTo(15,-5+i*4,29,4+i*4,42-i*5,i*4);c.stroke()}
      c.restore()
    }
    const drawRoute=(a,b)=>{
      const [x,y]=pos(a),[xx,yy]=pos(b)
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+xx)*.5+(yy-y)*.11,(y+yy)*.5-(xx-x)*.11,xx,yy);c.stroke()
    }
    c.setLineDash([4,5]);c.lineWidth=1.15;c.strokeStyle='#a89069'
    for(let i=0;i<5;i++)drawRoute(places[i],places[(i+1)%5])
    c.setLineDash([])
    for(let i=0;i<places.length;i++) {
      const p=places[i],[x,y]=pos(p)
      const sx=p.radius*w/(bounds.right-bounds.left),sy=p.radius*h/(bounds.bottom-bounds.top)
      c.save();c.translate(x,y)
      function contour(scale,dy,fill,stroke) {
        c.beginPath()
        for(let j=0;j<=70;j++) {
          const a=j/70*Math.PI*2,r=coast(a,i*1.61)*scale
          const px=Math.cos(a)*sx*r,py=Math.sin(a)*sy*r+dy
          if(j===0)c.moveTo(px,py);else c.lineTo(px,py)
        }
        c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.stroke()}
      }
      c.lineWidth=.8
      contour(1.28,0,null,'#a0b4b0');contour(1.15,0,null,'#bac6b5')
      contour(1.01,3,'#929f89',null);contour(1,0,'#ccd3ac','#91a48a')
      contour(.8,-1,'#bacaa2','#9eaf92');contour(.58,-1,'#aabd97','#99ad8e')
      contour(.35,-2,'#9eb68c','#91a885')
      c.restore()
    }
    if(position) {
      const [x,y]=pos({x:position.x,z:position.z})
      c.save();c.translate(x,y);c.rotate(-yaw);c.fillStyle='#b34f32';c.strokeStyle='#fff8de';c.lineWidth=1.5
      c.beginPath();c.moveTo(0,-9);c.lineTo(5,6);c.lineTo(0,3);c.lineTo(-5,6);c.closePath();c.fill();c.stroke();c.restore()
    }
    const nx=w-28,ny=36
    c.strokeStyle='#597665';c.fillStyle='#597665';c.lineWidth=1
    c.beginPath();c.moveTo(nx,ny-10);c.lineTo(nx+4,ny+8);c.lineTo(nx,ny+5);c.lineTo(nx-4,ny+8);c.closePath();c.stroke()
    c.beginPath();c.moveTo(nx,ny-10);c.lineTo(nx,ny+5);c.lineTo(nx-4,ny+8);c.closePath();c.fill()
    c.font='500 9px "IBM Plex Mono", monospace';c.textAlign='center';c.fillText('N',nx,ny-14)
  }
  const observer=new ResizeObserver(draw);observer.observe(chart)
  select(selected)
  return ()=>observer.disconnect()
}
