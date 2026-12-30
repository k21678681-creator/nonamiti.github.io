/**
 * SOLARIS — Stage 3.8 Ultra-HD 4K NASA Solar System + Complete 239-Country Interactive 3D Earth Engine (v5)
 * Features:
 * - True 4K (4096×2048) mipmapped NASA maps for Earth (Blue Marble, Black Marble, MODIS Clouds + 2K Normal/Specular),
 *   Mercury, Venus (+4K super-rotating cloud deck), Moon, Mars (+Phobos/Deimos), Jupiter (+textured Galilean moons),
 *   Saturn (+2048px multi-band Cassini/Encke/F-ring with GLSL planet shadow + hazy Titan/Enceladus/Rhea), Uranus, Neptune (+Triton).
 * - Deep-space NASA Milky Way skybox + 7,500 optical circular spectral stars + deformed carbonaceous Asteroid Belt + icy Kuiper Belt.
 * - Animated GLSL Aurora Borealis & Australis on Earth's night-side magnetic poles + live orbiting 3D ISS (МКС) with solar wings!
 * - ALL 239 world countries & territories (1,619 Natural Earth 50m real border rings), enclave-safe BBox-accelerated
 *   Point-in-Polygon raycasting (<0.05 ms/frame), instant dynamic gold border highlight, adaptive zoom framing, and continent filters!
 */
(() => {
  const { computePlanetPosition, sampleOrbitCurve, computeMoonAngle, distanceBetween, ORBITAL_ELEMENTS } = window.SolarisAstro;
  const Tex = window.SolarisTextures;
  const AudioFX = window.SolarisAudio;
  const BODIES = window.SOLARIS_BODIES;
  const COUNTRIES = window.SOLARIS_COUNTRIES || [];
  const BORDERS = window.SOLARIS_BORDERS || { countries: {} };

  const COUNTRIES_BY_ID = new Map();
  COUNTRIES.forEach((c) => COUNTRIES_BY_ID.set(c.id, c));

  // DOM References
  const host = document.getElementById("canvas-host");
  const systemLabelsEl = document.getElementById("system-labels");
  const hoverLabel = document.getElementById("hover-label");
  const hoverCode = document.getElementById("hover-code");
  const hoverName = document.getElementById("hover-name");
  const hoverSub = document.getElementById("hover-sub");
  const targetReticle = document.getElementById("target-reticle");
  const btnBackSystem = document.getElementById("btn-back-system");
  const btnBackEarth = document.getElementById("btn-back-earth");
  const btnToggleDaylight = document.getElementById("btn-toggle-daylight");
  const btnToggleOrbits = document.getElementById("btn-toggle-orbits");
  const btnToggleClouds = document.getElementById("btn-toggle-clouds");
  const btnToggleBorders = document.getElementById("btn-toggle-borders");
  const btnToggleAudio = document.getElementById("btn-toggle-audio");
  const btnClosePanel = document.getElementById("btn-close-panel");
  const clockDateEl = document.getElementById("clock-date");
  const clockTimeEl = document.getElementById("clock-time");
  const liveBadge = document.getElementById("live-badge");
  const liveBadgeText = document.getElementById("live-badge-text");
  const planetPanel = document.getElementById("planet-panel");
  const dossierScanline = document.getElementById("dossier-scanline");
  const panelCode = document.getElementById("panel-code");
  const panelType = document.getElementById("panel-type");
  const panelTitle = document.getElementById("panel-title");
  const panelLead = document.getElementById("panel-lead");
  const countryLiveStrip = document.getElementById("country-live-strip");
  const countryLocalTimeEl = document.getElementById("country-local-time");
  const countrySolarPhaseEl = document.getElementById("country-solar-phase");
  const panelLiveTag = document.getElementById("panel-live-tag");
  const telemetrySection = document.getElementById("telemetry-section");
  const earthCountriesSection = document.getElementById("earth-countries-section");
  const countriesCountEl = document.getElementById("countries-count");
  const continentTabsEl = document.getElementById("continent-tabs");
  const countrySearchInput = document.getElementById("country-search");
  const countriesGridEl = document.getElementById("countries-grid");

  const mSunDist = document.getElementById("m-sun-dist");
  const mEarthDist = document.getElementById("m-earth-dist");
  const mSpeed = document.getElementById("m-speed");
  const mLon = document.getElementById("m-lon");
  const specsHeading = document.getElementById("specs-heading");
  const specRatio = document.getElementById("spec-ratio");
  const specLbl1 = document.getElementById("spec-lbl-1");
  const specLbl2 = document.getElementById("spec-lbl-2");
  const specLbl3 = document.getElementById("spec-lbl-3");
  const specLbl4 = document.getElementById("spec-lbl-4");
  const specLbl5 = document.getElementById("spec-lbl-5");
  const specLbl6 = document.getElementById("spec-lbl-6");
  const specDiameter = document.getElementById("spec-diameter");
  const specGravity = document.getElementById("spec-gravity");
  const specTemp = document.getElementById("spec-temp");
  const specDay = document.getElementById("spec-day");
  const specYear = document.getElementById("spec-year");
  const specMoons = document.getElementById("spec-moons");
  const atmoRow = document.getElementById("atmo-row");
  const atmoLbl = document.getElementById("atmo-lbl");
  const specAtmo = document.getElementById("spec-atmo");
  const factsCounter = document.getElementById("facts-counter");
  const factTextEl = document.getElementById("fact-text");
  const factProgressEl = document.getElementById("fact-progress");
  const btnFactPrev = document.getElementById("btn-fact-prev");
  const btnFactNext = document.getElementById("btn-fact-next");
  const planetNav = document.getElementById("planet-nav");
  const planetPicker = document.getElementById("planet-picker");
  const planetCurrentBtn = document.getElementById("planet-current-btn");
  const planetCurrentSwatch = document.getElementById("planet-current-swatch");
  const planetCurrentCode = document.getElementById("planet-current-code");
  const planetCurrentName = document.getElementById("planet-current-name");
  const planetChevronBtn = document.getElementById("planet-chevron-btn");

  // ========================================================================
  // THREE.JS SCENE, RENDERER & LIGHTING
  // ========================================================================
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020409);

  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.03, 3400);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  host.appendChild(renderer.domElement);

  Tex.setMaxAnisotropy(renderer.capabilities.getMaxAnisotropy());
  const postFX = window.SolarisPostFX ? window.SolarisPostFX.createPostFX(renderer, scene, camera) : null;

  const ambientLight = new THREE.AmbientLight(0x3a4a6b, 0.42);
  scene.add(ambientLight);

  const sunLight = new THREE.PointLight(0xfff5e4, 2.5, 0, 0);
  sunLight.position.set(0, 0, 0);
  scene.add(sunLight);

  const orbitGroup = new THREE.Group();
  scene.add(orbitGroup);

  // ========================================================================
  // DEEP-SPACE MILKY WAY SKYBOX + 7,500 OPTICAL SPECTRAL STARS
  // ========================================================================
  function createDeepSpace() {
    // 1. Real NASA/ESO Milky Way Panorama Skybox
    const mwGeo = new THREE.SphereGeometry(1550, 48, 32);
    const mwMat = new THREE.MeshBasicMaterial({
      map: Tex.createMilkyWayTexture(),
      color: 0x5c6d8e,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const mwMesh = new THREE.Mesh(mwGeo, mwMat);
    mwMesh.rotation.z = 0.52;
    scene.add(mwMesh);

    // 2. 7,500 Crisp Circular Optical Spectral Stars (O/B/A/F/G/K/M classes)
    const count = 7500;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const starCols = [
      new THREE.Color(0x9ec5ff), // Blue-white B/A
      new THREE.Color(0xcce0ff),
      new THREE.Color(0xffffff), // White F
      new THREE.Color(0xfff2d6), // Yellow G
      new THREE.Color(0xffcc99), // Orange K
    ];

    for (let i = 0; i < count; i++) {
      const inBand = i < 2800;
      const r = 820 + Math.random() * 640;
      const theta = Math.random() * Math.PI * 2;
      const phi = inBand ? Math.PI / 2 + (Math.random() - 0.5) * 0.28 : Math.acos(2 * Math.random() - 1);

      let x = r * Math.sin(phi) * Math.cos(theta);
      let y = r * Math.cos(phi);
      let z = r * Math.sin(phi) * Math.sin(theta);
      if (inBand) {
        const tilt = 0.52;
        const ny = y * Math.cos(tilt) - z * Math.sin(tilt);
        const nz = y * Math.sin(tilt) + z * Math.cos(tilt);
        y = ny;
        z = nz;
      }

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const c = starCols[Math.floor(Math.random() * starCols.length)];
      const brightness = Math.pow(Math.random(), 1.6) * 0.72 + 0.28;
      colors[i * 3] = c.r * brightness;
      colors[i * 3 + 1] = c.g * brightness;
      colors[i * 3 + 2] = c.b * brightness;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 2.5,
      map: Tex.createStarSprite(),
      vertexColors: true,
      transparent: true,
      opacity: 0.94,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      depthWrite: false,
    });
    scene.add(new THREE.Points(geo, mat));
  }
  createDeepSpace();

  // ========================================================================
  // REALISTIC CARBONACEOUS ASTEROID BELT + ICY KUIPER BELT
  // ========================================================================
  let asteroidBelt;
  let kuiperBelt;

  function makeIrregularRockGeo(baseRadius) {
    const geo = new THREE.IcosahedronGeometry(baseRadius, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
      const n = 0.78 + 0.36 * Math.abs(Math.sin(vx * 37.1 + vy * 19.3) * Math.cos(vz * 29.7 + vx * 13.7));
      pos.setXYZ(i, vx * n, vy * n * 0.84, vz * n);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function createBelts() {
    // 1. Main Asteroid Belt (2,800 dark carbonaceous & silicate rocks between Mars and Jupiter)
    const count = 2800;
    const innerR = window.SolarisAstro.auToSceneRadius(2.18);
    const outerR = window.SolarisAstro.auToSceneRadius(3.35);
    const rockGeo = makeIrregularRockGeo(0.036);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.98, metalness: 0.04 });
    asteroidBelt = new THREE.InstancedMesh(rockGeo, rockMat, count);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = innerR + Math.random() * (outerR - innerR);
      const y = (Math.random() - 0.5) * 2.6;
      dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      dummy.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      const sc = 0.32 + Math.pow(Math.random(), 2.4) * 1.25;
      dummy.scale.set(sc, sc * (0.62 + Math.random() * 0.55), sc * (0.75 + Math.random() * 0.45));
      dummy.updateMatrix();
      asteroidBelt.setMatrixAt(i, dummy.matrix);

      // Authentic low-albedo carbonaceous C-type & silicate S-type asteroids under decay=0 sunlight
      const tone = 0.042 + Math.random() * 0.055;
      col.setRGB(tone * 1.10, tone * 0.96, tone * 0.84);
      asteroidBelt.setColorAt(i, col);
    }
    asteroidBelt.instanceMatrix.needsUpdate = true;
    if (asteroidBelt.instanceColor) asteroidBelt.instanceColor.needsUpdate = true;
    scene.add(asteroidBelt);

    // 2. Distant Icy Kuiper Belt beyond Neptune (1,400 trans-Neptunian objects)
    const kCount = 1400;
    const kInner = window.SolarisAstro.auToSceneRadius(32.5);
    const kOuter = window.SolarisAstro.auToSceneRadius(46.0);
    const kGeo = makeIrregularRockGeo(0.095);
    const kMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, metalness: 0.05 });
    kuiperBelt = new THREE.InstancedMesh(kGeo, kMat, kCount);
    for (let i = 0; i < kCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = kInner + Math.random() * (kOuter - kInner);
      const y = (Math.random() - 0.5) * 6.5;
      dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      dummy.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      const sc = 0.45 + Math.random() * 1.4;
      dummy.scale.set(sc, sc * 0.8, sc);
      dummy.updateMatrix();
      kuiperBelt.setMatrixAt(i, dummy.matrix);
      const ice = 0.22 + Math.random() * 0.18;
      col.setRGB(ice * 0.82, ice * 0.96, ice * 1.15);
      kuiperBelt.setColorAt(i, col);
    }
    kuiperBelt.instanceMatrix.needsUpdate = true;
    if (kuiperBelt.instanceColor) kuiperBelt.instanceColor.needsUpdate = true;
    scene.add(kuiperBelt);
  }
  createBelts();

  // ========================================================================
  // SOLAR WIND PLASMA MOTES + REAL-TIME HALLEY'S COMET (1P/HALLEY)
  // ========================================================================
  let solarWindGeo = null;
  let solarWindData = null;
  function createSolarWind() {
    const count = 850;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    solarWindData = [];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 10 + Math.random() * 145;
      const y = (Math.random() - 0.5) * 14;
      const speed = 1.8 + Math.random() * 3.2;
      solarWindData.push({ ang, dist, y, speed });
      pos[i * 3] = Math.cos(ang) * dist;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(ang) * dist;
      const fade = Math.max(0.08, 1.0 - dist / 160);
      col[i * 3] = 1.0 * fade;
      col[i * 3 + 1] = 0.78 * fade;
      col[i * 3 + 2] = 0.42 * fade;
    }
    solarWindGeo = new THREE.BufferGeometry();
    solarWindGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    solarWindGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.95,
      map: Tex.createStarSprite(),
      vertexColors: true,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.Points(solarWindGeo, mat));
  }
  createSolarWind();

  // Halley's Comet (eccentric tilted orbit + glowing coma + dynamic dual ion/dust tails always pointing away from Sun!)
  let halleyGroup = null;
  let halleyIonTail = null;
  let halleyDustTail = null;
  let halleyOrbitLine = null;
  const HALLEY_CFG = { a: 84, e: 0.74, inc: 0.34, lan: 1.05, argP: 0.55 };

  function halleyPositionAt(phaseRad) {
    // Parametric eccentric ellipse with Sun at focus
    const E = phaseRad;
    const xOrb = HALLEY_CFG.a * (Math.cos(E) - HALLEY_CFG.e);
    const zOrb = HALLEY_CFG.a * Math.sqrt(1 - HALLEY_CFG.e * HALLEY_CFG.e) * Math.sin(E);
    // Rotate by inclination & longitude of ascending node
    const cI = Math.cos(HALLEY_CFG.inc), sI = Math.sin(HALLEY_CFG.inc);
    const cO = Math.cos(HALLEY_CFG.lan), sO = Math.sin(HALLEY_CFG.lan);
    const y1 = -zOrb * sI;
    const z1 = zOrb * cI;
    return new THREE.Vector3(xOrb * cO - z1 * sO, y1, xOrb * sO + z1 * cO);
  }

  function createHalleyComet() {
    halleyGroup = new THREE.Group();

    const nucleus = new THREE.Mesh(
      makeIrregularRockGeo(0.24),
      new THREE.MeshStandardMaterial({ color: 0xbfdfff, emissive: 0x38bdf8, emissiveIntensity: 0.55, roughness: 0.85 })
    );
    halleyGroup.add(nucleus);

    const comaTex = Tex.createGlowTexture("rgba(225, 248, 255, 0.92)", "rgba(80, 198, 255, 0.36)", "rgba(14, 165, 233, 0.0)");
    const coma = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: comaTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })
    );
    coma.scale.set(2.4, 2.4, 1);
    halleyGroup.add(coma);

    // Soft Volumetric Comet Tail Shader (feathered Fresnel edge falloff -> ZERO hard cone triangles!)
    const tailVert = `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `;
    const tailFrag = `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        // vUv.y = 1.0 at apex (nucleus), 0.0 at far open end of tail
        float edgeSoft = pow(abs(dot(normalize(vNormal), normalize(vViewDir))), 2.1);
        float lenFade = pow(clamp(vUv.y, 0.0, 1.0), 2.2) * smoothstep(1.0, 0.92, vUv.y);
        float wisps = 0.78 + 0.22 * sin(vUv.x * 31.4159 + vUv.y * 9.0);
        float a = edgeSoft * lenFade * wisps * uOpacity;
        if (a < 0.004) discard;
        gl_FragColor = vec4(uColor * (0.9 + 0.55 * vUv.y), a);
      }
    `;

    // Ion Tail: apex at (0,0,0), wide feathered tail extending along +Z (strictly AWAY from Sun!)
    const ionGeo = new THREE.ConeGeometry(0.75, 11.0, 24, 1, true);
    ionGeo.translate(0, -5.5, 0);
    ionGeo.rotateX(-Math.PI / 2);
    const ionMat = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(0x56ccf2) }, uOpacity: { value: 0.62 } },
      vertexShader: tailVert,
      fragmentShader: tailFrag,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    halleyIonTail = new THREE.Mesh(ionGeo, ionMat);
    halleyGroup.add(halleyIonTail);

    // Dust Tail: slightly broader warm golden-white plume angled gently off the ion tail
    const dustGeo = new THREE.ConeGeometry(1.35, 8.2, 24, 1, true);
    dustGeo.translate(0, -4.1, 0);
    dustGeo.rotateX(-Math.PI / 2);
    dustGeo.rotateY(0.16);
    const dustMat = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(0xfef0c7) }, uOpacity: { value: 0.34 } },
      vertexShader: tailVert,
      fragmentShader: tailFrag,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    halleyDustTail = new THREE.Mesh(dustGeo, dustMat);
    halleyGroup.add(halleyDustTail);

    scene.add(halleyGroup);

    // Faint cyan eccentric orbit track
    const pts = [];
    for (let i = 0; i <= 180; i++) {
      pts.push(halleyPositionAt((i / 180) * Math.PI * 2));
    }
    const oGeo = new THREE.BufferGeometry().setFromPoints(pts);
    halleyOrbitLine = new THREE.Line(
      oGeo,
      new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.16, depthWrite: false })
    );
    orbitGroup.add(halleyOrbitLine);
  }
  createHalleyComet();

  // ========================================================================
  // ULTRA-DETAILED SUN SHADER + MAGNETIC CORONAL PROMINENCES
  // ========================================================================
  const sunUniforms = { uTime: { value: 0 } };
  const sunProminences = [];

  function createSunMesh(radius) {
    const group = new THREE.Group();
    const sunMat = new THREE.ShaderMaterial({
      uniforms: sunUniforms,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPos;
        varying vec3 vViewDir;
        void main() {
          vPos = position;
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vPos;
        varying vec3 vViewDir;

        float hash(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }

        float noise(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
                mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
            f.z
          );
        }

        float fbm(vec3 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 6; i++) {
            v += a * noise(p);
            p = p * 2.09 + vec3(0.0, uTime * 0.12, uTime * 0.09);
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 dir = normalize(vPos);
          vec3 p = dir * 5.6;
          float gran = fbm(p + vec3(uTime * 0.05, -uTime * 0.04, 0.0));
          float fine = fbm(p * 3.1 - vec3(uTime * 0.09, uTime * 0.07, 0.0));
          float spots = smoothstep(0.22, 0.34, fbm(dir * 3.2 + vec3(2.4, 0.8, 1.3)));
          float plasma = (gran * 0.58 + fine * 0.42) * (0.42 + 0.58 * spots);

          float ndotv = max(0.0, dot(vNormal, vViewDir));
          float limbDark = pow(ndotv, 0.32);
          float fresnel = pow(1.0 - ndotv, 2.4);

          vec3 umbra = vec3(0.32, 0.05, 0.01);
          vec3 deepOrange = vec3(0.95, 0.27, 0.03);
          vec3 brightGold = vec3(1.0, 0.74, 0.18);
          vec3 whiteHot = vec3(1.0, 0.99, 0.90);

          vec3 col = mix(umbra, deepOrange, smoothstep(0.14, 0.35, plasma));
          col = mix(col, brightGold, smoothstep(0.35, 0.65, plasma));
          col = mix(col, whiteHot, smoothstep(0.65, 0.87, plasma));
          col *= (0.72 + 0.32 * limbDark);
          col += vec3(1.0, 0.48, 0.08) * fresnel * 1.05;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const core = new THREE.Mesh(new THREE.SphereGeometry(radius, 80, 80), sunMat);
    group.add(core);

    const promMat = new THREE.MeshBasicMaterial({
      color: 0xff7a1a,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    [
      { rx: 0.28, ry: 0.5, rz: 0.2, scale: 1.0 },
      { rx: -0.55, ry: 2.1, rz: 0.85, scale: 0.84 },
      { rx: 0.72, ry: 3.9, rz: -0.45, scale: 0.92 },
      { rx: -0.25, ry: 5.1, rz: 0.35, scale: 0.78 },
      { rx: 0.45, ry: 1.3, rz: -0.7, scale: 0.88 },
    ].forEach((cfg, idx) => {
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(radius * 0.96, -radius * 0.16, 0),
        new THREE.Vector3(radius * (1.22 * cfg.scale), radius * 0.05, radius * 0.11),
        new THREE.Vector3(radius * 0.96, radius * 0.20, 0)
      );
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.095, 8, false), promMat.clone());
      tube.rotation.set(cfg.rx, cfg.ry, cfg.rz);
      group.add(tube);
      sunProminences.push({ mesh: tube, phase: idx * 1.45 });
    });

    const coronaTex = Tex.createGlowTexture("rgba(255, 248, 214, 0.94)", "rgba(255, 162, 42, 0.34)", "rgba(234, 88, 12, 0.05)");
    const corona = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: coronaTex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      })
    );
    corona.scale.set(radius * 5.3, radius * 5.3, 1);
    group.add(corona);

    return { group, mesh: core };
  }

  // ========================================================================
  // ATMOSPHERE, AURORA, 3D ISS (МКС), SATURN RINGS & ALL 239 REAL BORDERS
  // ========================================================================
  let earthDayNightUniforms = null;
  let earthCloudsMesh = null;
  let earthCloudUniforms = null;
  let earthAtmoUniforms = null;
  let earthAuroraUniforms = null;
  let earthMeshRef = null;
  let issOrbitGroup = null;
  let issModel = null;
  let venusCloudsMesh = null;
  let daylightOverride = false;

  let countriesGroup = null;
  let worldBordersLine = null;
  let hoveredBorderLine = null;
  let selectedBorderLine = null;
  let selectedCurtainMesh = null;
  let activePinGroup = null;
  let activePinRefs = null;
  let hoverPinGroup = null;
  let bordersEnabled = true;

  const borderGeoCache = new Map();
  const curtainGeoCache = new Map();
  const countryLookupOrder = []; // Sorted smallest-area-first so enclaves (Vatican, San Marino, Lesotho) win!
  const countryRingBBoxes = new Map(); // cid -> [{minLon, maxLon, minLat, maxLat, wraps}]
  const majorCapPickMeshes = [];

  let saturnRingUniforms = null;
  const saturnMoons = [];
  const jupiterMoons = [];
  const marsMoons = [];
  let tritonMesh = null;

  /**
   * Physically-Based Sunlit Rayleigh + Mie Atmospheric Scattering Shader!
   * Electric daylight limb on sunlit side, warm fiery amber sunset scatter across the terminator,
   * and deep dark indigo fade on the pitch-black night side (just like real 4K ISS orbital footage!).
   */
  function createAtmosphereHalo(radius, colorHex, power = 3.1, intensity = 0.82, sunsetHex = 0xff6b2b, storeEarthRef = false) {
    const uniforms = {
      uColor: { value: new THREE.Color(colorHex) },
      uSunsetColor: { value: new THREE.Color(sunsetHex) },
      uSunPos: { value: new THREE.Vector3(0, 0, 0) },
      uPower: { value: power },
      uIntensity: { value: intensity },
      uDayOverride: { value: 0.0 },
    };
    if (storeEarthRef) earthAtmoUniforms = uniforms;

    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        varying vec3 vViewDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = viewMatrix * wp;
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform vec3 uSunsetColor;
        uniform vec3 uSunPos;
        uniform float uPower;
        uniform float uIntensity;
        uniform float uDayOverride;
        varying vec3 vNormal;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        varying vec3 vViewDir;
        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 L = normalize(uSunPos - vWorldPos);
          float ndotl = dot(N, L);
          float rim = pow(1.0 - max(0.0, dot(normalize(vNormal), normalize(vViewDir))), uPower);

          float dayScatter = mix(smoothstep(-0.28, 0.35, ndotl), 1.0, uDayOverride);
          float terminatorGlow = exp(-pow((ndotl + 0.04) * 5.2, 2.0)) * (1.0 - uDayOverride * 0.85);
          vec3 col = mix(uColor, uSunsetColor, terminatorGlow * 0.62);
          float alpha = rim * uIntensity * (0.09 + 0.91 * dayScatter + terminatorGlow * 0.25);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
      depthWrite: false,
    });
    return new THREE.Mesh(new THREE.SphereGeometry(radius * 1.046, 72, 72), mat);
  }

  function createEarthAurora(radius) {
    earthAuroraUniforms = {
      uTime: { value: 0 },
      uSunPos: { value: new THREE.Vector3(0, 0, 0) },
      uDayOverride: { value: 0.0 },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: earthAuroraUniforms,
      vertexShader: `
        varying vec3 vLocalPos;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vLocalPos = normalize(position);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uSunPos;
        uniform float uDayOverride;
        varying vec3 vLocalPos;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          float lat = abs(asin(clamp(vLocalPos.y, -1.0, 1.0))); // radians
          // Polar auroral oval around 65 deg - 77 deg latitude (1.13 - 1.34 rad)
          float oval = exp(-pow((lat - 1.22) * 11.5, 2.0));
          if (oval < 0.02) discard;

          vec3 N = normalize(vWorldNormal);
          vec3 L = normalize(uSunPos - vWorldPos);
          float nightMask = smoothstep(0.12, -0.22, dot(N, L)) * (1.0 - uDayOverride);
          if (nightMask < 0.01) discard;

          float lon = atan(vLocalPos.z, vLocalPos.x);
          float wave = 0.5 + 0.5 * sin(lon * 9.0 + uTime * 0.9 + sin(lon * 4.0 - uTime * 0.5) * 2.0);
          float shimmer = 0.5 + 0.5 * sin(lon * 22.0 - uTime * 1.8);
          float strength = oval * nightMask * (0.35 + 0.65 * wave) * (0.55 + 0.45 * shimmer);

          vec3 green = vec3(0.16, 0.92, 0.58);
          vec3 cyan = vec3(0.18, 0.72, 0.98);
          vec3 col = mix(green, cyan, shimmer * 0.55);
          gl_FragColor = vec4(col, strength * 0.48);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.FrontSide,
    });
    return new THREE.Mesh(new THREE.SphereGeometry(radius * 1.022, 64, 48), mat);
  }

  function createISSModel(earthRadius) {
    const group = new THREE.Group();
    group.visible = false;
    // Realistic 51.6° ISS orbital inclination
    group.rotation.z = (51.6 * Math.PI) / 180;
    group.rotation.y = 0.7;

    const orbitR = earthRadius * 1.085;
    // Crisp hairline orbital ground-track ring
    const pts = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * orbitR, 0, Math.sin(a) * orbitR));
    }
    const trackGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const trackMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    group.add(new THREE.Line(trackGeo, trackMat));

    // Detailed miniature 3D International Space Station
    const iss = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.72, roughness: 0.32 });
    const panelMat = new THREE.MeshStandardMaterial({
      color: 0xd98a2b,
      emissive: 0x382008,
      metalness: 0.65,
      roughness: 0.24,
      side: THREE.DoubleSide,
    });

    // Main integrated truss
    const truss = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.008, 0.008), metalMat);
    iss.add(truss);

    // Pressurized Russian/US habitat modules along perpendicular axis
    const coreMod = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.056, 10), metalMat);
    coreMod.rotation.x = Math.PI / 2;
    iss.add(coreMod);

    const labMod = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.032, 8), metalMat);
    labMod.rotation.z = Math.PI / 2;
    labMod.position.set(0, 0, 0.014);
    iss.add(labMod);

    // 4 pairs of golden photovoltaic solar array wings
    [-0.048, -0.032, 0.032, 0.048].forEach((xOff) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.0018, 0.052), panelMat);
      wing.position.set(xOff, 0, 0);
      iss.add(wing);
    });

    // Tiny glowing cyan telemetry beacon
    const navDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.006, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    navDot.position.set(0, 0.012, 0);
    iss.add(navDot);

    iss.position.set(orbitR, 0, 0);
    group.add(iss);

    issOrbitGroup = group;
    issModel = iss;
    return group;
  }

  function createShadowRing(innerR, outerR, texture, planetRadius, trackSaturnShadow = false) {
    const geo = new THREE.RingGeometry(innerR, outerR, 180, 1);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const r = Math.hypot(pos.getX(i), pos.getY(i));
      uv.setXY(i, (r - innerR) / Math.max(1e-5, outerR - innerR), 0.5);
    }

    const uniforms = {
      uMap: { value: texture },
      uPlanetPos: { value: new THREE.Vector3() },
      uPlanetRadius: { value: planetRadius },
    };
    if (trackSaturnShadow) saturnRingUniforms = uniforms;

    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform vec3 uPlanetPos;
        uniform float uPlanetRadius;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        void main() {
          vec4 tex = texture2D(uMap, vUv);
          if (tex.a < 0.01) discard;

          vec3 toSun = normalize(-vWorldPos);
          vec3 oc = vWorldPos - uPlanetPos;
          float b = dot(oc, toSun);
          float shadow = 1.0;
          if (b < 0.0) {
            float c = dot(oc, oc) - uPlanetRadius * uPlanetRadius;
            float disc = b * b - c;
            if (disc > 0.0) {
              float edge = smoothstep(0.0, uPlanetRadius * 0.42, sqrt(disc));
              shadow = mix(1.0, 0.12, edge);
            }
          }
          gl_FragColor = vec4(tex.rgb * (0.96 * shadow), tex.a);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  }

  /**
   * Exact geographic (lat, lon) <-> Three.js SphereGeometry local 3D surface vector!
   */
  function latLonToSphereVec(lat, lon, radius) {
    const phi = ((lon + 180) * Math.PI) / 180;
    const theta = ((90 - lat) * Math.PI) / 180;
    return new THREE.Vector3(
      -radius * Math.cos(phi) * Math.sin(theta),
      radius * Math.cos(theta),
      radius * Math.sin(phi) * Math.sin(theta)
    );
  }

  function sphereVecToLatLon(localPt) {
    const r = localPt.length() || 1;
    const lat = 90 - (Math.acos(Math.max(-1, Math.min(1, localPt.y / r))) * 180) / Math.PI;
    let phi = Math.atan2(localPt.z, -localPt.x);
    if (phi < 0) phi += Math.PI * 2;
    const lon = (phi * 180) / Math.PI - 180;
    return { lat, lon };
  }

  /**
   * Precompute per-ring bounding boxes for ALL 239 countries (enclave-safe, smallest span first!)
   */
  function initCountrySpatialIndex() {
    const allCountries = BORDERS.countries || {};
    const ordered = [];
    for (const cid in allCountries) {
      const rings = allCountries[cid];
      const boxes = rings.map((ring) => {
        let minLon = 180, maxLon = -180, minLat = 90, maxLat = -90;
        for (let i = 0; i < ring.length; i++) {
          const x = ring[i][0], y = ring[i][1];
          if (x < minLon) minLon = x;
          if (x > maxLon) maxLon = x;
          if (y < minLat) minLat = y;
          if (y > maxLat) maxLat = y;
        }
        return { minLon, maxLon, minLat, maxLat, wraps: maxLon - minLon > 180 };
      });
      countryRingBBoxes.set(cid, boxes);
      const meta = COUNTRIES_BY_ID.get(cid);
      ordered.push({ cid, span: meta ? meta.span || 10 : 10 });
    }
    // Check tiny enclaves (Vatican, San Marino, Monaco, Lesotho, Singapore, Gambia) BEFORE enclosing giants!
    ordered.sort((a, b) => a.span - b.span);
    ordered.forEach((o) => countryLookupOrder.push(o.cid));
  }
  initCountrySpatialIndex();

  function pointInRing(lon, lat, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0], yi = ring[i][1];
      const xj = ring[j][0], yj = ring[j][1];
      if (Math.abs(xi - xj) > 180) continue;
      const intersect = (yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function findCountryAtLatLon(lat, lon) {
    const allCountries = BORDERS.countries || {};
    for (let k = 0; k < countryLookupOrder.length; k++) {
      const cid = countryLookupOrder[k];
      const rings = allCountries[cid];
      const boxes = countryRingBBoxes.get(cid);
      for (let i = 0; i < rings.length; i++) {
        const b = boxes[i];
        if (lat < b.minLat || lat > b.maxLat) continue;
        if (!b.wraps && (lon < b.minLon || lon > b.maxLon)) continue;
        if (pointInRing(lon, lat, rings[i])) return cid;
      }
    }
    return null;
  }

  /**
   * Build 3D LineSegments geometry hugging the curved 3D Earth sphere from [lon, lat] rings
   */
  function buildBorderSegmentsGeo(rings, radius) {
    const verts = [];
    for (let rIdx = 0; rIdx < rings.length; rIdx++) {
      const ring = rings[rIdx];
      for (let i = 0; i < ring.length - 1; i++) {
        const p1 = ring[i];
        const p2 = ring[i + 1];
        if (Math.abs(p1[0] - p2[0]) > 180) continue;
        const span = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
        const steps = Math.max(1, Math.ceil(span / 2.8));
        for (let s = 0; s < steps; s++) {
          const t0 = s / steps;
          const t1 = (s + 1) / steps;
          const v0 = latLonToSphereVec(p1[1] + (p2[1] - p1[1]) * t0, p1[0] + (p2[0] - p1[0]) * t0, radius);
          const v1 = latLonToSphereVec(p1[1] + (p2[1] - p1[1]) * t1, p1[0] + (p2[0] - p1[0]) * t1, radius);
          verts.push(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    return geo;
  }

  function getCountryHighlightGeo(cid, earthRadius) {
    if (borderGeoCache.has(cid)) return borderGeoCache.get(cid);
    const rings = (BORDERS.countries && BORDERS.countries[cid]) || [];
    const geo = buildBorderSegmentsGeo(rings, earthRadius * 1.0068);
    borderGeoCache.set(cid, geo);
    return geo;
  }

  /**
   * 3D Holographic Golden Elevation Border Curtain (works cleanly on ALL 239 countries including enclaves & 101-ring Russia!)
   */
  function getCountryCurtainGeo(cid, earthRadius) {
    if (curtainGeoCache.has(cid)) return curtainGeoCache.get(cid);
    const rings = (BORDERS.countries && BORDERS.countries[cid]) || [];
    const rLow = earthRadius * 1.0022;
    const rHigh = earthRadius * 1.0165;
    const verts = [];
    const alphas = [];

    for (let rIdx = 0; rIdx < rings.length; rIdx++) {
      const ring = rings[rIdx];
      for (let i = 0; i < ring.length - 1; i++) {
        const p1 = ring[i];
        const p2 = ring[i + 1];
        if (Math.abs(p1[0] - p2[0]) > 180) continue;
        const span = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
        const steps = Math.max(1, Math.ceil(span / 3.0));
        for (let s = 0; s < steps; s++) {
          const t0 = s / steps;
          const t1 = (s + 1) / steps;
          const lat0 = p1[1] + (p2[1] - p1[1]) * t0;
          const lon0 = p1[0] + (p2[0] - p1[0]) * t0;
          const lat1 = p1[1] + (p2[1] - p1[1]) * t1;
          const lon1 = p1[0] + (p2[0] - p1[0]) * t1;

          const b0 = latLonToSphereVec(lat0, lon0, rLow);
          const b1 = latLonToSphereVec(lat1, lon1, rLow);
          const h0 = latLonToSphereVec(lat0, lon0, rHigh);
          const h1 = latLonToSphereVec(lat1, lon1, rHigh);

          // 2 triangles forming the luminous vertical border ribbon
          verts.push(b0.x, b0.y, b0.z, b1.x, b1.y, b1.z, h1.x, h1.y, h1.z);
          alphas.push(1.0, 1.0, 0.0);
          verts.push(b0.x, b0.y, b0.z, h1.x, h1.y, h1.z, h0.x, h0.y, h0.z);
          alphas.push(1.0, 0.0, 0.0);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute("aEdge", new THREE.Float32BufferAttribute(alphas, 1));
    curtainGeoCache.set(cid, geo);
    return geo;
  }

  const EARTH_RADIUS_CONST = (BODIES.find((b) => b.id === "earth") || { radius: 1.88 }).radius;
  const UP_VEC = new THREE.Vector3(0, 1, 0);

  function positionMarkerOnCountry(group, country, radius) {
    const pos = latLonToSphereVec(country.lat, country.lon, radius * 1.0048);
    const normal = pos.clone().normalize();
    group.position.copy(pos);
    group.quaternion.setFromUnitVectors(UP_VEC, normal);
  }

  function buildEarthCountriesOverlay(earthMesh, earthRadius) {
    countriesGroup = new THREE.Group();
    countriesGroup.visible = false;
    earthMesh.add(countriesGroup);

    // 1. ALL 1,619 Natural Earth 50m Geopolitical World Borders in ONE ultra-fast LineSegments draw call!
    const allRings = [];
    const allCountries = BORDERS.countries || {};
    for (const cid in allCountries) {
      const rings = allCountries[cid];
      for (let i = 0; i < rings.length; i++) allRings.push(rings[i]);
    }
    if (allRings.length > 0) {
      const worldGeo = buildBorderSegmentsGeo(allRings, earthRadius * 1.0028);
      const worldMat = new THREE.LineBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.27,
        depthWrite: false,
      });
      worldBordersLine = new THREE.LineSegments(worldGeo, worldMat);
      countriesGroup.add(worldBordersLine);
    }

    // 2. Dynamic Hover & Selected Country Gold Border Meshes (instant swap across ALL 239 countries!)
    hoveredBorderLine = new THREE.LineSegments(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.80, depthWrite: false })
    );
    hoveredBorderLine.visible = false;
    countriesGroup.add(hoveredBorderLine);

    selectedBorderLine = new THREE.LineSegments(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ color: 0xfde047, transparent: true, opacity: 1.0, depthWrite: false })
    );
    selectedBorderLine.visible = false;
    countriesGroup.add(selectedBorderLine);

    // 2b. 3D Holographic Golden Elevation Curtain around the Selected Country!
    selectedCurtainMesh = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(0xf59e0b) } },
        vertexShader: `
          attribute float aEdge;
          varying float vEdge;
          void main() {
            vEdge = aEdge;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          varying float vEdge;
          void main() {
            float glow = pow(vEdge, 1.45);
            gl_FragColor = vec4(uColor * (1.1 + 0.35 * glow), glow * 0.56);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    selectedCurtainMesh.visible = false;
    countriesGroup.add(selectedCurtainMesh);

    // 3. Subtle InstancedMesh Capital Micro-Dots for Major Nations (zero clutter!)
    const majors = COUNTRIES.filter((c) => c.major);
    const pinDotGeo = new THREE.OctahedronGeometry(0.0075, 0);
    const pinDotMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
    const pinInst = new THREE.InstancedMesh(pinDotGeo, pinDotMat, majors.length);
    const dummy = new THREE.Object3D();
    const pickGeo = new THREE.SphereGeometry(0.036, 8, 8);
    const pickMat = new THREE.MeshBasicMaterial({ visible: false });

    majors.forEach((c, idx) => {
      const pos = latLonToSphereVec(c.lat, c.lon, earthRadius * 1.005);
      dummy.position.copy(pos);
      dummy.quaternion.setFromUnitVectors(UP_VEC, pos.clone().normalize());
      dummy.updateMatrix();
      pinInst.setMatrixAt(idx, dummy.matrix);

      // Tiny invisible click-assist sphere on major capitals (especially helpful for micro-states)
      const pm = new THREE.Mesh(pickGeo, pickMat);
      pm.position.copy(pos);
      pm.userData.countryId = c.id;
      countriesGroup.add(pm);
      majorCapPickMeshes.push(pm);
    });
    pinInst.instanceMatrix.needsUpdate = true;
    countriesGroup.add(pinInst);

    // 4. Sleek Proportional Active Country Tactical Target Marker (45% tighter & sharper!)
    activePinGroup = new THREE.Group();
    activePinGroup.visible = false;

    const aDot = new THREE.Mesh(new THREE.OctahedronGeometry(0.0085, 0), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    aDot.position.y = 0.005;
    activePinGroup.add(aDot);

    const aRingGeo = new THREE.RingGeometry(0.014, 0.0185, 32);
    aRingGeo.rotateX(-Math.PI / 2);
    const aRing = new THREE.Mesh(
      aRingGeo,
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false })
    );
    aRing.position.y = 0.0025;
    activePinGroup.add(aRing);

    const aOuterGeo = new THREE.RingGeometry(0.024, 0.028, 32);
    aOuterGeo.rotateX(-Math.PI / 2);
    const aOuter = new THREE.Mesh(
      aOuterGeo,
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
    );
    aOuter.position.y = 0.0035;
    activePinGroup.add(aOuter);

    const aBeamGeo = new THREE.CylinderGeometry(0.0018, 0.0042, 0.085, 8);
    aBeamGeo.translate(0, 0.0425, 0);
    const aBeam = new THREE.Mesh(
      aBeamGeo,
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    activePinGroup.add(aBeam);
    countriesGroup.add(activePinGroup);
    activePinRefs = { ring: aRing, outer: aOuter };

    // 5. Sleek Hover Country Capital Pin Marker
    hoverPinGroup = new THREE.Group();
    hoverPinGroup.visible = false;
    const hDot = new THREE.Mesh(new THREE.OctahedronGeometry(0.007, 0), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
    hDot.position.y = 0.004;
    hoverPinGroup.add(hDot);
    const hRingGeo = new THREE.RingGeometry(0.012, 0.016, 28);
    hRingGeo.rotateX(-Math.PI / 2);
    const hRing = new THREE.Mesh(
      hRingGeo,
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
    );
    hRing.position.y = 0.002;
    hoverPinGroup.add(hRing);
    countriesGroup.add(hoverPinGroup);
  }

  // ========================================================================
  // BUILD ALL CELESTIAL BODIES (TRUE 4K NASA SPACECRAFT MAPS!)
  // ========================================================================
  const bodyNodes = new Map();
  const orbitLines = new Map();
  const pickMeshes = [];

  const initialSimTime = Date.now();
  const MOON_ORBIT_R = 4.9;

  BODIES.forEach((b) => {
    const root = new THREE.Group();
    const tiltGroup = new THREE.Group();
    root.add(tiltGroup);

    const el = ORBITAL_ELEMENTS[b.id];
    if (el) tiltGroup.rotation.z = (el.axialTilt * Math.PI) / 180;

    let spinMesh;

    if (b.id === "sun") {
      const sunObj = createSunMesh(b.radius);
      tiltGroup.add(sunObj.group);
      spinMesh = sunObj.mesh;
    } else if (b.id === "earth") {
      const eTex = Tex.createEarthTextures();
      earthDayNightUniforms = {
        uDayMap: { value: eTex.map },
        uNormalMap: { value: eTex.normalMap },
        uNightMap: { value: eTex.nightMap },
        uSpecMap: { value: eTex.specularMap },
        uCloudMap: { value: eTex.cloudMap },
        uCloudOffset: { value: 0.0 },
        uCloudShadowOn: { value: 1.0 },
        uSunPos: { value: new THREE.Vector3(0, 0, 0) },
        uInspectBoost: { value: 0.0 },
        uDayOverride: { value: 0.0 },
      };
      const earthMat = new THREE.ShaderMaterial({
        uniforms: earthDayNightUniforms,
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vWorldNormal;
          varying vec3 vWorldPos;
          varying vec3 vWorldTangent;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            vWorldNormal = normalize(mat3(modelMatrix) * normal);
            vec3 upAxis = normalize(mat3(modelMatrix) * vec3(0.0, 1.0, 0.0));
            vec3 tang = cross(upAxis, vWorldNormal);
            vWorldTangent = length(tang) > 0.001 ? normalize(tang) : vec3(1.0, 0.0, 0.0);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform sampler2D uDayMap;
          uniform sampler2D uNormalMap;
          uniform sampler2D uNightMap;
          uniform sampler2D uSpecMap;
          uniform sampler2D uCloudMap;
          uniform float uCloudOffset;
          uniform float uCloudShadowOn;
          uniform vec3 uSunPos;
          uniform float uInspectBoost;
          uniform float uDayOverride;
          varying vec2 vUv;
          varying vec3 vWorldNormal;
          varying vec3 vWorldPos;
          varying vec3 vWorldTangent;
          void main() {
            vec3 N = normalize(vWorldNormal);
            vec3 T = normalize(vWorldTangent);
            vec3 B = normalize(cross(N, T));
            vec3 L = normalize(uSunPos - vWorldPos);
            vec3 V = normalize(cameraPosition - vWorldPos);

            // Real NASA Topography Normal Map Relief (Himalayas, Andes, Rockies, Alps, Tibetan Plateau)
            vec3 mapN = texture2D(uNormalMap, vUv).xyz * 2.0 - 1.0;
            mapN.xy *= 1.52;
            vec3 pertN = normalize(T * mapN.x + B * mapN.y + N * mapN.z);

            float ndotl = dot(N, L);
            float ndotlBump = max(0.0, dot(pertN, L));

            // Studio daylight lighting direction when user toggles 'День' mode
            vec3 Lstudio = normalize(V * 0.85 + vec3(0.35, 0.30, 0.25));
            float ndotlStudio = max(0.0, dot(pertN, Lstudio));

            vec3 dayCol = texture2D(uDayMap, vUv).rgb;
            vec3 nightCol = texture2D(uNightMap, vUv).rgb;
            float specMask = texture2D(uSpecMap, vUv).r;

            // Dynamic MODIS cloud shadows cast onto continents & oceans below!
            vec2 cloudShadowUv = vec2(fract(vUv.x + uCloudOffset - 0.0028), clamp(vUv.y + 0.0018, 0.0, 1.0));
            float cloudCover = texture2D(uCloudMap, cloudShadowUv).r;
            float cloudShadow = 1.0 - cloudCover * 0.28 * uCloudShadowOn * smoothstep(0.0, 0.35, mix(ndotl, 1.0, uDayOverride));

            float dayFactor = smoothstep(-0.14, 0.22, ndotl);
            float duskBand = exp(-pow(ndotl * 6.5, 2.0)) * 0.22 * (1.0 - uDayOverride);

            // Fresnel-boosted ocean glint on oceans, seas, and major lakes
            vec3 H = normalize(L + V);
            float fresnelOcean = 0.35 + 0.65 * pow(1.0 - max(0.0, dot(N, V)), 2.2);
            float spec = pow(max(0.0, dot(N, H)), 62.0) * specMask * max(0.0, ndotl) * 0.78 * fresnelOcean;

            vec3 litDay = (dayCol * (0.11 + ndotlBump * 1.18) * cloudShadow) + vec3(0.76, 0.90, 1.0) * spec * cloudShadow;
            vec3 nightGlow = nightCol * vec3(1.14, 0.96, 0.76) * 1.95;
            vec3 darkSide = dayCol * (0.055 + uInspectBoost * 0.24) + nightGlow;
            vec3 realCol = mix(darkSide, litDay, dayFactor) + vec3(0.98, 0.44, 0.14) * duskBand;

            vec3 fullDayCol = dayCol * (0.34 + ndotlStudio * 0.88) * cloudShadow + vec3(0.76, 0.90, 1.0) * pow(max(0.0, dot(N, normalize(Lstudio + V))), 48.0) * specMask * 0.32;
            vec3 finalCol = mix(realCol, fullDayCol, uDayOverride);

            // Thin physical Rayleigh blue atmospheric limb scatter
            float rim = pow(1.0 - max(0.0, dot(N, V)), 3.3);
            finalCol += vec3(0.24, 0.66, 1.0) * rim * (0.12 + 0.68 * mix(dayFactor, 1.0, uDayOverride));
            gl_FragColor = vec4(finalCol, 1.0);
          }
        `,
      });
      spinMesh = new THREE.Mesh(new THREE.SphereGeometry(b.radius, 128, 128), earthMat);
      earthMeshRef = spinMesh;
      tiltGroup.add(spinMesh);

      // Attach ALL 239 real 50m country borders + dynamic gold highlight + capital pins!
      buildEarthCountriesOverlay(spinMesh, b.radius);

      // Real 4K NASA MODIS Satellite Cloud Deck (day/night shaded with warm sunset tint!)
      earthCloudUniforms = {
        uCloudMap: { value: eTex.cloudMap },
        uSunPos: { value: new THREE.Vector3(0, 0, 0) },
        uDayOverride: { value: 0.0 },
      };
      earthCloudsMesh = new THREE.Mesh(
        new THREE.SphereGeometry(b.radius * 1.013, 96, 96),
        new THREE.ShaderMaterial({
          uniforms: earthCloudUniforms,
          vertexShader: `
            varying vec2 vUv;
            varying vec3 vWorldNormal;
            varying vec3 vWorldPos;
            void main() {
              vUv = uv;
              vec4 wp = modelMatrix * vec4(position, 1.0);
              vWorldPos = wp.xyz;
              vWorldNormal = normalize(mat3(modelMatrix) * normal);
              gl_Position = projectionMatrix * viewMatrix * wp;
            }
          `,
          fragmentShader: `
            uniform sampler2D uCloudMap;
            uniform vec3 uSunPos;
            uniform float uDayOverride;
            varying vec2 vUv;
            varying vec3 vWorldNormal;
            varying vec3 vWorldPos;
            void main() {
              float c = texture2D(uCloudMap, vUv).r;
              if (c < 0.08) discard;
              vec3 N = normalize(vWorldNormal);
              vec3 L = normalize(uSunPos - vWorldPos);
              float ndotl = dot(N, L);
              float realLight = 0.07 + smoothstep(-0.15, 0.35, ndotl) * 0.96;
              float light = mix(realLight, 0.92, uDayOverride);
              float dusk = exp(-pow(ndotl * 6.0, 2.0)) * 0.34 * (1.0 - uDayOverride);
              vec3 col = vec3(0.96, 0.98, 1.0) * light + vec3(0.96, 0.50, 0.22) * dusk;
              gl_FragColor = vec4(col, c * 0.72);
            }
          `,
          transparent: true,
          depthWrite: false,
        })
      );
      tiltGroup.add(earthCloudsMesh);

      // Animated Polar Aurora Borealis & Australis + Physically-Based Sunlit Rayleigh/Mie Halo + Live 3D ISS!
      tiltGroup.add(createEarthAurora(b.radius));
      tiltGroup.add(createAtmosphereHalo(b.radius, 0x38bdf8, 3.0, 0.85, 0xff6b2b, true));
      root.add(createISSModel(b.radius));

      const moonOrbitGeo = new THREE.RingGeometry(MOON_ORBIT_R - 0.018, MOON_ORBIT_R + 0.018, 128);
      const moonOrbitMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.20, side: THREE.DoubleSide });
      const moonOrbitLine = new THREE.Mesh(moonOrbitGeo, moonOrbitMat);
      moonOrbitLine.rotation.x = Math.PI / 2;
      root.add(moonOrbitLine);
    } else {
      // True 4K NASA Spacecraft Maps for Mercury, Venus, Moon, Mars, Jupiter, Saturn, Uranus, Neptune!
      const pTex = Tex.createPlanetMap(b.id);
      const matOpts = {
        map: pTex.map,
        roughness: b.id === "venus" || b.id === "jupiter" || b.id === "saturn" ? 0.78 : 0.91,
        metalness: 0.03,
      };
      if (pTex.bumpMap) {
        matOpts.bumpMap = pTex.bumpMap;
        matOpts.bumpScale = b.id === "mars" ? 0.056 : b.id === "moon" ? 0.048 : 0.042;
      }
      const segs = b.id === "mars" || b.id === "jupiter" || b.id === "saturn" ? 96 : 80;
      spinMesh = new THREE.Mesh(new THREE.SphereGeometry(b.radius, segs, segs), new THREE.MeshStandardMaterial(matOpts));
      tiltGroup.add(spinMesh);

      if (b.id === "venus") {
        if (pTex.cloudMap) {
          venusCloudsMesh = new THREE.Mesh(
            new THREE.SphereGeometry(b.radius * 1.016, 80, 80),
            new THREE.MeshStandardMaterial({
              map: pTex.cloudMap,
              transparent: true,
              opacity: 0.86,
              roughness: 0.84,
              depthWrite: false,
            })
          );
          tiltGroup.add(venusCloudsMesh);
        }
        tiltGroup.add(createAtmosphereHalo(b.radius, 0xfbbf24, 2.7, 0.52));
      }

      if (b.id === "mars") {
        tiltGroup.add(createAtmosphereHalo(b.radius, 0xfb923c, 3.5, 0.34));
        // Phobos & Deimos (irregular rocky Martian moons!)
        [
          { r: b.radius * 1.95, size: 0.075, speed: 1.4, phase: 0.8, tilt: 0.06 },
          { r: b.radius * 2.85, size: 0.048, speed: 0.65, phase: 3.2, tilt: -0.1 },
        ].forEach((mm) => {
          const m = new THREE.Mesh(
            makeIrregularRockGeo(mm.size),
            new THREE.MeshStandardMaterial({ color: 0x8f7d6e, roughness: 0.96 })
          );
          root.add(m);
          marsMoons.push({ mesh: m, ...mm });
        });
      }

      if (b.id === "neptune") {
        tiltGroup.add(createAtmosphereHalo(b.radius, 0x60a5fa, 3.0, 0.52));
        tritonMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 20, 20),
          new THREE.MeshStandardMaterial({ map: Tex.createMoonTexture("europa"), color: 0xd9c8cc, roughness: 0.88 })
        );
        root.add(tritonMesh);
      }

      if (b.id === "uranus") {
        tiltGroup.add(createAtmosphereHalo(b.radius, 0x7dd3fc, 3.2, 0.42));
        tiltGroup.add(createShadowRing(b.radius * 1.44, b.radius * 2.02, Tex.createRingTexture(false), b.radius, false));
      }

      if (b.id === "saturn") {
        tiltGroup.add(createShadowRing(b.radius * 1.26, b.radius * 2.48, Tex.createRingTexture(true), b.radius, true));
        // Titan (with golden haze halo), Enceladus (icy bright), Rhea!
        const titanHolder = new THREE.Group();
        titanHolder.add(
          new THREE.Mesh(
            new THREE.SphereGeometry(0.32, 28, 28),
            new THREE.MeshStandardMaterial({ map: Tex.createMoonTexture("titan"), roughness: 0.84 })
          )
        );
        titanHolder.add(createAtmosphereHalo(0.32, 0xf59e0b, 2.4, 0.58));
        root.add(titanHolder);
        saturnMoons.push({ mesh: titanHolder, r: 9.8, speed: 0.28, phase: 1.2, inc: 0.4 });

        const enc = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 20, 20),
          new THREE.MeshStandardMaterial({ map: Tex.createMoonTexture("enceladus"), roughness: 0.65 })
        );
        root.add(enc);
        saturnMoons.push({ mesh: enc, r: 7.4, speed: 0.82, phase: 3.8, inc: 0.12 });

        const rhea = new THREE.Mesh(
          new THREE.SphereGeometry(0.19, 20, 20),
          new THREE.MeshStandardMaterial({ map: Tex.createMoonTexture("ganymede"), roughness: 0.90 })
        );
        root.add(rhea);
        saturnMoons.push({ mesh: rhea, r: 8.6, speed: 0.50, phase: 5.1, inc: -0.22 });
      }

      if (b.id === "jupiter") {
        // Subtle gossamer ring around Jupiter
        const jRingGeo = new THREE.RingGeometry(b.radius * 1.25, b.radius * 1.56, 96);
        const jRingMat = new THREE.MeshBasicMaterial({
          color: 0xc2b29c,
          transparent: true,
          opacity: 0.08,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const jRing = new THREE.Mesh(jRingGeo, jRingMat);
        jRing.rotation.x = Math.PI / 2;
        tiltGroup.add(jRing);

        // Textured Galilean Moons: Io, Europa, Ganymede, Callisto!
        const jSpecs = [
          { kind: "io", r: 5.5, size: 0.23, speed: 1.65, phase: 0.4 },
          { kind: "europa", r: 6.5, size: 0.20, speed: 1.08, phase: 2.1 },
          { kind: "ganymede", r: 7.7, size: 0.30, speed: 0.68, phase: 4.0 },
          { kind: "callisto", r: 9.1, size: 0.26, speed: 0.40, phase: 5.5 },
        ];
        jSpecs.forEach((jm) => {
          const m = new THREE.Mesh(
            new THREE.SphereGeometry(jm.size, 24, 24),
            new THREE.MeshStandardMaterial({ map: Tex.createMoonTexture(jm.kind), roughness: 0.84 })
          );
          root.add(m);
          jupiterMoons.push({ mesh: m, ...jm });
        });
      }
    }

    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(b.id === "moon" ? 1.15 : Math.max(b.radius * 1.75, 2.5), 16, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitSphere.userData.bodyId = b.id;
    root.add(hitSphere);
    pickMeshes.push(hitSphere);

    scene.add(root);
    bodyNodes.set(b.id, { meta: b, root, tiltGroup, spinMesh, hitSphere, astroPos: null });

    if (b.id !== "sun" && b.id !== "moon") {
      const segs = 240;
      const pts = sampleOrbitCurve(b.id, initialSimTime, segs);
      const posArr = new Float32Array(segs * 3);
      const colArr = new Float32Array(segs * 3);
      const baseCol = new THREE.Color(b.color);
      for (let i = 0; i < segs; i++) {
        posArr[i * 3] = pts[i].x;
        posArr[i * 3 + 1] = pts[i].y;
        posArr[i * 3 + 2] = pts[i].z;
        const trail = 0.26 + 0.74 * Math.pow(i / segs, 1.4);
        colArr[i * 3] = baseCol.r * trail;
        colArr[i * 3 + 1] = baseCol.g * trail;
        colArr[i * 3 + 2] = baseCol.b * trail;
      }
      const oGeo = new THREE.BufferGeometry();
      oGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
      oGeo.setAttribute("color", new THREE.BufferAttribute(colArr, 3));
      const oMat = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      });
      const oLine = new THREE.LineLoop(oGeo, oMat);
      orbitGroup.add(oLine);
      orbitLines.set(b.id, oLine);
    }
  });

  // Populate Compact Collapsible Celestial Selector Drawer + Clickable 3D System Orbital Callouts
  const systemLabelEls = new Map();
  let pickerSelectedId = "earth";
  let pickerOpen = false;

  function setPlanetPickerOpen(open) {
    if (!planetPicker || !planetChevronBtn) return;
    pickerOpen = Boolean(open);
    planetPicker.classList.toggle("is-open", pickerOpen);
    planetChevronBtn.setAttribute("aria-expanded", String(pickerOpen));
    planetNav.setAttribute("aria-hidden", String(!pickerOpen));
    if (pickerOpen) {
      if (AudioFX) AudioFX.playHover();
      if (window.gsap) {
        gsap.fromTo(
          planetNav.querySelectorAll(".body-btn"),
          { opacity: 0, y: 7 },
          { opacity: 1, y: 0, duration: 0.24, stagger: 0.022, ease: "power2.out", clearProps: "transform" }
        );
      }
    }
  }

  function updateCompactPlanetDisplay(bodyId) {
    const meta = BODIES.find((b) => b.id === bodyId) || BODIES.find((b) => b.id === "earth");
    if (!meta) return;
    pickerSelectedId = meta.id;
    if (planetCurrentSwatch) {
      planetCurrentSwatch.style.background = meta.color;
      planetCurrentSwatch.style.color = meta.color;
    }
    if (planetCurrentCode) planetCurrentCode.textContent = meta.designation;
    if (planetCurrentName) {
      planetCurrentName.textContent = meta.name;
      if (window.gsap) {
        gsap.fromTo(planetCurrentName, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" });
      }
    }
  }

  if (planetChevronBtn) {
    planetChevronBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setPlanetPickerOpen(!pickerOpen);
    });
  }

  if (planetCurrentBtn) {
    planetCurrentBtn.addEventListener("click", () => {
      setPlanetPickerOpen(false);
      focusBody(pickerSelectedId);
    });
  }

  document.addEventListener("click", (e) => {
    if (pickerOpen && planetPicker && !planetPicker.contains(e.target)) {
      setPlanetPickerOpen(false);
    }
  });

  BODIES.forEach((b) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "body-btn";
    btn.dataset.bodyId = b.id;
    btn.innerHTML = `<span class="body-btn-left"><span class="body-swatch" style="background:${b.color};"></span><span>${b.name}</span></span><span class="body-btn-code">${b.designation}</span>`;
    btn.addEventListener("click", () => {
      setPlanetPickerOpen(false);
      focusBody(b.id);
    });
    btn.addEventListener("mouseenter", () => { if (AudioFX) AudioFX.playHover(); });
    planetNav.appendChild(btn);

    if (systemLabelsEl && b.id !== "sun" && b.id !== "moon") {
      const tag = document.createElement("button");
      tag.type = "button";
      tag.className = "sys-tag";
      tag.dataset.bodyId = b.id;
      tag.innerHTML = `<span class="sys-tag-dot" style="background:${b.color};"></span><span class="sys-tag-name">${b.name.toUpperCase()}</span><span class="sys-tag-au"></span>`;
      tag.addEventListener("click", () => focusBody(b.id));
      tag.addEventListener("mouseenter", () => { if (AudioFX) AudioFX.playHover(); });
      systemLabelsEl.appendChild(tag);
      systemLabelEls.set(b.id, { el: tag, auEl: tag.querySelector(".sys-tag-au") });
    }
  });
  updateCompactPlanetDisplay("earth");

  // Add subtle non-intrusive callout for Halley's Comet in System Overview
  let halleyTagEl = null;
  if (systemLabelsEl) {
    halleyTagEl = document.createElement("div");
    halleyTagEl.className = "sys-tag";
    halleyTagEl.style.pointerEvents = "none";
    halleyTagEl.innerHTML = `<span class="sys-tag-dot" style="background:#38bdf8;"></span><span class="sys-tag-name">КОМЕТА ГАЛЛЕЯ</span><span class="sys-tag-au">1P</span>`;
    systemLabelsEl.appendChild(halleyTagEl);
  }

  // ========================================================================
  // SEARCHABLE & CONTINENT-FILTERABLE 239-COUNTRY DIRECTORY
  // ========================================================================
  let activeContinent = "all";

  function renderCountriesGrid(query = "") {
    const q = query.trim().toLowerCase();
    const list = COUNTRIES.filter((c) => {
      if (activeContinent !== "all" && c.continent !== activeContinent) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q)
      );
    });

    countriesCountEl.textContent =
      q || activeContinent !== "all"
        ? `${list.length} из ${COUNTRIES.length}`
        : `${COUNTRIES.length} стран · клик по глобусу`;

    const frag = document.createDocumentFragment();
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `country-chip${c.id === selectedCountryId ? " is-active" : ""}`;
      btn.dataset.countryId = c.id;
      btn.innerHTML = `<span class="country-iso">${c.code}</span><span class="country-name-trunc">${c.name}</span>`;
      btn.addEventListener("click", () => selectCountry(c.id));
      frag.appendChild(btn);
    }
    countriesGridEl.innerHTML = "";
    countriesGridEl.appendChild(frag);
  }

  countrySearchInput.addEventListener("input", (e) => renderCountriesGrid(e.target.value));

  if (continentTabsEl) {
    continentTabsEl.querySelectorAll(".cont-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        activeContinent = tab.dataset.cont || "all";
        continentTabsEl.querySelectorAll(".cont-tab").forEach((t) => t.classList.toggle("is-active", t === tab));
        renderCountriesGrid(countrySearchInput.value);
      });
    });
  }

  // ========================================================================
  // KINETIC HUD EFFECTS (HEADER SCAN SWEEP + MONOSPACE TELEMETRY DECODE)
  // ========================================================================
  let scrambleTimer = null;
  function scrambleDecode(el, finalText) {
    if (!el) return;
    if (scrambleTimer) clearInterval(scrambleTimer);
    const glyphs = "0123456789ABCDEFX-";
    let step = 0;
    const total = 8;
    scrambleTimer = setInterval(() => {
      step += 1;
      if (step >= total) {
        clearInterval(scrambleTimer);
        scrambleTimer = null;
        el.textContent = finalText;
        return;
      }
      const locked = Math.floor((step / total) * finalText.length);
      let out = finalText.slice(0, locked);
      for (let i = locked; i < finalText.length; i++) {
        out += finalText[i] === "-" || finalText[i] === " " ? finalText[i] : glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      el.textContent = out;
    }, 26);
  }

  function triggerDossierScan() {
    if (!dossierScanline) return;
    dossierScanline.classList.remove("is-sweeping");
    void dossierScanline.offsetWidth;
    dossierScanline.classList.add("is-sweeping");
  }

  // ========================================================================
  // INTERACTIVE CURATED FACTS CONTROLLER
  // ========================================================================
  let activeFactIdx = 0;
  let activeFactsList = [];

  function renderFact(animateChange = true, dir = 1) {
    if (!activeFactsList || activeFactsList.length === 0) return;
    const total = activeFactsList.length;
    activeFactIdx = ((activeFactIdx % total) + total) % total;

    factsCounter.textContent = `${String(activeFactIdx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    factProgressEl.innerHTML = "";
    factProgressEl.style.gridTemplateColumns = `repeat(${total}, minmax(0, 1fr))`;
    activeFactsList.forEach((_, idx) => {
      const seg = document.createElement("span");
      seg.className = `fact-seg${idx === activeFactIdx ? " is-active" : ""}`;
      factProgressEl.appendChild(seg);
    });

    if (animateChange && window.gsap) {
      gsap.killTweensOf(factTextEl);
      gsap.fromTo(
        factTextEl,
        { opacity: 0, x: dir * 14 },
        {
          opacity: 1,
          x: 0,
          duration: 0.28,
          ease: "power2.out",
          onStart: () => {
            factTextEl.textContent = activeFactsList[activeFactIdx];
          },
        }
      );
    } else {
      factTextEl.textContent = activeFactsList[activeFactIdx];
    }
  }

  btnFactPrev.addEventListener("click", () => {
    activeFactIdx -= 1;
    renderFact(true, -1);
    if (AudioFX) AudioFX.playHover();
  });
  btnFactNext.addEventListener("click", () => {
    activeFactIdx += 1;
    renderFact(true, 1);
    if (AudioFX) AudioFX.playHover();
  });

  // ========================================================================
  // INERTIAL 360° SPHERICAL CAMERA RIG + GSAP PLANET & COUNTRY FLY-TO
  // ========================================================================
  const camState = {
    theta: 0.65,
    phi: 1.02,
    radius: 175,
    targetX: 0,
    targetY: 0,
    targetZ: 0,
    dTheta: 0.65,
    dPhi: 1.02,
    dRadius: 175,
    minRadius: 16,
    maxRadius: 480,
  };

  let focusedId = null;
  let hoveredId = null;
  let selectedCountryId = null;
  let hoveredCountryId = null;
  let lastAppliedHoverCid = null;
  let lastAppliedSelectedCid = null;
  let isTransitioning = false;
  let camTween = null;

  function updatePlanetNavActive() {
    planetNav.querySelectorAll(".body-btn").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.bodyId === focusedId);
    });
    if (focusedId) updateCompactPlanetDisplay(focusedId);
  }

  function updateCountryOverlayVisuals(timeSec) {
    // 1. Update selected country HDR gold border + 3D holographic elevation curtain & tactical capital marker
    if (selectedCountryId !== lastAppliedSelectedCid) {
      lastAppliedSelectedCid = selectedCountryId;
      if (selectedCountryId) {
        const meta = COUNTRIES_BY_ID.get(selectedCountryId);
        selectedBorderLine.geometry = getCountryHighlightGeo(selectedCountryId, EARTH_RADIUS_CONST);
        selectedBorderLine.visible = true;
        if (selectedCurtainMesh) {
          selectedCurtainMesh.geometry = getCountryCurtainGeo(selectedCountryId, EARTH_RADIUS_CONST);
          selectedCurtainMesh.visible = true;
        }
        if (meta) {
          positionMarkerOnCountry(activePinGroup, meta, EARTH_RADIUS_CONST);
          activePinGroup.visible = true;
        }
      } else {
        selectedBorderLine.visible = false;
        if (selectedCurtainMesh) selectedCurtainMesh.visible = false;
        activePinGroup.visible = false;
      }
    }

    // 2. Update hovered country amber border & hover capital pin
    const effHover = hoveredCountryId && hoveredCountryId !== selectedCountryId ? hoveredCountryId : null;
    if (effHover !== lastAppliedHoverCid) {
      lastAppliedHoverCid = effHover;
      if (effHover) {
        const meta = COUNTRIES_BY_ID.get(effHover);
        hoveredBorderLine.geometry = getCountryHighlightGeo(effHover, EARTH_RADIUS_CONST);
        hoveredBorderLine.visible = true;
        if (meta) {
          positionMarkerOnCountry(hoverPinGroup, meta, EARTH_RADIUS_CONST);
          hoverPinGroup.visible = true;
        }
      } else {
        hoveredBorderLine.visible = false;
        hoverPinGroup.visible = false;
      }
    }

    // 3. Subtle pulse on active capital target marker
    if (activePinGroup && activePinGroup.visible && activePinRefs) {
      const pulse = 1 + 0.12 * Math.sin(timeSec * 3.8);
      activePinRefs.ring.scale.setScalar(pulse);
      activePinRefs.outer.scale.setScalar(1.16 - 0.12 * Math.sin(timeSec * 3.8));
    }
  }

  function formatCoords(lat, lon) {
    const latStr = `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? "N" : "S"}`;
    const lonStr = `${Math.abs(lon).toFixed(1)}°${lon >= 0 ? "E" : "W"}`;
    return `${latStr} ${lonStr}`;
  }

  const CAPITAL_UTC_OFFSETS = {
    ru: 3, us: -5, ca: -5, br: -3, au: 10, mx: -6, id: 7, cn: 8, in: 5.5,
  };

  function getCountryUtcOffsetHours(country) {
    if (!country) return 0;
    if (CAPITAL_UTC_OFFSETS[country.id] !== undefined) return CAPITAL_UTC_OFFSETS[country.id];
    const tz = country.tz || "";
    const m = tz.match(/^UTC([+−-])(\d+)(?::(\d+))?$/);
    if (m) {
      const sign = m[1] === "+" ? 1 : -1;
      const hrs = parseInt(m[2], 10) + (m[3] ? parseInt(m[3], 10) / 60 : 0);
      return sign * hrs;
    }
    return Math.round((country.lon || 0) / 15);
  }

  function refreshCountryLocalClock() {
    if (!selectedCountryId || !countryLocalTimeEl || !countrySolarPhaseEl) return;
    const country = COUNTRIES_BY_ID.get(selectedCountryId);
    const earthNode = bodyNodes.get("earth");
    if (!country || !earthNode) return;

    const offsetHrs = getCountryUtcOffsetHours(country);
    const localMs = simTimeMs + offsetHrs * 3600 * 1000;
    const d = new Date(localMs);
    const hh = String(d.getUTCHours()).padStart(2, "0");
    const mm = String(d.getUTCMinutes()).padStart(2, "0");
    const ss = String(d.getUTCSeconds()).padStart(2, "0");
    const offSign = offsetHrs >= 0 ? "+" : "−";
    const absOff = Math.abs(offsetHrs);
    const offFmt = Number.isInteger(absOff) ? String(absOff) : `${Math.floor(absOff)}:${String(Math.round((absOff % 1) * 60)).padStart(2, "0")}`;
    countryLocalTimeEl.textContent = `${hh}:${mm}:${ss}  UTC${offSign}${offFmt}`;

    // Compute exact physical solar altitude at the capital on the live 3D Earth!
    earthNode.root.updateMatrixWorld(true);
    const localDir = latLonToSphereVec(country.lat, country.lon, 1.0);
    const worldPos = localDir.clone().applyMatrix4(earthNode.spinMesh.matrixWorld);
    const worldNormal = worldPos.sub(earthNode.root.position).normalize();
    const toSun = earthNode.root.position.clone().negate().normalize();
    const ndotl = worldNormal.dot(toSun);

    countrySolarPhaseEl.classList.remove("is-day", "is-dusk", "is-night");
    if (ndotl > 0.08) {
      countrySolarPhaseEl.textContent = "ДЕНЬ";
      countrySolarPhaseEl.classList.add("is-day");
    } else if (ndotl > -0.14) {
      countrySolarPhaseEl.textContent = "СУМЕРКИ";
      countrySolarPhaseEl.classList.add("is-dusk");
    } else {
      countrySolarPhaseEl.textContent = "НОЧЬ";
      countrySolarPhaseEl.classList.add("is-night");
    }
  }

  function populatePlanetDossier(meta) {
    selectedCountryId = null;
    btnBackEarth.classList.add("is-hidden");
    if (countryLiveStrip) countryLiveStrip.classList.add("is-collapsed");
    telemetrySection.classList.remove("is-collapsed");
    earthCountriesSection.classList.toggle("is-collapsed", meta.id !== "earth");
    atmoRow.classList.remove("is-collapsed");

    scrambleDecode(panelCode, meta.designation);
    panelTitle.textContent = meta.name;
    panelType.textContent = meta.type;
    panelLead.textContent = meta.summary;
    triggerDossierScan();

    specsHeading.textContent = "Параметры";
    specRatio.textContent = meta.specs.earthRatio;
    specLbl1.textContent = "Диаметр";
    specLbl2.textContent = "Гравитация";
    specLbl3.textContent = "Температура";
    specLbl4.textContent = "Сутки";
    specLbl5.textContent = "Год";
    specLbl6.textContent = "Спутники";
    atmoLbl.textContent = "Атмосфера";

    specDiameter.textContent = meta.specs.diameter;
    specGravity.textContent = meta.specs.gravity;
    specTemp.textContent = meta.specs.temp;
    specDay.textContent = meta.specs.day;
    specYear.textContent = meta.specs.year;
    specMoons.textContent = meta.specs.moons;
    specAtmo.textContent = meta.specs.atmosphere;

    if (meta.id === "earth") {
      countrySearchInput.value = "";
      activeContinent = "all";
      if (continentTabsEl) {
        continentTabsEl.querySelectorAll(".cont-tab").forEach((t) => t.classList.toggle("is-active", t.dataset.cont === "all"));
      }
      renderCountriesGrid("");
    }

    activeFactsList = meta.facts;
    activeFactIdx = 0;
    renderFact(false);

    if (window.gsap) {
      gsap.fromTo(
        ".dossier-panel .data-row, .dossier-panel .spec-item",
        { opacity: 0, y: 5 },
        { opacity: 1, y: 0, duration: 0.25, stagger: 0.018, ease: "power2.out", clearProps: "transform" }
      );
    }
  }

  function populateCountryDossier(country) {
    btnBackEarth.classList.remove("is-hidden");
    if (countryLiveStrip) countryLiveStrip.classList.remove("is-collapsed");
    telemetrySection.classList.add("is-collapsed");
    earthCountriesSection.classList.add("is-collapsed");
    atmoRow.classList.remove("is-collapsed");

    scrambleDecode(panelCode, `EARTH-${country.code}`);
    panelTitle.textContent = country.name;
    panelType.textContent = country.region;
    panelLead.textContent = country.summary;
    triggerDossierScan();

    specsHeading.textContent = "Данные государства";
    specRatio.textContent = formatCoords(country.lat, country.lon);
    specLbl1.textContent = "Столица";
    specLbl2.textContent = "Население";
    specLbl3.textContent = "Площадь";
    specLbl4.textContent = "Часовой пояс";
    specLbl5.textContent = "Регион";
    specLbl6.textContent = "ISO-код";
    atmoLbl.textContent = "Язык";

    specDiameter.textContent = country.capital;
    specGravity.textContent = country.population;
    specTemp.textContent = country.area;
    specDay.textContent = country.tz;
    specYear.textContent = country.region;
    specMoons.textContent = country.code;
    specAtmo.textContent = country.lang;

    activeFactsList = country.facts;
    activeFactIdx = 0;
    renderFact(false);

    if (window.gsap) {
      gsap.fromTo(
        ".dossier-panel .spec-item, .dossier-panel .atmo-row",
        { opacity: 0, y: 5 },
        { opacity: 1, y: 0, duration: 0.25, stagger: 0.022, ease: "power2.out", clearProps: "transform" }
      );
    }
  }

  function selectCountry(countryId) {
    const country = COUNTRIES_BY_ID.get(countryId);
    const earthNode = bodyNodes.get("earth");
    if (!country || !earthNode) return;

    if (focusedId !== "earth") {
      focusedId = "earth";
      updatePlanetNavActive();
      btnBackSystem.classList.remove("is-hidden");
      btnToggleDaylight.classList.remove("is-hidden");
      btnToggleClouds.classList.remove("is-hidden");
      btnToggleBorders.classList.remove("is-hidden");
      if (systemLabelsEl) systemLabelsEl.classList.add("is-hidden");
      if (countriesGroup) countriesGroup.visible = true;
      if (issOrbitGroup) issOrbitGroup.visible = true;
    }

    selectedCountryId = countryId;
    populateCountryDossier(country);
    refreshCountryLocalClock();
    planetPanel.classList.remove("is-hidden");
    if (AudioFX) { AudioFX.playSelect(false); AudioFX.playWarp(0.95); }

    if (earthDayNightUniforms && window.gsap) {
      gsap.to(earthDayNightUniforms.uInspectBoost, { value: 0.44, duration: 0.6 });
    }

    // Compute exact world-space surface direction of this country's capital on the tilted spinning Earth!
    earthNode.root.updateMatrixWorld(true);
    const earthPos = earthNode.root.position;
    const localPin = latLonToSphereVec(country.lat, country.lon, EARTH_RADIUS_CONST);
    const worldPin = localPin.clone().applyMatrix4(earthNode.spinMesh.matrixWorld);
    const dir = worldPin.sub(earthPos).normalize();

    const targetPhi = Math.max(0.20, Math.min(Math.PI - 0.20, Math.acos(Math.max(-0.98, Math.min(0.98, dir.y)))));
    const rawTheta = Math.atan2(dir.x, dir.z);

    let deltaTheta = rawTheta - camState.theta;
    while (deltaTheta > Math.PI) deltaTheta -= Math.PI * 2;
    while (deltaTheta < -Math.PI) deltaTheta += Math.PI * 2;
    const goalTheta = camState.theta + deltaTheta;

    camState.minRadius = 2.28;
    camState.maxRadius = 36;

    // Adaptive framing distance based on real geographic span of the nation!
    const sp = country.span || 10;
    const goalDist =
      sp < 2.2 ? 2.68 :
      sp < 7.5 ? 3.25 :
      sp < 18  ? 3.80 :
      sp < 40  ? 4.35 : 4.92;

    if (camTween) camTween.kill();
    isTransitioning = true;

    camTween = gsap.to(camState, {
      duration: 1.15,
      ease: "power3.inOut",
      theta: goalTheta,
      dTheta: goalTheta,
      phi: targetPhi,
      dPhi: targetPhi,
      radius: goalDist,
      dRadius: goalDist,
      targetX: earthPos.x,
      targetY: earthPos.y,
      targetZ: earthPos.z,
      onUpdate: () => {
        const livePos = earthNode.root.position;
        camState.targetX += (livePos.x - camState.targetX) * 0.35;
        camState.targetY += (livePos.y - camState.targetY) * 0.35;
        camState.targetZ += (livePos.z - camState.targetZ) * 0.35;
      },
      onComplete: () => {
        isTransitioning = false;
      },
    });
  }

  function returnToEarthFromCountry() {
    const earthNode = bodyNodes.get("earth");
    if (!earthNode) return;
    selectedCountryId = null;
    populatePlanetDossier(earthNode.meta);
    refreshFocusedTelemetry();

    if (earthDayNightUniforms && window.gsap) {
      gsap.to(earthDayNightUniforms.uInspectBoost, { value: 0.22, duration: 0.5 });
    }
    if (camTween) camTween.kill();
    isTransitioning = true;
    camTween = gsap.to(camState, {
      duration: 0.9,
      ease: "power2.inOut",
      radius: earthNode.meta.focusDist,
      dRadius: earthNode.meta.focusDist,
      onComplete: () => {
        isTransitioning = false;
      },
    });
  }

  function focusBody(id) {
    const node = bodyNodes.get(id);
    if (!node) return;

    focusedId = id;
    selectedCountryId = null;
    hoveredCountryId = null;
    updatePlanetNavActive();
    btnBackSystem.classList.remove("is-hidden");

    const isEarth = id === "earth";
    btnToggleDaylight.classList.toggle("is-hidden", !isEarth);
    btnToggleClouds.classList.toggle("is-hidden", !isEarth);
    btnToggleBorders.classList.toggle("is-hidden", !isEarth);
    if (systemLabelsEl) systemLabelsEl.classList.add("is-hidden");
    if (countriesGroup) countriesGroup.visible = isEarth;
    if (issOrbitGroup) issOrbitGroup.visible = isEarth;
    if (worldBordersLine) worldBordersLine.visible = isEarth && bordersEnabled;
    if (AudioFX) { AudioFX.playSelect(true); AudioFX.playWarp(1.25); AudioFX.setFocusMode(true); }
    if (earthDayNightUniforms && window.gsap) {
      gsap.to(earthDayNightUniforms.uInspectBoost, { value: isEarth ? 0.22 : 0.0, duration: 0.6 });
    }

    const pos = node.root.position;
    const sunAngle = id === "sun" ? camState.dTheta + 0.45 : Math.atan2(-pos.x, -pos.z) + 0.62;
    const goalPhi = id === "saturn" ? 1.18 : 1.28;
    const goalRadius = node.meta.focusDist;

    camState.minRadius = isEarth ? 2.28 : Math.max(node.meta.radius * 1.38, 1.15);
    camState.maxRadius = id === "sun" ? 260 : Math.max(node.meta.radius * 18, 36);

    if (camTween) camTween.kill();
    isTransitioning = true;

    let deltaTheta = sunAngle - camState.theta;
    while (deltaTheta > Math.PI) deltaTheta -= Math.PI * 2;
    while (deltaTheta < -Math.PI) deltaTheta += Math.PI * 2;
    const targetTheta = camState.theta + deltaTheta;

    camTween = gsap.to(camState, {
      duration: 1.35,
      ease: "power3.inOut",
      theta: targetTheta,
      dTheta: targetTheta,
      phi: goalPhi,
      dPhi: goalPhi,
      radius: goalRadius,
      dRadius: goalRadius,
      targetX: pos.x,
      targetY: pos.y,
      targetZ: pos.z,
      onUpdate: () => {
        const livePos = node.root.position;
        camState.targetX += (livePos.x - camState.targetX) * 0.25;
        camState.targetY += (livePos.y - camState.targetY) * 0.25;
        camState.targetZ += (livePos.z - camState.targetZ) * 0.25;
      },
      onComplete: () => {
        isTransitioning = false;
      },
    });

    populatePlanetDossier(node.meta);
    planetPanel.classList.remove("is-hidden");
    refreshFocusedTelemetry();
    highlightOrbits();
  }

  function returnToSystem() {
    if (!focusedId) return;
    focusedId = null;
    selectedCountryId = null;
    hoveredCountryId = null;
    updatePlanetNavActive();
    btnBackSystem.classList.add("is-hidden");
    btnToggleDaylight.classList.add("is-hidden");
    btnToggleClouds.classList.add("is-hidden");
    btnToggleBorders.classList.add("is-hidden");
    if (systemLabelsEl) systemLabelsEl.classList.remove("is-hidden");
    planetPanel.classList.add("is-hidden");
    if (countriesGroup) countriesGroup.visible = false;
    if (issOrbitGroup) issOrbitGroup.visible = false;
    if (AudioFX) { AudioFX.playWarp(1.1); AudioFX.setFocusMode(false); }
    if (earthDayNightUniforms && window.gsap) {
      gsap.to(earthDayNightUniforms.uInspectBoost, { value: 0.0, duration: 0.6 });
    }
    camState.minRadius = 16;
    camState.maxRadius = 480;

    if (camTween) camTween.kill();
    isTransitioning = true;

    camTween = gsap.to(camState, {
      duration: 1.3,
      ease: "power3.inOut",
      phi: 0.98,
      dPhi: 0.98,
      radius: 175,
      dRadius: 175,
      targetX: 0,
      targetY: 0,
      targetZ: 0,
      onComplete: () => {
        isTransitioning = false;
      },
    });
    highlightOrbits();
  }

  function highlightOrbits() {
    orbitLines.forEach((line, id) => {
      const isFocus = id === focusedId || (focusedId === "moon" && id === "earth");
      const isHover = id === hoveredId;
      line.material.opacity = isFocus ? 0.92 : isHover ? 0.72 : focusedId ? 0.14 : 0.34;
    });
  }

  btnBackSystem.addEventListener("click", returnToSystem);
  btnBackEarth.addEventListener("click", returnToEarthFromCountry);
  btnClosePanel.addEventListener("click", () => {
    if (selectedCountryId) returnToEarthFromCountry();
    else returnToSystem();
  });

  btnToggleOrbits.addEventListener("click", () => {
    orbitGroup.visible = !orbitGroup.visible;
    btnToggleOrbits.classList.toggle("is-active", orbitGroup.visible);
    btnToggleOrbits.setAttribute("aria-pressed", String(orbitGroup.visible));
  });

  btnToggleClouds.addEventListener("click", () => {
    if (!earthCloudsMesh) return;
    earthCloudsMesh.visible = !earthCloudsMesh.visible;
    if (earthDayNightUniforms) earthDayNightUniforms.uCloudShadowOn.value = earthCloudsMesh.visible ? 1.0 : 0.0;
    btnToggleClouds.classList.toggle("is-active", earthCloudsMesh.visible);
    btnToggleClouds.setAttribute("aria-pressed", String(earthCloudsMesh.visible));
  });

  btnToggleBorders.addEventListener("click", () => {
    bordersEnabled = !bordersEnabled;
    if (worldBordersLine) worldBordersLine.visible = bordersEnabled && focusedId === "earth";
    btnToggleBorders.classList.toggle("is-active", bordersEnabled);
    btnToggleBorders.setAttribute("aria-pressed", String(bordersEnabled));
    if (AudioFX) AudioFX.playHover();
  });

  if (btnToggleDaylight) {
    btnToggleDaylight.addEventListener("click", () => {
      daylightOverride = !daylightOverride;
      btnToggleDaylight.classList.toggle("is-active", daylightOverride);
      btnToggleDaylight.setAttribute("aria-pressed", String(daylightOverride));
      const targetVal = daylightOverride ? 1.0 : 0.0;
      if (window.gsap) {
        if (earthDayNightUniforms) gsap.to(earthDayNightUniforms.uDayOverride, { value: targetVal, duration: 0.65, ease: "power2.inOut" });
        if (earthCloudUniforms) gsap.to(earthCloudUniforms.uDayOverride, { value: targetVal, duration: 0.65, ease: "power2.inOut" });
        if (earthAtmoUniforms) gsap.to(earthAtmoUniforms.uDayOverride, { value: targetVal, duration: 0.65, ease: "power2.inOut" });
        if (earthAuroraUniforms) gsap.to(earthAuroraUniforms.uDayOverride, { value: targetVal, duration: 0.65, ease: "power2.inOut" });
      } else {
        if (earthDayNightUniforms) earthDayNightUniforms.uDayOverride.value = targetVal;
        if (earthCloudUniforms) earthCloudUniforms.uDayOverride.value = targetVal;
        if (earthAtmoUniforms) earthAtmoUniforms.uDayOverride.value = targetVal;
        if (earthAuroraUniforms) earthAuroraUniforms.uDayOverride.value = targetVal;
      }
      if (AudioFX) AudioFX.playSelect(false);
    });
  }

  if (btnToggleAudio) {
    btnToggleAudio.addEventListener("click", () => {
      if (!AudioFX) return;
      const on = AudioFX.toggle();
      btnToggleAudio.classList.toggle("is-active", on);
      btnToggleAudio.setAttribute("aria-pressed", String(on));
      AudioFX.setFocusMode(Boolean(focusedId));
    });
  }

  window.addEventListener("keydown", (e) => {
    if (document.activeElement === countrySearchInput) return;
    if (e.code === "Escape") {
      if (pickerOpen) setPlanetPickerOpen(false);
      else if (selectedCountryId) returnToEarthFromCountry();
      else if (focusedId) returnToSystem();
    }
    if (focusedId && e.code === "ArrowRight") { activeFactIdx += 1; renderFact(true, 1); }
    if (focusedId && e.code === "ArrowLeft") { activeFactIdx -= 1; renderFact(true, -1); }
  });

  // ========================================================================
  // POINTER / TOUCH DRAG, ZOOM & ALL-239-COUNTRIES POINT-IN-POLYGON RAYCAST
  // ========================================================================
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();
  const localHitPt = new THREE.Vector3();
  let isDragging = false;
  let dragMoved = 0;
  let lastPointer = { x: 0, y: 0 };
  let lastHoverClient = { x: 0, y: 0 };
  let pinchStartDist = 0;
  let pinchStartRadius = 175;

  function updateRayHover(clientX, clientY) {
    lastHoverClient.x = clientX;
    lastHoverClient.y = clientY;
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);

    // 1. When focused on Earth: TRUE Point-in-Polygon across ALL 239 countries (enclave-first!) + capital fallback
    if (focusedId === "earth" && countriesGroup && countriesGroup.visible && earthMeshRef) {
      const earthHit = raycaster.intersectObject(earthMeshRef, false);
      let foundCountry = null;

      if (earthHit.length > 0) {
        localHitPt.copy(earthHit[0].point);
        earthMeshRef.worldToLocal(localHitPt);
        const { lat, lon } = sphereVecToLatLon(localHitPt);
        foundCountry = findCountryAtLatLon(lat, lon);

        // Fallback to major capital micro-hit if hovering right over a tiny coastal capital dot
        if (!foundCountry) {
          const cHits = raycaster.intersectObjects(majorCapPickMeshes, false);
          const visiblePin = cHits.find((h) => h.distance <= earthHit[0].distance + 0.10);
          if (visiblePin) foundCountry = visiblePin.object.userData.countryId;
        }
      }

      if (foundCountry !== hoveredCountryId && foundCountry && AudioFX) AudioFX.playHover();
      hoveredCountryId = foundCountry;
      if (hoveredCountryId) {
        hoveredId = null;
        host.classList.toggle("is-pointer", !isDragging);
        return;
      }
    } else {
      hoveredCountryId = null;
    }

    // 2. Otherwise raycast celestial bodies
    const hits = raycaster.intersectObjects(pickMeshes, false);
    const newHover = hits.length > 0 ? hits[0].object.userData.bodyId : null;
    if (newHover !== hoveredId) {
      if (newHover && AudioFX) AudioFX.playHover();
      hoveredId = newHover;
      host.classList.toggle("is-pointer", Boolean(hoveredId) && !isDragging);
      highlightOrbits();
    } else {
      host.classList.toggle("is-pointer", Boolean(hoveredId || hoveredCountryId) && !isDragging);
    }
  }

  host.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    isDragging = true;
    dragMoved = 0;
    lastPointer = { x: e.clientX, y: e.clientY };
    host.classList.add("is-dragging");
    if (camTween) {
      camTween.kill();
      isTransitioning = false;
    }
  });

  window.addEventListener("pointermove", (e) => {
    if (isDragging) {
      const dx = e.clientX - lastPointer.x;
      const dy = e.clientY - lastPointer.y;
      dragMoved += Math.hypot(dx, dy);
      lastPointer = { x: e.clientX, y: e.clientY };

      // Fine rotation sensitivity when zoomed in very close to a small country!
      const sens = focusedId === "earth" && camState.radius < 3.4 ? 0.0032 : 0.0052;
      camState.dTheta -= dx * sens;
      camState.dPhi = Math.max(0.14, Math.min(Math.PI - 0.14, camState.dPhi - dy * sens));
      hoverLabel.classList.remove("is-visible");
      targetReticle.classList.remove("is-visible");
      return;
    }
    if (e.target !== renderer.domElement) {
      hoveredId = null;
      hoveredCountryId = null;
      hoverLabel.classList.remove("is-visible");
      targetReticle.classList.remove("is-visible");
      return;
    }
    updateRayHover(e.clientX, e.clientY);
  });

  window.addEventListener("pointerup", (e) => {
    if (!isDragging) return;
    isDragging = false;
    host.classList.remove("is-dragging");

    if (dragMoved < 6) {
      updateRayHover(e.clientX, e.clientY);
      if (hoveredCountryId) {
        selectCountry(hoveredCountryId);
      } else if (hoveredId && hoveredId !== focusedId) {
        focusBody(hoveredId);
      }
    }
  });

  host.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      if (camTween) {
        camTween.kill();
        isTransitioning = false;
      }
      const zoomFactor = 1 + Math.sign(e.deltaY) * 0.11;
      camState.dRadius = Math.max(camState.minRadius, Math.min(camState.maxRadius, camState.dRadius * zoomFactor));
    },
    { passive: false }
  );

  host.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length === 2) {
        isDragging = false;
        pinchStartDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        pinchStartRadius = camState.dRadius;
      }
    },
    { passive: true }
  );

  host.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches.length === 2 && pinchStartDist > 0) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const ratio = pinchStartDist / Math.max(10, d);
        camState.dRadius = Math.max(camState.minRadius, Math.min(camState.maxRadius, pinchStartRadius * ratio));
      }
    },
    { passive: true }
  );

  // ========================================================================
  // REAL-TIME SIMULATION CLOCK & TIME MACHINE CONTROLS
  // ========================================================================
  let simTimeMs = Date.now();
  let timeScale = 1;
  let isLive = true;

  const timeBtns = document.querySelectorAll(".strip-btn");
  timeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const speed = Number(btn.dataset.speed);
      timeBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      if (btn.id === "btn-live") {
        simTimeMs = Date.now();
        timeScale = 1;
        isLive = true;
        if (liveBadgeText) liveBadgeText.textContent = "LIVE";
        liveBadge.classList.remove("is-sim");
        panelLiveTag.textContent = "J2000 LIVE";
      } else {
        timeScale = speed;
        isLive = false;
        if (liveBadgeText) liveBadgeText.textContent = speed === 0 ? "ПАУЗА" : "СИМ";
        liveBadge.classList.add("is-sim");
        panelLiveTag.textContent = speed === 0 ? "ПАУЗА" : "СИМУЛЯЦИЯ";
      }
      if (AudioFX) AudioFX.playHover();
    });
  });

  function formatSimClock(ms) {
    const d = new Date(ms);
    const dd = String(d.getUTCDate()).padStart(2, "0");
    const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
    const yyyy = d.getUTCFullYear();
    const hh = String(d.getUTCHours()).padStart(2, "0");
    const min = String(d.getUTCMinutes()).padStart(2, "0");
    const sec = String(d.getUTCSeconds()).padStart(2, "0");
    clockDateEl.textContent = `${dd}.${mm}.${yyyy}`;
    clockTimeEl.textContent = `${hh}:${min}:${sec} UTC`;
  }

  function refreshFocusedTelemetry() {
    if (!focusedId || selectedCountryId) return;
    const node = bodyNodes.get(focusedId);
    const earthNode = bodyNodes.get("earth");
    if (!node || !earthNode?.astroPos) return;

    if (focusedId === "sun") {
      mSunDist.textContent = "0.00 а.е.";
      const dE = distanceBetween(node.astroPos, earthNode.astroPos);
      mEarthDist.textContent = `${dE.mkm.toFixed(1)} млн км`;
      mSpeed.textContent = "220 км/с";
      mLon.textContent = "Центр";
    } else if (focusedId === "moon") {
      mSunDist.textContent = `${earthNode.astroPos.rAU.toFixed(3)} а.е.`;
      mEarthDist.textContent = "384 400 км (1.28 св. с)";
      mSpeed.textContent = "1.02 км/с (к Земле)";
      const mDeg = (((computeMoonAngle(simTimeMs) * 180) / Math.PI) % 360 + 360) % 360;
      mLon.textContent = `${mDeg.toFixed(1)}°`;
    } else {
      const p = node.astroPos;
      mSunDist.textContent = `${p.rAU.toFixed(3)} а.е. (${p.rMkm.toFixed(0)} млн км)`;
      if (focusedId === "earth") {
        mEarthDist.textContent = "0 км";
      } else {
        const dE = distanceBetween(p, earthNode.astroPos);
        mEarthDist.textContent = `${dE.au.toFixed(2)} а.е. (${dE.lightMin.toFixed(1)} св. мин)`;
      }
      mSpeed.textContent = `${p.speedKmS.toFixed(2)} км/с`;
      mLon.textContent = `${p.lonDeg.toFixed(1)}°`;
    }
  }

  // ========================================================================
  // MAIN 60 FPS ANIMATION & EPHEMERIS LOOP
  // ========================================================================
  let lastFrameTime = performance.now();
  let hudTick = 0;
  const projVec = new THREE.Vector3();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    const timeSec = now * 0.001;

    if (isLive) simTimeMs = Date.now();
    else simTimeMs += dt * 1000 * timeScale;

    sunUniforms.uTime.value = timeSec;
    if (earthAuroraUniforms) earthAuroraUniforms.uTime.value = timeSec;

    sunProminences.forEach((p) => {
      p.mesh.material.opacity = 0.25 + 0.22 * Math.sin(timeSec * 1.8 + p.phase);
    });
    if (asteroidBelt) asteroidBelt.rotation.y += dt * (isLive ? 0.0022 : 0.012 * Math.sign(timeScale || 1));
    if (kuiperBelt) kuiperBelt.rotation.y += dt * (isLive ? 0.0005 : 0.003 * Math.sign(timeScale || 1));

    // Animate drifting Solar Wind plasma motes radially outward from the Sun
    if (solarWindGeo && solarWindData) {
      const pAttr = solarWindGeo.attributes.position;
      const cAttr = solarWindGeo.attributes.color;
      for (let i = 0; i < solarWindData.length; i++) {
        const sw = solarWindData[i];
        sw.dist += dt * sw.speed;
        if (sw.dist > 158) sw.dist = 9 + Math.random() * 8;
        pAttr.setXYZ(i, Math.cos(sw.ang) * sw.dist, sw.y, Math.sin(sw.ang) * sw.dist);
        const fade = Math.min(1.0, (sw.dist - 9) / 14) * Math.max(0.0, 1.0 - sw.dist / 158);
        cAttr.setXYZ(i, 1.0 * fade, 0.78 * fade, 0.42 * fade);
      }
      pAttr.needsUpdate = true;
      cAttr.needsUpdate = true;
    }

    // Animate Halley's Comet & point its dual ion/dust tails strictly away from the Sun!
    if (halleyGroup) {
      const hPhase = 0.85 + timeSec * 0.032 + (simTimeMs - initialSimTime) * 2.4e-12;
      const hPos = halleyPositionAt(hPhase);
      halleyGroup.position.copy(hPos);
      // Point local +Z directly away from Sun at (0,0,0)
      halleyGroup.lookAt(hPos.x * 2, hPos.y * 2, hPos.z * 2);
      // Tail grows longer & brighter closer to the Sun!
      const distFactor = Math.max(0.45, Math.min(1.65, 58 / Math.max(18, hPos.length())));
      if (halleyIonTail) halleyIonTail.scale.set(1, 1, distFactor);
      if (halleyDustTail) halleyDustTail.scale.set(1, 1, distFactor * 0.9);
    }

    bodyNodes.forEach((node, id) => {
      if (id === "moon") return;
      const astroPos = computePlanetPosition(id, simTimeMs);
      node.astroPos = astroPos;
      node.root.position.set(astroPos.sceneX, astroPos.sceneY, astroPos.sceneZ);

      if (id === "earth" && focusedId === "earth") return;

      const el = ORBITAL_ELEMENTS[id];
      const spinDir = el && el.rotHours < 0 ? -1 : 1;
      const baseSpin = id === "sun" ? 0.045 : id === "jupiter" || id === "saturn" ? 0.22 : 0.12;
      node.spinMesh.rotation.y += dt * baseSpin * spinDir;
    });

    // Venus super-rotating sulfuric cloud layer
    if (venusCloudsMesh) venusCloudsMesh.rotation.y -= dt * 0.16;

    const earthNode = bodyNodes.get("earth");
    const moonNode = bodyNodes.get("moon");
    if (earthNode && moonNode) {
      const mAng = computeMoonAngle(simTimeMs);
      moonNode.root.position.set(
        earthNode.root.position.x + Math.cos(mAng) * MOON_ORBIT_R,
        earthNode.root.position.y + Math.sin(mAng) * 0.35,
        earthNode.root.position.z - Math.sin(mAng) * MOON_ORBIT_R
      );
      moonNode.spinMesh.rotation.y = mAng;
      moonNode.astroPos = earthNode.astroPos;
    }

    // Orbit live 3D ISS (МКС) around Earth
    if (issModel && issOrbitGroup && issOrbitGroup.visible) {
      const issAng = timeSec * 0.24;
      const orbitR = EARTH_RADIUS_CONST * 1.085;
      issModel.position.set(Math.cos(issAng) * orbitR, 0, Math.sin(issAng) * orbitR);
      issModel.rotation.y = -issAng;
    }

    // Saturn ring shadow & moons (Titan, Enceladus, Rhea)
    const saturnNode = bodyNodes.get("saturn");
    if (saturnNode && saturnRingUniforms) {
      saturnRingUniforms.uPlanetPos.value.copy(saturnNode.root.position);
    }
    saturnMoons.forEach((sm) => {
      const ang = timeSec * sm.speed + sm.phase;
      sm.mesh.position.set(Math.cos(ang) * sm.r, Math.sin(ang * 0.7) * sm.inc, Math.sin(ang) * sm.r);
    });

    // Mars moons (Phobos & Deimos)
    marsMoons.forEach((mm) => {
      const ang = timeSec * mm.speed + mm.phase;
      mm.mesh.position.set(Math.cos(ang) * mm.r, Math.sin(ang) * mm.tilt * mm.r, Math.sin(ang) * mm.r);
      mm.mesh.rotation.y = -ang;
    });

    // Neptune's retrograde moon Triton
    if (tritonMesh) {
      const trAng = -timeSec * 0.45 + 2.0;
      tritonMesh.position.set(Math.cos(trAng) * 4.4, Math.sin(trAng) * 1.15, Math.sin(trAng) * 4.4);
    }

    // Earth rotating MODIS clouds + synced cloud shadows
    if (earthCloudsMesh && earthCloudsMesh.visible) {
      const cloudSpin = dt * (focusedId === "earth" ? 0.007 : 0.14);
      earthCloudsMesh.rotation.y += cloudSpin;
      if (earthDayNightUniforms && earthNode) {
        earthDayNightUniforms.uCloudOffset.value = ((earthNode.spinMesh.rotation.y - earthCloudsMesh.rotation.y) / (Math.PI * 2)) % 1;
      }
    }

    // Update ALL-239-countries border highlights & active target pin
    if (focusedId === "earth" && countriesGroup && countriesGroup.visible) {
      updateCountryOverlayVisuals(timeSec);
    }

    // Jupiter's 4 Galilean moons
    jupiterMoons.forEach((jm) => {
      const ang = timeSec * 0.4 * jm.speed + jm.phase;
      jm.mesh.position.set(Math.cos(ang) * jm.r, Math.sin(ang * 0.6) * 0.18, Math.sin(ang) * jm.r);
    });

    if (!isTransitioning) {
      if (focusedId) {
        const fPos = bodyNodes.get(focusedId).root.position;
        camState.targetX += (fPos.x - camState.targetX) * Math.min(1, dt * 10);
        camState.targetY += (fPos.y - camState.targetY) * Math.min(1, dt * 10);
        camState.targetZ += (fPos.z - camState.targetZ) * Math.min(1, dt * 10);
      }
      const damp = Math.min(1, dt * 8.5);
      camState.theta += (camState.dTheta - camState.theta) * damp;
      camState.phi += (camState.dPhi - camState.phi) * damp;
      camState.radius += (camState.dRadius - camState.radius) * damp;
    }

    const sinPhi = Math.sin(camState.phi);
    camera.position.set(
      camState.targetX + camState.radius * sinPhi * Math.sin(camState.theta),
      camState.targetY + camState.radius * Math.cos(camState.phi),
      camState.targetZ + camState.radius * sinPhi * Math.cos(camState.theta)
    );
    camera.lookAt(camState.targetX, camState.targetY, camState.targetZ);

    // Floating Precision Target Bracket & Hover Readout
    if (hoveredCountryId && !isDragging && focusedId === "earth") {
      const meta = COUNTRIES_BY_ID.get(hoveredCountryId);
      if (meta) {
        const sx = lastHoverClient.x;
        const sy = lastHoverClient.y;
        targetReticle.style.transform = `translate3d(${sx}px, ${sy}px, 0) scale(0.56)`;
        targetReticle.classList.add("is-visible");
        hoverLabel.style.transform = `translate3d(${sx + 20}px, ${sy - 20}px, 0)`;
        hoverCode.textContent = `EARTH-${meta.code}`;
        hoverName.textContent = meta.name;
        hoverSub.textContent = `${meta.capital}  ${meta.population}`;
        hoverLabel.classList.add("is-visible");
      }
    } else if (hoveredId && !isDragging && hoveredId !== focusedId) {
      const hNode = bodyNodes.get(hoveredId);
      projVec.copy(hNode.root.position).project(camera);
      if (projVec.z < 1) {
        const sx = (projVec.x * 0.5 + 0.5) * window.innerWidth;
        const sy = (-projVec.y * 0.5 + 0.5) * window.innerHeight;
        targetReticle.style.transform = `translate3d(${sx}px, ${sy}px, 0) scale(1)`;
        targetReticle.classList.add("is-visible");
        hoverLabel.style.transform = `translate3d(${sx + 34}px, ${sy - 24}px, 0)`;
        hoverCode.textContent = hNode.meta.designation;
        hoverName.textContent = hNode.meta.name;
        hoverSub.textContent =
          hoveredId === "sun"
            ? "Центр системы"
            : hoveredId === "moon"
            ? "384 400 км от Земли"
            : `${hNode.astroPos.rAU.toFixed(2)} а.е.  ${hNode.astroPos.speedKmS.toFixed(1)} км/с`;
        hoverLabel.classList.add("is-visible");
      }
    } else {
      targetReticle.classList.remove("is-visible");
      hoverLabel.classList.remove("is-visible");
    }

    // Update clickable 3D Orbital Planet Callouts in System Overview
    if (!focusedId && systemLabelsEl) {
      systemLabelEls.forEach((entry, id) => {
        const node = bodyNodes.get(id);
        if (!node || !node.astroPos) return;
        projVec.copy(node.root.position).project(camera);
        if (projVec.z < 1 && projVec.z > -1 && Math.abs(projVec.x) < 1.05 && Math.abs(projVec.y) < 1.05) {
          const sx = (projVec.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-projVec.y * 0.5 + 0.5) * window.innerHeight;
          entry.el.style.display = "inline-flex";
          entry.el.style.transform = `translate3d(${sx + 10}px, ${sy - 26}px, 0)`;
          entry.auEl.textContent = `${node.astroPos.rAU.toFixed(2)} а.е.`;
        } else {
          entry.el.style.display = "none";
        }
      });
      if (halleyTagEl && halleyGroup) {
        projVec.copy(halleyGroup.position).project(camera);
        if (projVec.z < 1 && projVec.z > -1 && Math.abs(projVec.x) < 1.02 && Math.abs(projVec.y) < 1.02) {
          const sx = (projVec.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-projVec.y * 0.5 + 0.5) * window.innerHeight;
          halleyTagEl.style.display = "inline-flex";
          halleyTagEl.style.transform = `translate3d(${sx + 10}px, ${sy - 24}px, 0)`;
        } else {
          halleyTagEl.style.display = "none";
        }
      }
    }

    hudTick += dt;
    if (hudTick >= 0.2) {
      hudTick = 0;
      formatSimClock(simTimeMs);
      refreshFocusedTelemetry();
      refreshCountryLocalClock();
    }

    // Compute physical Sun occlusion by focused planet for cinema lens flare
    let sunOcclusion = 1.0;
    if (focusedId && focusedId !== "sun") {
      const fNode = bodyNodes.get(focusedId);
      if (fNode) {
        const camToSun = camera.position.clone().negate();
        const distSun = camToSun.length();
        const dirSun = camToSun.normalize();
        const camToPlanet = fNode.root.position.clone().sub(camera.position);
        const proj = camToPlanet.dot(dirSun);
        if (proj > 0 && proj < distSun) {
          const perpDist = camToPlanet.clone().sub(dirSun.multiplyScalar(proj)).length();
          sunOcclusion = THREE.MathUtils.smoothstep(perpDist, fNode.meta.radius * 0.88, fNode.meta.radius * 1.28);
        }
      }
    }

    if (postFX) {
      postFX.render(timeSec, sunOcclusion);
    } else {
      renderer.render(scene, camera);
    }
  }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (postFX) postFX.setSize(window.innerWidth, window.innerHeight);
  });

  window.SolarisApp = {
    BODIES,
    COUNTRIES,
    COUNTRIES_BY_ID,
    bodyNodes,
    scene,
    camera,
    camState,
    focusBody,
    selectCountry,
    returnToEarthFromCountry,
    returnToSystem,
    getFocusedId: () => focusedId,
    getSelectedCountryId: () => selectedCountryId,
  };

  formatSimClock(simTimeMs);
  requestAnimationFrame(animate);
})();
