import { varieties } from '../app/seeds.js'

const circle = 2 * Math.PI

function leaf(builder, angle, height, length, tilt, green) {
  builder.push({ pos: [0, height, 0], rot: [-tilt, angle, 0], scale: length })
  const tip = [0, 0.26, 1], root = [0, 0, 0], spine = [0, 0.2, 0.46]
  for (const side of [-1, 1]) {
    const edge = [side * .23, .1, .46]
    builder.tris([...root, ...edge, ...spine, ...spine, ...edge, ...tip],
      { color: side === 1 ? green : 0x41854b })
  }
  builder.pop()
}

// Three widths along each petal give poppies their cupped rim, lilies a point,
// and daisies a blunt end. The two halves meet along a folded midrib.
function flowerHead(b, seed, scale, lean, y) {
  const { shape, color } = seed
  const sunflower = shape.family === 'Sunflower'
  const lily = shape.family === 'Star lily'
  const poppy = shape.family === 'Poppy'
  const core = sunflower ? .46 : poppy ? .25 : .22
  b.push({ pos: [0, y, 0], rot: [-.8 + lean, lean, .28], scale })
  for (let i = 0; i < shape.petals; i++) {
    b.push({ rot: [0, 0, i * circle / shape.petals], scale: i % 2 ? .96 : 1 })
    const w = shape.breadth
    const fold = poppy ? .42 : lily ? -.2 : .12
    const bottom = [0, core * .65, 0], ridge = [0, .7, .06]
    const tip = [0, 1, fold]
    for (const side of [-1, 1]) {
      const shoulder = [w * side, .66, .14]
      const corner = [w * side * (lily ? .3 : .7), .91, fold + .065]
      b.tris([...bottom, ...shoulder, ...ridge, ...ridge, ...shoulder, ...corner],
        { color: color.petal, jitter: .09 })
      b.tris([...ridge, ...corner, ...tip], { color: color.edge, jitter: .08 })
    }
    b.pop()
  }
  b.ball(core, 1, { pos: [0, 0, .065], scale: [1, 1, .56], color: shape.center })
  const dots = sunflower ? 26 : 9
  for (let i = 0; i < dots; i++) {
    const a = i * 2.4, r = core * Math.sqrt((i+.5) / dots)
    b.ball(sunflower ? .05 : .043, 0, {
      pos: [Math.cos(a) * r, Math.sin(a) * r, .09 + Math.sqrt(core * core - r * r) * .56],
      color: sunflower ? i % 2 ? 0xefaa38 : 0x4d2d22 : poppy ? 0xffd760 : 0xaa6530,
    })
  }
  b.pop()
}

export function buildPlant(kit, bed) {
  const b = new kit.Builder(), seed = varieties[bed.seed]
  const { height, family } = seed.shape
  const size = family === 'Sunflower' ? .36 : family === 'Poppy' ? .29 : .25
  const stems = [[0, 0, -.06, 1], [-.42, .17, .14, .74], [.42, .08, -.16, .78]]
  if (height < 1) stems.push([-.23, -.27, -.19, .72], [.28, -.26, .22, .8])
  for (const [x, z, lean, scale] of stems) {
    b.push({ pos: [x, 0, z], rot: [0, 0, lean], scale })
    const y = bed.bloom ? height : .19
    b.cyl(.017, .028, y, 7, { pos: [0, y / 2, 0], color: 0x40733a })
    const leaves = bed.bloom ? 7 : 3
    for (let i = 0; i < leaves; i++) {
      const k = i / leaves
      leaf(b, i * 2.4 + 1.3, y * (.18 + k * .6), (.4 - k * .14) * (bed.bloom ? 1 : .7),
        .08 + k * .35, i % 2 ? 0x71ab4e : 0x8ac758)
    }
    if (bed.bloom) flowerHead(b, seed, size, lean, y)
    else b.ball(.059, 1, { pos: [0, y, 0], scale: [.8, 1.35, .8], color: seed.color.petal })
    b.pop()
  }
  return b.build(kit.materials.canvas)
}

// The garland repeats the six beds around the helmet. Both pilots share a
// single mesh geometry, scaled to suit the walking and seated figures.
export function createGarland(kit, head, pilot) {
  let worn, seated, design = ''
  return function setCrown(beds) {
    const key = beds ? beds.map(bed => bed.seed).join('.') : ''
    if (key === design) return
    if (worn) {
      worn.removeFromParent()
      seated.removeFromParent()
      worn.geometry.dispose()
      worn = seated = null
    }
    design = key
    if (!beds) return
    const b = new kit.Builder()
    b.torus(.29, .023, 6, 28, { rot: [Math.PI / 2, 0, 0], color: 0x396237 })
    for (let i = 0; i < 12; i++) {
      const angle = i * circle / 12
      const seed = varieties[beds[i % 6].seed]
      b.push({ rot: [0, angle, 0] })
      b.ball(.093, 0, { pos: [.079, .003, .282], scale: [1.25, .4, .6], rot: [0, .27, .23], color: 0x63973d })
      b.push({ pos: [0, .012, .311] })
      flowerHead(b, seed, i % 2 ? .099 : .081, .41, 0)
      b.pop()
      b.pop()
    }
    worn = b.build(kit.materials.canvas)
    worn.position.set(0, .218, .012)
    head.add(worn)
    seated = worn.clone()
    seated.position.set(0, 1.218, .49)
    seated.scale.setScalar(.81)
    pilot.add(seated)
  }
}

export function buildBee(kit) {
  const b = new kit.Builder()
  b.ball(.097, 1, { scale: [1.34, 1, 1], color: 0xffbe31 })
  for (const x of [-.062, .014]) {
    b.cyl(.098 - Math.abs(x) * .13, .098 - Math.abs(x) * .13, .036, 10,
      { pos: [x, 0, 0], rot: [0, 0, Math.PI/2], color: 0x462a21 })
  }
  b.ball(.073, 1, { pos: [.106, .015, 0], color: 0x583623 })
  for (const side of [-1, 1]) {
    b.ball(.022, 1, { pos: [.153, .045, .046 * side], color: 0xfff3c7 })
    b.ball(.013, 1, { pos: [.159, .047, .056 * side], color: 0x252326 })
    b.ball(.084, 1, { pos: [-.023, .11, .076 * side], rot: [-.66 * side, 0, 0],
      scale: [.72, .21, 1.4], color: 0xc4faff })
  }
  return b.build()
}

export function buildWateringCan(kit) {
  const b = new kit.Builder(), enamel = 0x359d95, brass = 0xe9ac53
  b.cyl(.19, .21, .34, 14, { color: enamel })
  b.cyl(.178, .178, .012, 14, { color: 0x275e59, pos: [0,.173,0] })
  b.torus(.19, .015, 6, 20, { rot: [Math.PI / 2,0,0], pos: [0,.17,0], color: brass })
  b.torus(.19, .026, 6, 18, { pos: [-.2,0,0], color: brass })
  b.push({ pos: [.36, .025, 0], rot: [0,0,-1.02] })
  b.cyl(.036, .072, .54, 10, { color: enamel })
  b.cyl(.095, .036, .085, 12, { pos: [0,.28,0], color: brass })
  b.pop()
  return b.build()
}
