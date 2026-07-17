import type { CityData } from './city'
import type { Player } from './player'

export function drawMinimap(
  canvas: HTMLCanvasElement,
  city: CityData,
  player: Player,
) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const w = canvas.width
  const h = canvas.height
  const half = city.size / 2
  const scale = (w * 0.88) / city.size

  ctx.fillStyle = '#0a0e14'
  ctx.fillRect(0, 0, w, h)

  // Roads (simple fill)
  ctx.fillStyle = '#1e2430'
  ctx.fillRect(w * 0.06, h * 0.06, w * 0.88, h * 0.88)

  // Buildings
  ctx.fillStyle = '#3b4660'
  for (const b of city.buildings) {
    const sx = w / 2 + b.x * scale - (b.w * scale) / 2
    const sy = h / 2 + b.z * scale - (b.d * scale) / 2
    ctx.fillRect(sx, sy, Math.max(1, b.w * scale), Math.max(1, b.d * scale))
  }

  // Tower
  ctx.fillStyle = '#38bdf8'
  ctx.beginPath()
  ctx.arc(w / 2, h / 2, 3, 0, Math.PI * 2)
  ctx.fill()

  // Player
  const px = w / 2 + player.position.x * scale
  const pz = h / 2 + player.position.z * scale
  ctx.fillStyle = '#fbbf24'
  ctx.beginPath()
  ctx.arc(px, pz, 4, 0, Math.PI * 2)
  ctx.fill()

  // Facing
  ctx.strokeStyle = '#fde68a'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(px, pz)
  ctx.lineTo(
    px - Math.sin(player.yaw) * 12,
    pz - Math.cos(player.yaw) * 12,
  )
  ctx.stroke()

  // Border
  ctx.strokeStyle = 'rgba(255,255,255,0.15)'
  ctx.lineWidth = 1
  ctx.strokeRect(0.5, 0.5, w - 1, h - 1)

  void half
}
