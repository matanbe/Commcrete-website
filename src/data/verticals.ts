import { media } from './site';

/**
 * Solutions pages, one per vertical (/solutions/<slug>).
 * A page is a list of blocks. Each block type maps to one component in
 * src/components/blocks, the same shape Storyblok "bloks" will take later.
 * Draft copy written from the AUSA, FEMA, Partnerships and Anduril decks (Oct 2026).
 */

type Card = { title: string; text: string; meta?: string };

export type Block =
  | { type: 'tags'; eyebrow?: string; title: string; text?: string; groups: { title: string; items: string[] }[] }
  | { type: 'cards'; eyebrow?: string; title: string; text?: string; columns?: 2 | 3; numbered?: boolean; items: Card[] }
  | { type: 'timeline'; eyebrow?: string; title: string; text?: string; items: { year: string; title: string; points: string[] }[] }
  | { type: 'compare'; eyebrow?: string; title: string; text?: string; columns: { name: string; sub: string; points: string[]; highlight?: boolean }[] }
  | { type: 'flow'; eyebrow?: string; title: string; text?: string; nodes: { label: string; note?: string; accent?: boolean }[]; caption?: string }
  | { type: 'steps'; eyebrow?: string; title: string; text?: string; items: Card[] }
  | { type: 'products'; title: string; items: { slug: string; why: string }[] }
  | { type: 'proof'; items: { value: string; label: string }[] }
  | { type: 'banner'; title: string; text: string; image: string; cta?: { label: string; href: string } };

export type Vertical = {
  slug: string;
  name: string;
  menuText: string;
  hero: { eyebrow: string; title: string; text: string; image: string };
  blocks: Block[];
};

const IMG = {
  snow: media('69158d4fefbd44da7d5be5a9_snow.webp'),
  swat: media('6981f69e6560bf65a9732d47_SWAT%202.jpg'),
  vehicle: media('6982f95f2f6064196beafe7d_1%202.jpg'),
};

const coreProof = [
  { value: 'TRL 9', label: 'Combat proven, deployed in theater today' },
  { value: '20+', label: 'Contested arenas worldwide' },
  { value: 'Up to 32 dB', label: 'Link budget, over 10× the margin' },
  { value: 'Patented', label: 'Hardware and software, FCC & CE' },
];

export const verticals: Vertical[] = [
  {
    slug: 'defense',
    name: 'Defense',
    menuText: 'Tactical SATCOM for every echelon',
    hero: {
      eyebrow: 'Solutions · Defense',
      title: 'SATCOM that keeps up with the mission',
      text: 'Beyond-line-of-sight voice, data and tracking for dismounted teams, vehicles and HQ: on the move, under cover and under electronic attack.',
      image: IMG.vehicle,
    },
    blocks: [
      {
        type: 'tags',
        eyebrow: 'The challenge',
        title: 'Traditional SATCOM was not built for the tactical edge',
        text: '21st-century operations need reliable, beyond-line-of-sight communications on every platform. Legacy SATCOM breaks in both modes troops actually use.',
        groups: [
          { title: 'On the move', items: ['Mobility limitations', 'Fragile links', 'Bad weather', 'High SWaP'] },
          { title: 'At the halt', items: ['Complex infrastructure', 'Server dependencies', 'Long setup time', 'Very large equipment'] },
        ],
      },
      {
        type: 'cards',
        eyebrow: 'What changes',
        title: 'Removing the limits of traditional SATCOM',
        columns: 3,
        items: [
          { title: 'Link budget up to 32 dB', text: 'More than 10× the margin of conventional terminals. Works under foliage, between buildings and in bad weather.' },
          { title: 'Low SWaP', text: 'Handheld devices and tiny chipsets instead of heavy terminals and vehicles full of equipment.' },
          { title: 'No infrastructure', text: 'Direct satellite communication. No servers, no repeaters, no long setup.' },
          { title: 'LPI · LPD · LPG', text: 'Low probability of intercept, detection and geolocation. The best signal is the one they never find.' },
          { title: 'EW resilient', text: 'Narrowband L-band links that resist jamming and interference in contested environments.' },
          { title: 'Built for the field', text: 'Operating range from −30 °C to 60 °C, IP67 handhelds and wide voltage range for vehicles.' },
        ],
      },
      {
        type: 'flow',
        eyebrow: 'How it works',
        title: 'One satellite network, every echelon',
        text: 'Every node talks over the same L-band satellite net: tracking, text, files and push-to-talk from the dismounted soldier up to HQ.',
        nodes: [
          { label: 'Dismounted', note: 'Stardust SD-100 · Flipper HTS-100' },
          { label: 'Vehicles', note: 'Stardust SD-200 · Flipper VTS-300' },
          { label: 'L-band satellite', note: 'GEO · global coverage', accent: true },
          { label: 'HQ', note: 'Stardust SD-301 · Flipper VTS-301' },
        ],
        caption: 'Long Sleeve extends command and control range for HQ over the IP network.',
      },
      {
        type: 'cards',
        eyebrow: 'Use cases',
        title: 'Where defense teams use it',
        columns: 3,
        items: [
          { title: 'Blue Force Tracking', text: 'Live positions of every team and vehicle on one map, over satellite, inside ATAK or WinTAK.' },
          { title: 'Convoys & SATCOM on the move', text: 'Continuous connectivity for vehicles, convoys and maneuvering forces.' },
          { title: 'Combat search & rescue', text: 'Locate and talk to isolated personnel in obstructed terrain, with airframe integration.' },
          { title: 'Special operations', text: 'Low-signature, resilient voice and data for high-risk missions.' },
          { title: 'Existing radio fleets', text: 'Flipper turns the radios units already carry into BLOS radios, keeping crypto and waveform.' },
          { title: 'Unmanned platform C2', text: 'A satellite control path for drones and robots when the datalink drops.', meta: 'unmanned' },
        ],
      },
      {
        type: 'products',
        title: 'Products for defense',
        items: [
          { slug: 'stardust-bittel', why: 'All-in-one C4I radio for teams, vehicles and HQ' },
          { slug: 'flipper', why: 'Bring your own radio: LOS to BLOS in one box' },
          { slug: 'hornet', why: 'SATCOM module for unmanned platforms' },
        ],
      },
      { type: 'proof', items: [{ value: 'NATO', label: 'Selected tactical SATCOM provider · 5 sites, 2 continents' }, ...coreProof.slice(0, 3)] },
    ],
  },
  {
    slug: 'public-safety',
    name: 'Public Safety',
    menuText: 'Responders connected when towers go down',
    hero: {
      eyebrow: 'Solutions · Public Safety',
      title: 'Connectivity when the towers go down',
      text: 'Track every responder and keep voice and text running through disasters, wildfires and search & rescue. No cellular network, no towers, no heavy equipment.',
      image: IMG.snow,
    },
    blocks: [
      {
        type: 'timeline',
        eyebrow: 'The challenge',
        title: 'Disasters keep breaking communications',
        text: 'SATCOM on the move has barely developed in 20 years. Every major disaster repeats the same failures.',
        items: [
          { year: '2005', title: 'Hurricane Katrina', points: ['1,000+ cell sites knocked out', 'Incompatible responder radios', 'Runners relayed messages'] },
          { year: '2017', title: 'Hurricane Maria', points: ['95% of cell sites down', 'No cell service in 48 towns', 'No way to call for help'] },
          { year: '2025', title: 'Southern California fires', points: ['Infrastructure destroyed', 'Smoke and ash masked SATCOM', 'On-the-move limitations'] },
          { year: '2025', title: 'Texas Hill Country floods', points: ['60+ separate radio systems', 'Outdated flood warnings', 'Rural coverage gaps'] },
        ],
      },
      {
        type: 'compare',
        eyebrow: 'Today’s tools',
        title: 'Every tool depends on towers, sky or heavy gear',
        text: 'None of the three tools responders rely on delivers lightweight, reliable SATCOM on the move.',
        columns: [
          { name: 'Land mobile radio', sub: 'UHF / VHF · P25 · TETRA', points: ['Depends on towers, power and backhaul', 'Gaps in rugged or remote terrain', 'Agency systems often don’t interoperate'] },
          { name: 'Satellite phones', sub: 'Handheld SATCOM', points: ['Needs a clear view of the sky', 'Mostly one-to-one voice, little data', 'Not linked to radio networks or dispatch'] },
          { name: 'Mobile repeaters', sub: 'Vehicle or trailer stations', points: ['Large equipment, vehicles and power', 'Hours to deploy and configure', 'Works at the halt, not on the move'] },
          { name: 'Commcrete', sub: 'L-band SATCOM on the move', highlight: true, points: ['Works under cover, up to 32 dB link budget', 'Tracking, SOS, text, files and PTT', 'Pocket-sized, ready in minutes'] },
        ],
      },
      {
        type: 'flow',
        eyebrow: 'How it works',
        title: 'One satellite net for every team',
        text: 'Commanders, teams and single operators stay on one network beyond line of sight. The EOC sees every responder live.',
        nodes: [
          { label: 'Single operators', note: 'Stardust · Bittel · handheld Flipper' },
          { label: 'Commanders', note: 'Vehicle or helicopter, Flipper VTS-300' },
          { label: 'L-band satellite', note: 'No towers needed', accent: true },
          { label: 'HQ / EOC', note: 'Live map, SOS, text and PTT' },
        ],
        caption: 'Teams keep using their UHF radios locally; a Flipper relays the group to the satellite net.',
      },
      {
        type: 'cards',
        eyebrow: 'Use cases',
        title: 'Built for the worst day',
        columns: 3,
        items: [
          { title: 'Search & rescue', text: 'Real-time coordination in canyons, forests and collapsed areas, with no search delays.' },
          { title: 'Wildfire', text: 'See where every crew is, kilometres into the forest where there is no cellular signal.' },
          { title: 'Floods & hurricanes', text: 'Rapidly deployable communications when power and infrastructure are gone.' },
          { title: 'Interagency coordination', text: 'Bridge incompatible agency radios over one satellite net with Flipper.' },
          { title: 'Law enforcement', text: 'Reliable voice and data for police units in remote areas and large operations.' },
          { title: 'Emergency medical teams', text: 'SOS and text from the field straight to dispatch, wherever the team is.' },
        ],
      },
      {
        type: 'banner',
        title: 'See every responder, anywhere',
        text: 'Blue Force Tracking, SOS, text and push-to-talk over satellite, shown live in the command post or Emergency Operations Center.',
        image: IMG.swat,
        cta: { label: 'Explore Stardust & Bittel', href: '/products/stardust-bittel' },
      },
      {
        type: 'products',
        title: 'Products for public safety',
        items: [
          { slug: 'stardust-bittel', why: 'Tracking, SOS, text and PTT on every responder' },
          { slug: 'flipper', why: 'Connect the radios agencies already own over satellite' },
        ],
      },
      { type: 'proof', items: coreProof },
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
