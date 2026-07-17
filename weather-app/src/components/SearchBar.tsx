import { useEffect, useRef, useState } from 'react'
import type { Location } from '../types'

interface SearchBarProps {
  suggestions: Location[]
  searching: boolean
  onSearch: (query: string) => void
  onSelect: (location: Location) => void
  onUseMyLocation: () => void
  onClearSuggestions: () => void
}

export function SearchBar({
  suggestions,
  searching,
  onSearch,
  onSelect,
  onUseMyLocation,
  onClearSuggestions,
}: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false)
        onClearSuggestions()
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [onClearSuggestions])

  const handleChange = (value: string) => {
    setQuery(value)
    setOpen(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => onSearch(value), 280)
  }

  const handleSelect = (loc: Location) => {
    setQuery('')
    setOpen(false)
    onSelect(loc)
  }

  return (
    <div className="search-bar" ref={wrapRef}>
      <div className="search-input-row">
        <span className="search-icon" aria-hidden>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
          </svg>
        </span>
        <input
          type="search"
          className="search-input"
          placeholder="搜索城市…"
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => setOpen(true)}
          aria-label="搜索城市"
          autoComplete="off"
        />
        <button
          type="button"
          className="geo-btn"
          onClick={onUseMyLocation}
          title="使用我的位置"
          aria-label="使用我的位置"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
            <circle cx="12" cy="12" r="8" />
          </svg>
        </button>
      </div>

      {open && (query.trim().length >= 1 || searching) && (
        <ul className="suggestions" role="listbox">
          {searching && <li className="suggestion-muted">搜索中…</li>}
          {!searching && suggestions.length === 0 && query.trim().length >= 1 && (
            <li className="suggestion-muted">未找到相关城市</li>
          )}
          {suggestions.map((loc, i) => (
            <li key={`${loc.latitude}-${loc.longitude}-${i}`}>
              <button
                type="button"
                className="suggestion-item"
                onClick={() => handleSelect(loc)}
                role="option"
              >
                <span className="suggestion-name">{loc.name}</span>
                <span className="suggestion-meta">
                  {[loc.admin1, loc.country].filter(Boolean).join('，')}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
