/**
 * Контент портфолио Кирилла Кречетова (RU + EN).
 * Все 4 проекта — реальные рабочие файлы в C:\папка\портфолио.
 */
window.PORTFOLIO_DATA = {
  brand: "Krechetov",
  name: "Кирилл Кречетов",
  nameEn: "Kirill Krechetov",
  status: "Открыт к проектам",
  statusEn: "Available for work",
  subtitle:
    "Создаю веб-сайты, интерактивные приложения и 3D-модели в Blender: от рендера в Cycles до плавного 60 FPS WebGL.",
  subtitleEn:
    "I craft interactive websites, web applications, and Blender 3D models: from Cycles studio renders to smooth 60 FPS WebGL.",
  email: "krechetov.kirill.k@gmail.com",
  telegram: "https://t.me/NoNamiti",
  telegramHandle: "@NoNamiti",
  location: "Москва, UTC+3",
  locationEn: "Moscow, UTC+3",
  timezone: "Europe/Moscow",

  about: {
    text: "Каждый проект от 3D-моделирования в Blender до фронтенда и интерактивных веб-приложений доведён до рабочего результата, который можно открыть и потрогать прямо здесь.",
    textEn:
      "Every project from Blender 3D modeling to frontend engineering and interactive web apps is built as a live, working piece you can inspect right here.",
    stats: [
      { value: "4", label: "живых проекта", labelEn: "live projects" },
      { value: "3D", label: "Blender и WebGL", labelEn: "Blender & WebGL" },
      { value: "60", label: "FPS Motion", labelEn: "FPS Motion" },
    ],
  },

  stack: [
    "Blender 5.3",
    "Cycles / OptiX",
    "Three.js / WebGL",
    "JavaScript / TS",
    "HTML5 / CSS3",
    "GSAP ScrollTrigger",
    "UI/UX Design",
    "GLTF / PBR",
  ],

  heroModel: "models/eden-sanctuary.glb",
  projects: [
    {
      id: "endar-spire",
      index: "01",
      layout: "featured",
      model: "models/endar-spire.glb",
      renderImage: "projects/endar-spire/render-hero.jpg",
      title: "Endar Spire — Hammerhead Cruiser",
      titleEn: "Endar Spire — Hammerhead Cruiser",
      category: "3D / Blender",
      categoryEn: "3D / Blender",
      year: "2026",
      summary:
        "Авторская 3D-модель крейсера класса Hammerhead из вселенной The Old Republic, выполненная в Blender и перенесённая в интерактивный WebGL.",
      summaryEn:
        "Original Hammerhead-class cruiser 3D model from The Old Republic universe, modeled in Blender and brought into interactive WebGL.",
      description:
        "Мой собственный 3D-проект крейсера Endar Spire: детальный hard-surface корпус, характерная вертикальная носовая часть, студийный Cycles-рендер и оптимизированный экспорт (.blend + .glb) для осмотра на 360° прямо в браузере.",
      descriptionEn:
        "Personal hard-surface 3D build of the Endar Spire cruiser: detailed hull paneling, iconic vertical Hammerhead bow, Cycles studio render, and optimized .GLB export for real-time 360° browser inspection.",
      highlights: [
        "Студийный рендер Blender Cycles + живой 360° 3D-просмотр с Bloom и тенями",
        "Режим просмотра топологии (кнопка «Сетка» / Wireframe)",
        "Доступен исходный файл Blender (.blend) и веб-модель (.glb)",
      ],
      highlightsEn: [
        "Blender Cycles studio render + live 360° 3D viewer with Bloom and soft shadows",
        "One-click mesh topology inspection (Wireframe mode)",
        "Includes original Blender source file (.blend) and web model (.glb)",
      ],
      tags: ["Blender", "Hard-Surface", "GLB", "Авторский проект"],
      tagsEn: ["Blender", "Hard-Surface", "GLB", "Original Build"],
      primaryLabel: "Скачать .BLEND",
      primaryLabelEn: "Download .BLEND",
      primaryUrl: "projects/endar-spire/endar-spire.blend",
      primaryDownload: true,
      secondaryLabel: "Скачать .GLB",
      secondaryLabelEn: "Download .GLB",
      secondaryUrl: "models/endar-spire.glb",
      secondaryDownload: true,
    },
    {
      id: "aether-gt01",
      index: "02",
      layout: "compact",
      image: "projects/aether-motors/assets/car-crimson.jpg",
      title: "AETHER GT-01 — Электрокар",
      titleEn: "AETHER GT-01 — Electric GT",
      category: "Сайт",
      categoryEn: "Website",
      year: "2026",
      summary:
        "Флагманский сайт электрического гран-турера в духе Porsche и Polestar с фотореалистичной студией, GSAP-подлётами камеры и формой тест-драйва.",
      summaryEn:
        "Flagship electric grand tourer website inspired by Porsche and Polestar, featuring a studio configurator, GSAP camera flights, and test-drive booking.",
      description:
        "Полноценный адаптивный авто-сайт (Desktop + Mobile): студийный Hero-экран с телеметрией, живые анимированные инженерные схемы, интерактивный конфигуратор с 5 попиксельными цветами кузова, макро-подлётом к 3 вариантам дисков и формой записи на тест-драйв.",
      descriptionEn:
        "Full responsive automotive showcase (Desktop + Mobile): telemetry hero studio, animated engineering diagrams, interactive configurator with 5 body finishes, macro wheel zoom across 3 rim sets, and test-drive booking form.",
      highlights: [
        "Фотореалистичный конфигуратор: 5 цветов кузова (меняется только лак) и 3 макро-диска",
        "Кинематографичные GSAP-перелёты камеры + интерактивные хотспоты прямо на фото",
        "Полная мобильная оптимизация (390×844), выдвижное меню и форма тест-драйва",
      ],
      highlightsEn: [
        "Photorealistic configurator: 5 paint finishes (lacquer-only mask) and 3 macro rim options",
        "Cinematic GSAP camera flights with interactive feature hotspots",
        "Full mobile layout (390×844), drawer navigation, and booking flow",
      ],
      tags: ["HTML/CSS/JS", "GSAP", "Конфигуратор", "Mobile Ready"],
      tagsEn: ["HTML/CSS/JS", "GSAP", "Configurator", "Mobile Ready"],
      primaryLabel: "Открыть сайт AETHER GT-01",
      primaryLabelEn: "Launch AETHER GT-01",
      primaryUrl: "projects/aether-motors/index.html",
      primaryDownload: false,
      secondaryLabel: "К конфигуратору",
      secondaryLabelEn: "Open Configurator",
      secondaryUrl: "projects/aether-motors/index.html#configurator",
      secondaryDownload: false,
    },
    {
      id: "solaris-sim",
      index: "03",
      layout: "compact",
      image: "projects/solaris-sim/preview.jpg",
      title: "SOLARIS — 3D Солнечная система",
      titleEn: "SOLARIS — 3D Solar System",
      category: "Веб-приложение",
      categoryEn: "Web App",
      year: "2026",
      summary:
        "Интерактивный 3D-симулятор Солнечной системы в реальном времени по эфемеридам NASA JPL J2000 с 4K-текстурами планет и интерактивной Землёй со всеми 239 странами мира.",
      summaryEn:
        "Real-time 3D Solar System simulator powered by NASA JPL J2000 ephemerides, 4K planetary maps, and an interactive Earth globe with all 239 countries.",
      description:
        "Полноценное WebGL-приложение на Three.js и GSAP: реальные орбиты планет в реальном времени, HDR-блум и анаморфный солнечный блик, комета Галлея, генеративный космический звук (Web Audio API), а также 4K-Земля с полярным сиянием, 3D-МКС, 50m-границами всех 239 государств, живым местным временем и режимом дня/ночи.",
      descriptionEn:
        "Full Three.js & GSAP WebGL simulator: live planetary orbits, HDR bloom & anamorphic solar flare, Halley's Comet, generative Web Audio ambient engine, plus 4K Earth with aurora borealis, 3D ISS, 50m vector borders for all 239 territories, live local clocks, and day/night cycle.",
      highlights: [
        "Реальные положения планет в реальном времени (NASA JPL J2000) + машина времени",
        "4K-карты NASA, HDR-блум, физическое рассеяние атмосферы (Rayleigh/Mie) и звук Web Audio",
        "Интерактивная 3D-Земля: клик по любой из 239 стран, 3D-подсветка границ и автономный файл SOLARIS.html",
      ],
      highlightsEn: [
        "Live planetary positions (NASA JPL J2000) with interactive time machine",
        "4K NASA textures, HDR bloom, Rayleigh/Mie atmospheric scattering, and Web Audio",
        "Interactive 3D Earth: click any of 239 countries with 3D border highlight + standalone SOLARIS.html",
      ],
      tags: ["Three.js / WebGL", "GLSL Shaders", "NASA 4K", "239 стран"],
      tagsEn: ["Three.js / WebGL", "GLSL Shaders", "NASA 4K", "239 Countries"],
      primaryLabel: "Запустить SOLARIS",
      primaryLabelEn: "Launch SOLARIS",
      primaryUrl: "projects/solaris-sim/index.html",
      primaryDownload: false,
      secondaryLabel: "Скачать SOLARIS.html",
      secondaryLabelEn: "Download SOLARIS.html",
      secondaryUrl: "projects/solaris-sim/SOLARIS.html",
      secondaryDownload: true,
    },
    {
      id: "eden-sanctuary",
      index: "04",
      layout: "featured",
      model: "models/eden-sanctuary.glb",
      renderImage: "projects/blender-eden/render-hero.jpg",
      title: "Eden Sanctuary — Райское святилище",
      titleEn: "Eden Sanctuary — Floating Shrine",
      category: "3D / Blender",
      categoryEn: "3D / Blender",
      year: "2026",
      summary:
        "Стилизованная 3D-диорама парящего райского острова с мраморной ротондой, ангелом с многослойными крыльями, цветущими деревьями и водопадом.",
      summaryEn:
        "Stylized mid-poly 3D diorama of a floating paradise sanctuary with a marble colonnade, winged angel statue, blooming trees, lotus spring, and waterfall.",
      description:
        "Авторская mid-poly 3D-сцена в Blender 5.3 на тему природы, света и ангельской архитектуры: парящий скальный остров с небесным кристаллом, бирюзовый родник с лотосами и водопадом, мраморная колоннада с обвивающим плющом, золотой нимб-арка и статуя ангела с трёхслойными перьевыми крыльями.",
      descriptionEn:
        "Original stylized mid-poly Blender 5.3 scene exploring nature, light, and celestial architecture: floating cliff island with a sky crystal, turquoise lotus spring and waterfall, ivy-wrapped marble colonnade, golden sunburst arch, and winged angel sculpture.",
      highlights: [
        "Собрана и отрендерена в Blender 5.3 Cycles (.blend + .glb, ~13.7K полигонов)",
        "Чистые PBR-материалы мрамора, золота, воды и цветущей листвы",
        "Переключение между Cycles-рендером, 360° 3D с Bloom/тенями и топологией прямо на сайте",
      ],
      highlightsEn: [
        "Modeled and rendered in Blender 5.3 Cycles (.blend + .glb, ~13.7K polygons)",
        "Clean PBR materials for ivory marble, brushed gold, crystal water, and blossoms",
        "Instant toggle between Cycles render, live 360° 3D (Bloom + shadows), and wireframe",
      ],
      tags: ["Blender 5.3", "Stylized 3D", "Nature & Angels", "GLB"],
      tagsEn: ["Blender 5.3", "Stylized 3D", "Nature & Angels", "GLB"],
      primaryLabel: "Скачать .BLEND",
      primaryLabelEn: "Download .BLEND",
      primaryUrl: "projects/blender-eden/eden-sanctuary.blend",
      primaryDownload: true,
      secondaryLabel: "Скачать .GLB",
      secondaryLabelEn: "Download .GLB",
      secondaryUrl: "models/eden-sanctuary.glb",
      secondaryDownload: true,
    },
  ],

  experience: [
    {
      period: "2025 — СЕЙЧАС",
      periodEn: "2025 — PRESENT",
      role: "Creative Developer & 3D Artist",
      roleEn: "Creative Developer & 3D Artist",
      company: "KRECHETOV STUDIO",
      companyEn: "KRECHETOV STUDIO",
      desc: "Разрабатываю интерактивные сайты, веб-приложения и 3D-модели в Blender с интеграцией в Three.js и WebGL.",
      descEn:
        "Building interactive websites, real-time WebGL applications, and stylized Blender 3D models with Three.js integration.",
    },
    {
      period: "2023 — 2025",
      periodEn: "2023 — 2025",
      role: "Frontend & UI/UX Developer",
      roleEn: "Frontend & UI/UX Developer",
      company: "ПРОЕКТНАЯ ПРАКТИКА",
      companyEn: "INDEPENDENT PRACTICE",
      desc: "Создание интернет-магазинов, клиентских веб-приложений, анимаций интерфейсов и дизайн-систем.",
      descEn:
        "Designing and shipping product websites, custom motion interfaces, interactive configurators, and modular design systems.",
    },
  ],

  services: [
    {
      index: "01",
      title: "Сайты и лендинги под ключ",
      titleEn: "Turnkey Websites & Landings",
      price: "от 15 000 ₽",
      priceEn: "from $200",
      timeline: "2–5 дней",
      timelineEn: "2–5 days",
      desc: "Продающий сайт для бизнеса или личного бренда: адаптив под смартфоны, чистые анимации, приём заявок в Telegram и публикация на домене.",
      descEn:
        "High-converting website for your business or brand: responsive mobile layout, smooth motion, instant lead delivery, and deployment.",
      deliverables: ["Дизайн + вёрстка", "Адаптив 390px–4K", "Заявки в Telegram"],
      deliverablesEn: ["Design + Code", "Mobile Ready", "Fast Deployment"],
      cta: "Обсудить сайт",
      ctaEn: "Discuss Website",
    },
    {
      index: "02",
      title: "Интерактивный веб и 3D-витрины",
      titleEn: "Interactive Web & 3D Showcases",
      price: "от 30 000 ₽",
      priceEn: "from $400",
      timeline: "5–10 дней",
      timelineEn: "5–10 days",
      desc: "Флагманские промо-сайты, 3D-конфигураторы товаров и WebGL-сцены на Three.js и GSAP — для брендов, которым важно выделиться.",
      descEn:
        "Flagship promo sites, interactive product configurators, and 60 FPS Three.js / GSAP WebGL experiences built to stand out.",
      deliverables: ["Three.js / WebGL", "GSAP-сценарии", "60 FPS оптимизация"],
      deliverablesEn: ["Three.js / WebGL", "GSAP Motion", "60 FPS Tuning"],
      cta: "Обсудить 3D-веб",
      ctaEn: "Discuss 3D Web",
    },
    {
      index: "03",
      title: "Telegram-боты и автоматизация",
      titleEn: "Telegram Bots & Automation",
      price: "от 12 000 ₽",
      priceEn: "from $150",
      timeline: "2–5 дней",
      timelineEn: "2–5 days",
      desc: "Боты записи и приёма заявок, Telegram Mini Apps, калькуляторы стоимости, парсеры данных и ИИ-ассистенты под процессы компании.",
      descEn:
        "Booking & lead bots, Telegram Mini Apps, custom calculators, scrapers, and tailored AI assistants for your workflow.",
      deliverables: ["Telegram Bot / Mini App", "Интеграция с CRM/таблицами", "Парсинг и ИИ"],
      deliverablesEn: ["Bot / Mini App", "API & CRM Sync", "Automation & AI"],
      cta: "Обсудить бота",
      ctaEn: "Discuss Bot",
    },
    {
      index: "04",
      title: "3D-модели и рендеры в Blender",
      titleEn: "Blender 3D Models & Renders",
      price: "от 8 000 ₽",
      priceEn: "from $120",
      timeline: "1–4 дня",
      timelineEn: "1–4 days",
      desc: "Предметные и стилизованные 3D-модели, студийные Cycles-рендеры для карточек товаров, презентаций и экспорт лёгких .GLB для веба.",
      descEn:
        "Product & stylized 3D modeling, studio Cycles renders for showcases and decks, plus web-ready .GLB export.",
      deliverables: ["Cycles 4K рендер", "Исходник .BLEND", "Веб-модель .GLB"],
      deliverablesEn: ["4K Cycles Render", ".BLEND Source", "Web .GLB"],
      cta: "Обсудить 3D",
      ctaEn: "Discuss 3D",
    },
  ],

  socials: [
    { label: "Telegram @NoNamiti", url: "https://t.me/NoNamiti" },
    { label: "krechetov.kirill.k@gmail.com", url: "mailto:krechetov.kirill.k@gmail.com" },
  ],
};
