/** Scenes of the explainer video: which screens they show and for how long. `scripts/media.mjs` draws them. */
export const scenes = [
  { n: 0, shots: [], secs: 3 },
  { n: 1, shots: ['home', 'mulai'], secs: 6 },
  { n: 2, shots: ['kirim', 'berkas'], secs: 6 },
  { n: 3, shots: ['passport'], secs: 5 },
  { n: 4, shots: ['lokasi', 'biaya'], secs: 6.5 },
  { n: 5, shots: ['keluarga', 'nadia'], secs: 6.5 },
  { n: 6, shots: ['atur', 'rawat'], secs: 6 },
  { n: 7, shots: ['riwayat', 'lanjut'], secs: 6 },
  { n: 8, shots: [], secs: 3.5 },
] as const;
export const startOf = (i: number) => scenes.slice(0, i).reduce((a, s) => a + s.secs, 0);
