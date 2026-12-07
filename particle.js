import * as THREE from './vendor/three.module.js';

const stage = document.getElementById('stage');
const soundToggle = document.getElementById('soundToggle');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed = 20261225;
function random() {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
const between = (a, b) => a + random() * (b - a);
const hex = value => [
  ((value >> 16) & 255) / 255,
  ((value >> 8) & 255) / 255,
  (value & 255) / 255
];

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
const renderer = new THREE.WebGLRenderer({
  alpha: true,
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.8));
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.appendChild(renderer.domElement);

const tree = new THREE.Group();
scene.add(tree);

const target = [];
const start = [];
const colors = [];
const sizes = [];
const phases = [];
const delays = [];
const top = 2.43;
const bottom = -2.31;
const height = top - bottom;
const baseRadius = 1.72;

function addParticle(x, y, z, color, size, delay) {
  target.push(x, y, z);
  const angle = between(0, Math.PI * 2);
  const distance = between(0.8, 4.5);
  start.push(
    Math.cos(angle) * distance,
    between(-3.0, 4.1),
    Math.sin(angle) * distance + between(-1.2, 1.2)
  );
  colors.push(...hex(color));
  sizes.push(size);
  phases.push(between(0, Math.PI * 2));
  delays.push(delay);
}

// A luminous cone with depth: each point has a real 3D target position.
const canopyPalette = [0xe0b86e, 0xf0d391, 0xffe9b3, 0xcbd7d3, 0xb88a51];
for (let i = 0; i < 10500; i++) {
  const t = random();
  const radius = baseRadius * Math.pow(1 - t, 0.94);
  const angle = between(0, Math.PI * 2);
  const shell = Math.pow(random(), 0.36);
  const r = radius * (0.18 + 0.82 * shell);
  const contour = 1 + 0.032 * Math.sin(t * Math.PI * 15);
  const x = Math.cos(angle) * r * contour;
  const z = Math.sin(angle) * r * contour;
  const y = bottom + t * height + between(-0.022, 0.022);
  const color = canopyPalette[Math.floor(random() * canopyPalette.length)];
  addParticle(x, y, z, color, between(1.8, 4.6), t * 0.33 + between(0, 0.08));
}

// A bright spiral traces the tree without a solid ribbon or flat triangles.
for (let i = 0; i < 1550; i++) {
  const t = i / 1549;
  const angle = t * Math.PI * 9.3;
  const radius = baseRadius * Math.pow(1 - t, 0.94) * 1.025;
  const x = Math.cos(angle) * radius + between(-0.015, 0.015);
  const z = Math.sin(angle) * radius + between(-0.015, 0.015);
  const y = bottom + t * height + between(-0.013, 0.013);
  const bright = Math.sin(angle) > -0.25;
  addParticle(x, y, z, bright ? 0xffdf91 : 0x9d7942,
    bright ? between(2.0, 4.4) : between(1.1, 2.4),
    t * 0.32 + between(0.015, 0.08));
}

// Larger bulbs make the winding light strand readable on a phone screen.
const garlandPalette = [0xffe7ab, 0x9bd9f0, 0xf08d98, 0xfff4d6];
for (let i = 0; i < 145; i++) {
  const t = (i + 0.5) / 145;
  const angle = t * Math.PI * 9.3;
  const radius = baseRadius * Math.pow(1 - t, 0.94) * 1.07;
  addParticle(Math.cos(angle) * radius, bottom + t * height,
    Math.sin(angle) * radius,
    garlandPalette[i % garlandPalette.length], between(7.0, 10.5),
    t * 0.32 + 0.06);
}

// A few colored ornaments add contrast to the champagne-colored tree.
const ornamentPalette = [0xf8f0d8, 0xe7b965, 0x8bc5df, 0xc85c62];
for (let i = 0; i < 120; i++) {
  const t = between(0.08, 0.92);
  const angle = between(0, Math.PI * 2);
  const radius = baseRadius * Math.pow(1 - t, 0.94) * 1.06;
  addParticle(
    Math.cos(angle) * radius,
    bottom + t * height,
    Math.sin(angle) * radius,
    ornamentPalette[Math.floor(random() * ornamentPalette.length)],
    between(5.5, 9.0),
    t * 0.32 + between(0.01, 0.08)
  );
}

function insidePolygon(x, y, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i], b = polygon[j];
    if ((a[1] > y) !== (b[1] > y) &&
        x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) {
      inside = !inside;
    }
  }
  return inside;
}
const starOutline = [];
for (let i = 0; i < 10; i++) {
  const angle = -Math.PI / 2 + i * Math.PI / 5;
  const radius = i % 2 ? 0.15 : 0.34;
  starOutline.push([Math.cos(angle) * radius, Math.sin(angle) * radius]);
}
for (let i = 0; i < 420; i++) {
  const angle = i / 420 * Math.PI * 2;
  const r = between(1.65, 2.12);
  addParticle(Math.cos(angle) * r, bottom - 0.18 + between(-0.025, 0.025),
    Math.sin(angle) * r, random() < 0.7 ? 0xe3c78c : 0x8cb8b9,
    between(1.0, 2.8), between(0.02, 0.11));
}

// Particle-built presents gather beneath the tree with the rest of the scene.
function addPresent(cx, cy, cz, width, boxHeight, depth, color) {
  for (let i = 0; i < 430; i++) {
    const face = Math.floor(random() * 6);
    const u = between(-0.5, 0.5), v = between(-0.5, 0.5);
    const x = face < 2 ? cx + (face ? 0.5 : -0.5) * width : cx + u * width;
    const y = face >= 2 && face < 4
      ? cy + (face === 2 ? 0.5 : -0.5) * boxHeight
      : cy + v * boxHeight;
    const z = face >= 4 ? cz + (face === 4 ? 0.5 : -0.5) * depth
      : cz + (face < 2 ? u : v) * depth;
    addParticle(x, y, z, random() < 0.17 ? 0xffe1ab : color,
      between(2.8, 5.2), between(0.16, 0.39));
  }
  for (let i = 0; i < 240; i++) {
    const stripe = i % 4;
    let x = cx, y = cy + boxHeight * 0.51, z = cz;
    if (stripe === 0) x += between(-0.5, 0.5) * width;
    if (stripe === 1) z += between(-0.5, 0.5) * depth;
    if (stripe === 2) { y = cy + between(-0.5, 0.5) * boxHeight; z += depth * 0.51; }
    if (stripe === 3) { y = cy + between(-0.5, 0.5) * boxHeight; x += width * 0.51; }
    addParticle(x, y, z, 0xffe6aa, between(3.6, 6.3), between(0.17, 0.4));
  }
  for (let i = 0; i < 100; i++) {
    const angle = i / 100 * Math.PI * 2;
    const side = i % 2 ? 1 : -1;
    addParticle(cx + side * (0.12 + 0.11 * Math.cos(angle)),
      cy + boxHeight * 0.53 + 0.10 * Math.sin(angle),
      cz + 0.06 * Math.sin(angle), 0xffecbd,
      between(3.2, 5.6), between(0.18, 0.42));
  }
}
addPresent(-1.43, -2.75, 1.05, 0.78, 0.62, 0.66, 0xd46d80);
addPresent(1.34, -2.72, 1.02, 0.72, 0.68, 0.65, 0x84b9d5);
addPresent(0.17, -2.94, 1.62, 0.58, 0.42, 0.50, 0xd7b174);

const geometry = new THREE.BufferGeometry();
geometry.setAttribute('position', new THREE.Float32BufferAttribute(target, 3));
geometry.setAttribute('aStart', new THREE.Float32BufferAttribute(start, 3));
geometry.setAttribute('aColor', new THREE.Float32BufferAttribute(colors, 3));
geometry.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
geometry.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1));
geometry.setAttribute('aDelay', new THREE.Float32BufferAttribute(delays, 1));

const uniforms = {
  uTime: { value: 0 },
  uProgress: { value: 0 },
  uPixelRatio: { value: Math.min(devicePixelRatio || 1, 1.8) }
};
const material = new THREE.ShaderMaterial({
  uniforms,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexShader: `
    attribute vec3 aStart;
    attribute vec3 aColor;
    attribute float aSize;
    attribute float aPhase;
    attribute float aDelay;
    uniform float uTime;
    uniform float uProgress;
    uniform float uPixelRatio;
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      float k = clamp((uProgress - aDelay) / 0.55, 0.0, 1.0);
      k = k * k * (3.0 - 2.0 * k);
      vec3 p = mix(aStart, position, k);
      p.x += sin(uTime * 0.65 + aPhase) * 0.012 * k;
      p.z += cos(uTime * 0.52 + aPhase) * 0.012 * k;
      vec4 view = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * view;
      gl_PointSize = min(22.0, aSize * uPixelRatio * 13.0 / max(1.0, -view.z));
      float pulse = 0.64 + 0.36 * sin(uTime * (1.2 + aSize * 0.13) + aPhase);
      vAlpha = 0.43 * (1.0 - k) + k * pulse;
      vColor = mix(vec3(0.96, 0.78, 0.48), aColor, k);
    }
  `,
  fragmentShader: `
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      float d = length(gl_PointCoord - vec2(0.5));
      float core = 1.0 - smoothstep(0.02, 0.16, d);
      float halo = 1.0 - smoothstep(0.08, 0.50, d);
      float alpha = min(1.0, core * 0.85 + halo * 0.48) * vAlpha;
      if (alpha < 0.01) discard;
      gl_FragColor = vec4(vColor, alpha);
    }
  `
});
const points = new THREE.Points(geometry, material);
points.frustumCulled = false;
tree.add(points);

// A glitter-textured star remains face-on as the three-dimensional cloud turns.
const starCanvas = document.createElement('canvas');
starCanvas.width = starCanvas.height = 160;
const g = starCanvas.getContext('2d');
const aura = g.createRadialGradient(80, 80, 2, 80, 80, 79);
aura.addColorStop(0, 'rgba(255,243,187,.62)');
aura.addColorStop(.28, 'rgba(250,198,100,.22)');
aura.addColorStop(1, 'rgba(250,198,100,0)');
g.fillStyle = aura;
g.fillRect(0, 0, 160, 160);
g.save();
g.translate(80, 80);
g.scale(155, 155);
g.beginPath();
for (let i = 0; i < starOutline.length; i++) {
  const [x, y] = starOutline[i];
  i ? g.lineTo(x, y) : g.moveTo(x, y);
}
g.closePath();
g.fillStyle = 'rgba(255,213,125,.54)';
g.fill();
g.clip();
for (let i = 0; i < 1200; i++) {
  const x = between(-.34, .34), y = between(-.34, .34);
  if (!insidePolygon(x, y, starOutline)) continue;
  g.fillStyle = random() < .5 ? 'rgba(255,250,225,.92)' : 'rgba(255,211,122,.82)';
  const r = between(.002, .012);
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}
g.restore();
const starTexture = new THREE.CanvasTexture(starCanvas);
starTexture.colorSpace = THREE.SRGBColorSpace;
const starSprite = new THREE.Sprite(new THREE.SpriteMaterial({
  map: starTexture, transparent: true, opacity: 0,
  depthWrite: false, blending: THREE.AdditiveBlending
}));
starSprite.position.set(0, top + 0.30, 0);
starSprite.scale.set(.92, .92, 1);
tree.add(starSprite);

function baubleTexture(color) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext('2d');
  const glow = ctx.createRadialGradient(48, 48, 2, 48, 48, 46);
  glow.addColorStop(0, '#fff9e7');
  glow.addColorStop(0.16, color);
  glow.addColorStop(0.29, color);
  glow.addColorStop(0.38, 'rgba(255,255,255,.23)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 96, 96);
  ctx.fillStyle = 'rgba(255,255,255,.78)';
  ctx.beginPath();
  ctx.arc(42, 39, 3.5, 0, Math.PI * 2);
  ctx.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
const baubleMaterials = ['#f2a4aa', '#9bd8ec', '#f9db8d', '#efe9ff'].map(color =>
  new THREE.SpriteMaterial({ map: baubleTexture(color), transparent: true,
    opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
);
const baubles = [];
for (let i = 0; i < 72; i++) {
  const t = 0.10 + 0.79 * (i + 0.5) / 72;
  const angle = i * 2.39996 + between(-0.35, 0.35);
  const radius = baseRadius * Math.pow(1 - t, 0.94) * 1.12;
  const sprite = new THREE.Sprite(baubleMaterials[i % baubleMaterials.length]);
  sprite.position.set(Math.cos(angle) * radius, bottom + t * height,
    Math.sin(angle) * radius);
  const size = between(0.18, 0.28);
  sprite.scale.set(size, size, 1);
  sprite.userData.size = size;
  sprite.userData.phase = between(0, Math.PI * 2);
  tree.add(sprite);
  baubles.push(sprite);
}

// Sparse falling particles behind the main tree give the scene spatial depth.
const snowCount = 420;
const snowData = new Float32Array(snowCount * 3);
const speeds = new Float32Array(snowCount);
for (let i = 0; i < snowCount; i++) {
  snowData[i * 3] = between(-7, 7);
  snowData[i * 3 + 1] = between(-4.5, 5);
  snowData[i * 3 + 2] = between(-6, -1);
  speeds[i] = between(0.10, 0.34);
}
const snowGeometry = new THREE.BufferGeometry();
snowGeometry.setAttribute('position', new THREE.BufferAttribute(snowData, 3));
scene.add(new THREE.Points(
  snowGeometry,
  new THREE.PointsMaterial({
    color: 0xe2eee8, size: 0.032, transparent: true,
    opacity: 0.68, depthWrite: false, sizeAttenuation: true
  })
));

let dragging = false;
let startX = 0;
let lastX = 0;
let replayAt = performance.now();

// A small, self-contained bell arrangement tries to start on page load. Most
// mobile browsers require a touch before an AudioContext can make sound.
const melody = [
  [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2],
  [76, 1], [79, 1], [72, 1], [74, 1], [76, 4],
  [77, 1], [77, 1], [77, 1], [77, 1], [77, 1], [76, 1],
  [76, 1], [76, 1], [76, 1], [74, 1], [74, 1],
  [76, 1], [74, 2], [79, 2], [0, 2]
];
let audioContext;
let masterGain;
let audioTimer;
let nextNoteTime = 0;
let noteIndex = 0;
let soundOn = false;

function playBell(midi, at, length) {
  const frequency = 440 * 2 ** ((midi - 69) / 12);
  for (const [multiple, volume] of [[1, 0.18], [2.01, 0.045]]) {
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency * multiple, at);
    envelope.gain.setValueAtTime(0.0001, at);
    envelope.gain.exponentialRampToValueAtTime(volume, at + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + length);
    oscillator.connect(envelope).connect(masterGain);
    oscillator.start(at);
    oscillator.stop(at + length + 0.02);
  }
}

function scheduleMelody() {
  while (nextNoteTime < audioContext.currentTime + 0.4) {
    const [midi, beats] = melody[noteIndex];
    if (midi) playBell(midi, nextNoteTime, Math.min(beats * 0.38, 1.2));
    nextNoteTime += beats * 0.42;
    noteIndex = (noteIndex + 1) % melody.length;
  }
}

async function enableSound(autoplay = false) {
  if (soundOn) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) throw new Error('Web Audio unavailable');
    if (!audioContext) {
      audioContext = new AudioContextClass();
      masterGain = audioContext.createGain();
      masterGain.gain.value = 0.22;
      masterGain.connect(audioContext.destination);
    }
    const resume = audioContext.resume();
    if (autoplay) {
      await Promise.race([resume, new Promise(resolve => setTimeout(resolve, 700))]);
    } else {
      await resume;
    }
    if (soundOn) return;
    if (audioContext.state !== 'running') {
      soundToggle.textContent = '♪ 轻触开启音乐';
      return;
    }
    nextNoteTime = audioContext.currentTime + 0.05;
    noteIndex = 0;
    soundOn = true;
    scheduleMelody();
    audioTimer = setInterval(scheduleMelody, 150);
    soundToggle.textContent = '♪ 关闭音乐';
    soundToggle.setAttribute('aria-label', '关闭音乐');
    soundToggle.setAttribute('aria-pressed', 'true');
  } catch {
    soundToggle.textContent = '♪ 轻触开启音乐';
  }
}

function disableSound() {
  soundOn = false;
  clearInterval(audioTimer);
  audioContext?.suspend();
  soundToggle.textContent = '♪ 开启音乐';
  soundToggle.setAttribute('aria-label', '开启音乐');
  soundToggle.setAttribute('aria-pressed', 'false');
}

soundToggle.setAttribute('aria-pressed', 'false');
soundToggle.addEventListener('click', () => soundOn ? disableSound() : enableSound());
document.querySelector('main').addEventListener('pointerdown', event => {
  if (!soundOn && event.target !== soundToggle) enableSound();
});
stage.addEventListener('pointerdown', event => {
  dragging = true;
  startX = lastX = event.clientX;
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointermove', event => {
  if (!dragging) return;
  tree.rotation.y += (event.clientX - lastX) * 0.009;
  lastX = event.clientX;
});
stage.addEventListener('pointerup', event => {
  if (Math.abs(event.clientX - startX) < 8) replayAt = performance.now();
  dragging = false;
});
stage.addEventListener('pointercancel', () => { dragging = false; });

function resize() {
  const width = Math.max(1, stage.clientWidth);
  const height = Math.max(1, stage.clientHeight);
  camera.aspect = width / height;
  const mobile = matchMedia('(max-width: 600px)').matches;
  const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const widthFit = 2.55 / (tanHalfFov * camera.aspect);
  const distance = mobile ? Math.max(12.5, widthFit) : 16.5;
  const centerY = mobile ? -0.3 : 0.78;
  camera.position.set(0, centerY, distance);
  camera.lookAt(0, centerY, 0);
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}
addEventListener('resize', resize, { passive: true });
resize();

const clock = new THREE.Clock();
let elapsed = 0;
function animate() {
  const delta = Math.min(clock.getDelta(), 0.05);
  elapsed += delta;
  if (!dragging && !reducedMotion) tree.rotation.y += delta * 0.22;
  uniforms.uTime.value = elapsed;
  uniforms.uProgress.value = reducedMotion ? 1 : Math.min(1, (performance.now() - replayAt) / 3600);
  starSprite.material.opacity = Math.max(0, (uniforms.uProgress.value - .55) / .45)
    * (.78 + .18 * Math.sin(elapsed * 2.1));
  const baubleFade = Math.max(0, (uniforms.uProgress.value - .58) / .42);
  for (let i = 0; i < baubleMaterials.length; i++) {
    baubleMaterials[i].opacity = baubleFade * (.76 + .10 * Math.sin(elapsed * 1.8 + i));
  }
  for (const bauble of baubles) {
    const size = bauble.userData.size * (1 + .12 * Math.sin(elapsed * 2.3 + bauble.userData.phase));
    bauble.scale.set(size, size, 1);
  }
  for (let i = 0; i < snowCount; i++) {
    snowData[i * 3 + 1] -= delta * speeds[i];
    if (snowData[i * 3 + 1] < -4.5) snowData[i * 3 + 1] = 5.0;
  }
  snowGeometry.attributes.position.needsUpdate = true;
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);
enableSound(true);
