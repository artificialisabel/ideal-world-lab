import { icon } from './icons.js'
import { seasons } from './seasons.js'
import './season-panel.css'

// Four small prints of the same orchard, seen from the same hillside.
function woodcut(i){
  const winter=i===3
  const [sky,hill,land,bark,shadow,leaf,accent]=[
    ['#f6dcc3','#a0bca4','#79a774','#674941','#df7e80','#f7b2a9','#fff0d2'],
    ['#ade1e3','#7cae96','#68a766','#624331','#267465','#468e5e','#ef9952'],
    ['#f9da9b','#b7ae77','#baa95b','#674034','#b94d27','#e78539','#feca57'],
    ['#364e70','#597695','#c8dbe4','#374456','#234957','#4a747d','#fff7d7'],
  ][i]
  const air=Array.from({length:21},(_,j)=>{
    const x=(j*j*29+4*j+39)%187,y=(j*17+9)%79
    return winter?'<circle fill="#fff9e6" cx="'+x+'" cy="'+y+'" r="'+(j%3===0?1.45:.87)+'"/>':
      '<ellipse transform="translate('+x+' '+y+') rotate('+(j*41)+')" rx="2.7" ry="1.24" fill="'+(j%3?leaf:accent)+'"/>'
  }).join('')
  function tree(x,y,size){
    return `<g transform="translate(${x} ${y}) scale(${size})">
      <path d="M-5 0 -1-52 5 0 M-2-18 -24-40 -3-26 3-25 20-50 1-17" fill="${bark}"/>
      <path d="M-30-42 -25-62 -6-72 15-70 30-52 26-34 8-24 -16-26Z" fill="${shadow}"/>
      <path d="M-30-42 -27-62 -12-72 3-77 25-65 31-48 16-53 6-41 -11-46 -16-36Z" fill="${winter?'#d9eaf0':leaf}"/>
      <path d="M-26-60 -12-72 3-77 -4-62 -16-55Z" fill="${winter?'white':accent}" opacity=".55"/>
      <g fill="${accent}"><circle cx="-19" cy="-52" r="3"/><circle cx="4" cy="-39" r="3"/><circle cx="17" cy="-58" r="3"/></g></g>`
  }
  return `<svg viewBox="0 0 190 88" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="190" height="88" fill="${sky}"/><circle cx="152" cy="22" r="12" fill="#fff4c8"/>
    <path d="M0 48Q43 26 96 47T190 39V90H0" fill="${hill}"/>
    <path d="M0 66Q99 33 190 66V89H0" fill="${land}"/>
    ${tree(94,61,.51)}${tree(178,67,.42)}
    <path d="M108 53v15h35V53l-11-10h-14Z" fill="#fff0cd"/>
    <path d="M102 54l12-15h23l11 15h-9l-7-9-7 9Z" fill="${winter?'#fff9e9':'#b65132'}"/>
    <path d="M121 42v-9h4v9Z" fill="#845646"/>
    <path d="M112 57h6v6h-6zm16 0h6v11h-6Z" fill="${winter?'#fa9b38':bark}"/>
    <path d="M133 68Q109 74 155 88H115Q93 75 129 68" fill="#ffedca" opacity=".64"/>
    ${tree(8,74,.68)}${tree(55,83,.98)}${i!==1?air:''}</svg>`
}

export function seasonPanel({sheet,current,choose,outing,guide,sketch}){
  const cards=seasons.map(({id,label,line},i)=>`<button class="season-card" data-season="${id}" aria-pressed="${current===id}">
    ${woodcut(i)}<span><b>${label}</b><small>${line}</small></span>${current===id?icon('check',18):''}</button>`).join('')
  const visits=[
    ['drizzle','rain','Walk with Drizzle','A spring shower at the Harbor'],
    ['ducks','flower','Meet the ducklings','Spring at Fallwater Pond'],
    ['fireflies','spark','Watch the fireflies','Summer night at Windward Mill'],
    ['leaves','leaf','Kick up the leaves','Autumn in Sunwake Harbor'],
    ['skate','snow','Skate a figure eight','Winter at Fallwater Pond'],
    ['aurora','spark','Fly into the northern lights','Blue hour in winter'],
  ].map(([id,glyph,name,where])=>`<button data-outing="${id}">${icon(glyph,20)}<span>${name}<small>${where}</small></span>${icon('right',16)}</button>`).join('')
  sheet('seasons','The turning year',`<div class="season-grid">${cards}</div><h3>Seasonal outings</h3>
    <div class="season-trips">${visits}
      <button id="meadow-open">${icon('flower',20)}<span>Draw with Drizzle<small>Make a flower trail and share it</small></span>${icon('right',16)}</button>
      <button id="winter-index">${icon('book',20)}<span>Seven in the snow<small>Visit the snowfolk · Fold a paper chain</small></span>${icon('right',16)}</button>
    </div>`,'seasons-dialog')
  const root=document.querySelector('.seasons-dialog')
  root.querySelector('#meadow-open').onclick=()=>sketch()
  root.querySelector('#winter-index').onclick=()=>guide()
  for(const button of root.querySelectorAll('[data-season]'))button.onclick=()=>choose(button.dataset.season)
  for(const button of root.querySelectorAll('[data-outing]'))button.onclick=()=>outing(button.dataset.outing)
}
