import { icon } from './icons.js'
import { ports } from './places.js'
import { parcels } from './parcels.js'
import { albumPage, getPrint, putNote, removePhoto } from './photo-store.js'

const dateLabel = time => new Intl.DateTimeFormat(undefined,{day:'numeric',month:'short',year:'numeric'}).format(time)
const stampPath = island => import.meta.env.BASE_URL+'plates/stamp-'+(parcels.find(p=>p.to===island)||parcels[0]).id+'.webp'

export function downloadImage(blob,filename) {
  const url=URL.createObjectURL(blob), link=document.createElement('a')
  link.href=url;link.download=filename;link.click()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}

async function makeBack(card) {
  await document.fonts.ready
  const canvas=document.createElement('canvas')
  canvas.width=1440;canvas.height=900
  const c=canvas.getContext('2d')
  c.fillStyle='#f7f1de';c.fillRect(0,0,1440,900)
  c.strokeStyle='#c4c5af';c.lineWidth=2;c.strokeRect(22,22,1396,856)
  c.fillStyle='#2e5249';c.font='64px "Instrument Serif", Georgia, serif';c.fillText('Correspondence',65,112)
  c.font='18px "IBM Plex Mono", monospace';c.fillStyle='#687463';c.fillText('COMMON SKY POST',67,157)
  c.strokeStyle='#b3bda7';c.beginPath();c.moveTo(933,191);c.lineTo(933,782);c.stroke()
  const stamp=new Image();stamp.src=stampPath(card.island);await stamp.decode()
  c.fillStyle='#e2e5cd';c.fillRect(1190,63,155,172);c.drawImage(stamp,1201,73,132,130)
  c.fillStyle='#436154';c.textAlign='center';c.font='14px "IBM Plex Mono", monospace';c.fillText('COMMON SKY',1268,218)
  c.textAlign='left';c.fillStyle='#71816d';c.font='18px "IBM Plex Mono", monospace';c.fillText('POSTED FROM',975,365)
  c.font='45px "Instrument Serif", Georgia, serif';c.fillStyle='#35594e'
  const name=ports[card.island].name
  const split=name.split(' ')
  c.fillText(split[0],975,433);c.fillText(split.slice(1).join(' '),975,486)
  c.font='21px "DM Sans", sans-serif';c.fillText(dateLabel(card.taken),975,551);c.fillText(card.light,975,599)
  c.font='italic 35px "Instrument Serif", Georgia, serif';c.fillStyle='#324e49'
  let y=251
  for(const paragraph of [card.note.replace(/\s+/g,' ').trim()]) {
    let line=''
    for(const ch of paragraph) {
      if(c.measureText(line+ch).width>800){
        const breakAt=line.lastIndexOf(' ')
        c.fillText(breakAt>0?line.slice(0,breakAt):line,66,y)
        y+=46
        line=breakAt>0?line.slice(breakAt+1):''
      }
      line+=ch
    }
    c.fillText(line,66,y);y+=46
  }
  c.font='25px "Instrument Serif", Georgia, serif';c.fillStyle='#9f593d';c.fillText('Astra & Fable',66,830)
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Image unavailable')),'image/png'))
}

export function createAlbum({sheet,cleanup,canPhotograph,openCamera,notify}) {
  let generation=0
  function page(title,body) {
    sheet('album',title,body,'album-dialog')
    const token=++generation,urls=[]
    cleanup(()=>{
      generation++
      for(const url of urls)URL.revokeObjectURL(url)
    })
    return {active:()=>generation===token,image(blob){const url=URL.createObjectURL(blob);urls.push(url);return url}}
  }
  async function library() {
    const view=page('Postcard album','<div class="album-intro"><span id="album-description" role="status">Opening the album…</span></div><div class="album-grid"></div><div class="sheet-actions" id="album-actions"></div>')
    const grid=document.querySelector('.album-grid'),status=document.querySelector('#album-description'),actions=document.querySelector('#album-actions')
    let count=0,older=null,more
    async function load(){
      try{
        const result=await albumPage(older)
        if(!view.active())return
        for(const card of result.cards){
          const button=document.createElement('button'),img=document.createElement('img'),label=document.createElement('strong'),date=document.createElement('small')
          button.className='album-card';button.dataset.photo=card.id
          img.src=view.image(card.thumbnail);img.alt='';label.textContent=card.title;date.textContent=dateLabel(card.taken)
          button.append(img,label,date);button.onclick=()=>detail(card);grid.append(button)
        }
        count+=result.cards.length;older=result.next
        status.textContent=count?'Photographs from your travels, kept in this browser.':'Take a photograph from the postcard camera, the Wayfarer, or the Starfall telescope. It will appear here.'
        if(older!==null&&!more){
          more=document.createElement('button');more.className='secondary';more.textContent='Older postcards'
          more.onclick=async()=>{more.disabled=true;await load();if(more)more.disabled=false};actions.prepend(more)
        }else if(older===null&&more){more.remove();more=null}
      }catch{if(view.active())status.textContent='Your browser could not open its postcard storage.'}
    }
    if(canPhotograph()){
      const camera=document.createElement('button');camera.className='secondary';camera.innerHTML=icon('camera',15)+' Open camera'
      camera.onclick=openCamera;actions.append(camera)
    }
    await load()
  }
  async function detail(card) {
    const view=page('Travel postcard','<div class="album-print"><img id="album-full" alt=""></div><div class="postcard-back" hidden><div class="writing-side"><label for="postcard-note">Your note</label><textarea id="postcard-note" maxlength="300" rows="5" placeholder="What would you like to remember?"></textarea></div><div class="address-side"><img id="postage" alt=""><small>Posted from</small><strong id="postmark"></strong><span id="post-date"></span></div></div><p id="album-detail-title" class="album-caption"></p><div class="album-actions"><button class="secondary" id="turn-card">'+icon('reset',14)+' Turn over</button><button class="secondary" id="save-print">'+icon('download',14)+' Save image</button><button class="primary" id="keep-note" hidden>Save note</button><button class="quiet-link" id="return-album">Album</button></div><div class="album-footer"><span id="album-response" role="status"></span><button class="quiet-link" id="remove-card">Remove postcard</button></div>')
    const q=s=>document.querySelector(s),front=q('.album-print'),back=q('.postcard-back'),note=q('#postcard-note'),feedback=q('#album-response')
    note.value=card.note
    q('#postage').src=stampPath(card.island);q('#postmark').textContent=ports[card.island].name;q('#post-date').textContent=dateLabel(card.taken)
    q('#album-detail-title').textContent=card.title+' · '+card.light
    q('#return-album').onclick=library
    let print
    try{
      print=await getPrint(card.id)
      if(!view.active())return
      if(!print){library();return}
      q('#album-full').src=view.image(print);q('#album-full').alt=card.title
    }catch{if(view.active())feedback.textContent='The photograph could not be opened.';return}
    q('#turn-card').onclick=()=>{
      front.hidden=!front.hidden;back.hidden=!front.hidden
      q('#keep-note').hidden=back.hidden
      q('#turn-card').innerHTML=icon('reset',14)+(front.hidden?' Show front':' Turn over')
      if(front.hidden)note.focus({preventScroll:true})
    }
    q('#keep-note').onclick=async()=>{
      const message=note.value.trim()
      try{
        if(!await putNote(card.id,message)){if(view.active())library();return}
        card.note=message
        if(view.active())feedback.textContent='Note saved.'
      }catch{if(view.active())feedback.textContent='Your note could not be saved.'}
    }
    q('#save-print').onclick=async e=>{
      const button=e.currentTarget;button.disabled=true
      try{
        if(front.hidden)downloadImage(await makeBack({...card,note:note.value.trim()}),card.filename.replace(/\.png$/,' — reverse.png'))
        else downloadImage(print,card.filename)
      }catch{if(view.active())feedback.textContent='The postcard could not be exported.'}
      finally{button.disabled=false}
    }
    q('#remove-card').onclick=()=>{
      const button=q('#remove-card');button.textContent='Confirm removal';feedback.textContent='Remove this photograph and its note from the album?'
      button.onclick=async()=>{
        try{await removePhoto(card.id);if(view.active()){library();notify('Postcard removed from the album.')}}
        catch{if(view.active())feedback.textContent='The postcard could not be removed.'}
      }
    }
  }
  return {open:library}
}
