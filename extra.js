// Двері, салон, панель приладів, присідання, сканер і ліхтарик. Підключати ПІСЛЯ game.js
(() => {
const near = (a, b) => Math.abs(a - b) < 0.02;
const tag = (o, data) => o.traverse(x => Object.assign(x.userData, data));

/* ---------- Переробка кузова: порожній салон і прорізи дверей ---------- */
[...car.children].forEach(o => {
  if (!o.isMesh) return;
  const { x, y, z } = o.position, ax = Math.abs(x);
  const solid = o.geometry.type === 'ExtrudeGeometry' && ((y === 0 && z === 0) || near(z, -0.68));
  const oldTrim = ax > 0.89 && (near(z, 0.42) || near(z, -0.15) || near(z, 0.55) || near(z, -0.4));
  if (solid || oldTrim) car.remove(o);
  else if (o.geometry.type === 'TorusGeometry' && near(x, -0.35) && near(y, 1.13)) { o.position.x = 0.35; tag(o, { dash: true }); }
  else if (near(x, 0.35) && near(z, -0.55) || near(x, 0.35) && near(z, -0.57)) tag(o, { seat: true });
});
const notched = new THREE.Shape();
notched.moveTo(-2.05, 0.36);
notched.lineTo(-1.8, 0.3); notched.absarc(-1.35, 0.33, 0.45, Math.PI, 0, true);
notched.lineTo(0.9, 0.3); notched.absarc(1.35, 0.33, 0.45, Math.PI, 0, true);
notched.lineTo(2.04, 0.38);
notched.quadraticCurveTo(2.1, 0.8, 1.98, 0.93);
notched.quadraticCurveTo(1.4, 1.06, 0.62, 1.07);
[[0.55, 1.07], [0.55, 0.4], [-0.4, 0.4], [-0.4, 1.07], [-1.55, 1.07]].forEach(p => notched.lineTo(...p));
notched.quadraticCurveTo(-2.0, 1.05, -2.07, 0.9);
notched.lineTo(-2.05, 0.36);
profile(notched, -0.9, 0.11, paint);
profile(notched, 0.79, 0.11, paint);
rbox(car, 1.6, 0.7, 1.32, 0.04, paint, 0, 0.66, -1.32);
box(car, 1.6, 0.05, 1.31, '#1b1e23', 0, 0.36, 0);
[-0.35, 0.35].forEach(x => {
  const s = rbox(car, 0.42, 0.14, 0.42, 0.05, mat('#2b2f36'), x, 0.85, -0.3);
  box(car, 0.3, 0.4, 0.3, '#15171a', x, 0.58, -0.3);
  if (x > 0) tag(s, { seat: true });
});

// скло: тонкі панелі замість суцільного блоку
const glassMat = glass.clone(); glassMat.side = THREE.DoubleSide; glassMat.opacity = 0.25;
[[0.6, 1.06, 0.08, 1.53], [-1.05, 1.54, -1.55, 1.06]].forEach(([z1, y1, z2, y2]) => {
  const g = box(car, 1.5, Math.hypot(z2 - z1, y2 - y1), 0.01, '#000', 0, (y1 + y2) / 2, (z1 + z2) / 2);
  g.material = glassMat; g.rotation.x = Math.atan2(z2 - z1, y2 - y1);
});
[-0.76, 0.76].forEach(x => { box(car, 0.01, 0.46, 0.55, '#000', x, 1.29, -0.8).material = glassMat; });

/* ---------- Двері ---------- */
const doors = [-1, 1].map(s => {
  const g = new THREE.Group(); g.position.set(s * 0.855, 0, 0.55); car.add(g);
  box(g, 0.08, 0.66, 0.94, '#000', 0, 0.735, -0.475).material = paint;
  box(g, 0.02, 0.5, 0.82, '#2b2f36', -s * 0.047, 0.72, -0.475);       // обшивка
  box(g, 0.05, 0.06, 0.4, '#15171a', -s * 0.075, 0.82, -0.55);        // підлокітник
  box(g, 0.025, 0.035, 0.16, '#dfe5ec', s * 0.055, 0.9, -0.7, 0.8, 0.2);
  box(g, 0.14, 0.04, 0.05, '#111', s * 0.075, 1.09, -0.13);
  rbox(g, 0.1, 0.13, 0.19, 0.035, paint, s * 0.175, 1.12, -0.13);
  const sh = new THREE.Shape();
  [[-0.02, 1.07], [-0.47, 1.49], [-0.93, 1.5], [-0.93, 1.07]].forEach((p, i) => sh[i ? 'lineTo' : 'moveTo'](...p));
  const geo = new THREE.ShapeGeometry(sh); geo.rotateY(-Math.PI / 2);
  mesh(geo, glassMat, g, -s * 0.07).castShadow = false;
  const d = { g, open: false, angle: -s * 1.05 };
  tag(g, { door: d });
  return d;
});

/* ---------- Панель приладів ---------- */
tag(rbox(car, 1.5, 0.2, 0.18, 0.04, mat('#1b1e23'), 0, 0.94, 0.5), { dash: true });
const cv = document.createElement('canvas'); cv.width = 512; cv.height = 200;
const tex = new THREE.CanvasTexture(cv);
const screen = mesh(new THREE.PlaneGeometry(0.38, 0.15), new THREE.MeshBasicMaterial({ map: tex }), car, 0.35, 1.0, 0.4);
screen.rotation.y = Math.PI; tag(screen, { dash: true });

const FAULTS = [   // у порядку JOBS: [лампи, код для сканера]
  ['', 'Помилок немає. Перевір фільтр очима.'],
  ['⚠ ГАЛЬМА', 'C1288: зношені колодки'],
  ['🔋 9.8 В', 'B1318: акумулятор не тримає заряд'],
  ['CHECK ENGINE', 'P0300: пропуски запалювання'],
  ['🔋 ЗАРЯДКА', 'P0562: низька напруга, генератор'],
];
let ignition = false, diagnosed = false, sitting = null, crouch = false, drawn = '';
function drawCluster() {
  const power = ignition && ['plus', 'minus', 'battery'].every(id => PARTS[id].g.visible && !PARTS[id].g.position.lengthSq()) && GROUPS.plusB.list[0].on && GROUPS.minusB.list[0].on;
  const fault = diagnosed && !step() ? '' : FAULTS[JOBS.indexOf(job)][0];
  const key = power + fault;
  if (key === drawn) return;
  drawn = key;
  const g = cv.getContext('2d');
  g.fillStyle = '#07090c'; g.fillRect(0, 0, 512, 200);
  if (power) {
    g.textAlign = 'center'; g.font = 'bold 52px system-ui';
    g.fillStyle = fault ? '#ffb020' : '#4cff7a';
    g.fillText(fault || '✔ ВСЕ ДОБРЕ', 256, 85);
    g.fillStyle = '#9fd4ff'; g.font = '34px system-ui'; g.fillText('0 об/хв    124 530 км', 256, 165);
  }
  tex.needsUpdate = true;
}

/* ---------- Сканер і ліхтарик ---------- */
TOOLS.scan = ['📟 Сканер'];
const oldToolModel = toolModel;
toolModel = id => {
  if (id !== 'scan') return oldToolModel(id);
  const g = new THREE.Group();
  box(g, 0.13, 0.04, 0.18, '#e8871e', 0, 0.01, 0);
  box(g, 0.1, 0.005, 0.1, '#0d2b1c', 0, 0.033, -0.02);
  return g;
};
const sc = toolModel('scan'); sc.position.set(-2.9, 0.93, 1.195); tag(sc, { tool: 'scan' }); bench.add(sc);
label(bench, TOOLS.scan[0], -3.27, 1.02, 1.195, 0.3);
const torch = new THREE.SpotLight('#fff6e0', 0, 6, 0.45, 0.5);
torch.target.position.set(0, 0, -1); camera.add(torch, torch.target);
const flash = () => { torch.intensity = torch.intensity ? 0 : 1.4; beep(500); };

// стійки підйомника назад, щоб не заважали дверям
scene.children.forEach(o => { if (near(Math.abs(o.position.x), 1.38) && (near(o.position.z, -0.2) || near(o.position.z, 0))) o.position.z -= 0.55; });
liftArms.position.z = -0.55; liftButton.position.z = -0.6;
SOLID[4][2] = SOLID[5][2] = -0.9; SOLID[4][3] = SOLID[5][3] = -0.6;
JOBS[1].say = 'Коли гальмую, спереду зліва скрипить і скрегоче.';

/* ---------- Взаємодія ---------- */
const oldLook = look, oldHint = hintFor, oldPress = press, oldHud = hud, oldStart = startJob, oldWalk = walk, oldUpdate = update;
look = () => {
  const t = oldLook();
  if (t) return t;
  const h = ray.intersectObjects(scene.children, true).find(h => !h.object.isSprite && visible(h.object) && h.object.parent !== camera);
  const u = h?.object.userData;
  return u?.door ? { type: 'door', d: u.door } : u?.seat ? { type: 'seat' } : u?.dash ? { type: 'dash' } : null;
};
hintFor = t => {
  if (t?.type === 'door') return t.d.open ? 'Закрити двері' : 'Відкрити двері';
  if (t?.type === 'seat') return sitting ? '' : 'Сісти за кермо';
  if (t?.type === 'dash') return tool === 'scan' ? 'Зчитати помилки' : ignition ? 'Вимкнути запалювання' : 'Увімкнути запалювання';
  return oldHint(t);
};
press = () => {
  const t = look();
  if (!t) return;
  if (t.type === 'door') { t.d.open = !t.d.open; return beep(260, 0.1); }
  if (t.type === 'seat') {
    if (sitting || lifted) return say(lifted ? 'Спочатку опусти машину.' : '');
    sitting = player.clone(); player.set(0.35, 1.36, -0.3); yaw = Math.PI; pitch = -0.45;
    return say('Натисни на панель, щоб увімкнути запалювання. C — вийти.');
  }
  if (t.type === 'dash') {
    if (tool === 'scan') return say(!ignition ? 'Спочатку увімкни запалювання (руками або іншим інструментом).' : !drawn.startsWith('true') ? 'Немає живлення.' : diagnosed && !step() ? 'Помилок немає ✔' : FAULTS[JOBS.indexOf(job)][1]);
    ignition = !ignition; return beep(ignition ? 900 : 300, 0.15);
  }
  if (!diagnosed && !['tool', 'hood'].includes(t.type)) return say('Спочатку постав діагноз (Q).');
  oldPress();
};
hud = () => {
  if (diagnosed || !job) return oldHud();
  $('hud').innerHTML = `💰 ${money} грн · ✅ ${done}<br><b>Огляд машини</b><br>«${job.say}»<br><small>Оглянь капот і салон, потім натисни Q або «Діагноз»</small>`;
};
startJob = j => {
  oldStart(j);
  ignition = false; sitting = null; drawn = '';
  doors.forEach(d => d.open = false);
};

/* ---------- Нове замовлення: спочатку огляд ---------- */
newClient = () => {
  const open = JOBS.slice(0, Math.min(JOBS.length, 2 + done));
  const j = open[done < 4 ? done % open.length : Math.floor(Math.random() * open.length)];
  diagnosed = false; startJob(j); j.bonus = 200;
  todo = []; Object.values(GROUPS).forEach(G => G.list.forEach(b => b.glow.visible = false)); hud();
  modal(`<h2>🚗 Новий клієнт</h2><p>«${j.say}»</p><p><small>E / клік — дія, C — присісти або вийти з салону, F — ліхтарик, Q — діагноз, 1–9 — інструменти.</small></p><button id="ok">Оглянути машину</button>`);
  $('ok').onclick = closeModal;
};
function diagnose() {
  if (diagnosed || !$('modal').classList.contains('hidden')) return;
  const opts = [job, ...JOBS.filter(x => x !== job).sort(() => Math.random() - 0.5).slice(0, 2)].sort(() => Math.random() - 0.5);
  modal(`<h2>Твій діагноз?</h2>${opts.map((o, i) => `<button data-i="${i}">${o.title}</button>`).join('')}<button id="back">Ще оглянути</button><p id="diag"></p>`);
  $('back').onclick = closeModal;
  $('card').querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
    if (opts[b.dataset.i] !== job) { job.bonus = 0; b.disabled = true; b.style.opacity = 0.4; return $('diag').textContent = 'Не схоже. Подумай ще.'; }
    diagnosed = true; closeModal(); setup();
  });
}

/* ---------- Присідання, керування ---------- */
function crouchKey() {
  if (sitting) { player.copy(sitting); sitting = null; } else crouch = !crouch;
}
addEventListener('keydown', e => {
  if (e.repeat) return;
  if (e.code === 'KeyC') crouchKey();
  if (e.code === 'KeyF') flash();
  if (e.code === 'KeyQ') diagnose();
});
[['C ⬇', crouchKey, 175], ['🔦', flash, 235], ['Діагноз', diagnose, 295]].forEach(([text, fn, bottom]) => {
  const b = document.createElement('button');
  b.textContent = text; b.className = 'box';
  b.style.cssText = `right:20px;bottom:${bottom}px;width:84px;border:0;color:#fff`;
  b.onclick = () => { fn(); b.blur(); };
  document.body.insertBefore(b, $('modal'));
});
walk = dt => { if (!sitting) oldWalk(crouch ? dt * 0.5 : dt); };
update = dt => {
  if (!sitting) player.y += ((crouch ? 1.05 : 1.65) - player.y) * Math.min(1, dt * 8);
  doors.forEach(d => d.g.rotation.y += ((d.open ? d.angle : 0) - d.g.rotation.y) * Math.min(1, dt * 6));
  drawCluster();
  oldUpdate(dt);
};

newClient();
})();
