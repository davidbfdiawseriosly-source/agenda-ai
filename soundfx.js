// =========================================================================
// Agenda AI — Dry, Crisp Clicks Engine (No Reverb)
// =========================================================================

export const SOUND_CONFIG = {
  masterGain: 1.0,

  click: {
    startFreq: 1650,     // Crisp upper-mid snap start
    endFreq: 220,        // Fast downward snap
    duration: 0.032,     // Short, punchy click
    filterHz: 5500,
    peakGain: 0.36
  },

  slide: {
    // Crisp two-step click pair for sidebar / modal open & close
    inPitch: 1.12,
    outPitch: 0.9,
    secondClickDelay: 0.035
  },

  send: {
    notes: [659.25, 987.77], // E5 -> B5
    stepDelay: 0.035,
    duration: 0.16,
    peakGain: 0.18
  },

  receive: {
    notes: [783.99, 1046.5], // G5 -> C6
    stepDelay: 0.04,
    duration: 0.2,
    peakGain: 0.15
  }
};

export function createSoundFX(isEnabled = () => true) {
  let ctx = null;
  let masterGain = null;

  function ensureContext() {
    if (!isEnabled()) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();

      masterGain = ctx.createGain();
      masterGain.gain.value = SOUND_CONFIG.masterGain;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function triggerTransient(c, startTime, pitch = 1.0, gainScale = 1.0) {
    const cfg = SOUND_CONFIG.click;

    const osc = c.createOscillator();
    const gain = c.createGain();
    const high = c.createBiquadFilter();
    const low = c.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(cfg.startFreq * pitch, startTime);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, cfg.endFreq * pitch),
      startTime + cfg.duration
    );

    high.type = 'highpass';
    high.frequency.setValueAtTime(220, startTime);

    low.type = 'lowpass';
    low.frequency.setValueAtTime(cfg.filterHz, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(cfg.peakGain * gainScale, startTime + 0.0012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + cfg.duration);

    osc.connect(high);
    high.connect(low);
    low.connect(gain);
    gain.connect(masterGain);

    osc.start(startTime);
    osc.stop(startTime + cfg.duration + 0.008);
  }

  function click(pitch = 1.0) {
    const c = ensureContext();
    if (!c) return;
    triggerTransient(c, c.currentTime, pitch, 1.0);
  }

  function slide(direction = 'in') {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const cfg = SOUND_CONFIG.slide;
    const basePitch = direction === 'in' ? cfg.inPitch : cfg.outPitch;

    triggerTransient(c, now, basePitch * 0.94, 0.9);
    triggerTransient(c, now + cfg.secondClickDelay, basePitch * 1.1, 1.0);
  }

  function send() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const cfg = SOUND_CONFIG.send;

    cfg.notes.forEach((f, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      const start = now + idx * cfg.stepDelay;
      osc.frequency.setValueAtTime(f, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(cfg.peakGain, start + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + cfg.duration);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(start);
      osc.stop(start + cfg.duration + 0.015);
    });
  }

  function receive() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const cfg = SOUND_CONFIG.receive;

    cfg.notes.forEach((f, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      const start = now + idx * cfg.stepDelay;
      osc.frequency.setValueAtTime(f, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(cfg.peakGain, start + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + cfg.duration);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(start);
      osc.stop(start + cfg.duration + 0.015);
    });
  }

  return { click, slide, send, receive };
}
