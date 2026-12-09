export const BRISTOL_PATH: Record<number, string> = {
  1: 'M15 30a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M34 26a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z M51 33a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z M70 27a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z',
  2: 'M12 30c0-8 8-10 14-8c4-5 12-5 16 0c4-5 12-5 16 0c4-5 12-4 16 1c6 0 10 4 10 8s-4 9-10 8c-4 5-12 5-16 0c-4 5-12 5-16 0c-4 5-12 5-16 0c-6 2-14 0-14-9Z',
  3: 'M14 22h20l3 3 3-3h20l3 3 3-3h20a9 9 0 0 1 0 18h-72a9 9 0 0 1 0-18Z',
  4: 'M8 36c10-16 24-16 34-6s22 10 32-2c4-5 12-4 14 1c2 6-4 10-8 12c-12 8-26 6-38-2s-20-6-26 2c-3 4-9 3-9-2c0-1 0-2 1-3Z',
  5: 'M12 32a9 8 0 1 0 18 0a9 8 0 1 0 -18 0Z M36 28a10 9 0 1 0 20 0a10 9 0 1 0 -20 0Z M62 33a9 8 0 1 0 18 0a9 8 0 1 0 -18 0Z',
  6: 'M16 36c-4-6 2-12 8-10c2-6 10-8 14-3c4-5 12-5 16 0c4-4 12-3 14 3c6-1 11 5 8 11c2 5-3 9-8 7c-4 4-11 4-15 0c-4 4-12 4-16 0c-5 3-12 1-13-3c-5 0-10-3-8-5Z',
  7: 'M10 36c6-8 16-10 26-6s18 4 28-2s20-2 26 6c4 6-4 10-16 10h-48c-14 0-20-3-16-8Z',
}

export const BRISTOL_LABEL: Record<number, string> = {
  1: 'Einzelne harte Klumpen', 2: 'Klumpige Wurst', 3: 'Wurst mit Rissen', 4: 'Glatte Wurst',
  5: 'Weiche Klümpchen', 6: 'Breiig', 7: 'Flüssig',
}

export const COLORS = [
  { id: 'hellbraun', label: 'Hellbraun', hex: '#A87444' },
  { id: 'braun', label: 'Braun', hex: '#7A4A24' },
  { id: 'dunkelbraun', label: 'Dunkelbraun', hex: '#4A2C17' },
  { id: 'gelblich', label: 'Gelblich', hex: '#C9A23F' },
  { id: 'gruenlich', label: 'Grünlich', hex: '#6F7A3A' },
  { id: 'schwarz', label: 'Fast schwarz', hex: '#2A211B' },
]
export const colorOf = (id: string) => COLORS.find((c) => c.id === id) ?? COLORS[1]

export const STATES = ['fest', 'weich', 'breiig', 'flüssig'] as const
export const STATE_ICON: Record<string, string> = {
  fest: 'M5 8h14v10H5Z M5 8l3-3h14l-3 3 M19 18l3-3V5',
  weich: 'M4 16c0-5 4-9 8-9s8 4 8 9Z M3 16h18',
  breiig: 'M4 12c2-2 4-2 6 0s4 2 6 0 4-2 4 0v6H4Z',
  'flüssig': 'M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12Z',
}

export const PLACES = [
  { id: 'zuhause', label: 'Zuhause', icon: 'M3 11l9-7 9 7 M5 10v10h14V10 M10 20v-5h4v5' },
  { id: 'arbeit', label: 'Arbeit', icon: 'M4 8h16v11H4Z M9 8V5h6v3 M4 13h16' },
  { id: 'unterwegs', label: 'Unterwegs', icon: 'M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11Z M12 8a2 2 0 1 0 0 4a2 2 0 1 0 0-4Z' },
  { id: 'bar', label: 'Restaurant / Bar', icon: 'M7 4h10l-1 7a4 4 0 0 1-8 0Z M12 15v5 M8 20h8' },
  { id: 'event', label: 'Event / Festival', icon: 'M4 6h16v14H4Z M4 10h16 M8 3v4 M16 3v4 M8 14h3v3H8Z' },
  { id: 'natur', label: 'Natur', icon: 'M12 3l6 9h-4l4 6H6l4-6H6Z M12 18v3' },
]
export const placeOf = (id: string) => PLACES.find((p) => p.id === id) ?? PLACES[0]

export const CRITERIA = [
  { id: 'form', label: 'Form (30%)', w: 30 },
  { id: 'farbe', label: 'Farbe (10%)', w: 10 },
  { id: 'geruch', label: 'Geruch (30%)', w: 30 },
  { id: 'konsistenz', label: 'Konsistenz (30%)', w: 30 },
] as const

export const REACTIONS = [
  { id: 'respekt', label: 'Respekt' },
  { id: 'lachen', label: 'Lachen' },
  { id: 'uff', label: 'Uff' },
] as const

export const ART_STYLES = [
  { label: 'Schwarz-Weiß', bg: '#ECECEC', filter: 'grayscale(1) contrast(1.35)' },
  { label: 'Sepia', bg: '#EFE2CC', filter: 'sepia(1) contrast(1.1)' },
  { label: 'Monochrom', bg: '#E8B26A', filter: 'grayscale(1) sepia(0.6) hue-rotate(-12deg) saturate(2.2) contrast(1.15)' },
  { label: 'Negativ', bg: '#1E140D', filter: 'invert(1) grayscale(1) contrast(1.2)' },
]

export const thickWord = (v: number) => (v < 34 ? 'dünn' : v < 67 ? 'mittel' : 'dick')
export const fmt1 = (n: number) => n.toFixed(1)
export const fmtDe = (n: number) => n.toFixed(1).replace('.', ',')

export function timeAgo(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000
  if (s < 60) return 'gerade eben'
  if (s < 3600) return `vor ${Math.floor(s / 60)} Min.`
  if (s < 86400) return `vor ${Math.floor(s / 3600)} Std.`
  const d = Math.floor(s / 86400)
  return d === 1 ? 'gestern' : `vor ${d} Tagen`
}
