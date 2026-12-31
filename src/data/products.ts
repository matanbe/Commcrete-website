import { media } from './site';

/**
 * Product data. One entry = one product page (/products/<slug>).
 * Specs and copy come from the live /products page (Oct 2026) and the AUSA / FEMA /
 * Partnerships / Anduril decks. Every section on the page is optional: leave a field out
 * and its section is not rendered.
 */

export type Spec = [label: string, value: string];

export type Model = {
  id: string;
  name: string;
  type: string;
  description?: string;
  image?: string;
  drawing?: string;
  /** 3D model id (public/tools/models/catalog.js): replaces drawing/image with a live line drawing that turns real on hover */
  model3d?: string;
  fit?: number; // 3D model size in its box (default 0.72), to keep devices at a true scale side by side
  spec3d?: string; // 3D model in the spec-table header only (cards keep their drawing)
  specs: Spec[];
  datasheet?: string;
  /** Shown on its own, larger row below the main model grid */
  featured?: boolean;
};

export type Product = {
  slug: string;
  name: string;
  /** Big outlined words behind the hero renders */
  ghost: string[];
  series: string;
  tagline: string;
  heroImages: string[];
  /** Line drawings matching heroImages one-to-one (Explore banner hover swap) */
  heroWires?: string[];
  /** Realistic 3D-render stills for the Explore banner (match heroWires one-to-one) */
  exploreImages?: string[];
  /** 3D device ids (public/tools/bittel/devices.js) replacing heroImages one-to-one in the hero */
  heroModels?: string[];
  intro: [string, string];
  capabilities: { label: string; icon: IconName }[];
  stats?: { value: string; label: string }[];
  how?: {
    title: string;
    text: string;
    kind: 'channels' | 'flow' | 'steps' | 'embed';
    items: { label: string; note?: string }[];
    /** kind 'embed': exported infographic-builder scene under public/tools/ (it carries its own title/text) */
    embed?: string;
  };
  useCases?: { title: string; text: string; image: string; vertical?: string }[];
  modelsTitle?: string;
  models: Model[];
  software?: { name: string; text: string }[];
  datasheet?: string;
  appNotes?: string;
};

export type IconName =
  | 'file' | 'mic' | 'pin' | 'sos' | 'chat' | 'radio' | 'link' | 'shield' | 'chip' | 'api' | 'drone' | 'globe'
  | 'flame' | 'droplet' | 'quake' | 'search' | 'medical';

const FLIPPER_DS = '/media/flipper-datasheet.pdf';
const STARDUST_DS = '/media/stardust-datasheet.pdf';
const BITTEL_DS = '/media/bittel-datasheet.pdf';

const IMG = {
  snow: media('69158d4fefbd44da7d5be5a9_snow.webp'),
  swat: media('6981f69e6560bf65a9732d47_SWAT%202.jpg'),
  vehicle: media('6982f95f2f6064196beafe7d_1%202.jpg'),
  bft: media('697b745fc4394f9c89da99d5_edbc9b2ae1ed91de54d9eeabe52c4cc6_05%20Periodic%20Tracking.jpg'),
  sos: media('697b7460239e6c1fc3107507_21ff2f1a0fcdb7b46a3710e89c7b91e5_SOS1.jpg'),
  ptt: media('697b745f60e5ab73b75a8ca6_dd777d6d9de952484445e5c4e8c9a2d4_PTT.jpg'),
};

export const products: Product[] = [
  {
    slug: 'stardust-bittel',
    name: 'Stardust & Bittel',
    ghost: ['Stardust', '& Bittel'],
    series: 'Stardust SD Series & Bittel',
    tagline: 'All-in-one SATCOM C4I Multi‑channel satellite radio.',
    heroImages: ['/media/stardust-sd100-civilian-alpha.png', '/media/bittel-civilian-alpha.png'],
    heroWires: ['/media/wire/sd-100.svg', '/media/wire/bt-100.svg'],
    exploreImages: ['/media/explore-stardust.webp', '/media/explore-bittel.webp'],
    heroModels: ['stardust', 'bittel-civ'],
    intro: [
      'The first-ever stand-alone, multi-channel satellite radio. This compact, low-SWaP C4I device integrates every C4I function and runs them simultaneously over a single satellite channel, with an exceptional link budget of 22–32 dB.',
      'Stardust covers every echelon: handheld for the dismounted operator, mobile for vehicles and an HQ version for command posts. Bittel is its on-body sibling: a multipurpose L-band communicator for tactical and premium mobile users, driven from an Android or iOS app.',
    ],
    capabilities: [
      { label: 'File Transfer', icon: 'file' },
      { label: 'Voice PTT', icon: 'mic' },
      { label: 'Blue Force Tracking', icon: 'pin' },
      { label: 'SOS mode', icon: 'sos' },
      { label: 'Text messages', icon: 'chat' },
    ],
    stats: [
      { value: '22–32 dB', label: 'Link budget' },
      { value: '3', label: 'Channels in one 25 kHz carrier' },
      { value: '160 g', label: 'SD-100 device weight' },
      { value: '×22', label: 'Lighter than a typical high-SWaP setup' },
    ],
    how: {
      title: 'Three channels, one satellite carrier',
      text: 'Each function runs on its own 8 kHz channel inside a single 25 kHz carrier, so an SOS or a position report gets through even when voice traffic is heavy.',
      kind: 'channels',
      items: [
        { label: 'F1', note: 'SOS' },
        { label: 'F2', note: 'Blue Force Tracking' },
        { label: 'F3', note: 'PTT · Text · Data' },
      ],
    },
    useCases: [
      { title: 'Military & Government', text: 'Low-signature tracking, messaging and voice for dismounted teams and vehicles operating beyond line of sight.', image: '/media/stardust-military-gov.webp', vertical: 'defense' },
      { title: 'Search & Rescue SATCOM', text: 'Rescue teams stay tracked and reachable deep in forests, canyons and collapsed areas, with no cellular signal and no towers.', image: '/media/stardust-search-rescue.webp', vertical: 'public-safety' },
      { title: 'Emergency Response / Public Safety', text: 'The command post sees every responder live on the map and keeps text and push-to-talk running when local networks are down.', image: '/media/stardust-emergency-response.jpg', vertical: 'public-safety' },
    ],
    modelsTitle: 'Stardust SD Series & Bittel',
    models: [
      {
        id: 'bt-100', model3d: 'bittel-civ', fit: 0.64, name: 'Bittel BT-100', type: 'Handheld (On-body)',
        description: 'Multipurpose L-band communicator for SOS, asset tracking, text and voice PTT. Easy to carry and run from an Android or iOS app.',
        image: media('69d4241415621ec80adf2a4e_Bittel%203.1%20with%20alpha.png'),
        drawing: '/media/bt-100-outline.svg',
        datasheet: BITTEL_DS,
        specs: [
          ['Op. temperature', '−20°C – 60°C'], ['Power', 'Internal'], ['Antenna', 'Internal'], ['Wireless interface', 'BLE + ATAK'],
          ['Type', 'Handheld'], ['IP rating', 'IP67'], ['Dimensions', '99 × 60 × 21 mm'], ['Weight', '200 g'],
        ],
      },
      {
        id: 'sd-100', model3d: 'stardust', name: 'SD-100', type: 'Handheld (On-body)',
        description: 'Fully autonomous 2-way radio in L-band. SOS, BFT, text, voice PTT and file transfer. Omni-directional antenna for comms-on-the-walk.',
        image: media('689b585367ce6e2096a43d1d_3b4a5414c0703a964e1a358cbb88d288_sd_100%20with%20alpha.png'),
        drawing: '/media/sd-100-outline.svg',
        datasheet: STARDUST_DS,
        specs: [
          ['Op. temperature', '−30°C – 60°C'], ['Power', 'Internal'], ['Antenna', 'Passive'], ['Wireless interface', 'BLE + ATAK'],
          ['Type', 'Handheld'], ['IP rating', 'IP67'], ['Dimensions', '96 × 59 × 15 mm'], ['Weight', '160 g device + 100 g antenna'],
          ['Interface', 'BLE + serial cable + tactical'], ['Applications', 'ATAK plugin, Commcrete C4I apps for PC & Android'],
        ],
      },
      {
        id: 'sd-200', model3d: 'sd-200', name: 'SD-200', type: 'Mobile (Vehicles)',
        description: 'The same radio for moving platforms, with wide voltage range and an omni-directional mobile antenna for comms-on-the-move.',
        image: '/media/stardust-sd200-top.webp',
        drawing: '/media/sd-200-outline-top.svg',
        datasheet: STARDUST_DS,
        specs: [
          ['Op. temperature', '−30°C – 60°C'], ['Power', '9–48 V'], ['Antenna', 'Active'], ['Wireless interface', 'BLE + ATAK'],
          ['Type', 'Platform (land, sea, air)'], ['IP rating', 'IP67'], ['Dimensions', '145 × 100 × 43 mm'], ['Weight', '760 g device + 200 g antenna'],
          ['Interface', 'BLE + serial cable + tactical'], ['Applications', 'ATAK plugin, Commcrete C4I apps for PC & Android'],
        ],
      },
      {
        id: 'afe-301', model3d: 'afe-301', name: 'AFE-301', type: 'HQ Active Front End',
        description: 'Full-duplex active front end for the SD-301. Allows wide deployment and directional passive antennas for better HQ performance.',
        image: media('6982093306178eb7b0b3a797_sd_301%20FE-image.png'),
        drawing: '/media/afe-301-outline.svg',
        datasheet: STARDUST_DS,
        specs: [
          ['Op. temperature', '−30°C – 60°C'], ['Power', 'DC over RF'], ['Antenna', 'Passive'], ['IP rating', 'IP67'], ['Dimensions', '165 × 115 × 35 mm'], ['Weight', '750 g'],
        ],
      },
      {
        id: 'sd-301', model3d: 'sd-301', name: 'SD-301', type: 'HQ',
        description: 'For command and control posts: multi-carrier, full-duplex support that takes Stardust network efficiency to its top.',
        image: '/media/sd-301-iso.webp',
        drawing: '/media/sd-301-iso-outline.png',
        datasheet: STARDUST_DS,
        featured: true,
        specs: [
          ['Op. temperature', '−30°C – 60°C'], ['Power', '12 V'], ['Antenna', 'Passive (FE-301)'], ['Interface', 'Ethernet'],
          ['Type', 'HQ'], ['Dimensions', '482 × 250 × 44 mm'], ['Weight', '1,650 g'],
        ],
      },
    ],
    software: [
      { name: 'C4I PRO', text: 'Commcrete’s command app for PC and Android: map, tracking, messaging and PTT.' },
      { name: 'WinTAK / TAKX', text: 'Plugin that brings satellite positions and messages into the TAK picture.' },
      { name: 'ATAK', text: 'Bittel runs from a phone app on Android and iOS.' },
    ],
    datasheet: STARDUST_DS,
    appNotes: media('6a58b521ab8075834d13516f_Bittel%20%26%20Stardust%20Application%20Notes-26.pdf'),
  },
  {
    slug: 'flipper',
    name: 'Flipper',
    ghost: ['Flipper'],
    series: 'Flipper TS Series',
    tagline: 'Turns any line-of-sight radio into beyond-line-of-sight SATCOM.',
    heroImages: ['/media/flipper-hero.png'],
    heroWires: ['/media/wire/hts-100.svg'],
    exploreImages: ['/media/explore-flipper.webp'],
    heroModels: ['flipper'],
    intro: [
      'Ultra-compact frequency converter that bridges tactical radios and satellite links. It converts multi-band PTT radio frequencies (50–950 MHz) to L-band and keeps the radio’s full functionality, crypto and waveform.',
      'Supports all common constant-envelope waveforms: FM, P25, TETRA, DMR, dPMR, NXDN, 12K & 16K CVSD, ANDVT and more. Handheld for the dismounted operator, mobile for land, sea and air platforms, and an HQ version for long-distance deployment.',
    ],
    capabilities: [
      { label: 'Any radio', icon: 'radio' },
      { label: 'Any waveform', icon: 'link' },
      { label: 'Keeps crypto', icon: 'shield' },
      { label: 'One-to-many network', icon: 'globe' },
      { label: 'Voice PTT', icon: 'mic' },
    ],
    stats: [
      { value: '50–950 MHz', label: 'Radio input band' },
      { value: 'Up to 18 dB', label: 'Link budget' },
      { value: '250 ms', label: 'End-to-end latency' },
      { value: '8', label: 'Waveforms supported, and more' },
    ],
    how: {
      title: 'Your radio,\nnow over satellite',
      text: 'Flipper connects the team’s own V/UHF radio to L-band tactical services on GEO satellites, for voice and data. Operators keep the radio they trained on; the link now reaches beyond line of sight.',
      kind: 'embed',
      embed: 'flipper-concept.html',
      items: [
        { label: 'Tactical radio', note: 'V/UHF · PTT' },
        { label: 'Flipper', note: 'HTS on foot · VTS / MTS / ATS on platforms' },
        { label: 'GEO satellite', note: 'L-band' },
        { label: 'Another Flipper team', note: 'Radio to radio, beyond line of sight' },
      ],
    },
    useCases: [
      { title: 'Disaster response', text: 'Agencies keep the radios they already use and connect them over satellite when towers and repeaters are down.', image: '/media/flipper-disaster-response.webp', pos: '85% center', vertical: 'public-safety' },
      { title: 'Search & rescue', text: 'Teams in canyons, forests and flooded disaster zones stay connected to command through their own radios.', image: '/media/flipper-search-rescue.webp', vertical: 'public-safety' },
    ],
    modelsTitle: 'Flipper TS Series',
    models: [
      { id: 'hts-100', model3d: 'flipper', name: 'HTS-100', type: 'Handheld (On-body)', description: 'For dismounted operators and first responders. Ultra-low SWaP.', image: media('6776af14b30c97c91fdcb98a_hts_100%20.png'), drawing: '/media/hts-100-outline.svg', datasheet: FLIPPER_DS,
        specs: [['Op. temperature', '−30°C – 60°C'], ['Power', '6–14 V'], ['Antenna', 'Passive'], ['Band support', '50–950 MHz'], ['Dimensions', '96 × 59 × 14 mm'], ['Weight', '130 g']] },
      { id: 'vts-300', model3d: 'vts-300', name: 'VTS-300', type: 'Mobile (Vehicle)', description: 'For moving platforms, with an omni-directional mobile antenna for real comms-on-the-move.', image: media('6774ecc6372116ea34e1e27b_vts_300%20with%20alpha.png'), drawing: '/media/vts-300-outline.svg', datasheet: FLIPPER_DS,
        specs: [['Op. temperature', '−30°C – 60°C'], ['Power', '9–48 V'], ['Antenna', 'Active'], ['Band support', '50–950 MHz'], ['Dimensions', '150 × 145 × 43 mm'], ['Weight', '950 g']] },
      { id: 'vts-301', model3d: 'vts-301', name: 'VTS-301', type: 'HQ', description: 'Extended deployment up to 350 m from the antenna and a higher satellite link margin.', image: media('6774ecc68d6685452ce6d0b0_vts_301%20with%20alpha.png'), drawing: '/media/vts-301-outline.svg', datasheet: FLIPPER_DS,
        specs: [['Op. temperature', '−30°C – 60°C'], ['Power', '9–48 V'], ['Antenna', 'Directional'], ['Band support', '50–950 MHz'], ['Dimensions', '150 × 145 × 43 mm']] },
      { id: 'mts-400', model3d: 'mts-400', name: 'MTS-400', type: 'Maritime (Vessels)', description: 'Immersion and salt-water protection for the marine environment.', image: media('6774ecc5d2e80a786f855319_mts_400%20with%20alpha.png'), drawing: '/media/mts-400-outline.svg', datasheet: FLIPPER_DS,
        specs: [['Op. temperature', '−30°C – 60°C'], ['Power', '9–48 V'], ['Antenna', 'Active'], ['Band support', '50–950 MHz'], ['Dimensions', '150 × 145 × 43 mm']] },
      { id: 'ats-500', model3d: 'ats-500', name: 'ATS-500', type: 'Aeronautical (Aircraft)', description: 'For avionics, with an omni-directional antenna (passive with the FE-300 front end).', image: media('6774ecc5b3fb42e0aa8dd7e1_ats_500%20with%20alpha.png'), drawing: '/media/ats-500-outline.svg', datasheet: FLIPPER_DS,
        specs: [['Op. temperature', '−30°C – 60°C'], ['Power', '9–48 V'], ['Antenna', 'Passive'], ['Band support', '50–950 MHz'], ['Dimensions', '150 × 145 × 43 mm']] },
      { id: 'ats-502', model3d: 'ats-502', name: 'FE-300', type: 'Active Front End', description: 'Active RF front end for extended deployments and any L-band passive antenna.', image: '/media/wf/fe-300.png', drawing: '/media/ats-502-outline.svg', datasheet: FLIPPER_DS,
        specs: [['Op. temperature', '−30°C – 60°C'], ['Power', 'By Flipper unit'], ['Front end', 'Active'], ['Band support', '50–950 MHz'], ['Dimensions', '115 × 100 × 40 mm']] },
    ],
    datasheet: FLIPPER_DS,
    appNotes: media('6a58b5211a88163997c19be8_Flipper%20Application%20Notes-26.pdf'),
  },
  {
    slug: 'hornet',
    name: 'Hornet',
    ghost: ['Hornet'],
    series: 'HORNET · SATCOM for any platform',
    tagline: 'A satellite control path for drones, robots and any unmanned platform.',
    heroImages: [],
    intro: [
      'HORNET connects to any platform, including drones, robots, missiles, weapon systems and optics, and gives it continuous, robust satellite communication. It comes as a palm-sized module or an embedded chipset.',
      'Built on the same L-band technology already fielded in Flipper and Stardust: up to 32 dB link budget, LPI / LPD / LPG, jamming resistance and no antenna pointing. Use it as primary C2 for discreet platforms, or as the failover path that saves the asset.',
    ],
    capabilities: [
      { label: 'Telemetry & position', icon: 'pin' },
      { label: 'Commands', icon: 'drone' },
      { label: 'Plug & play', icon: 'chip' },
      { label: 'API / SDK', icon: 'api' },
      { label: 'LPI · LPD · LPG', icon: 'shield' },
    ],
    stats: [
      { value: 'Up to 32 dB', label: 'Link budget' },
      { value: 'L-band', label: 'Narrowband, no pointing' },
      { value: '13+', label: 'Platform types' },
      { value: 'WinTAK', label: 'Satellite drone control, demonstrated' },
    ],
    how: {
      title: 'Connect, integrate, on SATCOM',
      text: 'HORNET adds a satellite control path that keeps working when the primary datalink drops under cover or under jamming.',
      kind: 'steps',
      items: [
        { label: 'Connect HORNET', note: 'Module on the platform, or chipset in production units' },
        { label: 'Integrate the API / SDK', note: 'With the platform and its C2 software' },
        { label: 'On SATCOM', note: 'Telemetry up, commands down, one vehicle or a whole group' },
      ],
    },
    useCases: [
      { title: 'Drones & UAVs', text: 'Keep control when the drone dips behind terrain or the mesh link is jammed. Fly one drone or a whole group from the same map.', image: IMG.bft, vertical: 'unmanned' },
      { title: 'Ground robots', text: 'UGVs stay controllable between buildings and under cover, where line-of-sight datalinks drop.', image: IMG.vehicle, vertical: 'unmanned' },
      { title: 'Remote stations & sensors', text: 'Unattended sensors, radars and optics report over satellite with no ground infrastructure.', image: IMG.snow, vertical: 'unmanned' },
    ],
    modelsTitle: 'HORNET',
    models: [
      { id: 'hornet-module', name: 'HORNET module', type: 'Palm-sized module', description: 'Drop-in SATCOM for prototypes and fielded platforms.', specs: [] },
      { id: 'hornet-chip', name: 'HORNET chipset', type: 'Embedded chipset', description: 'For production platforms that need SATCOM built in.', specs: [] },
    ],
    software: [
      { name: 'API / SDK', text: 'Integrate HORNET with your platform and your own C2 software.' },
      { name: 'WinTAK / ATAK', text: 'Satellite drone control already running inside WinTAK.' },
    ],
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug)!;
