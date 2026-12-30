(() => {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };

  // ==========================================================================
  // 0. I18N DICTIONARY (RU / EN) & THEME MANAGEMENT (NOCTURNE DARK DEFAULT)
  // ==========================================================================
  const I18N = {
    ru: {
      pageTitle: `${data.name}: 3D-арт, сайты и интерактивный веб`,
      preloaderTitle: data.name,
      preloaderSub: "Галерея 3D и веба",
      navWork: "Проекты",
      navServices: "Услуги",
      navCraft: "Подход",
      navExp: "Опыт",
      navContact: "Контакт",
      heroLine1: data.name,
      heroLine2: "3D-арт и живой веб",
      heroCtaWork: "Смотреть проекты",
      heroCtaTg: `Telegram ${data.telegramHandle}`,
      metaLocation: "Локация",
      metaTime: "Местное время",
      metaStatus: "Статус",
      tabSculpture: "Скульптура",
      pedestalInspect: "Кейс и рендер",
      workTitle: "Избранные работы",
      filterAll: "Все",
      servicesTitle: "Услуги и сроки",
      servicesNote: "Понятный формат работы: от быстрого прототипа до готового запуска.",
      servicesBannerKicker: "Быстрый старт без риска",
      servicesBannerText: "Пришлите короткое описание задачи в Telegram — за 1 день соберу бесплатный концепт первого экрана или план реализации с точной сметой.",
      servicesBannerCta: "Обсудить задачу в Telegram",
      craftTitle: "Инженерия, свет и живое движение",
      craft1Title: "3D-моделирование и рендер",
      craft1Text: "Собираю чистые mid-poly и hard-surface модели в Blender 5.3, ставлю студийный свет в Cycles и экспортирую оптимизированный GLB в браузер.",
      craft2Title: "Интерактивная хореография",
      craft2Text: "Прорабатываю скролл-сценарии на GSAP ScrollTrigger, оптические эффекты Liquid Glass и микроанимации на GPU без просадок частоты кадров.",
      craft3Title: "Веб-приложения и интерфейсы",
      craft3Text: "Проектирую адаптивные сайты, 3D-симуляторы и продуктовые конфигураторы с вниманием к типографике, доступности и скорости отклика.",
      craft4Title: "Инструменты и стек",
      expTitle: "Опыт работы",
      expNote: "Практика на стыке веб-разработки, интерфейсного дизайна и 3D-графики.",
      contactLine1: "Давайте создадим",
      contactLine2: "выразительный проект",
      contactSub: "Открыт к созданию сайтов, интерактивных 3D-витрин, моделям в Blender и совместным проектам.",
      contactCtaTg: `Написать в Telegram (${data.telegramHandle})`,
      contactCtaEmail: "Написать на почту",
      footerHint: 'Быстрая навигация <kbd>Ctrl K</kbd>',
      modeRender: "Рендер",
      modeWire: "Сетка",
      downloadGlb: "Скачать GLB",
      hintRender: "Blender Cycles Render",
      hint3d: "360° drag, Bloom и тени",
      hintWire: "Топология (Wireframe)",
      cursorSpin: "Крутить",
      cursor3d: "Рендер и 3D",
      cursorOpen: "Открыть",
      cmdPlaceholder: "Перейти к разделу, кейсу или скопировать почту...",
      cmdNotFound: "Ничего не найдено",
      toastCopied: `Скопировано: ${data.email}`,
      toastDark: "Включена тёмная тема",
      toastLight: "Включена светлая тема",
      toastLang: "Язык: Русский",
    },
    en: {
      pageTitle: `${data.nameEn}: 3D Art, Websites & Interactive Web`,
      preloaderTitle: data.nameEn,
      preloaderSub: "3D & Web Atelier",
      navWork: "Projects",
      navServices: "Services",
      navCraft: "Craft",
      navExp: "Experience",
      navContact: "Contact",
      heroLine1: data.nameEn,
      heroLine2: "3D Art & Living Web",
      heroCtaWork: "Explore Projects",
      heroCtaTg: `Telegram ${data.telegramHandle}`,
      metaLocation: "Location",
      metaTime: "Local Time",
      metaStatus: "Status",
      tabSculpture: "Sculpture",
      pedestalInspect: "Case & Render",
      workTitle: "Selected Works",
      filterAll: "All",
      servicesTitle: "Services & Timeline",
      servicesNote: "Clear scope, transparent timelines, and working results from day one.",
      servicesBannerKicker: "Zero-Risk First Step",
      servicesBannerText: "Send a short brief on Telegram — within 24 hours I'll share a free first-screen concept or a clear scope with exact pricing.",
      servicesBannerCta: "Discuss on Telegram",
      craftTitle: "Engineering, Light & Kinetic Motion",
      craft1Title: "3D Modeling & Rendering",
      craft1Text: "Building clean mid-poly and hard-surface models in Blender 5.3, lighting in Cycles, and shipping optimized GLB assets to the browser.",
      craft2Title: "Interactive Choreography",
      craft2Text: "Crafting GSAP ScrollTrigger sequences, Snell optical Liquid Glass surfaces, and smooth 60 FPS GPU micro-interactions.",
      craft3Title: "Web Apps & Interfaces",
      craft3Text: "Designing responsive websites, real-time 3D simulators, and product configurators with sharp typography and accessibility.",
      craft4Title: "Tools & Stack",
      expTitle: "Experience",
      expNote: "Hands-on work at the intersection of frontend engineering, interface design, and 3D graphics.",
      contactLine1: "Let's build something",
      contactLine2: "unforgettable together",
      contactSub: "Available for bespoke websites, interactive 3D showcases, Blender assets, and creative collaborations.",
      contactCtaTg: `Message on Telegram (${data.telegramHandle})`,
      contactCtaEmail: "Send an Email",
      footerHint: 'Quick navigation <kbd>Ctrl K</kbd>',
      modeRender: "Render",
      modeWire: "Wireframe",
      downloadGlb: "Download GLB",
      hintRender: "Blender Cycles Render",
      hint3d: "360° drag, Bloom & shadows",
      hintWire: "Mesh Topology (Wireframe)",
      cursorSpin: "Drag 360°",
      cursor3d: "Render & 3D",
      cursorOpen: "Open",
      cmdPlaceholder: "Jump to a section, project, Telegram, or copy email...",
      cmdNotFound: "Nothing found",
      toastCopied: `Copied: ${data.email}`,
      toastDark: "Dark theme enabled",
      toastLight: "Light theme enabled",
      toastLang: "Language: English",
    },
  };

  let currentLang = (() => {
    try {
      return localStorage.getItem("krechetov_lang") === "en" ? "en" : "ru";
    } catch {
      return "ru";
    }
  })();

  const t = (key) => (I18N[currentLang] && I18N[currentLang][key]) || I18N.ru[key] || "";

  let currentTheme = (() => {
    try {
      return localStorage.getItem("krechetov_theme") === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  })();

  const applyTheme = (theme) => {
    currentTheme = theme;
    if (theme === "light") {
      document.documentElement.dataset.theme = "light";
    } else {
      delete document.documentElement.dataset.theme;
    }
    const sun = document.getElementById("theme-icon-sun");
    const moon = document.getElementById("theme-icon-moon");
    if (sun) sun.style.display = theme === "dark" ? "block" : "none";
    if (moon) moon.style.display = theme === "light" ? "block" : "none";
    try {
      localStorage.setItem("krechetov_theme", theme);
    } catch {
      // Ignore storage errors
    }
  };
  applyTheme(currentTheme);

  // Toast helper
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  };

  document.getElementById("theme-toggle")?.addEventListener("click", () => {
    applyTheme(currentTheme === "dark" ? "light" : "dark");
    showToast(currentTheme === "dark" ? t("toastDark") : t("toastLight"));
  });

  // ==========================================================================
  // 1. PURE GPU SLIDING LIQUID PILL INDICATOR (60-120 FPS, ZERO SVG READBACKS)
  // ==========================================================================
  const syncLiquidBar = (bar) => {
    if (!bar) return;
    let pill = bar.querySelector(":scope > .liquid-pill");
    if (!pill) {
      pill = document.createElement("span");
      pill.className = "liquid-pill";
      pill.setAttribute("aria-hidden", "true");
      bar.prepend(pill);
    }
    const active = bar.querySelector('.active, [aria-selected="true"], [aria-current="true"]');
    if (!active || bar.offsetWidth === 0 || active.offsetWidth === 0) {
      pill.style.opacity = "0";
      return;
    }
    const x = active.offsetLeft;
    const w = active.offsetWidth;
    pill.style.width = `${Math.round(w)}px`;
    pill.style.transform = `translate3d(${Math.round(x)}px, 0, 0)`;
    pill.style.opacity = "1";
  };

  const syncAllLiquidBars = () => {
    document.querySelectorAll("[data-liquid-tabs]").forEach(syncLiquidBar);
  };
  window.addEventListener("resize", () => requestAnimationFrame(syncAllLiquidBars), { passive: true });

  // ==========================================================================
  // 2. DYNAMIC CONTENT RENDERERS (LANGUAGE-AWARE RU / EN)
  // ==========================================================================
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(data.email);
      showToast(t("toastCopied"));
    } catch {
      showToast(`Email: ${data.email}`);
    }
  };
  document.getElementById("contact-copy-email")?.addEventListener("click", copyEmail);

  // Live Moscow Clock
  const clockEl = document.getElementById("live-clock");
  const updateClock = () => {
    if (!clockEl) return;
    try {
      clockEl.textContent = new Intl.DateTimeFormat("ru-RU", {
        timeZone: data.timezone || undefined,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(new Date());
    } catch {
      clockEl.textContent = new Date().toLocaleTimeString("ru-RU");
    }
  };
  updateClock();
  setInterval(updateClock, 1000);

  // Category state (uses canonical RU category keys internally)
  const rawCategories = ["ALL", ...new Set(data.projects.map((p) => p.category))];
  let activeCategory = "ALL";

  const getCategoryLabel = (catKey) => {
    if (catKey === "ALL") return t("filterAll");
    const match = data.projects.find((p) => p.category === catKey);
    if (!match) return catKey;
    return currentLang === "en" ? match.categoryEn || match.category : match.category;
  };

  const filtersEl = document.getElementById("project-filters");
  const gridEl = document.getElementById("projects-grid");

  const renderFilters = () => {
    if (!filtersEl) return;
    filtersEl.innerHTML = rawCategories
      .map(
        (catKey) => `
        <button type="button" class="filter-btn ${catKey === activeCategory ? "active" : ""}" data-category="${catKey}" role="tab" aria-selected="${catKey === activeCategory}">
          ${getCategoryLabel(catKey)}
        </button>`
      )
      .join("");

    filtersEl.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.category;
        filtersEl.querySelectorAll(".filter-btn").forEach((b) => {
          const isAct = b.dataset.category === activeCategory;
          b.classList.toggle("active", isAct);
          b.setAttribute("aria-selected", String(isAct));
        });
        syncLiquidBar(filtersEl);
        renderProjects(true);
      });
    });

    requestAnimationFrame(() => syncLiquidBar(filtersEl));
  };

  const renderProjects = (animateSwap = false) => {
    if (!gridEl) return;
    window.Viewer3D?.unmountCards();

    const list =
      activeCategory === "ALL"
        ? data.projects
        : data.projects.filter((p) => p.category === activeCategory);

    gridEl.innerHTML = list
      .map((p) => {
        const isEn = currentLang === "en";
        const pTitle = isEn ? p.titleEn || p.title : p.title;
        const pCat = isEn ? p.categoryEn || p.category : p.category;
        const pSummary = isEn ? p.summaryEn || p.summary : p.summary;
        const pTags = isEn ? p.tagsEn || p.tags : p.tags;
        const cardImg = p.renderImage || p.image;
        const isHybrid3D = Boolean(p.renderImage && p.model);
        const badgeText = isHybrid3D
          ? `${pCat}, Cycles & 3D`
          : `${pCat}, ${p.year}`;
        const cursorTxt = isHybrid3D ? t("cursor3d") : t("cursorOpen");
        return `
        <button type="button" class="project-card ${p.layout}" data-project-id="${p.id}" data-cursor="${cursorTxt}">
          <div class="project-stage">
            ${
              cardImg
                ? `<img src="${cardImg}" alt="${pTitle}" class="project-cover-img ${isHybrid3D ? "render-cover" : ""}" />`
                : `<canvas class="project-canvas" data-model="${p.model}"></canvas>`
            }
            <div class="project-stage-meta">
              <span class="project-badge">${badgeText}</span>
              <span class="project-num">${p.index}</span>
            </div>
          </div>
          <div class="project-info">
            <div class="project-title-row">
              <h3 class="project-title">${pTitle}</h3>
              <span class="project-arrow" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M7 7h10v10"></path>
                  <path d="M7 17 17 7"></path>
                </svg>
              </span>
            </div>
            <p class="project-desc">${pSummary}</p>
            <div class="project-tags">
              ${pTags.map((tg) => `<span class="tag">${tg}</span>`).join("")}
            </div>
          </div>
        </button>`;
      })
      .join("");

    const cards = gridEl.querySelectorAll(".project-card");
    cards.forEach((card) => {
      const canvas = card.querySelector("canvas");
      const modelUrl = canvas?.dataset.model;
      let stage = null;

      if (canvas && modelUrl) {
        whenViewerReady((v3d) => {
          stage = v3d.mountCard(canvas, modelUrl);
        });
      }

      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        stage?.setPointer(nx * 2 - 1, ny * 2 - 1);
        if (!prefersReducedMotion) {
          const rx = (0.5 - ny) * 4.5;
          const ry = (nx - 0.5) * 4.5;
          card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-5px)`;
        }
      });

      card.addEventListener("pointerleave", () => {
        stage?.setPointer(0, 0);
        card.style.transform = "";
      });

      card.addEventListener("click", () => openProjectModal(card.dataset.projectId));
    });

    if (animateSwap && !prefersReducedMotion && typeof window.gsap !== "undefined") {
      gsap.from(cards, {
        y: 26,
        opacity: 0,
        duration: 0.55,
        stagger: 0.07,
        ease: "expo.out",
        clearProps: "transform,opacity",
      });
    }

    bindCursorTargets();
  };

  const renderStaticSections = () => {
    const isEn = currentLang === "en";
    document.documentElement.lang = currentLang;
    document.title = t("pageTitle");

    // Translate all data-i18n nodes
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      const val = t(key);
      if (!val) return;
      if (key === "footerHint") {
        el.innerHTML = val;
      } else {
        el.textContent = val;
      }
    });

    setText("brand-name", data.brand);
    setText("hero-status", isEn ? data.statusEn : data.status);
    setText("hero-subtitle", isEn ? data.subtitleEn : data.subtitle);
    setText("about-text", isEn ? data.about.textEn : data.about.text);
    setText("about-location", isEn ? data.locationEn : data.location);
    setText("contact-email-text", data.email);
    setText("footer-copy", `© ${new Date().getFullYear()} ${isEn ? data.nameEn : data.name}`);
    setText("lang-toggle-label", isEn ? "RU" : "EN");

    const heroPed = document.getElementById("hero-pedestal");
    if (heroPed) heroPed.dataset.cursor = t("cursorSpin");

    const cmdInputEl = document.getElementById("cmd-input");
    if (cmdInputEl) cmdInputEl.placeholder = t("cmdPlaceholder");

    const emailLink = document.getElementById("contact-email-link");
    if (emailLink) emailLink.href = `mailto:${data.email}`;
    const tgHero = document.getElementById("hero-tg-link");
    const tgContact = document.getElementById("contact-tg-link");
    const tgServices = document.getElementById("services-tg-link");
    if (tgHero) tgHero.href = data.telegram;
    if (tgContact) tgContact.href = data.telegram;
    if (tgServices) tgServices.href = data.telegram;

    const servicesEl = document.getElementById("services-grid");
    if (servicesEl && Array.isArray(data.services)) {
      servicesEl.innerHTML = data.services
        .map((svc) => {
          const title = isEn ? svc.titleEn || svc.title : svc.title;
          const price = isEn ? svc.priceEn || svc.price : svc.price;
          const timeline = isEn ? svc.timelineEn || svc.timeline : svc.timeline;
          const desc = isEn ? svc.descEn || svc.desc : svc.desc;
          const delivs = isEn ? svc.deliverablesEn || svc.deliverables : svc.deliverables;
          const cta = isEn ? svc.ctaEn || svc.cta : svc.cta;
          return `
          <article class="service-card">
            <div class="service-card-top">
              <span class="service-num">${svc.index}</span>
              <span class="service-timeline">${timeline}</span>
            </div>
            <h3 class="service-title">${title}</h3>
            <p class="service-desc">${desc}</p>
            <div class="service-tags">
              ${delivs.map((item) => `<span class="tag">${item}</span>`).join("")}
            </div>
            <div class="service-card-foot">
              <span class="service-price">${price}</span>
              <a href="${data.telegram}" target="_blank" rel="noopener noreferrer" class="service-cta" data-cursor="Telegram">
                <span>${cta}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M7 7h10v10"></path>
                  <path d="M7 17 17 7"></path>
                </svg>
              </a>
            </div>
          </article>`;
        })
        .join("");
    }

    const statsEl = document.getElementById("about-stats");
    if (statsEl) {
      statsEl.innerHTML = data.about.stats
        .map(
          (s) => `
          <div>
            <div class="metric-val">${s.value}</div>
            <div class="metric-lbl">${isEn ? s.labelEn : s.label}</div>
          </div>`
        )
        .join("");
    }

    const stackEl = document.getElementById("stack-pills");
    if (stackEl) {
      stackEl.innerHTML = data.stack.map((item) => `<span class="stack-pill">${item}</span>`).join("");
    }

    const expEl = document.getElementById("experience-list");
    if (expEl) {
      expEl.innerHTML = data.experience
        .map(
          (item) => `
          <article class="exp-row">
            <div class="exp-period">${isEn ? item.periodEn : item.period}</div>
            <div>
              <h3 class="exp-role">${isEn ? item.roleEn : item.role}</h3>
              <div class="exp-company">${isEn ? item.companyEn : item.company}</div>
            </div>
            <p class="exp-desc">${isEn ? item.descEn : item.desc}</p>
          </article>`
        )
        .join("");
    }

    const socialsEl = document.getElementById("social-links");
    if (socialsEl) {
      socialsEl.innerHTML = data.socials
        .map((s) => {
          const isExternal = s.url.startsWith("http");
          const extAttrs = isExternal ? 'target="_blank" rel="noopener noreferrer"' : "";
          return `
          <a href="${s.url}" class="social-pill magnetic" ${extAttrs}>
            <span>${s.label}</span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M7 7h10v10"></path>
              <path d="M7 17 17 7"></path>
            </svg>
          </a>`;
        })
        .join("");
    }
  };

  document.getElementById("lang-toggle")?.addEventListener("click", () => {
    currentLang = currentLang === "ru" ? "en" : "ru";
    try {
      localStorage.setItem("krechetov_lang", currentLang);
    } catch {
      // Ignore
    }
    renderStaticSections();
    renderFilters();
    renderProjects(false);
    requestAnimationFrame(() => syncAllLiquidBars());
    if (activeModalProject) {
      populateModalCopy(activeModalProject);
      setModalViewMode(activeModalMode);
    }
    showToast(t("toastLang"));
  });

  // ==========================================================================
  // 3. INSTANT ZERO-LAG HERO ENTRANCE (No blocking curtain preloader)
  // ==========================================================================
  const runHeroEntrance = () => {
    if (prefersReducedMotion || typeof window.gsap === "undefined") return;
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".hero-line-inner", { yPercent: 105, duration: 0.85, stagger: 0.10, clearProps: "transform" })
      .from(".hero-lead, .hero-actions, .hero-meta-bar", { y: 18, opacity: 0, duration: 0.65, stagger: 0.07, clearProps: "transform,opacity" }, "-=0.52")
      .from("#hero-pedestal", { y: 24, opacity: 0, duration: 0.78, clearProps: "transform,opacity" }, "-=0.65");
  };
  requestAnimationFrame(runHeroEntrance);

  // ==========================================================================
  // 4. HERO INTERACTIVE 3D PEDESTAL (Lazy dynamic import AFTER Hero settles!)
  // ==========================================================================
  let viewerLoadPromise = null;
  const ensureViewer3D = () => {
    if (window.Viewer3D) return Promise.resolve(window.Viewer3D);
    if (!viewerLoadPromise) {
      viewerLoadPromise = import("./viewer3d.js?v=fast3").then(() => window.Viewer3D);
    }
    return viewerLoadPromise;
  };

  const whenViewerReady = (fn) => {
    ensureViewer3D().then((v3d) => {
      if (v3d) fn(v3d);
    });
  };

  let activeHeroProjectRef = "eden-sanctuary";
  const heroPedestalEl = document.getElementById("hero-pedestal");
  const heroCanvas = document.getElementById("hero-3d-canvas");
  const heroPoster = document.getElementById("hero-pedestal-poster");
  const pedestalCaption = document.getElementById("pedestal-caption");
  const pedestalTabs = document.getElementById("pedestal-tabs");
  const pedestalInspectBtn = document.getElementById("pedestal-inspect-btn");

  let hero3DMounted = false;
  let initialHeroUrl = "models/eden-sanctuary.glb";
  const startHero3D = (urlOverride) => {
    if (hero3DMounted) {
      if (urlOverride) window.Viewer3D?.switchHero(urlOverride);
      return;
    }
    hero3DMounted = true;
    whenViewerReady((v3d) => {
      if (heroCanvas) {
        v3d.mountHero(heroCanvas, urlOverride || initialHeroUrl, () => {
          heroCanvas.classList.add("is-ready");
          heroPoster?.classList.add("is-hidden");
        });
      }
    });
  };

  // Start Hero 3D ONLY after the entrance animation is 100% finished (or immediately on interaction!)
  const scheduleHero3D = () => {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(() => startHero3D(), { timeout: 1800 });
    } else {
      setTimeout(() => startHero3D(), 1150);
    }
  };
  setTimeout(scheduleHero3D, prefersReducedMotion ? 150 : 1050);
  heroPedestalEl?.addEventListener("pointerenter", () => startHero3D(), { once: true, passive: true });
  heroPedestalEl?.addEventListener("pointerdown", () => startHero3D(), { once: true, passive: true });

  pedestalTabs?.querySelectorAll(".pedestal-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      pedestalTabs.querySelectorAll(".pedestal-tab").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      syncLiquidBar(pedestalTabs);
      const modelUrl = btn.dataset.heroModel;
      const label = currentLang === "en" && btn.dataset.heroLabelEn ? btn.dataset.heroLabelEn : btn.dataset.heroLabel;
      activeHeroProjectRef = btn.dataset.projectRef || "eden-sanctuary";
      if (pedestalCaption && label) pedestalCaption.textContent = label;
      initialHeroUrl = modelUrl;
      startHero3D(modelUrl);
    });
  });

  pedestalInspectBtn?.addEventListener("click", () => {
    openProjectModal(activeHeroProjectRef);
  });

  // ==========================================================================
  // 5. CASE STUDY MODAL (Cycles Render + 360° Bloom/Shadows 3D + Wireframe)
  // ==========================================================================
  const projectModal = document.getElementById("project-modal");
  const modalStageWrap = document.getElementById("modal-stage-wrap");
  const modalCanvas = document.getElementById("modal-canvas");
  const viewerToolbar = document.getElementById("viewer-toolbar");
  const viewerHint = document.getElementById("viewer-hint");
  const renderBtn = document.getElementById("modal-render-btn");
  const mode3dBtn = document.getElementById("modal-3d-btn");
  const wireframeBtn = document.getElementById("modal-wireframe-btn");
  const downloadBtn = document.getElementById("modal-download-glb");
  let activeModalProject = null;
  let activeModalMode = "render";

  const ensureModalCoverImg = () => {
    let img = modalStageWrap?.querySelector(".modal-cover-img");
    if (!img && modalStageWrap) {
      img = document.createElement("img");
      img.className = "modal-cover-img";
      modalStageWrap.insertBefore(img, viewerToolbar || null);
    }
    return img;
  };

  const populateModalCopy = (p) => {
    const isEn = currentLang === "en";
    setText("modal-category", isEn ? p.categoryEn || p.category : p.category);
    setText("modal-year", p.year);
    setText("modal-title", isEn ? p.titleEn || p.title : p.title);
    setText("modal-desc", isEn ? p.descriptionEn || p.description : p.description);

    const hl = document.getElementById("modal-highlights");
    const hlList = isEn ? p.highlightsEn || p.highlights : p.highlights;
    if (hl) hl.innerHTML = hlList.map((h) => `<li>${h}</li>`).join("");

    const tags = document.getElementById("modal-tags");
    const tgList = isEn ? p.tagsEn || p.tags : p.tags;
    if (tags) tags.innerHTML = tgList.map((tg) => `<span class="tag">${tg}</span>`).join("");

    const links = document.getElementById("modal-links");
    if (links) {
      const pLabel = isEn ? p.primaryLabelEn || p.primaryLabel : p.primaryLabel;
      const sLabel = isEn ? p.secondaryLabelEn || p.secondaryLabel : p.secondaryLabel;
      const pAttr = p.primaryDownload ? `download="${p.primaryUrl.split("/").pop()}"` : "";
      const sAttr = p.secondaryDownload ? `download="${p.secondaryUrl.split("/").pop()}"` : "";
      links.innerHTML = `
        <a href="${p.primaryUrl}" class="btn-primary" ${pAttr}>${pLabel || "Open"}</a>
        <a href="${p.secondaryUrl}" class="btn-glass" ${sAttr}>${sLabel || "Download GLB"}</a>
      `;
    }
  };

  const setModalViewMode = (mode) => {
    const p = activeModalProject;
    if (!p) return;
    activeModalMode = mode;

    const modalCoverImg = ensureModalCoverImg();
    const hasRender = Boolean(p.renderImage);
    const hasModel = Boolean(p.model);

    if (renderBtn) {
      renderBtn.style.display = hasRender ? "inline-flex" : "none";
      renderBtn.classList.toggle("active", mode === "render");
      renderBtn.setAttribute("aria-selected", String(mode === "render"));
    }
    if (mode3dBtn) {
      mode3dBtn.classList.toggle("active", mode === "3d");
      mode3dBtn.setAttribute("aria-selected", String(mode === "3d"));
    }
    if (wireframeBtn) {
      wireframeBtn.classList.toggle("active", mode === "wireframe");
      wireframeBtn.setAttribute("aria-selected", String(mode === "wireframe"));
    }
    requestAnimationFrame(() => syncLiquidBar(document.getElementById("modal-mode-tabs")));

    if (mode === "render" && hasRender) {
      window.Viewer3D?.unmountModal();
      modalStageWrap?.classList.add("render-mode");
      if (modalCanvas) modalCanvas.style.display = "none";
      if (modalCoverImg) {
        modalCoverImg.src = p.renderImage;
        modalCoverImg.alt = `${p.title} — Blender Cycles Render`;
        modalCoverImg.style.display = "block";
      }
      if (viewerHint) viewerHint.textContent = t("hintRender");
      return;
    }

    if (hasModel) {
      modalStageWrap?.classList.remove("render-mode");
      if (modalCoverImg) modalCoverImg.style.display = "none";
      if (modalCanvas) modalCanvas.style.display = "block";
      const isWire = mode === "wireframe";
      if (viewerHint) {
        viewerHint.textContent = isWire ? t("hintWire") : t("hint3d");
      }
      whenViewerReady((v3d) => {
        if (!modalCanvas || activeModalProject !== p || activeModalMode === "render") return;
        if (!modalCanvas.dataset.mountedFor || modalCanvas.dataset.mountedFor !== p.id) {
          v3d.mountModal(modalCanvas, p.model, isWire);
          modalCanvas.dataset.mountedFor = p.id;
        } else {
          v3d.setModalWireframe(isWire);
        }
      });
    }
  };

  renderBtn?.addEventListener("click", () => setModalViewMode("render"));
  mode3dBtn?.addEventListener("click", () => setModalViewMode("3d"));
  wireframeBtn?.addEventListener("click", () => setModalViewMode("wireframe"));

  const openProjectModal = (id) => {
    const p = data.projects.find((item) => item.id === id);
    if (!p || !projectModal) return;

    activeModalProject = p;
    if (modalCanvas) modalCanvas.dataset.mountedFor = "";
    const modalCoverImg = ensureModalCoverImg();

    if (p.image && !p.model) {
      window.Viewer3D?.unmountModal();
      modalStageWrap?.classList.add("render-mode");
      if (modalCanvas) modalCanvas.style.display = "none";
      if (viewerToolbar) viewerToolbar.style.display = "none";
      if (modalCoverImg) {
        modalCoverImg.src = p.image;
        modalCoverImg.alt = p.title;
        modalCoverImg.style.display = "block";
      }
    } else {
      if (viewerToolbar) viewerToolbar.style.display = "flex";
      if (downloadBtn && p.model) {
        downloadBtn.href = p.model;
        downloadBtn.setAttribute("download", p.model.split("/").pop());
      }
    }

    populateModalCopy(p);

    projectModal.classList.add("open");
    projectModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    if (p.model) {
      setModalViewMode(p.renderImage ? "render" : "3d");
    }
  };

  const closeProjectModal = () => {
    if (!projectModal) return;
    projectModal.classList.remove("open");
    projectModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    activeModalProject = null;
    if (modalCanvas) modalCanvas.dataset.mountedFor = "";
    window.Viewer3D?.unmountModal();
  };

  document.getElementById("modal-close")?.addEventListener("click", closeProjectModal);
  projectModal?.addEventListener("click", (e) => {
    if (e.target === projectModal) closeProjectModal();
  });

  // ==========================================================================
  // 6. COMMAND PALETTE (Ctrl+K / Cmd+K)
  // ==========================================================================
  const cmdModal = document.getElementById("cmd-modal");
  const cmdInput = document.getElementById("cmd-input");
  const cmdList = document.getElementById("cmd-list");
  let cmdIndex = 0;

  const getCommands = () => {
    const isEn = currentLang === "en";
    return [
      { label: `${isEn ? "Section" : "Раздел"}: ${t("navWork")}`, hint: "01", action: () => (location.hash = "#work") },
      { label: `${isEn ? "Section" : "Раздел"}: ${t("navServices")}`, hint: "02", action: () => (location.hash = "#services") },
      { label: `${isEn ? "Section" : "Раздел"}: ${t("navCraft")}`, hint: "03", action: () => (location.hash = "#craft") },
      { label: `${isEn ? "Section" : "Раздел"}: ${t("navExp")}`, hint: "04", action: () => (location.hash = "#experience") },
      { label: `${isEn ? "Section" : "Раздел"}: ${t("navContact")}`, hint: "05", action: () => (location.hash = "#contact") },
      {
        label: isEn ? `Open Telegram (${data.telegramHandle})` : `Открыть Telegram (${data.telegramHandle})`,
        hint: "Telegram",
        action: () => window.open(data.telegram, "_blank", "noopener,noreferrer"),
      },
      { label: isEn ? "Copy email" : "Скопировать email", hint: data.email, action: copyEmail },
      ...data.projects.map((p) => ({
        label: `${isEn ? "Project" : "Кейс"}: ${isEn ? p.titleEn || p.title : p.title}`,
        hint: isEn ? p.categoryEn || p.category : p.category,
        action: () => openProjectModal(p.id),
      })),
    ];
  };

  const getFilteredCommands = () => {
    const all = getCommands();
    const q = (cmdInput?.value || "").trim().toLowerCase();
    return q ? all.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)) : all;
  };

  const renderCmdList = () => {
    if (!cmdList) return;
    const list = getFilteredCommands();
    cmdIndex = Math.max(0, Math.min(cmdIndex, list.length - 1));
    cmdList.innerHTML = list.length
      ? list
          .map(
            (c, i) => `
            <button type="button" class="cmd-item ${i === cmdIndex ? "selected" : ""}" data-cmd-idx="${i}" role="option" aria-selected="${i === cmdIndex}">
              <span>${c.label}</span>
              <span class="cmd-item-hint">${c.hint}</span>
            </button>`
          )
          .join("")
      : `<div class="cmd-item">${t("cmdNotFound")}</div>`;

    cmdList.querySelectorAll(".cmd-item[data-cmd-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = list[Number(btn.dataset.cmdIdx)];
        closeCmd();
        item?.action();
      });
    });
  };

  const openCmd = () => {
    if (!cmdModal) return;
    cmdModal.classList.add("open");
    cmdModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (cmdInput) cmdInput.value = "";
    cmdIndex = 0;
    renderCmdList();
    setTimeout(() => cmdInput?.focus(), 40);
  };

  const closeCmd = () => {
    if (!cmdModal) return;
    cmdModal.classList.remove("open");
    cmdModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  document.getElementById("cmd-trigger")?.addEventListener("click", openCmd);
  cmdModal?.addEventListener("click", (e) => {
    if (e.target === cmdModal) closeCmd();
  });
  cmdInput?.addEventListener("input", () => {
    cmdIndex = 0;
    renderCmdList();
  });

  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      cmdModal?.classList.contains("open") ? closeCmd() : openCmd();
      return;
    }
    if (e.key === "Escape") {
      if (cmdModal?.classList.contains("open")) closeCmd();
      if (projectModal?.classList.contains("open")) closeProjectModal();
      return;
    }
    if (cmdModal?.classList.contains("open")) {
      const list = getFilteredCommands();
      if (!list.length) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        cmdIndex = (cmdIndex + 1) % list.length;
        renderCmdList();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        cmdIndex = (cmdIndex - 1 + list.length) % list.length;
        renderCmdList();
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = list[cmdIndex];
        closeCmd();
        item?.action();
      }
    }
  });

  // ==========================================================================
  // 7. MAGNETIC CURSOR & MAGNETIC BUTTONS
  // ==========================================================================
  const dot = document.getElementById("cursor-dot");
  const ring = document.getElementById("cursor-ring");
  const ringLabel = document.getElementById("cursor-label");
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function bindCursorTargets() {
    if (!isFinePointer || !ring) return;
    document.querySelectorAll("[data-cursor]").forEach((el) => {
      if (el.dataset.cursorBound) return;
      el.dataset.cursorBound = "1";
      el.addEventListener("pointerenter", () => {
        if (ringLabel) ringLabel.textContent = el.dataset.cursor || "";
        ring.classList.add("has-label");
      });
      el.addEventListener("pointerleave", () => {
        ring.classList.remove("has-label");
      });
    });
  }

  if (isFinePointer && dot && ring && !prefersReducedMotion) {
    let cx = -100, cy = -100, rx = -100, ry = -100;
    let cursorRaf = 0;

    const follow = () => {
      rx += (cx - rx) * 0.2;
      ry += (cy - ry) * 0.2;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      if (Math.abs(cx - rx) > 0.35 || Math.abs(cy - ry) > 0.35) {
        cursorRaf = requestAnimationFrame(follow);
      } else {
        ring.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        cursorRaf = 0;
      }
    };

    window.addEventListener(
      "pointermove",
      (e) => {
        cx = e.clientX;
        cy = e.clientY;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
        dot.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        if (!cursorRaf) cursorRaf = requestAnimationFrame(follow);
      },
      { passive: true }
    );
  }

  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  // ==========================================================================
  // 8. GSAP + SCROLLTRIGGER CHOREOGRAPHY & DUAL SCROLLSPY (DESKTOP + MOBILE)
  // ==========================================================================
  const initGSAPChoreography = () => {
    if (prefersReducedMotion || typeof window.gsap === "undefined" || typeof window.ScrollTrigger === "undefined") {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const progressEl = document.getElementById("scroll-progress");
    if (progressEl) {
      gsap.to(progressEl, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.documentElement,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.15,
        },
      });
    }

    gsap.to("#hero-pedestal", {
      y: -36,
      scale: 0.97,
      ease: "none",
      scrollTrigger: {
        trigger: "#hero-stage",
        start: "top top",
        end: "bottom top",
        scrub: 0.6,
      },
    });

    const marqueeTrack = document.getElementById("marquee-track");
    if (marqueeTrack) {
      const marqueeTween = gsap.to(marqueeTrack, {
        xPercent: -50,
        duration: 24,
        ease: "none",
        repeat: -1,
      });

      marqueeTrack.addEventListener("pointerenter", () => gsap.to(marqueeTween, { timeScale: 0.25, duration: 0.4 }));
      marqueeTrack.addEventListener("pointerleave", () => gsap.to(marqueeTween, { timeScale: 1, duration: 0.6 }));

      const clampVel = gsap.utils.clamp(-10, 10);
      const setSkew = gsap.quickTo(marqueeTrack, "skewX", { duration: 0.3, ease: "power2.out" });
      let settleTimer = null;
      ScrollTrigger.create({
        trigger: document.documentElement,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const vel = clampVel(self.getVelocity() / 260);
          const dir = self.direction === -1 ? -1 : 1;
          setSkew(-vel * 0.4);
          marqueeTween.timeScale(dir * (1 + Math.abs(vel) * 0.18));
          clearTimeout(settleTimer);
          settleTimer = setTimeout(() => {
            setSkew(0);
            marqueeTween.timeScale(dir);
          }, 140);
        },
      });
    }

    gsap.utils.toArray(".project-card").forEach((card, idx) => {
      gsap.from(card, {
        y: 30,
        opacity: 0,
        duration: 0.72,
        delay: (idx % 2) * 0.06,
        ease: "expo.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: card,
          start: "top 88%",
          once: true,
        },
      });
    });

    gsap.from(".service-card", {
      y: 28,
      opacity: 0,
      duration: 0.72,
      stagger: 0.08,
      ease: "expo.out",
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: "#services-grid",
        start: "top 86%",
        once: true,
      },
    });

    gsap.utils.toArray(".craft-chapter").forEach((chapter) => {
      gsap.from(chapter, {
        y: 28,
        opacity: 0,
        duration: 0.72,
        ease: "expo.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: chapter,
          start: "top 88%",
          once: true,
        },
      });
    });

    gsap.from(".exp-row", {
      y: 28,
      opacity: 0,
      duration: 0.75,
      stagger: 0.12,
      ease: "expo.out",
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: "#experience-list",
        start: "top 84%",
        once: true,
      },
    });

    gsap.fromTo(
      "#contact-line-1",
      { xPercent: -7 },
      {
        xPercent: 0,
        ease: "none",
        scrollTrigger: {
          trigger: "#contact-stage",
          start: "top bottom",
          end: "center center",
          scrub: 0.8,
        },
      }
    );
    gsap.fromTo(
      "#contact-line-2",
      { xPercent: 7 },
      {
        xPercent: 0,
        ease: "none",
        scrollTrigger: {
          trigger: "#contact-stage",
          start: "top bottom",
          end: "center center",
          scrub: 0.8,
        },
      }
    );

    const topNavLinks = Array.from(document.querySelectorAll("#topbar-nav .nav-item"));
    const dockLinks = Array.from(document.querySelectorAll("#mobile-dock .mobile-dock-item"));
    const sectionIds = ["work", "services", "craft", "experience", "contact"];
    let navClickLockUntil = 0;

    const setActiveNav = (id, force = false) => {
      if (!force && Date.now() < navClickLockUntil) return;
      topNavLinks.forEach((a) => {
        const match = a.getAttribute("href") === `#${id}`;
        a.classList.toggle("active", match);
        if (match) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
      const dockTarget = id === "experience" ? "craft" : id;
      dockLinks.forEach((a) => {
        const match = a.getAttribute("href") === `#${dockTarget}`;
        a.classList.toggle("active", match);
        if (match) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
      syncLiquidBar(document.getElementById("topbar-nav"));
      syncLiquidBar(document.getElementById("mobile-dock"));
    };

    [...topNavLinks, ...dockLinks].forEach((link) => {
      link.addEventListener("click", () => {
        const targetId = (link.getAttribute("href") || "").replace("#", "");
        if (!targetId) return;
        navClickLockUntil = Date.now() + 750;
        setActiveNav(targetId, true);
      });
    });

    sectionIds.forEach((id) => {
      const sec = document.getElementById(id);
      if (!sec) return;
      ScrollTrigger.create({
        trigger: sec,
        start: "top 45%",
        end: "bottom 45%",
        onEnter: () => setActiveNav(id),
        onEnterBack: () => setActiveNav(id),
      });
    });

    window.addEventListener(
      "scroll",
      () => {
        if (Date.now() < navClickLockUntil) return;
        if (window.scrollY < 120) {
          setActiveNav("work");
        } else if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
          setActiveNav("contact");
        }
      },
      { passive: true }
    );
  };

  // Init dynamic sections
  renderStaticSections();
  renderFilters();
  renderProjects(false);
  bindCursorTargets();

  requestAnimationFrame(() => {
    syncAllLiquidBars();
    initGSAPChoreography();
  });
  document.fonts?.ready?.then(() => syncAllLiquidBars());
})();
