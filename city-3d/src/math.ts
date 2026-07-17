export interface AABB {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
  minY?: number
  maxY?: number
}

export function expandAABB(box: AABB, pad: number): AABB {
  return {
    minX: box.minX - pad,
    maxX: box.maxX + pad,
    minZ: box.minZ - pad,
    maxZ: box.maxZ + pad,
    minY: box.minY,
    maxY: box.maxY,
  }
}

export function pointInAABB(x: number, z: number, box: AABB): boolean {
  return x >= box.minX && x <= box.maxX && z >= box.minZ && z <= box.maxZ
}

/** Resolve XZ circle vs AABB (cylinder-like player) */
export function resolveCircleAABB(
  x: number,
  z: number,
  radius: number,
  box: AABB,
): { x: number; z: number } {
  const closestX = Math.max(box.minX, Math.min(x, box.maxX))
  const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ))
  let dx = x - closestX
  let dz = z - closestZ
  const distSq = dx * dx + dz * dz
  if (distSq >= radius * radius) return { x, z }

  if (distSq === 0) {
    // Center inside box: push out along nearest edge
    const left = x - box.minX
    const right = box.maxX - x
    const top = z - box.minZ
    const bottom = box.maxZ - z
    const m = Math.min(left, right, top, bottom)
    if (m === left) return { x: box.minX - radius, z }
    if (m === right) return { x: box.maxX + radius, z }
    if (m === top) return { x, z: box.minZ - radius }
    return { x, z: box.maxZ + radius }
  }

  const dist = Math.sqrt(distSq)
  const push = (radius - dist) / dist
  return { x: x + dx * push, z: z + dz * push }
}
