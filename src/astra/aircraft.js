import * as T from 'three/webgpu'
import { createCockpit } from './cockpit.js'
import { getLivery } from '../app/courses.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const TAU = Math.PI * 2
const color = (value, extra = {}) => new T.MeshStandardMaterial({ color: value, roughness: 0.78, ...extra })

// A sun courier built like a wooden touring seaplane. Its nose points down local -Z.
export function createAircraft() {
  const craft = new T.Group()
  craft.name = 'Astra and the Sunlark'
  const body = new T.Group()
  craft.add(body)
  const cream = color(0xffedc9)
  const linen = color(0xffdb95)
  const red = color(0xc64e31)
  const orange = color(0xf27c42)
  const ink = color(0x213e40)
  const teal = color(0x356f6b)
  const brass = color(0xdba255, { metalness: 0.38, roughness: 0.48 })
  const hide = color(0x674534)
  const eye = color(0xffedac, { emissive: 0xffba48, emissiveIntensity: 0.45 })
  const hullBatches = new Map()
  const pilotBatches = new Map()
  let batches = hullBatches
  const pilot = new T.Group()
  body.add(pilot)

  function piece(geometry, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const matrix = new T.Matrix4().compose(
      new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
      new T.Vector3(1, 1, 1),
    )
    const source = geometry.index ? geometry.toNonIndexed() : geometry
    source.deleteAttribute('uv')
    source.applyMatrix4(matrix)
    if (!batches.has(mat)) batches.set(mat, [])
    batches.get(mat).push(source)
  }
  function ellipsoid(x, y, z, sx, sy, sz, mat) {
    piece(new T.SphereGeometry(1, 12, 9).scale(sx, sy, sz), mat, x, y, z)
  }
  function rod(a, b, radius, mat, endRadius = radius, segments = 8) {
    const start = new T.Vector3(...a)
    const end = new T.Vector3(...b)
    const direction = end.clone().sub(start)
    const geometry = new T.CylinderGeometry(endRadius, radius, direction.length(), segments)
    const rotation = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize())
    geometry.applyQuaternion(rotation)
    const mid = start.lerp(end, 0.5)
    piece(geometry, mat, mid.x, mid.y, mid.z)
  }
  // Ring sections give the fuselage a distinct keel, cowling and tapered tail.
  const stations = [
    [-2.04, .33, .33, .04], [-1.86, .46, .46, .04], [-1.43, .52, .50, .04],
    [-.72, .55, .49, .04], [.04, .50, .45, .05], [.80, .40, .36, .10],
    [1.58, .27, .25, .17], [2.30, .15, .15, .23], [2.61, .065, .085, .25],
  ]
  function shell(sections, chooseMat, segments = 18, x = 0, y = 0) {
    for (let j = 0; j < sections.length - 1; j++) {
      const route = new Map()
      for (let i = 0; i < segments; i++) {
        const a = i / segments * TAU
        const b = (i + 1) / segments * TAU
        const point = ([z, width, height, offset], angle) => [x + Math.cos(angle) * width, y + Math.sin(angle) * height + offset, z]
        const p = point(sections[j], a), q = point(sections[j], b)
        const r = point(sections[j + 1], b), s = point(sections[j + 1], a)
        const mat = chooseMat(j, Math.sin((a + b) / 2))
        if (!route.has(mat)) route.set(mat, [])
        route.get(mat).push(...p, ...q, ...r, ...p, ...r, ...s)
      }
      for (const [mat, vertices] of route) {
        const geo = new T.BufferGeometry()
        geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
        geo.computeVertexNormals()
        piece(geo, mat)
      }
    }
  }
  shell(stations, (j, h) => j <= 1 ? red : h < -.4 ? teal : h < -.03 ? brass : h < .4 ? red : cream)

  // A cambered airfoil with rounded tips, not a flat slab.
  function foil(x0, x1, chord0, chord1, z0, z1, y0, y1, mat) {
    const profile = [[0, 0], [.08, .081], [.28, .12], [.58, .085], [1, .008], [.72, -.018], [.22, -.024]]
    const v = []
    const point = (i, x, chord, z, y) => [x, y + profile[i][1] * chord, z + (profile[i][0] - .45) * chord]
    for (let i = 0; i < profile.length; i++) {
      const j = (i + 1) % profile.length
      const a = point(i, x0, chord0, z0, y0), b = point(j, x0, chord0, z0, y0)
      const c = point(j, x1, chord1, z1, y1), d = point(i, x1, chord1, z1, y1)
      v.push(...a, ...b, ...c, ...a, ...c, ...d)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(x1 < x0 ? flipTriangles(v) : v, 3))
    geo.computeVertexNormals()
    piece(geo, mat)
  }
  function flipTriangles(vertices) {
    const flipped = []
    for (let i = 0; i < vertices.length; i += 9) flipped.push(...vertices.slice(i, i + 3), ...vertices.slice(i + 6, i + 9), ...vertices.slice(i + 3, i + 6))
    return flipped
  }
  for (const side of [-1, 1]) {
    const sections = [
      [0, 1.46, -.43, .72], [.72, 1.48, -.41, .74], [2.03, 1.40, -.28, .80],
      [2.19, 1.39, -.26, .81], [2.98, 1.24, -.18, .86], [3.13, 1.18, -.15, .87],
      [3.54, 1.04, -.13, .88], [3.78, .75, -.10, .89], [3.91, .12, -.07, .90],
    ]
    const paint = [cream, linen, orange, linen, red, cream, red, red]
    for (let i = 0; i < sections.length - 1; i++) {
      const [x,c,z,y] = sections[i], [nx,nc,nz,ny] = sections[i + 1]
      foil(x*side, nx*side, c, nc, z, nz, y, ny, paint[i])
    }
    // Rib tapes and aileron hinges in the fabric.
    for (const x of [.95, 1.25, 1.55, 1.85, 2.39, 2.70]) {
      const y = .74 + x * .039
      const z = -.40 + x * .050
      rod([x*side,y+.149,z-.29], [x*side,y+.118,z+.33], .011, cream, .008, 5)
    }
    rod([side*.36,-.20,-.85], [side*2.52,.84,-.60], .047, ink)
    rod([side*.36,-.20,-.85], [side*2.52,.84,.27], .040, ink)
    rod([side*.38,.33,-1.1], [side*.62,.77,-.88], .047, brass)
    rod([side*.40,.35,-.13], [side*.62,.77,-.05], .042, brass)
    foil(0, side*.98, .82, .62, 2.07, 2.18, .33, .37, cream)
    foil(side*.98, side*1.24, .62, .05, 2.18, 2.24, .37, .38, red)
    // Twin floats let the aircraft land in water or mist.
    const floats = [[-1.65,.035,.03,.02],[-1.40,.13,.13,.02],[-.86,.19,.19,0],[.20,.20,.20,0],[.95,.13,.15,.055],[1.33,.025,.035,.11]]
    shell(floats, (j,h) => h < -.1 ? teal : j === 0 ? red : cream, 10, side*.84,-.73)
    rod([side*.35,-.18,-.92], [side*.84,-.58,-.87], .052, brass)
    rod([side*.33,-.14,.42], [side*.84,-.57,.48], .052, brass)
    rod([side*.84,-.57,.46], [side*.34,-.18,-.76], .022, ink)
  }

  // Tail fin with a hand-painted flash.
  function fin(points, depth, mat) {
    const s = new T.Shape()
    points.forEach(([z,y],i) => i === 0 ? s.moveTo(-z,y) : s.lineTo(-z,y))
    s.closePath()
    const geo = new T.ExtrudeGeometry(s,{depth,bevelEnabled:false}).rotateY(Math.PI/2)
    piece(geo, mat, -depth/2)
  }
  fin([[1.46,.29],[1.82,.75],[2.07,1.24],[2.38,1.33],[2.54,1.19],[2.56,.32]], .12, red)
  fin([[1.85,.78],[2.05,1.18],[2.53,.91],[2.54,.62]], .13, cream)
  // Open cockpit and its navigator. Astra has a dark glass face and a pair of small warm eyes.
  ellipsoid(0,.44,.43,.39,.14,.52,hide)
  ellipsoid(0,.52,.42,.31,.12,.39,ink)
  batches = pilotBatches
  ellipsoid(0,.72,.51,.215,.32,.18,teal)
  ellipsoid(0,1.06,.49,.266,.253,.246,cream)
  ellipsoid(0,1.06,.305,.215,.145,.093,ink)
  for (const s of [-1,1]) {
    ellipsoid(s*.088,1.067,.224,.021,.042,.015,eye)
    ellipsoid(s*.246,1.035,.50,.068,.109,.096,brass)
    rod([s*.16,.77,.46],[s*.23,.64,.17],.062,teal,.047)
    ellipsoid(s*.22,.64,.15,.067,.058,.060,brass)
  }
  rod([-.12,1.25,.52],[-.18,1.48,.57],.013,ink)
  ellipsoid(-.18,1.49,.57,.04,.04,.04,orange)
  ellipsoid(0,.868,.49,.22,.081,.19,red)
  batches = hullBatches
  ellipsoid(0,-.04,-2.04,.35,.35,.08,ink)
  for (let i = 0; i < 9; i++) {
    const a = i/9*TAU
    rod([Math.cos(a)*.19,Math.sin(a)*.19,-2.07],[Math.cos(a)*.35,Math.sin(a)*.35,-2.07],.077,brass,.067)
  }
  ellipsoid(0,.003,-2.20,.125,.125,.18,brass)
  for (const [parts,parent] of [[hullBatches,body],[pilotBatches,pilot]]) for (const [material, shapes] of parts) {
    const merged = mergeGeometries(shapes)
    const mesh = new T.Mesh(merged,material)
    mesh.castShadow = true
    mesh.receiveShadow = true
    parent.add(mesh)
    for (const geo of shapes) geo.dispose()
  }
  const panel=createCockpit();body.add(panel.group)
  const propWood=hide.clone(),propTip=cream.clone()
  propWood.transparent=propTip.transparent=true
  const propeller = new T.Group()
  propeller.position.z = -2.16
  for (const s of [-1,1]) {
    const blade = new T.Mesh(new T.SphereGeometry(1,9,6).scale(.115,.49,.035),propWood)
    blade.position.set(s*.045,s*.48,0)
    blade.rotation.z = -.09
    propeller.add(blade)
    const tip = new T.Mesh(new T.SphereGeometry(1,8,5).scale(.072,.105,.036),propTip)
    tip.position.set(s*.08,s*.855,0)
    propeller.add(tip)
  }
  body.add(propeller)
  const scarf = new T.Mesh(new T.PlaneGeometry(.15, .70, 1, 6).rotateX(Math.PI/2).translate(.11,.86,.95), red.clone())
  scarf.material.side = T.DoubleSide
  pilot.add(scarf)
  const cloth = scarf.geometry.attributes.position
  const rest = cloth.array.slice()
  let lastTime=0,phase=0
  function update(t, speed) {
    phase+=Math.min(.12,Math.max(0,t-lastTime))*(11+speed*2.6);lastTime=t
    propeller.rotation.z=phase
    propWood.opacity=propTip.opacity=cockpit?.18:.86
    for (let i = 0; i < cloth.count; i++) {
      const d = (rest[i*3+2]-.60)/.70
      cloth.setY(i, rest[i*3+1]+d*(.09 + .09*Math.sin(t*8-d*6)))
      cloth.setX(i, rest[i*3]+d*.065*Math.cos(t*6-d*5))
    }
    cloth.needsUpdate = true
  }
  let parked=false,cockpit=false
  function setLivery(id) {
    const paint=getLivery(id)
    red.color.setHex(paint.body);orange.color.setHex(paint.trim);linen.color.setHex(paint.wing)
    teal.color.setHex(paint.keel);cream.color.setHex(paint.cream);scarf.material.color.setHex(paint.body)
  }
  return { group:craft,body,pilot,update,setLivery,instruments:panel.update,
    setParked(value){parked=value;pilot.visible=!parked&&!cockpit;panel.group.visible=cockpit&&!parked},
    setCockpit(value){cockpit=value;pilot.visible=!parked&&!cockpit;panel.group.visible=cockpit&&!parked},
  }
}
