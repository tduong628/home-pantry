// Home Pantry — Web Audio sound engine. Warm, soft, organic cues (no audio files).
// Cues: tap, success, done, error, toggle. Gated by a global mute flag + master gain.
(function () {
  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.25; // low, tactile
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  // One enveloped oscillator note.
  function note(freq, start, dur, type, peak) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || "sine";
    o.frequency.value = freq;
    const t0 = ctx.currentTime + start;
    const p = peak == null ? 0.9 : peak;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(p, t0 + 0.012);      // fast soft attack
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);   // exponential release (no click)
    o.connect(g);
    g.connect(master);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  // Soft filtered-noise swish (for mark-done).
  function swish(start, dur) {
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1400;
    const g = ctx.createGain();
    g.gain.value = 0.4;
    src.connect(lp); lp.connect(g); g.connect(master);
    src.start(ctx.currentTime + start);
  }

  const cues = {
    tap() { note(232, 0, 0.09, "triangle", 0.7); },              // wooden pock
    toggle() { note(1000, 0, 0.045, "sine", 0.5); },             // tiny tick
    success() {                                                   // warm ascending arpeggio + sparkle
      note(523.25, 0.00, 0.22, "triangle", 0.85); // C5
      note(659.25, 0.10, 0.24, "triangle", 0.85); // E5
      note(783.99, 0.20, 0.42, "sine", 0.9);      // G5
      note(1567.98, 0.22, 0.30, "sine", 0.22);    // sparkle overtone
    },
    done() {                                                      // resolved two-tone
      note(783.99, 0.00, 0.16, "sine", 0.7);  // G5
      note(523.25, 0.09, 0.28, "sine", 0.75); // C5
      swish(0.0, 0.18);
    },
    error() {                                                     // soft warm uh-oh
      note(329.63, 0.00, 0.18, "sine", 0.7); // E4
      note(293.66, 0.12, 0.26, "sine", 0.7); // D4
    },
  };

  window.PantrySound = {
    // Prime the AudioContext on the first user gesture (mobile autoplay policy).
    prime() { ensure(); },
    setMuted(v) {
      muted = !!v;
      if (muted && master) { try { cues.toggle && ensure() && cues.toggle(); } catch (e) {} } // let the mute "land"
    },
    isMuted() { return muted; },
    play(name) {
      if (muted) return;
      if (!ensure()) return;
      const fn = cues[name];
      if (fn) { try { fn(); } catch (e) {} }
    },
  };
})();
