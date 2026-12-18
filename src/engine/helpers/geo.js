/* India state names: tile-map grid positions and name matching. */

/* schematic grid [col,row]; not a boundary map */
export const TILES = {
  'Jammu & Kashmir': ['JK', 2, 0],
  Ladakh: ['LA', 3, 0],
  Chandigarh: ['CH', 2, 1],
  'Himachal Pradesh': ['HP', 3, 1],
  Punjab: ['PB', 1, 2],
  Haryana: ['HR', 2, 2],
  Uttarakhand: ['UK', 3, 2],
  Rajasthan: ['RJ', 1, 3],
  Delhi: ['DL', 2, 3],
  'Uttar Pradesh': ['UP', 3, 3],
  Bihar: ['BR', 4, 3],
  Sikkim: ['SK', 5, 3],
  'Arunachal Pradesh': ['AR', 7, 3],
  Gujarat: ['GJ', 0, 4],
  'Madhya Pradesh': ['MP', 2, 4],
  Chhattisgarh: ['CG', 3, 4],
  Jharkhand: ['JH', 4, 4],
  'West Bengal': ['WB', 5, 4],
  Assam: ['AS', 6, 4],
  Nagaland: ['NL', 7, 4],
  'Dadra & Nagar Haveli and Daman & Diu': ['DD', 0, 5],
  Maharashtra: ['MH', 1, 5],
  Telangana: ['TG', 2, 5],
  Odisha: ['OD', 4, 5],
  Meghalaya: ['ML', 5, 5],
  Tripura: ['TR', 6, 5],
  Manipur: ['MN', 7, 5],
  Goa: ['GA', 1, 6],
  Karnataka: ['KA', 2, 6],
  'Andhra Pradesh': ['AP', 3, 6],
  Mizoram: ['MZ', 6, 6],
  Lakshadweep: ['LD', 0, 7],
  Kerala: ['KL', 2, 7],
  'Tamil Nadu': ['TN', 3, 7],
  Puducherry: ['PY', 4, 7],
  'Andaman & Nicobar': ['AN', 6, 7],
};
export const norm = (s) =>
  String(s)
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/\b(islands?|nct of|ut of)\b/g, '')
    .replace(/[^a-z]/g, '')
    .replace(/^orissa$/, 'odisha')
    .replace(/^pondicherry$/, 'puducherry');
const TNORM = new Set(Object.keys(TILES).map(norm));
export function stateCol(body, x) {
  const ok = (i) => body.filter((r) => TNORM.has(norm(r[i]))).length;
  let b = x,
    bs = ok(x);
  (body[0] || []).forEach((_, i) => {
    const q = ok(i);
    if (q > bs) {
      bs = q;
      b = i;
    }
  });
  return b;
}
