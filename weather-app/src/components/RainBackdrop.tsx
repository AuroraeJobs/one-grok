import backdrop from '../assets/xai_video.png'

/** Glass theme: rainy window + city bokeh inspired by xai_video.png */
export function RainBackdrop() {
  return (
    <div className="rain-backdrop" aria-hidden>
      <div
        className="rain-photo"
        style={{ backgroundImage: `url(${backdrop})` }}
      />
      <div className="rain-bokeh">
        {Array.from({ length: 18 }, (_, i) => (
          <span
            key={i}
            className="bokeh-dot"
            style={{
              left: `${(i * 17 + 5) % 95}%`,
              top: `${(i * 23 + 10) % 90}%`,
              width: 12 + (i % 5) * 10,
              height: 12 + (i % 5) * 10,
              opacity: 0.08 + (i % 4) * 0.04,
              animationDelay: `${(i % 6) * 0.6}s`,
            }}
          />
        ))}
      </div>
      <div className="rain-drops">
        {Array.from({ length: 40 }, (_, i) => (
          <span
            key={i}
            className="rain-drop"
            style={{
              left: `${(i * 7.3) % 100}%`,
              animationDuration: `${0.7 + (i % 5) * 0.25}s`,
              animationDelay: `${(i % 10) * 0.12}s`,
              opacity: 0.15 + (i % 4) * 0.08,
            }}
          />
        ))}
      </div>
      <div className="rain-glass-sheen" />
      <div className="rain-vignette" />
    </div>
  )
}
