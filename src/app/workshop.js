import { icon } from './icons.js'
import { courses,courseById,courseLength,clockTime,liveries,getLivery } from './courses.js'

function courseSketch(canvas,course) {
  const c=canvas.getContext('2d'),w=320,h=150
  canvas.width=w;canvas.height=h
  const points=[course.start,...course.gates]
  const xs=points.map(p=>p[0]), zs=points.map(p=>p[2])
  const xmin=Math.min(...xs),xmax=Math.max(...xs),zmin=Math.min(...zs),zmax=Math.max(...zs)
  const scale=Math.min((w-36)/(xmax-xmin),(h-28)/(zmax-zmin))
  const xy=([x,,z])=>[(x-(xmin+xmax)/2)*scale+w/2,(z-(zmin+zmax)/2)*scale+h/2]
  c.fillStyle='#e6ebda';c.fillRect(0,0,w,h)
  c.strokeStyle='#c5d0be';c.lineWidth=.7
  for(let i=0;i<w;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke()}
  for(let i=0;i<h;i+=16){c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke()}
  c.strokeStyle='#648579';c.lineWidth=2;c.setLineDash([5,4]);c.beginPath()
  points.forEach((p,i)=>{const [x,y]=xy(p);if(i)c.lineTo(x,y);else c.moveTo(x,y)})
  c.stroke();c.setLineDash([])
  points.forEach((p,i)=>{
    const [x,y]=xy(p);c.beginPath();c.arc(x,y,i===0?4.5:3.6,0,Math.PI*2)
    c.fillStyle=i===0?'#bb6140':'#fbf4db';c.fill();c.strokeStyle=i===0?'#a75b3c':'#52766c';c.lineWidth=1.5;c.stroke()
  })
}
export function createWorkshop({sim,log,sheet,close,write,launch}) {
  function open() {
    const paint=getLivery(log.livery)
    const choices=liveries.map(l=>{
      const locked=l.id==='airmail'&&log.delivered.length<5
      const hex='#'+l.body.toString(16).padStart(6,'0')
      return '<button class="paint-choice" data-paint="'+l.id+'" aria-pressed="'+(l.id===paint.id)+'" '+(locked?'disabled title="Complete the five Sky Post deliveries"':'')+'><i style="background:'+hex+'"></i>'+l.name+(locked?' · 5 stamps':'')+'</button>'
    }).join('')
    sheet('workshop','The Sunlark’s berth','<img class="aircraft-plate" src="'+import.meta.env.BASE_URL+'plates/sunlark-'+paint.id+'.webp" alt="The Sunlark seaplane in its '+paint.name+' livery"><div class="workshop-label">Aircraft livery</div><div class="paint-choices">'+choices+'</div><p class="smallprint">Astra’s two-float sunship has linen wings, brass struts, and a spare seat’s worth of room for the post.</p><div class="sheet-actions"><button class="primary" id="workshop-trails">'+icon('wind',16)+' Fly a wind trail</button><button class="secondary" id="workshop-done">Done</button></div>','workshop-dialog')
    document.querySelectorAll('[data-paint]').forEach(b=>b.onclick=()=>{
      log.livery=b.dataset.paint;write();sim()?.setLivery(log.livery)
      const img=document.querySelector('.aircraft-plate');img.src=import.meta.env.BASE_URL+'plates/sunlark-'+log.livery+'.webp'
      img.alt='The Sunlark seaplane in its '+getLivery(log.livery).name+' livery'
      document.querySelectorAll('[data-paint]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
    })
    document.querySelector('#workshop-trails').onclick=()=>trails();document.querySelector('#workshop-done').onclick=close
  }
  function trails(id='harbor') {
    const selected=courseById[id]
    const tabs=courses.map(c=>'<button class="trail-choice" data-trail="'+c.id+'" aria-pressed="'+(id===c.id)+'">'+c.name+'</button>').join('')
    sheet('trails','Wind trails','<p>Take the controls and fly through each marked hoop. The clock records your own best flight.</p><div class="trail-options">'+tabs+'</div><div class="trail-brief"><canvas id="trail-sketch" aria-label="Overhead course plan"></canvas><div><span class="atlas-type">'+selected.skill+'</span><h3>'+selected.name+'</h3><p>'+selected.description+'</p></div></div><div class="trail-stats"><span>'+selected.gates.length+' gates</span><span>'+courseLength(selected)+' m</span><span>Best '+(log.best[id]?clockTime(log.best[id]):'—')+'</span></div><div class="sheet-actions"><button class="primary" id="trail-launch">'+icon('plane',15)+' Start trail</button><button class="secondary" id="trail-back">Workshop</button></div>','workshop-dialog')
    courseSketch(document.querySelector('#trail-sketch'),selected)
    document.querySelectorAll('[data-trail]').forEach(b=>b.onclick=()=>trails(b.dataset.trail))
    document.querySelector('#trail-launch').onclick=()=>launch(id)
    document.querySelector('#trail-back').onclick=open
  }
  function settings() {
    const rows=[
      ['view','Flight view',[['chase','Chase'],['cockpit','Cockpit']],log.cockpit?'cockpit':'chase'],
      ['walk','Walking view',[['follow','Follow Astra'],['eyes','Eye level']],log.eyeLevel?'eyes':'follow'],
      ['talk','Island greetings',[['bubble','Speech bubbles'],['text','Captions']],log.captions?'text':'bubble'],
      ['quality','Graphics',[['auto','Automatic'],['full','Full detail'],['light','Lower power']],log.quality],
      ['sky','Light',[['0','Morning'],['1','Dusk'],['2','Blue hour']],String(log.sky)],
    ]
    const html=rows.map(([id,name,opts,value])=>'<fieldset class="setting-row"><legend>'+name+'</legend>'+opts.map(([key,label])=>'<button data-setting="'+id+'" data-value="'+key+'" aria-pressed="'+(key===value)+'">'+label+'</button>').join('')+'</fieldset>').join('')
    sheet('settings','Flight settings',html+'<label class="volume-setting">Sound level <output id="volume-output">'+Math.round(log.volume*100)+'%</output><input id="volume-level" type="range" min="0" max="100" value="'+Math.round(log.volume*100)+'"></label><p class="smallprint">Rendering with '+sim().backend+'. Your choices are saved on this device.</p><div class="sheet-actions"><button class="primary" id="settings-done">Done</button></div>')
    document.querySelectorAll('[data-setting]').forEach(b=>b.onclick=()=>{
      const name=b.dataset.setting,value=b.dataset.value
      if(name==='view'){log.cockpit=value==='cockpit';sim().setCockpit(log.cockpit)}
      if(name==='walk'){log.eyeLevel=value==='eyes';sim().setEyeLevel(log.eyeLevel)}
      if(name==='talk')log.captions=value==='text'
      if(name==='quality'){log.quality=value;sim().setQuality(value)}
      if(name==='sky'){log.sky=Number(value);sim().setSky(log.sky)}
      document.querySelectorAll('[data-setting="'+name+'"]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));write()
    })
    document.querySelector('#volume-level').oninput=e=>{
      log.volume=Number(e.target.value)/100
      document.querySelector('#volume-output').textContent=e.target.value+'%';write()
    }
    document.querySelector('#settings-done').onclick=close
  }
  return {open,trails,settings}
}
