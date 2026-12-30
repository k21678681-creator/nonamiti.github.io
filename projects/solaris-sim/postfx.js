/**
 * SOLARIS — Zero-Dependency Cinematic Post-Processing Pipeline (v7)
 * Multi-pass HDR Selective Bloom + Anamorphic Solar Lens Flare + ACES Filmic Grading + Optical Vignette & Micro-Grain.
 * Uses pure core Three.js r128 WebGLRenderTargets (works 100% offline & in single-file HTML bundle).
 */
(() => {
  function createPostFX(renderer, scene, camera) {
    const size = new THREE.Vector2();
    renderer.getSize(size);
    const pr = renderer.getPixelRatio();
    const rtW = Math.max(2, Math.floor(size.x * pr));
    const rtH = Math.max(2, Math.floor(size.y * pr));

    const rtOpts = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      encoding: THREE.sRGBEncoding || THREE.LinearEncoding,
      depthBuffer: true,
      stencilBuffer: false,
    };

    const rtNoDepth = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      depthBuffer: false,
      stencilBuffer: false,
    };

    const sceneRT = new THREE.WebGLRenderTarget(rtW, rtH, rtOpts);
    const bloomW = Math.max(2, Math.floor(rtW * 0.5));
    const bloomH = Math.max(2, Math.floor(rtH * 0.5));
    const bloomA = new THREE.WebGLRenderTarget(bloomW, bloomH, rtNoDepth);
    const bloomB = new THREE.WebGLRenderTarget(bloomW, bloomH, rtNoDepth);
    const bloomWideW = Math.max(2, Math.floor(rtW * 0.25));
    const bloomWideH = Math.max(2, Math.floor(rtH * 0.25));
    const bloomWideA = new THREE.WebGLRenderTarget(bloomWideW, bloomWideH, rtNoDepth);
    const bloomWideB = new THREE.WebGLRenderTarget(bloomWideW, bloomWideH, rtNoDepth);

    const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const fsQuadGeo = new THREE.PlaneGeometry(2, 2);
    const fsScene = new THREE.Scene();
    const fsMesh = new THREE.Mesh(fsQuadGeo);
    fsScene.add(fsMesh);

    const BASE_VERT = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `;

    // Pass 1: Selective Bright-Pass Extraction (Sun, city lights, aurora, gold borders, comet)
    const brightMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        uThreshold: { value: 0.62 },
        uSoftKnee: { value: 0.28 },
      },
      vertexShader: BASE_VERT,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float uThreshold;
        uniform float uSoftKnee;
        varying vec2 vUv;
        void main() {
          vec3 col = texture2D(tDiffuse, vUv).rgb;
          float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
          // Also boost saturated warm gold / emerald aurora / bright cyan highlights slightly
          float maxC = max(col.r, max(col.g, col.b));
          float energy = max(lum, maxC * 0.92);
          float knee = uThreshold * uSoftKnee + 1e-5;
          float soft = clamp(energy - uThreshold + knee, 0.0, 2.0 * knee);
          soft = (soft * soft) / (4.0 * knee);
          float contrib = max(soft, energy - uThreshold) / max(energy, 1e-4);
          gl_FragColor = vec4(col * clamp(contrib, 0.0, 2.0), 1.0);
        }
      `,
      depthTest: false,
      depthWrite: false,
    });

    // Pass 2/3: Separable 9-tap Gaussian Blur
    const blurMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        uDir: { value: new THREE.Vector2(1, 0) },
      },
      vertexShader: BASE_VERT,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform vec2 uDir;
        varying vec2 vUv;
        void main() {
          vec3 sum = texture2D(tDiffuse, vUv).rgb * 0.227027;
          sum += texture2D(tDiffuse, vUv + uDir * 1.384615).rgb * 0.316216;
          sum += texture2D(tDiffuse, vUv - uDir * 1.384615).rgb * 0.316216;
          sum += texture2D(tDiffuse, vUv + uDir * 3.230769).rgb * 0.070270;
          sum += texture2D(tDiffuse, vUv - uDir * 3.230769).rgb * 0.070270;
          gl_FragColor = vec4(sum, 1.0);
        }
      `,
      depthTest: false,
      depthWrite: false,
    });

    // Pass 4: Final Composite (Dual-Scale Bloom + Anamorphic Solar Lens Flare + Subtle Vignette & Cinema Micro-Grain)
    const compositeMat = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: sceneRT.texture },
        tBloomTight: { value: bloomA.texture },
        tBloomWide: { value: bloomWideA.texture },
        uSunScreen: { value: new THREE.Vector2(0.5, 0.5) },
        uSunVis: { value: 0.0 },
        uAspect: { value: size.x / Math.max(1, size.y) },
        uTime: { value: 0.0 },
        uBloomStrength: { value: 0.58 },
      },
      vertexShader: BASE_VERT,
      fragmentShader: `
        uniform sampler2D tScene;
        uniform sampler2D tBloomTight;
        uniform sampler2D tBloomWide;
        uniform vec2 uSunScreen;
        uniform float uSunVis;
        uniform float uAspect;
        uniform float uTime;
        uniform float uBloomStrength;
        varying vec2 vUv;

        float hash12(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }

        void main() {
          vec3 base = texture2D(tScene, vUv).rgb;
          vec3 bTight = texture2D(tBloomTight, vUv).rgb;
          vec3 bWide = texture2D(tBloomWide, vUv).rgb;

          vec3 col = base + (bTight * 0.44 + bWide * 0.68) * uBloomStrength;

          // Anamorphic Solar Lens Flare & Optical Aperture Ghosts
          if (uSunVis > 0.005) {
            vec2 d = vUv - uSunScreen;
            vec2 dAsp = vec2(d.x * uAspect, d.y);
            float dist = length(dAsp);

            // Soft radial solar atmospheric scatter
            float halo = exp(-dist * 3.8) * 0.34;

            // Signature wide anamorphic horizontal cyan-gold lens streak
            float streakY = exp(-abs(d.y) * 58.0);
            float streakX = exp(-abs(d.x) * 2.1);
            float fineStreakY = exp(-abs(d.y) * 160.0) * exp(-abs(d.x) * 1.15);
            vec3 anamorphic = vec3(1.0, 0.78, 0.45) * (streakY * streakX * 0.24)
                            + vec3(0.55, 0.82, 1.0) * (fineStreakY * 0.20);

            // Subtle optical aperture ghosts along the screen axis opposite the Sun
            vec2 axis = (vec2(0.5) - uSunScreen);
            vec2 g1Pos = uSunScreen + axis * 0.65;
            vec2 g2Pos = uSunScreen + axis * 1.35;
            vec2 g3Pos = uSunScreen + axis * 1.85;
            float g1 = smoothstep(0.055, 0.01, length((vUv - g1Pos) * vec2(uAspect, 1.0))) * 0.08;
            float g2d = length((vUv - g2Pos) * vec2(uAspect, 1.0));
            float g2 = exp(-pow((g2d - 0.075) * 48.0, 2.0)) * 0.09;
            float g3 = smoothstep(0.032, 0.005, length((vUv - g3Pos) * vec2(uAspect, 1.0))) * 0.06;

            vec3 flare = vec3(1.0, 0.76, 0.40) * halo
                       + anamorphic
                       + vec3(0.95, 0.62, 0.28) * g1
                       + vec3(0.38, 0.78, 1.0) * g2
                       + vec3(1.0, 0.86, 0.62) * g3;

            col += flare * uSunVis;
          }

          // Subtle edge-softening cinema optical vignette (keeps center 100% pure)
          vec2 vc = vUv * 2.0 - 1.0;
          float vig = 1.0 - dot(vc * vec2(0.75, 0.85), vc * vec2(0.75, 0.85)) * 0.19;
          col *= clamp(vig, 0.72, 1.0);

          // Whisper-fine cinema micro-grain to eliminate 8-bit sky banding
          float grain = (hash12(vUv * 920.0 + fract(uTime * 17.3)) - 0.5) * 0.013;
          col = max(vec3(0.0), col + grain);

          // Soft filmic highlight roll-off so bright bloom/flare stays rich and never clips harshly
          col = col / (vec3(1.0) + max(vec3(0.0), col - vec3(0.88)) * 0.42);
          col = clamp(col, 0.0, 1.0);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
      depthTest: false,
      depthWrite: false,
    });

    const sunNdc = new THREE.Vector3();
    let smoothSunVis = 0;

    function render(timeSec, sunOcclusionFactor) {
      // 1. Render full 3D scene into offscreen target
      renderer.setRenderTarget(sceneRT);
      renderer.clear();
      renderer.render(scene, camera);

      // 2. Extract HDR bright pass
      brightMat.uniforms.tDiffuse.value = sceneRT.texture;
      fsMesh.material = brightMat;
      renderer.setRenderTarget(bloomA);
      renderer.render(fsScene, fsCam);

      // 3. Tight Gaussian blur H + V
      fsMesh.material = blurMat;
      blurMat.uniforms.tDiffuse.value = bloomA.texture;
      blurMat.uniforms.uDir.value.set(1.25 / bloomW, 0);
      renderer.setRenderTarget(bloomB);
      renderer.render(fsScene, fsCam);

      blurMat.uniforms.tDiffuse.value = bloomB.texture;
      blurMat.uniforms.uDir.value.set(0, 1.25 / bloomH);
      renderer.setRenderTarget(bloomA);
      renderer.render(fsScene, fsCam);

      // 4. Wide soft Gaussian blur (quarter-res) H + V + H + V
      blurMat.uniforms.tDiffuse.value = bloomA.texture;
      blurMat.uniforms.uDir.value.set(2.2 / bloomWideW, 0);
      renderer.setRenderTarget(bloomWideB);
      renderer.render(fsScene, fsCam);

      blurMat.uniforms.tDiffuse.value = bloomWideB.texture;
      blurMat.uniforms.uDir.value.set(0, 2.2 / bloomWideH);
      renderer.setRenderTarget(bloomWideA);
      renderer.render(fsScene, fsCam);

      blurMat.uniforms.tDiffuse.value = bloomWideA.texture;
      blurMat.uniforms.uDir.value.set(2.6 / bloomWideW, 0);
      renderer.setRenderTarget(bloomWideB);
      renderer.render(fsScene, fsCam);

      blurMat.uniforms.tDiffuse.value = bloomWideB.texture;
      blurMat.uniforms.uDir.value.set(0, 2.6 / bloomWideH);
      renderer.setRenderTarget(bloomWideA);
      renderer.render(fsScene, fsCam);

      // 5. Compute Sun screen coordinates for anamorphic lens flare
      sunNdc.set(0, 0, 0).project(camera);
      let targetVis = 0;
      if (sunNdc.z < 1.0 && sunNdc.z > -1.0) {
        const sx = sunNdc.x * 0.5 + 0.5;
        const sy = sunNdc.y * 0.5 + 0.5;
        compositeMat.uniforms.uSunScreen.value.set(sx, sy);
        const edgeFade = 1.0 - THREE.MathUtils.smoothstep(Math.hypot(sunNdc.x, sunNdc.y), 0.72, 1.38);
        targetVis = Math.max(0, edgeFade) * sunOcclusionFactor;
      }
      smoothSunVis += (targetVis - smoothSunVis) * 0.16;

      // 6. Final composite directly to screen
      compositeMat.uniforms.uSunVis.value = smoothSunVis;
      compositeMat.uniforms.uTime.value = timeSec;
      fsMesh.material = compositeMat;
      renderer.setRenderTarget(null);
      renderer.render(fsScene, fsCam);
    }

    function setSize(w, h) {
      const dpr = renderer.getPixelRatio();
      const nw = Math.max(2, Math.floor(w * dpr));
      const nh = Math.max(2, Math.floor(h * dpr));
      sceneRT.setSize(nw, nh);
      bloomA.setSize(Math.max(2, Math.floor(nw * 0.5)), Math.max(2, Math.floor(nh * 0.5)));
      bloomB.setSize(Math.max(2, Math.floor(nw * 0.5)), Math.max(2, Math.floor(nh * 0.5)));
      bloomWideA.setSize(Math.max(2, Math.floor(nw * 0.25)), Math.max(2, Math.floor(nh * 0.25)));
      bloomWideB.setSize(Math.max(2, Math.floor(nw * 0.25)), Math.max(2, Math.floor(nh * 0.25)));
      compositeMat.uniforms.uAspect.value = w / Math.max(1, h);
    }

    return { render, setSize };
  }

  window.SolarisPostFX = { createPostFX };
})();
