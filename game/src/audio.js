// Audio: all sounds are synthesized with WebAudio — no audio files, no
// network. A soft click, an unlock chime, paper, pouring, a fit click, a
// strike-and-whoosh for the lighting, and a quiet rain bed.
export function createAudio() {
  const audio = { ctx: null, muted: false, rainNodes: null };

  function ensure() {
    if (audio.ctx) return audio.ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audio.ctx = new AC();
    } catch (e) {
      audio.ctx = null;
    }
    return audio.ctx;
  }

  function tone(freq, dur, type, gain, when) {
    const ctx = ensure();
    if (!ctx || audio.muted) return;
    const t0 = ctx.currentTime + (when || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, filterFreq, gain, when) {
    const ctx = ensure();
    if (!ctx || audio.muted) return;
    const t0 = ctx.currentTime + (when || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq || 1200, t0);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.08, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  audio.play = function play(name) {
    if (audio.muted) return;
    ensure();
    if (!audio.ctx) return;
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    switch (name) {
      case 'click': tone(660, 0.07, 'triangle', 0.08); break;
      case 'talk': tone(440, 0.09, 'sine', 0.07); tone(554, 0.12, 'sine', 0.06, 0.07); break;
      case 'unlock': tone(523, 0.1, 'triangle', 0.1); tone(784, 0.16, 'triangle', 0.1, 0.09); break;
      case 'paper': noise(0.25, 2400, 0.05); break;
      case 'remember': tone(392, 0.2, 'sine', 0.09); tone(523, 0.25, 'sine', 0.09, 0.12); tone(659, 0.35, 'sine', 0.09, 0.24); break;
      case 'pour': noise(0.5, 700, 0.09); tone(220, 0.3, 'sine', 0.04, 0.1); break;
      case 'fit': tone(880, 0.06, 'square', 0.05); tone(1174, 0.08, 'square', 0.04, 0.06); break;
      case 'light': noise(0.7, 900, 0.1); tone(262, 0.5, 'sine', 0.1, 0.15); tone(392, 0.6, 'sine', 0.1, 0.3); tone(523, 0.9, 'sine', 0.1, 0.45); break;
      case 'rain': noise(0.4, 1600, 0.05); break;
      case 'wrong': tone(196, 0.12, 'sine', 0.06); break;
      default: tone(520, 0.06, 'triangle', 0.07); break;
    }
  };

  audio.toggleMute = function toggleMute() {
    audio.muted = !audio.muted;
    return audio.muted;
  };

  return audio;
}
