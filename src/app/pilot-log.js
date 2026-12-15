import { places } from './places.js'
import { parcels } from './parcels.js'
import { courses } from './courses.js'
import { icon } from './icons.js'

export function showPilotLog({sheet,log,locations,canFly,openBook,openFestival,openAlbum,openPost,openTrails,openFerry,openStars,openGarden,seedCount,openIslanders,openChimes,openEvening,openKite,goSkating,openMeadow,openWinterGuide,chooseSeason,openPocket,openReading,met,read}) {
  const source=import.meta.env.BASE_URL+'plates/'
  const islands=places.map(p=>{
    const known=locations.filter(site=>site.island===p.id&&!site.secret)
    const read=known.filter(site=>log.discoveries.includes(site.id)).length
    const lit=log.lit.includes(p.id)
    return '<button class="log-island" data-book="'+p.id+'"><img src="'+source+p.id+'.webp" alt=""><span><b>'+p.name+'</b><small>'+read+' / '+known.length+' stories</small></span><span class="log-lamp'+(lit?' lit':'')+'" aria-label="'+(lit?'Beacon lit':'Beacon unlit')+'">'+icon(lit?'sun':'spark',15)+'</span></button>'
  }).join('')
  const sightings=locations.filter(p=>p.secret&&log.discoveries.includes(p.id))
  const entries=sightings.map(p=>'<button data-sighting="'+p.id+'">'+p.name+' '+icon('right',13)+'</button>').join('')
  const clue=canFly&&!log.discoveries.includes('obs-teahouse')?
    '<p>Someone left a note in the margin. “For a pot of tea, fly southeast from Starfall. Climb to 65 m and look for a moon gate.”</p>':''
  const actions=new Map()
  function activity(id,glyph,title,value,run) {
    if(!run)return ''
    actions.set('log-'+id,run)
    return '<button class="log-activity" id="log-'+id+'"><span class="activity-symbol">'+icon(glyph,18)+'</span><span><b>'+title+'</b><small>'+value+'</small></span>'+icon('right',14)+'</button>'
  }
  const community=[
    activity('people','speech',canFly?'Islanders &amp; errands':'Islanders',canFly?met+' met · '+log.errands.length+' errands complete':'Greetings from the islands',openIslanders),
    activity('post','mail','Sky post',log.delivered.length+' of '+parcels.length+' stamps',openPost),
  ]
  const trips=[
    activity('seasons','leaf','The turning year','Change season or take an outing',canFly&&chooseSeason),
    activity('evening','moon','After dark','Five evening gatherings',canFly&&openEvening),
    activity('ferry','ferry','Island ferry',log.ferryStops.length+' of 5 ports punched',canFly&&openFerry),
    activity('kite','kite','The lantern kite','Catch five lights at the Mill',canFly&&openKite),
    activity('trails','wind','Wind trails',Object.keys(log.best).length+' of '+courses.length+' flown',canFly&&openTrails),
    activity('skate','snow','Skate a figure eight','Winter at Fallwater Pond',canFly&&goSkating),
    activity('snowfolk','snow','Seven in the snow',log.snowfolk.length+' of 7 snowfolk met',canFly&&openWinterGuide),
  ]
  const workshop=[
    activity('isle','home','Pocket Island','Build a village and share it',canFly&&openPocket),
    activity('meadow','rain','Draw with Drizzle','Send a trail of flowers',canFly&&openMeadow),
    activity('garden','sprout','Common Garden',seedCount+' of 25 seed packets',openGarden),
    activity('stars','spark','Starfall telescope',log.chart?'Your saved constellation':'Draw a constellation',openStars),
    activity('chimes','music','Cloud chimes','Write a tune for the Teahouse',(!canFly||log.discoveries.includes('obs-teahouse'))&&openChimes),
    activity('snowfolk','snow','Seven in the snow','Read &amp; fold a paper chain',!canFly&&openWinterGuide),
    activity('library','book','The reading room','Six illustrated pocket books',openReading),
    activity('album','camera','Postcard album','Photographs and notes',openAlbum),
    activity('festival','sun','Lantern festival',canFly?'Visit the five-island lookout':'Open the festival postcard',log.lit.length===5&&openFestival),
  ]
  const pages=[
    ['ports','Islands','Island notebooks','<div class="log-islands">'+islands+'</div>'+community.join('')],
    ['trips','Outings','Outings',trips.join('')],
    ['craft','Workshop','Workshop &amp; keepsakes',workshop.join('')],
  ].filter(page=>page[3])
  const jumps=pages.map(([id,label])=>'<button data-page="'+id+'">'+label+'</button>').join('')
  const columns=pages.map(([id,,title,body])=>
    '<section class="log-'+id+'" id="log-'+id+'"><h3>'+title+'</h3>'+body+'</section>').join('')
  const empty=canFly?'Look under the islands and above the clouds. The Sunlark records a sighting when you fly close.':
    'In the 3D edition, explore above the clouds to find the hidden Teahouse.'
  const footer='<div class="log-sightings"><h3>Airborne sightings</h3>'+(entries?'<div>'+entries+'</div>':'<p>'+empty+'</p>')+clue+'</div>'
  sheet('pilot-log','Pilot log','<nav class="log-jump" aria-label="Jump to a log section">'+jumps+'</nav><div class="log-spread">'+columns+'</div>'+footer,
    canFly?'log-dialog':'log-dialog log-paper')
  const panel=document.querySelector('.log-dialog')
  const status=document.createElement('div')
  status.className='log-count'
  status.innerHTML=icon('sun',16)+' '+log.lit.length+' of 5 beacons lit'
  panel.querySelector('.sheet-header h2').after(status)
  for(const [id,run] of actions)panel.querySelector('#'+id).onclick=()=>run()
  for(const button of panel.querySelectorAll('[data-page]'))button.onclick=()=>{
    const section=panel.querySelector('#log-'+button.dataset.page)
    section.querySelector('button').focus({preventScroll:true})
    section.scrollIntoView({block:'start'})
  }
  panel.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>openBook(b.dataset.book))
  panel.querySelectorAll('[data-sighting]').forEach(b=>b.onclick=()=>read(locations.find(p=>p.id===b.dataset.sighting)))
}
