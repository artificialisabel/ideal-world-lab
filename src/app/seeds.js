// The five rows of the seed library are flower shapes. The five columns
// are pollen colors. Both traits travel in a single letter in a garden link.
export const flowers = [
  { island: 'haven', family: 'Poppy', hue: 'Coral', ink: '#be392b', petal: '#f55d42', edge: '#ff987c',
    petals: 5, breadth: .72, height: .78, center: '#572d37',
    note: 'Harbor pilots look for the red of the first poppies to find the landing path in fog.' },
  { island: 'orchard', family: 'Sunflower', hue: 'Honey', ink: '#95610e', petal: '#ffb51d', edge: '#ffda51',
    petals: 15, breadth: .24, height: 1.22, center: '#784126',
    note: 'Each year the schoolchildren save the tallest stem to measure themselves against.' },
  { island: 'archive', family: 'Flax', hue: 'Rain', ink: '#205e90', petal: '#498fe8', edge: '#91d9ff',
    petals: 5, breadth: .49, height: .9, center: '#faf1ca',
    note: 'The librarians bind their books with blue flax thread. A broken spine earns a second color.' },
  { island: 'mill', family: 'Daisy', hue: 'Linen', ink: '#446a53', petal: '#fff6df', edge: '#fffdf5',
    petals: 12, breadth: .19, height: .68, center: '#f39a18',
    note: 'The petals lie flat in a steady breeze. Millers call them the smallest sails on Windward.' },
  { island: 'observatory', family: 'Star lily', hue: 'Dusk', ink: '#765092', petal: '#aa68de', edge: '#eeb5ff',
    petals: 6, breadth: .33, height: .96, center: '#f5ad37',
    note: 'The night shift wears a lily in a buttonhole. It catches the last light at the telescope.' },
]
export const varieties = flowers.flatMap((shape, row) => flowers.map((color, column) => ({
  id: row * flowers.length + column, shape, color,
  name: color.hue + ' ' + shape.family.toLowerCase(),
  native: row === column,
})))

export function pollinate(mother, donor) {
  return mother - mother % flowers.length + donor % flowers.length
}

export function gardenName(value) {
  if (typeof value !== 'string') return ''
  return Array.from(value.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, ' ').trim())
    .slice(0, 32).join('')
}

function encodeBed(bed) {
  if (!bed) return '.'
  const letter = String.fromCharCode(97 + bed.seed)
  return bed.bloom ? letter.toUpperCase() : letter
}

function decodeBed(letter) {
  if (!/^[a-y]$/i.test(letter)) return null
  return { seed: letter.toLowerCase().charCodeAt(0) - 97, bloom: letter === letter.toUpperCase() }
}

export function gardenHash(garden) {
  const params = new URLSearchParams({ garden: garden.beds.map(encodeBed).join('') })
  if (garden.name) params.set('name', gardenName(garden.name))
  return '#' + params
}

export function readGardenLink(hash) {
  if (hash.length > 600) return null
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const pattern = params.get('garden')
  if (!pattern || !/^[a-y.]{6}$/i.test(pattern)) return null
  return { name: gardenName(params.get('name')), beds: Array.from(pattern, decodeBed) }
}

const prefix = 'common-sky-garden-v1/'
const initial = readGardenLink('#garden=.G.a..')

// Each bed and packet has its own key. Two gardeners in different tabs can
// tend different beds without either tab writing a stale copy of the other.
export function createSeedLibrary() {
  const memory = new Map()
  function read(key) {
    if (memory.has(key)) return memory.get(key)
    try { return localStorage.getItem(prefix + key) } catch { return null }
  }
  function write(key, value) {
    try {
      localStorage.setItem(prefix + key, value)
      memory.delete(key)
      return true
    } catch {
      memory.set(key, value)
      return false
    }
  }
  function packets() {
    return varieties.filter(seed => seed.native || read('seeds/' + seed.id) === '1')
  }
  function garden(visitor = null) {
    const original = visitor || initial
    const key = visitor ? gardenHash(visitor) + '/' : 'home/'
    function snapshot() {
      const beds = original.beds.map((plant, i) => {
        const value = read(key + i)
        return value === null ? plant : decodeBed(value)
      })
      return { name: gardenName(read(key + 'name') ?? original.name), beds }
    }
    return {
      snapshot,
      setBed: (index, bed) => write(key + index, encodeBed(bed)),
      rename: name => write(key + 'name', gardenName(name)),
    }
  }
  return {
    garden, packets,
    keepSeed: id => write('seeds/' + id, '1'),
    crown() {
      const saved = readGardenLink(read('crown') || '')
      return saved?.beds.every(bed => bed?.bloom) ? saved.beds : null
    },
    wear: beds => write('crown', beds ? gardenHash({ beds }) : ''),
    ownsKey: key => key === null || key.startsWith(prefix),
  }
}
