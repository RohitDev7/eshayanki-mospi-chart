/* Embed URL: the full chart config is stored (compressed) inside the URL hash. */
const b64 = (u) => {
  let s = '';
  for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const pipe = async (u, t) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(t)).arrayBuffer());

export async function encodeViz(v) {
  const u = new TextEncoder().encode(JSON.stringify(v));
  return window.CompressionStream ? 'z' + b64(await pipe(u, new CompressionStream('deflate-raw'))) : 'j' + b64(u);
}

export async function decodeViz(s) {
  let u = unb64(s.slice(1));
  if (s[0] === 'z') u = await pipe(u, new DecompressionStream('deflate-raw'));
  return JSON.parse(new TextDecoder().decode(u));
}
