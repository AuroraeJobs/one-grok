import type { ThemeId } from '../types'

interface ThemeToggleProps {
  theme: ThemeId
  onChange: (theme: ThemeId) => void
}

const OPTIONS: { id: ThemeId; label: string }[] = [
  { id: 'cosmic', label: '深空' },
  { id: 'glass', label: '玻璃' },
]

export function ThemeToggle({ theme, onChange }: ThemeToggleProps) {
  return (
    <div className="theme-toggle segmented" role="group" aria-label="界面主题">
      {OPTIONS.map((opt) => (
        <button
          key={opt.id}
          type="button"
          className={theme === opt.id ? 'active' : ''}
          onClick={() => onChange(opt.id)}
          title={opt.id === 'cosmic' ? '深空极简主题' : '玻璃仪表盘主题'}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
