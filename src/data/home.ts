import { media } from './site';

export const hero = {
  title: 'A new class of tactical SATCOM for critical missions',
  text: 'Resilient voice and data satellite connectivity solutions for on-the-move teams that can’t stop or wait.',
  primary: { label: 'Contact us', href: '/contact' },
};

// Homepage hero scenes — exported from the infographic builder (presets "Homepage – …").
// Copy approved by the client (may still change).
export const heroScenes = [
  { name: 'Defense', embed: 'homepage-defense.html', shift: 100, text: 'From the dismounted soldier to HQ, every echelon on one encrypted satellite net.' },
  { name: 'Public safety', embed: 'homepage-public-safety.html', shift: 100, text: 'When towers and power go down, every responder stays on one channel.' },
  { name: 'Search & rescue', embed: 'homepage-search-and-rescue.html', text: 'Air and ground teams search remote terrain as one network, far from any coverage.' },
];

export const showreel = {
  video: 'https://storage.googleapis.com/commcrete_media/Commcrete_NOT%20TITLES.mp4',
  poster: media('6982f95f2f6064196beafe7d_1%202.jpg'),
  youtubeId: 'CBAqqmCNpN8',
};

export const problem = {
  // 3D scene of the traditional setup (builder preset "Limits – triangle"); one sentence placed by each problem area
  scene: '/tools/limits-triangle.html',
  // ids = scene items that sink away when this line is struck; target = the icon the orange leader line runs to; devices = scene items shown at the end
  devices: ['bit', 'sd', 'flip'],
  lines: [
    { key: 'sky', icon: 'nosignal', ids: ['cloud1', 'cloud2', 'cloud3', 'cloud4', 'ubem9y', 'cjgm9y'], text: 'Clear sky dependencies, bad weather and fragile links', pos: { left: '61%', top: '33%' }, target: { link: 'ucjrm8-ubem9y', at: 0.9 } },
    { key: 'infra', icon: 'wrench', ids: ['ucjrm8'], text: 'Never-ending installs, complex infrastructure and heavy deployments', pos: { left: '3%', top: '56%' }, target: { id: 'ucjrm8', local: [0.75, 3.6, 0] } },
    { key: 'deps', icon: 'warn', ids: ['racks', 'gs'], text: 'Server dependencies and termination protocol dependencies', pos: { left: '80%', top: '44%' }, target: { id: 'racks', local: [0, 3.4, 0] } },
  ],
  video: 'https://storage.googleapis.com/commcrete_media/Globe-main_1.mp4',
  highlight: 'Removing',
  title: 'the limits of traditional SATCOM',
  tags: [
    'Clear sky dependencies',
    'Fragile links',
    'Bad weather',
    'Never-ending installs',
    'Complex infrastructure',
    'Heavy deployments',
    'Server dependencies',
    'Termination protocol dependencies',
  ],
};

export const intro = {
  lead: 'Commcrete’s technology leverages GEO satellites to provide a next-generation SATCOM standard, eliminating legacy constraints and enabling superior performance in demanding environments.',
  text: 'High-end, low-SWaP SATCOM-on-the-move delivering secure voice and data for mission-critical operations, designed for teams in motion in denied, obstructed, and high-friction environments, <strong>when it matters most</strong>.',
  benefits: [
    { title: 'Optimized narrowband applications', note: '(voice, data, tracking)', icon: 'map' },
    { title: 'Jamming and EW resilience', note: '(low probability to intercept / detect / geo-locate)', icon: 'jam' },
    { title: 'Strong signal penetration - up to 32dB', note: '(performs in dense environments)', icon: 'wifi' },
    { title: 'All weather resilience', note: '(-30°C - 60°C)', icon: 'cloud' },
    { title: 'Maximized energy efficiency', note: '(ultra low SWaP)', icon: 'battery' },
  ] as { title: string; note: string; icon: 'map' | 'jam' | 'wifi' | 'cloud' | 'battery' }[],
};

export const products = {
  title: 'Our Products',
  // the live site's paragraph, split in two for the 50-50 layout
  text: [
    'Our flagship products - Flipper, Bittel, and Stardust - are transforming critical satellite communications. From converting traditional radio systems into real-time, satellite-connected networks to enabling fully independent satellite-based C4I systems in a compact form factor.',
    'Each solution ensures seamless voice and data connectivity, even in the most remote or hostile environments, eliminating dependency on ground-based infrastructure.',
  ],
  cta: { label: 'View all products', href: '/products' },
  items: [
    { name: 'Flipper', tagline: 'Universal Radio-to-SATCOM Converter', href: '/products/flipper', model: 'flipper-mil', image: '/media/flipper-hero.png', video: 'https://streetlight.s3.eu-north-1.amazonaws.com/01.+Flipper.mp4' },
    { name: 'Bittel', tagline: 'All-in-one SATCOM C4I-Multipurpose', href: '/products/stardust-bittel', model: 'bittel-mil', image: '/media/bittel-civilian-alpha.png', video: 'https://streetlight.s3.eu-north-1.amazonaws.com/Bittle1.mp4' },
    { name: 'Stardust', tagline: 'All-in-one SATCOM C4I-Tactical Edition', href: '/products/stardust-bittel', model: 'stardust-mil', image: '/media/stardust-sd100-civilian-alpha.png', video: 'https://streetlight.s3.eu-north-1.amazonaws.com/02.+Stardust_1.mp4' },
  ],
};

export const useCases = {
  title: 'Use Cases',
  items: [
    { title: 'SATCOM on-the-Move', text: 'Continuous connectivity for vehicles, convoys, and maneuvering forces', icon: '697b2ea67e23d3151034c656_small-Icon%2004.svg' },
    { title: 'Tactical Battlefield Comms', text: 'Deployable SATCOM for mobile units operating beyond line of sight', icon: '697b2ea6b2f0ad90e12fe23f_small-Icon%2008.svg' },
    { title: 'Public Safety & Responders', text: 'Reliable voice and data for police, fire, and emergency medical teams', icon: '697b2ea6084538a863630db8_small-Icon%2006.svg' },
    { title: 'Special Operations', text: 'Low-signature, resilient SATCOM for high-risk missions', icon: '697b2ea6cfc7c0ffb45f8169_small-Icon%2007.svg' },
    { title: 'Search & Rescue (SAR)', text: 'Real-time coordination without search delays in obstructed terrain', icon: '697b2ea6f952b10eb3512d43_small-Icon%2005.svg' },
    { title: 'Disaster Response', text: 'Rapidly deployable communications when infrastructure is unavailable', icon: '697b2ea6574d5880309070f4_small-Icon%2003.svg' },
    { title: 'Unmanned Platform C2', soon: true, text: 'Secure SATCOM for remote C2 of unmanned platforms in all domains', icon: '697b2ea6d06c5b5b2502ef69_small-Icon%2002.svg' },
    { title: 'Asset Management', soon: true, text: 'Secure SATCOM for remote control and monitoring of critical assets', icon: '697b2ea62b66fc9386e3c42e_small-Icon%2001.svg' },
  ].map((u) => ({ ...u, icon: media(u.icon) })),
};

export const whoWeServe = {
  eyebrow: 'Who We Serve',
  items: [
    { title: 'Government', clients: ['Defense ministries', 'Homeland security', 'Strategic infrastructure'] },
    { title: 'Defense', clients: ['Defense industry', 'Tactical edge users', 'Unmanned platforms'] },
    { title: 'Public Safety', clients: ['First responders', 'Law enforcement', 'Search and rescue'] },
  ],
};

export const appTabs = {
  title: 'Stardust & Bittel app',
  subtitle: 'For PC and Android',
  // text: approved by the client
  // Video 1 / Video 2: placeholder names and text until Matan decides how to use them
  videos: [
    { label: 'Video 1', icon: 'drone' as const, text: 'Placeholder: C2 for unmanned platforms over satellite.', image: '/media/video/video-1.jpg', video: '/media/video/video-1.mp4' },
    { label: 'Video 2', icon: 'radio' as const, text: 'Placeholder: Stardust C4I in action.', image: '/media/video/video-2.jpg', video: '/media/video/video-2.mp4' },
  ],
  tabs: [
    { label: 'SOS - Emergency Signal', icon: 'sos' as const, text: 'One press sends an emergency alert with position to every team and to command.', image: '697b7460239e6c1fc3107507_21ff2f1a0fcdb7b46a3710e89c7b91e5_SOS1.jpg' },
    { label: 'Blue Force Tracking', icon: 'pin' as const, text: 'See every unit on the map, updated over satellite as they move.', image: '697b745fc4394f9c89da99d5_edbc9b2ae1ed91de54d9eeabe52c4cc6_05%20Periodic%20Tracking.jpg' },
    { label: 'Text Messages', icon: 'chat' as const, text: 'Send and receive messages between teams and command, beyond line of sight.', image: '697b7460dde51a5af033ed69_bd74805d2210f2747873f9a80c834ed6_Chat.jpg' },
    { label: 'Voice PTT', icon: 'radio' as const, text: 'Push-to-talk voice across the whole network, like a radio with global reach.', image: '697b745f60e5ab73b75a8ca6_dd777d6d9de952484445e5c4e8c9a2d4_PTT.jpg' },
    { label: 'File Transfer', icon: 'file' as const, text: 'Share files, images and reports from the field over the same link.', image: '697b7460315ed8b02d1155cf_7926df1e3488bc6aa888a3ec52244817_File.jpg' },
  ].map((t) => ({ ...t, image: media(t.image) })),
};

export const worldMap = {
  title: 'Trusted by defense and public safety teams worldwide',
  lottie: media('6799526d0615a7e0ea75c29f_map.json'),
  countries: media('6771b51731f20da28db4534f_Countries.png'),
};

export const banner = {
  id: 'CSAR-SATCOM',
  title: 'SATCOM for SAR Operations in Obstructed Terrain',
  image: media('69158d4fefbd44da7d5be5a9_snow.webp'),
  imageMobile: media('691595299a5a23b9ec529b25_b0fa4606c488bbaa5541cf31c1ffe46a_satcom%20mobile.jpg'),
  cta: { label: 'Download Datasheet', href: media('69159b07ad12b5dd84983210_Stardust-NOV25.pdf') },
};

export const events = [
  {
    date: 'May 18-21, 2026',
    title: 'SOF WEEK, TAMPA, 2026',
    body: '<strong>- Live demos</strong> at the <strong>JW Marriott Tampa Water Street</strong><br>- <strong>Booth A15</strong> in the Special Air Warfare Zone at the <strong>Peter O. Knight Airport</strong>',
    href: '/commcrete-event-sign-up',
    tone: 'gray',
  },
  {
    date: 'May 20 - 22, 2026',
    title: 'ASIA TECH X SINGAPORE, 2026',
    body: '<strong>Booth 4E2-10</strong>, Satellite-Asia hall, Singapore Expo',
    href: '/contact',
    tone: 'dark-gray',
  },
  {
    date: 'June 8-10, 2026',
    title: 'US MILSATCOM, 2026',
    body: 'Hilton Arlington, 950 North Stafford Street, VA 22203 Virgina, US',
    href: '/contact',
    tone: 'black',
  },
] as const;

export const contactCta = {
  title: 'Discover more',
  text: 'Get in touch to learn more and see it in action.',
  cta: { label: 'Get in touch', href: '/contact' },
  lottie: media('67769dca45cf9bf57f9b0d8c_contact%20us%20black-bg.json'),
};
