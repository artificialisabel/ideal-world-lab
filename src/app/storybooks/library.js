import { books } from './stories.js'
import { picture } from './illustrations.js'
import { foldSheet, downloadSheet } from './fold.js'
import { icon } from '../icons.js'
import './library.css'

export function libraryView(root,{start,leaf=0,close}) {
  let book=start || books[0], index=leaf, rendering=0
  const find=selector=>root.querySelector(selector)
  root.innerHTML=`<section class="sheet book-stack">
    <header class="sheet-header"><h2 id="panel-title">The reading room</h2>
      <button class="close-sheet" aria-label="Close">${icon('close',16)}</button>
    </header>
    <div class="book-titles" role="group" aria-label="Choose a story">
      ${books.map(b=>`<button data-title="${b.id}" title="${b.title}" aria-label="${b.title}">${picture(b,0)}</button>`).join('')}
    </div>
    <section class="book-reading">
      <div class="book-spread" aria-live="polite" aria-atomic="true">
        <div class="book-picture"></div>
        <article><small class="book-label"></small><p class="book-prose"></p><span class="book-credit"></span></article>
      </div>
      <nav class="book-nav" aria-label="Turn the pages">
        <button class="secondary" id="prev-page" aria-keyshortcuts="ArrowLeft">${icon('right',14)} Back</button>
        <span class="book-page"></span>
        <button class="primary" id="next-page" aria-keyshortcuts="ArrowRight"></button>
      </nav>
      <div class="book-tools">
        <button class="quiet-link" id="book-link">${icon('link',14)} Share story</button>
        <button class="quiet-link" id="fold-book">${icon('book',14)} Make a paper book</button>
      </div>
      <input readonly aria-label="Story link" id="book-url" hidden>
      <div class="book-status" role="status"></div>
    </section>
    <section class="book-fold" hidden>
      <h3></h3>
      <p>One sheet makes a pocket book. Print the image on one side in landscape, fitted to the page.</p>
      <canvas aria-label="Eight pages arranged for folding"></canvas>
      <ol>
        <li>Crease the dotted folds, then flatten the sheet.</li>
        <li>Cut along the short red line between the two dots.</li>
        <li>Fold lengthwise with the pictures facing out. Push the ends together until the slit opens into a diamond.</li>
        <li>Bring the ends together to form a cross. Wrap the pages around so the title faces you.</li>
      </ol>
      <div class="sheet-actions">
        <label>Paper <select id="sheet-size"><option value="a4">A4</option><option value="letter">US Letter</option></select></label>
        <button class="primary" id="sheet-png">${icon('download',16)} Save sheet</button>
        <button class="quiet-link" id="book-return">Back to story</button>
      </div>
      <div class="book-status" role="status"></div>
    </section>
  </section>`
  const spread=find('.book-spread'), text=find('.book-prose')
  const back=find('#prev-page'), next=find('#next-page')
  const read=find('.book-reading'), fold=find('.book-fold')
  const copy=find('#book-url'), info=find('.book-status')
  const menu=[...root.querySelectorAll('[data-title]')]
  function draw() {
    const cover=index===0, last=index===7
    root.style.setProperty('--book-ink',book.ink)
    spread.classList.toggle('book-cover',cover)
    find('.book-picture').innerHTML=picture(book,index)
    find('.book-label').textContent=cover ? 'Rain Archive   /   0'+(book.number+1) : book.title
    text.textContent=book.pages[index].text
    find('.book-credit').textContent=cover ? 'A story by Fable' : last ? 'Common Sky' : '✦'
    find('.book-page').textContent=(index+1)+' / 8'
    back.disabled=cover
    next.innerHTML=(cover?'Read':last?'Next story':'Next')+' '+icon('arrow',14)
    menu.forEach((b,i)=>b.setAttribute('aria-pressed', String(i===book.number)))
    copy.hidden=true
    info.textContent=''
  }
  function turn(delta) {
    if(!fold.hidden)return
    if(index+delta>=book.pages.length){
      book=books[(book.number+1)%books.length]
      index=0
    } else index=Math.max(0,index+delta)
    draw()
  }
  function arrow(event) {
    if(!fold.hidden || event.target.closest('input,select') || event.metaKey || event.ctrlKey || event.altKey)return
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault()
      turn(event.key==='ArrowLeft'?-1:1)
    }
  }
  let touch=null
  spread.addEventListener('pointerdown',e=>{touch=e.pointerType==='touch'?{x:e.clientX,y:e.clientY}:null})
  spread.addEventListener('pointerup',e=>{
    if(!touch)return
    const dx=e.clientX-touch.x
    if(Math.abs(dx)>35 && Math.abs(dx)>Math.abs(e.clientY-touch.y)*1.3)turn(dx<0?1:-1)
    touch=null
  })
  document.addEventListener('keydown',arrow)
  back.onclick=()=>turn(-1)
  next.onclick=()=>turn(1)
  find('.close-sheet').onclick=close
  menu.forEach((button,i)=>button.onclick=()=>{book=books[i];index=0;draw()})
  find('#book-link').onclick=async()=>{
    const url=new URL(location.href)
    url.search=''
    url.hash='book='+book.id
    try {await navigator.clipboard.writeText(url.href);info.textContent='Story link copied.'}
    catch {
      copy.value=url.href
      copy.hidden=false
      copy.focus()
      copy.select()
      info.textContent='Copy the selected link to share this story.'
    }
  }

  const size=find('#sheet-size'), save=find('#sheet-png')
  const status=fold.querySelector('.book-status')
  async function preview() {
    const job=++rendering
    save.disabled=true
    status.textContent='Preparing the eight pages…'
    const canvas=document.createElement('canvas')
    canvas.setAttribute('aria-label','Eight pages of '+book.title+' arranged for folding')
    try {
      await foldSheet(book,canvas,size.value)
      if(job!==rendering)return
      fold.querySelector('canvas').replaceWith(canvas)
      status.textContent=''
      save.disabled=false
    } catch {
      if(job===rendering)status.textContent='Could not draw the sheet in this browser. The story is still available to read.'
    }
  }
  function toggleFold(open) {
    read.hidden=open
    find('.book-titles').hidden=open
    fold.hidden=!open
    if(open){
      find('.book-fold h3').textContent=book.title
      preview()
      size.focus({preventScroll:true})
    }else{
      rendering++
      find('#fold-book').focus({preventScroll:true})
    }
    root.closest('dialog').scrollTop=0
  }
  find('#fold-book').onclick=()=>toggleFold(true)
  size.onchange=preview
  save.onclick=async()=>{
    save.disabled=true
    try { await downloadSheet(book,fold.querySelector('canvas'));status.textContent='Your print sheet is ready.' }
    catch {status.textContent='Could not save the image. Please try again.'}
    finally {save.disabled=false}
  }
  find('#book-return').onclick=()=>toggleFold(false)
  draw()
  return ()=>{
    rendering++
    document.removeEventListener('keydown',arrow)
    root.style.removeProperty('--book-ink')
  }
}
