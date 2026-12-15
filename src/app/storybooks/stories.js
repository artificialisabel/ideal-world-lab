import { BEDTIME, KETTLE } from '../../fable/bedtime.js'

const jackets = [
  ['lamp', '#193f56', 'A brass lantern and the moon exchanging glances under a starry sky.'],
  ['snail', '#2b654f', 'A little snail with a spiral shell beneath an apple tree.'],
  ['boat', '#245c70', 'A two-tone sailboat riding the clouds above a mountain village.'],
  ['soup', '#874029', 'A golden star, a saucepan and a long wooden spoon.'],
  ['key', '#493f60', 'An ornate brass key among the lit doorways of a hillside town.'],
  ['kettle', '#234c53', 'A copper kettle with a snowy mountain painted on its side.'],
]
export const books = [...BEDTIME, KETTLE].map(({title,lines}, number) => {
  const [id, ink, picture] = jackets[number]
  const pages = lines.map(([motif,text])=>({motif,text:text.replace(/^\*/,'')}))
  pages.unshift({motif:id,text:title})
  if (pages.length<8) pages.push({motif:id,text:'The end'})
  return {number,id,title,ink,picture,pages}
})

export const findBook = id => books.find(book=>book.id===id)
export function readBookLink(hash) {
  const params = new URLSearchParams(hash.replace(/^#/,''))
  return findBook(params.get('book'))
}

// The centre slit leaves the outer two columns joined. Pages 2 through 5
// run backwards across the top of the sheet, upside down.
export const sheetOrder = [5,4,3,2,6,7,8,1]
