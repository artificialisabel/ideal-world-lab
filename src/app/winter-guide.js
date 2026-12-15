import { winterPeople } from './snowfolk.js'
import { winterPortrait, saveChain, concertina } from './snow-prints.js'
import { ports } from './places.js'
import { icon } from './icons.js'
import './winter-guide.css'

export function winterGuide({sheet,log,travel,portrait},person=null,justMet=false){
  const all=winterPeople.length
  const count=log.snowfolk.length
  const root=()=>document.querySelector('.winter-guide')
  const get=id=>root().querySelector('#snow-'+id)
  const title='Seven in the snow'
  const first=()=>winterGuide({sheet,log,travel})
  const read=who=>winterGuide({sheet,log,travel},who)
  function paper(){
    sheet('chain',title,`<div class="chain-print">${concertina()}</div>
      <p>Print the sheet in landscape on A4 or Letter paper. Cut out the two strips, join them at the tab, then fold the dotted lines back and forth.</p>
      <div class="sheet-actions">
        <button id="snow-download" class="primary">${icon('download',17)} Save print sheet</button>
        <button id="snow-all" class="secondary">Field guide</button>
      </div><p id="snow-result" role="status"></p>`,'winter-guide')
    get('all').onclick=first
    const button=get('download'),status=get('result')
    button.onclick=async()=>{
      button.disabled=true
      try{await saveChain();status.textContent='Your folding paper chain is ready.'}
      catch{status.textContent='The print sheet could not be saved on this device.'}
      finally{button.disabled=false}
    }
  }
  if(person){
    const n=winterPeople.indexOf(person)
    const next=travel?winterPeople.slice(n+1).concat(winterPeople.slice(0,n)).find(p=>!log.snowfolk.includes(p.id)):winterPeople[n+1]
    const complete=travel&&count===all
    sheet('winter-note',person.name,`
      <div class="winter-note">
        ${winterPortrait(person)}
        <div><small>${ports[person.island].name} · ${n+1} / ${all}</small>
        <blockquote>“${person.note}”</blockquote></div>
      </div>
      ${complete?'<p class="winter-finale">All seven together. Follow the red thread from one end of the paper chain to the other.</p>':''}
      <div class="sheet-actions">
        <button class="primary" id="snow-next">${next?(travel?'Meet ':'Read ')+next.name.replace(/^The /,'the '):'Fold the paper chain'} ${icon('arrow',15)}</button>
        ${portrait?'<button class="secondary" id="snow-together">'+icon('camera',16)+' Take a portrait</button>':''}
        ${travel&&!justMet?'<button class="secondary" id="snow-again">Visit again</button>':''}
        <button class="secondary" id="snow-all">Field guide</button>
      </div>`,'winter-guide')
    get('next').onclick=next?()=>travel?travel(next):read(next):paper
    get('all').onclick=first
    if(get('together'))get('together').onclick=portrait
    if(get('again'))get('again').onclick=()=>travel(person)
    return
  }
  const cards=winterPeople.map(p=>{
    const met=log.snowfolk.includes(p.id)
    return `<button data-snowfolk="${p.id}" aria-label="${!travel||met?'Read about ':'Meet '}${p.name} · ${ports[p.island].name}">
      ${winterPortrait(p)}${met?'<span class="snow-met">'+icon('check',15)+'</span>':''}
      <b>${p.name}</b><small>${ports[p.island].name}</small>
    </button>`
  }).join('')
  sheet('winter',title,`
    <div class="winter-info"><span>${travel?'Choose someone to visit in winter. Say hello when you reach them.':'Follow a red thread from island to island.'}</span>
      ${travel?'<span>'+count+' / '+all+' met</span>':''}</div>
    <div class="snow-lineup">${cards}
      <button id="snow-print">${icon('download',24)}<b>Paper chain</b><small>Print &amp; fold</small></button>
    </div>`,'winter-guide')
  get('print').onclick=paper
  for(const p of winterPeople){
    const button=root().querySelector('[data-snowfolk="'+p.id+'"]')
    button.onclick=travel&&!log.snowfolk.includes(p.id)?()=>travel(p):()=>read(p)
  }
}

export function inviteMayor(sheet,edit){
  sheet('winter-place','A place for the Mayor',
    '<p>The Mayor lives on a free plot in your village. Place at least one piece on Pocket Island and leave one plot empty, then return to the winter guide.</p><div class="sheet-actions"><button class="primary" id="invite-mayor">Build on Pocket Island '+icon('arrow',15)+'</button></div>')
  document.querySelector('#invite-mayor').onclick=edit
}
