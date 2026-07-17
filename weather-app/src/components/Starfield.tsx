import { useMemo } from 'react'

/** Soft cosmic backdrop inspired by x.ai promo aesthetics */
export function Starfield() {
  const stars = useMemo(
    () =>
      Array.from({ length: 80 }, (_, i) => ({
        id: i,
        left: `${(i * 37.7) % 100}%`,
        top: `${(i * 53.3) % 100}%`,
        size: i % 9 === 0 ? 2.2 : i % 4 === 0 ? 1.4 : 1,
        opacity: 0.15 + ((i * 17) % 50) / 100,
        delay: `${(i % 12) * 0.35}s`,
        duration: `${3 + (i % 7) * 0.7}s`,
      })),
    [],
  )

  return (
    <div className="starfield" aria-hidden>
      <div className="starfield-haze starfield-haze-a" />
      <div className="starfield-haze starfield-haze-b" />
      <div className="starfield-haze starfield-haze-c" />
      <div className="starfield-vignette" />
      {stars.map((s) => (
        <span
          key={s.id}
          className="star"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            opacity: s.opacity,
            animationDelay: s.delay,
            animationDuration: s.duration,
          }}
        />
      ))}
    </div>
  )
}
