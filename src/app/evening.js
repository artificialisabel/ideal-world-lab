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

export const eveningStops = [
  { site:'haven-well', island:'haven', id:'join-dance', glyph:'music', action:'Join the dance', detail:'Sunwake Harbor · The Ferry Dog’s Reel' },
  { site:'orchard-table', island:'orchard', id:'eat-supper', seat:'orchard-supper', glyph:'bowl', action:'Sit down to supper', detail:'Canopy Orchard · A place by candlelight' },
  { site:'mill-kites', island:'mill', id:'see-kites', glyph:'kite', action:'Look up at the lanterns', detail:'Windward Mill · Lights on the kite strings' },
  { site:'archive-bedtime', island:'archive', id:'hear-story', seat:'archive-rug', glyph:'book', action:'Join storytime', detail:'Rain Archive · <span id="story-title"></span>' },
  { site:'obs-ring', island:'observatory', id:'see-meteors', seat:'observatory-ring', glyph:'meteor', action:'Count shooting stars', detail:'Starfall · The stargazers’ ring' },
]
export function evening({sheet, log, aurora, visit, daylight, openChimes, bedtime, read}) {
  const tune=loadTune()
  const custom=Boolean(tune && tune.beats!==blank)
  const knowsChimes=log.discoveries.includes('obs-teahouse')
  const rows=eveningStops.map(stop=>
    '<button class="evening-stop" id="'+stop.id+'">'+icon(stop.glyph,24)+'<span>'+stop.action+
    '<small>'+stop.detail+'</small></span>'+icon('right',17)+'</button>').join('')
  sheet('evening','After dark',lanterns()+
    '<div class="evening-intro"><span>Choose a stop at Blue hour.</span><label><input type="checkbox" id="dance-sound"> Sound on</label></div>'+
    rows+
    '<button class="evening-stop" id="aurora-flight">'+icon('spark',24)+'<span>Fly through the northern lights<small>Winter · A guided flight to Starfall</small></span>'+icon('right',17)+'</button>'+
    (custom?'<fieldset class="band-options"><legend>Request a dance tune</legend>'+
      '<label><input type="radio" name="reel" value="reel" checked> The Ferry Dog’s Reel</label>'+
      '<label><input type="radio" name="reel" value="visitor"><span id="your-request"></span></label></fieldset>':'')+
    '<div class="evening-actions"><button class="quiet-link" id="story-books">Read the books</button>'+
    (knowsChimes?'<button class="quiet-link" id="write-reel">Compose a tune</button>':'')+
    (log.sky!==0?'<button class="quiet-link" id="return-morning">Return to morning</button>':'')+'</div>',
    'evening-dialog')
  const get=selector=>document.querySelector(selector)
  get('#story-title').textContent=bedtime.title
  get('#aurora-flight').onclick=()=>aurora(get('#dance-sound').checked)
  get('#story-books').onclick=read
  if(custom) {
    get('#your-request').textContent=tune.name+' · your tune'
    const request=get('[value="visitor"]')
    request.checked=log.playOwn
    const nowPlaying=()=>get('#join-dance small').textContent='Sunwake Harbor · '+(request.checked?tune.name:'The Ferry Dog’s Reel')
    get('.band-options').onchange=nowPlaying
    nowPlaying()
  }
  const sound=get('#dance-sound')
  sound.checked=log.sound
  for (const stop of eveningStops) {
    get('#'+stop.id).onclick=()=>visit(stop,sound.checked,custom && get('[value="visitor"]').checked ? tune.beats : null)
  }
  if(knowsChimes)get('#write-reel').onclick=openChimes
  if(get('#return-morning'))get('#return-morning').onclick=daylight
}
