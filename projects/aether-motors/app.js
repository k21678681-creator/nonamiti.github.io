(() => {
  document.documentElement.classList.add("js");

  const header = document.getElementById("site-header");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmtRub = (n) => new Intl.NumberFormat("ru-RU").format(Math.round(n)) + " ₽";

  // 1. Mobile Navigation Drawer
  const burgerBtn = document.getElementById("burger-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const setMenuOpen = (open) => {
    if (!burgerBtn || !mobileDrawer || !header) return;
    burgerBtn.classList.toggle("open", open);
    burgerBtn.setAttribute("aria-expanded", String(open));
    mobileDrawer.classList.toggle("open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    header.classList.toggle("menu-open", open);
  };
  burgerBtn?.addEventListener("click", () => setMenuOpen(!mobileDrawer.classList.contains("open")));
  mobileDrawer?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenuOpen(false)));

  // 2. Header scrolled state & active nav link
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = ["hero", "engineering", "configurator", "specs", "test-drive"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const onScroll = () => {
    if (header) header.classList.toggle("scrolled", window.scrollY > 24);
    const scrollPos = window.scrollY + 180;
    let currentId = "hero";
    sections.forEach((sec) => {
      if (scrollPos >= sec.offsetTop) currentId = sec.id;
    });
    navLinks.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${currentId}`);
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Keep .spotlight query hook for backward compatibility without glow halo
  document.querySelectorAll(".spotlight").forEach((el) => {
    el.dataset.surface = "studio";
  });

  // Scroll Reveal Observer (safe: visible by default when JS is off)
  const revealObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

  // 3. Smooth telemetry counter animation on load
  const counters = document.querySelectorAll(".counter");
  if (!prefersReducedMotion && counters.length) {
    counters.forEach((el) => {
      const target = parseFloat(el.dataset.target || "0");
      const decimals = parseInt(el.dataset.decimals || "0", 10);
      const duration = 900;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(decimals);
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target.toFixed(decimals);
      };
      requestAnimationFrame(tick);
    });
  }

  // 4. Photorealistic Multi-Angle Studio Data
  const TRIMS = [
    { id: "core", name: "GT-01 Core", desc: "AWD, 680 л.с., 3.1 с до 100 км/ч", price: 11400000, accel: 3.1, range: 780, power: 680, topSpeed: 250, torque: "840 Н·м" },
    { id: "performance", name: "GT-01 Performance", desc: "AWD, 920 л.с., 2.1 с до 100 км/ч", price: 13900000, accel: 2.1, range: 740, power: 920, topSpeed: 290, torque: "1 150 Н·м" },
    { id: "track", name: "GT-01 Track Edition", desc: "Tri-Motor, 1 120 л.с., 1.85 с, трек-подвеска", price: 16800000, accel: 1.85, range: 660, power: 1120, topSpeed: 320, torque: "1 420 Н·м" },
  ];

  const PAINTS = [
    { id: "obsidian", name: "Obsidian Matte", price: 0, img: "assets/hero-car.jpg", swatch: "linear-gradient(135deg, #2b303a, #0e1015)" },
    { id: "titanium", name: "Arctic Titanium", price: 240000, img: "assets/car-titanium.jpg", swatch: "linear-gradient(135deg, #eef2f8, #8c98ab)" },
    { id: "slate", name: "Nordic Slate Blue", price: 290000, img: "assets/car-slate.jpg", swatch: "linear-gradient(135deg, #3b6ca8, #142842)" },
    { id: "crimson", name: "Crimson Carbon", price: 380000, img: "assets/car-crimson.jpg", swatch: "linear-gradient(135deg, #dc2626, #520c0c)" },
    { id: "emerald", name: "British Emerald", price: 290000, img: "assets/car-emerald.jpg", swatch: "linear-gradient(135deg, #1b6b50, #0a291f)" },
  ];

  const WHEELS = [
    { id: "aero20", name: '20" Aero Gunmetal', short: '20" Aero', desc: "Тёмный сатин, серебряный суппорт (+20 км)", price: 0, rangeDelta: 20, img: "assets/wheel-aero20.jpg" },
    { id: "forged21", name: '21" Forged Silver', short: '21" Forged', desc: "Полированная ковка, карминовый суппорт", price: 320000, rangeDelta: 0, img: "assets/wheel-forged21.jpg" },
    { id: "carbon22", name: '22" Carbon Ceramic Track', short: '22" Carbon', desc: "Чёрный карбон, золотой суппорт, красный обод", price: 680000, rangeDelta: -25, img: "assets/wheel-carbon22.jpg" },
  ];

  const PACKAGES = [
    { id: "pilot", cam: "lidar", name: "Пакет автопилота Pilot Pro", desc: "LiDAR-сканер 250 м и матричная оптика", price: 450000 },
    { id: "roof", cam: "roof", name: "Электрохромная панорамная крыша", desc: "Мгновенное затемнение стекла по зонам", price: 260000 },
    { id: "audio", cam: "audio", name: "Аудиосистема Spatial 24-ch", desc: "1 800 Вт и активное шумоподавление салона", price: 310000 },
  ];

  [...PAINTS.map((p) => p.img), ...WHEELS.map((w) => w.img)].forEach((src) => {
    const i = new Image();
    i.src = src;
  });

  const state = {
    trimId: "performance",
    paintId: "obsidian",
    wheelId: "forged21",
    packages: new Set(["pilot"]),
    specTab: "powertrain",
    camera: "overview",
    slot: "Городской маршрут, 45 мин",
  };

  const getSelected = () => {
    const trim = TRIMS.find((t) => t.id === state.trimId) || TRIMS[1];
    const paint = PAINTS.find((p) => p.id === state.paintId) || PAINTS[0];
    const wheel = WHEELS.find((w) => w.id === state.wheelId) || WHEELS[1];
    const pkgList = PACKAGES.filter((p) => state.packages.has(p.id));
    const total = trim.price + paint.price + wheel.price + pkgList.reduce((sum, p) => sum + p.price, 0);
    const range = trim.range + wheel.rangeDelta;
    return { trim, paint, wheel, pkgList, total, range };
  };

  // ==========================================================================
  // CINEMATIC GSAP PHOTO STUDIO CAMERA CONTROLLER
  // ==========================================================================
  const carLayer = document.getElementById("studio-car-layer");
  const carImgA = document.getElementById("studio-car-img-a");
  const carImgB = document.getElementById("studio-car-img-b");
  const wheelLayer = document.getElementById("studio-wheel-layer");
  const wheelImgA = document.getElementById("studio-wheel-img-a");
  const wheelImgB = document.getElementById("studio-wheel-img-b");
  const sheenEl = document.getElementById("studio-sheen");
  const hotspotsEl = document.getElementById("studio-hotspots");
  const camLabelEl = document.getElementById("cfg-cam-label");
  const calloutKicker = document.getElementById("callout-kicker");
  const calloutTitle = document.getElementById("callout-title");
  const fxRoof = document.getElementById("fx-roof-tint");
  const fxLidar = document.getElementById("fx-lidar-scan");
  const fxAudio = document.getElementById("fx-audio-rings");

  let currentCarSrc = "assets/hero-car.jpg";
  let currentWheelSrc = "assets/wheel-forged21.jpg";

  function triggerSheen() {
    if (prefersReducedMotion || !sheenEl || typeof window.gsap === "undefined") return;
    gsap.fromTo(sheenEl, { xPercent: -120, opacity: 0.9 }, { xPercent: 140, opacity: 0, duration: 0.85, ease: "power2.out" });
  }

  function crossfadeImage(imgA, imgB, newSrc) {
    if (!imgA || !imgB) return;
    if (prefersReducedMotion || typeof window.gsap === "undefined") {
      imgA.src = newSrc;
      return;
    }
    imgB.src = newSrc;
    gsap.killTweensOf(imgB);
    gsap.fromTo(
      imgB,
      { opacity: 0 },
      {
        opacity: 1,
        duration: 0.42,
        ease: "power2.out",
        onComplete: () => {
          imgA.src = newSrc;
          gsap.set(imgB, { opacity: 0 });
        },
      }
    );
  }

  const CAM_META = {
    overview: { label: "Общий план, 3/4", origin: "55% 58%", scale: 1.0 },
    wheels: { label: "Макро-подлёт: колесо", origin: "62% 72%", scale: 2.25 },
    trim: { label: "Стойка и аэродинамика", origin: "50% 64%", scale: 1.48 },
    roof: { label: "Фокус: панорамная крыша", origin: "65% 56%", scale: 2.1 },
    lidar: { label: "Фокус: оптика и LiDAR", origin: "50% 65%", scale: 2.05 },
    audio: { label: "Фокус: кокпит Spatial", origin: "75% 60%", scale: 1.95 },
  };

  function updateCallout(camKey) {
    const { trim, paint, wheel } = getSelected();
    if (!calloutKicker || !calloutTitle) return;
    if (camKey === "overview") { calloutKicker.textContent = "Окраска кузова"; calloutTitle.textContent = paint.name; }
    else if (camKey === "wheels") { calloutKicker.textContent = "Колёса и тормоза"; calloutTitle.textContent = wheel.name; }
    else if (camKey === "trim") { calloutKicker.textContent = `${trim.power} л.с., ${trim.accel} с`; calloutTitle.textContent = trim.name; }
    else if (camKey === "roof") { calloutKicker.textContent = state.packages.has("roof") ? "Электрохром активен" : "Базовое остекление"; calloutTitle.textContent = "Панорамная крыша"; }
    else if (camKey === "lidar") { calloutKicker.textContent = state.packages.has("pilot") ? "Pilot Pro, 250 м LiDAR" : "Стандартная оптика"; calloutTitle.textContent = "Матричные фары и LiDAR"; }
    else if (camKey === "audio") { calloutKicker.textContent = state.packages.has("audio") ? "1 800 Вт, 24 канала" : "Базовая акустика"; calloutTitle.textContent = "Кокпит Spatial Audio"; }
  }

  function flyCamera(camKey) {
    const prevCam = state.camera;
    state.camera = camKey;
    const meta = CAM_META[camKey] || CAM_META.overview;

    if (camLabelEl) camLabelEl.textContent = meta.label;
    document.querySelectorAll("[data-cam].cam-pill").forEach((b) => b.classList.toggle("active", b.dataset.cam === camKey));
    if (hotspotsEl) hotspotsEl.classList.toggle("hidden", camKey !== "overview");
    updateCallout(camKey);
    if (fxRoof) fxRoof.classList.toggle("active", state.packages.has("roof"));

    if (prefersReducedMotion || typeof window.gsap === "undefined") {
      if (wheelLayer) wheelLayer.style.opacity = camKey === "wheels" ? "1" : "0";
      if (carLayer) carLayer.style.transform = camKey === "overview" ? "scale(1)" : `scale(${meta.scale})`;
      return;
    }

    gsap.killTweensOf([carLayer, wheelLayer]);

    if (camKey === "wheels") {
      if (prevCam !== "wheels") {
        gsap.set(carLayer, { transformOrigin: "62% 72%" });
        gsap.to(carLayer, { scale: 2.35, duration: 0.62, ease: "power3.inOut" });
        gsap.fromTo(wheelLayer, { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1.0, duration: 0.6, delay: 0.2, ease: "power3.out" });
      } else {
        gsap.fromTo(wheelLayer, { scale: 1.045 }, { scale: 1.0, duration: 0.42, ease: "power2.out" });
      }
    } else {
      if (prevCam === "wheels") {
        gsap.to(wheelLayer, { opacity: 0, scale: 1.08, duration: 0.42, ease: "power2.inOut" });
      }
      gsap.set(carLayer, { transformOrigin: meta.origin });
      gsap.to(carLayer, { scale: meta.scale, duration: 0.8, ease: "power3.inOut" });

      if (camKey === "lidar" && state.packages.has("pilot") && fxLidar) {
        gsap.fromTo(fxLidar, { opacity: 0, yPercent: -40 }, { opacity: 0.9, yPercent: 50, duration: 0.9, delay: 0.3, ease: "power2.inOut", onComplete: () => gsap.to(fxLidar, { opacity: 0, duration: 0.3 }) });
      }
      if (camKey === "audio" && state.packages.has("audio") && fxAudio) {
        gsap.fromTo(fxAudio, { opacity: 0.9, scale: 0.35 }, { opacity: 0, scale: 1.5, duration: 1.05, delay: 0.25, ease: "power2.out" });
      }
    }
  }

  document.querySelectorAll("[data-cam]").forEach((btn) => btn.addEventListener("click", () => flyCamera(btn.dataset.cam)));

  function renderBookingRecap() {
    const { trim, paint, wheel, pkgList, total, range } = getSelected();
    const img = document.getElementById("recap-img");
    if (img) img.src = paint.img;
    document.getElementById("recap-trim-badge").textContent = trim.name;
    document.getElementById("recap-title").textContent = `AETHER ${trim.name}`;
    document.getElementById("recap-price").textContent = fmtRub(total);
    document.getElementById("recap-list").innerHTML = `
      <li><span>Цвет кузова</span><strong>${paint.name}</strong></li>
      <li><span>Колёсные диски</span><strong>${wheel.name}</strong></li>
      <li><span>Динамика и запас хода</span><strong>${trim.accel} с, ${range} км</strong></li>
      <li><span>Пакеты</span><strong>${pkgList.length ? pkgList.map((p) => p.name.split(" ").slice(-2).join(" ")).join(", ") : "Базовая"}</strong></li>
    `;
  }

  function renderConfigurator(focusCamera = null) {
    const { trim, paint, wheel, total, range } = getSelected();

    document.getElementById("cfg-badge-trim").textContent = trim.name;
    document.getElementById("cfg-badge-paint").textContent = paint.name;
    document.getElementById("cfg-paint-label").textContent = paint.price > 0 ? `${paint.name} (+${fmtRub(paint.price)})` : `${paint.name} (в базе)`;

    document.getElementById("cfg-accel").textContent = `${trim.accel} с`;
    document.getElementById("cfg-range").textContent = `${range} км`;
    document.getElementById("cfg-power").textContent = `${trim.power} л.с.`;
    document.getElementById("cfg-wheel-short").textContent = wheel.short;

    document.getElementById("cfg-total-price").textContent = fmtRub(total);
    document.getElementById("cfg-lease").textContent = `Лизинг от ${fmtRub(total * 0.0142)} / мес`;
    const headerPrice = document.getElementById("header-price");
    if (headerPrice) headerPrice.textContent = fmtRub(total);

    if (paint.img !== currentCarSrc) {
      currentCarSrc = paint.img;
      crossfadeImage(carImgA, carImgB, paint.img);
      triggerSheen();
    }
    if (wheel.img !== currentWheelSrc) {
      currentWheelSrc = wheel.img;
      crossfadeImage(wheelImgA, wheelImgB, wheel.img);
      triggerSheen();
    }

    const paintsEl = document.getElementById("cfg-paints");
    paintsEl.innerHTML = PAINTS.map(
      (p) => `<button type="button" class="swatch ${p.id === state.paintId ? "selected" : ""}" data-paint="${p.id}" title="${p.name}" aria-label="${p.name}"><span class="swatch-dot" style="background:${p.swatch}"></span></button>`
    ).join("");
    paintsEl.querySelectorAll("[data-paint]").forEach((btn) => {
      btn.onclick = () => { state.paintId = btn.dataset.paint; renderConfigurator("overview"); };
    });

    const wheelsEl = document.getElementById("cfg-wheels");
    wheelsEl.innerHTML = WHEELS.map(
      (w) => `<button type="button" class="cfg-option ${w.id === state.wheelId ? "selected" : ""}" data-wheel="${w.id}"><div><div class="opt-title">${w.name}</div><div class="opt-sub">${w.desc}</div></div><span class="opt-price">${w.price ? "+" + fmtRub(w.price) : "Включено"}</span></button>`
    ).join("");
    wheelsEl.querySelectorAll("[data-wheel]").forEach((btn) => {
      btn.onclick = () => { state.wheelId = btn.dataset.wheel; renderConfigurator("wheels"); renderSpecs(); };
    });

    const trimsEl = document.getElementById("cfg-trims");
    trimsEl.innerHTML = TRIMS.map(
      (t) => `<button type="button" class="cfg-option ${t.id === state.trimId ? "selected" : ""}" data-trim="${t.id}"><div><div class="opt-title">${t.name}</div><div class="opt-sub">${t.desc}</div></div><span class="opt-price">${fmtRub(t.price)}</span></button>`
    ).join("");
    trimsEl.querySelectorAll("[data-trim]").forEach((btn) => {
      btn.onclick = () => { state.trimId = btn.dataset.trim; renderConfigurator("trim"); renderSpecs(); };
    });

    const pkgsEl = document.getElementById("cfg-packages");
    pkgsEl.innerHTML = PACKAGES.map((pk) => {
      const active = state.packages.has(pk.id);
      return `<button type="button" class="cfg-option ${active ? "selected" : ""}" data-pkg="${pk.id}" data-pkg-cam="${pk.cam}" aria-pressed="${active}"><div><div class="opt-title">${pk.name}</div><div class="opt-sub">${pk.desc}</div></div><span class="opt-price">${active ? "Выбрано, +" + fmtRub(pk.price) : "+" + fmtRub(pk.price)}</span></button>`;
    }).join("");
    pkgsEl.querySelectorAll("[data-pkg]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.pkg;
        if (state.packages.has(id)) state.packages.delete(id);
        else state.packages.add(id);
        renderConfigurator(btn.dataset.pkgCam);
      };
    });

    renderBookingRecap();
    if (focusCamera) flyCamera(focusCamera);
    else updateCallout(state.camera);
  }

  document.getElementById("cfg-reset")?.addEventListener("click", () => {
    state.trimId = "performance";
    state.paintId = "obsidian";
    state.wheelId = "forged21";
    state.packages = new Set(["pilot"]);
    renderConfigurator("overview");
    renderSpecs();
  });

  // 5. Specifications Table (uses GPU transform: scaleX instead of animating width)
  function renderSpecs() {
    const { trim, range } = getSelected();
    const tableEl = document.getElementById("spec-table");
    if (!tableEl) return;

    const specsData = {
      powertrain: [
        ["Выбранная версия", trim.name, trim.id === "track" ? 100 : trim.id === "performance" ? 80 : 60],
        ["Пиковая мощность", `${trim.power} л.с.`, Math.round((trim.power / 1120) * 100)],
        ["Максимальный крутящий момент", trim.torque, trim.id === "track" ? 100 : trim.id === "performance" ? 81 : 59],
        ["Разгон 0–100 км/ч", `${trim.accel} с`, Math.round((1.85 / trim.accel) * 100)],
        ["Максимальная скорость", `${trim.topSpeed} км/ч`, Math.round((trim.topSpeed / 320) * 100)],
        ["Привод", trim.id === "track" ? "Tri-Motor AWD" : "Dual-Motor AWD", trim.id === "track" ? 100 : 78],
      ],
      battery: [
        ["Ёмкость батареи (брутто / нетто)", "118 / 112 кВт·ч", 95],
        ["Бортовая архитектура", "800 В", 100],
        ["Запас хода (WLTP, с учётом дисков)", `${range} км`, Math.round((range / 800) * 100)],
        ["Максимальная мощность DC-зарядки", "380 кВт", 96],
        ["Время зарядки 10–80%", "14 минут", 92],
        ["Тепловой насос и предпрогрев", "В базе", 100],
      ],
      chassis: [
        ["Длина × Ширина × Высота", "4 960 × 1 970 × 1 385 мм", 88],
        ["Колёсная база", "2 980 мм", 90],
        ["Коэффициент аэродинамики (Cd)", "0.19", 98],
        ["Подвеска", "Пневмо, 2 камеры", 94],
        ["Снаряжённая масса", "2 140 кг (49:51)", 82],
        ["Объём багажников", "460 + 68 л", 84],
      ],
    };

    const rows = specsData[state.specTab] || specsData.powertrain;
    tableEl.innerHTML = rows
      .map(([k, v, pct]) => `<div class="spec-row"><span class="spec-key">${k}</span><div class="spec-bar-track"><div class="spec-bar-fill" style="transform:scaleX(${(pct / 100).toFixed(2)})"></div></div><span class="spec-val">${v}</span></div>`)
      .join("");
  }

  const tabsEl = document.getElementById("spec-tabs");
  tabsEl?.querySelectorAll(".spec-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.specTab = tab.dataset.tab;
      tabsEl.querySelectorAll(".spec-tab").forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      renderSpecs();
    });
  });

  // 6. Test-Drive Demo Booking Form (honest local preview, no fake network send)
  const dateInput = document.getElementById("td-date");
  if (dateInput) {
    const tomorrow = new Date(Date.now() + 86400000);
    const iso = tomorrow.toISOString().split("T")[0];
    dateInput.min = iso;
    dateInput.value = iso;
  }

  document.querySelectorAll(".slot-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.slot = btn.dataset.format || btn.textContent.trim();
      document.querySelectorAll(".slot-pill").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  const bookingForm = document.getElementById("booking-form");
  const bookingConfirmed = document.getElementById("booking-confirmed");

  bookingForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const { trim, paint, wheel } = getSelected();
    const city = document.getElementById("td-city").value;
    const date = document.getElementById("td-date").value;
    const name = document.getElementById("td-name").value.trim();
    const code = `AET-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    document.getElementById("confirm-details").textContent =
      `Демо-предпросмотр для ${name}: ${trim.name} (${paint.name}, ${wheel.short}), ${date}, ${city}. Формат: ${state.slot}. Запрос на сервер не отправлялся.`;
    document.getElementById("confirm-code").textContent = code;
    bookingForm.hidden = true;
    bookingConfirmed.hidden = false;
  });

  document.getElementById("booking-rebook")?.addEventListener("click", () => {
    bookingConfirmed.hidden = true;
    bookingForm.hidden = false;
  });

  renderConfigurator(null);
  renderSpecs();
})();
