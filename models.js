// Спільні помічники: матеріали, форми, текстури, інструменти
const $ = id => document.getElementById(id);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const MATS = {};
function mat(c, metal = 0.15, rough = 0.55) {
  return MATS[c + '|' + metal + '|' + rough] ||= new THREE.MeshStandardMaterial({ color: c, metalness: metal, roughness: rough });
}
const CHROME = () => mat('#dfe5ec', 0.75, 0.25);
function mesh(geo, m, parent, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  parent.add(o);
  return o;
}
const box = (p, w, h, d, c, x, y, z, metal, rough) => mesh(new THREE.BoxGeometry(w, h, d), mat(c, metal, rough), p, x, y, z);
const cyl = (p, r, h, c, x, y, z, seg = 24, metal, rough) => mesh(new THREE.CylinderGeometry(r, r, h, seg), mat(c, metal, rough), p, x, y, z);
// циліндр уздовж осі X або Z
const cylX = (p, r, h, c, x, y, z, seg, metal, rough) => { const o = cyl(p, r, h, c, x, y, z, seg, metal, rough); o.rotation.z = Math.PI / 2; return o; };
const cylZ = (p, r, h, c, x, y, z, seg, metal, rough) => { const o = cyl(p, r, h, c, x, y, z, seg, metal, rough); o.rotation.x = Math.PI / 2; return o; };
const torus = (p, R, t, c, x, y, z, metal, rough, arc) => mesh(new THREE.TorusGeometry(R, t, 12, 36, arc), mat(c, metal, rough), p, x, y, z);
const tube = (p, pts, r, c, metal = 0, rough = 0.85, closed = false) => {
  const t = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a => V(...a)), closed, 'catmullrom', 0.3), 48, r, 10, closed), mat(c, metal, rough), p);
  if (!closed) [pts[0], pts[pts.length - 1]].forEach(a => mesh(new THREE.SphereGeometry(r, 10, 8), t.material, t, ...a));   // заглушки на кінцях
  return t;
};

// коробка з заокругленими краями
function rbox(p, w, h, d, r, material, x, y, z) {
  const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r;
  s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI);
  s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
  const bev = Math.min(r, d / 4);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - bev * 2, bevelThickness: bev, bevelSize: bev * 0.6, bevelOffset: -bev * 0.6, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -(d - bev * 2) / 2);
  return mesh(g, typeof material === 'string' ? mat(material) : material, p, x, y, z);
}

function canvasTexture(w, h, draw, rx = 1, ry = 1) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
}
function label(p, text, x, y, z, w = 0.5) {
  const map = canvasTexture(512, 96, g => {
    g.fillStyle = '#000b'; g.fillRect(0, 0, 512, 96);
    g.fillStyle = '#fff'; g.font = 'bold 48px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 256, 50, 500);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map }));
  s.scale.set(w, w * 96 / 512, 1);
  s.position.set(x, y, z);
  s.raycast = () => {};
  p.add(s);
  return s;
}

/* ---------- Інструменти ---------- */
const TOOLS = { hand: ['✋ Руки'], k8: ['Ключ 8', 0.19], k10: ['Ключ 10', 0.21], k13: ['Ключ 13', 0.24], k15: ['Ключ 15', 0.27], k19: ['Ключ 19', 0.34], plug: ['Свічний ключ'], screw: ['Викрутка'], scan: ['📟 Сканер'], spray: ['🧴 Спрей'] };

// плоский гайковий ключ: ріжковий з одного боку, накидний з іншого
function spanner(g, len, size) {
  const R = 0.022 + size * 0.0006;
  const chrome = CHROME();
  const flat = (shape, x) => {
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.008, bevelThickness: 0.003, bevelSize: 0.0025, bevelSegments: 2, curveSegments: 16 });
    geo.rotateX(Math.PI / 2); geo.translate(0, 0.004, 0);
    mesh(geo, chrome, g, x, 0, 0);
  };
  const ringShape = new THREE.Shape().absarc(0, 0, R, 0, Math.PI * 2);
  ringShape.holes.push(new THREE.Path().absarc(0, 0, R * 0.55, 0, Math.PI * 2, true));
  flat(ringShape, 0);                                  // накидна частина (на болті)
  const bar = new THREE.Shape();
  bar.moveTo(R * 0.8, -R * 0.5); bar.lineTo(len, -R * 0.38); bar.lineTo(len, R * 0.38); bar.lineTo(R * 0.8, R * 0.5);
  flat(bar, 0);
  const jaw = new THREE.Shape();
  jaw.absarc(0, 0, R * 1.05, 0.55, Math.PI * 2 - 0.55);
  jaw.lineTo(-R * 0.05, -R * 0.42); jaw.lineTo(-R * 0.05, R * 0.42);
  flat(jaw, len + R * 0.75);                           // ріжкова частина
  label(g, String(size), len / 2, 0.03, 0, 0.001);
}
function toolModel(id) {
  const g = new THREE.Group();
  if (id === 'screw') {
    cylX(g, 0.024, 0.11, '#e8871e', 0.095, 0, 0, 8);
    for (const x of [0.06, 0.09, 0.12]) torus(g, 0.0245, 0.003, '#222', x, 0, 0).rotation.y = Math.PI / 2;
    cylX(g, 0.026, 0.012, '#222', 0.155, 0, 0);
    cylX(g, 0.007, 0.14, '#dfe5ec', -0.03, 0, 0, 10, 0.75, 0.25);
    box(g, 0.02, 0.003, 0.012, '#dfe5ec', -0.105, 0, 0, 0.75);
  } else if (id === 'plug') {
    cyl(g, 0.023, 0.06, '#dfe5ec', 0, 0.03, 0, 6, 0.75, 0.25);
    cyl(g, 0.012, 0.07, '#dfe5ec', 0, 0.095, 0, 12, 0.75, 0.25);
    cyl(g, 0.028, 0.025, '#aab4bf', 0, 0.14, 0, 20, 0.75, 0.3);
    box(g, 0.17, 0.016, 0.022, '#dfe5ec', 0.095, 0.14, 0, 0.75, 0.25);
    cylX(g, 0.017, 0.08, '#c62828', 0.2, 0.14, 0);
  } else if (id === 'scan') {
    box(g, 0.13, 0.04, 0.18, '#e8871e', 0, 0.01, 0);
    box(g, 0.1, 0.005, 0.1, '#0d2b1c', 0, 0.033, -0.02);
  } else if (id === 'spray') {
    cylX(g, 0.035, 0.15, '#1d4fa8', 0.07, 0.02, 0);
    cylX(g, 0.036, 0.04, '#e8c547', 0.07, 0.02, 0);
    cylX(g, 0.014, 0.03, '#c62828', -0.02, 0.02, 0);
    cylX(g, 0.004, 0.07, '#c62828', -0.065, 0.02, 0, 8);
  } else if (id !== 'hand') {
    spanner(g, TOOLS[id][1], +id.slice(1));
  }
  return g;
}
