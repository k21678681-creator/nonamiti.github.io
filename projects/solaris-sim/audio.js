/**
 * SOLARIS — Procedural Deep-Space Soundscape & Tactile Telemetry Audio Engine (v7)
 * Pure Web Audio API (zero external audio files):
 * - Interstellar-inspired warm harmonic cosmic drone with LFO filter breathing
 * - Crisp aerospace telemetry micro-clicks on hover/select
 * - Smooth warp-whoosh swell synced to GSAP camera transitions
 */
(() => {
  let ctx = null;
  let masterGain = null;
  let droneFilter = null;
  let noiseBuf = null;
  let enabled = false;
  let initialized = false;
  let lastHoverAt = 0;

  function initAudio() {
    if (initialized) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;
    masterGain.connect(ctx.destination);

    // Subtle cosmic stereo ambient drone (A1 55Hz + E2 82.41Hz + A2 110Hz + soft fifth E3 164.81Hz)
    droneFilter = ctx.createBiquadFilter();
    droneFilter.type = "lowpass";
    droneFilter.frequency.value = 240;
    droneFilter.Q.value = 1.4;

    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.16;
    droneFilter.connect(droneGain);
    droneGain.connect(masterGain);

    const freqs = [
      { f: 55.0, type: "sine", g: 0.48 },
      { f: 82.41, type: "triangle", g: 0.24 },
      { f: 110.25, type: "sine", g: 0.18 },
      { f: 164.81, type: "sine", g: 0.09 },
      { f: 219.6, type: "sine", g: 0.045 },
    ];
    freqs.forEach((cfg) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = cfg.type;
      osc.frequency.value = cfg.f;
      g.gain.value = cfg.g;
      osc.connect(g);
      g.connect(droneFilter);
      osc.start();
    });

    // Slow ethereal filter breathing LFO (0.06 Hz = ~16s cycle)
    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.frequency.value = 0.06;
    lfoDepth.gain.value = 85;
    lfo.connect(lfoDepth);
    lfoDepth.connect(droneFilter.frequency);
    lfo.start();

    // Pre-generate 2s filtered pink-ish noise buffer for warp whooshes
    const sr = ctx.sampleRate;
    noiseBuf = ctx.createBuffer(1, sr * 2, sr);
    const ch = noiseBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < ch.length; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      ch[i] = (b0 + b1 + b2 + w * 0.015) * 1.4;
    }

    initialized = true;
  }

  function setEnabled(on) {
    enabled = Boolean(on);
    if (enabled) {
      initAudio();
      if (!ctx) return false;
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0.75, now, 0.35);
      playSelect(true);
    } else if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0.0001, now, 0.14);
    }
    return enabled;
  }

  function toggle() {
    return setEnabled(!enabled);
  }

  function isEnabled() {
    return enabled;
  }

  function setFocusMode(isFocused) {
    if (!enabled || !ctx || !droneFilter) return;
    const now = ctx.currentTime;
    droneFilter.frequency.setTargetAtTime(isFocused ? 360 : 220, now, 0.6);
  }

  function playHover() {
    if (!enabled || !ctx) return;
    const nowMs = performance.now();
    if (nowMs - lastHoverAt < 70) return;
    lastHoverAt = nowMs;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.028);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.045, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  function playSelect(isMajor = false) {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime;
    const tones = isMajor ? [587.33, 880.0] : [740.0, 1108.73];
    tones.forEach((f, idx) => {
      const t = now + idx * 0.045;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.065, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  function playWarp(duration = 1.15) {
    if (!enabled || !ctx || !noiseBuf) return;
    const now = ctx.currentTime;

    // Soft filtered air/plasma sweep
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 2.6;
    bp.frequency.setValueAtTime(140, now);
    bp.frequency.exponentialRampToValueAtTime(680, now + duration * 0.42);
    bp.frequency.exponentialRampToValueAtTime(160, now + duration);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.14, now + duration * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now);
    src.stop(now + duration + 0.05);

    // Subtle sub-bass gravity swell
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(68, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + duration);
    sg.gain.setValueAtTime(0.0001, now);
    sg.gain.linearRampToValueAtTime(0.11, now + duration * 0.3);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    sub.connect(sg);
    sg.connect(masterGain);
    sub.start(now);
    sub.stop(now + duration + 0.05);
  }

  window.SolarisAudio = {
    toggle,
    setEnabled,
    isEnabled,
    setFocusMode,
    playHover,
    playSelect,
    playWarp,
  };
})();
