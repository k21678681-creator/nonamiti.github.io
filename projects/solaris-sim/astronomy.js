/**
 * SOLARIS — Real-Time NASA JPL J2000 Astronomical Ephemeris Engine
 * Computes genuine heliocentric 3D positions for all 8 planets + Moon for any JavaScript Date
 * using Keplerian orbital elements (Standish / JPL Table 1, valid 1800–2050 AD) & Newton-Raphson Kepler solver.
 */
(() => {
  const DEG = Math.PI / 180;
  const RAD = 180 / Math.PI;
  const AU_TO_MKM = 149.5978707; // 1 AU in million km
  const AU_TO_LIGHT_MIN = 8.316746; // 1 AU in light-minutes

  /**
   * JPL Approximate Positions of the Major Planets (J2000.0 = JD 2451545.0)
   * a (AU), e, I (deg), L (mean longitude deg), wBar (longitude of perihelion deg), Omega (ascending node deg)
   * and their century rates (d*).
   */
  const ORBITAL_ELEMENTS = {
    mercury: {
      a: 0.38709927, da: 0.00000037,
      e: 0.20563593, de: 0.00001906,
      I: 7.00497902, dI: -0.00594749,
      L: 252.25032350, dL: 149472.67411175,
      wBar: 77.45779628, dwBar: 0.16047689,
      Omega: 48.33076593, dOmega: -0.12534081,
      periodDays: 87.969,
      axialTilt: 0.03,
      rotHours: 1407.6,
    },
    venus: {
      a: 0.72333566, da: 0.00000390,
      e: 0.00677672, de: -0.00004107,
      I: 3.39467605, dI: -0.00078890,
      L: 181.97909950, dL: 58517.81538729,
      wBar: 131.60246718, dwBar: 0.00268329,
      Omega: 76.67984255, dOmega: -0.27769418,
      periodDays: 224.701,
      axialTilt: 177.36,
      rotHours: -5832.5,
    },
    earth: {
      a: 1.00000261, da: 0.00000562,
      e: 0.01671123, de: -0.00004392,
      I: -0.00001531, dI: -0.01294668,
      L: 100.46457166, dL: 35999.37244981,
      wBar: 102.93768193, dwBar: 0.32327364,
      Omega: 0.0, dOmega: 0.0,
      periodDays: 365.256,
      axialTilt: 23.44,
      rotHours: 23.934,
    },
    mars: {
      a: 1.52371034, da: 0.00001847,
      e: 0.09339410, de: 0.00007882,
      I: 1.84969142, dI: -0.00813131,
      L: -4.55343205, dL: 19140.30268499,
      wBar: -23.94362959, dwBar: 0.44441088,
      Omega: 49.55953891, dOmega: -0.29257343,
      periodDays: 686.98,
      axialTilt: 25.19,
      rotHours: 24.623,
    },
    jupiter: {
      a: 5.20288700, da: -0.00011607,
      e: 0.04838624, de: -0.00013253,
      I: 1.30439695, dI: -0.00183714,
      L: 34.39644051, dL: 3034.74612775,
      wBar: 14.72847983, dwBar: 0.21252668,
      Omega: 100.47390909, dOmega: 0.20469106,
      periodDays: 4332.59,
      axialTilt: 3.13,
      rotHours: 9.925,
    },
    saturn: {
      a: 9.53667594, da: -0.00125060,
      e: 0.05386179, de: -0.00050991,
      I: 2.48599187, dI: 0.00193609,
      L: 49.95424423, dL: 1222.49362201,
      wBar: 92.59887831, dwBar: -0.41897216,
      Omega: 113.66242448, dOmega: -0.28867794,
      periodDays: 10759.22,
      axialTilt: 26.73,
      rotHours: 10.656,
    },
    uranus: {
      a: 19.18916464, da: -0.00196176,
      e: 0.04725744, de: -0.00004397,
      I: 0.77263783, dI: -0.00242939,
      L: 313.23810451, dL: 428.48202785,
      wBar: 170.95427630, dwBar: 0.40805281,
      Omega: 74.01692503, dOmega: 0.04240589,
      periodDays: 30688.5,
      axialTilt: 97.77,
      rotHours: -17.24,
    },
    neptune: {
      a: 30.06992276, da: 0.00026291,
      e: 0.00859048, de: 0.00005105,
      I: 1.77004347, dI: 0.00035372,
      L: -55.12002969, dL: 218.45945325,
      wBar: 44.96476227, dwBar: -0.32241464,
      Omega: 131.78422574, dOmega: -0.00508664,
      periodDays: 60182.0,
      axialTilt: 28.32,
      rotHours: 16.11,
    },
  };

  /**
   * Convert JS timestamp (ms since Unix epoch) to Julian Date
   */
  function dateToJD(ms) {
    return ms / 86400000 + 2440587.5;
  }

  function normDeg(deg) {
    let d = deg % 360;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return d;
  }

  /**
   * Solve Kepler's Equation M = E - e*sin(E) via Newton-Raphson (in radians)
   */
  function solveKepler(Mrad, e) {
    let E = Mrad + e * Math.sin(Mrad);
    for (let i = 0; i < 7; i++) {
      const dE = (E - e * Math.sin(E) - Mrad) / (1 - e * Math.cos(E));
      E -= dE;
      if (Math.abs(dE) < 1e-10) break;
    }
    return E;
  }

  /**
   * Smooth monotonic compression from Astronomical Units (0.39..30 AU) into 3D scene units
   * Preserves EXACT true heliocentric longitude & inclination while keeping every planet beautifully visible!
   */
  function auToSceneRadius(rAU) {
    return 14.5 + Math.pow(Math.max(0.05, rAU), 0.56) * 24.5;
  }

  /**
   * Compute true heliocentric 3D coordinates (both astronomical AU and compressed 3D scene coords)
   * Three.js convention: +Y is Ecliptic North, X-Z plane is Ecliptic plane!
   */
  function computePlanetPosition(id, timestampMs) {
    if (id === "sun") {
      return {
        xAU: 0, yAU: 0, zAU: 0, rAU: 0,
        sceneX: 0, sceneY: 0, sceneZ: 0,
        lonDeg: 0, speedKmS: 0,
      };
    }

    const el = ORBITAL_ELEMENTS[id];
    const jd = dateToJD(timestampMs);
    const T = (jd - 2451545.0) / 36525.0; // Julian centuries since J2000.0

    const a = el.a + el.da * T;
    const e = el.e + el.de * T;
    const I = (el.I + el.dI * T) * DEG;
    const L = el.L + el.dL * T;
    const wBar = el.wBar + el.dwBar * T;
    const Omega = (el.Omega + el.dOmega * T) * DEG;
    const w = (wBar - (el.Omega + el.dOmega * T)) * DEG;

    const Mdeg = normDeg(L - wBar);
    const E = solveKepler(Mdeg * DEG, e);

    // Coordinates in orbital plane
    const xp = a * (Math.cos(E) - e);
    const yp = a * Math.sqrt(1 - e * e) * Math.sin(E);

    // Rotate from orbital plane to J2000 heliocentric ecliptic frame
    const cosO = Math.cos(Omega), sinO = Math.sin(Omega);
    const cosI = Math.cos(I), sinI = Math.sin(I);
    const cosW = Math.cos(w), sinW = Math.sin(w);

    const xEcl = (cosW * cosO - sinW * sinO * cosI) * xp + (-sinW * cosO - cosW * sinO * cosI) * yp;
    const yEcl = (cosW * sinO + sinW * cosO * cosI) * xp + (-sinW * sinO + cosW * cosO * cosI) * yp;
    const zEcl = (sinW * sinI) * xp + (cosW * sinI) * yp;

    const rAU = Math.hypot(xEcl, yEcl, zEcl) || 1e-6;
    const sceneR = auToSceneRadius(rAU);
    const scale = sceneR / rAU;

    // Map Ecliptic (xEcl, yEcl, zEcl) -> Three.js (X = xEcl, Y = zEcl North, Z = -yEcl so CCW orbits from North!)
    const sceneX = xEcl * scale;
    const sceneY = zEcl * scale;
    const sceneZ = -yEcl * scale;

    // Instantaneous orbital speed via vis-viva equation (GM_sun ≈ 887.128 AU*(km/s)^2)
    const speedKmS = Math.sqrt(887.128 * (2 / rAU - 1 / a));
    let lonDeg = Math.atan2(yEcl, xEcl) * RAD;
    if (lonDeg < 0) lonDeg += 360;

    return {
      xAU: xEcl,
      yAU: zEcl,
      zAU: -yEcl,
      rAU,
      rMkm: rAU * AU_TO_MKM,
      sceneX,
      sceneY,
      sceneZ,
      lonDeg,
      speedKmS,
    };
  }

  /**
   * Generate 180 points along the true inclined eccentric Kepler orbit for Three.js LineLoop
   */
  function sampleOrbitCurve(id, timestampMs, segments = 180) {
    const el = ORBITAL_ELEMENTS[id];
    const pts = [];
    const periodMs = el.periodDays * 86400000;
    for (let i = 0; i < segments; i++) {
      const t = timestampMs + (i / segments) * periodMs;
      const pos = computePlanetPosition(id, t);
      pts.push({ x: pos.sceneX, y: pos.sceneY, z: pos.sceneZ });
    }
    return pts;
  }

  /**
   * Simplified real-time Moon ecliptic angle around Earth (27.32166-day sidereal period from J2000)
   */
  function computeMoonAngle(timestampMs) {
    const jd = dateToJD(timestampMs);
    const d = jd - 2451545.0;
    const lonDeg = (218.316 + 13.176396 * d) % 360;
    return lonDeg * DEG;
  }

  /**
   * Real-time distance between two bodies in AU, million km, and light-minutes
   */
  function distanceBetween(posA, posB) {
    const dAU = Math.hypot(posA.xAU - posB.xAU, posA.yAU - posB.yAU, posA.zAU - posB.zAU);
    return {
      au: dAU,
      mkm: dAU * AU_TO_MKM,
      lightMin: dAU * AU_TO_LIGHT_MIN,
    };
  }

  window.SolarisAstro = {
    ORBITAL_ELEMENTS,
    AU_TO_MKM,
    AU_TO_LIGHT_MIN,
    dateToJD,
    auToSceneRadius,
    computePlanetPosition,
    sampleOrbitCurve,
    computeMoonAngle,
    distanceBetween,
  };
})();
