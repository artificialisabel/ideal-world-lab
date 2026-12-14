import { byId } from './places.js'
import { icon } from './icons.js'

export function notebookRows(island,locations,found) {
  const entries=locations.filter(p=>p.island===island&&(!p.secret||found.includes(p.id)))
  const read=entries.filter(p=>found.includes(p.id)).length
  return '<p>'+byId[island].name+' · '+read+' of '+entries.length+' discoveries</p><div class="journal-list">'+entries.map(p=>{
    const collected=found.includes(p.id)
    const visit=p.secret?'':'<button class="journal-go" data-visit="'+p.id+'" aria-label="Walk to '+p.name+'">Visit '+icon('arrow',12)+'</button>'
    return '<div class="journal-row"><span class="journal-seal '+(collected?'found':'')+'">'+icon(collected?'check':'pin',13)+'</span><span class="journal-title">'+p.name+'</span>'+(collected?'<button class="journal-read" data-read="'+p.id+'">Read</button>':'')+visit+'</div>' 
  }).join('')+'</div><p class="smallprint">Choose a place to walk there. Read its story when you arrive.</p>'
}
