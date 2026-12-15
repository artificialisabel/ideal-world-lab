import * as T from 'three/webgpu'
import { buildPlant, buildBee, buildWateringCan } from './flowers.js'
import { varieties } from '../app/seeds.js'

const smooth = T.MathUtils.smoothstep
const up = new T.Vector3(0, 1, 0)

export function createGarden(world, scene, sky, homeBeds, reduced) {
  const { garden, kit } = world
  const beds = garden.beds
  const plants = beds.map(() => null)
  const group = new T.Group()
  group.name = 'Seed library plantings'
  scene.add(group)
  const bee = buildBee(kit), can = buildWateringCan(kit)
  const drops = new T.InstancedMesh(new T.IcosahedronGeometry(.027, 0),
    new T.MeshBasicMaterial({ color: 0xb3f5ff }), 21)
  drops.frustumCulled = false
  can.visible = bee.visible = drops.visible = false
  group.add(bee, can, drops)
  let board, buttons, observer, motion, savedLight, time = 0
  const camera = new T.PerspectiveCamera(42, 1, .12, 850)
  const center = beds.reduce((sum, bed) => sum.add(bed), new T.Vector3()).multiplyScalar(1 / beds.length)
  const aim = center.clone().addScaledVector(up, .37)
  const distance = 8.6
  const eye = garden.front.clone().multiplyScalar(.64).addScaledVector(up, .77).normalize()
  camera.position.copy(aim).addScaledVector(eye, distance)
  camera.lookAt(aim)
  camera.updateMatrixWorld()

  function sync(values) {
    for (const [index, bed] of values.entries()) {
      const previous = plants[index]
      if (previous?.seed === bed?.seed && previous?.bloom === bed?.bloom) continue
      if (previous) {
        group.remove(previous.mesh)
        previous.mesh.geometry.dispose()
      }
      if (!bed) {
        plants[index] = null
        continue
      }
      const mesh = buildPlant(kit, bed)
      mesh.position.copy(beds[index])
      mesh.rotation.y = garden.yaw
      group.add(mesh)
      plants[index] = { ...bed, mesh }
    }
  }
  sync(homeBeds)

  // Frame the actual timber beds in the open portion of the flight canvas.
  // A second camera leaves the view the visitor came from intact.
  function resize() {
    const r = board.getBoundingClientRect()
    if (!r.width || !r.height) return
    const frameHeight = Math.max(5.8, 8.9 * r.height / r.width)
    camera.fov = 2 * Math.atan(frameHeight / (2 * distance)) * 180 / Math.PI
    const screen = document.getElementById('world').getBoundingClientRect()
    camera.setViewOffset(r.width, r.height, screen.left - r.left, screen.top - r.top, screen.width, screen.height)
    const unit = r.height / frameHeight
    buttons.forEach((button, i) => {
      const pin = beds[i].clone().addScaledVector(garden.front, .76).project(camera)
      button.style.left = (pin.x + 1) / 2 * screen.width - r.left + screen.left + 'px'
      button.style.top = (1 - pin.y) / 2 * screen.height - r.top + screen.top + 'px'
      button.style.width = Math.max(48, unit * 1.94) + 'px'
      button.style.height = Math.max(44, unit * 1.51) + 'px'
    })
  }

  function open(container, controls) {
    board = container
    buttons = controls
    savedLight = sky.preset
    if (savedLight === 2) sky.applySky(0)
    sky.lightAt(center)
    resize()
    observer = new ResizeObserver(resize)
    observer.observe(board)
    observer.observe(document.getElementById('world'))
  }

  function finishMotion() {
    motion = null
    can.visible = drops.visible = bee.visible = false
    plants.forEach(plant => {
      if (!plant) return
      plant.mesh.scale.setScalar(1)
      plant.mesh.rotation.z = 0
    })
  }

  function close(values) {
    observer.disconnect()
    board = buttons = null
    finishMotion()
    sky.applySky(savedLight)
    sync(values)
  }

  function flowerTop(i) {
    const height = varieties[plants[i].seed].shape.height
    return beds[i].clone().addScaledVector(up, height + .25)
  }

  function change(values, event) {
    finishMotion()
    sync(values)
    if (!event || reduced) return
    motion = { ...event, start: time }
    if (event.type === 'bee') {
      motion.from = flowerTop(event.donor)
      motion.to = flowerTop(event.index)
    }
  }

  const matrix = new T.Matrix4(), drop = new T.Vector3()
  function water(i, t) {
    const angle = -.99 * (1 - smooth(t, .42, .65))
    can.visible = t < .68
    can.position.copy(beds[i]).addScaledVector(garden.right, -.62).addScaledVector(up, 1.26)
    can.rotation.set(0, garden.yaw, angle, 'YXZ')
    can.scale.setScalar(1 - smooth(t, .48, .68))
    const spout = can.localToWorld(drop.set(.635, .19, 0))
    drops.visible = t < .65
    for (let j = 0; j < drops.count; j++) {
      const phase = (j / drops.count + t * 3.5) % 1
      const spread = Math.sin(j * 7.5) * phase
      const fall = phase * phase * (spout.y - beds[i].y)
      matrix.makeScale(1, 1.85, 1)
      matrix.setPosition(spout.x + .15 * spread, spout.y - fall, spout.z + .18 * spread)
      drops.setMatrixAt(j, matrix)
    }
    drops.instanceMatrix.needsUpdate = true
  }

  function animate(dt) {
    time += dt
    if (!reduced) {
      plants.forEach((plant, i) => {
        if (plant) plant.mesh.rotation.z = Math.sin(1.9 * time + i) * .022
      })
    }
    if (!motion) return
    const { index, type } = motion
    const t = (time - motion.start) / (type === 'bee' ? 1.65 : type === 'water' ? 1.3 : .42)
    if (t >= 1) { finishMotion(); return }
    if (type === 'bee') {
      bee.visible = true
      const progress = smooth(t, .1, .85)
      bee.position.lerpVectors(motion.from, motion.to, progress)
      bee.position.y += .71 * Math.sin(progress * Math.PI) + .065 * Math.sin(t * 34)
      const heading = garden.right.dot(drop.subVectors(motion.to, motion.from))
      bee.rotation.set(0, garden.yaw + (heading < 0 ? Math.PI : 0), .17 * Math.sin(t * 43), 'YXZ')
      bee.scale.setScalar(1.7 * Math.min(smooth(t, 0, .12), 1 - smooth(t, .9, 1)))
    } else {
      if (type === 'water') water(index, t)
      const progress = type === 'water' ? .22 + .78 * smooth(t, .35, .96) : smooth(t, 0, .89)
      plants[index].mesh.scale.setScalar(Math.max(.01, progress))
    }
  }
  function draw(renderer, dt) {
    animate(dt)
    sky.update(time, camera)
    renderer.render(scene, camera)
  }
  return { sync, open, close, change, draw, get active() { return !!board } }
}
