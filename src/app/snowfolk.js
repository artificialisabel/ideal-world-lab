// The seven notes follow a single borrowed thread around the archipelago.
// A visitor can meet them in any order.
export const winterPeople=[
  {id:'captain',island:'haven',name:'The Captain',scarf:'#d5543f',sky:'#7daad0',
    note:'I knew the fog by the taste of it. One morning I woke up with a red scarf and no taste at all. I tied a length of wool to the jetty so the ferry could find its way home.'},
  {id:'windfall',island:'orchard',name:'Old Windfall',scarf:'#258776',sky:'#9fc3b4',
    note:'The ferry brought us a red thread. I tied it round the smallest apple, so someone would remember to leave it for the birds. You’d be surprised how high a bird can carry a thread.'},
  {id:'reader',island:'archive',name:'The Slow Reader',scarf:'#9171b4',sky:'#b8b5d6',
    note:'A blackbird put a bookmark in my book. It’s much too long. The other end went out the window, and now every time the wind blows, I turn a page.'},
  {id:'cousin',island:'mill',name:'The Miller’s Cousin',scarf:'#dc8834',sky:'#ebb887',
    note:'I unwound a whole story from the sails this morning. I gave it to a little girl to fly on her kite. She said the story needed a better ending, and some wind.'},
  {id:'assistant',island:'observatory',name:'The Night Assistant',scarf:'#b64465',sky:'#5a729b',
    note:'I saw a red line across the moon. For a glorious minute I thought I’d discovered a new orbit. Then the kite dipped, and I saw who was holding the other end.'},
  {id:'guest',island:'teahouse',name:'The Third Guest',scarf:'#db785f',sky:'#84b9c5',
    note:'The girl let me have a little of the line. I tied it round a parcel of tea and sent it to the newest island. How new? They were still choosing a name.'},
  {id:'mayor',island:'pocket',name:'The Mayor',scarf:'#1d635f',sky:'#81a8a4',
    note:'We had our first town meeting today. We voted to make a scarf for the Captain. By a happy accident we had exactly enough red wool to begin.'},
]
export const bySnowId=id=>winterPeople.find(s=>s.id===id)
export function winterRoll(values){
  return [...new Set(Array.isArray(values)?values.filter(id=>bySnowId(id)):[])]
}
