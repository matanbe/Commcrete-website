/**
 * Satlink Master link-quality data, ported from the reference calculator
 * Matan supplied (commcrete-link-calculator.html). Same numbers, same logic —
 * just split into typed data + the DOM script (src/scripts/satlink-calculator.ts).
 */
export type ModelSpec = { ant: string; gain: number; pwr: number | null };
export type ModelsMap = Record<string, ModelSpec>;
/** [modelA, gainA, modelB, gainB, abMarginDb, baMarginDb] */
export type WaveformRow = [string, number, string, number, number, number];
export type Waveform = {
  id: string;
  label: string;
  group: 'Military' | 'Civilian' | 'Stardust';
  thr: number;
  bitrate: string;
  models: ModelsMap;
  rows: WaveformRow[];
};

export const FLIPPER_MODELS: ModelsMap = {
  'HTS-100': { ant: 'Omni [gooseneck]', gain: 0, pwr: 3.5 },
  'VTS-300': { ant: 'Omni [mounted]', gain: 1, pwr: 3.5 },
  'VTS-301': { ant: 'Directional', gain: 8, pwr: 2 },
};
export const SD_MODELS: ModelsMap = {
  'SD-100': { ant: 'Omni [gooseneck]', gain: 0, pwr: null },
  'SD-200': { ant: 'Omni [mounted]', gain: 1, pwr: null },
  'SD-301': { ant: 'Directional', gain: 8, pwr: null },
};

export const WAVEFORMS: Waveform[] = [
  { id: 'fm_bw16', label: 'FM — BW=16 kbps', group: 'Military', thr: 4.2, bitrate: 'BW=16', models: FLIPPER_MODELS, rows: [['VTS-301', 8, 'VTS-301', 8, 14.2, 14.2], ['VTS-301', 8, 'HTS-100', 0, 8.9, 11.4], ['VTS-301', 8, 'VTS-300', 1, 10.1, 12.1], ['VTS-300', 1, 'VTS-300', 1, 8, 8], ['VTS-300', 1, 'HTS-100', 0, 6.8, 7.4], ['HTS-100', 0, 'HTS-100', 0, 6.2, 6.2]] },
  { id: 'cvsd_16', label: 'CVSD — 16 kbps', group: 'Military', thr: 4.2, bitrate: '16', models: FLIPPER_MODELS, rows: [['VTS-301', 8, 'VTS-301', 8, 14.2, 14.2], ['VTS-301', 8, 'HTS-100', 0, 8.9, 11.4], ['VTS-301', 8, 'VTS-300', 1, 10.1, 12.1], ['VTS-300', 1, 'VTS-300', 1, 8, 8], ['VTS-300', 1, 'HTS-100', 0, 6.8, 7.4], ['HTS-100', 0, 'HTS-100', 0, 6.2, 6.2]] },
  { id: 'andvt_24', label: 'ANDVT — 2.4 kbps', group: 'Military', thr: 5, bitrate: '2.4', models: FLIPPER_MODELS, rows: [['VTS-301', 8, 'VTS-301', 8, 21.66, 21.66], ['VTS-301', 8, 'HTS-100', 1, 16.4, 18.9], ['VTS-301', 8, 'VTS-300', 1, 17.6, 19.5], ['VTS-300', 1, 'VTS-300', 1, 15.4, 15.4], ['VTS-300', 1, 'HTS-100', 0, 14.2, 14.8], ['HTS-100', 0, 'HTS-100', 0, 13.6, 13.6]] },
  { id: 'cvsd_idf', label: 'CVSD IDF — 17.06 kbps', group: 'Military', thr: 4.2, bitrate: '17.06', models: FLIPPER_MODELS, rows: [['VTS-301', 8, 'VTS-301', 8, 14.2, 14.2], ['VTS-301', 8, 'HTS-100', 1, 8.7, 11.2], ['VTS-301', 8, 'VTS-300', 1, 9.9, 11.8], ['VTS-300', 1, 'VTS-300', 1, 7.7, 7.7], ['VTS-300', 1, 'HTS-100', 0, 6.5, 7.1], ['HTS-100', 0, 'HTS-100', 0, 5.9, 5.9]] },
  { id: 'iw_24', label: 'IW — 2.4 kbps', group: 'Military', thr: 5, bitrate: '2.4', models: FLIPPER_MODELS, rows: [['VTS-301', 8, 'VTS-301', 8, 21.66, 21.66], ['VTS-301', 8, 'HTS-100', 0, 16.4, 18.9], ['VTS-301', 8, 'VTS-300', 1, 17.6, 19.5], ['VTS-300', 1, 'VTS-300', 1, 15.4, 15.4], ['VTS-300', 1, 'HTS-100', 0, 14.2, 14.8], ['HTS-100', 0, 'HTS-100', 0, 13.6, 13.6]] },
  { id: 'iw_96', label: 'IW — 9.6 kbps', group: 'Military', thr: 5, bitrate: '9.6', models: FLIPPER_MODELS, rows: [['VTS-301', 8, 'VTS-301', 8, 15.6, 15.6], ['VTS-301', 8, 'HTS-100', 0, 10.4, 12.9], ['VTS-301', 8, 'VTS-300', 1, 11.5, 13.5], ['VTS-300', 1, 'VTS-300', 1, 9.4, 9.4], ['VTS-300', 1, 'HTS-100', 0, 8.2, 8.8], ['HTS-100', 0, 'HTS-100', 0, 7.6, 7.6]] },
  { id: 'iw_64', label: 'IW — 64 kbps', group: 'Military', thr: 5, bitrate: '64', models: FLIPPER_MODELS, rows: [['VTS-301', 8, 'VTS-301', 8, 7.4, 7.4], ['VTS-301', 8, 'HTS-100', 0, 2.1, 4.6], ['VTS-301', 8, 'VTS-300', 1, 3.3, 5.3], ['VTS-300', 1, 'VTS-300', 1, 1.2, 1.2], ['VTS-300', 1, 'HTS-100', 0, 0, 0.56], ['HTS-100', 0, 'HTS-100', 0, -0.7, -0.7]] },
  { id: 'dstar', label: 'D-STAR — 2.4 kbps', group: 'Civilian', thr: 9, bitrate: '2.4', models: FLIPPER_MODELS, rows: [['VTS-301', 8, 'HTS-100', 0, 12.4, 14.9], ['VTS-301', 8, 'VTS-300', 1, 13.6, 15.5], ['VTS-300', 1, 'VTS-300', 1, 11.4, 11.4], ['VTS-300', 1, 'HTS-100', 0, 10.2, 10.8], ['HTS-100', 0, 'HTS-100', 0, 9.6, 9.6]] },
  { id: 'p25', label: 'P25 — 2.4 kbps', group: 'Civilian', thr: 8, bitrate: '2.4', models: FLIPPER_MODELS, rows: [['VTS-301', 8, 'HTS-100', 0, 13.4, 15.9], ['VTS-301', 8, 'VTS-300', 1, 14.6, 16.5], ['VTS-300', 1, 'VTS-300', 1, 12.4, 12.4], ['VTS-300', 1, 'HTS-100', 0, 11.2, 11.8], ['HTS-100', 0, 'HTS-100', 0, 10.6, 10.6]] },
  { id: 'dmr', label: 'DMR — 2.4 kbps', group: 'Civilian', thr: 9, bitrate: '2.4', models: FLIPPER_MODELS, rows: [['VTS-301', 8, 'HTS-100', 0, 12.4, 14.9], ['VTS-301', 8, 'VTS-300', 1, 13.6, 15.5], ['VTS-300', 1, 'VTS-300', 1, 11.4, 11.4], ['VTS-300', 1, 'HTS-100', 0, 10.2, 10.8], ['HTS-100', 0, 'HTS-100', 0, 9.6, 9.6]] },
  { id: 'nxdn', label: 'NXDN — 2.4 kbps', group: 'Civilian', thr: 9, bitrate: '2.4', models: FLIPPER_MODELS, rows: [['VTS-301', 8, 'HTS-100', 0, 12.4, 14.9], ['VTS-301', 8, 'VTS-300', 1, 13.6, 15.5], ['VTS-300', 1, 'VTS-300', 1, 11.4, 11.4], ['VTS-300', 1, 'HTS-100', 0, 10.2, 10.8], ['HTS-100', 0, 'HTS-100', 0, 9.6, 9.6]] },
  { id: 'sd_02', label: 'Stardust — 0.2 kbps', group: 'Stardust', thr: 6.5, bitrate: '0.2', models: SD_MODELS, rows: [['SD-301', 8, 'SD-100', 0, 25.7, 28.2], ['SD-301', 8, 'SD-200', 1, 26.9, 28.8], ['SD-200', 1, 'SD-200', 1, 24.8, 24.8], ['SD-200', 1, 'SD-100', 0, 23.6, 24.1], ['SD-100', 0, 'SD-100', 0, 22.9, 22.9]] },
  { id: 'sd_1', label: 'Stardust — 1 kbps', group: 'Stardust', thr: 6.5, bitrate: '1', models: SD_MODELS, rows: [['SD-301', 8, 'SD-100', 0, 18.7, 21.2], ['SD-301', 8, 'SD-200', 1, 19.9, 21.8], ['SD-200', 1, 'SD-200', 1, 17.8, 17.8], ['SD-200', 1, 'SD-100', 0, 16.6, 17.1], ['SD-100', 0, 'SD-100', 0, 15.9, 15.9]] },
];

export type Quality = { n: string; min: number; fill: number; c: string };
export const QUALITY: Quality[] = [
  { n: 'Superior', min: 22, fill: 100, c: '#BF49FF' },
  { n: 'Excellent', min: 10, fill: 80, c: '#1771FB' },
  { n: 'Very Good', min: 7, fill: 65, c: '#43A579' },
  { n: 'Good', min: 5, fill: 50, c: '#42C500' },
  { n: 'Moderate', min: 3, fill: 38, c: '#EF7946' },
  { n: 'Weak', min: 1, fill: 25, c: '#AD0E00' },
  { n: 'No Link', min: -99, fill: 8, c: '#640000' },
];
export const getQuality = (v: number): Quality => QUALITY.find((q) => v >= q.min) ?? QUALITY[QUALITY.length - 1];

export const FLIPPER_MODEL_NAMES = Object.keys(FLIPPER_MODELS);
export const SD_MODEL_NAMES = Object.keys(SD_MODELS);
