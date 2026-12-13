// EVENT HORIZON // GARGANTUA — Three.js + UnrealBloomPass + Relativistic Lensing + Tidal Disruption Sandbox
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { PALETTES, BLACK_HOLE_VS, BLACK_HOLE_FS, PARTICLES_VS, PARTICLES_FS, JET_VS, JET_FS } from './shaders.js';
import { CosmicAudio } from './audio.js';

const container = document.getElementById('stage');
const audio = new CosmicAudio();

// === 1. RENDERER & HDR ACES FILMIC PIPELINE (GPU-friendly low-power) ===
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'low-power' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0.0, 4.9, 21.8);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.enablePan = false;
controls.minDistance = 5.4;
controls.maxDistance = 32.0;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.28;

// Pause auto-rotate slightly when user actively grabs
renderer.domElement.addEventListener('pointerdown', () => {
  controls.autoRotate = false;
  document.getElementById('hint-pill')?.classList.add('faded');
});

// === 2. POST-PROCESSING (EffectComposer + UnrealBloomPass + OutputPass) ===
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.38, // crisp IMAX bloom — leaves event horizon shadow pitch #000000!
  0.42, // tight creamy radius
  0.88  // only true HDR highlights bloom
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// === 3. SMOOTH MORPHING COSMIC COLOR PALETTE ===
let targetPaletteIdx = 0;
const curHot = new THREE.Vector3(...PALETTES[0].hot);
const curMid = new THREE.Vector3(...PALETTES[0].mid);
const curCool = new THREE.Vector3(...PALETTES[0].cool);
const curNebA = new THREE.Vector3(...PALETTES[0].nebulaA);
const curNebB = new THREE.Vector3(...PALETTES[0].nebulaB);
const curJet = new THREE.Vector3(...PALETTES[0].jet);

// === 4. RAYMARCHED RELATIVISTIC BLACK HOLE FULLSCREEN QUAD ===
const bhUniforms = {
  uCamPos: { value: new THREE.Vector3() },
  uCamRight: { value: new THREE.Vector3(1, 0, 0) },
  uCamUp: { value: new THREE.Vector3(0, 1, 0) },
  uCamFwd: { value: new THREE.Vector3(0, 0, -1) },
  uTanHalfFov: { value: Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) },
  uAspect: { value: window.innerWidth / window.innerHeight },
  uTime: { value: 0 },
  uSpin: { value: 1.0 },
  uHotCol: { value: curHot },
  uMidCol: { value: curMid },
  uCoolCol: { value: curCool },
  uNebulaA: { value: curNebA },
  uNebulaB: { value: curNebB }
};

const bhQuad = new THREE.Mesh(
  new THREE.PlaneGeometry(2, 2),
  new THREE.ShaderMaterial({
    vertexShader: BLACK_HOLE_VS,
    fragmentShader: BLACK_HOLE_FS,
    uniforms: bhUniforms,
    depthTest: false,
    depthWrite: false
  })
);
bhQuad.frustumCulled = false;
bhQuad.renderOrder = -20;
scene.add(bhQuad);

// Invisible Event Horizon Depth Occluder so orbiting 3D stars & particles cleanly vanish behind the Black Hole!
const occluder = new THREE.Mesh(
  new THREE.SphereGeometry(3.4, 48, 48),
  new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true })
);
occluder.renderOrder = -10;
scene.add(occluder);

// === 5. 9,500 DELICATE GPU KEPLERIAN ACCRETION & COSMIC DUST PARTICLES ===
const PARTICLE_COUNT = 9500;
const pGeo = new THREE.BufferGeometry();
const pPos = new Float32Array(PARTICLE_COUNT * 3);
const pRad = new Float32Array(PARTICLE_COUNT);
const pAng = new Float32Array(PARTICLE_COUNT);
const pSpd = new Float32Array(PARTICLE_COUNT);
const pHei = new Float32Array(PARTICLE_COUNT);
const pSiz = new Float32Array(PARTICLE_COUNT);
const pMix = new Float32Array(PARTICLE_COUNT);

for (let i = 0; i < PARTICLE_COUNT; i++) {
  const isCorona = i > PARTICLE_COUNT * 0.85;
  const r = isCorona
    ? 8.0 + Math.pow(Math.random(), 1.3) * 15.0
    : 6.2 + Math.pow(Math.random(), 1.45) * 9.5;
  const ang = Math.random() * Math.PI * 2;
  const h = isCorona
    ? (Math.random() - 0.5) * 10.5
    : (Math.random() - 0.5) * (0.14 + Math.pow((r - 6.0) / 10.0, 1.5) * 0.95);

  pPos[i * 3] = Math.cos(ang) * r;
  pPos[i * 3 + 1] = h;
  pPos[i * 3 + 2] = Math.sin(ang) * r;

  pRad[i] = r;
  pAng[i] = ang;
  pSpd[i] = (isCorona ? 0.25 : 1.05) / Math.pow(r * 0.35, 0.72);
  pHei[i] = h;
  pSiz[i] = isCorona ? (0.4 + Math.random() * 0.9) : (0.5 + Math.random() * 1.25);
  pMix[i] = Math.random();
}

pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute('aRadius', new THREE.BufferAttribute(pRad, 1));
pGeo.setAttribute('aAngle', new THREE.BufferAttribute(pAng, 1));
pGeo.setAttribute('aSpeed', new THREE.BufferAttribute(pSpd, 1));
pGeo.setAttribute('aHeight', new THREE.BufferAttribute(pHei, 1));
pGeo.setAttribute('aSize', new THREE.BufferAttribute(pSiz, 1));
pGeo.setAttribute('aMix', new THREE.BufferAttribute(pMix, 1));

const particleUniforms = {
  uTime: { value: 0 },
  uSpin: { value: 1.0 },
  uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1) },
  uHotCol: { value: curHot },
  uMidCol: { value: curMid },
  uCoolCol: { value: curCool }
};

const particleSystem = new THREE.Points(
  pGeo,
  new THREE.ShaderMaterial({
    vertexShader: PARTICLES_VS,
    fragmentShader: PARTICLES_FS,
    uniforms: particleUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  })
);
particleSystem.frustumCulled = false;
scene.add(particleSystem);

// === 6. TWIN RELATIVISTIC POLAR QUASAR JETS ===
let jetsEnabled = false;
let jetIntensity = 0.0;
const jetUniforms = {
  uTime: { value: 0 },
  uIntensity: { value: 0 },
  uJetCol: { value: curJet },
  uHotCol: { value: curHot }
};
const jetMat = new THREE.ShaderMaterial({
  vertexShader: JET_VS,
  fragmentShader: JET_FS,
  uniforms: jetUniforms,
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending
});

const jetGeoTop = new THREE.CylinderGeometry(2.15, 0.22, 22, 36, 1, true);
jetGeoTop.translate(0, 12.7, 0);
const jetTop = new THREE.Mesh(jetGeoTop, jetMat);
scene.add(jetTop);

const jetGeoBot = new THREE.CylinderGeometry(0.22, 2.15, 22, 36, 1, true);
jetGeoBot.translate(0, -12.7, 0);
const jetBot = new THREE.Mesh(jetGeoBot, jetMat);
scene.add(jetBot);

// === 7. INTERACTIVE N-BODY ORBITING STARS & ROCHE-LIMIT TIDAL SHATTER ENGINE ===
const GM = 110.0;
const ROCHE_LIMIT = 3.25;
const TRAIL_LEN = 80;
const orbitingStars = [];
let shatteredCount = 0;

// Dynamic tidal debris pool (up to 1600 glowing spaghettified sparks!)
const MAX_DEBRIS = 1600;
const debPos = new Float32Array(MAX_DEBRIS * 3);
const debCol = new Float32Array(MAX_DEBRIS * 3);
const debVel = new Float32Array(MAX_DEBRIS * 3);
const debLife = new Float32Array(MAX_DEBRIS);
let debCursor = 0;

// Generate silky circular radial glow sprite texture so tidal sparks are glowing orbs, NEVER squares!
function makeSoftCircleTex() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0.0, 'rgba(255,255,255,1)');
  g.addColorStop(0.28, 'rgba(255,255,255,0.85)');
  g.addColorStop(0.65, 'rgba(255,255,255,0.22)');
  g.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

const debGeo = new THREE.BufferGeometry();
debGeo.setAttribute('position', new THREE.BufferAttribute(debPos, 3));
debGeo.setAttribute('color', new THREE.BufferAttribute(debCol, 3));
const debMat = new THREE.PointsMaterial({
  size: 0.42,
  map: makeSoftCircleTex(),
  alphaTest: 0.01,
  vertexColors: true,
  transparent: true,
  opacity: 0.95,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});
const debrisPoints = new THREE.Points(debGeo, debMat);
debrisPoints.frustumCulled = false;
scene.add(debrisPoints);

const shockRings = [];
const starGeo = new THREE.SphereGeometry(0.28, 20, 20);

function spawnStar(customPos = null, customVel = null) {
  if (orbitingStars.length >= 14) {
    const oldest = orbitingStars.shift();
    scene.remove(oldest.mesh);
    scene.remove(oldest.trail);
    oldest.trail.geometry.dispose();
  }

  const pal = PALETTES[targetPaletteIdx];
  const huePick = Math.random();
  const baseCol = huePick < 0.35
    ? new THREE.Color(...pal.hot).multiplyScalar(1.35)
    : huePick < 0.70
      ? new THREE.Color(0.45, 0.88, 1.0).multiplyScalar(1.35)
      : new THREE.Color(...pal.mid).multiplyScalar(1.4);

  const rStart = 9.5 + Math.random() * 5.0;
  const theta = Math.random() * Math.PI * 2;
  const pos = customPos ? customPos.clone() : new THREE.Vector3(
    Math.cos(theta) * rStart,
    (Math.random() - 0.5) * 4.4,
    Math.sin(theta) * rStart
  );

  // Circular orbital speed = sqrt(GM / r); perturb slightly for gorgeous elliptical plunge / slingshot!
  const vCirc = Math.sqrt(GM / pos.length());
  const tangent = new THREE.Vector3(-pos.z, 0, pos.x).normalize();
  const factor = 0.58 + Math.random() * 0.44; // Some orbit gracefully, some plunge into the Roche Limit!
  const vel = customVel ? customVel.clone() : tangent.multiplyScalar(vCirc * factor)
    .add(new THREE.Vector3(0, (Math.random() - 0.5) * 1.8, 0));

  const mesh = new THREE.Mesh(starGeo, new THREE.MeshBasicMaterial({ color: baseCol }));
  const scale = 0.72 + Math.random() * 0.65;
  mesh.scale.setScalar(scale);
  mesh.position.copy(pos);
  scene.add(mesh);

  // Glowing tapered orbital ribbon trail!
  const tPos = new Float32Array(TRAIL_LEN * 3);
  const tCol = new Float32Array(TRAIL_LEN * 3);
  for (let i = 0; i < TRAIL_LEN; i++) {
    tPos[i * 3] = pos.x; tPos[i * 3 + 1] = pos.y; tPos[i * 3 + 2] = pos.z;
    const fade = Math.pow(1 - i / TRAIL_LEN, 1.8);
    tCol[i * 3] = baseCol.r * fade * 0.75;
    tCol[i * 3 + 1] = baseCol.g * fade * 0.75;
    tCol[i * 3 + 2] = baseCol.b * fade * 0.75;
  }
  const tGeo = new THREE.BufferGeometry();
  tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
  tGeo.setAttribute('color', new THREE.BufferAttribute(tCol, 3));
  const trail = new THREE.Line(
    tGeo,
    new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  trail.frustumCulled = false;
  scene.add(trail);

  orbitingStars.push({ mesh, trail, tPos, pos, vel, color: baseCol, age: 0 });
  audio.playLaunch();
  updateTelemetry();
}

function shatterStar(star) {
  shatteredCount++;
  audio.playTidalShatter();

  // Emit 220 luminous tidal debris particles stretched along orbital velocity!
  const baseV = star.vel;
  for (let i = 0; i < 220; i++) {
    const idx = debCursor;
    debCursor = (debCursor + 1) % MAX_DEBRIS;
    const spread = 0.65;
    debPos[idx * 3]     = star.pos.x + (Math.random() - 0.5) * spread;
    debPos[idx * 3 + 1] = star.pos.y + (Math.random() - 0.5) * spread;
    debPos[idx * 3 + 2] = star.pos.z + (Math.random() - 0.5) * spread;

    const vMult = 0.65 + Math.random() * 0.75;
    debVel[idx * 3]     = baseV.x * vMult + (Math.random() - 0.5) * 3.8;
    debVel[idx * 3 + 1] = baseV.y * vMult + (Math.random() - 0.5) * 3.4;
    debVel[idx * 3 + 2] = baseV.z * vMult + (Math.random() - 0.5) * 3.8;

    debCol[idx * 3]     = Math.min(2.0, star.color.r * (0.8 + Math.random() * 0.5));
    debCol[idx * 3 + 1] = Math.min(2.0, star.color.g * (0.8 + Math.random() * 0.5));
    debCol[idx * 3 + 2] = Math.min(2.0, star.color.b * (0.8 + Math.random() * 0.5));
    debLife[idx] = 2.6 + Math.random() * 2.2;
  }

  // Luminous shockwave ring at tidal rupture point
  const rMesh = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.36, 36),
    new THREE.MeshBasicMaterial({ color: star.color, transparent: true, opacity: 0.95, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  rMesh.position.copy(star.pos);
  rMesh.lookAt(camera.position);
  scene.add(rMesh);
  shockRings.push({ mesh: rMesh, life: 0.75, maxLife: 0.75 });

  scene.remove(star.mesh);
  scene.remove(star.trail);
  star.trail.geometry.dispose();
  updateTelemetry();
}

function updateGravitySim(dt) {
  // Update orbiting stars (2 substeps for razor-accurate Keplerian curves)
  const sub = 2;
  const h = dt / sub;
  for (let i = orbitingStars.length - 1; i >= 0; i--) {
    const s = orbitingStars[i];
    s.age += dt;
    let destroyed = false;

    for (let k = 0; k < sub; k++) {
      const rSq = s.pos.lengthSq();
      const r = Math.sqrt(rSq);
      if (r < ROCHE_LIMIT) {
        shatterStar(s);
        orbitingStars.splice(i, 1);
        destroyed = true;
        break;
      }
      if (r > 48) {
        scene.remove(s.mesh);
        scene.remove(s.trail);
        s.trail.geometry.dispose();
        orbitingStars.splice(i, 1);
        destroyed = true;
        updateTelemetry();
        break;
      }
      // Gravitational pull + slight relativistic orbital decay
      const acc = -GM / (rSq * r);
      s.vel.x += s.pos.x * acc * h;
      s.vel.y += s.pos.y * acc * h;
      s.vel.z += s.pos.z * acc * h;
      s.vel.multiplyScalar(1 - 0.015 * h);
      s.pos.addScaledVector(s.vel, h);
    }

    if (destroyed) continue;
    s.mesh.position.copy(s.pos);

    // Shift trail history
    const tp = s.tPos;
    for (let j = TRAIL_LEN - 1; j > 0; j--) {
      tp[j * 3]     = tp[(j - 1) * 3];
      tp[j * 3 + 1] = tp[(j - 1) * 3 + 1];
      tp[j * 3 + 2] = tp[(j - 1) * 3 + 2];
    }
    tp[0] = s.pos.x; tp[1] = s.pos.y; tp[2] = s.pos.z;
    s.trail.geometry.attributes.position.needsUpdate = true;
  }

  // Update spaghettified tidal debris swirling into Event Horizon!
  let anyDebris = false;
  for (let i = 0; i < MAX_DEBRIS; i++) {
    if (debLife[i] <= 0) continue;
    anyDebris = true;
    debLife[i] -= dt;
    const x = debPos[i * 3], y = debPos[i * 3 + 1], z = debPos[i * 3 + 2];
    const rSq = x * x + y * y + z * z;
    const r = Math.sqrt(rSq) || 0.1;

    if (r < 1.98 || debLife[i] <= 0) {
      debLife[i] = 0;
      debPos[i * 3] = 9999; debPos[i * 3 + 1] = 9999; debPos[i * 3 + 2] = 9999;
      continue;
    }

    const acc = -(GM * 1.15) / (rSq * r);
    // Slight frame-dragging swirl pulling debris into equatorial accretion disk!
    debVel[i * 3]     += (x * acc - z * 0.45 / r) * dt;
    debVel[i * 3 + 1] += (y * acc - y * 0.85) * dt;
    debVel[i * 3 + 2] += (z * acc + x * 0.45 / r) * dt;
    debVel[i * 3]     *= (1 - 0.12 * dt);
    debVel[i * 3 + 2] *= (1 - 0.12 * dt);

    debPos[i * 3]     += debVel[i * 3] * dt;
    debPos[i * 3 + 1] += debVel[i * 3 + 1] * dt;
    debPos[i * 3 + 2] += debVel[i * 3 + 2] * dt;
  }
  if (anyDebris) {
    debGeo.attributes.position.needsUpdate = true;
    debGeo.attributes.color.needsUpdate = true;
  }

  // Update shockwave rings
  for (let i = shockRings.length - 1; i >= 0; i--) {
    const sr = shockRings[i];
    sr.life -= dt;
    if (sr.life <= 0) {
      scene.remove(sr.mesh);
      sr.mesh.geometry.dispose();
      sr.mesh.material.dispose();
      shockRings.splice(i, 1);
    } else {
      const f = 1 - sr.life / sr.maxLife;
      sr.mesh.scale.setScalar(1 + f * 9.5);
      sr.mesh.material.opacity = (1 - f) * 0.9;
      sr.mesh.lookAt(camera.position);
    }
  }
}

// === 8. UI CONTROLS & TELEMETRY ===
let timeScale = 1.0;
const $ = (id) => document.getElementById(id);

function updateTelemetry() {
  $('tel-orbit').textContent = String(orbitingStars.length);
  $('tel-torn').textContent = String(shatteredCount);
}

function setPalette(idx) {
  targetPaletteIdx = idx;
  document.querySelectorAll('.pal-btn').forEach(b =>
    b.classList.toggle('active', Number(b.dataset.pal) === idx)
  );
  $('brand-sub').textContent = `${PALETTES[idx].name} // RELATIVISTIC SIMULATION`;
  document.documentElement.style.setProperty('--accent', PALETTES[idx].accentHex);
}

document.querySelectorAll('.pal-btn').forEach(b => {
  b.addEventListener('click', () => setPalette(Number(b.dataset.pal)));
});

$('btn-launch').addEventListener('click', () => spawnStar());
$('btn-shower').addEventListener('click', () => {
  for (let i = 0; i < 5; i++) setTimeout(() => spawnStar(), i * 110);
});
$('btn-jets').addEventListener('click', () => {
  jetsEnabled = !jetsEnabled;
  $('btn-jets').classList.toggle('active', jetsEnabled);
});
$('btn-audio').addEventListener('click', () => {
  const on = audio.toggle();
  $('btn-audio').textContent = on ? 'SFX: ON [M]' : 'SFX: OFF [M]';
  $('btn-audio').classList.toggle('active', on);
});
$('btn-hide').addEventListener('click', () => {
  document.body.classList.toggle('zen-mode');
});
$('slider-time').addEventListener('input', (ev) => {
  timeScale = Number(ev.target.value);
  $('time-val').textContent = `${timeScale.toFixed(1)}x`;
});

window.addEventListener('keydown', (ev) => {
  if (ev.code === 'Space') { ev.preventDefault(); spawnStar(); }
  else if (ev.code === 'KeyJ') { jetsEnabled = !jetsEnabled; $('btn-jets').classList.toggle('active', jetsEnabled); }
  else if (ev.code === 'KeyH') { document.body.classList.toggle('zen-mode'); }
  else if (ev.code === 'KeyM') {
    const on = audio.toggle();
    $('btn-audio').textContent = on ? 'SFX: ON [M]' : 'SFX: OFF [M]';
    $('btn-audio').classList.toggle('active', on);
  } else if (ev.code === 'Digit1') setPalette(0);
  else if (ev.code === 'Digit2') setPalette(1);
  else if (ev.code === 'Digit3') setPalette(2);
  else if (ev.code === 'Digit4') setPalette(3);
});

window.addEventListener('resize', () => {
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
  bloomPass.setSize(w, h);
  bhUniforms.uAspect.value = w / h;
  particleUniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 1);
});

// Launch 2 graceful initial companion stars after brief beat so the cosmos feels alive!
setTimeout(() => spawnStar(new THREE.Vector3(10.8, 1.4, 2.2), new THREE.Vector3(-0.6, -0.35, 3.15)), 500);
setTimeout(() => spawnStar(new THREE.Vector3(-9.2, -1.6, -5.5), new THREE.Vector3(1.5, 0.45, -2.55)), 1200);

// === 9. 60 FPS ANIMATION LOOP ===
const camRight = new THREE.Vector3();
const camUp = new THREE.Vector3();
const camFwd = new THREE.Vector3();
const tHot = new THREE.Vector3();
const tMid = new THREE.Vector3();
const tCool = new THREE.Vector3();
const tNebA = new THREE.Vector3();
const tNebB = new THREE.Vector3();
const tJet = new THREE.Vector3();

const FRAME_INTERVAL_MS = 1000 / 30;
let simTime = 0;
let last = performance.now();
let lastRender = 0;

function animate(now) {
  requestAnimationFrame(animate);
  if (document.hidden) {
    last = now;
    return;
  }
  if (now - lastRender < FRAME_INTERVAL_MS) return;
  lastRender = now;

  const rawDt = Math.min((now - last) / 1000, 0.05);
  last = now;
  const dt = rawDt * timeScale;
  simTime += dt;

  controls.update();

  // Extract camera orthonormal basis directly from Three.js camera matrixWorld
  camera.updateMatrixWorld();
  camera.matrixWorld.extractBasis(camRight, camUp, camFwd);
  camFwd.negate(); // Camera looks down -Z in local space!

  bhUniforms.uCamPos.value.copy(camera.position);
  bhUniforms.uCamRight.value.copy(camRight);
  bhUniforms.uCamUp.value.copy(camUp);
  bhUniforms.uCamFwd.value.copy(camFwd);
  bhUniforms.uTime.value = simTime;
  particleUniforms.uTime.value = simTime;
  jetUniforms.uTime.value = simTime;

  // Smooth palette interpolation
  const pDef = PALETTES[targetPaletteIdx];
  const lerpK = Math.min(1, rawDt * 3.8);
  curHot.lerp(tHot.set(...pDef.hot), lerpK);
  curMid.lerp(tMid.set(...pDef.mid), lerpK);
  curCool.lerp(tCool.set(...pDef.cool), lerpK);
  curNebA.lerp(tNebA.set(...pDef.nebulaA), lerpK);
  curNebB.lerp(tNebB.set(...pDef.nebulaB), lerpK);
  curJet.lerp(tJet.set(...pDef.jet), lerpK);

  // Smooth polar jet ramp
  jetIntensity += ((jetsEnabled ? 1.0 : 0.0) - jetIntensity) * Math.min(1, rawDt * 4.2);
  jetUniforms.uIntensity.value = jetIntensity;
  jetTop.visible = jetIntensity > 0.005;
  jetBot.visible = jetIntensity > 0.005;

  updateGravitySim(dt);
  composer.render();
}

animate(performance.now());
