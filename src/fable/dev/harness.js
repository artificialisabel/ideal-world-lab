// Private test harness for Fable's islands (not part of the shipped app).
// /src/fable/dev/index.html?focus=haven&az=45&el=22&dist=85&lit=1
import * as THREE from 'three/webgpu';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createWorld } from '../world.js';

const q = new URLSearchParams(location.search);
const renderer = new THREE.WebGPURenderer({ antialias: true, forceWebGL: q.get('webgl') === '1' });
renderer.setPixelRatio(1);
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);
await renderer.init();

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fd8ea);
scene.fog = new THREE.Fog(0xbfe6ee, 120, 520);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.5, 2000);
scene.add(new THREE.HemisphereLight(0xdff4ff, 0xe7b58c, 1.25));
const sun = new THREE.DirectionalLight(0xfff0d6, 2.6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
scene.add(sun, sun.target);

const world = createWorld({ THREE, scene, renderer, devClouds: q.get('clouds') === '1' });
scene.add(world.group);
window.world = world; window.camera = camera;
if (q.get('night')) { // roughly Astra's Blue hour
  world.setNight(Number(q.get('night'))); scene.background.set(0x5e7689); scene.fog.color.set(0x788e9e); sun.color.set(0xdceafa); sun.intensity = 0.98; scene.children.find((c) => c.isHemisphereLight).color.set(0xc1d6ee);
}

if (q.get('snow')) { const t0 = performance.now(); world.setSnow(Number(q.get('snow'))); window.__survey = performance.now() - t0; console.log('survey ms', window.__survey); }
if (q.get('autumn')) world.setAutumn(Number(q.get('autumn')));
if (q.get('blossom')) world.setBlossom(Number(q.get('blossom')));

const focus = q.get('focus') || 'haven';
const isl = world.islands.find((i) => i.id === focus);
const c = isl ? isl.center.clone() : new THREE.Vector3(40, 8, -50);
c.y += Number(q.get('up') || 6);
const az = THREE.MathUtils.degToRad(Number(q.get('az') || 45));
const el = THREE.MathUtils.degToRad(Number(q.get('el') || 22));
const dist = Number(q.get('dist') || (isl ? 85 : 330));
if (q.get('at')) { const [ax, ay, az_] = q.get('at').split(',').map(Number); c.set(ax, ay, az_); }
camera.position.set(c.x + Math.sin(az) * Math.cos(el) * dist, c.y + Math.sin(el) * dist, c.z + Math.cos(az) * Math.cos(el) * dist);
const controls = window.controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(c); controls.update();
if (q.get('look') === '1') world.avatar.lookAt(camera.position);
if (q.get('visit')) { const [vx, vy, vz] = q.get('visit').split(',').map(Number); world.avatar.lookAt(new THREE.Vector3(vx, vy, vz)); }
sun.position.set(c.x + 60, c.y + 110, c.z + 45); sun.target.position.copy(c);
const sc = sun.shadow.camera; const S = isl ? 48 : 200;
sc.left = -S; sc.right = S; sc.top = S; sc.bottom = -S; sc.near = 1; sc.far = 400; sc.updateProjectionMatrix();

if (q.get('lit') === '1') world.beacons.forEach((b) => b.setLit(true));
const fixedT = q.get('t');
const clock = new THREE.Clock();
let frames = 0, t = 0;
renderer.setAnimationLoop(() => {
  const dt = Math.min(0.05, clock.getDelta());
  t += dt;
  if (fixedT !== null) { world.update(frames < 60 ? 0.2 : 0, Number(fixedT)); }
  else world.update(dt, t);
  renderer.render(scene, camera);
  if (++frames === 8) { window.__ready = true; const r = renderer.info.render; window.__info = { tris: r.triangles, calls: r.drawCalls, frameCalls: r.frameCalls }; }
});
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
window.__backend = renderer.backend && renderer.backend.constructor.name;
