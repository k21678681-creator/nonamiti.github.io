import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// Post-processing & PMREM are lazy-loaded ONLY when opening the Modal 3D inspector!
let postfxPromise = null;
function loadPostFX() {
  if (!postfxPromise) {
    postfxPromise = Promise.all([
      import("three/addons/environments/RoomEnvironment.js"),
      import("three/addons/postprocessing/EffectComposer.js"),
      import("three/addons/postprocessing/RenderPass.js"),
      import("three/addons/postprocessing/UnrealBloomPass.js"),
      import("three/addons/postprocessing/OutputPass.js"),
    ]).then(([envMod, compMod, renderMod, bloomMod, outMod]) => ({
      RoomEnvironment: envMod.RoomEnvironment,
      EffectComposer: compMod.EffectComposer,
      RenderPass: renderMod.RenderPass,
      UnrealBloomPass: bloomMod.UnrealBloomPass,
      OutputPass: outMod.OutputPass,
    }));
  }
  return postfxPromise;
}

const loader = new GLTFLoader();
const modelCache = new Map();
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function loadGLB(url) {
  if (!modelCache.has(url)) {
    modelCache.set(
      url,
      new Promise((resolve, reject) => {
        loader.load(
          url,
          (gltf) => resolve(gltf.scene),
          undefined,
          (err) => reject(err)
        );
      })
    );
  }
  return modelCache.get(url).then((scene) => {
    const clone = scene.clone(true);
    clone.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.material = Array.isArray(obj.material)
          ? obj.material.map((m) => m.clone())
          : obj.material.clone();
      }
    });
    return clone;
  });
}

function fitModel(root, targetRadius = 1.45) {
  const box = new THREE.Box3().setFromObject(root);
  const center = box.getCenter(new THREE.Vector3());
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const scale = sphere.radius > 0 ? targetRadius / sphere.radius : 1;
  root.position.sub(center.multiplyScalar(scale));
  root.scale.setScalar(scale);
}

function setupBasicLights(scene, shadows = false, shadowSize = 1024) {
  const hemi = new THREE.HemisphereLight(0xdceaff, 0x1b2236, 1.35);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.55);
  keyLight.position.set(4.4, 5.6, 5.8);
  if (shadows) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    const d = 2.6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.024;
  }
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x88bcff, 0.9);
  fillLight.position.set(-4.5, 2.2, 3.2);
  scene.add(fillLight);

  const warmRim = new THREE.PointLight(0xffcf82, 5.5, 14, 1.5);
  warmRim.position.set(-3.2, 2.2, -2.8);
  scene.add(warmRim);

  const cobaltRim = new THREE.PointLight(0x4d7cff, 4.8, 14, 1.5);
  cobaltRim.position.set(3.4, -1.8, -2.4);
  scene.add(cobaltRim);

  return { hemi, warmRim, cobaltRim, keyLight };
}

class ModelStage {
  constructor(canvas, url, options = {}) {
    this.canvas = canvas;
    this.url = url;
    this.options = options;
    this.disposed = false;
    this.visible = true;
    this.wireframe = false;
    this.useBloom = Boolean(options.bloom);
    this.loadToken = 0;
    this._notifiedReady = false;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: options.bgHex === undefined,
      powerPreference: "high-performance",
    });
    const maxDpr = options.maxDpr || 1.5;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = this.useBloom ? 1.05 : 1.1;
    this.renderer.shadowMap.enabled = Boolean(options.shadows);
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    if (options.bgHex !== undefined) {
      this.scene.background = new THREE.Color(options.bgHex);
    }

    this.camera = new THREE.PerspectiveCamera(
      options.fov || 38,
      Math.max(1, canvas.clientWidth) / Math.max(1, canvas.clientHeight),
      0.1,
      100
    );
    this.camera.position.set(0, 0.25, options.distance || 4.1);

    this.lights = setupBasicLights(this.scene, Boolean(options.shadows), options.shadowSize || 1024);
    this.pivot = new THREE.Group();
    this.scene.add(this.pivot);

    if (this.useBloom) {
      loadPostFX().then(({ RoomEnvironment, EffectComposer, RenderPass, UnrealBloomPass, OutputPass }) => {
        if (this.disposed) return;
        const pmrem = new THREE.PMREMGenerator(this.renderer);
        this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        this.scene.environmentIntensity = 0.68;
        pmrem.dispose();
        if (this.lights.hemi) this.lights.hemi.intensity = 0.3;

        const w = Math.max(1, this.canvas.clientWidth || 640);
        const h = Math.max(1, this.canvas.clientHeight || 390);
        this.composer = new EffectComposer(this.renderer);
        this.composer.addPass(new RenderPass(this.scene, this.camera));
        this.bloomPass = new UnrealBloomPass(
          new THREE.Vector2(w, h),
          this.wireframe ? 0.1 : (this.options.bloomStrength ?? 0.30),
          0.42,
          0.98
        );
        this.composer.addPass(this.bloomPass);
        this.composer.addPass(new OutputPass());
      });
    }

    if (options.orbit) {
      this.controls = new OrbitControls(this.camera, canvas);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.06;
      this.controls.enablePan = false;
      this.controls.enableZoom = options.enableZoom !== false;
      this.controls.minDistance = 2.0;
      this.controls.maxDistance = 8.0;
      this.controls.autoRotate = !prefersReducedMotion;
      this.controls.autoRotateSpeed = options.autoRotateSpeed || 1.15;
    }

    this.resize();
    this.ro = new ResizeObserver(() => requestAnimationFrame(() => this.resize()));
    this.ro.observe(canvas);

    this.io = new IntersectionObserver(
      (entries) => {
        this.visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    this.io.observe(canvas);

    this.setModel(url);

    this.clock = new THREE.Clock();
    this.animate = this.animate.bind(this);
    this.rafId = requestAnimationFrame(this.animate);
  }

  setModel(url) {
    if (!url || this.disposed) return;
    this.url = url;
    const token = ++this.loadToken;
    loadGLB(url)
      .then((model) => {
        if (this.disposed || token !== this.loadToken) return;
        if (this.model) {
          this.pivot.remove(this.model);
        }
        fitModel(model, this.options.radius || 1.45);
        this.model = model;
        this.pivot.add(model);
        this.applyWireframe(this.wireframe);
      })
      .catch((err) => console.error("GLB load error:", url, err));
  }

  applyWireframe(flag) {
    this.wireframe = flag;
    if (this.bloomPass) {
      this.bloomPass.strength = flag ? 0.1 : (this.options.bloomStrength ?? 0.30);
    }
    if (!this.model) return;
    this.model.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          m.wireframe = flag;
        });
      }
    });
  }

  resize() {
    if (this.disposed) return;
    const w = this.canvas.clientWidth || 300;
    const h = this.canvas.clientHeight || 200;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this.composer) {
      this.composer.setSize(w, h);
      this.bloomPass?.setSize(w, h);
    }
  }

  animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);
    if (!this.visible || document.hidden) return;

    const t = this.clock.elapsedTime;
    if (this.controls) {
      this.controls.update();
      if (!prefersReducedMotion) {
        this.pivot.position.y = Math.sin(t * 1.1) * 0.04;
      }
    }

    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    if (this.model && !this._notifiedReady) {
      this._notifiedReady = true;
      this.options.onReady?.();
    }
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.ro?.disconnect();
    this.io?.disconnect();
    this.controls?.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
  }
}

let heroStage = null;
let modalStage = null;

window.Viewer3D = {
  mountHero(canvas, url, onReady) {
    if (!canvas || !url) return;
    heroStage?.dispose();
    heroStage = new ModelStage(canvas, url, {
      fov: 36,
      distance: 4.15,
      radius: 1.48,
      orbit: true,
      enableZoom: false,
      autoRotateSpeed: 1.1,
      shadows: false,
      bloom: false,
      maxDpr: 1.25,
      bgHex: 0x0b0e18,
      onReady,
    });
    return heroStage;
  },

  switchHero(url) {
    if (heroStage && url) heroStage.setModel(url);
  },

  mountCard() {},
  unmountCards() {},

  mountModal(canvas, url, initialWireframe = false) {
    this.unmountModal();
    if (!canvas || !url) return null;
    modalStage = new ModelStage(canvas, url, {
      fov: 38,
      distance: 3.9,
      radius: 1.45,
      orbit: true,
      enableZoom: true,
      autoRotateSpeed: 1.2,
      shadows: true,
      shadowSize: 1024,
      bloom: true,
      bloomStrength: 0.30,
      maxDpr: 1.5,
      bgHex: 0x0b0e18,
    });
    if (initialWireframe) modalStage.applyWireframe(true);
    return modalStage;
  },

  setModalWireframe(flag) {
    modalStage?.applyWireframe(flag);
  },

  unmountModal() {
    if (modalStage) {
      modalStage.dispose();
      modalStage = null;
    }
  },
};

window.dispatchEvent(new CustomEvent("viewer3d:ready"));
