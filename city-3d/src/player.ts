import * as THREE from 'three'
import { resolveCircleAABB, type AABB } from './math'

export class Player {
  readonly camera: THREE.PerspectiveCamera
  readonly position = new THREE.Vector3(0, 1.7, 22)
  readonly velocity = new THREE.Vector3()

  yaw = 0
  pitch = 0

  readonly radius = 0.4
  readonly height = 1.7
  readonly eyeHeight = 1.62
  readonly walkSpeed = 8
  readonly runSpeed = 14
  readonly jumpSpeed = 7.5
  readonly gravity = 22

  private onGround = false
  private keys = new Set<string>()
  private locked = false

  constructor(aspect: number) {
    this.camera = new THREE.PerspectiveCamera(75, aspect, 0.08, 400)
    this.syncCamera()
  }

  setLocked(v: boolean) {
    this.locked = v
  }

  get isLocked() {
    return this.locked
  }

  bindInput(target: HTMLElement) {
    const down = (e: KeyboardEvent) => {
      this.keys.add(e.code)
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault()
      }
    }
    const up = (e: KeyboardEvent) => this.keys.delete(e.code)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)

    target.addEventListener('mousemove', (e) => {
      if (!this.locked) return
      const sens = 0.0022
      this.yaw -= e.movementX * sens
      this.pitch -= e.movementY * sens
      this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch))
    })

    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }

  update(dt: number, colliders: AABB[]) {
    // Look direction
    const forward = new THREE.Vector3(
      -Math.sin(this.yaw),
      0,
      -Math.cos(this.yaw),
    )
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw))

    let mx = 0
    let mz = 0
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) mz += 1
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) mz -= 1
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) mx -= 1
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) mx += 1

    const wish = new THREE.Vector3()
    wish.addScaledVector(forward, mz)
    wish.addScaledVector(right, mx)
    if (wish.lengthSq() > 0) wish.normalize()

    const speed =
      this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')
        ? this.runSpeed
        : this.walkSpeed

    this.velocity.x = wish.x * speed
    this.velocity.z = wish.z * speed

    // Jump
    if ((this.keys.has('Space') || this.keys.has('KeyJ')) && this.onGround) {
      this.velocity.y = this.jumpSpeed
      this.onGround = false
    }

    // Gravity
    this.velocity.y -= this.gravity * dt

    // Move X then Z with collision (simple sequential)
    let nx = this.position.x + this.velocity.x * dt
    let nz = this.position.z
    ;({ x: nx, z: nz } = this.collide(nx, nz, colliders))
    this.position.x = nx

    nz = this.position.z + this.velocity.z * dt
    ;({ x: nx, z: nz } = this.collide(this.position.x, nz, colliders))
    this.position.x = nx
    this.position.z = nz

    // Vertical
    this.position.y += this.velocity.y * dt
    if (this.position.y <= this.eyeHeight) {
      this.position.y = this.eyeHeight
      this.velocity.y = 0
      this.onGround = true
    } else {
      this.onGround = false
    }

    this.syncCamera()
  }

  private collide(x: number, z: number, colliders: AABB[]) {
    let px = x
    let pz = z
    for (const box of colliders) {
      ;({ x: px, z: pz } = resolveCircleAABB(px, pz, this.radius, box))
    }
    return { x: px, z: pz }
  }

  private syncCamera() {
    this.camera.position.copy(this.position)
    this.camera.rotation.order = 'YXZ'
    this.camera.rotation.y = this.yaw
    this.camera.rotation.x = this.pitch
  }
}
