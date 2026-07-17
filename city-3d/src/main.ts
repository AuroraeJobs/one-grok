import * as THREE from 'three'
import { generateCity } from './city'
import { drawMinimap } from './minimap'
import { Player } from './player'
import './style.css'

const canvas = document.querySelector<HTMLCanvasElement>('#c')!
const overlay = document.querySelector<HTMLDivElement>('#overlay')!
const startBtn = document.querySelector<HTMLButtonElement>('#start-btn')!
const crosshair = document.querySelector<HTMLDivElement>('#crosshair')!
const statsEl = document.querySelector<HTMLDivElement>('#stats')!
const posEl = document.querySelector<HTMLSpanElement>('#pos')!
const fpsEl = document.querySelector<HTMLSpanElement>('#fps')!
const minimapWrap = document.querySelector<HTMLDivElement>('#minimap-wrap')!
const minimap = document.querySelector<HTMLCanvasElement>('#minimap')!

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
})
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.05

// Scene
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x0b1020)
scene.fog = new THREE.FogExp2(0x0b1020, 0.012)

// Sky dome gradient via large sphere
{
  const skyGeo = new THREE.SphereGeometry(280, 32, 16)
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {},
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vPos;
      void main() {
        float h = normalize(vPos).y * 0.5 + 0.5;
        vec3 top = vec3(0.05, 0.08, 0.18);
        vec3 mid = vec3(0.08, 0.06, 0.14);
        vec3 bot = vec3(0.02, 0.03, 0.06);
        vec3 col = mix(bot, mid, smoothstep(0.0, 0.45, h));
        col = mix(col, top, smoothstep(0.45, 1.0, h));
        // stars
        float star = step(0.997, fract(sin(dot(vPos.xyz, vec3(12.9898,78.233,45.164))) * 43758.5453));
        col += star * 0.6 * smoothstep(0.3, 1.0, h);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
  scene.add(new THREE.Mesh(skyGeo, skyMat))
}

// Lights
const hemi = new THREE.HemisphereLight(0x6b7cff, 0x1a1020, 0.55)
scene.add(hemi)

const moon = new THREE.DirectionalLight(0xb8c4ff, 0.65)
moon.position.set(-40, 80, 20)
moon.castShadow = true
moon.shadow.mapSize.set(2048, 2048)
moon.shadow.camera.near = 1
moon.shadow.camera.far = 200
moon.shadow.camera.left = -80
moon.shadow.camera.right = 80
moon.shadow.camera.top = 80
moon.shadow.camera.bottom = -80
scene.add(moon)

const ambient = new THREE.AmbientLight(0x404868, 0.35)
scene.add(ambient)

// City
const city = generateCity(2026)
scene.add(city.group)

// Player
const player = new Player(window.innerWidth / window.innerHeight)
player.position.set(0, player.eyeHeight, city.size * 0.35)
player.bindInput(canvas)

// Pointer lock
function enterCity() {
  canvas.requestPointerLock()
}

startBtn.addEventListener('click', enterCity)
canvas.addEventListener('click', () => {
  if (document.pointerLockElement !== canvas) enterCity()
})

document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === canvas
  player.setLocked(locked)
  overlay.classList.toggle('hidden', locked)
  crosshair.classList.toggle('on', locked)
  statsEl.classList.toggle('hidden', !locked)
  minimapWrap.classList.toggle('hidden', !locked)
})

// Resize
window.addEventListener('resize', () => {
  const w = window.innerWidth
  const h = window.innerHeight
  player.camera.aspect = w / h
  player.camera.updateProjectionMatrix()
  renderer.setSize(w, h)
})

// Loop
let last = performance.now()
let frames = 0
let fpsTimer = 0
let fps = 0

function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now

  player.update(dt, city.colliders)
  renderer.render(scene, player.camera)

  frames++
  fpsTimer += dt
  if (fpsTimer >= 0.5) {
    fps = Math.round(frames / fpsTimer)
    frames = 0
    fpsTimer = 0
  }

  if (player.isLocked) {
    posEl.textContent = `x ${player.position.x.toFixed(1)}  z ${player.position.z.toFixed(1)}`
    fpsEl.textContent = `${fps} fps`
    drawMinimap(minimap, city, player)
  }

  requestAnimationFrame(frame)
}

requestAnimationFrame(frame)
