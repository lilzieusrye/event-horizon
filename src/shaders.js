// EVENT HORIZON // GARGANTUA — Analytical Plane-Crossing Relativistic Black Hole, Lensed Galaxy & Quasar Jets
export const PALETTES = [
  {
    id: 'gargantua',
    name: 'GARGANTUA',
    hot: [1.0, 0.94, 0.80],
    mid: [1.0, 0.48, 0.10],
    cool: [0.46, 0.08, 0.02],
    nebulaA: [0.08, 0.05, 0.14],
    nebulaB: [0.18, 0.07, 0.04],
    jet: [1.0, 0.65, 0.25],
    accentHex: '#ff9e3b'
  },
  {
    id: 'aether',
    name: 'AETHER',
    hot: [0.90, 0.98, 1.0],
    mid: [0.14, 0.56, 1.0],
    cool: [0.18, 0.04, 0.48],
    nebulaA: [0.03, 0.07, 0.20],
    nebulaB: [0.13, 0.04, 0.24],
    jet: [0.28, 0.82, 1.0],
    accentHex: '#38bdf8'
  },
  {
    id: 'crimson',
    name: 'CRIMSON',
    hot: [1.0, 0.88, 0.84],
    mid: [0.96, 0.12, 0.26],
    cool: [0.28, 0.01, 0.08],
    nebulaA: [0.15, 0.02, 0.08],
    nebulaB: [0.08, 0.02, 0.14],
    jet: [1.0, 0.24, 0.42],
    accentHex: '#fb375a'
  },
  {
    id: 'quasar',
    name: 'QUASAR',
    hot: [0.90, 1.0, 0.95],
    mid: [0.08, 0.86, 0.58],
    cool: [0.02, 0.18, 0.34],
    nebulaA: [0.02, 0.12, 0.16],
    nebulaB: [0.08, 0.04, 0.18],
    jet: [0.20, 0.96, 0.74],
    accentHex: '#2dd4bf'
  }
];

// === 1. FULLSCREEN RELATIVISTIC GEODESIC RAYMARCHED BLACK HOLE (EXACT PLANE-CROSSING — ZERO BANDING!) ===
export const BLACK_HOLE_VS = `
  varying vec2 vUv;
  void main() {
    vUv = uv * 2.0 - 1.0;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

export const BLACK_HOLE_FS = `
  precision highp float;
  varying vec2 vUv;

  uniform vec3 uCamPos;
  uniform vec3 uCamRight;
  uniform vec3 uCamUp;
  uniform vec3 uCamFwd;
  uniform float uTanHalfFov;
  uniform float uAspect;
  uniform float uTime;
  uniform float uSpin;
  uniform vec3 uHotCol;
  uniform vec3 uMidCol;
  uniform vec3 uCoolCol;
  uniform vec3 uNebulaA;
  uniform vec3 uNebulaB;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float hash13(vec3 p3) {
    p3 = fract(p3 * 0.1031);
    p3 += dot(p3, p3.zyx + 31.32);
    return fract((p3.x + p3.y) * p3.z);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
      mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash13(i + vec3(0,0,0));
    float n100 = hash13(i + vec3(1,0,0));
    float n010 = hash13(i + vec3(0,1,0));
    float n110 = hash13(i + vec3(1,1,0));
    float n001 = hash13(i + vec3(0,0,1));
    float n101 = hash13(i + vec3(1,0,1));
    float n011 = hash13(i + vec3(0,1,1));
    float n111 = hash13(i + vec3(1,1,1));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }

  float fbm2(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * noise2(p);
      p = rot * p * 2.07 + vec2(11.3, 7.1);
      a *= 0.5;
    }
    return v;
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise3(p);
      p = p * 2.05 + vec3(13.1, 21.7, 9.3);
      a *= 0.5;
    }
    return v;
  }

  // Deep velvety space Milky Way + subtle nebula + crisp Einstein-lensed pinpoint stars
  vec3 sampleCosmos(vec3 dir) {
    vec3 d = normalize(dir);
    float gal = exp(-abs(d.y * 0.72 + d.x * 0.42 - d.z * 0.25) * 4.8);
    float neb1 = fbm3(d * 3.2 + vec3(1.2, 0.5, 2.1));
    float neb2 = fbm3(d * 6.4 - vec3(2.5, 1.4, 0.8));

    vec3 bg = vec3(0.002, 0.003, 0.007);
    bg += uNebulaA * gal * pow(max(neb1, 0.001), 1.7) * 0.85;
    bg += uNebulaB * gal * pow(max(neb2, 0.001), 2.3) * 0.72;

    vec3 p1 = floor(d * 290.0);
    float s1 = hash13(p1);
    if (s1 > 0.9952) {
      float b = smoothstep(0.9952, 1.0, s1);
      float tw = 0.80 + 0.20 * sin(uTime * 2.4 + s1 * 500.0);
      vec3 sCol = mix(vec3(0.72, 0.86, 1.0), vec3(1.0, 0.84, 0.64), fract(s1 * 91.7));
      bg += sCol * b * tw * 1.15;
    }
    vec3 p2 = floor(d * 520.0 + 13.7);
    float s2 = hash13(p2);
    if (s2 > 0.9972) {
      bg += vec3(0.82, 0.90, 1.0) * smoothstep(0.9972, 1.0, s2) * 0.55;
    }
    return bg;
  }

  // High-contrast, razor-smooth Interstellar swirling accretion disk at exact equatorial plane crossing!
  vec4 sampleExactDisk(vec3 hitPos, vec3 rayDir, float grazingFactor) {
    float r = length(hitPos.xz);
    float rInner = 2.65;
    float rOuter = 11.4;
    if (r < rInner || r > rOuter) return vec4(0.0);

    float rn = (r - rInner) / (rOuter - rInner);
    float ang = atan(hitPos.z, hitPos.x);

    // Keplerian differential angular shear -> authentic braided spiral plasma filaments!
    float omega = uTime * (1.15 * uSpin) / pow(max(r * 0.34, 0.55), 0.78);
    float twist = ang + omega + log(max(r, 1.0)) * 4.2;

    // Seamless polar spiral coordinates (zero seam at -PI/+PI!)
    vec2 spA = vec2(cos(twist), sin(twist)) * (1.8 + rn * 2.2);
    vec2 spB = vec2(cos(twist * 2.0 - r * 0.85), sin(twist * 2.0 - r * 0.85)) * (2.6 + rn * 3.1);

    float f1 = fbm2(spA + vec2(r * 0.55, -uTime * 0.12));
    float f2 = fbm2(spB * 1.45);
    float bands = 0.52 + 0.48 * sin(r * 6.8 + f1 * 5.8 - uTime * 0.9);
    float dustLanes = smoothstep(0.18, 0.88, f1 * 0.62 + f2 * 0.38);
    float filaments = clamp(bands * dustLanes * 1.35, 0.0, 1.35);

    // Crisp inner ISCO edge + silky dusty outer fade
    float innerEdge = smoothstep(0.0, 0.065, rn);
    float outerEdge = pow(max(1.0 - rn, 0.0001), 1.95);
    float alpha = clamp(innerEdge * outerEdge * (0.22 + 0.82 * filaments) * grazingFactor, 0.0, 0.94);

    // Strong Relativistic Doppler Beaming (left/approaching side incandescent white-gold, right/receding deep ember!)
    vec3 tangent = normalize(vec3(-hitPos.z, 0.0, hitPos.x));
    float doppler = dot(tangent, -rayDir);
    float beam = clamp(1.0 + doppler * 0.72, 0.30, 1.78);

    // Rich non-clipped temperature palette: deep crimson -> molten amber -> white-gold inner Doppler hotspot!
    float heat = clamp((1.0 - rn * 0.85) * (0.42 + 0.72 * filaments) * (0.55 + 0.55 * beam), 0.0, 1.35);
    vec3 col = mix(uCoolCol, uMidCol, smoothstep(0.08, 0.55, heat));
    col = mix(col, uHotCol, smoothstep(0.62, 1.18, heat));
    col *= (0.48 + 0.88 * beam) * (0.85 + 0.75 * (1.0 - rn));

    return vec4(col, alpha);
  }

  void main() {
    vec3 dir = normalize(
      uCamFwd +
      uCamRight * (vUv.x * uAspect * uTanHalfFov) +
      uCamUp * (vUv.y * uTanHalfFov)
    );

    vec3 pos = uCamPos;
    vec3 accum = vec3(0.0);
    float trans = 1.0;
    float minR = 100.0;
    bool trapped = false;

    const float RS = 2.02;      // True pitch-black Event Horizon radius
    const float RPHOTON = 2.58; // Critical Photon Sphere orbit

    // Subtle per-pixel jitter eliminates any micro step artifacts
    float jitter = hash12(gl_FragCoord.xy) * 0.06;

    // 52 adaptive Schwarzschild curved-geodesic steps with EXACT equatorial disk intersection (low-GPU tuned)
    for (int i = 0; i < 52; i++) {
      float r = length(pos);
      minR = min(minR, r);

      if (r < RS) {
        trapped = true;
        break;
      }
      if (r > 38.0 && dot(pos, dir) > 0.0) {
        break;
      }

      float stepLen = clamp(r * 0.088, 0.095, 1.05) * (1.0 + jitter * (i == 0 ? 1.0 : 0.0));

      // Schwarzschild light-deflection curvature
      vec3 toCenter = -pos / max(r, 0.001);
      float grav = (3.08 * stepLen) / max(r * r, 0.45);
      dir = normalize(dir + toCenter * grav);

      vec3 prevPos = pos;
      pos += dir * stepLen;

      // EXACT ANALYTICAL EQUATORIAL PLANE CROSSING (ZERO STEP BANDING!)
      if ((prevPos.y > 0.0 && pos.y <= 0.0) || (prevPos.y < 0.0 && pos.y >= 0.0)) {
        float t = abs(prevPos.y) / (abs(prevPos.y) + abs(pos.y) + 1e-5);
        vec3 hitPos = mix(prevPos, pos, t);
        // Grazing angle thickening (edge-on disk looks richer & brighter)
        float grazing = clamp(0.72 + 0.55 * (1.0 - abs(dir.y)), 0.72, 1.35);
        vec4 dHit = sampleExactDisk(hitPos, dir, grazing);
        if (dHit.a > 0.001) {
          accum += trans * dHit.rgb * dHit.a;
          trans *= (1.0 - dHit.a * 0.76);
          if (trans < 0.015) break;
        }
      }
    }

    // Only rays that ESCAPE the event horizon see the sharp Einstein Photon Ring & Lensed Milky Way!
    // Trapped rays inside the shadow stay PURE OBSIDIAN #000000 BLACK (behind any foreground disk crossing)!
    if (!trapped) {
      vec3 cosmos = sampleCosmos(dir);
      // Silky anti-aliased golden Photon Ring right outside the black shadow rim!
      float rimDist = max(minR - RS, 0.0);
      float photonRing = exp(-rimDist * 7.8) * 0.92 + exp(-rimDist * 3.0) * 0.24;
      vec3 ringCol = mix(uMidCol, uHotCol, exp(-rimDist * 6.5));
      accum += trans * (cosmos + ringCol * photonRing);
    }

    gl_FragColor = vec4(accum, 1.0);
  }
`;

// === 2. 9,500 DELICATE GPU KEPLERIAN SPARKLE & DUST PARTICLES (ZERO WHITEWASH!) ===
export const PARTICLES_VS = `
  attribute float aRadius;
  attribute float aAngle;
  attribute float aSpeed;
  attribute float aHeight;
  attribute float aSize;
  attribute float aMix;

  uniform float uTime;
  uniform float uSpin;
  uniform float uPixelRatio;
  uniform vec3 uHotCol;
  uniform vec3 uMidCol;
  uniform vec3 uCoolCol;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float ang = aAngle + uTime * aSpeed * uSpin;
    float wobble = sin(uTime * 0.65 + aAngle * 3.0) * 0.06 * aRadius * 0.08;
    vec3 p = vec3(cos(ang) * aRadius, aHeight + wobble, sin(ang) * aRadius);

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float dist = max(-mvPos.z, 1.0);
    gl_PointSize = clamp((aSize * uPixelRatio * 68.0) / dist, 1.0, 7.5);

    float rn = clamp((aRadius - 2.7) / 13.0, 0.0, 1.0);
    vec3 col = mix(uHotCol, uMidCol, smoothstep(0.0, 0.42, rn));
    col = mix(col, uCoolCol, smoothstep(0.42, 1.0, rn));
    vColor = mix(col, vec3(1.0), aMix * 0.28);
    vAlpha = (1.0 - rn * 0.68) * (0.28 + 0.34 * (sin(uTime * 2.4 + aAngle * 7.0) * 0.5 + 0.5));
  }
`;

export const PARTICLES_FS = `
  precision highp float;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r2 = dot(c, c);
    if (r2 > 0.25) discard;
    float glow = exp(-r2 * 22.0);
    gl_FragColor = vec4(vColor * glow * 0.92, glow * vAlpha);
  }
`;

// === 3. TWIN RELATIVISTIC POLAR QUASAR JETS SHADER ===
export const JET_VS = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const JET_FS = `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uJetCol;
  uniform vec3 uHotCol;

  void main() {
    if (uIntensity < 0.01) discard;
    float core = pow(max(abs(dot(normalize(vNormal), normalize(vViewDir))), 0.001), 2.1);
    float helix1 = sin(vUv.x * 18.8495 - vUv.y * 22.0 + uTime * 7.5) * 0.5 + 0.5;
    float helix2 = sin(vUv.x * 12.5663 + vUv.y * 16.0 - uTime * 5.2) * 0.5 + 0.5;
    float energy = 0.42 + 0.58 * (helix1 * 0.6 + helix2 * 0.4);
    float baseFade = smoothstep(0.0, 0.16, vUv.y) * pow(max(1.0 - vUv.y, 0.001), 1.45);
    vec3 col = mix(uJetCol, uHotCol, core * 0.65) * energy * core * baseFade * 1.45 * uIntensity;
    gl_FragColor = vec4(col, baseFade * core * uIntensity * 0.78);
  }
`;
