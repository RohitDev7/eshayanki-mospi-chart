/* Small number / table / statistics helpers. */

export const num = (v) => {
  if (v === '' || v == null) return null;
  const n = Number(String(v).replace(/[,%₹\s]/g, ''));
  return isFinite(n) ? n : null;
};
export function numCols(rows) {
  const b = rows.slice(1).filter((r) => r.some((c) => c !== ''));
  return rows[0]
    .map((_, i) => i)
    .filter((i) => {
      const f = b.filter((r) => r[i] !== '' && r[i] != null);
      return f.length && f.filter((r) => num(r[i]) != null).length >= f.length * 0.7;
    });
}
export const R = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const rnd = (i, k) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
export const date = (s) => {
  const t = Date.parse(s);
  return isNaN(t) ? null : t;
};
export const sorted = (a) => [...a].sort((p, q) => p - q);
export const qt = (s, p) => {
  const i = (s.length - 1) * p,
    l = Math.floor(i);
  return s[l] + (s[Math.ceil(i)] - s[l]) * (i - l);
};
export function kde(a, lo, hi, N = 60) {
  const m = a.reduce((s, x) => s + x, 0) / a.length,
    sd = Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length) || 1,
    h = 1.06 * sd * a.length ** -0.2;
  return R(N, (i) => {
    const x = lo + ((hi - lo) * i) / (N - 1);
    return [+x.toFixed(2), a.reduce((s, d) => s + Math.exp(-0.5 * ((x - d) / h) ** 2), 0) / (a.length * h * 2.5066)];
  });
}
