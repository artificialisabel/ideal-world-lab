import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSeedLibrary, gardenHash, readGardenLink, pollinate, varieties } from '../src/app/seeds.js'

test('the five starter flowers can produce and share every variety', () => {
  const native = varieties.filter(seed => seed.native)
  const crossed = native.flatMap(shape => native.map(color => pollinate(shape.id, color.id)))
  assert.deepEqual(crossed, varieties.map(seed => seed.id))
  for (const id of crossed) {
    const garden = readGardenLink('#garden=......')
    garden.name = 'Saffron & Clover 🌱'
    garden.beds[0] = { seed: id, bloom: true }
    garden.beds[5] = { seed: id, bloom: false }
    assert.deepEqual(readGardenLink(gardenHash(garden)), garden)
  }
  for (const fragment of ['#garden=.....', '#garden=.....Z', '#garden=abcdefg', '#stars=1.2.3']) {
    assert.equal(readGardenLink(fragment), null)
  }
})

test('a visiting gardener can bring seeds home without replacing a bed in either garden', () => {
  const storage = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true, value: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
  })
  try {
    const library = createSeedLibrary()
    const home = library.garden()
    const secondTab = createSeedLibrary().garden()
    const guest = readGardenLink('#garden=ABCDEF&name=Friends')
    const plot = library.garden(guest)
    const flower = plot.snapshot().beds[1]
    library.keepSeed(flower.seed)
    const sprout = { ...flower, bloom: false }
    home.setBed(0, sprout)
    secondTab.setBed(1, null)
    plot.setBed(2, null)
    plot.rename('A second season')
    const saved = createSeedLibrary()
    assert.equal(saved.packets().length, 6)
    assert.deepEqual(saved.garden().snapshot().beds.slice(0, 2), [sprout, null])
    assert.equal(saved.garden(guest).snapshot().name, 'A second season')
    assert.equal(saved.garden(guest).snapshot().beds[2], null)
    assert.deepEqual(saved.garden(guest).snapshot().beds[1], flower)
    assert.equal(saved.garden().snapshot().name, '')
  } finally {
    delete globalThis.localStorage
  }
})
