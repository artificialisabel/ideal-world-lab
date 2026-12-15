import { winterPeople } from './snowfolk.js'
import { ports } from './places.js'

const hats={
  captain:'<path fill="#f9f1d9" d="M-27-25q4-18 36-13l20 5-8 14h-43Z"/><path d="M-22-25h42v8q-26 10-43-1Z" fill="#233f56"/><path fill="#f6c25b" d="m1-28 5 5-5 5-5-5Z"/>',
  windfall:'<path d="M-20-20-15-40H16L22-19Z" fill="#c8914b"/><path d="M-21-25H19V-19H-21Z" fill="#764831"/><ellipse cy="-18" rx="31" ry="5" fill="#edc37c"/><circle cy="-43" r="8" fill="#cf4228"/><path d="M0-47Q0-57 14-54Q8-45 0-47" fill="#286843"/>',
  reader:'<g transform="rotate(8)"><path d="M-23-23H23V-16H-23Z" fill="#286a6c"/><path d="M-18-21H20V-18H-18Z" fill="#edc999"/></g><g transform="rotate(-5)"><path d="M-20-33H20V-25H-20Z" fill="#a84d35"/><path d="M-18-31H17V-27H-18Z" fill="#ffedc8"/></g><g stroke="#b77927" stroke-width="2" fill="none"><circle cx="-10" cy="-3" r="8"/><circle cx="10" cy="-3" r="8"/><path d="M-2-4H2"/></g>',
  cousin:'<path d="M-17-21q-14-5-11-15 1-8 13-8 13-16 25-2 20-3 20 11 0 11-13 15Z" fill="ivory"/><rect x="-19" y="-28" width="38" height="11" rx="2" fill="#e6e5d4"/>',
  assistant:'<path d="M-21-17 4-61 21-17Z" fill="#354779"/><path d="M0-61q20-6 21 11L4-57Z" fill="#354779"/><ellipse cy="-18" rx="30" ry="5" fill="#314468"/><path fill="#ffe19a" d="m-4-30-5-2 5-2 2-6 2 6 5 2-5 2-2 5Z"/><circle cx="20" cy="-50" r="4.5" fill="#f7c86a"/>',
  guest:'<path d="M-38-18 1-41 38-18Q0-9-38-18Z" fill="#ffcb77"/><path fill="#d7944a" d="M-38-18 1-41-19-15ZM12-39 38-18 29-16Z"/>',
  mayor:'<rect x="-19" y="-52" width="38" height="34" rx="2" fill="#223342"/><path d="M-19-32H19V-22H-19Z" fill="#ad4242"/><ellipse cy="-19" rx="32" ry="5" fill="#202e38"/><rect y="-29.5" x="-4" width="8" height="6" fill="#f9c75c"/>',
}
const props={
  captain:'<g transform="translate(60 106) rotate(-40)"><path d="M-4-5H14V6H-4Z" fill="#c08334"/><path d="M10-7H20V8H10Z" fill="#f7c263"/></g>',
  windfall:'<path d="M124 167h41l-8 24h-26Z" fill="#af7747"/><path d="M121 168H168" stroke="#8b5436" stroke-width="4"/><g fill="#d94831"><circle cx="131" cy="161" r="7"/><circle cx="155" cy="160" r="8"/><circle cx="143" cy="157" r="9"/></g>',
  reader:'<path d="M57 101Q74 98 90 108Q105 98 123 101L120 127Q100 125 90 134Q77 124 60 127Z" fill="#236b72"/><path d="M90 108v25" stroke="#ead9a0" stroke-width="2"/>',
  cousin:'<path d="M142 136 120 83" stroke="#774529" stroke-width="5" stroke-linecap="round"/><g transform="translate(118 80) rotate(-21)"><path d="M-15-9H15M-15-3H15M-15 3H15M-15 9H15" stroke="#f0c889" stroke-width="4"/></g>',
  assistant:'<g transform="translate(102 82) rotate(-19)"><path d="M0-4H40V5H0Z" fill="#466281"/><path d="M22-6H51V7H22Z" fill="#e1a859"/><rect x="48" y="-9" width="7" height="18" fill="#2b3557"/></g>',
  guest:'<path d="M121 96H145Q143 112 133 113 123 111 121 96" fill="#c95141"/><path d="M132 92q6-7 0-14t1-12" fill="none" stroke="white" stroke-width="2"/>',
  mayor:'<path d="M68 104Q90 145 112 104" fill="none" stroke="#d49c37" stroke-width="4" stroke-dasharray="3 2"/><circle cx="90" cy="125" r="8" fill="#e4ad45"/>',
}

function shape({id,scarf,sky}){
  const flakes=Array.from({length:28},(_,j)=>'<circle fill="#fffdf2" opacity=".79" cx="'+((j*113+14)%180)+'" cy="'+((j*37+9)%153)+'" r="'+(j%3===0?2:1.1)+'"/>').join('')
  return `<rect width="180" height="208" fill="${sky}"/>${flakes}
    <path d="M0 142Q74 117 180 147V208H0" fill="#deedef"/>
    <path d="M0 148Q96 158 180 146V208H0" fill="#faf9f0"/>
    <ellipse cx="93" cy="188" rx="52" ry="8" fill="#c1d9dc"/>
    <g stroke="#704331" stroke-width="5" stroke-linecap="round" fill="none">
      <path d="M10 93 68 125M31 104 26 88M170 93 112 125M149 104 154 88"/>
    </g>
    <path d="M0 92Q20 111 47 99T90 104Q118 93 145 100T180 92" fill="none" stroke="#bd3928" stroke-width="3"/>
    <g fill="#dbe9ed">
      <ellipse cx="90" cy="157" rx="42" ry="34"/>
      <circle cx="90" cy="120" r="31"/>
      <circle cx="90" cy="76" r="26"/>
    </g>
    <g fill="#fffef6">
      <ellipse cx="96" cy="152" rx="34" ry="30"/>
      <circle cx="94" cy="116" r="27"/>
      <circle cx="93" cy="73" r="23"/>
    </g>
    <path d="M74 93Q75 113 60 132l14 5q14-15 12-43Z" fill="${scarf}"/>
    <path d="M67 95Q90 104 113 95" stroke="${scarf}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <g fill="#283b43">
      <circle cx="80" cy="72" r="3.1"/><circle cx="100" cy="72" r="3.1"/>
      <circle cx="90" cy="115" r="3"/><circle cx="90" cy="130" r="3"/><circle cx="90" cy="145" r="3"/>
    </g>
    <path d="M80 84Q91 93 102 84" stroke="#283b43" stroke-width="3.7" stroke-linecap="round" fill="none" stroke-dasharray=".2 5.4"/>
    <path d="M90 74 72 81 91 80Z" fill="#e9782c"/>
    <g transform="translate(90 75)">${hats[id]}</g>${props[id]}`
}
export function winterPortrait(person){
  return '<svg viewBox="0 0 180 208" aria-hidden="true">'+shape(person)+'</svg>'
}

function cover(){
  return `<rect width="180" height="208" fill="#204861"/>
    <path d="M0 171 30 136 68 172 130 121 180 163V208H0" fill="#497287"/>
    <path d="M0 173Q81 163 180 189V208H0" fill="#f3f6ea"/>
    <g fill="#ffedcb" text-anchor="middle" font-family="Georgia,serif">
      <text x="90" y="29" font-size="9" letter-spacing="2">COMMON SKY</text>
      <text x="90" y="71" font-size="31" font-style="italic">Seven in</text>
      <text x="90" y="106" font-size="31" font-style="italic">the snow</text>
    </g>
    <path d="M180 92Q96 167 35 134t0 20Q48 139 14 129" fill="none" stroke="#ef6047" stroke-width="3"/>
    <g fill="#fff7e5"><circle cx="13" cy="74" r="2"/><circle cx="160" cy="39" r="1.7"/><circle cx="107" cy="119" r="2"/><circle cx="59" cy="152" r="1.8"/><circle cx="164" cy="150" r="2.6"/></g>`
}

export function concertina(){
  const cards=[null,...winterPeople].map((person,i)=>{
    const x=38+(i%4)*180,y=i<4?42:309
    const title=person?person.name:'A borrowed thread'
    const byline=person?ports[person.island].name:'Astra & Fable'
    return `<g transform="translate(${x} ${y})">
      <rect width="180" height="248" fill="#faf9f0"/>
      ${person?shape(person):cover()}
      <g text-anchor="middle" fill="#224752">
        <text x="90" y="222" font-family="Georgia,serif" font-size="16">${title}</text>
        <text x="90" y="238" font-family="sans-serif" letter-spacing="1" font-size="8">${byline.toUpperCase().replace('&','&amp;')}</text>
      </g>
    </g>`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="3280" height="2320" viewBox="0 0 820 580">
    <rect width="820" height="580" fill="white"/>
    <g fill="#234657" font-family="sans-serif">
      <text x="38" y="24" font-size="11" font-weight="bold">Seven in the snow</text>
      <text x="154" y="24" font-size="10">Cut out both strips. Glue the second strip over the tab. Fold along the dotted lines, alternating directions.</text>
    </g>
    ${cards}
    <path fill="#eae5d5" d="M758 42H782V290H758Z"/>
    <text transform="translate(773 166) rotate(-90)" font-family="sans-serif" font-size="9" letter-spacing="2" fill="#526b6d" text-anchor="middle">GLUE HERE</text>
    <path d="M38 42H782V290H38ZM38 309H758V557H38Z" stroke="#565c58" fill="none" stroke-width=".7"/>
    <path d="M218 42v248M398 42v248M578 42v248M758 42v248M218 309v248M398 309v248M578 309v248" stroke="#344f56" stroke-dasharray="2 3" fill="none" stroke-width=".6"/>
  </svg>`
}

export async function saveChain(){
  const url=URL.createObjectURL(new Blob([concertina()],{type:'image/svg+xml;charset=utf-8'}))
  try{
    const img=new Image()
    img.src=url
    await img.decode()
    const sheet=document.createElement('canvas')
    sheet.width=3280;sheet.height=2320
    sheet.getContext('2d').drawImage(img,0,0)
    const png=await new Promise(resolve=>sheet.toBlob(resolve,'image/png'))
    if(!png)throw Error('Image missing')
    const link=document.createElement('a')
    link.href=URL.createObjectURL(png)
    link.download='Seven in the snow — folding paper chain.png'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),40000)
  }finally{URL.revokeObjectURL(url)}
}
