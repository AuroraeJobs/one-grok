import type { TempUnit, WindUnit } from '../types'

interface UnitToggleProps {
  tempUnit: TempUnit
  windUnit: WindUnit
  onTempChange: (u: TempUnit) => void
  onWindChange: (u: WindUnit) => void
  onRefresh: () => void
}

export function UnitToggle({
  tempUnit,
  windUnit,
  onTempChange,
  onWindChange,
  onRefresh,
}: UnitToggleProps) {
  return (
    <div className="unit-bar">
      <div className="segmented" role="group" aria-label="温度单位">
        <button
          type="button"
          className={tempUnit === 'celsius' ? 'active' : ''}
          onClick={() => onTempChange('celsius')}
        >
          °C
        </button>
        <button
          type="button"
          className={tempUnit === 'fahrenheit' ? 'active' : ''}
          onClick={() => onTempChange('fahrenheit')}
        >
          °F
        </button>
      </div>
      <div className="segmented" role="group" aria-label="风速单位">
        <button
          type="button"
          className={windUnit === 'kmh' ? 'active' : ''}
          onClick={() => onWindChange('kmh')}
        >
          公里/时
        </button>
        <button
          type="button"
          className={windUnit === 'mph' ? 'active' : ''}
          onClick={() => onWindChange('mph')}
        >
          英里/时
        </button>
      </div>
      <button type="button" className="refresh-btn" onClick={onRefresh} title="刷新">
        ↻
      </button>
    </div>
  )
}
