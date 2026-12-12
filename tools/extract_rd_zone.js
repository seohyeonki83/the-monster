const fs = require('fs');
require('./rd_page.js')((ZI) => {
  const R = window.__rd, M = R.ch, s = R.sec().scene, Z = M.zones[ZI];
  const inZ = (x0, z0, x1, z1) => x1 > Z[0] - 0.01 && x0 < Z[2] + 0.01 && z1 > Z[1] - 0.01 && z0 < Z[3] + 0.01;
  s.updateMatrixWorld(true);
  // 평평한 그림 중 이 단락 안에 있는 것: 크기·자리·색·층을 모은다 (건물 바닥·길·보도 색을 알기 위해)
  const flats = [];
  s.traverse((o) => { if (!o.isMesh || o.geometry.type !== 'PlaneGeometry' || o.material.map) return; const g = o.geometry.parameters; const p = new o.position.constructor(); o.getWorldPosition(p); const sc = o.getWorldScale(new o.position.constructor());
    const w = g.width * sc.x, h = g.height * sc.y; if (p.x < Z[0] - 1 || p.x > Z[2] + 1 || p.z < Z[1] - 1 || p.z > Z[3] + 1) return;
    flats.push({ x: +p.x.toFixed(2), z: +p.z.toFixed(2), w: +w.toFixed(2), h: +h.toFixed(2), y: +p.y.toFixed(3), ro: o.renderOrder, c: '#' + o.material.color.getHexString(), o: o.material.opacity, vis: (() => { for (let q = o; q; q = q.parent) if (q.visible === false && !q.zr) return false; return true; })(), rx: +o.rotation.x.toFixed(2), rz: +o.rotation.z.toFixed(2) }); });
  const B = R.buildings.filter((b) => b.zone === ZI || inZ(b.x0, b.z0, b.x1, b.z1)).map((b) => ({ x0: b.x0, z0: b.z0, x1: b.x1, z1: b.z1, type: b.type, fence: b.fence, walls: b.walls.map((w) => w.map((v) => +v.toFixed(3))), roof: b.roof && b.roof.material ? '#' + b.roof.material.color.getHexString() : null }));
  const roads = M.roads.filter((r) => inZ(...r));
  return { Z, B, roads, flats };
}, 17).then(([r, e]) => { fs.writeFileSync(__dirname + '/zone_raw.json', JSON.stringify(r)); console.log('B', r.B.length, 'roads', r.roads.length, 'flats', r.flats.length, e);
  const cnt = {}; for (const f of r.flats) { const k = f.c + ' ro' + f.ro + ' o' + f.o + (f.vis ? '' : ' hid'); cnt[k] = (cnt[k] || 0) + 1; } console.log(Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 30).map(x => x[1] + ' ' + x[0]).join('\n'));
  console.log(r.B.map(b => b.type + ' ' + [b.x0, b.z0, b.x1, b.z1].map(v => v.toFixed(1)).join(',') + ' w' + b.walls.length + ' roof ' + b.roof).join('\n')); console.log(JSON.stringify(r.roads)); });
