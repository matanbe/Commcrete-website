import { media } from './site';

const ICONS_RIV = media('69a5dcd68b222f46ef0e1682_commcrete_-_icons.riv');
const PRODUCTS_RIV = media('68b81dd3ffac4e229af68b8b_commcrete-new.riv');

export const hero = {
  title: 'A new class of tactical SATCOM for critical missions',
  text: 'Resilient voice and data satellite connectivity solutions for on-the-move teams that can’t stop or wait.',
  primary: { label: 'Contact us', href: '#Contact' },
  secondary: { label: 'View products', href: '/products' },
  rive: [
    { src: media('687f57f697e34c4d290a6143_commcrete-new.riv'), artboard: 'Flippert-artboard', size: 'flipper' },
    { src: PRODUCTS_RIV, artboard: 'bittle-big', stateMachine: 'State Machine 1', size: 'bittle' },
    { src: PRODUCTS_RIV, artboard: 'Stardust - Artboard', stateMachine: 'State Machine 1', size: 'flipper' },
  ],
};

export const showreel = {
  video: 'https://storage.googleapis.com/commcrete_media/Commcrete_NOT%20TITLES.mp4',
  poster: media('6982f95f2f6064196beafe7d_1%202.jpg'),
  youtubeId: 'CBAqqmCNpN8',
};

export const problem = {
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
    { title: 'Optimized narrowband applications', note: '(voice, data, tracking)', artboard: 'map', stateMachine: 'State Machine 1' },
    { title: 'Jamming and EW resilience', note: '(low probability to intercept / detect / geo-locate)', artboard: 'jam', stateMachine: 'State Machine 3' },
    { title: 'Strong signal penetration - up to 32dB', note: '(performs in dense environments)', artboard: 'wifi', stateMachine: 'State Machine 4' },
    { title: 'All weather resilience', note: '(-30°C - 60°C)', artboard: 'cloud', stateMachine: 'State Machine 2' },
    { title: 'Maximized energy efficiency', note: '(ultra low SWaP)', artboard: 'Icon - battery', stateMachine: 'State Machine 5' },
  ].map((b) => ({ ...b, src: ICONS_RIV })),
};

export const products = {
  title: 'Our Products',
  text: 'Our flagship products - Flipper, Bittel, and Stardust - are transforming critical satellite communications. From converting traditional radio systems into real-time, satellite-connected networks to enabling fully independent satellite-based C4I systems in a compact form factor. Each solution ensures seamless voice and data connectivity, even in the most remote or hostile environments, eliminating dependency on ground-based infrastructure.',
  cta: { label: 'View all products', href: '/products' },
  items: [
    { name: 'Flipper', tagline: 'Universal Radio-to-SATCOM Converter', href: '/products/flipper', video: 'https://streetlight.s3.eu-north-1.amazonaws.com/01.+Flipper.mp4' },
    { name: 'Bittel', tagline: 'All-in-one SATCOM C4I-Multipurpose', href: '/products/stardust-bittel', video: 'https://streetlight.s3.eu-north-1.amazonaws.com/Bittle1.mp4' },
    { name: 'Stardust', tagline: 'All-in-one SATCOM C4I-Tactical Edition', href: '/products/stardust-bittel', video: 'https://streetlight.s3.eu-north-1.amazonaws.com/02.+Stardust_1.mp4' },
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
    { title: 'Unmanned Platform C2', text: 'Secure SATCOM for remote C2 of unmanned platforms in all domains', icon: '697b2ea6d06c5b5b2502ef69_small-Icon%2002.svg' },
    { title: 'Asset Management', text: 'Secure SATCOM for remote control and monitoring of critical assets', icon: '697b2ea62b66fc9386e3c42e_small-Icon%2001.svg' },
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
  tabs: [
    { label: 'SOS - Emergency Signal', image: '697b7460239e6c1fc3107507_21ff2f1a0fcdb7b46a3710e89c7b91e5_SOS1.jpg' },
    { label: 'Blue Force Tracking', image: '697b745fc4394f9c89da99d5_edbc9b2ae1ed91de54d9eeabe52c4cc6_05%20Periodic%20Tracking.jpg' },
    { label: 'Text Messages', image: '697b7460dde51a5af033ed69_bd74805d2210f2747873f9a80c834ed6_Chat.jpg' },
    { label: 'Voice PTT', image: '697b745f60e5ab73b75a8ca6_dd777d6d9de952484445e5c4e8c9a2d4_PTT.jpg' },
    { label: 'File Transfer', image: '697b7460315ed8b02d1155cf_7926df1e3488bc6aa888a3ec52244817_File.jpg' },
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
    href: '#Contact',
    tone: 'dark-gray',
  },
  {
    date: 'June 8-10, 2026',
    title: 'US MILSATCOM, 2026',
    body: 'Hilton Arlington, 950 North Stafford Street, VA 22203 Virgina, US',
    href: '#Contact',
    tone: 'black',
  },
] as const;

export const contactCta = {
  title: 'Discover more',
  text: 'Get in touch to learn more and see it in action.',
  cta: { label: 'Get in touch', href: '/contact' },
  lottie: media('67769dca45cf9bf57f9b0d8c_contact%20us%20black-bg.json'),
};
