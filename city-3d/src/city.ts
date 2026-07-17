import * as THREE from 'three'
import type { AABB } from './math'

export interface CityData {
  group: THREE.Group
  colliders: AABB[]
  buildings: { x: number; z: number; w: number; d: number; h: number }[]
  size: number
  blockSize: number
  roadWidth: number
}

const PALETTE = [
  0x1a1f2e, 0x222838, 0x2a2035, 0x1c2430, 0x252d3a, 0x1e2230, 0x2c2438,
]

const ACCENT = [0x38bdf8, 0xa78bfa, 0xf472b6, 0x34d399, 0xfbbf24, 0x60a5fa]

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function generateCity(seed = 42): CityData {
  const rng = mulberry32(seed)
  const group = new THREE.Group()
  const colliders: AABB[] = []
  const buildings: CityData['buildings'] = []

  const blocks = 8
  const blockSize = 28
  const roadWidth = 10
  const cell = blockSize + roadWidth
  const size = blocks * cell + roadWidth
  const origin = -size / 2

  // Ground
  const groundGeo = new THREE.PlaneGeometry(size + 40, size + 40)
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x0c1018,
    roughness: 0.95,
    metalness: 0.05,
  })
  const ground = new THREE.Mesh(groundGeo, groundMat)
  ground.rotation.x = -Math.PI / 2
  ground.position.y = 0
  ground.receiveShadow = true
  group.add(ground)

  // Outer plaza ring
  const plaza = new THREE.Mesh(
    new THREE.PlaneGeometry(size + 8, size + 8),
    new THREE.MeshStandardMaterial({ color: 0x12161f, roughness: 0.9 }),
  )
  plaza.rotation.x = -Math.PI / 2
  plaza.position.y = 0.02
  plaza.receiveShadow = true
  group.add(plaza)

  // Roads
  const roadMat = new THREE.MeshStandardMaterial({
    color: 0x1a1d24,
    roughness: 0.85,
    metalness: 0.1,
  })
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
  const sidewalkMat = new THREE.MeshStandardMaterial({
    color: 0x2a2f3a,
    roughness: 0.9,
  })

  // Horizontal & vertical roads
  for (let i = 0; i <= blocks; i++) {
    const along = origin + i * cell + roadWidth / 2
    // H road
    const hRoad = new THREE.Mesh(
      new THREE.PlaneGeometry(size, roadWidth),
      roadMat,
    )
    hRoad.rotation.x = -Math.PI / 2
    hRoad.position.set(0, 0.03, along)
    hRoad.receiveShadow = true
    group.add(hRoad)

    // V road
    const vRoad = new THREE.Mesh(
      new THREE.PlaneGeometry(roadWidth, size),
      roadMat,
    )
    vRoad.rotation.x = -Math.PI / 2
    vRoad.position.set(along, 0.03, 0)
    vRoad.receiveShadow = true
    group.add(vRoad)

    // Center lines
    for (let s = -1; s <= 1; s += 2) {
      const hLine = new THREE.Mesh(
        new THREE.PlaneGeometry(size * 0.92, 0.18),
        lineMat,
      )
      hLine.rotation.x = -Math.PI / 2
      hLine.position.set(0, 0.04, along + s * 0.35)
      group.add(hLine)
    }
  }

  // Building materials (shared)
  const wallMats = PALETTE.map(
    (c) =>
      new THREE.MeshStandardMaterial({
        color: c,
        roughness: 0.75,
        metalness: 0.25,
      }),
  )
  const windowMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.55,
    roughness: 0.4,
    metalness: 0.1,
  })
  const darkWindow = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.6,
    metalness: 0.3,
  })
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x0f1218,
    roughness: 0.85,
  })

  const buildingMeshes: THREE.Mesh[] = []

  for (let bx = 0; bx < blocks; bx++) {
    for (let bz = 0; bz < blocks; bz++) {
      const blockX = origin + roadWidth + bx * cell + blockSize / 2
      const blockZ = origin + roadWidth + bz * cell + blockSize / 2

      // Sidewalk pad
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(blockSize - 0.4, 0.25, blockSize - 0.4),
        sidewalkMat,
      )
      pad.position.set(blockX, 0.12, blockZ)
      pad.receiveShadow = true
      group.add(pad)

      // Subdivide block into parcels
      const parcels = 2 + Math.floor(rng() * 2) // 2–3
      const gap = 1.2
      const usable = blockSize - 4
      const parcelW = (usable - gap * (parcels - 1)) / parcels

      for (let px = 0; px < parcels; px++) {
        for (let pz = 0; pz < parcels; pz++) {
          if (rng() < 0.08) continue // empty lot / plaza feel

          const w = parcelW * (0.75 + rng() * 0.25)
          const d = parcelW * (0.75 + rng() * 0.25)
          const floors = 3 + Math.floor(rng() * 18)
          const h = floors * (2.8 + rng() * 0.4)

          const ox =
            blockX -
            usable / 2 +
            px * (parcelW + gap) +
            parcelW / 2 +
            (rng() - 0.5) * 0.8
          const oz =
            blockZ -
            usable / 2 +
            pz * (parcelW + gap) +
            parcelW / 2 +
            (rng() - 0.5) * 0.8

          const mat = wallMats[Math.floor(rng() * wallMats.length)]
          const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
          mesh.position.set(ox, h / 2 + 0.25, oz)
          mesh.castShadow = true
          mesh.receiveShadow = true
          group.add(mesh)
          buildingMeshes.push(mesh)

          // Roof cap
          const roof = new THREE.Mesh(
            new THREE.BoxGeometry(w * 0.95, 0.4, d * 0.95),
            roofMat,
          )
          roof.position.set(ox, h + 0.45, oz)
          roof.castShadow = true
          group.add(roof)

          // Antenna / AC on taller buildings
          if (h > 30 && rng() > 0.4) {
            const ant = new THREE.Mesh(
              new THREE.CylinderGeometry(0.08, 0.12, 3 + rng() * 4, 6),
              new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7 }),
            )
            ant.position.set(ox + (rng() - 0.5) * w * 0.3, h + 2.2, oz)
            group.add(ant)
          }

          // Windows as instanced emissive panels
          addWindows(group, ox, oz, w, d, h, rng, windowMat, darkWindow)

          // Neon edge accent occasionally
          if (rng() > 0.72) {
            const accent = ACCENT[Math.floor(rng() * ACCENT.length)]
            const neon = new THREE.Mesh(
              new THREE.BoxGeometry(w + 0.15, 0.35, 0.12),
              new THREE.MeshStandardMaterial({
                color: accent,
                emissive: accent,
                emissiveIntensity: 1.2,
              }),
            )
            neon.position.set(ox, 4 + rng() * 8, oz + d / 2 + 0.08)
            group.add(neon)
          }

          colliders.push({
            minX: ox - w / 2,
            maxX: ox + w / 2,
            minZ: oz - d / 2,
            maxZ: oz + d / 2,
            minY: 0,
            maxY: h + 1,
          })
          buildings.push({ x: ox, z: oz, w, d, h })
        }
      }

      // Street lamps at block corners near roads
      for (const [sx, sz] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ] as const) {
        if (rng() < 0.35) continue
        const lx = blockX + sx * (blockSize / 2 - 1.2)
        const lz = blockZ + sz * (blockSize / 2 - 1.2)
        addStreetLamp(group, lx, lz)
      }
    }
  }

  // Central plaza landmark
  const towerH = 55
  const tower = new THREE.Mesh(
    new THREE.BoxGeometry(6, towerH, 6),
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.45,
      roughness: 0.4,
    }),
  )
  tower.position.set(0, towerH / 2 + 0.25, 0)
  tower.castShadow = true
  group.add(tower)
  const beacon = new THREE.Mesh(
    new THREE.BoxGeometry(6.5, 1.2, 6.5),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.5,
    }),
  )
  beacon.position.set(0, towerH + 0.8, 0)
  group.add(beacon)
  colliders.push({
    minX: -3,
    maxX: 3,
    minZ: -3,
    maxZ: 3,
    minY: 0,
    maxY: towerH,
  })

  // Boundary walls (invisible colliders only + low curb)
  const half = size / 2 + 2
  const wallT = 2
  for (const [cx, cz, ww, dd] of [
    [0, -half - wallT / 2, size + 20, wallT],
    [0, half + wallT / 2, size + 20, wallT],
    [-half - wallT / 2, 0, wallT, size + 20],
    [half + wallT / 2, 0, wallT, size + 20],
  ] as const) {
    colliders.push({
      minX: cx - ww / 2,
      maxX: cx + ww / 2,
      minZ: cz - dd / 2,
      maxZ: cz + dd / 2,
    })
  }

  return { group, colliders, buildings, size, blockSize, roadWidth }
}

function addWindows(
  group: THREE.Group,
  ox: number,
  oz: number,
  w: number,
  d: number,
  h: number,
  rng: () => number,
  onMat: THREE.Material,
  offMat: THREE.Material,
) {
  const floorH = 3
  const floors = Math.floor(h / floorH)
  const winW = 0.9
  const winH = 1.4

  const faces: { nx: number; nz: number; ax: number; az: number; span: number }[] =
    [
      { nx: 0, nz: 1, ax: 1, az: 0, span: w },
      { nx: 0, nz: -1, ax: 1, az: 0, span: w },
      { nx: 1, nz: 0, ax: 0, az: 1, span: d },
      { nx: -1, nz: 0, ax: 0, az: 1, span: d },
    ]

  for (const face of faces) {
    const count = Math.max(1, Math.floor(face.span / 2.2))
    for (let f = 1; f < floors; f++) {
      for (let i = 0; i < count; i++) {
        if (rng() < 0.15) continue
        const t = (i + 0.5) / count - 0.5
        const lit = rng() > 0.45
        const win = new THREE.Mesh(
          new THREE.PlaneGeometry(winW, winH),
          lit ? onMat : offMat,
        )
        const px = ox + face.nx * (w / 2 + 0.02) + face.ax * t * face.span * 0.85
        const pz = oz + face.nz * (d / 2 + 0.02) + face.az * t * face.span * 0.85
        const py = 0.25 + f * floorH + 1.2
        win.position.set(px, py, pz)
        if (face.nx !== 0) win.rotation.y = face.nx > 0 ? Math.PI / 2 : -Math.PI / 2
        if (face.nz < 0) win.rotation.y = Math.PI
        group.add(win)
      }
    }
  }
}

function addStreetLamp(group: THREE.Group, x: number, z: number) {
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.18, 6.5, 8),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 }),
  )
  pole.position.set(x, 3.25, z)
  pole.castShadow = true
  group.add(pole)

  const arm = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.12, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5 }),
  )
  arm.position.set(x + 0.6, 6.4, z)
  group.add(arm)

  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 12, 12),
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfde68a,
      emissiveIntensity: 1.4,
    }),
  )
  lamp.position.set(x + 1.2, 6.2, z)
  group.add(lamp)

  const light = new THREE.PointLight(0xffe4a3, 1.8, 28, 2)
  light.position.set(x + 1.2, 6.1, z)
  light.castShadow = false
  group.add(light)
}
