// 3D-вигляд. Координати як на кресленні 360×300, z — висота деталі.
const View = (() => {
  const C = { dark: '#232930', black: '#111418', steel: '#aab4bf', iron: '#626c78', blue: '#2e6fb7', red: '#b3261e', paper: '#e5d9a8', rubber: '#15171a', brown: '#8a5a32', green: '#2f7d68', plastic: '#3a414b' };
  const box = (x, y, w, h, z, d, c) => ({ k: 'box', x, y, w, h, z, d, c });
  const cyl = (x, y, r, z, d, c) => ({ k: 'cyl', x, y, r, z, d, c });
  const tor = (x, y, r, t, z, c) => ({ k: 'tor', x, y, r, t, z, c });
  const belt = (pts, z) => ({ k: 'belt', pts, z, c: C.rubber });
  const label = (t, x, y, z) => ({ k: 'label', t, x, y, z });
  const xs = [70, 143, 217, 290], bores = [75, 145, 215, 285];
  const wheel = (y, z) => [tor(180, y, 102, 24, z + 15, C.rubber), cyl(180, y, 84, z, 30, C.steel), cyl(180, y, 22, z + 30, 6, C.iron)];

  // bg — незнімне, p — деталі за номером кроку, b — висота болтів за номером кроку
  const M = {
    air: { bg: [box(40, 40, 280, 220, 0, 40, C.dark), box(90, 90, 180, 130, 40, 2, C.black)],
      p: { 1: [box(82, 82, 196, 146, 62, 16, C.plastic), label('КРИШКА', 180, 155, 79)],
           2: [box(115, 105, 130, 100, 42, 14, C.paper), ...[125, 140, 155, 170, 185, 200, 215, 230].map(x => box(x, 108, 5, 94, 56, 6, '#cdbd80'))] },
      b: { 0: 78 } },
    battery: { bg: [box(50, 50, 260, 210, 0, 20, C.dark)],
      p: { 1: [box(20, 102, 108, 20, 90, 12, C.black), label('−', 50, 112, 103)], 3: [box(232, 102, 108, 20, 90, 12, C.red), label('+', 310, 112, 103)],
           5: [box(100, 216, 160, 24, 20, 20, C.steel)], 6: [box(90, 85, 180, 130, 20, 68, '#37536b'), cyl(120, 112, 14, 88, 4, C.steel), cyl(240, 112, 14, 88, 4, C.steel), label('АКБ 60 Ah', 180, 170, 89)] },
      b: { 0: 102, 2: 102, 4: 40 } },
    oil: { bg: [box(60, 30, 240, 190, 0, 40, C.iron), box(90, 200, 180, 50, 0, 30, C.dark)],
      p: { 1: [box(52, 164, 256, 118, 60, 12, C.steel), label('ЗАХИСТ', 180, 225, 73)], 2: [cyl(120, 65, 24, 40, 18, C.black), label('OIL', 120, 65, 59)] },
      b: { 0: 72, 4: 30, 6: 68 } },
    brakes: { bg: [cyl(180, 150, 100, 0, 20, C.steel), cyl(180, 150, 62, 20, 8, C.iron), cyl(180, 150, 24, 28, 16, C.dark)],
      p: { 3: wheel(150, 55), 5: [box(246, 70, 66, 160, 12, 43, C.red), label('супорт', 279, 150, 56)], 6: [box(240, 108, 18, 84, 20, 18, '#e0a040'), box(266, 108, 18, 84, 20, 18, '#e0a040')] },
      b: { 2: 85, 4: 55 } },
    plugs: { bg: [box(20, 70, 320, 170, 0, 30, C.iron), ...xs.map(x => cyl(x, 155, 17, 30, 1, C.black))],
      p: { 1: [box(32, 78, 296, 154, 76, 16, C.plastic), label('16 VALVE', 180, 155, 93)], 3: xs.flatMap(x => [box(x - 22, 90, 44, 105, 44, 22, C.dark), cyl(x, 180, 12, 66, 10, C.black)]) },
      b: { 0: 92, 2: 66, 4: 36 } },
    alt: { bg: [box(30, 30, 300, 240, 0, 15, C.dark), cyl(90, 215, 38, 15, 40, C.iron), cyl(280, 210, 24, 15, 40, C.iron), box(45, 45, 30, 30, 15, 14, C.black)],
      p: { 2: [belt([[90, 177], [230, 82], [296, 200], [280, 236], [90, 253], [56, 215]], 50)], 4: [cyl(230, 110, 60, 15, 30, C.steel), cyl(230, 110, 26, 45, 16, C.iron), label('генератор', 230, 150, 46)] },
      b: { 0: 30, 1: 55, 3: 46 } },
    timing: { bg: [box(30, 20, 300, 260, 0, 30, C.iron), cyl(180, 75, 42, 30, 24, C.steel), cyl(110, 225, 32, 30, 24, C.steel)],
      p: { 2: [box(50, 28, 260, 250, 66, 14, C.plastic), label('КРИШКА ГРМ', 180, 155, 81)],
           4: [belt([[138, 68], [180, 32], [222, 68], [278, 190], [142, 236], [108, 258], [78, 230]], 46)],
           6: [cyl(230, 232, 45, 30, 20, C.steel), cyl(230, 232, 16, 50, 8, C.dark)] },
      b: { 1: 80, 3: 58, 5: 52 } },
    shock: { bg: [box(20, 20, 320, 260, 0, 10, C.dark), cyl(180, 195, 55, 10, 12, C.iron)],
      p: { 3: wheel(160, 75),
           7: [box(162, 55, 36, 195, 22, 30, C.blue), box(120, 24, 120, 40, 30, 18, C.iron), ...[72, 90, 108, 126, 144].map(y => ({ k: 'coil', x: 180, y, r: 32, t: 5, z: 38, c: C.red }))] },
      b: { 2: 105, 4: 45, 5: 58, 6: 50 }, extra: { 4: [box(105, 143, 60, 14, 24, 20, C.steel)] } },
    clutch: { bg: [cyl(180, 150, 138, 0, 20, C.iron), cyl(180, 150, 98, 20, 4, C.steel), cyl(330, 58, 28, 0, 28, C.dark)],
      p: { 4: [cyl(180, 150, 108, 58, 32, C.steel), cyl(180, 150, 45, 90, 25, C.iron), label('КОРОБКА', 180, 215, 91)],
           6: [cyl(180, 150, 90, 36, 18, C.iron), cyl(180, 150, 48, 54, 2, C.dark), label('кошик', 180, 100, 57)],
           7: [cyl(180, 150, 66, 24, 12, C.brown), cyl(180, 150, 24, 36, 4, C.dark)] },
      b: { 0: 20, 1: 30, 3: 22, 5: 55 } },
    head: { bg: [box(15, 45, 330, 215, 0, 30, C.iron), ...bores.map(x => cyl(x, 150, 30, 30, 1, C.black))],
      p: { 2: [box(25, 55, 310, 195, 74, 26, '#7a1f1f'), label('КЛАПАННА КРИШКА', 180, 150, 101)],
           4: [box(20, 70, 320, 165, 36, 36, C.steel), label('ГОЛОВКА БЛОКА', 180, 150, 73)],
           5: [box(25, 90, 310, 120, 30, 6, C.green), ...bores.map(x => cyl(x, 150, 32, 36, 1, C.black))] },
      b: { 1: 100, 3: 72 } },
  };

  const canvas = document.getElementById('scene');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); }
  catch (e) {
    canvas.insertAdjacentHTML('beforebegin', '<p class="card">Твій браузер не підтримує 3D (WebGL). Спробуй Chrome або Safari.</p>');
    return { render() {}, turn() {}, fly() {}, drop() {}, reset() {} };
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#3a424d');
  const camera = new THREE.PerspectiveCamera(40, 1.2, 1, 3000);
  scene.add(new THREE.HemisphereLight('#ffffff', '#30343c', 0.75));
  const sun = new THREE.DirectionalLight('#ffffff', 0.7);
  sun.position.set(-200, 250, 400);
  scene.add(sun);
  let root = new THREE.Group(), active = null, glows = [], anims = [];
  scene.add(root);

  let az, el, dist;
  function reset() { az = 0; el = -0.5; dist = 530; }
  reset();

  const X = x => x - 180, Y = y => 150 - y;
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: c === C.steel || c === C.iron ? 0.55 : 0.15, roughness: 0.45, ...o });
  const mesh = (geo, m, parent, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  // циліндр віссю вздовж z
  const disc = (r, d, seg = 40) => new THREE.CylinderGeometry(r, r, d, seg).rotateX(Math.PI / 2);

  function prim(p, parent) {
    if (p.k === 'box') return mesh(new THREE.BoxGeometry(p.w, p.h, p.d), mat(p.c), parent, X(p.x + p.w / 2), Y(p.y + p.h / 2), p.z + p.d / 2);
    if (p.k === 'cyl') return mesh(disc(p.r, p.d), mat(p.c), parent, X(p.x), Y(p.y), p.z + p.d / 2);
    if (p.k === 'tor') return mesh(new THREE.TorusGeometry(p.r, p.t, 16, 56), mat(p.c, { roughness: 0.9 }), parent, X(p.x), Y(p.y), p.z);
    if (p.k === 'coil') { const o = mesh(new THREE.TorusGeometry(p.r, p.t, 10, 32), mat(p.c), parent, X(p.x), Y(p.y), p.z); o.rotation.x = Math.PI / 2 - 0.12; return o; }
    if (p.k === 'belt') {
      const curve = new THREE.CatmullRomCurve3(p.pts.map(([x, y]) => new THREE.Vector3(X(x), Y(y), p.z)), true, 'catmullrom', 0.15);
      return mesh(new THREE.TubeGeometry(curve, 160, 7, 8, true), mat(p.c, { roughness: 0.95 }), parent);
    }
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64;
    const g = cv.getContext('2d');
    g.fillStyle = '#fff'; g.font = 'bold 36px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(p.t, 256, 32);
    return mesh(new THREE.PlaneGeometry(200, 25), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }), parent, X(p.x), Y(p.y), p.z + 0.5);
  }

  function boltModel(s, rusty) {
    const g = new THREE.Group();
    const metal = mat(rusty ? '#9a4a16' : '#dfe5ec', { metalness: rusty ? 0.1 : 0.7, roughness: rusty ? 0.9 : 0.3 });
    mesh(disc(6, 26, 16), metal, g, 0, 0, -13);                         // стрижень
    for (let i = 0; i < 6; i++) mesh(new THREE.TorusGeometry(6, 0.9, 6, 20), metal, g, 0, 0, -4 - i * 4); // різьба
    if (s.big) {
      mesh(disc(28, 34), mat(C.blue), g, 0, 0, -12);
      mesh(disc(13, 9, 6), metal, g, 0, 0, 9);
      return g;
    }
    mesh(disc(14, 3), metal, g, 0, 0, 1.5);                             // шайба
    mesh(disc(11, 11, s.tool === 'screw' ? 24 : 6), metal, g, 0, 0, 8);  // головка
    if (s.tool === 'screw') {
      mesh(new THREE.BoxGeometry(15, 3, 2), mat(C.black), g, 0, 0, 14);
      mesh(new THREE.BoxGeometry(3, 15, 2), mat(C.black), g, 0, 0, 14);
    } else mesh(disc(4, 2, 16), mat(C.iron), g, 0, 0, 14);
    if (s.tool === 'plug') mesh(disc(6, 16, 16), mat('#f2f2ee'), g, 0, 0, 20);
    return g;
  }

  function wrench(toolId) {
    const g = new THREE.Group();
    const m = mat(toolId === 'screw' ? '#d9822b' : '#eef2f6', { metalness: 0.75, roughness: 0.25 });
    if (toolId === 'screw') { mesh(disc(3, 40, 10), mat(C.steel), g, 0, 0, 36); mesh(disc(9, 34, 12), m, g, 0, 0, 72); return g; }
    mesh(new THREE.TorusGeometry(14, 4.5, 8, 6), m, g);                  // накидна головка
    mesh(new THREE.BoxGeometry(80, 11, 6), m, g, 56, 0, 0);              // руків'я
    mesh(new THREE.TorusGeometry(10, 4, 8, 20), m, g, 104, 0, 0);
    g.position.z = 9;
    return g;
  }

  const clear = o => o.traverse(c => { c.geometry?.dispose(); if (c.material) { c.material.map?.dispose(); c.material.dispose(); } });
  const tag = (o, data) => o.traverse(c => Object.assign(c.userData, data));

  function partGroup(i) {
    const g = new THREE.Group();
    (M[job.id].p[i] || []).forEach(p => prim(p, g));
    return g;
  }

  function render() {
    if (!job || !W) return;
    scene.remove(root); clear(root);
    root = new THREE.Group(); scene.add(root);
    active = null; glows = [];
    const cur = step(), m = M[job.id];
    m.bg.forEach(p => prim(p, root));
    job.steps.forEach((s, i) => {
      (m.extra?.[i] || []).forEach(p => prim(p, root));
      if (s.t === 'part') {
        const here = cur && cur.t === 'part' && cur.i === i;
        if (!W.installed[i][0] && !here) return;
        const g = partGroup(i);
        g.userData.step = i;
        if (here) {
          tag(g, { part: true });
          if (!W.installed[i][0]) g.traverse(c => { if (c.material) { c.material.transparent = true; c.material.opacity = 0.3; c.material.depthWrite = false; } });
          else glows.push(...g.children);
        }
        root.add(g);
      }
      if (s.t !== 'bolt') return;
      s.at.forEach(([x, y], k) => {
        const here = cur && ((cur.t === 'bolt' && cur.i === i) || (cur.t === 'crack' && cur.ref === i));
        const todo = here && W.todo.includes(k);
        const on = W.installed[i][k], picked = todo && W.bolt === k;
        if (!on && !todo) return;
        const g = new THREE.Group();
        g.position.set(X(x), Y(y), m.b[i]);
        if (on || picked) {
          const bolt = boltModel(s, W.rust.has(i + ':' + k));
          g.add(bolt);
          if (picked) {
            const tool = wrench(W.tool === 'hand' ? '' : W.tool);
            if (W.tool !== 'hand') bolt.add(tool);
            // при збиранні болт починає викрученим
            bolt.position.z = !on && cur.t === 'bolt' && !cur.stage ? 24 : 0;
            active = bolt;
          }
        } else mesh(disc(9, 2), mat(C.black), g, 0, 0, 1);
        if (todo) {
          tag(g, { bolt: k });
          const color = W.hint === k ? '#4cff7a' : picked ? '#ffffff' : '#ffd23f';
          const r = s.big ? 36 : 19;
          const ringMesh = mesh(new THREE.TorusGeometry(r, W.hint === k ? 4 : 2, 8, 32), new THREE.MeshBasicMaterial({ color, transparent: true }), g, 0, 0, 2);
          if (!picked) glows.push(ringMesh);
          const hit = mesh(disc(r, 30, 12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), g, 0, 0, 10);
          hit.userData.bolt = k;
        }
        root.add(g);
      });
    });
    document.getElementById('tray').textContent = W.tray ? `🔩 у лотку: ${W.tray}` : '';
  }

  // крутимо болт разом з ключем; lift: 0 — закручений, 1 — викручений
  function turn(d, lift) {
    if (!active) return;
    active.rotation.z -= d;
    active.position.z = lift * 24;
  }

  // анімація зняття (fly) та встановлення (drop) деталі
  function fly(i) { const g = partGroup(i); scene.add(g); anims.push({ g, t: 0, out: true }); }
  function drop(i) {
    const g = root.children.find(c => c.userData.step === i);
    if (g) { g.position.z = 160; anims.push({ g, t: 0, out: false }); }
  }

  // обертання камери пальцем, зум двома пальцями або коліщатком
  const points = new Map();
  let moved = 0;
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId);
    if (!points.size) moved = 0;
    points.set(e.pointerId, [e.clientX, e.clientY]);
  };
  canvas.onpointermove = e => {
    const old = points.get(e.pointerId);
    if (!old) return;
    const dx = e.clientX - old[0], dy = e.clientY - old[1];
    if (points.size === 2) {
      const other = [...points].find(([id]) => id !== e.pointerId)[1];
      const before = Math.hypot(old[0] - other[0], old[1] - other[1]);
      const after = Math.hypot(e.clientX - other[0], e.clientY - other[1]);
      dist = Math.max(300, Math.min(800, dist * before / (after || 1)));
      moved = 99;
    } else {
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 8) {
        az = Math.max(-1.1, Math.min(1.1, az - dx * 0.008));
        el = Math.max(-1.1, Math.min(0.6, el + dy * 0.008));
      }
    }
    points.set(e.pointerId, [e.clientX, e.clientY]);
  };
  canvas.onpointercancel = e => points.delete(e.pointerId);
  canvas.onpointerup = e => {
    points.delete(e.pointerId);
    if (points.size || moved > 8) return;
    const r = canvas.getBoundingClientRect(), ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
    const hits = ray.intersectObjects(root.children, true);
    const bolt = hits.find(h => h.object.userData.bolt !== undefined);
    if (bolt) return pickBolt(bolt.object.userData.bolt);
    if (hits.some(h => h.object.userData.part)) partClick();
  };
  canvas.onwheel = e => { e.preventDefault(); dist = Math.max(300, Math.min(800, dist + e.deltaY * 0.4)); };

  function frame(now) {
    requestAnimationFrame(frame);
    const w = canvas.clientWidth;
    if (!w) return;
    if (canvas.width !== Math.floor(w * renderer.getPixelRatio())) renderer.setSize(w, w / 1.2, false);
    camera.position.set(dist * Math.sin(az) * Math.cos(el), dist * Math.sin(el), dist * Math.cos(az) * Math.cos(el));
    camera.lookAt(0, 0, 30);
    const pulse = (Math.sin(now / 200) + 1) / 2;
    glows.forEach(o => {
      if (o.material.emissive) o.material.emissive.setScalar(pulse * 0.18);
      else o.material.opacity = 0.35 + pulse * 0.65;
    });
    anims = anims.filter(a => {
      a.t += 0.04;
      a.g.position.z = a.out ? a.t * 260 : 160 * Math.max(0, 1 - a.t);
      if (a.t < 1) return true;
      if (a.out) { scene.remove(a.g); clear(a.g); }
      return false;
    });
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);

  return { render, turn, fly, drop, reset };
})();
