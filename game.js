/* ================= РЕМОНТИ ================= */
const B = id => ({ b: id }), P = id => ({ p: id }), L = { lift: true };
const JOBS = [
  { title: 'Заміна повітряного фільтра', icon: '', pay: 500, lamp: '', code: 'Помилок немає. Перевір фільтр очима.', say: 'Машина стала тупа і погано розганяється.', steps: [B('airScrews'), P('airCover'), P('airFilter')] },
  { title: 'Заміна гальмівних колодок', icon: '(!)', pay: 1800, lamp: '⚠ ГАЛЬМА', code: 'C1288: зношені колодки', say: 'Коли гальмую, спереду зліва скрипить і скрегоче.', steps: [L, B('lugs'), P('wheel'), B('calB'), P('caliper'), P('pads')] },
  { title: 'Заміна акумулятора', icon: '🔋', pay: 800, lamp: '🔋 9.8 В', code: 'B1318: акумулятор не тримає заряд', say: 'Зранку тільки клацає і не заводиться.', steps: [B('minusB'), P('minus'), B('plusB'), P('plus'), B('clampB'), P('clamp'), P('battery')] },
  { title: 'Заміна свічок запалювання', icon: 'ENG', pay: 1500, lamp: 'CHECK ENGINE', code: 'P0300: пропуски запалювання', say: 'Двигун троїть і горить Check Engine.', steps: [B('engNuts'), P('engCover'), B('coilB'), P('coils'), B('plugs')] },
  { title: 'Заміна генератора', icon: '🔋', pay: 2400, lamp: '🔋 ЗАРЯДКА', code: 'P0562: низька напруга, генератор', say: 'Горить лампочка акумулятора, на ходу все гасне.', steps: [B('minusB'), P('minus'), B('tension'), P('belt'), B('altB'), P('alternator')] },
  { title: 'Заміна масла і фільтра', icon: 'OIL', lamp: '🛢 МАСЛО', code: 'P0520: час міняти масло', under: true, pay: 900, say: 'Масло чорне, і лампочка маслянки блимає.', steps: [B('drain'), P('oilFilter')] },
  { title: 'Заміна глушника', icon: '', lamp: '', code: 'Помилок немає. Подивись знизу.', under: true, pay: 1600, say: 'Машина реве як трактор.', steps: [B('muffB'), P('muffler')] },
  { title: 'Заміна приводного ременя', icon: '🔋', lamp: '🔋 ЗАРЯДКА', code: 'P0622: генератор не крутиться', pay: 700, say: 'Під капотом свистить, особливо зранку.', steps: [B('tension'), P('belt')] },
  { title: 'Велике ТО: фільтр і свічки', icon: 'ENG', lamp: 'СЕРВІС', code: 'Пробіг для ТО', pay: 2800, say: 'Пора на ТО, зробіть фільтр і свічки.', steps: [B('airScrews'), P('airCover'), P('airFilter'), B('engNuts'), P('engCover'), B('coilB'), P('coils'), B('plugs')] },
];

let money = 0, done = 0;
try { ({ money = 0, done = 0 } = JSON.parse(localStorage.getItem('sto3d')) || {}); } catch (e) {}
let job = null, queue = [], pos = 0, todo = [], mistakes = 0, tool = 'hand', msgTime = 0;
let lifted = false;
let carry = null;                 // деталь у руках: { id, fresh }
const stored = {};                // деталі на верстаку
const owned = new Set(['hand']);
let diagnosed = false, ignition = false, sitting = null, inPit = null, crouch = false, drawn = '';
let energy = 100, sleeping = false;
const rust = new THREE.MeshStandardMaterial({ color: '#8a3f12', roughness: 1, metalness: 0.2 });
function setRust(b, on) {
  b.rusty = on;
  b.spin.children[0].traverse(o => { if (o.isMesh) { o.userData.orig ||= o.material; o.material = on ? rust : o.userData.orig; } });
}
function sleep() {
  if (sleeping) return;
  if (energy > 80) return say('Ти ще не хочеш спати.');
  if (carry) return say('Спочатку поклади деталь.');
  sleeping = true; $('fade').classList.add('on');
  setTimeout(() => { energy = 100; $('fade').classList.remove('on'); sleeping = false; say('Виспався! Сил повно.'); }, 3500);
}

const step = () => queue[pos];
function say(t) { $('msg').textContent = t; msgTime = 4; }
function beep(f, d = 0.04) {
  try {
    beep.a ||= new AudioContext();
    const o = beep.a.createOscillator(), g = beep.a.createGain();
    o.frequency.value = f; g.gain.value = 0.04; o.connect(g); g.connect(beep.a.destination); o.start(); o.stop(beep.a.currentTime + d);
  } catch (e) {}
}

function startJob(j) {
  job = j; pos = 0; mistakes = 0; carry = null;
  queue = [...j.steps.map(s => ({ ...s, dir: 'out' })), ...[...j.steps].reverse().map(s => ({ ...s, dir: 'in' }))];
  Object.values(PARTS).forEach(p => { p.g.visible = true; p.g.position.set(0, 0, 0); p.g.rotation.set(0, 0, 0); car.add(p.g); });
  Object.values(GROUPS).forEach(G => G.list.forEach(b => { b.on = true; b.g.visible = true; b.spin.visible = true; b.spin.position.y = 0; b.turns = 0; }));
  for (const k in stored) delete stored[k];
  paint.color.set(['#c0392b', '#2e6fb7', '#d4a72c', '#3f8f52', '#e8e8e8'][Math.floor(Math.random() * 5)]);
  hoodOpen = false; lifted = false; car.position.y = 0;
  diagnosed = false; ignition = false; sitting = null; drawn = '';
  if (inPit) { player.copy(inPit); inPit = null; }
  doors.forEach(d => d.open = false);
  Object.values(GROUPS).forEach(G => G.list.forEach(b => setRust(b, false)));
  setup();
}
function setup() {
  todo = [];
  Object.values(GROUPS).forEach(G => G.list.forEach(b => b.glow.visible = false));
  if (!diagnosed) return hud();
  const s = step();
  if (!s) return;
  if (s.b) { todo = [...GROUPS[s.b].list]; todo.forEach(b => { b.glow.material.color.set('#ffd23f'); b.glow.visible = true; b.turns = 0; b.g.visible = true; if (s.dir === 'out') setRust(b, Math.random() < 0.3); }); }
  hud();
}
function next() { beep(880, 0.12); pos++; if (!step()) { hud(); say('Все зібрано! Закрий капот.'); } setup(); }

const underHood = () => !job.steps.includes(L) && !job.under;
function hud() {
  if (!job) return;
  if (!diagnosed) return void ($('hud').innerHTML = `💰 ${money} грн · ✅ ${done}<br><b>Огляд машини</b><br>«${job.say}»<br><small>Оглянь капот і салон, потім натисни Q або «Діагноз»</small>`);
  const s = step();
  let t = hoodOpen ? 'Закрий капот і здай машину' : 'Щоб здати машину, відкрий і закрий капот';
  if (s) {
    const out = s.dir === 'out';
    if (s.lift) t = out ? 'Натисни кнопку підйомника і підніми машину' : 'Опусти машину підйомником';
    else if (s.b) t = `${out ? 'Відкрути' : 'Закрути і затягни'}: ${GROUPS[s.b].name} (${TOOLS[GROUPS[s.b].tool][0]}, ${GROUPS[s.b].nm} Нм), залишилось ${todo.length}`;
    else {
      const p = PARTS[s.p];
      if (out) t = p.aside ? `Відведи вбік: ${p.name}` : p.replace ? `Зніми ${p.name} і викинь у смітник` : `Зніми і поклади на верстак: ${p.name}`;
      else t = p.aside ? `Постав на місце: ${p.name}` : p.replace ? `Візьми НОВУ деталь з полиці і постав: ${p.name}` : `Забери з верстака і постав: ${p.name}`;
    }
  }
  $('hud').innerHTML = `💰 ${money} грн · ✅ ${done}<br><b>${job.title}</b><br>${!hoodOpen && s && underHood() ? 'Підніми капот' : t}<br><div class="prog"><i style="width:${Math.round(pos / queue.length * 100)}%"></i></div><small>${Math.round(pos / queue.length * 100)}% · помилок ${mistakes}</small>`;
}

function renderBar() {
  $('bar').innerHTML = [...owned].map((id, i) => `<button data-id="${id}" class="${id === tool ? 'sel' : ''}">${i + 1}. ${TOOLS[id][0]}</button>`).join('');
}
$('bar').onclick = e => { const b = e.target.closest('button'); if (b) setTool(b.dataset.id); };
function setTool(id) {
  if (carry) return say('Спочатку поклади деталь.');
  tool = id; renderBar(); refreshHeld();
}
function refreshHeld() {
  held.clear(); held.rotation.set(0, 0, 0); held.scale.setScalar(1);
  if (carry) {
    const g = PARTS[carry.id].g.clone();
    const c = new THREE.Box3().setFromObject(PARTS[carry.id].g).getCenter(V(0, 0, 0));
    car.worldToLocal(c);
    g.position.copy(c).negate(); g.visible = true;
    const wrap = new THREE.Group(); wrap.add(g); wrap.scale.setScalar(0.8); wrap.position.set(-0.05, -0.05, -0.2);
    held.add(wrap);
  } else if (tool !== 'hand') {
    const g = toolModel(tool); g.rotation.set(0.3, 1.9, 0.2); if (tool === 'screw' || tool === 'plug') g.rotation.set(0.3, -1.25, 0); if (tool === 'plug') g.position.set(0, -0.08, -0.05); held.add(g);
  }
}

/* ================= ВЗАЄМОДІЯ ================= */
const ray = new THREE.Raycaster();
ray.far = 2.7;
let aim = new THREE.Vector2(0, 0), target = null, acting = false, turning = null, ghost = null;
const visible = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };

function look() {
  camera.updateMatrixWorld();
  ray.setFromCamera(aim, camera);
  const hit = ray.intersectObjects(scene.children, true).find(h => {
    if (h.object.isSprite || !visible(h.object)) return false;
    for (let o = h.object; o; o = o.parent) if (o === camera) return false;
    const b = h.object.userData.bolt;
    return !(b && !b.spin.visible && !todo.includes(b));
  });
  if (!hit) return null;
  const u = hit.object.userData;
  if (u.bolt) return { type: 'bolt', b: u.bolt };
  if (u.tool) return { type: 'tool', id: u.tool };
  if (u.bin) return { type: 'bin' };
  if (u.table) return { type: 'table' };
  if (u.newPart) return { type: 'new' };
  if (u.lift) return { type: 'lift' };
  if (u.ghost) return { type: 'ghost' };
  if (u.part) return { type: 'part', id: u.part };
  if (u.lightSwitch) return { type: 'switch' };
  if (u.door) return { type: 'door', d: u.door };
  if (u.seat) return { type: 'seat' };
  if (u.sofa) return { type: 'sofa' };
  if (u.coffee) return { type: 'coffee' };
  if (u.pit) return { type: 'pit' };
  if (u.dash) return { type: 'dash' };
  for (let o = hit.object; o; o = o.parent) if (o === hood) return { type: 'hood' };
  return null;
}
function hintFor(t) {
  if (!t) return '';
  if (t.type === 'switch') return lightsOn ? 'Вимкнути світло' : 'Увімкнути світло';
  if (t.type === 'door') return t.d.open ? 'Закрити двері' : 'Відкрити двері';
  if (t.type === 'sofa') return 'Поспати';
  if (t.type === 'coffee') return 'Випити кави';
  if (t.type === 'bolt' && todo.includes(t.b) && t.b.rusty) return tool === 'spray' ? 'Пшикнути на іржу' : 'Заіржавів! Потрібен спрей';
  if (t.type === 'pit') return inPit ? 'Вилізти з ями' : 'Спуститись в яму';
  if (t.type === 'seat') return sitting ? '' : 'Сісти за кермо';
  if (t.type === 'dash') return tool === 'scan' ? 'Зчитати помилки' : ignition ? 'Вимкнути запалювання' : 'Увімкнути запалювання';
  if (t.type === 'tool') return `Взяти: ${TOOLS[t.id][0]}`;
  if (t.type === 'hood') return hoodOpen ? 'Закрити капот' : 'Підняти капот';
  if (t.type === 'bolt') return todo.includes(t.b) ? 'Затисни і крути' : '';
  if (t.type === 'part') return PARTS[t.id].name;
  if (t.type === 'bin') return 'Смітник';
  if (t.type === 'table') return step()?.dir === 'in' ? 'Забрати деталь' : 'Покласти деталь';
  if (t.type === 'new') return 'Взяти нову деталь';
  if (t.type === 'ghost') return 'Встановити сюди';
  if (t.type === 'lift') return lifted ? 'Опустити машину' : 'Підняти машину';
}

function press() {
  if (!job) return;
  const t = look(), s = step();
  if (!t) return;
  if (t.type === 'tool') { if (carry) return say('Руки зайняті деталлю.'); owned.add(t.id); beep(600); return setTool(t.id); }
  if (t.type === 'switch') return toggleLights();
  if (t.type === 'door') { t.d.open = !t.d.open; return beep(260, 0.1); }
  if (t.type === 'seat') {
    if (sitting) return;
    if (lifted) return say('Спочатку опусти машину.');
    sitting = player.clone(); player.set(0.35, 1.36, -0.3); yaw = Math.PI; pitch = -0.45;
    return say('Натисни на панель, щоб увімкнути запалювання. C — вийти.');
  }
  if (t.type === 'sofa') return sleep();
  if (t.type === 'coffee') { if (energy > 90) return say('Досить кави.'); energy = Math.min(100, energy + 20); beep(520, 0.15); return say('Кава бадьорить: +20 сил.'); }
  if (t.type === 'pit') {
    if (inPit) return crouchKey();
    inPit = player.clone(); player.set(0, 0.05, -1.9); yaw = Math.PI; pitch = 0.5;
    return say('Ти в ямі. C — вилізти.');
  }
  if (t.type === 'dash') {
    if (tool !== 'scan') { ignition = !ignition; return beep(ignition ? 900 : 300, 0.15); }
    return say(!ignition ? 'Спочатку увімкни запалювання (руками).' : !powered() ? 'Немає живлення.' : diagnosed && !step() ? 'Помилок немає ✔' : job.code);
  }
  if (t.type === 'hood') {
    hoodOpen = !hoodOpen; beep(300, 0.1); hud();
    if (!hoodOpen && !s) finish();
    return;
  }
  if (!diagnosed) return say('Спочатку постав діагноз (Q).');
  if (!s) return;
  if (t.type === 'lift') {
    if (!s.lift) return say('Зараз підйомник чіпати не треба.');
    lifted = s.dir === 'out'; beep(200, 0.4); return next();
  }
  if (t.type === 'bolt') {
    if (!todo.includes(t.b)) return;
    if (carry) return say('Поклади деталь, потім крути.');
    if (energy <= 0) return say('Ти засинаєш на ходу. Поспи на дивані або випий кави.');
    if (t.b.rusty) {
      if (tool !== 'spray') { beep(150, 0.2); return say('Болт заіржавів. Візьми спрей на верстаку й пшикни.'); }
      setRust(t.b, false); beep(1500, 0.3); return say('Пшш... Відмокло! Тепер крути ключем.');
    }
    if (tool === 'spray') return say('Цей болт не заіржавів.');
    const G = GROUPS[s.b];
    const hand = s.dir === 'in' && t.b.turns < G.turns;
    if (tool !== G.tool && !(tool === 'hand' && hand)) { mistakes++; hud(); beep(150, 0.2); return say(`Не той інструмент. Потрібно: ${TOOLS[G.tool][0]}`); }
    if (G.seq && s.dir === 'in' && tool !== 'hand') {
      const want = G.list[G.seq.find(i => todo.includes(G.list[i]))];
      if (t.b !== want) { mistakes++; want.glow.material.color.set('#4cff7a'); hud(); beep(150, 0.2); return say('Тягни гайки зіркою! Правильна світиться зеленим.'); }
    }
    if (s.dir === 'in' && !t.b.spin.visible) { t.b.spin.visible = true; t.b.spin.position.y = 0.04; if (G.replace) say('Беремо новий болт / свічку.'); }
    turning = t.b;
    return;
  }
  const p = s.p && PARTS[s.p];
  if (!p) return;
  if (t.type === 'part' && s.dir === 'out' && t.id === s.p && !carry) {
    if (tool !== 'hand') return say('Деталі знімають руками. Натисни 1.');
    if (p.aside) { p.g.position.set(...p.aside); return next(); }
    carry = { id: p.id }; p.g.visible = false; refreshHeld(); beep(500);
    return say(p.replace ? 'Неси стару деталь у смітник.' : 'Неси на зелений килимок на верстаку.');
  }
  if (t.type === 'bin' && carry && s.dir === 'out') {
    if (!p.replace) return say('Ця деталь ще ціла! Поклади на верстак.');
    carry = null; refreshHeld(); return next();
  }
  if (t.type === 'table' && s.dir === 'out' && carry) {
    if (p.replace) return say('Це стара деталь, її в смітник.');
    stored[p.id] = true; car.remove(p.g); scene.add(p.g);
    const bb = new THREE.Box3().setFromObject(p.g), c = bb.getCenter(V(0, 0, 0)), n = Object.keys(stored).length - 1;
    p.g.position.add(V(-3.15 + (n % 2) * 0.3, 0.93 + (bb.max.y - bb.min.y) / 2, 1.65 + (n >> 1) * 0.3).sub(c)); p.g.visible = true;
    carry = null; refreshHeld(); return next();
  }
  if (s.dir === 'in') {
    if (p.aside && t.type === 'part' && t.id === p.id) { p.g.position.set(0, 0, 0); return next(); }
    if (!carry && !p.aside) {
      if (tool !== 'hand') return say('Звільни руки: натисни 1.');
      const fromTable = (t.type === 'table' || t.type === 'part' && t.id === p.id) && stored[p.id];
      const fromShelf = t.type === 'new' && p.replace;
      if (!fromTable && !fromShelf) return;
      if (fromTable) { delete stored[p.id]; scene.remove(p.g); car.add(p.g); p.g.position.set(0, 0, 0); }
      p.g.visible = false; carry = { id: p.id }; refreshHeld(); return say('Тепер постав на місце (зелений контур).');
    }
    if (carry && t.type === 'ghost') {
      carry = null; p.g.position.set(0, 0, 0); p.g.visible = true; refreshHeld(); return next();
    }
  }
}
function release() {
  acting = false;
  const b = turning; turning = null;
  $('meter').style.display = 'none';
  const s = step();
  if (!b || !s?.b || s.dir !== 'in') return;
  const G = GROUPS[s.b], q = (b.turns - G.turns) / 0.8;
  if (q >= 0.9 && q <= 1.125) boltDone(b);
  else if (q > 0) say(q < 0.9 ? 'Ще слабо, дотягни.' : 'Перетягнув! Почни затяжку спочатку.');
  if (q > 1.125) b.turns = G.turns;
}
function boltDone(b) {
  const s = step();
  b.glow.visible = false; turning = null;
  energy = Math.max(0, energy - 0.6);
  b.on = s.dir === 'in';
  if (!b.on) b.spin.visible = false;
  todo = todo.filter(x => x !== b);
  refreshHeld(); $('meter').style.display = 'none';
  beep(b.on ? 700 : 450, 0.1); navigator.vibrate?.(30);
  if (!todo.length) next(); else hud();
}
function twist(dt) {
  if (!turning || !acting) return;
  const s = step(), G = GROUPS[s.b], out = s.dir === 'out', b = turning;
  const before = Math.floor(b.turns * 6);
  b.turns += dt * 1.1;
  b.spin.rotation.y += (out ? 1 : -1) * dt * 7;
  b.spin.position.y = 0.04 * (out ? Math.min(1, b.turns / G.turns) : 1 - Math.min(1, b.turns / G.turns));
  if (Math.floor(b.turns * 6) !== before) beep(220 + b.turns * 50, 0.02);
  if (tool !== 'hand') {
    // ключ стоїть на болті й крутиться разом з ним
    held.clear();
    let w = b.spin.getObjectByName('wrench');
    if (!w) { w = toolModel(tool); w.name = 'wrench'; w.position.y = tool === 'screw' ? 0.11 : 0.02; if (tool === 'screw') w.rotation.z = Math.PI / 2; b.spin.add(w); }
  }
  if (out && b.turns >= G.turns) return boltDone(b);
  if (!out && b.turns >= G.turns) {
    if (tool === 'hand') { turning = null; return say('Наживив. Тепер затягни ключем.'); }
    const q = (b.turns - G.turns) / 0.8;
    $('meter').style.display = 'block';
    $('val').style.width = Math.min(100, q / 1.5 * 100) + '%';
    $('hint').textContent = `${Math.round(q * G.nm)} / ${G.nm} Нм — відпусти в зеленій зоні`;
    if (q >= 1.4) {
      mistakes++; money = Math.max(0, money - 100); turning = null; acting = false; b.turns = 0; b.spin.position.y = 0.04;
      $('meter').style.display = 'none'; refreshHeld(); hud(); beep(120, 0.3); say('ХРУСЬ! Зірвав різьбу. Новий болт −100 грн.');
    }
  }
}
function cleanWrench() {
  Object.values(GROUPS).forEach(G => G.list.forEach(b => { if (b !== turning) { const w = b.spin.getObjectByName('wrench'); if (w) { b.spin.remove(w); refreshHeld(); } } }));
}

function updateGhost() {
  const s = step();
  const want = s && s.p && s.dir === 'in' && carry ? s.p : null;
  if (ghost && ghost.userData.id !== want) { car.remove(ghost); ghost = null; }
  if (!want || ghost) return;
  ghost = PARTS[want].g.clone(); ghost.visible = true; ghost.position.set(0, 0, 0); ghost.userData.id = want;
  const m = new THREE.MeshBasicMaterial({ color: '#4cff7a', transparent: true, opacity: 0.4, depthWrite: false });
  ghost.traverse(o => { o.userData = { ghost: true, id: want }; if (o.isMesh) o.material = m; if (o.isSprite) o.visible = false; });
  car.add(ghost);
}

/* ---------- Замовлення ---------- */
function modal(html) { $('card').innerHTML = html; $('modal').classList.remove('hidden'); document.exitPointerLock?.(); }
const closeModal = () => $('modal').classList.add('hidden');
function newClient() {
  modal(`<h2>Замовлення</h2><div class="orders">${JOBS.map((j, i) => `<button data-i="${i}"><span>«${j.say}»</span><b>${j.pay} грн</b></button>`).join('')}</div><p><small>WASD — ходити, E або клік — дія, C — присісти, вийти з салону чи ями, F — ліхтарик, Q — діагноз, N — замовлення, колесо миші — зум.</small></p>`);
  $('card').querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
    const j = JOBS[b.dataset.i]; j.bonus = 200;
    carry = null; refreshHeld(); startJob(j); closeModal();
  });
}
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
/* ---------- Панель приладів ---------- */
const powered = () => ['plus', 'minus', 'battery'].every(id => PARTS[id].g.visible && !PARTS[id].g.position.lengthSq()) && GROUPS.plusB.list[0].on && GROUPS.minusB.list[0].on;
function drawCluster() {
  const fixed = diagnosed && !step(), power = ignition && powered(), fault = fixed ? '' : job.lamp;
  if (power + fault === drawn) return;
  if (power && fixed) [60, 75, 90, 85, 80].forEach((hz, i) => setTimeout(() => beep(hz, 0.25), i * 150));   // двигун завівся
  drawn = power + fault;
  const g = dashCanvas.getContext('2d');
  g.fillStyle = '#07090c'; g.fillRect(0, 0, 512, 200);
  if (power) {
    g.textAlign = 'center'; g.font = 'bold 52px system-ui';
    g.fillStyle = fault ? '#ffb020' : '#4cff7a'; g.fillText(fault || '✔ ВСЕ ДОБРЕ', 256, 85);
    ['OIL', '(!)', '🔋', 'ENG', 'ABS'].forEach((n, i) => { g.fillStyle = fault && job.icon === n ? '#ffb020' : '#2b3440'; g.fillText(n, 56 + i * 100, 220); });
    g.fillStyle = '#9fd4ff'; g.font = '34px system-ui'; g.fillText(`${fixed ? 850 : 0} об/хв    124 530 км`, 256, 140);
  }
  dashTex.needsUpdate = true;
}
function finish() {
  const stars = mistakes === 0 ? 5 : mistakes <= 2 ? 4 : mistakes <= 5 ? 3 : 2;
  const pay = Math.round(job.pay * stars / 5) + job.bonus;
  money += pay; done++;
  try { localStorage.setItem('sto3d', JSON.stringify({ money, done })); } catch (e) {}
  modal(`<h2>Машина готова! ${'⭐'.repeat(stars)}</h2><p>Заробив <b>${pay} грн</b>. Помилок: ${mistakes}.</p><button id="ok">Наступний клієнт</button>`);
  $('ok').onclick = newClient;
}

/* ================= КЕРУВАННЯ ================= */
const player = V(0, 1.65, 3.4);
let yaw = 0, pitch = -0.35, joy = { x: 0, y: 0 };
const keys = {};
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'KeyE' && !e.repeat) { if (!document.pointerLockElement) aim.set(0, 0); acting = true; press(); }
  if (e.code === 'KeyC' && !e.repeat) crouchKey();
  if (e.code === 'KeyF' && !e.repeat) flash();
  if (e.code === 'KeyN' && !e.repeat) newClient();
  if (e.code === 'KeyQ' && !e.repeat) diagnose();
  if (e.code.startsWith('Digit')) { const id = [...owned][(+e.code.slice(5) || 10) - 1]; if (id) setTool(id); }
});
addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyE') release(); });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; release(); });

const cv = renderer.domElement;
let drag = null;
function crouchKey() {
  if (sitting) { player.copy(sitting); sitting = null; } else if (inPit) { player.copy(inPit); inPit = null; } else crouch = !crouch;
}
[['crouch', crouchKey], ['torch', flash], ['diagBtn', diagnose], ['orders', newClient]].forEach(([id, fn]) => $(id).onclick = () => { fn(); $(id).blur(); });
addEventListener('wheel', e => {
  if (!$('modal').classList.contains('hidden')) return;
  camera.fov = Math.max(25, Math.min(85, camera.fov + Math.sign(e.deltaY) * 5));
  camera.updateProjectionMatrix();
  held.visible = camera.fov > 55;       // щоб інструмент не закривав огляд
}, { passive: true });
const turnView = (dx, dy, k) => { k *= camera.fov / 70; yaw -= dx * k; pitch = Math.max(-1.45, Math.min(1.2, pitch - dy * k)); };
cv.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch') { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); return; }
  if (e.button !== 0) return;
  if (document.pointerLockElement) { acting = true; press(); return; }
  // без захоплення мишки: клік по предмету = дія, тягнути = озирнутись
  cv.requestPointerLock?.()?.catch?.(() => {});
  aim.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  cv.setPointerCapture(e.pointerId);
  acting = true; press();
});
cv.addEventListener('pointermove', e => {
  if (document.pointerLockElement) { aim.set(0, 0); return turnView(e.movementX, e.movementY, 0.0024); }
  if (drag?.id !== e.pointerId || turning) return;
  turnView(e.clientX - drag.x, e.clientY - drag.y, 0.005);
  drag.x = e.clientX; drag.y = e.clientY;
});
const up = e => { if (drag?.id === e.pointerId) drag = null; if (e.pointerType !== 'touch') release(); };
addEventListener('pointerup', up);
addEventListener('pointercancel', up);

// сенсорний екран
if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
const stick = $('stick'), knob = stick.firstElementChild;
function moveStick(e) {
  const r = stick.getBoundingClientRect();
  let x = (e.clientX - r.left - 55) / 45, y = (e.clientY - r.top - 55) / 45;
  const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l;
  joy = { x, y }; knob.style.transform = `translate(${x * 35}px,${y * 35}px)`;
}
stick.onpointerdown = e => { stick.setPointerCapture(e.pointerId); moveStick(e); };
stick.onpointermove = e => { if (stick.hasPointerCapture(e.pointerId)) moveStick(e); };
stick.onpointerup = stick.onpointercancel = () => { joy = { x: 0, y: 0 }; knob.style.transform = ''; };
$('use').onpointerdown = e => { $('use').setPointerCapture(e.pointerId); aim.set(0, 0); acting = true; press(); };
$('use').onpointerup = $('use').onpointercancel = release;
addEventListener('contextmenu', e => e.preventDefault());

// стіни та предмети, крізь які не пройти: [x1, x2, z1, z2]
const SOLID = [[-1.05, 1.05, -2.15, 2.15], [-3.45, -2.55, -0.75, 2.35], [-3.25, -2.55, 2.55, 3.25], [5.25, 5.95, 0.35, 2.05], [-0.6, 0.6, -2.9, -2.15], [-1.5, -1.26, -0.9, -0.6], [1.26, 1.5, -0.9, -0.6], [-4, -2.6, -6, -5.3], [-5.2, -4, 4.8, 5.6], [3.45, 5.35, 4.9, 5.8], [2.5, 3.1, 5, 5.4]];
const blocked = (x, z) => Math.abs(x) > 5.6 || Math.abs(z) > 5.6 || SOLID.some(([a, b, c, d]) => x > a - 0.2 && x < b + 0.2 && z > c - 0.2 && z < d + 0.2);
function walk(dt) {
  if (sitting) return;
  if (sleeping) return;
  if (crouch || inPit) dt *= 0.5;
  if (energy < 20) dt *= 0.6;
  let f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joy.y;
  let r = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x;
  const l = Math.max(1, Math.hypot(f, r)); f *= 2.4 * dt / l; r *= 2.4 * dt / l;
  const x = player.x - Math.sin(yaw) * f + Math.cos(yaw) * r;
  const z = player.z - Math.cos(yaw) * f - Math.sin(yaw) * r;
  if (inPit) return void player.set(Math.max(-0.32, Math.min(0.32, x)), player.y, Math.max(-1.9, Math.min(1.6, z)));
  if (!blocked(x, player.z)) player.x = x;
  if (!blocked(player.x, z)) player.z = z;
}

function update(dt) {
  if ($('modal').classList.contains('hidden')) walk(dt);
  if (!sitting && !inPit) player.y += ((crouch ? 1.05 : 1.65) - player.y) * Math.min(1, dt * 8);
  doors.forEach(d => d.g.rotation.y += ((d.open ? d.angle : 0) - d.g.rotation.y) * Math.min(1, dt * 6));
  drawCluster();
  if (!sleeping && $('modal').classList.contains('hidden')) energy = Math.max(0, energy - dt / 6);
  $('energyBar').style.width = energy + '%';
  $('energyBar').style.background = energy < 25 ? '#e5484d' : '';
  $('fade').style.setProperty('--tired', energy < 20 ? (20 - energy) / 40 : 0);
  prop.visible = hood.rotation.x < -1.1;
  camera.position.copy(player);
  camera.rotation.set(pitch, yaw, 0);
  hood.rotation.x += ((hoodOpen ? -1.2 : HOOD_CLOSED) - hood.rotation.x) * Math.min(1, dt * 6);
  car.position.y += ((lifted ? 0.4 : 0) - car.position.y) * Math.min(1, dt * 3);
  liftArms.position.y = car.position.y;
  updateGhost();
  target = look();
  $('hint').textContent = hintFor(target);
  twist(dt);
  cleanWrench();
  if (msgTime > 0 && (msgTime -= dt) <= 0) $('msg').textContent = '';
}
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  update(Math.min(0.05, (now - last) / 1000));
  last = now;
  renderer.render(scene, camera);
}
renderBar();
newClient();
requestAnimationFrame(frame);
