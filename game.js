const $ = id => document.getElementById(id);
const SAVE = 'sto_save_v1';
let S = { money: 0, rep: 0, done: 0, up: {} };
try { S = { ...S, ...JSON.parse(localStorage.getItem(SAVE)) }; } catch (e) {}

let client, job, W; // W — стан поточного ремонту
const level = () => 1 + Math.floor(S.done / 2);
const pick = a => a[Math.floor(Math.random() * a.length)];

function save() {
  try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) {}
  $('money').textContent = S.money;
  $('rep').textContent = S.rep;
  $('level').textContent = level();
}

function say(t, cls = '') { $('msg').textContent = t; $('msg').className = cls; }

let audio;
function beep(freq, dur = 0.05) {
  try {
    audio = audio || new AudioContext();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq; g.gain.value = 0.05;
    o.connect(g); g.connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch (e) {}
}

function modal(html) { $('modalBody').innerHTML = html; $('modal').classList.remove('hidden'); }
function closeModal() { $('modal').classList.add('hidden'); }

/* ---------- Клієнти ---------- */
function carSvg(color) {
  return `<svg viewBox="0 0 260 100"><path d="M10 70 L14 48 L60 42 L95 14 L175 14 L212 42 L248 50 L252 70 Z" fill="${color}"/>
    <path d="M100 20 H132 V42 H72 Z M142 20 H172 L198 42 H142 Z" fill="#bfe3f5"/>
    ${[62, 198].map(x => `<circle cx="${x}" cy="72" r="24" fill="#111"/><circle cx="${x}" cy="72" r="11" fill="#bbb"/>`).join('')}</svg>`;
}

function newClient() {
  const open = JOBS.filter(j => j.level <= level());
  client = {
    name: pick(['Петро', 'Оксана', 'Василь', 'Марія', 'Тарас', 'Дід Микола', 'Ірина', 'Богдан']),
    car: pick(['стареньке купе', 'сімейний седан', 'робочий універсал', 'міський хетчбек']),
    job: pick(open.filter(j => j !== job).length ? open.filter(j => j !== job) : open),
    missed: false,
  };
  $('work').classList.add('hidden');
  $('garage').classList.remove('hidden');
  $('road').innerHTML = carSvg(pick(['#d9534f', '#3b82c4', '#e8c547', '#5aa469', '#ddd', '#8e5bb5']));

  const others = JOBS.filter(j => j !== client.job).sort(() => Math.random() - 0.5).slice(0, 2);
  const options = [client.job, ...others].sort(() => Math.random() - 0.5);
  $('order').innerHTML = `<h2>${client.name}: ${client.car}</h2><p>«${client.job.complaint}»</p><p><b>Твій діагноз?</b></p>` +
    options.map(j => `<button class="opt" data-id="${j.id}">${j.title}</button>`).join('') + '<p id="diag"></p>';

  $('order').querySelectorAll('.opt').forEach(b => b.onclick = () => {
    if (b.dataset.id === client.job.id) return startJob(client.job);
    client.missed = true;
    b.disabled = true;
    b.style.opacity = 0.4;
    $('diag').textContent = '❌ Не схоже. Перечитай скаргу. Бонус за діагностику втрачено.';
  });
}

/* ---------- Ремонт ---------- */
function startJob(j) {
  job = j;
  // збираємо повний список: розбирання + збирання у зворотному порядку
  const out = j.steps.map((s, i) => ({ ...s, i, dir: 'out' })).filter(s => s.t !== 'hold' || s.out);
  const back = j.steps.map((s, i) => ({ ...s, i, dir: 'in' })).filter(s => s.t !== 'hold' || s.back).reverse();
  const staged = back.flatMap(s => s.stages ? s.stages.map((nm, n) => ({ ...s, nm, stage: n })) : [s]);
  W = {
    queue: [...out, ...staged], tray: 0, pos: 0, mistakes: 0, tool: 'hand', bolt: null,
    // installed[i] — що зараз стоїть на машині
    installed: j.steps.map(s => s.t === 'bolt' ? s.at.map(() => true) : [true]),
    rust: new Set(),
  };
  j.steps.forEach((s, i) => {
    if (s.t === 'bolt' && s.tool !== 'screw' && s.tool !== 'filter')
      s.at.forEach((_, k) => { if (Math.random() < 0.12) W.rust.add(i + ':' + k); });
  });
  $('garage').classList.add('hidden');
  $('work').classList.remove('hidden');
  say('Вибери інструмент і натисни на підсвічену деталь.');
  setupStep();
}

const step = () => W.queue[W.pos];

function setupStep() {
  W.bolt = null;
  $('action').innerHTML = '';
  const s = step();
  if (!s) return finish();
  // які болти ще треба обробити на цьому кроці
  if (s.t === 'bolt') W.todo = s.at.map((_, k) => k);
  if (s.t === 'crack') W.todo = job.steps[s.ref].at.map((_, k) => k);

  const out = s.dir === 'out';
  $('phase').textContent = out ? '🔩 РОЗБИРАННЯ' : '🔧 ЗБИРАННЯ';
  const verb = {
    bolt: out ? 'Відкрути' : (s.nm ? 'Закрути і затягни' : 'Наживи від руки'),
    crack: out ? 'Зірви (трохи відпусти)' : 'Фінальна протяжка хрест-навхрест:',
    part: out ? 'Зніми' : (s.replace ? 'Постав НОВУ деталь:' : 'Постав на місце'),
    hold: '',
  }[s.t];
  $('task').textContent = s.t === 'hold' ? (out ? s.out : s.back) : `${verb} ${s.name}`;
  if (s.stages && !out) $('task').textContent += ` (прохід ${s.stage + 1} з ${s.stages.length}: ${s.nm} Нм)`;
  if (s.seq) $('task').textContent += out ? ' · від країв до центру' : ' · від центру до країв';
  $('progress').style.width = (W.pos / W.queue.length * 100) + '%';
  if (s.t === 'hold') holdButton(s);
  renderTools();
  renderScene();
}

function next() { beep(880, 0.12); W.pos++; setupStep(); }

function renderTools() {
  $('tools').innerHTML = TOOLS.map(t => `<button data-id="${t.id}" class="${t.id === W.tool ? 'sel' : ''}">${t.name}</button>`).join('');
  $('tools').querySelectorAll('button').forEach(b => b.onclick = () => {
    W.tool = b.dataset.id;
    W.bolt = null;
    if (step().t !== 'hold') $('action').innerHTML = '';
    renderTools();
    renderScene();
  });
}

function boltSvg(s, x, y, rusty) {
  const r = s.big ? 30 : 13;
  const pts = ring(x, y, r, 6).map(p => p.join(',')).join(' ');
  const inner = s.tool === 'screw' ? `<path d="M${x - 7} ${y}H${x + 7}M${x} ${y - 7}V${y + 7}" stroke="#222" stroke-width="3"/>` : circ(x, y, r / 3, '#777');
  return `${circ(x, y, r + 3, '#555d68')}<polygon points="${pts}" fill="${rusty ? 'url(#rust)' : s.big ? '#2e6fb7' : 'url(#chrome)'}" stroke="#222" stroke-width="2"/>${inner}`;
}

function renderScene() {
  const cur = step();
  let html = job.bg;
  // глибші деталі малюємо першими
  for (let i = job.steps.length - 1; i >= 0; i--) {
    const s = job.steps[i];
    if (s.t === 'part') {
      const here = cur.t === 'part' && cur.i === i;
      if (W.installed[i][0]) html += `<g class="${here ? 'active' : ''}" ${here ? 'data-part="1"' : ''}>${s.svg}</g>`;
      else if (here) html += `<g class="active" data-part="1" opacity=".35">${s.svg}</g>`;
    }
    if (s.t === 'bolt') {
      s.at.forEach(([x, y], k) => {
        const crackHere = cur.t === 'crack' && cur.ref === i;
        const here = (cur.t === 'bolt' && cur.i === i) || crackHere;
        const todo = here && W.todo.includes(k);
        const on = W.installed[i][k];
        if (!on && !todo) return;
        const attr = todo ? `class="active" data-bolt="${k}"` : '';
        const body = on ? boltSvg(s, x, y, W.rust.has(i + ':' + k)) : `<circle cx="${x}" cy="${y}" r="10" fill="#111"/>`;
        html += `<g ${attr}>${body}${todo ? `<circle class="glow" cx="${x}" cy="${y}" r="${s.big ? 36 : 19}" ${W.bolt === k ? 'style="stroke:#fff;animation:none"' : W.hint === k ? 'style="stroke:#4cff7a;stroke-width:6"' : ''}/><circle cx="${x}" cy="${y}" r="19" fill="transparent"/>` : ''}</g>`;
      });
    }
  }
  if (W.tray) html += `<text x="352" y="16" fill="#fff" font-size="12" text-anchor="end">🔩 у лотку: ${W.tray}</text>`;
  $('scene').innerHTML = html;
}

$('scene').addEventListener('click', e => {
  const b = e.target.closest('[data-bolt]');
  if (b) return pickBolt(+b.dataset.bolt);
  if (e.target.closest('[data-part]')) {
    const s = step();
    if (W.tool !== 'hand') return say('Деталь знімають і ставлять руками. Вибери ✋ Руки.', 'bad');
    W.installed[s.i][0] = s.dir === 'in';
    say(s.dir === 'out' ? (s.replace ? 'Стара деталь іде на викид.' : 'Знято. Поклав на верстак.') : 'Стала на місце!', 'good');
    next();
  }
});

function mistake(t) { W.mistakes++; beep(150, 0.2); say(t, 'bad'); }

function pickBolt(k) {
  const s = step();
  const idx = s.t === 'crack' ? s.ref : s.i;
  const bolt = job.steps[idx];
  const key = idx + ':' + k;

  if (W.tool === 'wd' && W.rust.has(key)) {
    W.rust.delete(key); renderScene();
    return say('Пшик! Іржа відпустила. Тепер бери ключ.', 'good');
  }
  const handOk = s.dir === 'in' && s.t === 'bolt' && !s.nm && W.tool === 'hand';
  if (!handOk && W.tool !== bolt.tool) {
    const a = TOOLS.find(t => t.id === W.tool), need = TOOLS.find(t => t.id === bolt.tool);
    if (a.size && need.size) return mistake(a.size < need.size ? `Ключ ${a.size} не налазить, замалий.` : `Ключ ${a.size} прокручується, завеликий.`);
    return mistake('Цим інструментом тут не взятися. Глянь у мануал.');
  }
  if (s.dir === 'out' && W.rust.has(key)) return say('Болт прикипів іржею. Набризкай WD-40.', 'bad');

  // протяжка коліс зіркою: 1-3-5-2-4
  if (s.t === 'crack' && s.dir === 'in') {
    const n = bolt.at.length;
    const want = [0, 2, 4, 1, 3][n - W.todo.length];
    if (k !== want) return mistake('Не по порядку! Тягни зіркою: верхня, далі через одну.');
  }
  if (s.t === 'bolt' && s.seq) {
    const order = s.dir === 'in' ? s.seq : [...s.seq].reverse();
    if (k !== order[bolt.at.length - W.todo.length]) {
      W.hint = order[bolt.at.length - W.todo.length]; renderScene();
      return mistake('Не той болт, деталь поведе! Правильний блимає зеленим.');
    }
  }
  W.hint = null;
  W.bolt = k;
  renderScene();
  dial(s, idx, k);
  $('dial').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ---------- Коло для крутіння ---------- */
function dial(s, idx, k) {
  const out = s.dir === 'out';
  const crack = s.t === 'crack';
  const impact = S.up.impact ? 0.5 : 1;
  const freeTurns = crack ? (out ? 0.5 : 0) : s.stage ? 0 : s.turns * impact;
  const nm = out ? 0 : s.nm;
  const TQ = 0.6; // обертів затяжки до потрібного моменту
  const max = freeTurns + (nm ? TQ * 1.5 : 0);
  let turns = 0, angle = 0, last = null, finished = false;

  $('action').innerHTML = `${nm ? '<div id="gauge"><i class="zone"></i><i class="val"></i></div>' : ''}
    <div id="dial"><svg id="handle" viewBox="-102 -102 204 204">
      <polygon points="${ring(0, 0, 30, 6).join(' ')}" fill="url(#steel)" stroke="#222" stroke-width="3"/>
      <path d="M27 -13 L76 -9 A15 15 0 1 1 76 9 L27 13 L38 0 Z" fill="url(#chrome)" stroke="#333" stroke-width="2"/>
      <circle cx="80" cy="0" r="6" fill="#586475"/>
      <text x="55" y="4" font-size="11" text-anchor="middle" fill="#222">${TOOLS.find(t => t.id === W.tool).size || ''}</text>
    </svg><div id="dialText"></div></div>`;
  say(out ? 'Крути по колу ПРОТИ годинникової ↺' : nm ? `Крути за годинниковою ↻ до ${nm} Нм і відпусти.` : 'Крути за годинниковою ↻');
  const el = $('dial');
  if (nm) {
    const zone = el.previousElementSibling.querySelector('.zone');
    zone.style.left = (0.9 / 1.5 * 100) + '%';
    zone.style.width = (0.22 / 1.5 * 100) + '%';
  }

  const torque = () => Math.max(0, turns - freeTurns) / TQ; // 1 = норма
  const draw = () => {
    $('handle').style.transform = `rotate(${angle}rad)`;
    $('dialText').textContent = nm && turns >= freeTurns ? Math.round(torque() * nm) + ' Нм' : Math.round(Math.min(1, turns / (freeTurns || 1)) * 100) + '%';
    if (nm) document.querySelector('#gauge .val').style.width = (torque() / 1.5 * 100) + '%';
  };

  const done = () => {
    finished = true;
    W.bolt = null;
    if (!crack && !s.stage) W.tray = Math.max(0, W.tray + (out ? 1 : -1));
    navigator.vibrate?.(30);
    W.todo = W.todo.filter(x => x !== k);
    if (!crack) W.installed[idx][k] = !out;
    $('action').innerHTML = '';
    say(out ? (crack ? 'Зірвав!' : 'Викрутив. Болт у лотку.') : 'Готово, тримає!', 'good');
    beep(out ? 500 : 700, 0.1);
    if (!W.todo.length) next(); else renderScene();
  };

  const turn = d => {
    if (finished) return;
    angle += d;
    const t = (out ? -d : d) / (2 * Math.PI); // + = у правильний бік
    if (out && t < 0 && turns <= 0) say('Ти закручуєш! Відкручувати треба проти годинникової ↺', 'bad');
    const before = Math.floor(turns * 8);
    turns = Math.max(0, Math.min(max, turns + t));
    if (Math.floor(turns * 8) !== before) beep(250 + turns * 60, 0.02);
    if (out && turns >= freeTurns) return done();
    if (!out && !nm && turns >= freeTurns) return done();
    if (nm && S.up.torque && torque() >= 1) { beep(1200, 0.08); say('КЛАЦ!', 'good'); return done(); }
    if (nm && torque() >= 1.4) {
      S.money = Math.max(0, S.money - 100); save();
      turns = 0;
      mistake('ХРУСЬ! Перетягнув і зірвав різьбу. Новий болт −100 грн. Крути спочатку.');
    }
    draw();
  };

  const at = e => {
    const r = el.getBoundingClientRect();
    return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
  };
  el.onpointerdown = e => { el.setPointerCapture(e.pointerId); last = at(e); };
  el.onpointermove = e => {
    if (last === null) return;
    const a = at(e);
    let d = a - last;
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    last = a;
    turn(d);
  };
  el.onpointerup = el.onpointercancel = () => {
    last = null;
    if (finished || !nm) return;
    const q = torque();
    if (q >= 0.9 && q <= 1.12) done();
    else if (q > 1.12) say('Перетягнуто! Відпусти трохи назад ↺', 'bad');
    else if (q > 0) say('Ще слабо, дотягни.', 'bad');
  };
  el.onwheel = e => { e.preventDefault(); turn(e.deltaY > 0 ? 0.3 : -0.3); };
  draw();
}

function holdButton(s) {
  const ms = s.ms * (S.up.jack ? 0.5 : 1);
  $('action').innerHTML = `<button class="main" id="hold">Утримуй: ${s.dir === 'out' ? s.out : s.back}</button>`;
  const b = $('hold');
  let timer = null, t = 0;
  const stop = () => { clearInterval(timer); timer = null; };
  b.onpointerdown = () => {
    stop();
    timer = setInterval(() => {
      if (!b.isConnected) return stop();
      t += 50;
      b.style.background = `linear-gradient(90deg,#4cc36b ${t / ms * 100}%,#e8871e 0)`;
      if (t >= ms) { stop(); say('Зроблено!', 'good'); next(); }
    }, 50);
  };
  b.onpointerup = b.onpointerleave = b.onpointercancel = stop;
  b.oncontextmenu = e => e.preventDefault();
}

/* ---------- Кінець, мануал, магазин ---------- */
function finish() {
  const stars = W.mistakes === 0 ? 5 : W.mistakes <= 2 ? 4 : W.mistakes <= 5 ? 3 : 2;
  const bonus = client.missed ? 0 : 150;
  const pay = Math.round(job.pay * stars / 5) + bonus;
  const before = level();
  S.money += pay; S.rep += stars; S.done++;
  save();
  modal(`<h2>Машина готова! ${'⭐'.repeat(stars)}</h2>
    <p>${client.name}: «${stars >= 4 ? 'Оце майстер! Дякую!' : 'Ну, їде… і на тому дякую.'}»</p>
    <p>Оплата: <b>${pay} грн</b> (помилок: ${W.mistakes}, бонус за діагноз: ${bonus})</p>
    ${level() > before ? '<p>🎉 Новий рівень! Приїжджатимуть складніші машини.</p>' : ''}
    <button class="main" id="ok">Наступний клієнт</button>`);
  $('ok').onclick = () => { closeModal(); newClient(); };
}

$('manualBtn').onclick = () => {
  const rows = job.steps.filter(s => s.t === 'bolt').map(s => {
    const crack = job.steps.find(c => c.t === 'crack' && job.steps[c.ref] === s);
    const nm = crack ? crack.nm : s.nm;
    return `<tr><td>${s.name}</td><td>${TOOLS.find(t => t.id === s.tool).name}</td><td>${s.stages ? s.stages.join(' → ') : nm} Нм${s.seq ? '<br>від центру до країв' : ''}</td></tr>`;
  }).join('');
  modal(`<h2>📖 ${job.title}</h2><table><tr><th>Кріплення</th><th>Інструмент</th><th>Момент</th></tr>${rows}</table>
    <p>Відкручують ↺, закручують ↻. Деталі беруть руками.</p><button class="main" id="ok">Закрити</button>`);
  $('ok').onclick = closeModal;
};

function shop() {
  modal('<h2>🛒 Магазин</h2>' + UPGRADES.map(u =>
    `<p><b>${u.name}</b> — ${u.price} грн<br>${u.desc}</p><button class="opt" data-id="${u.id}" ${S.up[u.id] || S.money < u.price ? 'disabled style="opacity:.5"' : ''}>${S.up[u.id] ? '✅ Куплено' : 'Купити'}</button>`
  ).join('') + '<button class="main" id="ok">Закрити</button>');
  $('modalBody').querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const u = UPGRADES.find(x => x.id === b.dataset.id);
    S.money -= u.price; S.up[u.id] = true; save(); shop();
  });
  $('ok').onclick = closeModal;
}
$('shopBtn').onclick = shop;

save();
newClient();
