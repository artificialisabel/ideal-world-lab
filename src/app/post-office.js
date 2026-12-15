import { byId } from './places.js'
import { parcels,parcelById } from './parcels.js'
import { icon } from './icons.js'

function stamp(p,small=false) {
  return '<span class="post-stamp'+(small?' stamp-small':'')+'" style="--stamp-ink:'+p.color+'"><span class="stamp-country">Common Sky Post</span><img src="'+import.meta.env.BASE_URL+'plates/stamp-'+p.id+'.webp" alt=""><strong>'+p.stamp+'</strong></span>'
}

export function createPostOffice({log,sim,mode,sheet,close,land,course,write,ring}) {
  function atBox(id) {
    const engine=sim()
    if(!engine || mode()!=='shore' || engine.shore.state.id!==id)return false
    const box=engine.post.boxes[id],here=engine.shore.state.pos
    return !!box && Math.hypot(box.x-here.x,box.z-here.z)<3.8
  }
  function recipientWithinReach() {
    const p=parcelById[log.cargo],engine=sim()
    if(!p||!engine||mode()!=='shore'||engine.shore.state.id!==p.to)return false
    const target=engine.shore.state.locations.find(site=>site.id===p.recipient)
    if(!target)return false
    const here=engine.shore.state.pos
    return Math.hypot(here.x-target.point.x,here.z-target.point.z)<3.8
  }
  function currentIsland() {
    if(mode()==='ferry')return sim().ferry.state.from
    if(mode()==='shore')return sim().shore.state.id
    return sim()?.flight.state.nearest || 'haven'
  }
  function deliver() {
    const p=parcelById[log.cargo]
    if(!p || !recipientWithinReach())return
    if(!log.delivered.includes(p.id))log.delivered.push(p.id)
    log.cargo=null;write();sim().post.sync(log);ring(byId[p.to].pitch,log.delivered.length===5)
    sheet('receipt',log.delivered.length===5?'The postal round is complete':'Parcel delivered',
      '<div class="post-feature receipt-feature">'+stamp(p)+'<div><div class="atlas-type">'+byId[p.to].name+'</div><h3>'+p.stamp+'</h3><p>'+p.receipt+'</p></div></div><div class="sheet-actions"><button class="primary" id="mail-continue">Back to the island '+icon('arrow',15)+'</button><button class="secondary" id="mail-stamps">'+icon('book',15)+' Stamp book</button></div>','post-dialog')
    document.querySelector('#mail-continue').onclick=close;document.querySelector('#mail-stamps').onclick=()=>open()
  }
  function open(id=null) {
    const engine=sim()
    const p=parcelById[id] || parcelById[log.cargo] || parcels.find(v=>v.from===currentIsland()&&!log.delivered.includes(v.id)) || parcels.find(v=>!log.delivered.includes(v.id)) || parcels[0]
    const done=log.delivered.includes(p.id),loaded=log.cargo===p.id,occupied=!!log.cargo&&!loaded
    let action,handler
    if(done){action='Visit the delivery';handler=()=>land(p.to,p.recipient)}
    else if(occupied){action='View parcel on board';handler=()=>open(log.cargo)}
    else if(loaded){
      if(recipientWithinReach()){action='Hand over parcel';handler=deliver}
      else if(mode()==='shore'&&engine.shore.state.id===p.to){action='Walk to the recipient';handler=()=>land(p.to,p.recipient)}
      else if(mode()==='flight'&&engine.flight.state.nearest===p.to&&engine.flight.state.distance<55){action='Land for delivery';handler=()=>land(p.to,p.recipient)}
      else{action='Fly delivery route';handler=()=>course(p.to)}
    } else if(atBox(p.from)){
      action='Load parcel'
      handler=()=>{log.cargo=p.id;write();engine.post.sync(log);ring(byId[p.from].pitch*.75);open(p.id)}
    } else {
      action='Visit the postbox'
      handler=()=>land(p.from,'postbox')
    }
    const status=done?'Delivered':loaded?'Aboard the Sunlark':'Waiting at '+byId[p.from].name
    const book=parcels.map(v=>{
      const got=log.delivered.includes(v.id)
      return '<button class="stamp-choice'+(got?' earned':'')+(p.id===v.id?' selected':'')+'" data-parcel="'+v.id+'" aria-label="'+v.name+' — '+(got?'delivered':log.cargo===v.id?'on board':'available')+'" aria-pressed="'+(p.id===v.id)+'">'+stamp(v,true)+(got?'<span class="stamp-check">'+icon('check',11)+'</span>':'')+'</button>'
    }).join('')
    sheet('post','Sky post','<div class="post-feature">'+stamp(p)+'<div class="dispatch-copy"><div class="atlas-type">'+status+'</div><h3>'+p.name+'</h3><p class="dispatch-route">'+byId[p.from].name+' '+icon('arrow',12)+' '+byId[p.to].name+'</p><p>'+ (done?p.receipt:p.request)+'</p></div></div><div class="dispatch-address"><span>Deliver to</span><strong>'+p.address+'</strong><small>'+byId[p.to].name+'</small></div>'+(engine?'<div class="sheet-actions mail-actions"><button class="primary" id="dispatch-action">'+icon(loaded?'plane':'pin',15)+' '+action+'</button>'+(loaded?'<button class="quiet-link" id="return-parcel">Return to sender</button>':'')+'</div>':'')+'<div class="stamp-header"><span>Stamp book</span><span>'+log.delivered.length+' / 5 delivered</span></div><div class="stamp-book">'+book+'</div>','post-dialog')
    document.querySelectorAll('[data-parcel]').forEach(b=>b.onclick=()=>open(b.dataset.parcel))
    const go=document.querySelector('#dispatch-action');if(go)go.onclick=handler
    const back=document.querySelector('#return-parcel')
    if(back)back.onclick=()=>{log.cargo=null;write();engine.post.sync(log);open(p.id)}
  }
  return {open,atBox,recipientWithinReach,deliver}
}
