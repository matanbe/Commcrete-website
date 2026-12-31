import { media } from './site';
import type { IconName } from './products';

/**
 * Solutions pages, one per vertical (/solutions/<slug>).
 * A page is a list of blocks. Each block type maps to one component in
 * src/components/blocks, the same shape Storyblok "bloks" will take later.
 * Copy written from the AUSA, FEMA, Partnerships and Anduril decks (Oct 2026); approved by the client.
 */

type Card = { title: string; text: string; meta?: string; icon?: IconName; soon?: boolean }; // soon: orange "Coming soon" tag

export type Block =
  | { type: 'tags'; eyebrow?: string; title: string; text?: string; groups: { title: string; items: string[] }[] }
  | { type: 'cards'; eyebrow?: string; title: string; text?: string; columns?: 2 | 3; numbered?: boolean; divided?: boolean; items: Card[] }
  | { type: 'accordion'; eyebrow?: string; title: string; text?: string; items: Card[] }
  | { type: 'timeline'; eyebrow?: string; title: string; text?: string; items: { year: string; title: string; points: string[] }[] }
  | { type: 'bullets'; eyebrow?: string; title: string; text?: string; layout?: 'list' | 'row'; items: { icon?: IconName; title: string; points: string[] }[] }
  | { type: 'compare'; eyebrow?: string; title: string; text?: string; columns: { name: string; art: string; highlight?: boolean }[]; criteria: { label: string; short?: string; v: number[]; t: string[] }[] }
  | { type: 'flow'; eyebrow?: string; title: string; text?: string; nodes: { label: string; note?: string; accent?: boolean }[]; caption?: string }
  | { type: 'network'; eyebrow?: string; title: string; text?: string; nodes: { label: string; note?: string }[]; caption?: string; badge?: string; embed?: string }
  | { type: 'steps'; eyebrow?: string; title: string; text?: string; items: Card[] }
  | { type: 'products'; title: string; items: { slug: string; why: string; image?: string; models?: string[] }[] } // models: 3D devices (public/tools/bittel/devices.js), shown instead of the image
  | { type: 'proof'; items: ({ value: string; label: string } | null)[] }
  | { type: 'banner'; title: string; text: string; image: string; cta?: { label: string; href: string } }
  | { type: 'mapgrid'; title: string; text: string; cta?: { label: string; href: string }; embed?: string; points: { label: string; x: number; y: number; hub?: boolean }[] };

export type Vertical = {
  slug: string;
  name: string;
  menuText: string;
  hero: { eyebrow: string; title: string; text: string; image: string; shade?: number; grid?: number; gridStyle?: 'a' | 'b' | 'c'; mobileFocus?: string }; // shade/grid: % size of the dark corner gradient and the top-right grid overlay
  blocks: Block[];
};

const IMG = {
  snow: media('69158d4fefbd44da7d5be5a9_snow.webp'),
  vehicle: media('6982f95f2f6064196beafe7d_1%202.jpg'),
};

const coreProof = [
  { value: 'TRL 9', label: 'Combat proven, deployed in theater today' },
  { value: '20+', label: 'Contested arenas worldwide' },
  { value: 'Up to 32 dB', label: 'Link budget, over 10× the margin' },
  { value: 'Patented', label: 'Hardware and software, FCC & CE' },
];

const publicSafetyProof = coreProof.filter((p) => p.value !== 'TRL 9');

export const verticals: Vertical[] = [
  {
    slug: 'defense',
    name: 'Defense',
    menuText: 'Tactical SATCOM for every echelon',
    hero: {
      eyebrow: 'Solutions · Defense',
      title: 'SATCOM that keeps up with the mission',
      text: 'Beyond-line-of-sight voice, data and tracking for dismounted teams, vehicles and HQ: on the move, under cover and under electronic attack.',
      image: '/media/defense-hero-ai.webp',
      mobileFocus: '78% center', // phones: keep the soldiers in frame
      shade: 95,
      grid: 95,
      gridStyle: 'a',
    },
    blocks: [
      { type: 'proof', items: coreProof.slice(0, 3) },
      {
        type: 'bullets',
        layout: 'row',
        eyebrow: 'The challenge',
        title: 'Traditional SATCOM was not built for the tactical edge',
        text: '21st-century operations need reliable, beyond-line-of-sight communications on every platform. Legacy SATCOM breaks in both modes troops actually use.',
        items: [
          { icon: 'radio', title: 'On the move', points: ['Mobility limitations', 'Fragile links', 'Bad weather', 'High SWaP'] },
          { icon: 'chip', title: 'At the halt', points: ['Complex infrastructure', 'Server dependencies', 'Long setup time', 'Very large equipment'] },
        ],
      },
      {
        type: 'cards',
        eyebrow: 'What changes',
        title: 'Removing the limits of traditional SATCOM',
        columns: 3,
        divided: true,
        items: [
          { title: 'Link budget up to 32 dB', text: 'More than 10× the margin of conventional terminals. Works under foliage, between buildings and in bad weather.', icon: 'globe' },
          { title: 'Low SWaP', text: 'Handheld devices and tiny chipsets instead of heavy terminals and vehicles full of equipment.', icon: 'chip' },
          { title: 'No infrastructure', text: 'Direct satellite communication. No servers, no repeaters, no long setup.', icon: 'link' },
          { title: 'LPI · LPD · LPG', text: 'Low probability of intercept, detection and geolocation. The best signal is the one they never find.', icon: 'shield' },
          { title: 'EW resilient', text: 'Narrowband L-band links that resist jamming and interference in contested environments.', icon: 'radio' },
          { title: 'Built for the field', text: 'Operating range from −30 °C to 60 °C, IP67 handhelds and wide voltage range for vehicles.', icon: 'droplet' },
        ],
      },
      {
        type: 'network',
        eyebrow: 'How it works',
        title: 'One satellite network, every echelon',
        text: 'Every node talks over the same L-band satellite net: tracking, text, files and push-to-talk from the dismounted soldier up to HQ.',
        nodes: [
          { label: 'Dismounted', note: 'Stardust SD-100 · Flipper HTS-100' },
          { label: 'Vehicles', note: 'Stardust SD-200 · Flipper VTS-300' },
          { label: 'HQ', note: 'Stardust SD-301 · Flipper VTS-301' },
        ],
        caption: 'Long Sleeve extends command and control range for HQ over the IP network.',
        badge: 'All links encrypted',
        embed: 'defense-network.html',
      },
      {
        type: 'cards',
        eyebrow: 'Use cases',
        title: 'Where defense teams use it',
        columns: 3,
        divided: true,
        items: [
          { title: 'Blue Force Tracking', text: 'Live positions of every team and vehicle on one map, over satellite, inside ATAK or WinTAK.', icon: 'pin' },
          { title: 'SATCOM on the move', text: 'Continuous connectivity for vehicles, convoys and maneuvering forces.', icon: 'globe' },
          { title: 'Combat search & rescue', text: 'Locate and talk to isolated personnel in obstructed terrain, with airframe integration.', icon: 'search' },
          { title: 'Special operations', text: 'Low-signature, resilient voice and data for high-risk missions.', icon: 'shield' },
          { title: 'Existing radio fleets', text: 'Flipper turns the radios units already carry into BLOS radios, keeping crypto and waveform.', icon: 'radio' },
          { title: 'Unmanned platform C2', soon: true, text: 'A satellite control path for drones and robots when the datalink drops.', icon: 'drone' },
        ],
      },
      {
        type: 'products',
        title: 'Products for defense',
        items: [
          { slug: 'stardust-bittel', why: 'All-in-one C4I radio for teams, vehicles and HQ', image: '/media/stardust-bittel-military.webp', models: ['stardust-mil', 'bittel-mil'] },
          { slug: 'flipper', why: 'Bring your own radio: LOS to BLOS in one box', image: '/media/flipper-military.webp', models: ['flipper-mil'] },
        ],
      },
    ],
  },
  {
    slug: 'public-safety',
    name: 'Public Safety',
    menuText: 'Responders connected when towers go down',
    hero: {
      eyebrow: 'Solutions · Public Safety',
      title: 'Connectivity\nwhen the towers\ngo down',
      text: 'Track every responder and keep voice and text running through disasters, wildfires and search & rescue. No cellular network, no towers, no heavy equipment.',
      image: '/media/public-safety-hero-ai.webp',
      mobileFocus: '80% center', // phones: keep the responder on the roof in frame
      shade: 85,
      grid: 78,
      gridStyle: 'b',
    },
    blocks: [
      { type: 'proof', items: publicSafetyProof },
      {
        type: 'bullets',
        layout: 'row',
        eyebrow: 'The challenge',
        title: 'Every disaster breaks communications the same way',
        text: 'SATCOM on the move has barely developed in 20 years. Across wildfires, floods and earthquakes, responders hit the same wall.',
        items: [
          { icon: 'flame', title: 'Wildfires', points: ['Smoke and terrain block line-of-sight radio', 'Crews spread for miles with no cell coverage', 'Evacuation zones shift faster than comms can follow'] },
          { icon: 'droplet', title: 'Floods & hurricanes', points: ['Cell towers and power go down within hours', 'Washed-out roads cut teams off from dispatch', 'Dozens of incompatible agency radio systems'] },
          { icon: 'quake', title: 'Earthquakes', points: ['Infrastructure collapses without warning', 'Cellular networks overload or fail outright', 'Search teams work cut off inside unstable structures'] },
        ],
      },
      {
        type: 'compare',
        eyebrow: 'Today’s tools',
        title: 'Every tool depends on towers, sky or heavy gear',
        text: 'None of the three tools responders rely on delivers lightweight, reliable SATCOM on the move.',
        columns: [
          // stills rendered from the infographic builder (Devices: lmr, satphone; Space & base: sattrailer; stardust)
          { name: 'Land mobile radio', art: '/media/compare-lmr.png' },
          { name: 'Satellite phones', art: '/media/compare-satphone.png' },
          { name: 'Mobile repeaters', art: '/media/compare-repeater.png' },
          { name: 'Commcrete', art: '/media/compare-stardust.png', highlight: true },
        ],
        // DRAFT: criteria wording and 0–5 scores are ours, not the client's — needs Commcrete sign-off
        criteria: [
          { label: 'Size & weight', v: [4, 4, 1, 5], t: ['Handheld or desk unit', 'Handheld', 'Vehicle or trailer', 'Pocket-sized'] },
          { label: 'Mobility', v: [4, 2, 1, 5], t: ['Moves within tower range', 'Stop and point at the sky', 'At the halt only', 'Works on the move'] },
          { label: 'Reach', v: [2, 4, 2, 5], t: ['Tower range', 'Global, open sky', 'Local area', 'Global, even under cover'] },
          { label: 'Communication', short: 'Comm', v: [3, 2, 3, 5], t: ['Group voice, PTT', 'One-to-one voice', 'Relays local voice', 'PTT, text, files, SOS, tracking'] },
          { label: 'Setup time', v: [3, 4, 1, 5], t: ['Needs a working network', 'Minutes', 'Hours', 'Minutes'] },
          { label: 'Infrastructure', short: 'Infra', v: [1, 4, 2, 5], t: ['Towers, power, backhaul', 'Satellite network', 'Generators and masts', 'None on the ground'] },
        ],
      },
      {
        type: 'network',
        eyebrow: 'How it works',
        title: 'One satellite net for every team',
        text: 'Commanders, teams and single operators stay on one network beyond line of sight. The EOC sees every responder live.',
        nodes: [
          { label: 'Single operators', note: 'Stardust · Bittel · handheld Flipper' },
          { label: 'Commanders', note: 'Vehicle or helicopter, Flipper VTS-300' },
          { label: 'HQ / EOC', note: 'Live map, SOS, text and PTT' },
        ],
        caption: 'Teams keep using their UHF radios locally; a Flipper relays the group to the satellite net.',
        embed: 'public-safety-network.html',
      },
      {
        type: 'cards',
        eyebrow: 'Use cases',
        title: 'Built for the worst day',
        columns: 3,
        divided: true,
        items: [
          { icon: 'search', title: 'Search & rescue', text: 'Real-time coordination in canyons, forests and collapsed areas, with no search delays.' },
          { icon: 'flame', title: 'Wildfire', text: 'See where every crew is, kilometres into the forest where there is no cellular signal.' },
          { icon: 'droplet', title: 'Floods & hurricanes', text: 'Rapidly deployable communications when power and infrastructure are gone.' },
          { icon: 'link', title: 'Interagency coordination', text: 'Bridge incompatible agency radios over one satellite net with Flipper.' },
          { icon: 'shield', title: 'Law enforcement', text: 'Reliable voice and data for police units in remote areas and large operations.' },
          { icon: 'medical', title: 'Emergency medical teams', text: 'SOS and text from the field straight to dispatch, wherever the team is.' },
        ],
      },
      {
        type: 'mapgrid',
        title: 'See every responder, anywhere',
        text: 'Blue Force Tracking, SOS, text and push-to-talk over satellite, shown live in the command post or Emergency Operations Center.',
        cta: { label: 'Explore Stardust & Bittel', href: '/products/stardust-bittel' },
        embed: 'public-safety-city-top.html', // 3D scene from tools/infographic-builder.html; points below are the 2D fallback
        points: [
          { label: 'Team Alpha', x: 20, y: 28 },
          { label: 'Team Bravo', x: 70, y: 18 },
          { label: 'Engine 7', x: 36, y: 66 },
          { label: 'Medic 3', x: 80, y: 68 },
          { label: 'EOC', x: 52, y: 44, hub: true },
        ],
      },
      {
        type: 'products',
        title: 'Products for public safety',
        items: [
          { slug: 'stardust-bittel', why: 'Tracking, SOS, text and PTT on every responder', image: '/media/stardust-bittel-civilian.webp', models: ['stardust', 'bittel-civ'] },
          { slug: 'flipper', why: 'Connect the radios agencies already own over satellite', image: '/media/flipper-civilian.png', models: ['flipper'] },
        ],
      },
    ],
  },
  {
    slug: 'unmanned',
    name: 'Unmanned Systems',
    menuText: 'Resilient C2 for UAVs, UGVs and USVs',
    hero: {
      eyebrow: 'Solutions · Unmanned Systems',
      title: 'Resilient C2 for any unmanned platform',
      text: 'A satellite control path that keeps drones, robots and surface vessels under control when the primary datalink drops.',
      image: media('697b745fc4394f9c89da99d5_edbc9b2ae1ed91de54d9eeabe52c4cc6_05%20Periodic%20Tracking.jpg'),
    },
    blocks: [
      {
        type: 'cards',
        eyebrow: 'The challenge',
        title: 'An unmanned system is only as reliable as the link that controls it',
        columns: 3,
        numbered: true,
        items: [
          { title: 'Line of sight is lost', text: 'Mesh and radio datalinks drop the moment a vehicle dips behind terrain, under foliage or between buildings.', meta: 'Control lost under cover' },
          { title: 'Links are targeted', text: 'High-bandwidth links are easy to detect and are prime targets for jamming in contested environments.', meta: 'Control lost under EW' },
          { title: 'SATCOM doesn’t fit', text: 'Conventional terminals and antennas are too large and power-hungry for small UAVs and UGVs.', meta: 'No BLOS for small platforms' },
        ],
      },
      {
        type: 'cards',
        eyebrow: 'Our answer',
        title: 'Three pillars of resilient UxV C2',
        columns: 3,
        items: [
          { title: 'Non-line-of-sight lifeline', text: 'Up to 32 dB link budget keeps interactive control without a clear view of the sky, even while the vehicle maneuvers.', meta: 'Up to 32 dB' },
          { title: 'Resilient under EW', text: 'A discreet L-band narrowband path for telemetry, position reports and commands when other networks collapse.', meta: 'LPI · LPD · LPG' },
          { title: 'Low SWaP, simple failover', text: 'A palm-sized module or embedded chip, used as primary C2 or as the failover path that saves the asset.', meta: 'HORNET module & chipset' },
        ],
      },
      {
        type: 'flow',
        eyebrow: 'How it works',
        title: 'A second control path, over satellite',
        text: 'Telemetry and position flow up over satellite; commands flow down to one vehicle or a whole group. Every operator shares the same live picture.',
        nodes: [
          { label: 'UAV · UGV · USV', note: 'HORNET on board' },
          { label: 'L-band satellite', note: 'Commcrete SATCOM C2 path', accent: true },
          { label: 'Ground station / HQ', note: 'WinTAK / ATAK' },
          { label: 'Partner C2', note: 'Via API / SDK' },
        ],
        caption: 'The primary LOS or mesh datalink stays in place. HORNET takes over when it is lost under cover or jamming.',
      },
      {
        type: 'steps',
        eyebrow: 'Live today',
        title: 'Fly one drone. Or many.',
        text: 'Satellite drone control is already running inside WinTAK on Stardust.',
        items: [
          { title: 'All my drones on one map', text: 'Positions arrive over the satellite link, inside WinTAK.' },
          { title: 'Pick a drone, send it anywhere', text: 'Select it on the map, choose Go to, click the destination.' },
          { title: 'One command, several drones', text: 'Drag to select a group and send the same command to all.' },
        ],
      },
      {
        type: 'tags',
        eyebrow: 'Platforms',
        title: 'SATCOM for any platform',
        groups: [
          { title: 'Unmanned', items: ['Drones', 'Robots', 'Aircraft', 'Maritime', 'Vehicles'] },
          { title: 'Systems & sensors', items: ['Missiles', 'Weapon systems', 'Optics', 'Radars', 'Remote stations', 'Sensors'] },
        ],
      },
      {
        type: 'steps',
        eyebrow: 'For OEMs and integrators',
        title: 'From first call to embedded SATCOM',
        items: [
          { title: 'Technical deep-dive', text: 'Share HORNET interfaces, API / SDK and performance data. Select a target platform together.' },
          { title: 'Bench integration', text: 'Integrate the HORNET module with the platform and its C2 software.' },
          { title: 'Field demonstration', text: 'Beyond-line-of-sight control under cover and in contested conditions.' },
          { title: 'Embedded integration', text: 'Move from module to chipset for production platforms.' },
        ],
      },
      {
        type: 'products',
        title: 'Products for unmanned systems',
        items: [
          { slug: 'hornet', why: 'SATCOM module and chipset for any platform' },
          { slug: 'stardust-bittel', why: 'Ground-side C2 and the WinTAK drone-control demo' },
        ],
      },
      { type: 'proof', items: coreProof },
    ],
  },
];
