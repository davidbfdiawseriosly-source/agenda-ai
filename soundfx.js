// =========================================================================
// Agenda AI — Crisp Clicks & Clean Room Reverb Engine
// =========================================================================

export const SOUND_CONFIG = {
  masterGain: 0.78,

  reverb: {
    duration: 0.55,      // Short, tight room tail (seconds)
    decayPower: 3.6,     // Fast, clean roll-off so clicks stay crisp
    lowpassHz: 5200,     // Keeps high-frequency snap clear without harshness
    sendGain: 0.22       // Subtle room depth without muddying transients
  },

  click: {
    startFreq: 1350,     // Crisp upper-mid transient start
    endFreq: 210,        // Fast downward snap
    duration: 0.028,     // Short, punchy click body
    filterHz: 4800,
    peakGain: 0.14
  },

  slide: {
    // Mapped to a crisp dual-step click instead of a noise whoosh
    inPitch: 1.08,
    outPitch: 0.92,
    secondClickDelay: 0.032
  },

  send: {
    notes: [587.33, 880.0], // D5 -> A5 crisp high chime
    stepDelay: 0.035,
    duration: 0.14,
    peakGain: 0.06
  },

  receive: {
    notes: [659.25, 987.77], // E5 -> B5 clean confirmation
    stepDelay: 0.04,
    duration: 0.18,
    peakGain: 0.045
  }
};

export function createSoundFX(isEnabled = () => true) {
  let ctx = null;
  let masterGain = null;
  let reverbNode = null;
  let reverbSend = null;

  function ensureContext() {
    if (!isEnabled()) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();

      masterGain = ctx.createGain();
      masterGain.gain.value = SOUND_CONFIG.masterGain;
      masterGain.connect(ctx.destination);

      const { duration, decayPower, lowpassHz, sendGain } = SOUND_CONFIG.reverb;
      const irLength = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const irBuffer = ctx.createBuffer(2, irLength, ctx.sampleRate);

      for (let ch = 0; ch < 2; ch++) {
        const data = irBuffer.getChannelData(ch);
        for (let i = 0; i < irLength; i++) {
          const t = i / irLength;
          const env = Math.pow(1 - t, decayPower);
          const white = Math.random() * 2 - 1;
          data[i] = white * env * 0.7;
        }
      }

      reverbNode = ctx.createConvolver();
      reverbNode.buffer = irBuffer;

      const reverbFilter = ctx.createBiquadFilter();
      reverbFilter.type = 'lowpass';
      reverbFilter.frequency.value = lowpassHz;

      reverbSend = ctx.createGain();
      reverbSend.gain.value = sendGain;

      reverbSend.connect(reverbNode);
      reverbNode.connect(reverbFilter);
      reverbFilter.connect(masterGain);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function triggerTransient(c, startTime, pitch = 1.0, gainScale = 1.0) {
    const cfg = SOUND_CONFIG.click;

    const osc = c.createOscillator();
    const gain = c.createGain();
    const filter = c.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(cfg.startFreq * pitch, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, cfg.endFreq * pitch), startTime + cfg.duration);

    filter.type = 'highpass';
    filter.frequency.setValueAtTime(240, startTime);

    const low = c.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.setValueAtTime(cfg.filterHz, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(cfg.peakGain * gainScale, startTime + 0.0015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + cfg.duration);

    osc.connect(filter);
    filter.connect(low);
    low.connect(gain);
    gain.connect(masterGain);
    gain.connect(reverbSend);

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

    triggerTransient(c, now, basePitch * 0.94, 0.85);
    triggerTransient(c, now + cfg.secondClickDelay, basePitch * 1.08, 0.95);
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
      gain.connect(reverbSend);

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
      gain.connect(reverbSend);

      osc.start(start);
      osc.stop(start + cfg.duration + 0.015);
    });
  }

  return { click, slide, send, receive };
}
