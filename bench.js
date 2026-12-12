// A product drawn as five stacked layers. Each red mark comes from a case study.
const FINDINGS = [
  { layer: 0, where: 'Interface · Healthcare booking platform', title: 'Branding, copy and redirect bugs, each with a test',
    text: 'I built Playwright regression tests for the booking and account flows on desktop and mobile, then used them to isolate and confirm each bug before logging it, so every report came with a test that reproduces it.',
    href: 'projects.html#healthcare', at: [0.9, 0.55] },
  { layer: 1, where: 'API · ADS Coding Academy', title: '14 of 15 password guesses got through',
    text: 'The login limit promised 5 tries per 15 minutes, but each server instance kept its own count. I proved it on the live site and wrote up the fix: one shared rate-limit store.',
    href: 'projects.html#ads', at: [-0.7, -0.55] },
  { layer: 2, where: 'Data · Vettika', title: 'A data integrity bug, caught before it spread',
    text: 'On a live AI recruitment platform, I tested the full flow with Playwright and checked the source code instead of trusting what a merged pull request said it fixed.',
    href: 'projects.html#vettika', at: [0.4, -0.45] },
  { layer: 3, where: 'AI model · TalentScreen, my demo tool', title: 'Changing only the name flipped 10 of 10 candidates',
    text: 'I made this demo biased on purpose, to check that my audit would catch it. I sent identical CV twins through its web page. Swapping sex or name group flipped the decision every time; placebo names from the same group never did.',
    href: 'projects.html#kane-fairness', at: [-0.5, -0.35] },
  { layer: 4, where: 'Tests · Fairness Gate', title: '13 gaps hiding in my own test suite',
    text: 'I tested the tests. None of 60 deleted tests or empty assertions was caught, and 13 surviving mutants showed real gaps. I closed them with new tests.',
    href: 'projects.html#fairness-gate', at: [1.0, -0.2] },
];
const LAYERS = ['Interface', 'API', 'Data', 'AI model', 'Tests'];

const $ = (id) => document.getElementById(id);
const tabs = document.querySelector('.finding-tabs');
let selectPin = () => {};

function show(i) {
  const f = FINDINGS[i];
  $('f-where').textContent = f.where;
  $('f-title').textContent = f.title;
  $('f-text').textContent = f.text;
  $('f-link').href = f.href;
  tabs.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
  selectPin(i);
}
FINDINGS.forEach((f, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = 'Bug ' + (i + 1);
  b.setAttribute('aria-label', 'Bug ' + (i + 1) + ': ' + f.where);
  b.addEventListener('click', () => show(i));
  tabs.appendChild(b);
});
show(0);

const stage = $('bench-stage');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

try {
  const THREE = await import('three');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  stage.prepend(renderer.domElement);
  stage.classList.add('live');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 3.0, 8.6);
  camera.lookAt(0, -0.25, 0);

  const css = () => getComputedStyle(document.documentElement);
  const col = (v) => new THREE.Color(css().getPropertyValue(v).trim());

  const root = new THREE.Group();
  root.rotation.y = -0.6;
  scene.add(root);

  const plateMats = [], lineMats = [], labelMats = [], pins = [], hits = [], tags = [];
  const W = 3.4, D = 2.2, GAP = 0.86;

  function labelTexture(text) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96;
    const g = c.getContext('2d');
    g.font = '600 64px "IBM Plex Mono", monospace';
    g.fillStyle = css().getPropertyValue('--ink').trim();
    g.textBaseline = 'middle';
    g.fillText(text.toUpperCase(), 8, 48);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }

  LAYERS.forEach((name, i) => {
    const y = (2 - i) * GAP;
    const geo = new THREE.BoxGeometry(W, 0.05, D);
    const m = new THREE.MeshBasicMaterial({ polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    plateMats.push(m);
    const plate = new THREE.Mesh(geo, m); plate.position.y = y; root.add(plate);
    const lm = new THREE.LineBasicMaterial();
    lineMats.push(lm);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), lm); edges.position.y = y; root.add(edges);
    const tag = document.createElement('span');
    tag.className = 'bench-tag'; tag.textContent = name;
    stage.appendChild(tag);
    tags.push({ el: tag, p: new THREE.Vector3(-W / 2, y, D / 2) });
  });

  // corner posts, like a drawing
  const postMat = new THREE.LineDashedMaterial({ dashSize: 0.06, gapSize: 0.06 });
  lineMats.push(postMat);
  for (const [x, z] of [[-W/2, -D/2], [W/2, -D/2], [-W/2, D/2], [W/2, D/2]]) {
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 2 * GAP, z), new THREE.Vector3(x, -2 * GAP, z)]);
    const l = new THREE.Line(g, postMat); l.computeLineDistances(); root.add(l);
  }

  const redMat = new THREE.MeshBasicMaterial();
  const stemMat = new THREE.LineBasicMaterial();
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  FINDINGS.forEach((f, i) => {
    const y = (2 - f.layer) * GAP;
    const pin = new THREE.Group();
    pin.position.set(f.at[0], y, f.at[1]);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 14), redMat);
    head.position.y = 0.26; pin.add(head);
    const stem = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.03, 0), new THREE.Vector3(0, 0.26, 0)]), stemMat);
    pin.add(stem);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.14, 32), redMat);
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.031; pin.add(ring);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), hitMat);
    hit.position.y = 0.22; hit.userData.i = i; pin.add(hit); hits.push(hit);
    pin.userData = { head, ring };
    root.add(pin); pins.push(pin);
  });

  let selected = 0, hover = -1;
  function paint() {
    plateMats.forEach((m) => m.color = col('--surface'));
    lineMats.forEach((m) => m.color = col('--ink'));
    labelMats.forEach((m, i) => { if (m.map) m.map.dispose(); m.map = labelTexture(LAYERS[i]); m.needsUpdate = true; });
    redMat.color = col('--red'); stemMat.color = col('--red');
    needsDraw = true;
  }
  let needsDraw = true;
  document.fonts.ready.then(paint); paint();
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);

  selectPin = (i) => { selected = i; needsDraw = true; };

  function resize() {
    const r = stage.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.position.z = r.width < 420 ? 10.6 : 9;
    camera.updateProjectionMatrix(); needsDraw = true;
  }
  new ResizeObserver(resize).observe(stage); resize();

  // drag to turn (horizontal only, so the page still scrolls on phones)
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let dragging = false, lastX = 0, lastY = 0, moved = 0, idleAt = 0, vel = 0;
  function pick(e) {
    const r = stage.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const h = ray.intersectObjects(hits, false)[0];
    return h ? h.object.userData.i : -1;
  }
  stage.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; moved = 0; vel = 0; });
  addEventListener('pointerup', (e) => {
    if (dragging && moved < 6) { const i = pick(e); if (i >= 0) { show(i); $('bench-hint').textContent = 'Bug ' + (i + 1) + ' of 5'; } }
    dragging = false; idleAt = performance.now();
  });
  stage.addEventListener('pointermove', (e) => {
    if (dragging) {
      const dx = e.clientX - lastX; moved += Math.abs(dx) + Math.abs(e.clientY - lastY);
      root.rotation.y += dx * 0.009; vel = dx * 0.009; lastX = e.clientX; lastY = e.clientY; needsDraw = true;
    } else {
      const i = pick(e);
      if (i !== hover) { hover = i; stage.style.cursor = i >= 0 ? 'pointer' : ''; needsDraw = true; }
    }
  });
  stage.addEventListener('pointerleave', () => { if (hover !== -1) { hover = -1; needsDraw = true; } });

  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) loop(); }).observe(stage);

  let running = false;
  function loop(t = performance.now()) {
    if (running) return; running = true;
    requestAnimationFrame(function frame(now) {
      if (!visible || document.hidden) { running = false; return; }
      if (!dragging) {
        if (Math.abs(vel) > 0.0004) { root.rotation.y += vel; vel *= 0.93; needsDraw = true; }
        else if (!reduce && now - idleAt > 2500) { root.rotation.y += 0.0028; needsDraw = true; }
      }
      pins.forEach((p, i) => {
        const big = i === selected ? 1.55 : i === hover ? 1.35 : 1;
        const pulse = (!reduce && i === selected) ? 1 + 0.5 * (0.5 + 0.5 * Math.sin(now / 260)) : 1;
        p.userData.head.scale.setScalar(big);
        p.userData.ring.scale.setScalar(big * pulse);
        if (i === selected && !reduce) needsDraw = true;
      });
      if (needsDraw) {
        renderer.render(scene, camera); needsDraw = false;
        const r = stage.getBoundingClientRect(), v = new THREE.Vector3();
        root.updateMatrixWorld();
        tags.forEach((t) => {
          // pick the plate corner nearest the viewer's left so the name never hides behind the stack
          let best = null;
          for (const [x, z] of [[-W/2, D/2], [W/2, D/2], [-W/2, -D/2], [W/2, -D/2]]) {
            v.set(x, t.p.y, z).applyMatrix4(root.matrixWorld).project(camera);
            if (!best || v.x < best.x) best = v.clone();
          }
          t.el.style.transform = 'translate(' + Math.max((best.x + 1) / 2 * r.width - 6, t.el.offsetWidth + 6) + 'px,' + ((1 - best.y) / 2 * r.height - 9) + 'px) translateX(-100%)';
        });
      }
      requestAnimationFrame(frame);
    });
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });
  loop();
} catch (err) {
  // No WebGL or the library did not load: keep the still picture; the bug buttons still work.
  $('bench-hint').textContent = 'Use the bug buttons below.';
}
