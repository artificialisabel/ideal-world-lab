import * as T from 'three/webgpu'

// Look squarely at the real instrument. Project each tube onto its own
// keyboard-accessible key while leaving the walking and flight cameras alone.
export function createChimeStage(world, scene, sky, avatar) {
  const tea = world.secretIsles.find(isle => isle.id === 'teahouse')
  const tubes = tea.chimes
  const camera = new T.PerspectiveCamera(45,1,.08,850)
  const aim = tubes[0].position.clone().lerp(tubes[7].position,.5)
  const right = tubes[7].position.clone().sub(tubes[0].position).setY(0).normalize()
  const front = new T.Vector3(-right.z,0,right.x)
  aim.y -= .16
  const distance = 3.8
  camera.position.copy(aim).addScaledVector(front,distance)
  camera.lookAt(aim)
  camera.updateMatrixWorld()

  let stage, keys, observer, previousLight, previousAvatar, t = 0
  function resize() {
    const r = stage.getBoundingClientRect()
    const screen = document.getElementById('world').getBoundingClientRect()
    if (!r.width || !r.height || !screen.width || !screen.height) return
    const height = Math.max(2.82,2.96*r.height/r.width)
    camera.fov = 2*Math.atan(height/(2*distance))*180/Math.PI
    camera.setViewOffset(r.width,r.height,screen.left-r.left,screen.top-r.top,screen.width,screen.height)
    const project = point => {
      const p = point.clone().project(camera)
      return (1+p.x)*screen.width*.5 + screen.left-r.left
    }
    const width = project(tubes[1].position) - project(tubes[0].position)
    for (const [i,key] of keys.entries()) {
      key.style.left = project(tubes[i].position) + 'px'
      key.style.width = width + 'px'
    }
  }

  function open(node, buttons) {
    stage=node
    keys=buttons
    previousLight=sky.preset
    previousAvatar=avatar.visible
    avatar.visible=false
    if (previousLight===2) sky.applySky(1)
    observer=new ResizeObserver(resize)
    observer.observe(stage)
    observer.observe(document.getElementById('world'))
    resize()
  }
  function close() {
    observer?.disconnect()
    stage=null
    avatar.visible=previousAvatar
    sky.applySky(previousLight)
  }
  function draw(renderer,dt) {
    t += dt
    tea.update?.(dt,t)
    sky.lightAt(aim)
    sky.update(t,camera)
    renderer.render(scene,camera)
  }
  return {open,close,draw,strike:index=>tubes[index].strike(),get active(){return !!stage}}
}
