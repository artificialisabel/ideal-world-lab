// One digit per beat. Zero is a rest, 1–8 are the brass tubes from left to right.
export const chimeNotes = [60,62,64,67,69,72,74,76]
export const noteNames = ['Rest','C','D','E','G','A','C′','D′','E′']
export const blank = '0000000000000000'
export const firstTune = {name:'Third cup', beats:'1034205060543201', tempo:112}
const key = 'common-sky-chimes-v1'

export function tuneName(name) {
  const clean = typeof name === 'string' ? name.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/gu,'').trim() : ''
  return Array.from(clean).slice(0,40).join('') || 'Tea for two'
}

export function readTune(hash) {
  const params = new URLSearchParams(hash.replace(/^#/,''))
  const beats = params.get('tune')
  if (!beats || !/^[0-8]{16}$/.test(beats)) return null
  const tempo = Number(params.get('bpm'))
  return {name:tuneName(params.get('title')), beats, tempo:Number.isInteger(tempo) && tempo >= 60 && tempo <= 180 ? tempo : 112}
}

export function tuneHash({name, beats, tempo}) {
  return '#' + new URLSearchParams({tune:beats,bpm:tempo,title:tuneName(name)})
}

export function loadTune() {
  try { return readTune(localStorage.getItem(key) || '') } catch { return null }
}
export function saveTune(tune) {
  try { localStorage.setItem(key, tuneHash(tune)); return true } catch { return false }
}

export function replaceBeat(score, index, digit) {
  return score.slice(0,index) + digit + score.slice(index+1)
}
