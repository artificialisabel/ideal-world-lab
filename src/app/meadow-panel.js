import { icon } from './icons.js'
import { meadowDesigns, meadowHash, markLimit, step, trailLength, trailLimit, validTrail } from './meadow.js'
import './meadow-panel.css'

function flowers(points){
  const petals=['#ffe6a6','#f9c9be','#fffcdd','#d8cefe','#ffbf79']
  const dots=[]
  let next=0
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],dx=points[i][0]-x,dy=points[i][1]-y
    const d=Math.hypot(dx,dy)
    while(next<d){
      const cx=x+next/d*dx,cy=y+next/d*dy
      dots.push('<g transform="translate('+cx+' '+cy+') rotate('+dots.length*47+')" fill="'+petals[dots.length%5]+'"><use href="#meadow-bloom"/></g>')
      next+=1.44
    }
    next-=d
  }
  return dots.join('')
}

export function meadowPanel({sheet,plant,initial}){
  const samples=meadowDesigns()
  let points=initial||samples.Star,template=true,cursor=[32,20],drawing=null
  const undos=[]
  sheet('meadow','Draw with Drizzle',`
    <p id="meadow-help">Drag or tap to draw one continuous trail. Astra will walk it with a rain cloud and leave flowers behind.</p>
    <div class="meadow-tools">
      ${Object.keys(samples).map(s=>'<button data-pattern="'+s+'">'+s+'</button>').join('')}
      <button id="meadow-undo" title="Undo" aria-label="Undo">${icon('undo',17)}</button>
      <button id="meadow-clear">Clear</button>
    </div>
    <svg id="meadow-lawn" role="application" tabindex="0" aria-label="Flower trail. Move with the arrows and add a point with Enter. Backspace undoes a stroke." viewBox="-2 -2 67 45">
      <defs>
        <pattern id="meadow-grass" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".15" fill="#bfd6be"/>
          <path d="M4.25 4.6l-.34-.71.47.3.27-.6.14.86z" fill="#5d9477"/>
        </pattern>
        <g id="meadow-bloom">
          <circle cy="-.32" r=".31"/><circle cy=".32" r=".31"/><circle cx="-.32" r=".31"/><circle cx=".32" r=".31"/>
          <circle r=".22" fill="#d67f37"/>
        </g>
      </defs>
      <rect x="-2" y="-2" width="67" height="45" fill="url(#meadow-grass)"/>
      <polyline stroke="#e1eecc" stroke-width=".22" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <g id="meadow-flowers"></g>
      <circle id="meadow-tip" r=".68" stroke="#fcf6d7" stroke-width=".32" fill="#b2492b"/>
      <circle id="meadow-cursor" r="1.18" stroke="#fff" stroke-width=".23" fill="none" visibility="hidden"/>
    </svg>
    <div class="meadow-meta"><span id="meadow-status" role="status"></span><span id="meadow-distance"></span></div>
    <div class="sheet-actions">
      <button id="meadow-grow" class="primary">${icon('flower',17)} Grow this trail</button>
      <button id="meadow-share" class="secondary">${icon('link',16)} Copy link</button>
    </div>
    <input id="meadow-link" aria-label="Link to flower trail" readonly hidden>
  `,'meadow-dialog')
  const el=id=>document.querySelector('#meadow-'+id)
  const lawn=el('lawn'),tip=el('tip'),status=el('status'),ring=el('cursor')
  function at(dot,[x,y]){
    dot.setAttribute('cx',x)
    dot.setAttribute('cy',y)
  }
  function refresh(){
    const valid=validTrail(points)
    const metres=trailLength(points)
    el('grow').disabled=el('share').disabled=!valid
    el('undo').disabled=!undos.length
    el('clear').disabled=!points.length
    el('link').hidden=true
    lawn.querySelector('polyline').setAttribute('points',points.map(p=>p.join(',')).join(' '))
    el('flowers').innerHTML=flowers(points)
    tip.setAttribute('visibility',points.length?'visible':'hidden')
    if(points.length)at(tip,points.at(-1))
    el('distance').textContent=metres.toFixed(1)+' / '+trailLimit+' m'
    status.textContent=template?'Draw to replace this pattern.':metres>trailLimit?'Trail too long. Undo a stroke.':
      points.length===markLimit?'End of the line.':!valid?'Add another point.':'Tap to extend the line.'
  }
  function change(stroke=[]){
    ring.setAttribute('visibility','hidden')
    if(undos.length===40)undos.shift()
    undos.push({points,template})
    points=stroke.slice()
    template=false
  }
  function mark(x,y){
    if(points.length===markLimit)return
    const point=[Math.max(0,Math.min(63,Math.round(x))),Math.max(0,Math.min(41,Math.round(y)))]
    const prev=points.at(-1)
    if(prev&&prev[0]===point[0]&&prev[1]===point[1])return
    if(prev&&trailLength(points)+step*Math.hypot(prev[0]-point[0],prev[1]-point[1])>trailLimit){
      status.textContent='Trail full. Undo or grow it now.'
      return
    }
    cursor=point
    at(ring,cursor)
    points.push(point)
    refresh()
  }
  const begin=()=>change(template?[]:points)
  function pen(e){
    const rect=lawn.getBoundingClientRect()
    mark(67*(e.clientX-rect.left)/rect.width-2,45*(e.clientY-rect.top)/rect.height-2)
  }
  lawn.onpointerdown=e=>{
    if(drawing!==null||e.button!==0)return
    drawing=e.pointerId
    lawn.setPointerCapture(drawing)
    ring.setAttribute('visibility','hidden')
    begin()
    pen(e)
  }
  lawn.onpointermove=e=>{if(drawing===e.pointerId)pen(e)}
  lawn.onlostpointercapture=e=>{if(drawing===e.pointerId)drawing=null}
  lawn.onkeydown=e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key]
    if(d){
      const speed=e.shiftKey?5:1
      cursor=[Math.max(0,Math.min(63,cursor[0]+d[0]*speed)),Math.max(0,Math.min(41,cursor[1]+d[1]*speed))]
      at(ring,cursor)
      ring.setAttribute('visibility','visible')
      status.textContent='Point '+cursor.join(', ')+'. Enter to plant.'
    }else if(e.key==='Enter'||e.key===' '){begin();mark(...cursor);ring.setAttribute('visibility','visible')}
    else if(e.key==='Backspace')el('undo').click()
    else return
    e.preventDefault()
  }
  el('undo').onclick=()=>{
    if(!undos.length)return
    const prior=undos.pop()
    points=prior.points;template=prior.template
    refresh()
  }
  el('clear').onclick=()=>{change();refresh()}
  for(const button of document.querySelectorAll('[data-pattern]')){
    button.onclick=()=>{change(samples[button.dataset.pattern]);template=true;refresh()}
  }
  el('share').onclick=async()=>{
    const hash=meadowHash(points)
    if(!hash)return
    const input=el('link'),url=new URL(location.pathname,location.href)
    url.hash=hash
    input.value=url.href
    try{await navigator.clipboard.writeText(url.href);status.textContent='Flower trail link copied.'}
    catch{input.hidden=false;input.select();status.textContent='Copy your link below.'}
  }
  el('grow').onclick=()=>{if(validTrail(points))plant(points)}
  refresh()
}
