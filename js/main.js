// Buragoz — 3D-лендинг. Three.js + GSAP ScrollTrigger + Lenis.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/meshopt_decoder.module.js';

const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
gsap.registerPlugin(ScrollTrigger);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;

/* =========================================================
   ДАННЫЕ
   ========================================================= */
const V = {
  dark: {
    name: 'Dark', price: 1190, sub: 'Бразилия · Индия · 250 г', theme: '#0d0c0c', bg: '#0d0c0c',
    bean: '#24130b', beanRough: .3, key: '#ffe6d0', rim: '#f29f6e', env: 1.15,
    tasteTitle: 'Горький шоколад и <em>жжёная</em> карамель',
    tasteText: 'Плотное тело, низкая кислотность и долгое послевкусие с нотой кедра. Держит молоко и не теряется в сахаре.',
    notes: ['горький шоколад', 'жжёная карамель', 'кедр', 'какао-бобы', 'патока'],
    bars: [['Кислотность', 2], ['Тело', 9], ['Сладость', 6], ['Горчинка', 8]],
    originTitle: 'Две страны, одна <em>плотность</em>',
    originText: 'Бразильская арабика даёт шоколад и орех. Индийская робуста, выдержанная в муссонных ветрах Малабара, держит крему и тело. Пропорция 80 на 20, как в итальянских барах.',
    originFacts: [['Регион', 'Минас-Жерайс · Малабар'], ['Высота', '900–1 200 м'], ['Обработка', 'Натуральная, муссонная'], ['Сорт', 'Мундо Ново, Kaapi Royale']],
    photoCap: 'Сбор вручную · Минас-Жерайс', photoAlt: 'Сборщики кофе с плетёными корзинами на плантации',
    roastTitle: 'Тёмная обжарка, <em>до второго</em> крэка',
    curve: { T: 13.5, drop: 228, k: .03 }, agtron: 45,
  },
  classic: {
    name: 'Classic', price: 1290, sub: 'Колумбия, Уила · 250 г', theme: '#f1e3c7', bg: '#f1e3c7',
    bean: '#5a3218', beanRough: .5, key: '#fff3e0', rim: '#ffd29e', env: 1,
    tasteTitle: 'Молочный шоколад и <em>лесной</em> орех',
    tasteText: 'Круглый и понятный кофе на каждый день. Мягкая яблочная кислинка, сладость карамели и чистое послевкусие.',
    notes: ['молочный шоколад', 'фундук', 'красное яблоко', 'карамель', 'мёд'],
    bars: [['Кислотность', 5], ['Тело', 6], ['Сладость', 8], ['Горчинка', 4]],
    originTitle: 'Склоны Анд, <em>ручной</em> сбор',
    originText: 'Двенадцать семейных ферм вокруг Питалито. Ягоды собирают вручную в три прохода, ферментируют 36 часов и сушат на крытых патио.',
    originFacts: [['Регион', 'Уила, Колумбия'], ['Высота', '1 600–1 900 м'], ['Обработка', 'Мытая'], ['Сорт', 'Кастильо, Катурра']],
    photoCap: 'Ферма в Уиле · 1 750 м', photoAlt: 'Фермер собирает спелые кофейные ягоды',
    roastTitle: 'Средняя обжарка, <em>баланс</em> сахаров',
    curve: { T: 11, drop: 214, k: .095 }, agtron: 62,
  },
  exotic: {
    name: 'Exotic', price: 1590, sub: 'Эфиопия, Иргачеффе · 250 г', theme: '#04291e', bg: '#04291e',
    bean: '#6e4220', beanRough: .55, key: '#fff0d4', rim: '#f9be53', env: 1.1,
    tasteTitle: 'Жасмин, бергамот и <em>спелый</em> персик',
    tasteText: 'Яркий, почти чайный кофе. Цветочный аромат, сочная кислотность косточковых и долгий шлейф шафрана и мёда.',
    notes: ['жасмин', 'бергамот', 'белый персик', 'шафран', 'черника'],
    bars: [['Кислотность', 8], ['Тело', 4], ['Сладость', 8], ['Горчинка', 2]],
    originTitle: 'Там, где кофе <em>родился</em>',
    originText: 'Регион Гедео на юге Эфиопии. Местные разновидности, ягоды сушат целиком на африканских кроватях 21 день, отсюда фруктовая сладость.',
    originFacts: [['Регион', 'Иргачеффе, Гедео'], ['Высота', '1 900–2 200 м'], ['Обработка', 'Натуральная, 21 день'], ['Сорт', 'Местные heirloom']],
    photoCap: 'Гедео · сезон урожая', photoAlt: 'Сборщица с корзиной спелых кофейных ягод',
    roastTitle: 'Светлая обжарка, <em>сохраняем</em> цветы',
    curve: { T: 9.5, drop: 205, k: .186 }, agtron: 78,
  },
};
const KEYS = ['classic', 'dark', 'exotic']; // порядок в коллекции, как на рендере
const SLOT = { classic: -1, dark: 0, exotic: 1 };
let current = 'dark';
const fmt = n => n.toLocaleString('ru-RU').replace(/ /g, ' ') + ' с';

/* =========================================================
   THREE
   ========================================================= */
const canvas = $('#scene');
// Без WebGL (старые устройства, выключенное ускорение) сайт работает в статичном режиме с рендерами пачек
let renderer = null;
try {
  const test = document.createElement('canvas');
  if (test.getContext('webgl2') || test.getContext('webgl')) renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) { renderer = null; }
const NOGL = !renderer;
if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
}

const scene = new THREE.Scene();
if (renderer) try { scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; } catch (e) { console.warn(e); }
scene.environmentIntensity = V.dark.env;
scene.environmentRotation = new THREE.Euler(0, -.6, 0);

const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, .1, 100);
camera.position.set(0, 0, 9);

const keyLight = new THREE.DirectionalLight(V.dark.key, 2.4); keyLight.position.set(3, 4, 6); scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(V.dark.rim, 4); rimLight.position.set(-5, 3, -4); scene.add(rimLight);
const rimLight2 = new THREE.DirectionalLight(V.dark.rim, 2.5); rimLight2.position.set(5, -1, -3); scene.add(rimLight2);
const sweep = new THREE.PointLight('#ffffff', 0, 8, 1.5); sweep.position.set(-4, 1, 3); scene.add(sweep); // «пролёт» света при смене

/* =========================================================
   ПАЧКИ (GLB)
   ========================================================= */
const H = 2.3; // высота пачки в мире
const bags = {}; // key -> { root, w (вес видимости), spin }
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);

function normalize(obj) {
  const box = new THREE.Box3().setFromObject(obj), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  const k = H / size.y; obj.scale.setScalar(k); obj.position.copy(c).multiplyScalar(-k);
}
function fallbackBag(color) {
  const g = new THREE.Mesh(new THREE.BoxGeometry(1.3, H, .7, 1, 1, 1), new THREE.MeshStandardMaterial({ color, roughness: .6 }));
  return g;
}
// Пути к моделям: по умолчанию models/*.glb; превью-версия может переопределить через <meta name="buragoz-models">
const MODEL_URL = { classic: 'models/classic.glb', dark: 'models/dark.glb', exotic: 'models/exotic.glb' };
try { const m = document.querySelector('meta[name="buragoz-models"]'); if (m) Object.assign(MODEL_URL, JSON.parse(m.content)); } catch (e) { }
async function loadBags(onProgress) {
  const loaded = { classic: 0, dark: 0, exotic: 0 };
  await Promise.all(KEYS.map(key => new Promise(res => {
    loader.load(MODEL_URL[key], g => {
      const obj = g.scene; normalize(obj);
      obj.traverse(o => { if (o.isMesh) { o.frustumCulled = false; if (o.material.map) o.material.map.anisotropy = 8; } });
      addBag(key, obj); loaded[key] = 1; onProgress(loaded); res();
    }, e => { if (e.total) { loaded[key] = e.loaded / e.total * .95; onProgress(loaded); } },
    () => { addBag(key, fallbackBag(key === 'dark' ? '#1b1a1b' : key === 'classic' ? '#daa365' : '#0d4933')); loaded[key] = 1; onProgress(loaded); res(); });
  })));
}
function addBag(key, obj) {
  const root = new THREE.Group(), turn = new THREE.Group();
  turn.add(obj); root.add(turn); scene.add(root);
  bags[key] = { root, turn, w: key === current ? 1 : 0, spin: 0 };
}

/* =========================================================
   ЗЁРНА + ЯГОДЫ
   ========================================================= */
function beanGeometry() {
  const g = new THREE.SphereGeometry(1, 30, 22), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) * .72, y = p.getY(i), z = p.getZ(i) * .52;
    if (z > 0) { z *= .55; const cx = .07 * Math.sin(y * 3.2); z -= .2 * Math.exp(-(((x - cx) / .1) ** 2)) * Math.sqrt(Math.max(0, 1 - y * y)); }
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals(); return g;
}
const MOBILE0 = innerWidth < 900;
const NB = MOBILE0 ? 80 : 150, NC = MOBILE0 ? 14 : 24;
const beanMat = new THREE.MeshPhysicalMaterial({ color: V.dark.bean, roughness: V.dark.beanRough, clearcoat: .5, clearcoatRoughness: .35 });
const beans = new THREE.InstancedMesh(beanGeometry(), beanMat, NB);
beans.instanceMatrix.setUsage(THREE.DynamicDrawUsage); beans.frustumCulled = false; scene.add(beans);
const cherryMat = new THREE.MeshPhysicalMaterial({ roughness: .35, clearcoat: .8, clearcoatRoughness: .15 });
const cherries = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 24, 18), cherryMat, NC);
cherries.instanceMatrix.setUsage(THREE.DynamicDrawUsage); cherries.frustumCulled = false; scene.add(cherries);
{ const cols = ['#d9480f', '#b3200f', '#e8620c', '#8e160e']; const c = new THREE.Color(); for (let i = 0; i < NC; i++) cherries.setColorAt(i, c.set(cols[i % 4])); }

const mkParticle = (i, n) => {
  const dir = new THREE.Vector3().randomDirection(); dir.z = dir.z * .55 - .15; dir.x *= 1.1;
  return {
    dir, r: 1.25 + Math.random() * 1.9, delay: Math.random() * .4, s: .07 + Math.random() * .045,
    axis: new THREE.Vector3().randomDirection(), spin: .3 + Math.random() * 1.1, ph: Math.random() * TAU,
    orbit: .06 + Math.random() * .12, burstZ: Math.random(),
  };
};
const bd = Array.from({ length: NB }, mkParticle);
const cd = Array.from({ length: NC }, mkParticle).map(c => (c.s = .085 + Math.random() * .04, c));

/* =========================================================
   СОСТОЯНИЕ СЦЕНЫ
   ========================================================= */
const S = { px: .1, py: .05, ry: -.35, rx: .05, rz: .03, sc: 1.05, lineup: 0, beans: .28, spread: 1.2, burst: 0, hide: 0, word: 1 };
const KF = {
  hero:       { px: .1,   py: .05, ry: -.35,         rx: .05, rz: .03,  sc: 1.05, lineup: 0, beans: .28, spread: 1.2, burst: 0, hide: 0, word: 1 },
  collection: { px: 0,    py: 0,    ry: TAU - .3,     rx: .05, rz: 0,    sc: 1,    lineup: 1, beans: .12, spread: 1.6, burst: 0, hide: 0, word: 0 },
  burst:      { px: 0,    py: -1.25, ry: TAU * 2,     rx: .14, rz: 0,    sc: 1.85, lineup: 0, beans: 1,   spread: 1.3, burst: 1, hide: 0, word: 0 },
  taste:      { px: .46,  py: 0,    ry: TAU * 2 - .5, rx: .08, rz: -.07, sc: 1,    lineup: 0, beans: .7,  spread: 1.05, burst: 0, hide: 0, word: 0 },
  origin:     { px: -.46, py: 0,    ry: TAU * 2 + .5, rx: .08, rz: .07,  sc: 1,    lineup: 0, beans: .45, spread: 1.1, burst: 0, hide: 0, word: 0 },
  roast:      { px: .47,  py: 0,    ry: TAU * 3 - .35, rx: .1, rz: -.1,  sc: .98,  lineup: 0, beans: .6,  spread: 1.05, burst: 0, hide: 0, word: 0 },
  shop:       { px: -.45, py: 0,    ry: TAU * 3 + .35, rx: .05, rz: .04, sc: 1.08, lineup: 0, beans: .3,  spread: 1.2, burst: 0, hide: 0, word: 0 },
  contacts:   { px: -.45, py: 0,    ry: TAU * 4,      rx: .05, rz: 0,    sc: .8,   lineup: 0, beans: 0,   spread: 1,   burst: 0, hide: 1, word: 0 },
};
let master;
function buildTimeline() {
  if (master) { master.scrollTrigger && master.scrollTrigger.kill(); master.kill(); }
  Object.assign(S, KF.hero);
  const max = ScrollTrigger.maxScroll(window), ids = Object.keys(KF);
  const times = ids.map(id => {
    if (id === 'hero') return 0;
    const el = document.getElementById(id);
    const y = id === 'contacts' ? el.offsetTop - innerHeight * .35 : el.offsetTop + el.offsetHeight / 2 - innerHeight / 2;
    return Math.min(max, Math.max(0, y));
  });
  master = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
  for (let i = 1; i < ids.length; i++) master.to(S, { ...KF[ids[i]], duration: Math.max(.001, times[i] - times[i - 1]) }, times[i - 1]);
  master.to({}, { duration: Math.max(.001, max - times[times.length - 1]) }, times[times.length - 1]);
  ScrollTrigger.create({ start: 0, end: max, scrub: REDUCED ? true : 1, animation: master });
}

/* =========================================================
   КАДР
   ========================================================= */
const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; });
const FX = { kick: 0, introY: 4, introR: -3 };
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpV = new THREE.Vector3(), tmpS = new THREE.Vector3(), center = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const t0 = performance.now();
const bigWord = $('#bigWord');
const halfW = () => Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z * camera.aspect;
const isMobile = () => innerWidth < 900;
function lineupSpacing() { const hw = halfW(); return isMobile() ? hw * .64 : Math.min(hw * .46, 2.2); }

function frame() {
  const t = (performance.now() - t0) / 1000, mob = isMobile(), hw = halfW();
  mouse.sx += (mouse.x - mouse.sx) * .06; mouse.sy += (mouse.y - mouse.sy) * .06;
  const float = REDUCED ? 0 : Math.sin(t * .9) * .06;

  // соло-поза активной пачки
  const soloX = mob ? 0 : S.px * hw;
  const soloY = (mob ? .55 + S.py * .45 : S.py) + float + FX.introY + S.hide * 5.5;
  const soloS = S.sc * (mob ? .64 : 1) * Math.min(1, camera.aspect / 1.25 + .3);
  const L = S.lineup, sp = lineupSpacing(), lineS = mob ? .44 : 1;
  center.set(soloX, soloY - FX.introY, 0);

  for (const key of KEYS) {
    const b = bags[key]; if (!b) continue;
    const slot = SLOT[key];
    const w = b.w, wE = w <= 0 ? 0 : w >= 1 ? 1 : 1 - Math.pow(1 - w, 3) * (1 - 2.2 * w * (1 - w));
    const sx = soloX, sy = soloY, ss = soloS * wE;
    const lx = slot * sp, ly = (mob ? .35 : -.02) + Math.sin(t * .9 + slot) * .05, ls = lineS;
    b.root.position.set(lerp(sx, lx, L), lerp(sy, ly, L), lerp(0, -Math.abs(slot) * .3, L));
    const s = lerp(ss, ls, L);
    b.root.scale.setScalar(Math.max(s, .0001));
    b.root.visible = s > .002;
    const ryS = S.ry + FX.introR + mouse.sx * .4 + Math.sin(t * .45) * .07;
    const ryL = -slot * .32 + Math.sin(t * .6 + slot * 2) * .08 + mouse.sx * .25;
    b.root.rotation.set(lerp(S.rx + mouse.sy * .12, .04, L), lerp(ryS, ryL, L), lerp(S.rz, 0, L));
    b.turn.rotation.y = b.spin;
  }

  // фоновое слово
  const wv = S.word;
  bigWord.style.opacity = wv;
  bigWord.style.transform = `translate(-50%,-50%) translate(${mouse.sx * -30}px, ${mouse.sy * -20 + (1 - wv) * -60}px) scale(${1 + (1 - wv) * .15})`;

  // зёрна
  const vis = Math.min(1, Math.max(S.beans, FX.kick) * (1 - S.hide));
  const spreadM = S.spread * (mob ? .62 : 1) * (1 + S.burst * 1.1 + FX.kick * .9);
  const placeAll = (mesh, data, amount) => {
    for (let i = 0; i < data.length; i++) {
      const b = data[i];
      const p = Math.min(1, Math.max(0, (amount - b.delay) / .6)), e = 1 - (1 - p) ** 3;
      const r = b.r * spreadM, ang = t * b.orbit + b.ph;
      tmpV.set(b.dir.x * r, b.dir.y * r * .78, b.dir.z * r).applyAxisAngle(UP, ang * .5);
      tmpV.z += S.burst * b.burstZ * 4.2; // в «взрыве» часть зёрен летит в камеру
      tmpV.add(center); tmpV.y += Math.sin(t * .8 + b.ph) * .08;
      tmpV.z = Math.min(tmpV.z, 6.6);
      tmpV.lerpVectors(center, tmpV, e);
      tmpQ.setFromAxisAngle(b.axis, t * b.spin + b.ph);
      tmpS.setScalar(b.s * Math.min(1, p * 4));
      tmpM.compose(tmpV, tmpQ, tmpS); mesh.setMatrixAt(i, tmpM);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  placeAll(beans, bd, vis); beans.visible = vis > .003;
  const cv = vis * (bags.exotic ? bags.exotic.w : 0) * (1 - L);
  placeAll(cherries, cd, cv); cherries.visible = cv > .003;

  renderer.render(scene, camera);
}

/* =========================================================
   СМЕНА СОРТА
   ========================================================= */
function tweenColor(color, hex, dur) { const c = new THREE.Color(hex); gsap.to(color, { r: c.r, g: c.g, b: c.b, duration: dur, ease: 'power2.inOut' }); }
function apply3D(key, dur) {
  const v = V[key];
  tweenColor(beanMat.color, v.bean, dur); gsap.to(beanMat, { roughness: v.beanRough, duration: dur });
  tweenColor(keyLight.color, v.key, dur); tweenColor(rimLight.color, v.rim, dur); tweenColor(rimLight2.color, v.rim, dur);
  gsap.to(scene, { environmentIntensity: v.env, duration: dur });
}

function movePill() {
  const btn = $(`.switch button[data-v="${current}"]`), pill = $('.switch__pill');
  pill.style.width = btn.offsetWidth + 'px'; pill.style.transform = `translateX(${btn.offsetLeft}px)`;
}

function setVariant(key, opts = {}) {
  if (!V[key]) return;
  const animate = opts.animate !== false;
  if (key === current && animate) return;
  const prev = current; current = key;
  try { localStorage.setItem('buragoz.v', key); } catch (e) { }
  $$('.switch button').forEach(b => b.setAttribute('aria-checked', b.dataset.v === key));
  $$('.pick').forEach(p => p.classList.toggle('on', p.dataset.v === key));
  $('meta[name="theme-color"]').setAttribute('content', V[key].theme);
  movePill();

  if (!animate || REDUCED) {
    document.documentElement.dataset.variant = key;
    for (const k of KEYS) if (bags[k]) bags[k].w = k === key ? 1 : 0;
    apply3D(key, 0); renderContent(key); return;
  }
  // 1) круговая заливка фона из точки клика
  const wipe = $('#wipe'), x = opts.x ?? innerWidth / 2, y = opts.y ?? innerHeight / 2;
  wipe.style.background = V[key].bg;
  gsap.killTweensOf(wipe);
  gsap.fromTo(wipe, { clipPath: `circle(0px at ${x}px ${y}px)` }, {
    clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`, duration: .9, ease: 'power3.inOut',
    onComplete: () => { gsap.set(wipe, { clipPath: 'circle(0px at 50% 50%)' }); },
  });
  setTimeout(() => { document.documentElement.dataset.variant = key; }, 120);
  // 2) текст
  $$('.swap').forEach(el => el.classList.add('out'));
  setTimeout(() => { renderContent(key); $$('.swap').forEach(el => el.classList.remove('out')); }, 380);
  // 3) пачки: старая улетает в вихре, новая влетает
  const a = bags[prev], b = bags[key];
  if (a) { gsap.killTweensOf(a); gsap.to(a, { w: 0, spin: a.spin + Math.PI * 1.5, duration: .6, ease: 'power3.in', onComplete: () => { a.spin = 0; } }); }
  if (b) { gsap.killTweensOf(b); b.spin = -Math.PI * 1.5; gsap.to(b, { w: 1, spin: 0, duration: 1.1, delay: .35, ease: 'expo.out' }); }
  for (const k of KEYS) if (k !== key && k !== prev && bags[k]) { gsap.killTweensOf(bags[k]); bags[k].w = 0; bags[k].spin = 0; }
  // 4) вспышка, свет и зёрна
  apply3D(key, .9);
  gsap.fromTo('#flash', { opacity: .55 }, { opacity: 0, duration: 1.1, ease: 'power2.out', delay: .3 });
  gsap.fromTo(sweep.position, { x: -5 }, { x: 5, duration: 1.2, ease: 'power2.inOut', delay: .2 });
  gsap.fromTo(sweep, { intensity: 0 }, { intensity: 60, duration: .6, yoyo: true, repeat: 1, ease: 'sine.inOut', delay: .2 });
  gsap.killTweensOf(FX, 'kick');
  gsap.timeline().to(FX, { kick: 1, duration: .5, ease: 'power3.out', delay: .25 }).to(FX, { kick: 0, duration: 1.6, ease: 'power2.inOut' });
}

/* =========================================================
   КОНТЕНТ
   ========================================================= */
function splitWords() {
  $$('.split').forEach(el => {
    el.innerHTML = el.innerHTML.split(/(<br>)/).map(part => part === '<br>' ? part :
      part.replace(/(<em>.*?<\/em>|[^\s<]+)/g, w => `<span class="w"><span>${w}</span></span>`)).join('');
  });
}
let barsSeen = false, curveSeen = false;
function renderContent(key) {
  const v = V[key];
  $$('.swap[data-k]').forEach(el => { el.innerHTML = v[el.dataset.k]; });
  $('#notes').innerHTML = v.notes.map(n => `<li>${n}</li>`).join('');
  $('#bars').innerHTML = v.bars.map(([n, val]) => `<div class="bar"><span>${n}</span><div class="bar__t"><i></i></div><b>${val}</b></div>`).join('');
  $('#originImg').src = `img/origin-${key}.webp`; $('#originImg').alt = v.photoAlt; $('#originCap').textContent = v.photoCap;
  $('#originFacts').innerHTML = v.originFacts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  const c = curveData(key);
  $('#roastFacts').innerHTML = [['Время', fmtTime(v.curve.T)], ['Сброс', v.curve.drop + ' °C'], ['Развитие', c.dtr + '%'], ['Agtron', v.agtron]]
    .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  drawCurve(key);
  $$('.price').forEach(p => p.classList.toggle('on', p.dataset.v === key));
  if (NOGL) updateStatic(key);
  requestAnimationFrame(fillBars);
}
function fillBars() { if (!barsSeen) return; $$('#bars .bar__t i').forEach((el, i) => { el.style.width = V[current].bars[i][1] * 10 + '%'; }); }
const fmtTime = m => `${Math.floor(m)}:${String(Math.round((m % 1) * 60)).padStart(2, '0')}`;

function curveData(key) {
  const { T, drop, k } = V[key].curve, TP = 92, tp = 1.05, charge = 200;
  const bt = m => m < tp ? lerp(charge, TP, smooth(0, 1, m / tp) ** .7)
    : TP + (drop - TP) * (1 - Math.exp(-k * (m - tp))) / (1 - Math.exp(-k * (T - tp)));
  const pts = []; for (let m = 0; m <= T + 1e-6; m += .1) pts.push([m, bt(m)]);
  let fc = T; for (const [m, v] of pts) if (m > tp && v >= 196) { fc = m; break; }
  return { pts, fc, fcT: bt(fc), dtr: Math.round((T - fc) / T * 100), bt };
}
const CX = m => 46 + m / 14 * 530, CY = c => 268 - (c - 60) / 180 * 248, RY = r => 268 - r / 30 * 248;
function drawCurve(key) {
  const svg = $('#curveSvg'), { pts, fc, fcT, bt } = curveData(key), { T, drop } = V[key].curve;
  const g = svg.querySelector('.curve__grid');
  if (!g.childElementCount) {
    let h = '';
    for (let c = 60; c <= 240; c += 60) h += `<line x1="46" x2="576" y1="${CY(c)}" y2="${CY(c)}"/><text x="38" y="${CY(c) + 4}" text-anchor="end">${c}°</text>`;
    for (let m = 0; m <= 14; m += 2) h += `<text x="${CX(m)}" y="292" text-anchor="middle">${m} мин</text>`.replace(' мин', m === 14 ? ' мин' : '');
    g.innerHTML = h;
  }
  svg.querySelector('.curve__bt').setAttribute('d', pts.map(([m, c], i) => `${i ? 'L' : 'M'}${CX(m).toFixed(1)},${CY(c).toFixed(1)}`).join(''));
  svg.querySelector('.curve__ror').setAttribute('d', pts.filter(([m]) => m > 1.6).map(([m], i) => `${i ? 'L' : 'M'}${CX(m).toFixed(1)},${RY((bt(m) - bt(m - .5)) * 2).toFixed(1)}`).join(''));
  const set = (sel, o) => { const el = svg.querySelector(sel); for (const k in o) el.setAttribute(k, o[k]); return el; };
  set('.curve__fc', { cx: CX(fc), cy: CY(fcT) });
  set('.curve__fcl', { x: CX(fc) - 12, y: CY(fcT) - 14, 'text-anchor': 'end' });
  set('.curve__drop', { cx: CX(T), cy: CY(drop) });
  set('.curve__dropl', { x: CX(T), y: CY(drop) - 16, 'text-anchor': 'middle' }).textContent = `сброс ${drop}°`;
  const path = svg.querySelector('.curve__bt'), len = path.getTotalLength();
  path.style.strokeDasharray = len; path.style.strokeDashoffset = curveSeen ? 0 : len;
}

/* =========================================================
   КОРЗИНА
   ========================================================= */
let cart = { dark: 0, classic: 0, exotic: 0 };
try { Object.assign(cart, JSON.parse(localStorage.getItem('buragoz.cart') || '{}')); } catch (e) { }
for (const k in cart) if (!V[k] || !(cart[k] >= 0)) delete cart[k];
let checkoutStep = 'list';
const saveCart = () => { try { localStorage.setItem('buragoz.cart', JSON.stringify(cart)); } catch (e) { } };
const cartQty = () => KEYS.reduce((a, k) => a + (cart[k] || 0), 0);
const cartSum = () => KEYS.reduce((a, k) => a + (cart[k] || 0) * V[k].price, 0);
const swatch = k => `<span class="sw sw--${k}"></span>`;

function renderPrices() {
  $('#prices').innerHTML = ['dark', 'classic', 'exotic'].map(k => `
    <article class="price${k === current ? ' on' : ''}" data-v="${k}">
      ${swatch(k)}
      <div><h3>${V[k].name}</h3><p>${V[k].sub}</p></div>
      <b>${fmt(V[k].price)}</b>
      <button class="add" data-add="${k}" aria-label="Добавить ${V[k].name} в корзину">+</button>
    </article>`).join('');
}
function renderCart() {
  const n = cartQty(), cnt = $('#cartCount');
  cnt.textContent = n; cnt.classList.toggle('on', n > 0);
  const body = $('#cartBody'), foot = $('#cartFoot');
  if (checkoutStep === 'done') {
    body.innerHTML = `<div class="done"><b>Заказ принят</b><p>Обжарим в среду и привезём в пятницу. Это демо, поэтому никто ничего не привезёт, но выглядело убедительно.</p></div>`;
    foot.innerHTML = `<button class="btn btn--fill" data-close>Вернуться к кофе</button>`; return;
  }
  if (!n) {
    body.innerHTML = `<div class="cart__empty"><b>Пока пусто</b>Выберите характер и нажмите «+».</div>`;
    foot.innerHTML = `<a class="btn btn--ghost" href="#shop" data-close>К пачкам</a>`; return;
  }
  body.innerHTML = KEYS.filter(k => cart[k]).map(k => `
    <div class="citem">${swatch(k)}
      <div><h4>${V[k].name}</h4><p>${fmt(V[k].price)} × ${cart[k]}</p></div>
      <div class="qty"><button data-dec="${k}" aria-label="Меньше">−</button><span>${cart[k]}</span><button data-inc="${k}" aria-label="Больше">+</button></div>
    </div>`).join('');
  const sum = cartSum(), free = sum >= 3000;
  foot.innerHTML = `
    <div class="cart__sum"><span>Итого${free ? ' · доставка бесплатно' : ' · доставка 150 с'}</span><b>${fmt(sum + (free ? 0 : 150))}</b></div>
    ${checkoutStep === 'form' ? `
    <form class="checkout" id="checkout" novalidate>
      <input name="name" placeholder="Имя" autocomplete="name" required>
      <input name="phone" placeholder="Телефон" type="tel" autocomplete="tel" required>
      <input name="addr" placeholder="Адрес доставки в Бишкеке" autocomplete="street-address" required>
      <button class="btn btn--fill" type="submit">Подтвердить заказ</button>
    </form>` : `<button class="btn btn--fill" data-checkout>Оформить заказ</button>`}
    <small style="color:var(--muted);font-size:12px">Демо-магазин: оплата не списывается.</small>`;
}
function addToCart(k, src) {
  cart[k] = (cart[k] || 0) + 1; saveCart(); checkoutStep = 'list'; renderCart();
  const btn = $('#cartBtn'); btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
  toast(`${V[k].name} в корзине · ${cartQty()} шт.`);
  if (src) flyDot(src);
}
function flyDot(src) { // точка летит из кнопки в корзину
  const a = src.getBoundingClientRect(), b = $('#cartBtn').getBoundingClientRect(), d = document.createElement('i');
  d.style.cssText = `position:fixed;z-index:80;left:${a.left + a.width / 2 - 7}px;top:${a.top + a.height / 2 - 7}px;width:14px;height:14px;border-radius:50%;background:var(--accent);pointer-events:none`;
  document.body.appendChild(d);
  gsap.to(d, { x: b.left - a.left + b.width / 2 - a.width / 2, duration: .7, ease: 'power2.in' });
  gsap.to(d, { y: b.top - a.top + b.height / 2 - a.height / 2, duration: .7, ease: 'back.in(2)', onComplete: () => d.remove() });
}
function openCart(open) {
  const c = $('#cart'); c.classList.toggle('open', open); c.setAttribute('aria-hidden', !open);
  if (open) { renderCart(); lenis && lenis.stop(); setTimeout(() => $('.cart .x').focus(), 50); }
  else { lenis && lenis.start(); if (checkoutStep === 'done') { checkoutStep = 'list'; } }
}

let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400); }

/* =========================================================
   UI-СОБЫТИЯ
   ========================================================= */
function bindUI() {
  document.addEventListener('click', e => {
    const sw = e.target.closest('.switch button, .pick');
    if (sw) { setVariant(sw.dataset.v, { x: e.clientX, y: e.clientY }); return; }
    const add = e.target.closest('[data-add]'); if (add) { addToCart(add.dataset.add, add); return; }
    if (e.target.closest('#cartBtn')) { openCart(true); return; }
    const inc = e.target.closest('[data-inc]'); if (inc) { cart[inc.dataset.inc]++; saveCart(); renderCart(); return; }
    const dec = e.target.closest('[data-dec]'); if (dec) { cart[dec.dataset.dec] = Math.max(0, cart[dec.dataset.dec] - 1); saveCart(); renderCart(); return; }
    if (e.target.closest('[data-checkout]')) { checkoutStep = 'form'; renderCart(); $('#checkout input').focus(); return; }
    const cl = e.target.closest('[data-close]');
    if (cl) { openCart(false); if (cl.getAttribute('href')) { e.preventDefault(); scrollToId(cl.getAttribute('href')); } return; }
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href').length > 1) { e.preventDefault(); scrollToId(a.getAttribute('href')); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') openCart(false); });
  document.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target; let ok = true;
    $$('input,textarea', f).forEach(i => { const bad = !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)); i.classList.toggle('bad', bad); if (bad) ok = false; });
    if (!ok) { toast('Заполните все поля'); return; }
    if (f.id === 'checkout') { cart = { dark: 0, classic: 0, exotic: 0 }; saveCart(); checkoutStep = 'done'; renderCart(); toast('Заказ принят (демо)'); }
    if (f.id === 'cform') { f.querySelector('.cform__ok').hidden = false; f.reset(); toast('Сообщение отправлено (демо)'); }
  });
  // магнитные кнопки
  if (!REDUCED && matchMedia('(pointer:fine)').matches) $$('.magnet').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .3, y: (e.clientY - r.top - r.height / 2) * .4, duration: .4 }); });
    b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' }));
  });
}
function scrollToId(id) { const el = $(id); if (!el) return; lenis ? lenis.scrollTo(el, { duration: 1.6 }) : el.scrollIntoView({ behavior: 'smooth' }); }

function marquee() {
  const words = ['горький шоколад', '<em>Dark</em>', 'жжёная карамель', 'фундук', '<em>Classic</em>', 'красное яблоко', 'жасмин', '<em>Exotic</em>', 'бергамот', 'обжарка по средам'];
  const html = words.map(w => `<span>${w}</span>`).join('');
  const tr = $('#marquee'); tr.innerHTML = html + html;
  let x = 0, vel = 0;
  gsap.ticker.add(() => {
    const target = ScrollTrigger.isScrolling() ? Math.min(6, Math.abs(lenis ? lenis.velocity : 0) * .25) : 0;
    vel += (target - vel) * .1; x -= (REDUCED ? 0 : .6) + vel;
    const w = tr.scrollWidth / 2; if (-x > w) x += w;
    tr.style.transform = `translateX(${x}px) skewX(${-vel * 1.2}deg)`;
  });
}

function sectionAnims() {
  $$('.split').forEach(el => {
    if (el.closest('.hero')) return;
    gsap.from(el.querySelectorAll('.w>span'), { yPercent: 118, rotate: 5, duration: 1.15, ease: 'power4.out', stagger: .05,
      scrollTrigger: { trigger: el, start: 'top 84%', toggleActions: 'play none none reverse' } });
  });
  $$('.collection .eyebrow, .burst .eyebrow, .panel > .eyebrow, .panel > .lead, .notes, .facts, .curve, .prices, .note, .photo, .cinfo, .cform, .map, .contacts .lead, .contacts .eyebrow, .lineup').forEach(el => {
    gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none reverse' } });
  });
  $$('.count').forEach(el => {
    const to = +el.dataset.to, o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => gsap.to(o, { v: to, duration: 1.8, ease: 'power2.out', onUpdate: () => el.textContent = Math.round(o.v) }) });
  });
  ScrollTrigger.create({ trigger: '#bars', start: 'top 88%', once: true, onEnter: () => { barsSeen = true; fillBars(); } });
  const path = $('.curve__bt');
  ScrollTrigger.create({ trigger: '#curveSvg', start: 'top 82%', end: 'bottom 50%', scrub: true,
    onUpdate: s => { path.style.strokeDashoffset = path.getTotalLength() * (1 - s.progress); if (s.progress > .98 && !curveSeen) { curveSeen = true; $('.curve').classList.add('done'); } } });
  gsap.to('.photo img', { scale: 1, ease: 'none', scrollTrigger: { trigger: '.photo', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.foot__big', { yPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}

function setLineupCSS() {
  const px = lineupSpacing() / halfW() * innerWidth / 2;
  $('#lineup').style.setProperty('--sp', px + 'px');
}

/* =========================================================
   СТАРТ
   ========================================================= */
let lenis = null;
async function init() {
  const bar = $('#loaderBar'), pct = $('#loaderPct');
  const prog = { v: 0 };
  const show = v => gsap.to(prog, { v, duration: .4, overwrite: true, onUpdate: () => { bar.style.width = prog.v + '%'; pct.textContent = `Загружаем пачки · ${Math.round(prog.v)}%`; } });

  splitWords();
  const fontsP = Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]);
  if (NOGL) setupStatic();
  else await Promise.race([loadBags(l => show(Math.round((l.classic + l.dark + l.exotic) / 3 * 92))), new Promise(r => setTimeout(r, 30000))]);
  await fontsP;

  let saved = 'dark'; try { saved = localStorage.getItem('buragoz.v') || 'dark'; } catch (e) { }
  renderPrices();
  setVariant(V[saved] ? saved : 'dark', { animate: false });
  renderCart(); bindUI(); marquee();

  if (!REDUCED && window.Lenis) {
    lenis = new window.Lenis({ lerp: .085, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  if (!NOGL) { renderer.compile(scene, camera); gsap.ticker.add(frame); }
  sectionAnims(); setLineupCSS(); if (!NOGL) buildTimeline(); ScrollTrigger.refresh();
  movePill();

  show(100);
  await new Promise(r => setTimeout(r, 450));
  // интро: пачка падает с вращением, зёрна взрываются, заголовок выезжает
  const tl = gsap.timeline();
  tl.to('#loader', { yPercent: -100, duration: 1, ease: 'expo.inOut', onComplete: () => $('#loader').remove() })
    .to(FX, { introY: 0, duration: REDUCED ? .01 : 1.6, ease: 'expo.out' }, .45)
    .to(FX, { introR: 0, duration: REDUCED ? .01 : 2, ease: 'expo.out' }, .45)
    .fromTo(FX, { kick: 0 }, { kick: 1, duration: .5, ease: 'power3.out' }, .75).to(FX, { kick: 0, duration: 1.8, ease: 'power2.inOut' })
    .from('.hero .split .w>span', { yPercent: 118, rotate: 5, duration: 1.2, ease: 'power4.out', stagger: .07 }, .8)
    .from('.hero .eyebrow, .hero__right > *, .top', { y: 24, opacity: 0, duration: 1, ease: 'power3.out', stagger: .06, clearProps: 'opacity,transform' }, 1)
    .from('#bigWord', { letterSpacing: '.4em', duration: 1.8, ease: 'expo.out' }, .6);
}

function setupStatic() {
  document.documentElement.classList.add('nogl');
  $('#hero').insertAdjacentHTML('afterbegin', '<img class="still still--hero" alt="Пачка кофе Buragoz" src="img/studio-dark.webp">');
  $('#lineup').insertAdjacentHTML('beforebegin', '<img class="still still--col" alt="Три пачки Buragoz: Classic, Dark и Exotic" src="img/collection.jpg">');
}
function updateStatic(key) { const im = $('.still--hero'); if (im) im.src = `img/studio-${key}.webp`; }

let rT;
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  if (renderer) renderer.setSize(innerWidth, innerHeight); setLineupCSS(); movePill();
  clearTimeout(rT); rT = setTimeout(() => { if (!NOGL) buildTimeline(); ScrollTrigger.refresh(); }, 250);
});

init().catch(e => { console.error(e); const p = $('#loaderPct'); if (p) p.textContent = 'ERR init: ' + (e && e.message); });
