import { places } from './places.js'
import { parcels } from './parcels.js'
import { courses } from './courses.js'
import { icon } from './icons.js'

export function showPilotLog({sheet,log,locations,canFly,openBook,openFestival,openAlbum,openPost,openTrails,openFerry,openStars,openGarden,seedCount,openIslanders,openChimes,openEvening,openKite,goSkating,openWinterGuide,chooseSeason,openPocket,openReading,met,read}) {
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
  function activity(id,glyph,title,value) {
    return '<button class="log-activity" id="'+id+'"><span class="activity-symbol">'+icon(glyph,18)+'</span><span><b>'+title+'</b><small>'+value+'</small></span>'+icon('right',14)+'</button>'
  }
  const activities=activity('log-post','mail','Sky post',log.delivered.length+' of '+parcels.length+' stamps')+
    (canFly?activity('log-trails','wind','Wind trails',Object.keys(log.best).length+' of '+courses.length+' flown')+
    activity('log-kite','kite','The lantern kite','Catch five lights at the Mill')+
    activity('log-isle','home','Pocket Island','Build a village and share it')+
    activity('log-seasons','leaf','The turning year','Change season or take an outing')+
    activity('log-skate','snow','Skate a figure eight','Snow at Fallwater Pond')+
    activity('log-evening','music','After dark','Five evening gatherings')+
    activity('log-ferry','ferry','Island ferry',log.ferryStops.length+' of 5 ports punched'):'')+
    activity('log-snowfolk','snow','Seven in the snow',canFly?log.snowfolk.length+' of 7 snowfolk met':'Read &amp; fold a paper chain')+
    activity('log-stars','spark','Starfall telescope',log.chart?'Your saved constellation':'Draw a constellation')+
    activity('log-garden','sprout','Common Garden',seedCount+' of 25 seed packets')+
    activity('log-people','speech',canFly?'Islanders &amp; errands':'Islanders',canFly?met+' met · '+log.errands.length+' errands complete':'Greetings from the islands')+
    (!canFly||log.discoveries.includes('obs-teahouse')?activity('log-chimes','music','Cloud chimes','Write a tune for the Teahouse'):'')+
    activity('log-library','book','The reading room','Six illustrated pocket books')+
    activity('log-album','camera','Postcard album','Photographs and notes')+
    (log.lit.length===5?activity('log-festival','sun','Lantern festival',canFly?'Visit the five-island lookout':'Open the festival postcard'):'')
  sheet('pilot-log','Pilot log','<div class="log-spread"><section><h3>Island notebooks</h3><div class="log-islands">'+islands+'</div></section><section><h3>Passages &amp; keepsakes</h3><div>'+activities+'</div></section></div><div class="log-sightings"><h3>Airborne sightings</h3>'+(entries?'<div>'+entries+'</div>':'<p>Look under the islands and above the clouds. The Sunlark records a sighting when you fly close.</p>')+clue+'</div>','log-dialog')
  document.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>openBook(b.dataset.book))
  document.querySelectorAll('[data-sighting]').forEach(b=>b.onclick=()=>read(locations.find(p=>p.id===b.dataset.sighting)))
  const lookout=document.querySelector('#log-festival');if(lookout)lookout.onclick=openFestival
  document.querySelector('#log-library').onclick=openReading
  document.querySelector('#log-album').onclick=openAlbum
  document.querySelector('#log-post').onclick=openPost
  document.querySelector('#log-snowfolk').onclick=()=>openWinterGuide()
  document.querySelector('#log-stars').onclick=openStars
  if(canFly){document.querySelector('#log-seasons').onclick=chooseSeason;document.querySelector('#log-isle').onclick=openPocket;document.querySelector('#log-skate').onclick=goSkating;document.querySelector('#log-evening').onclick=openEvening;document.querySelector('#log-kite').onclick=openKite}
  const chimes=document.querySelector('#log-chimes');if(chimes)chimes.onclick=openChimes
  document.querySelector('#log-people').onclick=openIslanders
  document.querySelector('#log-garden').onclick=openGarden
  if(canFly){document.querySelector('#log-trails').onclick=openTrails;document.querySelector('#log-ferry').onclick=openFerry}
}
