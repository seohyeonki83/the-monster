// 러닝데드 스테이지 1 맵(씨앗 고정)을 띄워서, 정적인 바닥·길·건물·지붕 그림과 벽 선분을 뽑아 map.json으로 저장한다
const fs = require('fs');
require('./rd_page.js')(() => {
  const R = window.__rd, s = R.sec().scene;
  const visible = (o) => { for (let q = o; q; q = q.parent) if (q.visible === false && !q.zr) return false; return true; };
  const dynamic = new Set();
  for (const o of s.children) { if (o.zr) continue; let bad = false; o.traverse((q) => { if (q.isSprite || (q.isMesh && q.geometry.type !== 'PlaneGeometry')) bad = true; }); if (bad) dynamic.add(o); }
  const top = (o) => { while (o.parent && o.parent !== s && !o.parent.zr) o = o.parent; return o; };
  const layers = new Map(), texs = [], texId = new Map();
  const texOf = (t) => { if (texId.has(t)) return texId.get(t); const im = t.image; const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; cv.getContext('2d').drawImage(im, 0, 0); texs.push({ url: cv.toDataURL('image/webp', 0.85), ws: t.wrapS, wt: t.wrapT, mag: t.magFilter, min: t.minFilter }); texId.set(t, texs.length - 1); return texs.length - 1; };
  let n = 0, skipped = 0;
  s.updateMatrixWorld(true);
  s.traverse((o) => {
    if (!o.isMesh || o.geometry.type !== 'PlaneGeometry') return;
    if (dynamic.has(top(o)) || !visible(o)) { skipped++; return; }
    o.updateWorldMatrix(true, false);
    const m = o.material; if (Array.isArray(m)) { skipped++; return; }
    const ti = m.map ? texOf(m.map) : -1;
    const key = [m.color.getHexString(), m.opacity, m.transparent, m.depthTest, m.depthWrite, o.renderOrder, m.side, m.polygonOffset ? m.polygonOffsetFactor + '/' + m.polygonOffsetUnits : '', ti, m.alphaTest, m.blending].join('|');
    let L = layers.get(key); if (!L) { L = { c: '#' + m.color.getHexString(), o: m.opacity, tr: m.transparent, dt: m.depthTest, dw: m.depthWrite, ro: o.renderOrder, side: m.side, po: m.polygonOffset ? [m.polygonOffsetFactor, m.polygonOffsetUnits] : null, tex: ti, at: m.alphaTest, bl: m.blending, p: [], uv: [] }; layers.set(key, L); }
    const g = o.geometry, P = g.attributes.position, U = g.attributes.uv, idx = g.index; const v = new o.position.constructor();
    const tm = m.map ? (m.map.updateMatrix(), m.map.matrix.elements) : null;
    const tri = idx ? idx.array : [...Array(P.count).keys()];
    for (const i of tri) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); L.p.push(v.x, v.y, v.z); if (tm) { const u = U.getX(i), w = U.getY(i); L.uv.push(tm[0] * u + tm[3] * w + tm[6], tm[1] * u + tm[4] * w + tm[7]); } }
    n++;
  });
  const walls = []; for (const b of R.buildings) for (const w of b.walls) walls.push(...w.map((x) => +x.toFixed(3)));
  const enc = (arr, k) => { const a = new Int16Array(arr.length); for (let i = 0; i < arr.length; i++) a[i] = Math.round(arr[i] * k); let s2 = ''; const u8 = new Uint8Array(a.buffer); for (let i = 0; i < u8.length; i += 8192) s2 += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s2); };
  const Ls = [...layers.values()].sort((a, b) => a.ro - b.ro).map((L) => ({ ...L, p: enc(L.p, 40), uv: L.uv.length ? enc(L.uv, 1000) : '' }));
  return { n, skipped, mm: R.ch.mm, start: [R.me.foot.x, R.me.foot.z], walls, texs, layers: Ls, clear: '#999999' };
}).then(([r, e]) => { fs.writeFileSync(__dirname + '/map.json', JSON.stringify(r)); console.log('meshes', r.n, 'skipped', r.skipped, 'layers', r.layers.length, 'tex', r.texs.length, 'walls', r.walls.length / 4, 'bytes', fs.statSync(__dirname + '/map.json').size, 'start', r.start, e); });
