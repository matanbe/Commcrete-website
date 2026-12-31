// Site line icons: one icon per element, chosen from its content. Drawn on a 24px grid, 1.5 stroke, square caps,
// sharp corners; part of each icon is orange (ACCENT). Rendered by components/ui/LineIcon.astro.
// Keys = the element label, normalised like the lab page (lowercase, & → and, no parentheses, no plural s).
// `same`: elements that mean the same thing share an icon on purpose.

const c = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;

// Icons with acute corners get a slightly softened join (stroke-linejoin round ≈ 0.75px at 24px); the rest stay sharp.
export const SOFT = new Set(['government', 'emergency medical team', 'disaster response', 'strong signal penetration up to 32db', 'defense', 'earthquake', 'built for the field', 'any waveform']);

export const PROPOSED: Record<string, { d: string; why: string; same?: string }> = {
  // home · benefits (redrawn after the live-site originals)
  'optimized narrowband application': { d: 'M12 14s-4-3.6-4-7a4 4 0 0 1 8 0c0 3.4-4 7-4 7Z M12 7h.01 M5.5 15 3.5 20h17l-2-5', why: 'Position pin over a tray: tracking and data over one narrow channel (as on the live site).' },
  'jamming and ew resilience': { d: 'M1.5 12H5M3.5 10l2 2-2 2 M22.5 12H19M20.5 10l-2 2 2 2 M7.5 6.5c1.6 3.4 1.6 7.6 0 11 M16.5 6.5c-1.6 3.4-1.6 7.6 0 11 M12 6v12', why: 'Interference pushing in from both sides and stopping at the signal (live site).' },
  'strong signal penetration up to 32db': { d: 'M7.5 6.5a6.4 6.4 0 0 1 9 0 M9.6 8.6a3.4 3.4 0 0 1 4.8 0 M12 10.6h.01 M12 13l-4.5 8h9Z', why: 'Signal arcs above a mast: a strong link that gets through (live site).' },
  'all weather resilience': { d: 'M7 16a4 4 0 0 1 .4-8 5 5 0 0 1 9.5 1.3A3.4 3.4 0 0 1 17 16 M12.5 12.5l-2 3.5h3l-2 3.5', why: 'Storm cloud with lightning: works in any weather (live site).' },
  'maximized energy efficiency': { d: 'M6.5 5h11v16h-11Z M10 5V3h4v2 M12.8 9l-2 3.6h2.4l-2 3.6', why: 'Battery with a charge bolt: ultra low SWaP (live site).' },

  // home · who we serve
  government: { d: 'M3 11.5l9-5 9 5Z M3 19.5h18V22H3Z M6 11.5v8M10 11.5v8M14 11.5v8M18 11.5v8 M12 6.5V2 M12 2h4.5l-1.2 1.5 1.2 1.5H12', why: 'Columned building: ministries, homeland security, strategic infrastructure.' },
  defense: { d: 'M5.5 3h13v18h-13Z M9 8l3 2 3-2 M9 11l3 2 3-2 M9 14l3 2 3-2', why: 'Rank chevrons on a uniform patch: the defense industry and the tactical edge.' },
  'public safety': { d: 'M7 18V13a5 5 0 0 1 10 0v5 M5 18h14v3H5Z M4.5 15.39a7 7 0 0 1 0-4.78 M2.2 16.25a9.5 9.5 0 0 1 0-6.5 M19.5 10.61a7 7 0 0 1 0 4.78 M21.8 9.75a9.5 9.5 0 0 1 0 6.5', why: 'Emergency beacon light: first responders, police, search and rescue.' },

  // home · use cases
  'satcom on the move': { d: 'M15.54 8.46 12 17.66l-1.06-4.6-4.6-1.06Z M2.81 21.19 3.87 20.13 M5.99 18.01 7.05 16.95 M9.03 14.97 9.88 14.12 M16.6 7.4 17.66 6.34 M19.78 4.22 20.84 3.16', why: 'Navigation arrow riding a dashed diagonal road: connected while moving (dashes can animate).' },
  'tactical battlefield comm': { d: 'M7.3 6.5h10.4v15.1H7.3Z M7.3 10H5.8v3.5h1.5 M9.7 9h5.6v4H9.7Z M9.8 6.5V3.5 M9.7 15.8h5.6 M9.7 18.3h5.6', why: 'Handheld radio, kept from the current site icon.' },
  'public safety and responder': { d: 'M7 18V13a5 5 0 0 1 10 0v5 M5 18h14v3H5Z M4.5 15.39a7 7 0 0 1 0-4.78 M2.2 16.25a9.5 9.5 0 0 1 0-6.5 M19.5 10.61a7 7 0 0 1 0 4.78 M21.8 9.75a9.5 9.5 0 0 1 0 6.5', why: 'Same meaning as Public Safety: same beacon.', same: 'Public Safety' },
  'special operation': { d: `${c(12, 12, 7)} M12 3v4M12 17v4M3 12h4M17 12h4 ${c(12, 12, 0.6)}`, why: 'Reticle: precise, high-risk missions.' },
  'search and rescue': { d: 'M4 6h16 M12 6v3 M7 12c0-1.7 2.2-3 5-3s5 1.3 5 3-2.2 3-5 3H7Z M17 12h4l1-2 M9 18h8 M10 15v3M15 15v3', why: 'Same meaning as Combat search & rescue: same helicopter.', same: 'Combat search & rescue' },
  'disaster response': { d: 'M12 3.5 2.5 20.5h19Z M12 10.5v3 M12 16.5h.01', why: 'Alert triangle: an emergency where the infrastructure is gone.' },
  'unmanned platform c2': { d: `M9 9Q12 10.5 15 9Q13.5 12 15 15Q12 13.5 9 15Q10.5 12 9 9Z M9 9 7.8 7.8M15 9l1.2-1.2M9 15l-1.2 1.2M15 15l1.2 1.2 ${c(5.5, 5.5, 3.2)} ${c(18.5, 5.5, 3.2)} ${c(5.5, 18.5, 3.2)} ${c(18.5, 18.5, 3.2)} M3.24 7.76l4.52-4.52 M16.24 3.24l4.52 4.52 M3.24 16.24l4.52 4.52 M16.24 20.76l4.52-4.52`, why: 'Quadcopter (your reference): control of drones and robots.' },
  'asset management': { d: 'M12 3l8.5 4.5v9L12 21l-8.5-4.5v-9Z M12 7.95l3.83 2.03v4.05L12 16.05l-3.82-2.02V9.98Z M8.18 9.98 12 12l3.83-2.02 M12 12v4.05', why: 'Cube: critical assets monitored and controlled remotely.' },

  // app features
  'so emergency signal': { d: 'M2 4h20v13h-7l-3 3.5-3-3.5H2Z M8 7h-3.5v3.5h3.5v3.5h-3.5 M10.25 7h3.5v7h-3.5Z M19.5 7h-3.5v3.5h3.5v3.5h-3.5', why: 'Message bubble with SOS: one press sends the alert to everyone.' },
  'blue force tracking': { d: 'M12 14s-4-3.6-4-7a4 4 0 0 1 8 0c0 3.4-4 7-4 7Z M12 7h.01 M5.5 15 3.5 20h17l-2-5', why: 'Position pin over a tray: every unit located on the map.' },
  'text message': { d: 'M2 4h20v13H8l-6 4.5V4Z M6.5 8.5h11M6.5 12.5h7', why: 'Bubble with lines of text.' },
  'voice ptt': { d: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z M6 11a6 6 0 0 0 12 0 M12 17v4', why: 'Microphone: push to talk.' },
  'file transfer': { d: 'M7.5 4v13 M3.5 8l4-4 4 4 M16.5 20V7 M12.5 16l4 4 4-4', why: 'Up and down arrows: send and receive files (kept from the current site).' },

  // product capabilities
  'emergency message': { d: 'M2 4h20v13H8l-6 4.5V4Z M12 7.5v3.5 M12 13.5h.01', why: 'Message bubble with an alert: an emergency text, not the SOS button itself.' },
  'any radio': { d: `M2.5 7h19v12h-19Z M4.5 7a1.5 1.5 0 0 1 3 0 M6 5.5V2.5 ${c(8, 13, 2.8)} M13 10.5h6 ${c(14.3, 15, 1.2)} ${c(17.7, 15, 1.2)} M5 19v2 M19 19v2`, why: 'Same radio as Existing radio fleets: works with the radio you already have.', same: 'Existing radio fleets' },
  'any waveform': { d: 'M1.5 3.5h.01 M5.5 3.5h.01 M9.5 3.5h.01 M13.5 3.5h.01 M17.5 3.5h.01 M21.5 3.5h.01 M1.5 20.5h.01 M5.5 20.5h.01 M9.5 20.5h.01 M13.5 20.5h.01 M17.5 20.5h.01 M21.5 20.5h.01 M2 12 3.25 10.8 5.75 14.8 8.25 7.5 10.75 18 13.25 6 15.75 16.5 18.25 9.2 20.75 13.2 22 12', why: 'Signal waveform, sharp peaks: whatever waveform the radio uses.' },
  'keep crypto': { d: 'M6 11h12v10H6Z M8.5 11V8a3.5 3.5 0 0 1 7 0v3 M12 15v2', why: 'Padlock: the radio keeps its own encryption.' },
  'one to many net': { d: `${c(12, 6.5, 2)} M12 8.5V12 M5 12h14 M5 12v3.5 M12 12v3.5 M19 12v3.5 ${c(5, 17.5, 2)} ${c(12, 17.5, 2)} ${c(19, 17.5, 2)}`, why: 'Flowchart, one node feeding three: a single net for the whole team.' },

  // defense · the challenge (old way)
  'on the move': { d: 'M15.54 8.46 12 17.66l-1.06-4.6-4.6-1.06Z M2.81 21.19 3.87 20.13 M5.99 18.01 7.05 16.95 M9.03 14.97 9.88 14.12 M16.6 7.4 17.66 6.34 M19.78 4.22 20.84 3.16', why: 'Same as SATCOM on-the-Move: arrow on a dashed road.', same: 'SATCOM on-the-Move' },
  'at the halt': { d: `M5 6A7.6 7.6 0 0 0 16 16.5Z M8.3 9.15 12.79 7.96 M12.7 13.35 13.69 8.82 ${c(13.95, 7.65, 1.2)} M14.22 3.86a3.8 3.8 0 0 1 3.51 3.39 M14.39 1.37a6.3 6.3 0 0 1 5.83 5.63 M6.5 17.7 5.5 22 M11 18.8l1 3.2 M3 22h12`, why: 'Satellite dish on a stand (your reference): fixed, heavy equipment with long setup.' },

  // defense · what changes
  'link budget up to 32 db': { d: `M1.5 17.5a10.5 10.5 0 0 1 21 0 M5 17.5h1 M7.05 12.55l.7.7 M12 10.5v1 M16.95 12.55l-.7.7 M18 17.5h1 M12.92 16.73l2.53-2.12 ${c(12, 17.5, 1.2)}`, why: 'Half-circle gauge with the needle near the top: more than 10× the margin.' },
  'low swap': { d: 'M7 7h10v10H7Z M10 10h4v4h-4Z M10 4v3M14 4v3M10 17v3M14 17v3M4 10h3M4 14h3M17 10h3M17 14h3', why: 'Chip: tiny chipsets instead of heavy terminals.' },
  'no infrastructure': { d: 'M6 6.5h12v4H6Z M6 13.5h12v4H6Z M9 8.5h.01 M9 15.5h.01 M3.5 3.5l17 17', why: 'Server rack crossed out: no servers, no repeaters, no long setup.' },
  'lpi lpd lpg': { d: 'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z M14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z M4 4l16 16', why: 'Eye crossed out: the signal they never find.' },
  'ew resilient': { d: 'M1.5 12H5M3.5 10l2 2-2 2 M22.5 12H19M20.5 10l-2 2 2 2 M7.5 6.5c1.6 3.4 1.6 7.6 0 11 M16.5 6.5c-1.6 3.4-1.6 7.6 0 11 M12 6v12', why: 'Same meaning as Jamming and EW resilience: same icon.', same: 'Jamming and EW resilience' },
  'built for the field': { d: `M2.5 19.5 8.5 10l4 6 2.5-3.5 6.5 7Z ${c(17, 6, 2)}`, why: 'Mountains and sun: rugged terrain, −30 °C to 60 °C, IP67.' },

  // defense · use cases
  'combat search and rescue': { d: 'M4 6h16 M12 6v3 M7 12c0-1.7 2.2-3 5-3s5 1.3 5 3-2.2 3-5 3H7Z M17 12h4l1-2 M9 18h8 M10 15v3M15 15v3', why: 'Helicopter: recovery with airframe integration.' },
  'existing radio fleet': { d: `M2.5 7h19v12h-19Z M4.5 7a1.5 1.5 0 0 1 3 0 M6 5.5V2.5 ${c(8, 13, 2.8)} M13 10.5h6 ${c(14.3, 15, 1.2)} ${c(17.7, 15, 1.2)} M5 19v2 M19 19v2`, why: 'Field radio (your reference): the radios units already carry.' },

  // public safety
  wildfire: { d: 'M12 21c-3.3 0-6-2.5-6-6 0-4 3-6 3-9 2 1 3 3 3 4 1-1 1.5-2 1.5-3 2.5 2 4.5 5 4.5 8 0 3.5-2.7 6-6 6Z M12 21c-1.4 0-2.5-1-2.5-2.5 0-1.6 1.2-2.4 2.5-3.5 1.3 1.1 2.5 1.9 2.5 3.5 0 1.5-1.1 2.5-2.5 2.5Z', why: 'Flame.' },
  'flood and hurricane': { d: 'M3 15c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0 M3 19c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0 M8 4 7 7.5 M12.5 4l-1 3.5 M17 4l-1 3.5', why: 'Rain over rising water.' },
  earthquake: { d: 'M4 3v18 M20 3v18 M12 2V5L14 6.5 7.5 9 18 11.5 6 14 15.5 16.5 12 18V22', why: 'Vertical seismograph trace: the moment the ground shakes.' },
  'interagency coordination': { d: `${c(9, 12, 5)} ${c(15, 12, 5)}`, why: 'Overlapping circles: separate agencies on one net.' },
  'law enforcement': { d: 'M12 3c-1.5 1.5-4 1.8-6.5 1L4 6c.5 1 .6 2.2.3 3.5C3.8 15 7.5 19 12 21c4.5-2 8.2-6 7.7-11.5-.3-1.3-.2-2.5.3-3.5l-1.5-2c-2.5.8-5 .5-6.5-1Z M12 7.9l.88 2.39 2.54.1-2 1.57.7 2.45L12 13l-2.12 1.41.7-2.45-2-1.57 2.54-.1Z', why: 'Police badge with a star (your reference): police units.' },
  'emergency medical team': { d: 'M3 3h18v18H3Z M10.25 7.5h3.5v2.75h2.75v3.5h-2.75v2.75h-3.5v-2.75H7.5v-3.5h2.75Z', why: 'Medical cross.' },
};

// Two-tone version: the part of each icon drawn in orange (the rest stays white).
// A string = an exact piece of the icon's path; [base, accent] = the path split by hand.
const ACCENT: Record<string, string | [string, string]> = {
  'optimized narrowband application': 'M12 14s-4-3.6-4-7a4 4 0 0 1 8 0c0 3.4-4 7-4 7Z M12 7h.01',
  'blue force tracking': 'M12 14s-4-3.6-4-7a4 4 0 0 1 8 0c0 3.4-4 7-4 7Z M12 7h.01',
  'jamming and ew resilience': 'M1.5 12H5M3.5 10l2 2-2 2 M22.5 12H19M20.5 10l-2 2 2 2',
  'ew resilient': 'M1.5 12H5M3.5 10l2 2-2 2 M22.5 12H19M20.5 10l-2 2 2 2',
  'strong signal penetration up to 32db': 'M7.5 6.5a6.4 6.4 0 0 1 9 0 M9.6 8.6a3.4 3.4 0 0 1 4.8 0 M12 10.6h.01',
  'all weather resilience': 'M12.5 12.5l-2 3.5h3l-2 3.5',
  'maximized energy efficiency': 'M12.8 9l-2 3.6h2.4l-2 3.6',
  government: 'M12 2h4.5l-1.2 1.5 1.2 1.5H12',
  defense: 'M9 8l3 2 3-2 M9 11l3 2 3-2 M9 14l3 2 3-2',
  'public safety': 'M4.5 15.39a7 7 0 0 1 0-4.78 M2.2 16.25a9.5 9.5 0 0 1 0-6.5 M19.5 10.61a7 7 0 0 1 0 4.78 M21.8 9.75a9.5 9.5 0 0 1 0 6.5',
  'public safety and responder': 'M4.5 15.39a7 7 0 0 1 0-4.78 M2.2 16.25a9.5 9.5 0 0 1 0-6.5 M19.5 10.61a7 7 0 0 1 0 4.78 M21.8 9.75a9.5 9.5 0 0 1 0 6.5',
  'satcom on the move': 'M15.54 8.46 12 17.66l-1.06-4.6-4.6-1.06Z',
  'on the move': 'M15.54 8.46 12 17.66l-1.06-4.6-4.6-1.06Z',
  'tactical battlefield comm': 'M7.3 10H5.8v3.5h1.5',
  'special operation': c(12, 12, 0.6),
  'search and rescue': 'M4 6h16',
  'combat search and rescue': 'M4 6h16',
  'disaster response': 'M12 10.5v3 M12 16.5h.01',
  'unmanned platform c2': 'M3.24 7.76l4.52-4.52 M16.24 3.24l4.52 4.52 M3.24 16.24l4.52 4.52 M16.24 20.76l4.52-4.52',
  'asset management': 'M12 7.95l3.83 2.03v4.05L12 16.05l-3.82-2.02V9.98Z M8.18 9.98 12 12l3.83-2.02 M12 12v4.05',
  'so emergency signal': 'M8 7h-3.5v3.5h3.5v3.5h-3.5 M10.25 7h3.5v7h-3.5Z M19.5 7h-3.5v3.5h3.5v3.5h-3.5',
  'text message': 'M6.5 8.5h11M6.5 12.5h7',
  'voice ptt': 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z',
  'file transfer': 'M16.5 20V7 M12.5 16l4 4 4-4',
  'emergency message': 'M12 7.5v3.5 M12 13.5h.01',
  'any radio': `${c(14.3, 15, 1.2)} ${c(17.7, 15, 1.2)}`,
  'existing radio fleet': `${c(14.3, 15, 1.2)} ${c(17.7, 15, 1.2)}`,
  'any waveform': ['M1.5 3.5h.01 M5.5 3.5h.01 M9.5 3.5h.01 M13.5 3.5h.01 M17.5 3.5h.01 M21.5 3.5h.01 M1.5 20.5h.01 M5.5 20.5h.01 M9.5 20.5h.01 M13.5 20.5h.01 M17.5 20.5h.01 M21.5 20.5h.01', 'M2 12 3.25 10.8 5.75 14.8 8.25 7.5 10.75 18 13.25 6 15.75 16.5 18.25 9.2 20.75 13.2 22 12'],
  'keep crypto': 'M12 15v2',
  'one to many net': c(12, 6.5, 2),
  'at the halt': 'M14.22 3.86a3.8 3.8 0 0 1 3.51 3.39 M14.39 1.37a6.3 6.3 0 0 1 5.83 5.63',
  'link budget up to 32 db': `M12.92 16.73l2.53-2.12 ${c(12, 17.5, 1.2)}`,
  'low swap': 'M10 10h4v4h-4Z',
  'no infrastructure': 'M3.5 3.5l17 17',
  'lpi lpd lpg': 'M4 4l16 16',
  'built for the field': c(17, 6, 2),
  wildfire: 'M12 21c-3.3 0-6-2.5-6-6 0-4 3-6 3-9 2 1 3 3 3 4 1-1 1.5-2 1.5-3 2.5 2 4.5 5 4.5 8 0 3.5-2.7 6-6 6Z',
  'flood and hurricane': 'M8 4 7 7.5 M12.5 4l-1 3.5 M17 4l-1 3.5',
  earthquake: ['M4 3v18 M20 3v18', 'M12 2V5L14 6.5 7.5 9 18 11.5 6 14 15.5 16.5 12 18V22'],
  'interagency coordination': c(15, 12, 5),
  'law enforcement': 'M12 7.9l.88 2.39 2.54.1-2 1.57.7 2.45L12 13l-2.12 1.41.7-2.45-2-1.57 2.54-.1Z',
  'emergency medical team': 'M10.25 7.5h3.5v2.75h2.75v3.5h-2.75v2.75h-3.5v-2.75H7.5v-3.5h2.75Z',
};

/** Icons drawn with flat (square) line ends instead of round. */
export const SQUARE = new Set(['disaster response']);

/** Icons whose orange part sits behind the white lines. */
export const BEHIND = new Set(['tactical battlefield comm', 'unmanned platform c2', 'government']);

/** [white part, orange part] of a proposed icon. */
export function split(id: string): [string, string] {
  const d = PROPOSED[id]?.d ?? '';
  const a = ACCENT[id];
  if (!a) return [d, ''];
  if (Array.isArray(a)) return a;
  if (!d.includes(a)) { console.warn('[line-icons] accent not found in', id); return [d, '']; }
  return [d.replace(a, '').replace(/\s+/g, ' ').trim(), a];
}

/** Element label → icon key (lowercase, & → and, no parentheses, no plural s). */
export const norm = (l: string) => l.toLowerCase().replace(/\(.*?\)/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim().replace(/s\b/g, '');

/** The icon for an element label, or null when the set has none. */
export function lineIcon(label: string) {
  const id = norm(label);
  if (!PROPOSED[id]) return null;
  const [base, acc] = split(id);
  return { id, base, acc, behind: BEHIND.has(id), soft: SOFT.has(id) };
}
