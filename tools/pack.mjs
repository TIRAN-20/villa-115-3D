// Turns the baked model into the small files the website loads: public/villa/ and src/model.json.
// Only needed again if the model or its textures change. The full model and the scripts that build it live in the first
// repository (villa-115-website-), in public/assets and tools/.
//   npm i --no-save meshoptimizer sharp
//   node tools/pack.mjs ../villa-115-website-/public/assets
import { mkdirSync, readFileSync, writeFileSync, rmSync, readdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import * as THREE from 'three';
import { MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
import { roundEdges, closeGaps } from './edges.mjs';
import { cushions } from './cushions.mjs';
import { zoneAt } from '../src/villa.js';

const FROM = process.argv[2], OUT = new URL('../public/villa/', import.meta.url).pathname; if (!FROM) throw new Error('Give the folder with villa.glb');
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT + 'phone', { recursive: true }); await MeshoptEncoder.ready;

// ---------- read the model ----------
const glb = readFileSync(FROM + '/villa.glb'), jn = glb.readUInt32LE(12), gltf = JSON.parse(glb.subarray(20, 20 + jn)), bin = glb.subarray(28 + jn), old = JSON.parse(readFileSync(FROM + '/meta.json')), sky = JSON.parse(readFileSync(FROM + '/sky/sky.json')), skyBytes = readFileSync(FROM + '/sky/vc.bin');
const KIND = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
function read(i, plain) {
  const a = gltf.accessors[i], v = gltf.bufferViews[a.bufferView], T = KIND[a.componentType], n = SIZE[a.type], at = (v.byteOffset || 0) + (a.byteOffset || 0), step = v.byteStride || n * T.BYTES_PER_ELEMENT, view = new DataView(bin.buffer, bin.byteOffset);
  const get = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' }[a.componentType], top = a.normalized ? { 5121: 255, 5123: 65535 }[a.componentType] : 1, out = plain ? new Uint32Array(a.count * n) : new Float32Array(a.count * n);
  for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) out[k * n + c] = view[get](at + k * step + c * T.BYTES_PER_ELEMENT, true) / top; return plain ? out : new THREE.BufferAttribute(out, n);
}

// ---------- the same steps the tour used to do on every visit ----------
const PLANTS = /^vc_(court:(blade|fern|orange)|ext:(blade|fern|roof)|front:(blade|vine))$/; // replaced by src/greenery.js
const ROUND = { micro: 0.007, border: 0.006, conc: 0.008, teak: 0.003, oak: 0.003, speck: 0.007, plinth: 0.008 }, PANELS = /^(wall|ceil|tileA|tileB)$/, KEEP = /^(sheer|frost)$/;
const wing = (x, z) => (x > -2.6 && z > 0.28 ? 'bB' : z < -3.02 ? 'bA' : 'corr');
function split(geo, patch) { // the wing holds three rooms in one mesh: every room gets its own light, so it gets its own piece
  const p = geo.attributes.position, n = geo.attributes.normal, ix = geo.index, out = {};
  for (let i = 0; i < ix.count; i += 3) { const t = [0, 1, 2].map(k => ix.getX(i + k)), mid = g => t.reduce((s, k) => s + p[g](k), 0) / 3, z = patch ? zoneAt(mid('getX') + n.getX(t[0]) * 0.1, mid('getZ')) : wing(mid('getX'), mid('getZ')); (out[z] = out[z] || []).push(...t); }
  return Object.entries(out).map(([z, idx]) => { const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(idx); return [z, g]; });
}
const chunks = [], meshes = []; let size = 0, before = 0; const pushed = b => { const at = size; chunks.push(b); size += b.length; const pad = -size & 3; if (pad) { chunks.push(Buffer.alloc(pad)); size += pad; } return [at, b.length]; };
function store(name, geo, o) {
  const old = geo.index.array, used = new Map(), index = new Uint32Array(old.length); for (let i = 0; i < old.length; i++) { if (!used.has(old[i])) used.set(old[i], used.size); index[i] = used.get(old[i]); }
  let order = [...used.keys()]; if (!KEEP.test(o.mat)) { const [remap, unique] = MeshoptEncoder.reorderMesh(index, true, true), next = new Array(unique); order.forEach((v, i) => { next[remap[i]] = v; }); order = next; }
  const n = order.length, A = geo.attributes, enc = (arr, stride) => pushed(Buffer.from(MeshoptEncoder.encodeVertexBuffer(new Uint8Array(arr.buffer), n, stride)));
  const fill = (T, w, attr, f) => { const out = new T(n * w); order.forEach((v, i) => { for (let c = 0; c < attr.itemSize && c < w; c++) out[i * w + c] = f(attr.getComponent(v, c)); }); return out; };
  // One grid for the whole villa, so points that met before still meet exactly.
  o.v = n; o.position = enc(fill(Int32Array, 3, A.position, x => Math.round(x * 20000)), 12); o.normal = enc(fill(Int16Array, 4, A.normal, x => Math.round(x * 2047) * 16), 8);
  if (A.uv) o.uv = enc(fill(Int32Array, 2, A.uv, x => Math.round(x * 16384)), 8);
  if (o.kind === 'lm') o.uv1 = enc(fill(Uint16Array, 2, A.uv1, x => Math.round(Math.min(1, Math.max(0, x)) * 65535)), 4);
  else { let most = 0; const c = fill(Uint16Array, 4, A.color, x => { most = Math.max(most, x); return Math.round(Math.min(1, x) * 65535); }); if (most > 1.001) throw new Error('light above 1 in ' + name); o.color = enc(c, 8); }
  for (const k of ['aCushion', 'aHalf']) if (A[k]) o[k] = enc(fill(Int16Array, 4, A[k], x => Math.round(x * 10000)), 8);
  o.i = index.length; o.index = pushed(Buffer.from(MeshoptEncoder.encodeIndexBuffer(new Uint8Array(index.buffer), index.length, 4))); meshes.push(o); before += n;
}
for (const node of gltf.nodes) if (node.mesh !== undefined) for (const p of gltf.meshes[node.mesh].primitives) {
  const [k, src] = node.name.split('_'), kind = k === 'lm' ? 'lm' : 'vc', mat = gltf.materials[p.material].name, name = node.name + ':' + mat; if (PLANTS.test(name)) continue;
  const g = new THREE.BufferGeometry(), a = p.attributes; g.setAttribute('position', read(a.POSITION)); g.setAttribute('normal', read(a.NORMAL)); if (a.TEXCOORD_0 !== undefined) g.setAttribute('uv', read(a.TEXCOORD_0)); if (kind === 'lm') g.setAttribute('uv1', read(a.TEXCOORD_1)); g.setIndex(new THREE.BufferAttribute(read(p.indices, true), 1));
  if (kind === 'vc') { const c = read(a.COLOR_0), at = sky.vertex[name]; if (at) { if (at[1] !== c.count) throw new Error('light does not fit ' + name); for (let i = 0; i < at[1]; i++) for (let j = 0; j < 3; j++) c.setComponent(i, j, (skyBytes[at[0] + i * 3 + j] / 255) ** 2); } for (let i = 0; i < c.count; i++) if (c.itemSize === 4) c.setW(i, 1); g.setAttribute('color', c); }
  for (const [zone, piece] of src === 'wing' || src === 'patch' ? split(g, src === 'patch') : [[src === 'upper' ? 'front' : src, g]]) {
    const r = kind !== 'lm' ? null : ROUND[mat] ? roundEdges(piece, ROUND[mat]) : PANELS.test(mat) ? closeGaps(piece, 0.0015) : null, geo = r || piece; if (mat === 'linen') cushions(geo);
    store(name, geo, { name, zone, src, mat, kind, ...(k === 'door' && { door: 1 }) });
  }
}
const whole = Buffer.concat(chunks), packed = gzipSync(whole, { level: 9 }); writeFileSync(OUT + 'villa.bin', whole); writeFileSync(OUT + 'villa.gz.bin', packed); // the second is what nearly every browser gets

// ---------- pictures ----------
const images = {}, files = { 'villa.bin': size, 'villa.gz.bin': packed.length }; const save = async (name, input, opt = {}) => { // full size for computers, half size for phones
  const m = await sharp(input).metadata(), full = opt.scale || 1, webp = { quality: opt.q || 82, smartSubsample: true, effort: 6 }, to = async (path, k) => { const buf = k === 1 && !opt.q ? readFileSync(input) : await sharp(input).resize(Math.round(m.width * k), Math.round(m.height * k), { kernel: 'lanczos3' }).webp(webp).toBuffer(); writeFileSync(OUT + path, buf); files[path] = buf.length; };
  await to(name + '.webp', full); await to(`phone/${name}.webp`, Math.min(1, Math.max(0.5, 256 / Math.min(m.width, m.height)))); };
const mats = {}; for (const m of gltf.materials) {
  const b = m.pbrMetallicRoughness, t = b.baseColorTexture, x = t && gltf.textures[t.index], s = x && (x.source ?? x.extensions.EXT_texture_webp.source); if (!meshes.some(o => o.mat === m.name)) continue;
  mats[m.name] = { color: b.baseColorFactor ? b.baseColorFactor.slice(0, 3).map(v => +v.toFixed(5)) : [1, 1, 1], rough: +(b.roughnessFactor ?? 1).toFixed(3), metal: +(b.metallicFactor ?? 1).toFixed(3), ...(t && { map: gltf.images[s].name }), ...(m.doubleSided && { both: 1 }) }; if (t) images[gltf.images[s].name] = gltf.images[s];
}
const { M } = await import('../src/surfaces.js'), sets = new Set();
for (const n in mats) { const s = M[n]; if (s?.set) sets.add(s.set); if (s?.color) mats[n].map = s.set; }
const wanted = new Set(Object.values(mats).map(m => m.map).filter(Boolean)), pbr = f => `${FROM}/pbr/${f}.webp`, colour = new Set(Object.keys(mats).filter(n => M[n]?.color).map(n => M[n].set));
const HEAVY = { linen_n: 70, stone_n: 72, stone: 76, gpaver_n: 70, drive_n: 70, linen: 76, stucco_n: 72, plaster_n: 72, drive: 76, curtain_n: 74, rug_n: 74, soil_n: 72, paving_n: 74 };
for (const s of sets) {
  for (const f of [s + '_n', s + '_o']) { const m = await sharp(pbr(f)).metadata(), big = Math.max(m.width, m.height) >= 1024, faint = statSync(pbr(f)).size < 36000; await save(f, pbr(f), big && f !== 'floor_n' && (f.endsWith('_o') || faint) ? { scale: 0.5, q: 88 } : { q: HEAVY[f] }); }
  if (colour.has(s)) { await save(s, pbr(s), { q: HEAVY[s] }); wanted.delete(s); }
}
for (const n of wanted) {
  const v = gltf.bufferViews[images[n].bufferView], tmp = `${OUT}${n}.tmp`; writeFileSync(tmp, bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength)); let src = tmp;
  if (n === 'grass') { // the lawn photo caught a strip of paving at its top and bottom: paint grass over it
    const { data, info } = await sharp(tmp).removeAlpha().raw().toBuffer({ resolveWithObject: true }), { width: W, height: H } = info, band = H * 0.13, fade = H * 0.05, out = Buffer.from(data), lift = Math.round(H * 0.2);
    for (let y = 0; y < band + fade; y++) { const a = Math.min(1, Math.max(0, 1 - (y - band) / fade)); for (const row of [y, H - 1 - y]) for (let i = 0; i < W * 3; i++) out[row * W * 3 + i] = data[row * W * 3 + i] * (1 - a) + data[(y + lift) * W * 3 + i] * a; }
    src = tmp + '.png'; await sharp(out, { raw: { width: W, height: H, channels: 3 } }).png().toFile(src);
  }
  await save(n, src, n === 'grass' ? { q: 80 } : {}); rmSync(tmp); if (src !== tmp) rmSync(src);
}
for (const n in old.lights) { const p = sky.maps.includes(n) ? `${FROM}/sky/${n}.webp` : `${FROM}/${n}.webp`; await save(n, p); } // the light without the baked sun, where there is one
for (const f of readdirSync(OUT)) if (f.includes('.tmp')) throw new Error('left over: ' + f);
const r = o => JSON.parse(JSON.stringify(o, (k, v) => typeof v === 'number' ? +v.toFixed(5) : v));
writeFileSync(new URL('../src/model.json', import.meta.url), JSON.stringify({ glass: r(old.glass), mirrors: r(old.mirrors), lights: r(old.lights), vertex: r(old.vertex), materials: mats, meshes, files }));
const sum = p => Object.entries(files).filter(([f]) => f !== 'villa.bin' && (f === 'villa.gz.bin' || f.startsWith('phone/') === p)).reduce((a, [, b]) => a + b, 0) / 1e6;
console.log(meshes.length, 'meshes,', before, 'points; villa.bin', (size / 1e6).toFixed(2), 'MB; computer', sum(false).toFixed(2), 'MB; phone', sum(true).toFixed(2), 'MB');
