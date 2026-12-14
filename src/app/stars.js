// A fixed patch of the fictional northern sky. A shared chart only needs the
// visitor's chosen star indices and title, so it travels entirely in a URL.
export const stars=[
  ['Sparrow',.07,.30],['Needle',.16,.18],['Cinder',.24,.37],['Copper',.31,.14],
  ['Wren',.40,.28],['Fennel',.50,.10],['Reed',.59,.26],['Saffron',.70,.15],
  ['Bell',.79,.32],['Lantern',.92,.20],['Kite',.13,.50],['Pebble',.27,.58],
  ['Finch',.35,.43],['Thimble',.47,.48],['Moth',.56,.38],['Gull',.66,.55],
  ['Pollen',.77,.48],['Frost',.89,.56],['Sail',.08,.79],['Shell',.21,.72],
  ['Wick',.36,.80],['Feather',.45,.66],['Pearl',.54,.84],['Clover',.63,.71],
  ['Wing',.75,.83],['Flint',.84,.68],['Ember',.93,.82],
].map(([name,x,y],index)=>({name,x,y,index}))
export const firstChart={name:'The Sunlark',points:[0,2,12,13,14,8,9,16,15,13,21]}
export const chartTitle=value=>Array.from(String(value||'').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').trim()).slice(0,36).join('')
export function validChart(data) {
  if(!data||!Array.isArray(data.points)||data.points.length>12||data.points.length<3)return null
  const points=data.points
  if(points.some((n,i)=>!Number.isInteger(n)||n<0||n>=stars.length||points[i-1]===n)||new Set(points).size<3)return null
  return {name:chartTitle(data.name)||'Untitled constellation',points:[...points]}
}
export function readSharedChart(hash) {
  if(hash.length>700)return null
  const params=new URLSearchParams(hash.replace(/^#/,''))
  const path=params.get('stars')
  if(!path||!/^[0-9a-q](\.[0-9a-q]){2,11}$/.test(path))return null
  return validChart({points:path.split('.').map(n=>parseInt(n,36)),name:params.get('name')})
}
export function chartLink(chart) {
  const url=new URL(location.href);url.search='';url.hash=new URLSearchParams({stars:chart.points.map(n=>n.toString(36)).join('.'),name:chart.name}).toString()
  return url.href
}
