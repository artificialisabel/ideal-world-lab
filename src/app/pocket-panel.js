import { seasons, seasonById } from './seasons.js'
import { icon } from './icons.js'
import { plots, tileAt, tile, palette, place, pocketLink, emptyPlan, firstPocket, sevenBells } from './pocket.js'
import './pocket-panel.css'

const tool=(id,label,glyph,extra='')=>'<button type="button" id="isle-'+id+'" class="isle-tool '+extra+'" title="'+label+'" aria-label="'+label+'">'+icon(glyph,18)+'</button>'
const arrow='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7"/></svg>'
const directions=['south','east','north','west']
const tools=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,0]
const markup=`
<div class="isle-desk">
  <div class="isle-stage" tabindex="0" role="application" aria-label="Island plan. Choose a piece, move with the arrow keys and press Enter to build. R turns the piece. Delete removes it."></div>
  <header class="isle-band">
    <button class="isle-title" id="isle-name" title="Name this island and write a welcome note">
      <span class="isle-kicker">Pocket Island</span>
      <span id="panel-title"></span>
      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 16 17 3l4 4L8 20l-5 1 1-5Zm10-10 4 4"/></svg>
    </button>
    <div class="isle-controls">
      ${tool('library','My islands','book')}
      ${tool('sky','Change time of day','sun')}
      ${tool('share','Share island','link')}
      <button id="isle-visit" class="primary">${icon('plane',17)} Visit <span>on foot</span></button>
      ${tool('exit','Close','close')}
    </div>
  </header>
  <section class="isle-case" aria-label="Building pieces">
    <div class="isle-row">
      <span id="isle-piece"></span>
      <button id="isle-turn" class="isle-tool" title="Turn the next piece (R)" aria-label="Turn the next piece">${arrow}</button>
      ${tool('undo','Undo','undo')}
      ${tool('redo','Redo','undo')}
    </div>
    <div class="isle-palette"></div>
    <p class="isle-tip">Choose a piece, then tap a plot. Tap the same piece again to turn it.</p>
    <div class="isle-bottom"><span id="isle-storage"></span><button id="isle-new" class="quiet-link">New island</button></div>
  </section>
  <div class="isle-view">
    ${tool('left','Turn left','left')}
    <button id="isle-view" class="isle-tool">${icon('eye',16)}<span>View</span></button>
    ${tool('right','Turn right','right')}
    <span class="isle-divider"></span>
    ${tool('season','Change season','sprout')}
    ${tool('print','Save a postcard','camera')}
    <button id="isle-less" class="isle-tool" aria-label="Zoom out">−</button>
    <button id="isle-more" class="isle-tool" aria-label="Zoom in">+</button>
  </div>
  <aside class="isle-greeting" hidden></aside>
  <div class="isle-flash" role="status" hidden></div>
  <span id="isle-reader" role="status" class="sr-only"></span>
</div>
<div class="isle-curtain" hidden>
  <article class="isle-paper" role="dialog" aria-labelledby="isle-heading" aria-modal="true">
    <header><h3 id="isle-heading"></h3>${tool('back','Back to island','close')}</header>
    <div id="isle-fields"></div>
  </article>
</div>`

export function pocketPanel(root,{book,studio,build,close,land,sound,settings,save,changed}){
  root.innerHTML=markup
  const el=id=>root.querySelector('#isle-'+id)
  const desk=root.querySelector('.isle-desk')
  const stage=root.querySelector('.isle-stage')
  const curtain=root.querySelector('.isle-curtain')
  const alert=root.querySelector('.isle-flash')
  const greeting=root.querySelector('.isle-greeting')
  const keys=new AbortController()
  const undo=[],redo=[]
  const light=()=>({hour:studio.hour,season:studio.season})
  let type='cottage',turn=0,focus=-1,peeking=false,lastFocus,timer,press
  function info(message){
    alert.hidden=false;alert.textContent=message
    clearTimeout(timer);timer=setTimeout(()=>alert.hidden=true,2800)
  }
  function selectPiece(kind){
    type=kind
    for(const btn of root.querySelectorAll('[data-piece]'))btn.setAttribute('aria-pressed',btn.dataset.piece===kind)
    el('piece').textContent=palette.find(p=>p[0]===type)[1]
    el('turn').disabled=type==='grass'
    if(focus>=0)highlight(focus)
  }
  function orient(){
    el('turn').firstElementChild.style.transform='rotate('+(180-90*(turn-studio.turn)+18)+'deg)'
    el('turn').setAttribute('aria-label','Facing '+directions[turn]+'. Turn next piece')
  }
  for(const id of tools){
    const [kind,name]=palette[id]
    const button=document.createElement('button')
    button.type='button'
    button.className='isle-sample';button.dataset.piece=kind;button.title=name
    button.setAttribute('aria-label',name)
    if(kind==='grass')button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m3 14 11-11q1-1 2 0l5 5q1 1 0 2L11 20H8l-5-5ZM8 9l8 7M10 20h12"/></svg>'
    else button.append(studio.thumbnail(kind))
    const label=document.createElement('span')
    label.textContent=name
    button.append(label)
    button.onclick=()=>selectPiece(kind)
    root.querySelector('.isle-palette').append(button)
  }
  function look(value){
    peeking=value
    desk.classList.toggle('isle-preview',value)
    el('view').lastElementChild.textContent=value?'Build':'View'
    studio.look(value)
    focus=-1
    greeting.textContent=book.design.note
    greeting.hidden=!value||!book.design.note
  }
  function refresh(){
    const {name,note,plan}=book.design
    root.querySelector('#panel-title').textContent=name
    root.querySelector('.isle-kicker').textContent=book.guest?'Visiting an island':'Pocket Island'
    greeting.textContent=note;greeting.hidden=!peeking||!note
    el('undo').disabled=!undo.length;el('redo').disabled=!redo.length
    const count=plots.filter((_,i)=>tile(plan,i).type!=='grass').length
    el('storage').textContent=!book.stored?'Use Share to save':book.guest?'Edits make a copy':count+' / '+plots.length+' plots'
    el('sky').innerHTML=icon(['sun','sunset','moon'][studio.hour],18)
    const weather=seasonById(studio.season)
    el('season').innerHTML=icon(weather.icon,17)
    el('season').title=weather.label+' · Change season'
    el('season').setAttribute('aria-label',el('season').title)
  }
  function commit(design){
    const guest=book.guest
    book.save(design)
    changed()
    build(book.design)
    refresh()
    if(!book.stored)info('Storage unavailable. Use Share to keep a copy.')
    else if(guest)info('A copy is saved in My islands.')
  }
  function change(design){
    if(JSON.stringify(design)===JSON.stringify(book.design))return
    undo.push(book.design)
    if(undo.length>120)undo.shift()
    redo.length=0
    commit(design)
  }
  function rewind(from,to){
    if(!from.length)return
    to.push(book.design)
    commit(from.pop())
    if(focus>=0)highlight(focus)
  }
  function highlight(i){
    focus=i
    studio.highlight(i,type==='grass')
    if(i>=0){
      const part=tile(book.design.plan,i)
      const title=part.type==='grass'?'Empty':part.name+', facing '+directions[part.turn]
      el('reader').textContent=plots[i].label+'. '+title+'.'
    }
  }
  function stamp(i,erase=false){
    if(peeking||i<0)return
    const {plan}=book.design
    const old=tile(plan,i),kind=erase?'grass':type
    const facing=old.type===kind?old.turn+1:turn
    const next=place(plan,i,kind,facing)
    if(plan===next)return
    change({...book.design,plan:next})
    highlight(i)
    sound.chime(kind==='grass'?130.81:[261.63,293.66,329.63,392,440,523.25,587.33][plots[i].col+3])
  }
  function step(dx,dz){
    if(focus<0){highlight(tileAt(0,0));return}
    const {col,row}=plots[focus]
    const a=studio.turn*Math.PI/2
    const i=tileAt(col+Math.round(Math.cos(a)*dx+Math.sin(a)*dz),row+Math.round(Math.cos(a)*dz-Math.sin(a)*dx))
    if(i>=0)highlight(i)
  }
  function zoom(k){
    const z=studio.magnify(k)
    el('less').disabled=z<=.82
    el('more').disabled=z>=1.9
  }
  function orbit(k){studio.orbit(k);orient()}
  stage.onwheel=e=>{e.preventDefault();zoom(Math.exp(-.0011*e.deltaY))}
  stage.onpointerdown=e=>{
    if(e.button!==0&&e.button!==2)return
    stage.setPointerCapture(e.pointerId)
    press={x:e.clientX,y:e.clientY,id:e.pointerId}
  }
  stage.onpointermove=e=>{
    if(!peeking&&e.pointerType==='mouse'&&!press){
      const i=studio.pick(e.clientX,e.clientY)
      if(i!==focus)highlight(i)
    }
  }
  stage.onpointerleave=()=>{if(!press)highlight(-1)}
  stage.onpointerup=e=>{
    if(press?.id!==e.pointerId)return
    const dx=e.clientX-press.x,dy=e.clientY-press.y
    if(Math.hypot(dx,dy)<12)stamp(studio.pick(e.clientX,e.clientY),e.button===2)
    else if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy))orbit(dx<0?1:-1)
    press=null
  }
  stage.onpointercancel=()=>{press=null}
  stage.oncontextmenu=e=>e.preventDefault()
  el('turn').onclick=()=>{turn=(turn+1)%4;orient()}
  el('left').onclick=()=>orbit(-1);el('right').onclick=()=>orbit(1)
  el('more').onclick=()=>zoom(1.15);el('less').onclick=()=>zoom(1/1.15)
  el('undo').onclick=()=>rewind(undo,redo);el('redo').onclick=()=>rewind(redo,undo)
  el('sky').onclick=()=>{studio.light();refresh()}
  el('season').onclick=()=>{
    const i=seasons.findIndex(s=>s.id===studio.season)
    const next=seasons[(i+1)%seasons.length]
    studio.changeSeason(next.id);refresh();info(next.label+' · '+next.line)
  }
  el('print').onclick=()=>save(el('print'),book.design,info)
  el('view').onclick=()=>look(!peeking)
  el('exit').onclick=close
  el('visit').onclick=()=>land(light())

  function paper(heading,body){
    lastFocus=document.activeElement
    el('heading').textContent=heading
    el('fields').innerHTML=body
    curtain.hidden=false;desk.inert=true
    const first=el('fields').querySelector('input,button')||el('back')
    first.focus()
  }
  function back(){
    curtain.hidden=true;desk.inert=false
    if(lastFocus?.isConnected)lastFocus.focus()
    else stage.focus()
  }
  el('back').onclick=back
  curtain.onclick=e=>{if(e.target===curtain)back()}
  el('name').onclick=()=>{
    paper('Leave a welcome',`<form id="isle-form">
      <label>Island name<input id="isle-caption" maxlength="28" required autocomplete="off"></label>
      <label>Note for visitors<textarea id="isle-letter" rows="4" maxlength="160" placeholder="There’s a place for you here."></textarea></label>
      <p>Anyone with your link can read this note.</p>
      <button class="primary">Save ${icon('check',16)}</button></form>`)
    el('caption').value=book.design.name
    el('caption').select()
    el('letter').value=book.design.note
    el('form').onsubmit=e=>{
      e.preventDefault()
      change({...book.design,name:el('caption').value,note:el('letter').value})
      back()
    }
  }
  function switchIsland(item,id){
    if(id)book.select(id)
    else book.create(item)
    changed()
    undo.length=redo.length=0
    build(book.design)
    look(false);back();refresh()
    info(book.stored?'Saved on this device':'Use Share to keep this island.')
  }
  el('new').onclick=()=>switchIsland({name:'New island',note:'',plan:emptyPlan})
  el('library').onclick=()=>{
    paper('My islands',`<p>Each island stays on this device. Share a link to keep a copy elsewhere.</p><div id="isle-shelf"></div>
      <div class="sheet-actions"><button class="primary" id="isle-blank">New island</button><button class="secondary" id="isle-sample">Applecross</button><button class="secondary" id="isle-bells">Seven Bells</button></div>`)
    for(const [id,item] of book.list()){
      const row=document.createElement('button')
      row.className='isle-saved'
      const name=document.createElement('span');name.textContent=item.name
      const count=document.createElement('small')
      const n=plots.filter((_,i)=>tile(item.plan,i).type!=='grass').length
      count.textContent=n+(n===1?' plot':' plots')
      row.append(name,count)
      if(book.current===id){row.setAttribute('aria-current','true');row.insertAdjacentHTML('beforeend',icon('check',16))}
      row.onclick=()=>switchIsland(item,id)
      el('shelf').append(row)
    }
    el('blank').onclick=el('new').onclick
    el('sample').onclick=()=>switchIsland(firstPocket())
    el('bells').onclick=()=>switchIsland(sevenBells())
  }
  el('share').onclick=()=>{
    const url=pocketLink(book.design,location.href,light())
    paper('Send an island',`<p>This link includes the island, welcome note, season and time of day. Visitors can walk around or make their own copy. Future changes stay with you.</p>
      <label>Island link<input id="isle-url" readonly></label>
      <button class="primary" id="isle-copy">${icon('link',16)} Copy link</button>
      <p id="isle-copy-status" role="status"></p>`)
    el('url').value=url
    el('url').onclick=()=>el('url').select()
    el('copy').onclick=async()=>{
      try{await navigator.clipboard.writeText(url);el('copy-status').textContent='Link copied.'}
      catch{el('url').select();el('copy-status').textContent='Select and copy the island link above.'}
    }
  }
  document.addEventListener('keydown',e=>{
    if(!curtain.hidden){
      if(e.key==='Escape'){e.preventDefault();back()}
      return
    }
    if(e.ctrlKey||e.metaKey){
      if(e.code==='KeyZ'){e.preventDefault();el(e.shiftKey?'redo':'undo').click()}
      return
    }
    if(e.altKey||peeking)return
    if(e.code==='KeyR'){e.preventDefault();el('turn').click()}
    if(e.target!==stage)return
    const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
    if(delta){e.preventDefault();step(...delta)}
    if(['Enter',' ','Delete','Backspace'].includes(e.key)){
      e.preventDefault()
      if(focus<0)highlight(tileAt(0,0))
      if(!e.repeat)stamp(focus,['Delete','Backspace'].includes(e.key))
    }
  },{signal:keys.signal})
  studio.start(stage,settings)
  orient();selectPiece(type);look(book.guest);refresh()
  stage.focus({preventScroll:true})
  return ()=>{clearTimeout(timer);keys.abort();studio.stop()}
}
