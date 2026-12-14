export const parcels = [
  {
    id:'seeds', from:'haven', to:'orchard', recipient:'orchard-table',
    name:'The traveling seed tin', stamp:'Seed exchange', color:'#527a58', symbol:'sprout',
    sender:'Harbor gardeners', address:'The Long Table',
    request:'A pilot brought pear seeds from a valley beyond the chart. The orchard keepers have a sunny place for them beside their long table.',
    receipt:'The keepers nestle a new seedling into a clay pot. They leave the tin on the table for the next person with seeds to spare.',
  },
  {
    id:'apples', from:'orchard', to:'mill', recipient:'mill-bakery',
    name:'A basket of windfalls', stamp:'Orchard harvest', color:'#b4693e', symbol:'apple',
    sender:'Canopy pickers', address:'The Dawn Bakery',
    request:'The last gust shook down more apples than the orchard can eat. The baker has an oven full of warmth and a pie dish waiting.',
    receipt:'The baker sets the apples by the door. By sundown, the first windfall pie will be cooling on a windowsill for anyone passing by.',
  },
  {
    id:'bread', from:'mill', to:'archive', recipient:'archive-nooks',
    name:'Bread for the readers', stamp:'Daily bread', color:'#aa7a38', symbol:'wheat',
    sender:'The morning baker', address:'The Reading Nooks',
    request:'A rain front is keeping the library open late. Three fresh loaves, wrapped in linen, will keep the readers company.',
    receipt:'A loaf goes to the reading nook, one to the archivist, and one stays in its basket for whoever comes in out of the rain.',
  },
  {
    id:'chart', from:'archive', to:'observatory', recipient:'obs-armillary',
    name:'The unfinished star chart', stamp:'Open archive', color:'#667e8b', symbol:'map',
    sender:'Rain Archive map room', address:'The Armillary',
    request:'A century-old chart has an empty patch at its edge. The archivists ask the stargazers to add whatever their telescope can see.',
    receipt:'The map is unfolded beside the armillary. A penciled star appears in the margin, with room underneath for the next observer’s name.',
  },
  {
    id:'compass', from:'observatory', to:'haven', recipient:'haven-circle',
    name:'A compass for home', stamp:'Starlight post', color:'#796888', symbol:'compass',
    sender:'Starfall night watch', address:'The Story Circle',
    request:'The stargazers have set a brass compass by the northern stars. Fable wants it at the harbor for the next pilot who arrives without one.',
    receipt:'Fable hangs the compass beside the circle. Its needle settles. The seat beneath it is left empty for a traveler still on their way.',
  },
]
export const parcelById=Object.assign(Object.create(null),Object.fromEntries(parcels.map(p=>[p.id,p])))

export function readPost(data) {
  const delivered=[...new Set(Array.isArray(data.delivered)?data.delivered.filter(id=>parcelById[id]):[])]
  const cargo=parcelById[data.cargo]&&!delivered.includes(data.cargo)?data.cargo:null
  return {cargo,delivered}
}
