import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blank, firstTune, tuneHash, readTune, replaceBeat } from '../src/app/tunes.js'
import { chime, performanceSamples, rate, wavFile } from '../src/app/chime-audio.js'

test('a chime score keeps rests, title, and tempo in a link', () => {
  const tune = { name:'Tea for 🌙 & rain', beats:replaceBeat(blank,4,8), tempo:147 }
  assert.deepEqual(readTune(tuneHash(tune)),tune)
  assert.equal(readTune('#tune=8'),null)
  assert.equal(readTune('#tune=0000000000000009'),null)
  assert.equal(readTune('#garden=0000000000000000'),null)
  assert.equal(readTune('#tune='+blank+'&bpm=1e99&title=%00%0A').tempo,112)
  assert.equal(readTune(tuneHash({...tune,name:'  Night\u202etest  '})).name,'Nighttest')
})

test('the audio clock preserves silence, a full ringing tail, and one exact loop', () => {
  const tune = {beats:replaceBeat(blank,15,2),tempo:120}
  const result = performanceSamples(tune)
  assert.equal(result.length,11*rate)
  assert(result.slice(0,7.5*rate).every(sample=>sample===0))
  assert.deepEqual(result.slice(7.5*rate,10.5*rate),chime(2))
  const loop = performanceSamples(tune,true)
  assert.equal(loop.length,8*rate)
  assert.deepEqual(loop.slice(0,2.5*rate),chime(2).slice(rate/2))
  const fast = performanceSamples({beats:'8'.repeat(16),tempo:180},true)
  assert(fast.every(sample=>Number.isFinite(sample) && Math.abs(sample)<1))
})

test('the downloadable recording contains mono PCM and the correct sample count', async () => {
  const wave=wavFile(firstTune)
  const bytes = new DataView(await wave.arrayBuffer())
  assert.equal(wave.type,'audio/wav')
  assert.equal(bytes.getUint32(0),0x52494646)
  assert.equal(bytes.getUint32(8),0x57415645)
  assert.equal(bytes.getUint16(22,true),1)
  assert.equal(bytes.getUint32(24,true),rate)
  assert.equal(bytes.getUint32(40,true),performanceSamples(firstTune).length*2)
})
