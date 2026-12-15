import { test } from 'node:test'
import assert from 'node:assert/strict'
import { books, readBookLink, sheetOrder } from '../src/app/storybooks/stories.js'
import { picture } from '../src/app/storybooks/illustrations.js'

test('each story fits eight folded pages, in reading order after the centre slit', () => {
  assert.deepEqual([7,3,2,1,0,4,5,6].map(slot=>sheetOrder[slot]),[1,2,3,4,5,6,7,8])
  for(const book of books) {
    assert.equal(book.pages.length,8)
    assert.equal(book.pages[0].text,book.title)
    for(const [i,page] of book.pages.entries()){
      assert(!page.text.startsWith('*'))
      const svg=picture(book,i)
      assert(!/undefined|NaN/.test(svg))
    }
  }
})

test('a story link opens only a book in the library', () => {
  for(const book of books)assert.equal(readBookLink('#book='+book.id),book)
  for(const bad of ['#book=constructor','#book=<invalid>','#garden=lamp','#book='])assert.equal(readBookLink(bad),undefined)
})
