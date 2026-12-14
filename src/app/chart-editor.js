import { stars,validChart,chartTitle } from './stars.js'
import { icon } from './icons.js'

export function chartEditor(container,initial,onSave,onClose) {
  const selected=initial?[...initial.points]:[]
  container.innerHTML='<section class="sheet chart-editor"><div class="sheet-header"><h2 id="panel-title">Star chart</h2><button class="close-sheet" aria-label="Close star chart">'+icon('close',16)+'</button></div><p>Choose three to twelve stars in order to draw a constellation.</p><div class="star-field" role="group" aria-label="Selectable stars. Use arrow keys to move and Enter to connect."><canvas aria-hidden="true"></canvas></div><div class="chart-tools"><span id="star-count" aria-live="polite"></span><button class="chart-undo" id="undo-star">Undo</button><button class="chart-undo" id="clear-stars">Clear sketch</button></div><label class="chart-name">Constellation name<input id="chart-name" maxlength="36" placeholder="The Lantern Fox" autocomplete="off"></label><div class="sheet-actions"><button class="primary" id="chart-save">'+icon('spark',16)+' Save to my sky</button><span class="chart-feedback" id="chart-feedback" role="status"></span></div></section>'
  const field=container.querySelector('.star-field'),canvas=field.querySelector('canvas'),pins=[]
  const q=s=>container.querySelector(s)
  q('.close-sheet').onclick=onClose;q('#chart-name').value=initial?.name||''
  let cursor=0
  function focusStar(i) {
    cursor=i;pins.forEach((pin,j)=>pin.tabIndex=j===i?0:-1);pins[i].focus({preventScroll:true})
  }
  function choose(i) {
    if(selected.length>=12){q('#chart-feedback').textContent='Twelve stars connected. Undo a point to try another.';return}
    if(selected.at(-1)===i)return
    selected.push(i);cursor=i;q('#chart-feedback').textContent='';refresh()
  }
  for(const s of stars){
    const pin=document.createElement('button');pin.className='star-pin';pin.tabIndex=s.index===0?0:-1
    pin.style.left=(s.x*100)+'%';pin.style.top=(s.y*100)+'%';pin.title=s.name;pin.setAttribute('aria-label','Connect '+s.name)
    pin.innerHTML='<i></i>';pin.onclick=()=>choose(s.index)
    pin.addEventListener('keydown',e=>{
      const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
      if(!dir){if(e.key==='Backspace'){e.preventDefault();selected.pop();refresh()}return}
      e.preventDefault()
      let best=null,score=Infinity
      for(const other of stars){
        const dx=(other.x-s.x)*field.clientWidth,dy=(other.y-s.y)*field.clientHeight
        const forward=dx*dir[0]+dy*dir[1]
        if(forward<=1)continue
        const across=Math.abs(dx*dir[1]-dy*dir[0]),cost=Math.hypot(dx,dy)+across*1.8
        if(cost<score){best=other.index;score=cost}
      }
      if(best!==null)focusStar(best)
    })
    field.append(pin);pins.push(pin)
  }
  function draw() {
    const w=field.clientWidth,h=field.clientHeight
    if(!w||!h)return
    const ratio=Math.min(devicePixelRatio,2);canvas.width=w*ratio;canvas.height=h*ratio
    const c=canvas.getContext('2d');if(!c)return;c.scale(ratio,ratio)
    const gradient=c.createLinearGradient(0,0,w,h);gradient.addColorStop(0,'#243f50');gradient.addColorStop(.55,'#223748');gradient.addColorStop(1,'#172c3c')
    c.fillStyle=gradient;c.fillRect(0,0,w,h)
    c.strokeStyle='#9abaad32';c.lineWidth=.7
    for(let k=-2;k<10;k++){c.beginPath();c.moveTo(k*w/7,-1);c.bezierCurveTo((k+.04)*w/7,h*.26,(k+.15)*w/7,h*.76,(k+.38)*w/7,h);c.stroke()}
    for(let j=0;j<6;j++){c.beginPath();c.moveTo(0,j*h/5);c.bezierCurveTo(w*.3,j*h/5+h*.07,w*.7,j*h/5+h*.02,w,j*h/5-h*.02);c.stroke()}
    let seed=547
    const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
    for(let i=0;i<155;i++){c.fillStyle='rgba(226,232,207,'+(.13+random()*.42)+')';c.beginPath();c.arc(random()*w,random()*h,.35+random()*.55,0,Math.PI*2);c.fill()}
    if(selected.length){
      c.strokeStyle='#f1c77e';c.lineWidth=1.6;c.shadowColor='#ffdb90';c.shadowBlur=4;c.beginPath()
      selected.forEach((id,i)=>{const p=stars[id];if(i)c.lineTo(p.x*w,p.y*h);else c.moveTo(p.x*w,p.y*h)});c.stroke();c.shadowBlur=0
    }
  }
  function refresh() {
    pins.forEach((pin,i)=>{pin.classList.toggle('joined',selected.includes(i));pin.classList.toggle('tail',selected.at(-1)===i);pin.tabIndex=i===cursor?0:-1})
    q('#star-count').textContent=selected.length+' / 12 stars'+(selected.length?' · '+stars[selected.at(-1)].name:'')
    q('#undo-star').disabled=q('#clear-stars').disabled=!selected.length
    q('#chart-save').disabled=new Set(selected).size<3;draw()
  }
  q('#undo-star').onclick=()=>{selected.pop();q('#chart-feedback').textContent='';refresh()}
  q('#clear-stars').onclick=()=>{selected.length=0;q('#chart-feedback').textContent='';refresh()}
  q('#chart-save').onclick=()=>{
    const chart=validChart({name:chartTitle(q('#chart-name').value),points:selected})
    if(chart)onSave(chart)
  }
  const observer=new ResizeObserver(draw);observer.observe(field);refresh()
  return ()=>observer.disconnect()
}
