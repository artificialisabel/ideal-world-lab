import { icon } from './icons.js'
import { blank, loadTune } from './tunes.js'
import './evening.css'

// A string of paper lanterns over the Moon Wharf.
function lanterns() {
  const lights=['#f8c96b','#ea7754','#fee5a5','#faaf65','#fff2bb','#ea7754','#f8c96b']
  const lamps = lights.map((color,i)=>{
    const x=20+i*59, y=47-.00084*(x-197)**2
    return `<g transform="translate(${x},${y}) rotate(${(i%3-1)*7})">
      <path d="M0 0v10M0 34v9" stroke="#eab86d" stroke-width="1.7"/>
      <ellipse rx="10" ry="13" cy="22" fill="${color}"/>
      <path stroke="#b84f2d" opacity=".55" d="M-8 15H8M-10 20H10M-10 25H10M-8 30H8"/>
      <path stroke="#8f4126" stroke-width="3" d="M-5 9H5M-5 35H5"/>
      <ellipse cy="21" rx="3.8" ry="9" fill="#fff5c3" opacity=".36"/></g>`
  }).join('')
  const stars = Array.from({length:55},(_,i)=>'<circle cx="'+((i*37+84)%394)+'" cy="'+((i*i*17+5)%101)+'" r="'+(i%4===0?.99:.58)+'"/>').join('')
  return `<svg viewBox="0 0 394 100" class="lantern-row" aria-hidden="true">
    <rect width="394" height="100" fill="#1d3c53"/><g fill="#f6e8be">${stars}</g>
    <path d="M54 14a12 12 0 1 0 12 16 13 13 0 0 1-12-16" fill="#f5dfad"/>
    <path d="M0 95 28 79 56 95V85L87 63 123 88V96L145 86 184 99H214L245 81 268 94 310 65 345 88 370 75 394 91V100H0" fill="#112f3f"/>
    <path d="M0 14Q197 80 394 14" stroke="#e8d5ab" stroke-width="1.3" fill="none"/>${lamps}</svg>`
}

export function evening({sheet, log, join, daylight, openChimes, bedtime, hearStory, read}) {
  const tune=loadTune()
  const custom=Boolean(tune && tune.beats!==blank)
  const knowsChimes=log.discoveries.includes('obs-teahouse')
  sheet('evening','After dark',lanterns()+
    '<section class="evening-event"><h3>Dance at the Commons Well</h3>'+
    '<p>At Blue hour the neighbors make room in their circle. Join the dance at Sunwake Harbor. Walk in any direction to step out.</p>'+
    '<fieldset class="band-options"><legend>The Harbor band will play</legend>'+
    '<label><input type="radio" name="reel" value="reel" checked> The Ferry Dog’s Reel</label>'+
    (custom?'<label><input type="radio" name="reel" value="visitor"><span id="your-request"></span></label>':'')+
    '</fieldset><div class="evening-actions"><button class="primary" id="join-dance">'+icon('music',16)+' Join the dance</button>'+
    '<label><input type="checkbox" id="dance-sound"> Sound on</label></div></section>'+
    '<section class="evening-event"><h3>Storytime at the Rain Archive</h3>'+
    '<p>On the rug outside the library, Sefa opens a book. Tonight she’s reading <em id="story-title"></em>.</p>'+
    '<div class="evening-actions"><button class="secondary" id="hear-story">'+icon('book',15)+' Join storytime</button><button class="quiet-link" id="story-books">Read the books</button></div></section>'+
    '<div class="sheet-actions">'+(knowsChimes?'<button class="secondary" id="write-reel">Compose a tune</button>':'')+
    (log.sky!==0?'<button class="quiet-link" id="return-morning">Return to morning</button>':'')+'</div>',
    'evening-dialog')
  const get=selector=>document.querySelector(selector)
  get('#story-title').textContent=bedtime.title
  get('#hear-story').onclick=hearStory
  get('#story-books').onclick=read
  if(custom) {
    get('#your-request').textContent=tune.name+' · your tune'
    if(log.playOwn)get('[value="visitor"]').checked=true
  }
  const sound=get('#dance-sound')
  sound.checked=log.sound
  get('#join-dance').onclick=()=>join({score:custom && get('[value="visitor"]').checked ? tune.beats : null,sound:sound.checked})
  if(knowsChimes)get('#write-reel').onclick=openChimes
  if(get('#return-morning'))get('#return-morning').onclick=daylight
}
