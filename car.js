// Машина, моторний відсік, колеса, знімні деталі та болти
const car = new THREE.Group(); scene.add(car);
const paint = new THREE.MeshPhysicalMaterial({ color: '#c0392b', metalness: 0.45, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 });
const glass = new THREE.MeshPhysicalMaterial({ color: '#8fc4dd', metalness: 0.3, roughness: 0.05, transparent: true, opacity: 0.25, side: THREE.DoubleSide });
const tag = (o, data) => o.traverse(x => Object.assign(x.userData, data));
const lamp = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.25, roughness: 0.15, metalness: 0.4 });

// форма збоку (z, y), видавлена по ширині від x0 до x0+width
function profile(shape, x0, width, material, parent = car) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: width - 0.03, bevelThickness: 0.015, bevelSize: 0.012, bevelOffset: -0.012, bevelSegments: 3, curveSegments: 24 });
  g.rotateY(-Math.PI / 2);
  return mesh(g, material, parent, x0 + width - 0.015, 0, 0);
}
const side = new THREE.Shape();
side.moveTo(-2.05, 0.36);
side.lineTo(-1.8, 0.3); side.absarc(-1.35, 0.33, 0.45, Math.PI, 0, true);
side.lineTo(0.9, 0.3); side.absarc(1.35, 0.33, 0.45, Math.PI, 0, true);
side.lineTo(2.04, 0.38);
side.quadraticCurveTo(2.1, 0.8, 1.98, 0.93);
side.quadraticCurveTo(1.4, 1.06, 0.62, 1.07);
[[0.55, 1.07], [0.55, 0.4], [-0.4, 0.4], [-0.4, 1.07], [-1.55, 1.07]].forEach(p => side.lineTo(...p));   // проріз дверей
side.quadraticCurveTo(-2.0, 1.05, -2.07, 0.9);
side.lineTo(-2.05, 0.36);
profile(side, -0.9, 0.11, paint);
profile(side, 0.79, 0.11, paint);
rbox(car, 1.6, 0.76, 1.32, 0.04, paint, 0, 0.69, -1.32);              // багажник
box(car, 1.6, 0.05, 1.31, '#1b1e23', 0, 0.36, 0);                     // підлога салону
box(car, 1.46, 0.05, 1.45, '#1b1e23', 0, 0.36, 1.3);                  // дно відсіку
box(car, 1.58, 0.68, 0.06, '#1b1e23', 0, 0.73, 0.62);                 // щит моторного відсіку
[-0.755, 0.755].forEach(x => box(car, 0.02, 0.45, 1.3, '#15171a', x, 0.62, 1.3)); // підкрилки

// салон
[[0.6, 1.06, 0.08, 1.53], [-1.05, 1.54, -1.55, 1.06]].forEach(([z1, y1, z2, y2]) => {   // лобове і заднє скло
  const g = box(car, 1.5, Math.hypot(z2 - z1, y2 - y1), 0.01, '#000', 0, (y1 + y2) / 2, (z1 + z2) / 2);
  g.material = glass; g.rotation.x = Math.atan2(z2 - z1, y2 - y1);
});
[-0.76, 0.76].forEach(x => { box(car, 0.01, 0.46, 0.55, '#000', x, 1.29, -0.8).material = glass; });
rbox(car, 1.6, 1.2, 0.07, 0.03, paint, 0, 1.55, -0.48).rotation.x = Math.PI / 2; // дах
const pillar = (x, z1, y1, z2, y2) => { const b = box(car, 0.08, Math.hypot(z2 - z1, y2 - y1), 0.07, '#000', x, (y1 + y2) / 2, (z1 + z2) / 2); b.material = paint; b.rotation.x = Math.atan2(z2 - z1, y2 - y1); };
[-0.77, 0.77].forEach(x => { pillar(x, 0.6, 1.06, 0.08, 1.54); pillar(x, -0.5, 1.06, -0.5, 1.54); pillar(x, -1.55, 1.06, -1.05, 1.55); });
[-0.35, 0.35].forEach(x => {          // сидіння (x > 0 — водійське)
  const seat = [rbox(car, 0.42, 0.45, 0.13, 0.06, '#2b2f36', x, 1.14, -0.55), rbox(car, 0.2, 0.15, 0.1, 0.04, '#2b2f36', x, 1.42, -0.57),
    rbox(car, 0.42, 0.14, 0.42, 0.05, '#2b2f36', x, 0.85, -0.3)];
  box(car, 0.3, 0.4, 0.3, '#15171a', x, 0.58, -0.3);
  if (x > 0) seat.forEach(o => tag(o, { seat: true }));
});
const wheelRim = torus(car, 0.14, 0.021, '#111', 0.35, 0.98, 0.12); wheelRim.rotation.x = -0.3; tag(wheelRim, { dash: true });
for (let i = 0; i < 3; i++) {          // спиці
  const arm = new THREE.Group(); arm.rotation.z = i * Math.PI * 2 / 3 + Math.PI / 3; wheelRim.add(arm);
  tag(box(arm, 0.025, 0.14, 0.015, '#22262c', 0, 0.07, 0), { dash: true });
}
tag(cylZ(wheelRim, 0.045, 0.035, '#2b2f36', 0, 0, 0), { dash: true });
tube(car, [[0.35, 0.98, 0.12], [0.35, 0.92, 0.28], [0.35, 0.88, 0.44]], 0.03, '#15171a');   // рульова колонка
// дзеркала, ручки, стики дверей, двірники
[-1, 1].forEach(s => {
  box(car, 0.025, 0.035, 0.16, '#dfe5ec', s * 0.91, 0.9, -0.95, 0.8, 0.2);
  box(car, 0.006, 0.6, 0.008, '#200', s * 0.904, 0.7, -1.0);
  box(car, 0.03, 0.08, 1.75, '#1a1c20', s * 0.9, 0.36, 0);
});
[-0.55, 0.12].forEach(x => tube(car, [[x, 1.09, 0.66], [x + 0.45, 1.13, 0.56]], 0.009, '#111'));
// перед і зад
rbox(car, 1.82, 0.27, 0.16, 0.06, paint, 0, 0.46, 2.04);
box(car, 1.2, 0.08, 0.03, '#111', 0, 0.39, 2.125);
box(car, 1.56, 0.34, 0.05, '#14161a', 0, 0.73, 1.99);
for (let i = 0; i < 4; i++) box(car, 0.82, 0.022, 0.03, '#dfe5ec', 0, 0.63 + i * 0.065, 2.02, 0.85, 0.2);
[-1, 1].forEach(s => {
  rbox(car, 0.36, 0.23, 0.08, 0.05, mat('#cfd6de', 0.8, 0.25), s * 0.61, 0.75, 2.01);   // фара
  cylZ(car, 0.085, 0.02, '#15171a', s * 0.61, 0.75, 2.055, 32);
  cylZ(car, 0.07, 0.025, '#fff', s * 0.61, 0.75, 2.062, 32).material = lamp('#fff4cf');
  torus(car, 0.085, 0.008, '#dfe5ec', s * 0.61, 0.75, 2.066, 0.8, 0.2);
  rbox(car, 0.09, 0.06, 0.04, 0.02, lamp('#ff9a1f'), s * 0.76, 0.6, 2.01);
  cylZ(car, 0.05, 0.03, '#f5f1d8', s * 0.68, 0.46, 2.13);
  rbox(car, 0.35, 0.18, 0.06, 0.04, lamp('#b01515'), s * 0.62, 0.85, -2.06);
});
rbox(car, 1.82, 0.27, 0.14, 0.05, paint, 0, 0.46, -2.04);
cylZ(car, 0.05, 0.16, '#8d96a1', -0.5, 0.32, -2.1, 16, 0.8);
const plateMat = new THREE.MeshBasicMaterial({ map: canvasTexture(256, 64, g => {
  g.fillStyle = '#eee'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#1557a8'; g.fillRect(0, 0, 28, 64); g.fillStyle = '#ffd500'; g.fillRect(4, 40, 20, 14);
  g.fillStyle = '#111'; g.font = 'bold 40px monospace'; g.textAlign = 'center'; g.fillText('AT 2027 BK', 142, 46, 215);
}) });
mesh(new THREE.PlaneGeometry(0.48, 0.12), plateMat, car, 0, 0.5, 2.135);
mesh(new THREE.PlaneGeometry(0.48, 0.12), plateMat, car, 0, 0.55, -2.115).rotation.y = Math.PI;

const hood = new THREE.Group(); hood.position.set(0, 1.09, 0.62); car.add(hood);
const HOOD_CLOSED = 0.085;
hood.rotation.x = HOOD_CLOSED;
rbox(hood, 1.58, 1.43, 0.045, 0.02, paint, 0, 0, 0.715).rotation.x = Math.PI / 2;
[-0.4, 0.4].forEach(x => box(hood, 0.02, 0.012, 1.2, '#7a1f16', x, 0.026, 0.72, 0.5));
box(hood, 1.4, 0.02, 1.2, '#2a2d33', 0, -0.03, 0.72);
let hoodOpen = false;
rbox(car, 1.6, 0.09, 0.09, 0.02, paint, 0, 0.91, 1.975);               // планка під капотом

/* ---------- Двері ---------- */
const doors = [-1, 1].map(s => {
  const g = new THREE.Group(); g.position.set(s * 0.855, 0, 0.55); car.add(g);
  box(g, 0.08, 0.66, 0.952, '#000', 0, 0.735, -0.476).material = paint;
  box(g, 0.02, 0.5, 0.82, '#2b2f36', -s * 0.047, 0.72, -0.475);       // обшивка
  box(g, 0.05, 0.06, 0.4, '#15171a', -s * 0.075, 0.82, -0.55);        // підлокітник
  box(g, 0.025, 0.035, 0.16, '#dfe5ec', s * 0.055, 0.9, -0.7, 0.8, 0.2);
  box(g, 0.12, 0.05, 0.09, '#111', s * 0.085, 1.04, -0.1);            // дзеркало
  rbox(g, 0.12, 0.13, 0.17, 0.035, paint, s * 0.17, 1.09, -0.1);
  box(g, 0.09, 0.09, 0.006, '#cfe6f5', s * 0.17, 1.09, -0.19, 0.9, 0.1);
  const sh = new THREE.Shape();
  [[-0.02, 1.07], [-0.47, 1.49], [-0.93, 1.5], [-0.93, 1.07]].forEach((p, i) => sh[i ? 'lineTo' : 'moveTo'](...p));
  const geo = new THREE.ShapeGeometry(sh); geo.rotateY(-Math.PI / 2);
  mesh(geo, glass, g, -s * 0.07).castShadow = false;
  const d = { g, open: false, angle: -s * 1.05 };
  tag(g, { door: d });
  return d;
});

/* ---------- Панель приладів ---------- */
tag(rbox(car, 1.6, 0.2, 0.18, 0.04, mat('#1b1e23'), 0, 0.94, 0.5), { dash: true });
const dashCanvas = document.createElement('canvas'); dashCanvas.width = 512; dashCanvas.height = 240;
const dashTex = new THREE.CanvasTexture(dashCanvas);
const screen3d = mesh(new THREE.PlaneGeometry(0.38, 0.178), new THREE.MeshBasicMaterial({ map: dashTex }), car, 0.35, 1.125, 0.402);
screen3d.rotation.y = Math.PI; tag(screen3d, { dash: true });

/* ---------- Колеса ---------- */
function wheelModel(g, s) {          // центр у (0,0,0), зовнішній бік дивиться в бік s по X
  const rubber = mat('#151618', 0, 0.95);
  const pts = [[0.235, -0.11], [0.3, -0.125], [0.35, -0.1], [0.362, -0.05], [0.362, 0.05], [0.35, 0.1], [0.3, 0.125], [0.235, 0.11]].map(([r, h]) => new THREE.Vector2(r, h));
  mesh(new THREE.LatheGeometry(pts, 48), rubber, g).rotation.z = Math.PI / 2;
  for (let i = 0; i < 36; i++) {     // протектор
    const a = i / 36 * Math.PI * 2;
    box(g, 0.17, 0.012, 0.022, '#0b0c0d', 0, Math.sin(a) * 0.364, Math.cos(a) * 0.364, 0, 1).rotation.x = -a + Math.PI / 2;
  }
  const rim = mat('#cfd6de', 0.8, 0.28);
  mesh(new THREE.CylinderGeometry(0.237, 0.237, 0.2, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#8d96a1', metalness: 0.7, roughness: 0.4, side: THREE.DoubleSide }), g).rotation.z = Math.PI / 2;
  mesh(new THREE.TorusGeometry(0.228, 0.014, 10, 48), rim, g, s * 0.108, 0, 0).rotation.y = Math.PI / 2;
  for (let i = 0; i < 5; i++) {      // спиці
    const spoke = new THREE.Group(); spoke.rotation.x = i / 5 * Math.PI * 2 + Math.PI / 5; g.add(spoke);
    mesh(new THREE.BoxGeometry(0.03, 0.15, 0.045), rim, spoke, s * 0.092, 0.155, 0);
  }
  cylX(g, 0.115, 0.035, '#bfc7d0', s * 0.085, 0, 0, 40, 0.8, 0.3);
  cylX(g, 0.03, 0.03, '#2e6fb7', s * 0.11, 0, 0, 24, 0.6, 0.3);
  return g;
}
[[-0.87, 1.35], [-0.87, -1.35], [0.87, -1.35]].forEach(([x, z]) => {
  const g = new THREE.Group(); g.position.set(x, 0.36, z); car.add(g); wheelModel(g, Math.sign(x));
});
// маточина і гальмівний диск під переднім правим колесом
cylX(car, 0.22, 0.03, '#9aa3ad', 0.83, 0.36, 1.35, 48, 0.85, 0.35);
cylX(car, 0.09, 0.07, '#5b636d', 0.855, 0.36, 1.35, 24, 0.7);
for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; cylX(car, 0.009, 0.034, '#333940', 0.83, 0.36 + Math.sin(a) * 0.17, 1.35 + Math.cos(a) * 0.17, 8); }
[-1, 1].forEach(s => tube(car, [[0.3 * s, 0.4, 1.35], [0.8 * s, 0.36, 1.35]], 0.03, '#2b3037', 0.6, 0.4));

/* ---------- Незнімне під капотом ---------- */
rbox(car, 0.66, 0.36, 0.42, 0.04, mat('#6a737e', 0.7, 0.5), 0, 0.57, 1.18);     // блок
rbox(car, 0.64, 0.09, 0.32, 0.02, mat('#9aa3ad', 0.75, 0.4), 0, 0.785, 1.18);    // головка
for (let i = -3; i <= 3; i++) box(car, 0.012, 0.22, 0.43, '#59616c', i * 0.09, 0.56, 1.18, 0.7);
// впускний колектор
cylX(car, 0.055, 0.56, '#20242a', 0, 0.78, 0.76, 20, 0.3, 0.4);
[-0.21, -0.07, 0.07, 0.21].forEach(x => tube(car, [[x, 0.75, 0.98], [x, 0.89, 0.9], [x, 0.86, 0.78], [x, 0.8, 0.76]], 0.033, '#2b3038', 0.3, 0.45));
cylX(car, 0.014, 0.52, '#dfe5ec', 0, 0.815, 1.005, 10, 0.85, 0.25);             // паливна рампа
// випускний колектор
[-0.26, -0.17, -0.08].forEach(x => tube(car, [[x, 0.73, 1.38], [x, 0.66, 1.52], [-0.17, 0.52, 1.6], [-0.17, 0.4, 1.56]], 0.028, '#8a5a3c', 0.7, 0.55));
// радіатор з вентилятором
box(car, 1.16, 0.4, 0.06, '#20252b', 0, 0.63, 1.85, 0.5);
for (let i = -18; i <= 18; i++) box(car, 0.007, 0.36, 0.064, '#596270', i * 0.03, 0.63, 1.851, 0.7);
rbox(car, 1.2, 0.06, 0.09, 0.02, '#15171a', 0, 0.855, 1.85);
torus(car, 0.16, 0.014, '#15171a', -0.35, 0.62, 1.79);
for (let i = 0; i < 7; i++) { const g = new THREE.Group(); g.position.set(-0.35, 0.62, 1.79); g.rotation.z = i / 7 * Math.PI * 2; car.add(g); box(g, 0.055, 0.12, 0.008, '#2b3037', 0, 0.085, 0).rotation.y = 0.5; }
cylZ(car, 0.045, 0.05, '#15171a', -0.35, 0.62, 1.79);
// бачки
rbox(car, 0.15, 0.17, 0.16, 0.05, new THREE.MeshStandardMaterial({ color: '#f3f0e6' }), -0.62, 0.79, 1.06);
box(car, 0.13, 0.07, 0.14, '#e8508c', -0.62, 0.745, 1.06);
cyl(car, 0.035, 0.03, '#222', -0.62, 0.89, 1.06, 12);
cyl(car, 0.075, 0.09, '#dfe5ec', -0.6, 0.83, 0.77, 24, 0.3);
cyl(car, 0.04, 0.025, '#e8c547', -0.6, 0.885, 0.77, 12);
rbox(car, 0.13, 0.1, 0.1, 0.03, '#2e6fb7', 0.63, 0.72, 1.74); cyl(car, 0.03, 0.03, '#111', 0.63, 0.785, 1.74, 12);
// опори стійок, блок запобіжників, гудок
[-0.63, 0.63].forEach(x => {
  cyl(car, 0.11, 0.06, '#2b3037', x, 0.9, 0.72, 32, 0.6); cyl(car, 0.035, 0.03, '#8d96a1', x, 0.94, 0.72, 16, 0.8);
  for (let i = 0; i < 3; i++) cyl(car, 0.013, 0.02, '#dfe5ec', x + Math.cos(i * 2.09) * 0.075, 0.94, 0.72 + Math.sin(i * 2.09) * 0.075, 6, 0.8);
});
rbox(car, 0.17, 0.12, 0.22, 0.02, '#15171a', -0.62, 0.6, 1.62);
for (let i = 0; i < 4; i++) box(car, 0.03, 0.015, 0.05, ['#e8c547', '#c62828', '#2e6fb7', '#3f8f52'][i], -0.675 + i * 0.037, 0.667, 1.62);
// двигун: шків, щуп, патрубки з хомутами, дроти
cylZ(car, 0.09, 0.05, '#3a414b', 0.2, 0.55, 1.53, 32, 0.7);
cylZ(car, 0.035, 0.07, '#dfe5ec', 0.2, 0.55, 1.53, 16, 0.8);
tube(car, [[-0.34, 0.6, 1.02], [-0.39, 0.82, 1.0], [-0.39, 0.9, 1.0]], 0.008, '#aab4bf', 0.8, 0.3);
torus(car, 0.022, 0.006, '#e8c547', -0.39, 0.925, 1.0);
tube(car, [[-0.3, 0.76, 1.3], [-0.42, 0.86, 1.6], [-0.48, 0.74, 1.82]], 0.034, '#111316');
tube(car, [[0.15, 0.45, 1.4], [0.3, 0.42, 1.66], [0.42, 0.52, 1.82]], 0.034, '#111316');
[[-0.47, 0.75, 1.79], [0.4, 0.51, 1.79]].forEach(p => torus(car, 0.036, 0.006, '#dfe5ec', ...p, 0.8, 0.2));
tube(car, [[-0.55, 0.72, 1.32], [-0.52, 0.91, 1.14], [-0.4, 0.91, 0.9], [-0.22, 0.8, 0.76]], 0.05, '#17191c');  // повітропровід
tube(car, [[-0.55, 0.64, 1.64], [-0.5, 0.8, 0.9], [0, 0.88, 0.67], [0.55, 0.85, 0.68], [0.64, 0.82, 0.8]], 0.012, '#c62828');
tube(car, [[-0.55, 0.62, 1.64], [-0.47, 0.76, 0.86], [0, 0.85, 0.66], [0.45, 0.8, 0.7]], 0.01, '#e8c547');
rbox(car, 0.36, 0.34, 0.38, 0.03, '#2c313a', -0.55, 0.63, 1.45);                // корпус фільтра
box(car, 0.34, 0.03, 0.28, '#15171a', 0.55, 0.53, 0.95);                        // полиця АКБ

/* ---------- Знімні деталі ---------- */
const PARTS = {};
function part(id, name, build, o = {}) {
  const g = new THREE.Group(); car.add(g);
  build(g);
  g.traverse(x => x.userData.part = id);
  PARTS[id] = { id, name, g, ...o };
}
part('airCover', 'кришка фільтра', g => {
  rbox(g, 0.35, 0.37, 0.05, 0.02, '#353c46', -0.55, 0.875, 1.45).rotation.x = Math.PI / 2;
  [-0.06, 0, 0.06].forEach(d => box(g, 0.22, 0.008, 0.02, '#4a525e', -0.55, 0.902, 1.45 + d));
});
part('airFilter', 'повітряний фільтр', g => {
  box(g, 0.3, 0.02, 0.32, '#c62828', -0.55, 0.81, 1.45);
  for (let i = -6; i <= 6; i++) box(g, 0.014, 0.038, 0.28, i % 2 ? '#e5d9a8' : '#d3c285', -0.55 + i * 0.021, 0.835, 1.45, 0, 0.95);
}, { replace: true });
part('battery', 'акумулятор', g => {
  rbox(g, 0.3, 0.23, 0.24, 0.02, '#20262e', 0.55, 0.66, 0.95);
  box(g, 0.302, 0.09, 0.242, '#2e6fb7', 0.55, 0.65, 0.95);
  box(g, 0.29, 0.02, 0.23, '#15171a', 0.55, 0.78, 0.95);
  for (let i = -2; i <= 2; i++) cyl(g, 0.015, 0.012, '#e8c547', 0.55 + i * 0.03, 0.793, 1.02, 12);
  [0.46, 0.64].forEach(x => cyl(g, 0.022, 0.04, '#aab4bf', x, 0.8, 0.95, 16, 0.8));
  label(g, '12V 60Ah', 0.55, 0.66, 1.08, 0.22);
}, { replace: true });
const cable = (id, name, x, c) => part(id, name, g => { box(g, 0.055, 0.025, 0.055, '#aab4bf', x, 0.815, 0.95, 0.8); tube(g, [[x, 0.815, 0.95], [x, 0.85, 0.82], [x, 0.72, 0.63]], 0.016, c); }, { aside: [0, 0.09, -0.14] });
cable('minus', 'мінусовий провід', 0.46, '#111');
cable('plus', 'плюсовий провід', 0.64, '#c62828');
part('clamp', 'притискна планка', g => box(g, 0.34, 0.035, 0.05, '#9aa3ad', 0.55, 0.565, 1.1, 0.75));
part('engCover', 'декоративна кришка', g => {
  rbox(g, 0.62, 0.34, 0.055, 0.025, mat('#252a33', 0.5, 0.35), 0, 0.955, 1.18).rotation.x = Math.PI / 2;
  [-0.09, 0.09].forEach(z => box(g, 0.44, 0.006, 0.015, '#c62828', 0, 0.985, 1.18 + z, 0.6));
  label(g, '16 VALVE', 0, 1.02, 1.18, 0.26);
});
const coilX = [-0.21, -0.07, 0.07, 0.21];
part('coils', 'котушки запалювання', g => coilX.forEach(x => {
  rbox(g, 0.085, 0.17, 0.085, 0.02, '#181b20', x, 0.875, 1.15).rotation.x = Math.PI / 2;
  box(g, 0.05, 0.035, 0.05, '#2e6fb7', x, 0.93, 1.2);
  cyl(g, 0.02, 0.04, '#111', x, 0.825, 1.15, 12);
}));
part('belt', 'приводний ремінь', g => tube(g, [[0.17, 0.47, 1.54], [0.3, 0.5, 1.54], [0.53, 0.63, 1.54], [0.52, 0.74, 1.54], [0.36, 0.83, 1.54], [0.25, 0.8, 1.54], [0.11, 0.57, 1.54]], 0.015, '#050505', 0, 1, true), { replace: true });
part('alternator', 'генератор', g => {
  cylZ(g, 0.11, 0.16, '#b9c0c8', 0.46, 0.68, 1.42, 32, 0.75, 0.35);
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; box(g, 0.012, 0.012, 0.1, '#59616c', 0.46 + Math.cos(a) * 0.11, 0.68 + Math.sin(a) * 0.11, 1.42, 0.7); }
  cylZ(g, 0.05, 0.05, '#3a414b', 0.46, 0.68, 1.54, 24, 0.75);
  cylZ(g, 0.018, 0.08, '#dfe5ec', 0.46, 0.68, 1.54, 6, 0.85);
  [0.4, 0.53].forEach(x => box(g, 0.055, 0.05, 0.055, '#9aa3ad', x, 0.763, 1.39, 0.7));   // вушка під болти
}, { replace: true });
part('wheel', 'колесо', g => { const w = new THREE.Group(); w.position.set(0.87, 0.36, 1.35); g.add(w); wheelModel(w, 1); });
part('caliper', 'супорт (не рви шланг!)', g => {
  rbox(g, 0.19, 0.14, 0.13, 0.035, mat('#d0211c', 0.5, 0.3), 0.857, 0.535, 1.29).rotation.y = Math.PI / 2;
  tube(g, [[0.8, 0.57, 1.24], [0.72, 0.66, 1.15], [0.66, 0.58, 1.0]], 0.012, '#111');
}, { aside: [-0.02, 0.2, -0.3] });
part('pads', 'гальмівні колодки', g => [0.808, 0.852].forEach(x => { box(g, 0.012, 0.11, 0.15, '#59616c', x, 0.52, 1.29, 0.8); box(g, 0.008, 0.09, 0.13, '#8a5a32', x + (x < 0.83 ? 0.009 : -0.009), 0.52, 1.29, 0, 0.95); }), { replace: true });

/* ---------- Болти ---------- */
const GROUPS = {};
function bolts(id, name, tool, nm, positions, o = {}) {
  GROUPS[id] = { id, name, tool, nm, turns: o.turns || 2, replace: o.replace, seq: o.seq, list: positions.map(p => {
    const g = new THREE.Group(); g.position.set(...p); car.add(g);
    if (o.side) g.rotation.z = -Math.PI / 2;
    if (o.down) g.rotation.z = Math.PI;           // болт знизу машини       // болт дивиться вбік (колесо)
    const spin = new THREE.Group(); g.add(spin);
    const k = o.size || 1;
    const shaft = new THREE.Group(); spin.add(shaft); shaft.scale.setScalar(k);
    cyl(shaft, 0.009, 0.042, '#8d96a1', 0, -0.021, 0, 10, 0.85, 0.35);
    for (let i = 1; i < 6; i++) torus(shaft, 0.0092, 0.0013, '#aab4bf', 0, -i * 0.007, 0, 0.85).rotation.x = Math.PI / 2;
    cyl(shaft, 0.025, 0.005, '#aab4bf', 0, 0.0025, 0, 24, 0.85, 0.3);
    cyl(shaft, 0.018, 0.019, '#e3e8ee', 0, 0.0145, 0, tool === 'screw' ? 24 : 6, 0.85, 0.22);
    if (tool === 'screw') { box(shaft, 0.026, 0.003, 0.005, '#111', 0, 0.025, 0); box(shaft, 0.005, 0.003, 0.026, '#111', 0, 0.025, 0); }
    else cyl(shaft, 0.007, 0.003, '#8d96a1', 0, 0.025, 0, 12, 0.85);
    if (tool === 'plug') { cyl(shaft, 0.011, 0.032, '#f4f4ef', 0, 0.038, 0, 14); cyl(shaft, 0.005, 0.014, '#dfe5ec', 0, 0.06, 0, 8, 0.85); }
    const glow = mesh(new THREE.TorusGeometry(0.031 * k, 0.0035, 8, 28), new THREE.MeshBasicMaterial({ color: '#ffd23f' }), g, 0, 0.006, 0);
    glow.rotation.x = Math.PI / 2; glow.castShadow = false; glow.visible = false;
    const hit = mesh(new THREE.SphereGeometry(0.042, 8, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), g, 0, 0.02, 0);
    hit.castShadow = false;
    const b = { g, spin, glow, on: true };
    g.traverse(x => x.userData.bolt = b);
    return b;
  }) };
}
bolts('airScrews', 'гвинти кришки фільтра', 'screw', 4, [[-0.69, 0.9, 1.31], [-0.41, 0.9, 1.31], [-0.69, 0.9, 1.59], [-0.41, 0.9, 1.59]]);
bolts('minusB', 'клему мінус (−)', 'k10', 6, [[0.46, 0.83, 0.95]]);
bolts('plusB', 'клему плюс (+)', 'k10', 6, [[0.64, 0.83, 0.95]]);
bolts('clampB', 'болти притискної планки', 'k13', 12, [[0.42, 0.585, 1.1], [0.68, 0.585, 1.1]], { turns: 3 });
bolts('engNuts', 'гайки декоративної кришки', 'k8', 8, [[-0.27, 0.985, 1.05], [0.27, 0.985, 1.05], [-0.27, 0.985, 1.31], [0.27, 0.985, 1.31]]);
bolts('coilB', 'болти котушок', 'k10', 10, coilX.map(x => [x, 0.925, 1.09]), { turns: 3 });
bolts('plugs', 'свічки запалювання', 'plug', 25, coilX.map(x => [x, 0.835, 1.15]), { turns: 4, replace: true });
bolts('tension', 'натягувач ременя', 'k15', 40, [[0.15, 0.875, 1.5]]);
bolts('altB', 'болти генератора', 'k13', 45, [[0.4, 0.79, 1.39], [0.53, 0.79, 1.39]], { turns: 4 });
const lugPos = [0, 1, 2, 3, 4].map(i => [0.977, 0.36 + Math.cos(i * 1.2566) * 0.072, 1.35 + Math.sin(i * 1.2566) * 0.072]);
bolts('lugs', 'гайки колеса', 'k19', 110, lugPos, { turns: 3, side: true, size: 1.1, seq: [0, 2, 4, 1, 3] });
bolts('calB', 'болти супорта', 'k13', 30, [[0.925, 0.55, 1.23], [0.925, 0.55, 1.355]], { turns: 3, side: true });

/* ---------- Днище: масло і вихлоп ---------- */
rbox(car, 0.42, 0.08, 0.36, 0.02, mat('#59616c', 0.7, 0.45), 0, 0.32, 1.18);      // піддон
rbox(car, 0.24, 0.12, 0.5, 0.04, mat('#6a737e', 0.7, 0.5), 0, 0.33, 0.65);       // коробка передач
tube(car, [[0, 0.33, 0.4], [0, 0.35, -1.3]], 0.03, '#2b3037', 0.6, 0.4);          // кардан
tube(car, [[-0.17, 0.4, 1.56], [-0.3, 0.3, 0.9], [-0.4, 0.3, -1.38]], 0.033, '#8a5a3c', 0.7, 0.55);
part('oilFilter', 'масляний фільтр', g => { cyl(g, 0.045, 0.1, '#2e6fb7', 0.14, 0.28, 1.42, 24, 0.5); cyl(g, 0.032, 0.015, '#dfe5ec', 0.14, 0.223, 1.42); }, { replace: true });
part('muffler', 'глушник', g => { cylZ(g, 0.075, 0.6, '#8d96a1', -0.4, 0.3, -1.68, 24, 0.7); cylZ(g, 0.035, 0.2, '#59616c', -0.45, 0.31, -2.05, 16, 0.7); }, { replace: true });
bolts('drain', 'зливну пробку масла', 'k13', 25, [[-0.08, 0.275, 1.12]], { turns: 3, down: true, size: 1.3 });
bolts('muffB', 'хомути глушника', 'k10', 15, [[-0.4, 0.218, -1.48], [-0.4, 0.218, -1.88]], { down: true, size: 1.2 });

/* ---------- Декор салону ---------- */
[[0.53, '#8d96a1'], [0.37, '#8d96a1'], [0.22, '#59616c']].forEach(([x, col]) => {   // педалі
  box(car, 0.09, 0.14, 0.025, col, x, 0.48, 0.42, 0.7).rotation.x = 0.5;
  tube(car, [[x, 0.52, 0.45], [x, 0.7, 0.58]], 0.012, '#222');
});
tube(car, [[0, 0.4, 0.15], [0, 0.72, 0.05]], 0.018, '#8d96a1', 0.8, 0.3);        // важіль передач
cyl(car, 0.04, 0.06, '#111', 0, 0.74, 0.045);
tube(car, [[-0.1, 0.45, -0.25], [-0.1, 0.62, 0.02]], 0.016, '#111');              // ручник
box(car, 0.3, 0.09, 0.015, '#0b0c0d', -0.08, 0.93, 0.405);                        // магнітола
[-0.19, 0.03].forEach(x => cylZ(car, 0.02, 0.02, '#dfe5ec', x, 0.93, 0.39, 16, 0.8));
[-0.62, -0.42, 0.68].forEach(x => { for (let i = 0; i < 3; i++) box(car, 0.13, 0.012, 0.015, '#59616c', x, 0.91 + i * 0.03, 0.402); });
rbox(car, 0.24, 0.07, 0.03, 0.01, mat('#111'), 0, 1.43, 0.14);                    // дзеркало в салоні
tube(car, [[0, 1.42, 0.12], [0, 1.24, 0.12]], 0.002, '#fff');
mesh(new THREE.ConeGeometry(0.045, 0.1, 3), mat('#2f8b45'), car, 0, 1.2, 0.12);    // ялинка-освіжувач
[-0.35, 0.35].forEach(x => tube(car, [[x * 2, 1.3, -0.5], [x * 1.4, 1.15, -0.45], [x * 0.6, 0.93, -0.28]], 0.012, '#c62828'));

/* ---------- Упор капота ---------- */
const prop = new THREE.Group(); car.add(prop);
tube(prop, [[-0.73, 0.93, 1.75], [-0.73, 1.93, 0.95]], 0.012, '#dfe5ec', 0.8, 0.3);
[[0.93, 1.75], [1.93, 0.95]].forEach(([y, z]) => cylX(prop, 0.025, 0.05, '#111', -0.73, y, z));
prop.visible = false;

/* ---------- Підвіска, міст, бак ---------- */
cylX(car, 0.035, 1.56, '#2b3037', 0, 0.37, -1.35, 16, 0.6);                          // задній міст
mesh(new THREE.SphereGeometry(0.1, 20, 14), mat('#3a414b', 0.7, 0.45), car, 0, 0.36, -1.35);   // редуктор
rbox(car, 0.46, 0.13, 0.48, 0.04, mat('#3a414b', 0.5, 0.5), 0.36, 0.32, -1.8);       // паливний бак
[-0.12, 0.12].forEach(d => box(car, 0.5, 0.012, 0.035, '#8d96a1', 0.36, 0.25, -1.8 + d, 0.7));
[-1, 1].forEach(s => {
  tube(car, [[s * 0.6, 0.36, -1.78], [s * 0.6, 0.27, -1.35], [s * 0.6, 0.36, -0.92]], 0.018, '#c62828', 0.5, 0.5);   // ресори
  tube(car, [[s * 0.25, 0.33, 1.2], [s * 0.72, 0.34, 1.32], [s * 0.25, 0.33, 1.52]], 0.022, '#15171a', 0.6, 0.5);  // важелі
  tube(car, [[s * 0.12, 0.34, 0.5], [s * 0.6, 0.33, -0.4], [s * 0.6, 0.34, -1.3]], 0.008, '#b87333', 0.7, 0.4);    // гальмівні трубки
});
[0.35, -0.7].forEach(z => box(car, 1.55, 0.035, 0.09, '#23272e', 0, 0.345, z, 0.6));  // поперечини

/* ---------- Гальмівний підсилювач, стартер, патрубок ---------- */
cylZ(car, 0.095, 0.08, '#15171a', 0.42, 0.82, 0.71, 32, 0.6);
cylZ(car, 0.035, 0.14, '#9aa3ad', 0.42, 0.82, 0.81, 20, 0.8);
rbox(car, 0.08, 0.065, 0.11, 0.025, new THREE.MeshStandardMaterial({ color: '#e9e2c4' }), 0.42, 0.885, 0.82);
cyl(car, 0.022, 0.022, '#e8c547', 0.42, 0.928, 0.82, 16);
[-0.03, 0.03].forEach(d => tube(car, [[0.42 + d, 0.8, 0.86], [0.6 + d, 0.74, 0.9], [0.7, 0.6, 1.1]], 0.007, '#b87333', 0.7, 0.4));
cylX(car, 0.07, 0.2, '#59616c', 0.45, 0.45, 0.82, 24, 0.7);                           // стартер
box(car, 0.08, 0.03, 0.09, '#59616c', 0.15, 0.855, 1.5, 0.7);                       // кронштейн натягувача
tube(car, [[0.15, 0.72, 1.36], [0.15, 0.845, 1.48]], 0.018, '#59616c', 0.7, 0.4);
rbox(car, 0.17, 0.09, 0.15, 0.02, '#15171a', 0.62, 0.8, 0.74);                        // блок реле (сюди йдуть дроти)
tag(rbox(car, 0.42, 0.21, 0.06, 0.025, mat('#1b1e23'), 0.35, 1.12, 0.44), { dash: true });   // щиток приладів
