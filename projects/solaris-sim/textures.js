/**
 * SOLARIS — Ultra-HD 4K NASA Planetary Texture Loader + 2048px Cassini Rings & Optical Star Sprite (v5)
 * Loads genuine mipmapped 4K NASA spacecraft maps for Earth (Day, Night, Clouds, Normal, Specular),
 * Mercury, Venus (+4K Atmosphere), Moon, Mars, Jupiter, Saturn, Uranus, Neptune & Milky Way Skybox.
 */
(() => {
  const loader = new THREE.TextureLoader();
  let maxAniso = 8;

  function setMaxAnisotropy(val) {
    maxAniso = Math.min(16, Math.max(4, val || 8));
  }

  function loadMap(path, isSRGB = true, wrapRepeat = true) {
    const src = (window.SOLARIS_INLINE_TEXTURES && window.SOLARIS_INLINE_TEXTURES[path]) || path;
    const tex = loader.load(src);
    tex.wrapS = wrapRepeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    if (isSRGB && THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = maxAniso;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    return tex;
  }

  function createEarthTextures() {
    return {
      map: loadMap("assets/textures/earth_day_4k.jpg", true),
      normalMap: loadMap("assets/textures/earth_normal.jpg", false),
      specularMap: loadMap("assets/textures/earth_specular.jpg", false),
      nightMap: loadMap("assets/textures/earth_night_4k.jpg", true),
      cloudMap: loadMap("assets/textures/earth_clouds_4k.jpg", false),
    };
  }

  function createPlanetMap(id) {
    const mapPaths = {
      mercury: "assets/textures/mercury_4k.jpg",
      venus: "assets/textures/venus_2k.jpg",
      moon: "assets/textures/moon_4k.jpg",
      mars: "assets/textures/mars_4k.jpg",
      jupiter: "assets/textures/jupiter_4k.jpg",
      saturn: "assets/textures/saturn_4k.jpg",
      uranus: "assets/textures/uranus_2k.jpg",
      neptune: "assets/textures/neptune_2k.jpg",
    };
    const p = mapPaths[id];
    const colorMap = loadMap(p, true);
    const bumpMap = id === "mercury" || id === "moon" || id === "mars" ? loadMap(p, false) : null;
    const cloudMap = id === "venus" ? loadMap("assets/textures/venus_atmo_4k.jpg", true) : null;
    return { map: colorMap, bumpMap, cloudMap };
  }

  function createMilkyWayTexture() {
    return loadMap("assets/textures/stars_milky_way.jpg", true, false);
  }

  function createRingTexture(isSaturn = true) {
    const W = 2048, H = 64;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");

    for (let x = 0; x < W; x++) {
      const r = x / W;
      let alpha = 0;
      let col = [225, 206, 170];

      if (isSaturn) {
        if (r < 0.05 || r > 0.985) {
          alpha = 0;
        } else if (r > 0.962 && r < 0.974) {
          // Thin dusty F-Ring
          alpha = 0.24;
          col = [215, 202, 178];
        } else if (r >= 0.945 && r <= 0.962) {
          alpha = 0.01; // Roche Division
        } else if (r > 0.612 && r < 0.672) {
          // Cassini Division + faint Huygens ringlet
          alpha = Math.abs(r - 0.625) < 0.004 ? 0.16 : 0.025;
          col = [148, 138, 122];
        } else if (r > 0.858 && r < 0.870) {
          alpha = 0.04; // Encke Gap
        } else if (r > 0.930 && r < 0.936) {
          alpha = 0.06; // Keeler Gap
        } else if (r < 0.235) {
          // Translucent C-Ring with Colombo/Maxwell gaps
          if (Math.abs(r - 0.165) < 0.005) alpha = 0.04;
          else alpha = 0.14 + (r - 0.05) * 1.45 + Math.sin(r * 420) * 0.03;
          col = [156, 142, 122];
        } else if (r <= 0.612) {
          // Dense multi-banded B-Ring
          const wave = Math.sin(r * 210) * 0.11 + Math.cos(r * 580) * 0.06 + Math.sin(r * 1350) * 0.03;
          alpha = 0.80 + wave;
          const tint = Math.sin(r * 95) * 14;
          col = [238 + tint * 0.5, 217 + tint * 0.4, 176 + tint * 0.2];
        } else {
          // Outer A-Ring with fine spiral density waves
          const wave = Math.sin(r * 260) * 0.09 + Math.cos(r * 740) * 0.05;
          alpha = 0.58 + wave;
          col = [208, 194, 166];
        }
      } else {
        // Fine ice-blue Uranus rings (Epsilon, Delta, Gamma, Eta, Beta, Alpha)
        const urBands = [0.28, 0.37, 0.45, 0.56, 0.68, 0.82];
        for (let b = 0; b < urBands.length; b++) {
          const w = b === urBands.length - 1 ? 0.022 : 0.011;
          if (Math.abs(r - urBands[b]) < w) {
            alpha = b === urBands.length - 1 ? 0.34 : 0.18;
            col = [164, 224, 240];
            break;
          }
        }
      }

      ctx.fillStyle = `rgba(${Math.round(col[0])}, ${Math.round(col[1])}, ${Math.round(col[2])}, ${Math.max(0, Math.min(1, alpha))})`;
      ctx.fillRect(x, 0, 1, H);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = maxAniso;
    tex.needsUpdate = true;
    return tex;
  }

  function createStarSprite() {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
    g.addColorStop(0.22, "rgba(255, 255, 255, 0.85)");
    g.addColorStop(0.55, "rgba(210, 230, 255, 0.22)");
    g.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createMoonTexture(kind) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext("2d");
    const pal = {
      io: ["#e8c84a", "#c97a26", "#f4e68a", "#523214"],
      europa: ["#d8dce2", "#b9a690", "#eef3f8", "#8d7664"],
      ganymede: ["#9b9388", "#6f685e", "#c9c2b8", "#4d4740"],
      callisto: ["#5d554d", "#443d36", "#9a9186", "#2c2723"],
      titan: ["#e09d42", "#c47d28", "#f0ba64", "#9e621c"],
      enceladus: ["#edf3f8", "#c8d9e8", "#ffffff", "#8eb0cc"],
    }[kind] || ["#94a3b8", "#64748b", "#cbd5e1", "#475569"];

    ctx.fillStyle = pal[0];
    ctx.fillRect(0, 0, 256, 128);

    // Banded/mottled surface detail
    let seed = kind.charCodeAt(0) * 97 + kind.length * 31;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    if (kind === "europa") {
      ctx.strokeStyle = pal[1];
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 38; i++) {
        ctx.beginPath();
        ctx.moveTo(rnd() * 256, rnd() * 128);
        ctx.quadraticCurveTo(rnd() * 256, rnd() * 128, rnd() * 256, rnd() * 128);
        ctx.stroke();
      }
    } else if (kind === "titan") {
      for (let y = 0; y < 128; y += 2) {
        const g = Math.sin(y * 0.14) * 0.12 + 0.15;
        ctx.fillStyle = `rgba(255, 210, 120, ${g.toFixed(2)})`;
        ctx.fillRect(0, y, 256, 2);
      }
    } else {
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = i % 3 === 0 ? pal[1] : i % 3 === 1 ? pal[2] : pal[3];
        ctx.globalAlpha = 0.25 + rnd() * 0.45;
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 128, 1.5 + rnd() * 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    const tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  function createGlowTexture(innerColor, midColor, outerColor) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);
    const g = ctx.createRadialGradient(128, 128, 2, 128, 128, 106);
    g.addColorStop(0.0, innerColor);
    g.addColorStop(0.24, midColor);
    g.addColorStop(0.58, outerColor);
    g.addColorStop(0.86, "rgba(0,0,0,0)");
    g.addColorStop(1.0, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  window.SolarisTextures = {
    setMaxAnisotropy,
    createEarthTextures,
    createPlanetMap,
    createMilkyWayTexture,
    createRingTexture,
    createStarSprite,
    createMoonTexture,
    createGlowTexture,
  };
})();
