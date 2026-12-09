import type { ReactNode } from 'react'
import { BRISTOL_PATH } from '../lib/constants'

export const ICONS = {
  home: 'M3 11l9-7 9 7v9H3Z M9 20v-6h6v6',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14Z M20 20l-4-4',
  heart: 'M12 20s-7-4.4-9-9c-1.3-3 .7-6.5 4-6.5 2 0 3.5 1.2 5 3 1.5-1.8 3-3 5-3 3.3 0 5.3 3.5 4 6.5-2 4.6-9 9-9 9Z',
  user: 'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8Z M4 21c1-4 4-6 8-6s7 2 8 6',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4Z M12 9.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7Z',
  star: 'M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9Z',
  chat: 'M4 5h16v11H9l-5 4Z',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  flag: 'M5 21V4h11l-1.5 4L16 12H5',
  share: 'M12 3v12M7 8l5-5 5 5M5 12v8h14v-8',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6Z',
  plus: 'M12 5v14M5 12h14',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6Z M9 12l2 2 4-4',
  dots: 'M12 5h.01 M12 12h.01 M12 19h.01',
}

export function Icon({ d, size = 24, color = 'currentColor', width = 2, fill = 'none' }: { d: string; size?: number; color?: string; width?: number; fill?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

export function Bristol({ n, color = '#3B2416', w = 52, h = 30 }: { n: number; color?: string; w?: number | string; h?: number | string }) {
  return (
    <svg viewBox="0 0 100 60" style={{ width: w, height: h }} aria-hidden="true">
      <path d={BRISTOL_PATH[n] ?? BRISTOL_PATH[4]} fill={color} />
    </svg>
  )
}

export function Avatar({ name, size = 28 }: { name: string; size?: number }) {
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {name.charAt(0).toUpperCase()}
    </span>
  )
}

export function Bar({ title, onBack, children }: { title: string; onBack?: () => void; children?: ReactNode }) {
  return (
    <div className="bar">
      {onBack && (
        <button className="icon-btn" onClick={onBack} aria-label="Zurück">
          <Icon d={ICONS.back} size={22} width={2.4} />
        </button>
      )}
      <span className="title" style={{ paddingLeft: onBack ? 0 : 14 }}>{title}</span>
      {children}
    </div>
  )
}

export function Slider({ label, value, onChange, min = 0, max = 5, step = 0.5, right }: {
  label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; right?: string
}) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <label className="col" style={{ gap: 8 }}>
      <span className="between" style={{ fontSize: 16 }}>
        <span>{label}</span>
        <span style={{ fontWeight: 700 }}>{right ?? value.toFixed(1)}</span>
      </span>
      <input
        className="kr" type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ background: `linear-gradient(to right, #F6D9AE ${pct}%, #F1ECE6 ${pct}%)` }}
      />
    </label>
  )
}
