// Гараж, світло, підйомник, верстак, полиці
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#1b2028');
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 100);
camera.rotation.order = 'YXZ';
scene.add(camera);
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

scene.add(new THREE.HemisphereLight('#e8f0ff', '#6a6258', 0.9));
const sun = new THREE.DirectionalLight('#fff1dc', 0.8);
sun.position.set(2.5, 6, 3.5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0004;
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
scene.add(sun);
[[-3, 2.8, 2], [3, 2.8, -2]].forEach(p => { const l = new THREE.PointLight('#ffe2b8', 0.35, 9); l.position.set(...p); scene.add(l); });

/* ---------- Стіни та підлога ---------- */
const noise = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } };
const concrete = canvasTexture(1024, 1024, (g, w, h) => {
  g.fillStyle = '#7b7f84'; g.fillRect(0, 0, w, h);
  noise(g, w, h, 16000, 0.12);
  for (let i = 0; i < 9; i++) {
    const x = Math.random() * w, y = Math.random() * h, r = 20 + Math.random() * 60;
    const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, '#0007'); s.addColorStop(1, '#0000');
    g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.strokeStyle = '#0005'; g.lineWidth = 4; g.strokeRect(0, 0, w, h); g.strokeRect(0, 0, w / 2, h / 2);
}, 2, 2);
const bricks = canvasTexture(512, 512, (g, w, h) => {
  g.fillStyle = '#8d857b'; g.fillRect(0, 0, w, h);
  for (let row = 0; row < 12; row++) for (let i = -1; i < 6; i++) {
    g.fillStyle = `hsl(${12 + Math.random() * 8},${38 + Math.random() * 12}%,${34 + Math.random() * 10}%)`;
    g.fillRect(i * 102 + (row % 2) * 51 + 3, row * 42.66 + 3, 96, 36);
  }
  noise(g, w, h, 4000, 0.2);
}, 5, 2);
const plane = (w, h, material, x, y, z, ry = 0) => { const o = mesh(new THREE.PlaneGeometry(w, h), material, scene, x, y, z); o.rotation.y = ry; o.castShadow = false; return o; };
// підлога з отвором під оглядову яму
const floorShape = new THREE.Shape([[-6, -6], [6, -6], [6, 6], [-6, 6]].map(p => new THREE.Vector2(...p)));
floorShape.holes.push(new THREE.Path([[-0.55, -1.8], [-0.55, 2.9], [0.55, 2.9], [0.55, -1.8]].map(p => new THREE.Vector2(...p))));
concrete.repeat.set(1 / 6, 1 / 6);
mesh(new THREE.ShapeGeometry(floorShape), new THREE.MeshStandardMaterial({ map: concrete, roughness: 0.75 }), scene).rotation.x = -Math.PI / 2;
const brickMat = new THREE.MeshStandardMaterial({ map: bricks, roughness: 0.95 });
[[0, -6, 0], [0, 6, Math.PI], [-6, 0, Math.PI / 2], [6, 0, -Math.PI / 2]].forEach(([x, z, r]) => {
  plane(12, 4, brickMat, x, 2, z, r);
  plane(12, 1.1, mat('#39424d', 0.1, 0.8), x * 0.998, 0.55, z * 0.998, r);
});
plane(12, 12, mat('#2b3037', 0, 1), 0, 4, 0).rotation.x = Math.PI / 2;
for (let x = -4; x <= 4; x += 4) {
  box(scene, 0.15, 0.2, 12, '#3b424c', x, 3.88, 0, 0.6);
  for (const z of [-3, 1, 4]) {
    box(scene, 0.3, 0.06, 1.2, '#20252c', x, 3.72, z).castShadow = false;
    mesh(new THREE.BoxGeometry(0.22, 0.02, 1.1), new THREE.MeshBasicMaterial({ color: '#fffbea' }), scene, x, 3.68, z).castShadow = false;
  }
}
// ворота, вивіска
for (let i = 0; i < 14; i++) box(scene, 3.6, 0.19, 0.05, i % 2 ? '#9aa4ae' : '#8b959f', 0, 0.12 + i * 0.2, -5.96, 0.5);
[-1.86, 1.86].forEach(x => box(scene, 0.12, 2.9, 0.12, '#e8c547', x, 1.45, -5.93));
plane(3.2, 0.6, new THREE.MeshBasicMaterial({ map: canvasTexture(640, 120, g => {
  g.fillStyle = '#16202b'; g.fillRect(0, 0, 640, 120); g.strokeStyle = '#ffb454'; g.lineWidth = 8; g.strokeRect(8, 8, 624, 104);
  g.fillStyle = '#ffb454'; g.font = 'bold 54px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('СТО «ГАЙКОВИЙ КЛЮЧ»', 320, 62, 590);
}) }), 0, 3.3, -5.93);

/* ---------- Декорації ---------- */
function tyre(p, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  torus(g, 0.25, 0.1, '#17181a', 0, 0, 0, 0, 0.95).rotation.x = Math.PI / 2;
  return g;
}
for (let i = 0; i < 4; i++) tyre(scene, 5.2, 0.11 + i * 0.2, -5);
for (let i = 0; i < 3; i++) tyre(scene, 4.4, 0.11 + i * 0.2, -5.2);
[['#2e6fb7', -5.3, -5.2], ['#b3261e', -4.65, -5.35]].forEach(([c, x, z]) => {
  cyl(scene, 0.29, 0.9, c, x, 0.45, z, 32, 0.5, 0.45);
  for (const y of [0.1, 0.45, 0.8]) torus(scene, 0.29, 0.015, c, x, y, z, 0.6).rotation.x = Math.PI / 2;
});
// інструментальна шафа
box(scene, 1.3, 1, 0.55, '#b3261e', -3.3, 0.6, -5.65, 0.4, 0.35);
for (let i = 0; i < 4; i++) { box(scene, 1.2, 0.2, 0.02, '#9c1f18', -3.3, 0.25 + i * 0.23, -5.36, 0.4); box(scene, 0.9, 0.025, 0.03, '#dfe5ec', -3.3, 0.31 + i * 0.23, -5.34, 0.8, 0.2); }
// щит з інструментом на стіні
box(scene, 0.05, 1.3, 2.8, '#a8895f', -5.95, 2, 0.8);
for (let i = 0; i < 9; i++) { const g = toolModel(['k8', 'k10', 'k13', 'k15', 'k19'][i % 5]); g.rotation.z = -Math.PI / 2; g.scale.setScalar(1.5); g.position.set(-5.9, 2.45, -0.4 + i * 0.3); scene.add(g); }

/* ---------- Верстак з інструментами ---------- */
const bench = new THREE.Group(); scene.add(bench);
box(bench, 0.8, 0.07, 3, '#8a6238', -3, 0.88, 0.8, 0, 0.8);
box(bench, 0.82, 0.025, 3.02, '#5c6570', -3, 0.845, 0.8, 0.7);
box(bench, 0.7, 0.04, 2.9, '#454d57', -3, 0.3, 0.8, 0.6);
[[-3.35, -0.65], [-2.65, -0.65], [-3.35, 2.25], [-2.65, 2.25]].forEach(([x, z]) => box(bench, 0.07, 0.86, 0.07, '#2b3037', x, 0.43, z, 0.6));
const invisible = () => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
Object.keys(TOOLS).filter(id => id !== 'hand').forEach((id, i) => {
  const z = -0.52 + i * 0.245;
  const g = toolModel(id); g.position.set(-3.05, id === 'screw' ? 0.946 : id === 'scan' ? 0.915 : 0.925, z); bench.add(g);
  if (id === 'plug') { g.rotation.x = Math.PI / 2; g.position.set(-3.05, 0.95, z - 0.07); }
  g.scale.setScalar(1.15);
  Object.assign(box(g, 0.36, 0.09, 0.19, '#000', 0.12, 0.03, 0), { castShadow: false, material: invisible() });
  g.traverse(o => o.userData.tool = id);
  label(bench, TOOLS[id][0], -3.27, 1.02, z, 0.3);
});
const tableMat = box(bench, 0.72, 0.012, 0.75, '#1f7a55', -3, 0.922, 1.87, 0, 0.95);
tableMat.userData.table = true;
label(bench, 'Знято — сюди', -3.3, 1.45, 1.87, 0.6);

/* ---------- Смітник і полиця запчастин ---------- */
const bin = new THREE.Group(); bin.position.set(-2.9, 0, 2.9); scene.add(bin);
mesh(new THREE.CylinderGeometry(0.31, 0.26, 0.65, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#3f7a45', side: THREE.DoubleSide, metalness: 0.4 }), bin, 0, 0.33, 0);
torus(bin, 0.31, 0.02, '#2d5a32', 0, 0.66, 0, 0.5).rotation.x = Math.PI / 2;
cyl(bin, 0.26, 0.02, '#1c2a1e', 0, 0.02, 0);
Object.assign(cyl(bin, 0.3, 0.6, '#000', 0, 0.36, 0), { castShadow: false, material: invisible() });
bin.traverse(o => o.userData.bin = true);
label(scene, 'Старі деталі', -2.9, 0.95, 2.9, 0.55);

const shelf = new THREE.Group(); scene.add(shelf);
for (const y of [0.3, 0.86, 1.75]) box(shelf, 0.7, 0.05, 1.7, '#4a5560', 3.1, y, 1.2, 0.6);
for (const z of [0.36, 2.04]) for (const x of [2.77, 3.43]) box(shelf, 0.05, 1.95, 0.05, '#e8871e', x, 0.97, z, 0.4);
[[0.7, 0.45, '#8a6238'], [1.3, 0.43, '#c98a3c'], [1.8, 0.47, '#8a6238']].forEach(([z, y, c]) => box(shelf, 0.45, 0.25, 0.4, c, 3.12, y, z, 0, 0.9));
[0.55, 0.85, 1.55, 1.9].forEach((z, i) => cyl(shelf, 0.09, 0.26, ['#e8c547', '#2e6fb7', '#222', '#b3261e'][i], 3.15, 1.91, z, 16, 0.4));
const newBox = new THREE.Group(); newBox.position.set(3, 1.03, 1.2); shelf.add(newBox);
box(newBox, 0.42, 0.28, 0.5, '#d29a50', 0, 0, 0, 0, 0.9);
box(newBox, 0.43, 0.285, 0.09, '#e9d5a1', 0, 0, 0);
newBox.traverse(o => o.userData.newPart = true);
label(shelf, 'Нові запчастини', 2.75, 1.35, 1.2, 0.7);

/* ---------- Підйомник ---------- */
const liftArms = new THREE.Group(); scene.add(liftArms);
[-1.38, 1.38].forEach(x => {
  box(scene, 0.2, 2.7, 0.24, '#2e6fb7', x, 1.35, -0.75, 0.55, 0.4);
  box(scene, 0.55, 0.04, 0.6, '#1d466f', x, 0.02, -0.75, 0.6);
  const s = Math.sign(x);
  [-0.15, 1.2].forEach(dz => {          // лапи йдуть під пороги, оминаючи колеса
    const arm = box(liftArms, Math.hypot(0.73, dz), 0.05, 0.09, '#e8c547', s * 0.965, 0.19, -0.75 + dz / 2, 0.5);
    arm.rotation.y = Math.atan2(dz, s * 0.73);
    cyl(liftArms, 0.065, 0.05, '#222', s * 0.6, 0.24, -0.75 + dz);
  });
});
const liftButton = new THREE.Group(); liftButton.position.set(1.38, 1.2, -0.6); scene.add(liftButton);
box(liftButton, 0.18, 0.28, 0.08, '#e8c547', 0, 0, 0);
cylZ(liftButton, 0.05, 0.05, '#c62828', 0, 0.03, 0.055);
liftButton.traverse(o => o.userData.lift = true);
label(scene, 'Підйомник', 1.38, 1.5, -0.55, 0.4);

const held = new THREE.Group(); held.position.set(0.28, -0.25, -0.52); camera.add(held);

/* ---------- Ліхтарик і вимикач світла ---------- */
const torch = new THREE.SpotLight('#fff6e0', 0, 6, 0.45, 0.5);
torch.target.position.set(0, 0, -1); camera.add(torch, torch.target);
const flash = () => { torch.intensity = torch.intensity ? 0 : 1.4; beep(500); };
const lightSwitch = new THREE.Group(); lightSwitch.position.set(5.95, 1.35, 3); scene.add(lightSwitch);
box(lightSwitch, 0.06, 0.24, 0.18, '#e8e8e8', 0, 0, 0);
box(lightSwitch, 0.04, 0.1, 0.07, '#c62828', -0.04, 0, 0);
lightSwitch.traverse(o => o.userData.lightSwitch = true);
label(scene, 'Світло', 5.85, 1.65, 3, 0.4);
let lightsOn = true;
function toggleLights() {
  lightsOn = !lightsOn;
  scene.traverse(o => {
    if (o.isHemisphereLight) o.intensity = lightsOn ? 0.9 : 0.15;
    if (o.isDirectionalLight) o.intensity = lightsOn ? 0.8 : 0.03;
    if (o.isPointLight) o.intensity = lightsOn ? 0.35 : 0;
    if (o.geometry?.parameters?.depth === 1.1) o.material.color.set(lightsOn ? '#fffbea' : '#333333');
  });
  beep(lightsOn ? 700 : 350);
}

shelf.position.x = 2.5;                 // стелаж біля стіни

/* ---------- Оглядова яма ---------- */
[-0.575, 0.575].forEach(x => box(scene, 0.05, 1.6, 4.75, '#5b6168', x, -0.81, -0.55, 0, 0.9));
[-2.925, 1.825].forEach(z => box(scene, 1.2, 1.6, 0.05, '#4d535a', 0, -0.81, z, 0, 0.9));
box(scene, 1.2, 0.05, 4.75, '#33383e', 0, -1.63, -0.55, 0, 1);
[-0.59, 0.59].forEach(x => box(scene, 0.08, 0.02, 4.7, '#e8c547', x, 0.01, -0.55));
for (let i = 0; i < 6; i++) box(scene, 1.05, 0.08, 0.14, '#8d96a1', 0, -0.2 - i * 0.26, -2.83 + i * 0.13, 0.6);
const pitHatch = box(scene, 1.05, 0.02, 0.7, '#000', 0, -0.03, -2.53);
pitHatch.material = invisible(); pitHatch.castShadow = false; pitHatch.userData.pit = true;
label(scene, 'Яма', 0, 0.45, -2.85, 0.4);
const pitLight = new THREE.PointLight('#ffe2b8', 0.35, 4); pitLight.position.set(0, -0.4, 0); scene.add(pitLight);

/* ---------- Декор гаража ---------- */
function poster(x, y, z, ry, title, sub, color) {
  const map = canvasTexture(256, 360, k => {
    k.fillStyle = color; k.fillRect(0, 0, 256, 360); k.strokeStyle = '#fff'; k.lineWidth = 8; k.strokeRect(14, 14, 228, 332);
    k.fillStyle = '#fff'; k.textAlign = 'center'; k.font = 'bold 42px system-ui'; k.fillText(title, 128, 150, 210);
    k.font = '26px system-ui'; k.fillText(sub, 128, 220, 210);
  });
  plane(0.8, 1.1, new THREE.MeshStandardMaterial({ map }), x, y, z, ry);
}
poster(-2, 2.1, 5.96, Math.PI, 'МАСЛО', 'міняй вчасно', '#b3261e');
poster(2, 2.1, 5.96, Math.PI, 'ГАЛЬМА', 'це життя', '#1d466f');
poster(5.96, 2.2, -2.5, -Math.PI / 2, 'ШИНИ', 'перевір тиск', '#2f6b42');
const clock = canvasTexture(256, 256, k => {
  k.fillStyle = '#f4f1e8'; k.beginPath(); k.arc(128, 128, 120, 0, 7); k.fill(); k.lineWidth = 12; k.stroke();
  for (let i = 0; i < 12; i++) k.fillRect(124 + Math.sin(i / 6 * Math.PI) * 98, 124 - Math.cos(i / 6 * Math.PI) * 98, 8, 8);
  k.lineWidth = 9; k.beginPath(); k.moveTo(128, 50); k.lineTo(128, 128); k.lineTo(180, 150); k.stroke();
});
plane(0.6, 0.6, new THREE.MeshBasicMaterial({ map: clock, transparent: true }), 0, 2.6, 5.96, Math.PI);
// компресор зі шлангом
cylX(scene, 0.3, 1, '#b3261e', -4.6, 0.45, 5.2, 32, 0.5);
box(scene, 0.45, 0.28, 0.35, '#2b3037', -4.6, 0.88, 5.2, 0.6);
[-4.95, -4.25].forEach(x => box(scene, 0.08, 0.2, 0.4, '#222', x, 0.1, 5.2));
tube(scene, [[-4.3, 0.9, 5.2], [-3.8, 0.1, 5], [-3, 0.03, 4.5], [-3.4, 0.03, 4]], 0.022, '#111');
// вогнегасники
[2.35, 2.7].forEach(x => { cyl(scene, 0.11, 0.5, '#c62828', x, 0.25, -5.75); cyl(scene, 0.035, 0.1, '#222', x, 0.55, -5.75); });
// диван і столик з кавою
const sofa = new THREE.Group(); scene.add(sofa);
box(sofa, 1.86, 0.16, 0.72, '#22303f', 4.4, 0.08, 5.32, 0, 0.95);        // основа стоїть на підлозі
box(sofa, 1.6, 0.3, 0.7, '#3d5a80', 4.4, 0.3, 5.3, 0, 0.95);
rbox(sofa, 0.42, 0.14, 0.45, 0.06, mat('#e9e2c4'), 4.95, 0.52, 5.3);
box(sofa, 1.6, 0.6, 0.18, '#34506f', 4.4, 0.7, 5.62, 0, 0.95);
[3.55, 5.25].forEach(x => box(sofa, 0.16, 0.5, 0.7, '#2d4560', x, 0.4, 5.3, 0, 0.95));
box(scene, 0.6, 0.04, 0.4, '#8a6238', 2.8, 0.45, 5.2); box(scene, 0.08, 0.44, 0.08, '#222', 2.8, 0.22, 5.2);
[2.68, 2.92].forEach(x => { cyl(scene, 0.045, 0.09, '#f4f1e8', x, 0.515, 5.2, 16).userData.coffee = true; });
sofa.traverse(o => o.userData.sofa = true);
label(scene, 'Диван', 4.4, 1.3, 5.5, 0.4);
label(scene, 'Кава', 2.8, 0.75, 5.2, 0.3);
// каністри, конуси, труба під стелею
[['#2f6b42', -5.7, -2], ['#b3261e', -5.7, -2.4], ['#e8c547', -5.7, -2.8]].forEach(([c, x, z]) => { rbox(scene, 0.18, 0.42, 0.3, 0.05, mat(c), x, 0.21, z); box(scene, 0.05, 0.06, 0.16, '#222', x, 0.45, z); });
[[5.3, 3.8], [4.9, 4.2]].forEach(([x, z]) => { mesh(new THREE.ConeGeometry(0.16, 0.5, 20), mat('#e8671e'), scene, x, 0.27, z); box(scene, 0.34, 0.03, 0.34, '#222', x, 0.015, z); });
cylZ(scene, 0.07, 11.8, '#8d96a1', 5.8, 3.4, 0, 16, 0.7);
