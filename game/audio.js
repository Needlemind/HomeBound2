// MOD-style audio (taken whole from HOMEBOUND v1.0.6; HOMEBOUND 2's own begin with the Shallows: its song, sand, stone
// and wading steps, the lagoon's wash, water lapping at stone (SND.lap), the creature's call, doors, glints, the sonar):
// 8-bit samples synthesised at 22kHz, sequenced on 4 panned
// channels like the Amiga's Paula chip, plus SFX and ambience.
const SND = (() => {
  const SR = 22050;
  let ROW = 60 / 78 / 4;                 // seconds per tracker row; each song sets its own tempo
  let ac = null, master, musicBus, sfxBus, ambBus, revSend;
  let musicOn = true;
  const B = {};

  function buf(sec, fn) {
    const n = Math.floor(sec * SR), b = ac.createBuffer(1, n, SR), d = b.getChannelData(0);
    fn(d, n);
    let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i]));
    const g = pk > 0 ? 0.95 / pk : 1;
    for (let i = 0; i < n; i++) d[i] = Math.round(d[i] * g * 127) / 128; // 8-bit like Amiga samples
    return b;
  }
  const lp = (d, a) => { let y = 0; for (let i = 0; i < d.length; i++) { y += a * (d[i] - y); d[i] = y; } };
  const noise = () => Math.random() * 2 - 1;

  function bell(d, notes) {
    for (let i = 0; i < d.length; i++) {
      const t = i / SR; let s = 0;
      notes.forEach(([f, at]) => { if (t >= at) { const u = t - at, e = Math.exp(-u * 4);
        s += (Math.sin(2 * Math.PI * f * u) + 0.25 * Math.sin(2 * Math.PI * f * 2.76 * u)) * e; } });
      d[i] = s;
    }
  }

  function build() {
    const C4 = 261.63;
    B.harp = buf(3, (d, n) => { // Karplus-Strong pluck
      const N = Math.round(SR / C4 - 0.5), ring = new Float32Array(N);
      for (let i = 0; i < N; i++) ring[i] = noise();
      let p = 0; for (let i = 0; i < n; i++) { const q = (p + 1) % N; d[i] = ring[p]; ring[p] = (ring[p] + ring[q]) * 0.4985; p = q; }
    });
    B.pad = buf(4, (d, n) => {
      const det = [1, 1.0035, 0.9965, 1.007, 0.993], ph = det.map(() => Math.random());
      for (let i = 0; i < n; i++) { let s = 0; det.forEach((k, j) => { ph[j] = (ph[j] + C4 * k / SR) % 1; s += ph[j] * 2 - 1; }); d[i] = s; }
      lp(d, 0.07); lp(d, 0.07);
      for (let i = 0; i < n; i++) { const t = i / SR; d[i] *= Math.min(1, t / 0.7) * (t > 3.3 ? Math.max(0, (4 - t) / 0.7) : 1); }
    });
    B.lead = buf(3, (d, n) => { // breathy flute / choir
      let ph = 0;
      for (let i = 0; i < n; i++) {
        const t = i / SR, vib = 1 + 0.007 * Math.sin(2 * Math.PI * 5 * t) * Math.min(1, t / 0.5);
        ph += C4 * vib / SR;
        const s = Math.sin(2 * Math.PI * ph) + 0.3 * Math.sin(4 * Math.PI * ph) + 0.1 * Math.sin(6 * Math.PI * ph);
        d[i] = (s + noise() * 0.05) * Math.min(1, t / 0.12) * Math.exp(-t * 0.3);
      }
    });
    B.bass = buf(2.5, (d, n) => {
      let ph = 0; for (let i = 0; i < n; i++) { ph = (ph + 65.41 / SR) % 1; d[i] = (ph * 2 - 1) * 0.6 + Math.sin(2 * Math.PI * ph) * 0.9; }
      let y = 0; for (let i = 0; i < n; i++) { const t = i / SR, a = 0.03 + 0.12 * Math.exp(-t * 6); y += a * (d[i] - y); d[i] = y * Math.exp(-t * 0.7); }
    });
    B.kick = buf(0.5, (d, n) => { let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (42 + 90 * Math.exp(-t * 25)) / SR; d[i] = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 6); } });
    B.snare = buf(0.4, (d, n) => { let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += 180 / SR; d[i] = (noise() * 0.7 + Math.sin(2 * Math.PI * ph) * 0.5) * Math.exp(-t * 12); } lp(d, 0.45); });
    B.hat = buf(0.09, (d, n) => { let pr = 0; for (let i = 0; i < n; i++) { const t = i / SR, w = noise(); d[i] = (w - pr) * Math.exp(-t * 55); pr = w; } });

    B.jump = buf(0.2, (d, n) => { let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (160 + 420 * t) / SR; d[i] = ((ph % 1) < 0.5 ? 0.4 : -0.4) * Math.exp(-t * 16) + noise() * 0.25 * Math.exp(-t * 25); } lp(d, 0.25); });
    B.land = buf(0.16, (d, n) => { for (let i = 0; i < n; i++) d[i] = noise() * Math.exp(-i / SR * 32); lp(d, 0.07); lp(d, 0.1); });
    B.step = buf(0.07, (d, n) => { for (let i = 0; i < n; i++) d[i] = noise() * Math.exp(-i / SR * 70); lp(d, 0.2); });
    B.drop = buf(0.32, (d, n) => { for (let i = 0; i < n; i++) d[i] = noise() * Math.sin(Math.PI * (i / n)); lp(d, 0.12); });
    B.orb  = buf(1.2, d => bell(d, [[1760, 0], [2637, 0.07]]));
    B.splash = buf(0.6, (d, n) => { // plunge: low thump + bubbly hiss
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (90 + 60 * Math.exp(-t * 20)) / SR;
        d[i] = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 14) * 0.6 + noise() * Math.exp(-t * 6) * 0.5 * (0.6 + 0.4 * Math.sin(t * 90)); }
      lp(d, 0.18);
    });
    B.scrap = buf(0.45, (d, n) => { // metallic clink: inharmonic partials, two quick strikes
      const P = [[1180, 1, 9], [2950, 0.6, 14], [4410, 0.35, 20], [6230, 0.2, 28]];
      for (let i = 0; i < n; i++) { const t = i / SR; let v = 0;
        for (const [f, a, k] of P) { v += a * Math.sin(2 * Math.PI * f * t) * Math.exp(-t * k);
          if (t > 0.06) v += a * 0.45 * Math.sin(2 * Math.PI * f * 1.06 * (t - 0.06)) * Math.exp(-(t - 0.06) * k * 1.3); }
        d[i] = v * 0.5 + noise() * Math.exp(-t * 90) * 0.4; }
    });
    B.chute = buf(1.4, (d, n) => { // membrane whoosh + soft shimmer
      for (let i = 0; i < n; i++) { const t = i / SR;
        d[i] = noise() * Math.min(1, t / 0.05) * Math.exp(-t * 7) * 0.8
             + Math.sin(2 * Math.PI * (600 + 500 * Math.min(1, t * 3)) * t) * Math.exp(-t * 3) * 0.35
             + Math.sin(2 * Math.PI * 1320 * t) * (t > 0.12 ? Math.exp(-(t - 0.12) * 3.5) : 0) * 0.3; }
      lp(d, 0.35);
    });
    B.win  = buf(2.4, d => bell(d, [[587, 0], [698, 0.14], [880, 0.28], [1175, 0.42], [1397, 0.56]]));
    // ── Palace sounds ──
    B.pinch = buf(0.35, (d, n) => { // claw snip + tumbling clatter
      for (let i = 0; i < n; i++) { const t = i / SR;
        d[i] = (Math.sin(2 * Math.PI * 2200 * t) * Math.exp(-t * 60) + Math.sin(2 * Math.PI * 1700 * (t - 0.05)) * (t > 0.05 ? Math.exp(-(t - 0.05) * 50) : 0)) * 0.6
             + noise() * Math.exp(-t * 10) * 0.25 * (0.5 + 0.5 * Math.sin(t * 160)); }
    });
    B.stomp = buf(0.3, (d, n) => { // hollow shell bonk
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (420 - 260 * Math.min(1, t * 8)) / SR;
        d[i] = (Math.sin(2 * Math.PI * ph) + 0.4 * Math.sin(6 * Math.PI * ph)) * Math.exp(-t * 14) * 0.7; }
    });
    B.alarm = buf(0.6, (d, n) => { // two-tone lantern chirp
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += ((t * 8 | 0) & 1 ? 880 : 660) / SR;
        d[i] = ((ph % 1) < 0.5 ? 0.35 : -0.35) * Math.exp(-t * 3); } lp(d, 0.3);
    });
    B.crash = buf(1.6, (d, n) => { // chandelier: thump, then a shower of crystal
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (60 + 40 * Math.exp(-t * 10)) / SR;
        d[i] = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 6) * 0.7 + noise() * Math.exp(-t * 5) * 0.3; }
      for (let k = 0; k < 14; k++) { const at = 0.05 + Math.random() * 1.1, f = 2000 + Math.random() * 3000, a = 0.25 * Math.random();
        for (let i = Math.floor(at * SR); i < n; i++) { const u = i / SR - at; d[i] += Math.sin(2 * Math.PI * f * u) * Math.exp(-u * 18) * a; } }
    });
    B.lever = buf(0.4, (d, n) => { // heavy clunk and ratchet
      for (let i = 0; i < n; i++) { const t = i / SR;
        d[i] = noise() * Math.exp(-t * 30) * 0.6 + (((t * 40) | 0) % 2 && t < 0.25 ? noise() * 0.2 : 0); } lp(d, 0.25);
    });
    // ── Palace instruments ──
    B.harpsi = buf(2.2, (d, n) => {  // harpsichord: 8' and 4' choirs built from exact harmonics (perfectly in tune), bright quill pluck
      const H = []; for (let k = 1; k <= 14; k++) H.push([k, Math.pow(k, -0.75) * (k % 2 === 0 ? 1.25 : 1), 1.4 + k * 0.55]);
      for (let i = 0; i < n; i++) { const t = i / SR; let v = 0;
        for (const [k, a, dec] of H) v += a * Math.sin(2 * Math.PI * C4 * k * t + k * 0.7) * Math.exp(-t * dec);
        d[i] = v * 0.32 * Math.min(1, t / 0.002); }
      for (let i = 0; i < 160; i++) d[i] += noise() * (1 - i / 160) * 0.35;
    });
    B.organ = buf(4, (d, n) => {     // pipe organ: drawbar harmonics, gentle chorus, slow swell
      const H = [[1, 1], [2, 0.6], [3, 0.35], [4, 0.3], [6, 0.12], [8, 0.15]];
      for (let i = 0; i < n; i++) { const t = i / SR; let v = 0;
        for (const [h, a] of H) v += a * (Math.sin(2 * Math.PI * C4 * h * t) + 0.6 * Math.sin(2 * Math.PI * C4 * h * 1.003 * t));
        d[i] = v * 0.3 * Math.min(1, t / 0.25) * (t > 3.4 ? Math.max(0, (4 - t) / 0.6) : 1); }
    });
    B.acid = buf(0.35, (d, n) => {   // little acid arp: saw through a resonant filter that snaps shut
      let ph = 0, lo = 0, bp = 0;
      for (let i = 0; i < n; i++) { const t = i / SR; ph = (ph + C4 / 2 / SR) % 1;
        const x = ph * 2 - 1, fc = 0.05 + 0.4 * Math.exp(-t * 22), q = 0.7;
        lo += fc * bp; const hi = x - lo - q * bp; bp += fc * hi;
        d[i] = lo * Math.exp(-t * 7) * 1.1; }
    });
    B.snap = buf(0.08, (d, n) => {   // claw snap: a castanet click, two quick transients
      let pr = 0; for (let i = 0; i < n; i++) { const t = i / SR, w = noise();
        d[i] = ((w - pr) * (Math.exp(-t * 300) + (t > 0.012 ? 0.6 * Math.exp(-(t - 0.012) * 260) : 0)) + Math.sin(2 * Math.PI * 2900 * t) * Math.exp(-t * 120) * 0.5); pr = w; }
    });
    B.grumble = buf(1.0, (d, n) => { // a grumpy crab: low buzzy voice that sags and mutters
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += 65.41 * (1.0 - 0.03 * t) / SR;
        const v = ((ph % 1) < 0.35 ? 1 : -0.6) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 23 * t));
        d[i] = v * Math.min(1, t / 0.04) * Math.exp(-t * 2.2) * 0.6; }
      lp(d, 0.12); lp(d, 0.2);
    });
    B.rumble = buf(2.2, (d, n) => {  // deep machinery waking far below
      let ph = 0, y = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (38 + 6 * Math.sin(t * 3)) / SR;
        y += 0.02 * (noise() - y);
        d[i] = (Math.sin(2 * Math.PI * ph) * 0.6 + y * 3) * Math.min(1, t / 0.3) * Math.min(1, (2.2 - t) / 0.8); }
    });
    // ── Deep instruments ──
    B.swim = buf(0.4, (d, n) => {   // a swim stroke: soft water push
      let y = 0; for (let i = 0; i < n; i++) { const t = i / SR; y += 0.06 * (noise() - y); d[i] = y * 4 * Math.sin(Math.PI * Math.min(1, t / 0.4)); }
    });
    B.sting = buf(0.4, (d, n) => {  // her sting: a crackle of sparks over a falling zap (HOMEBOUND 2, the Reef)
      for (let i = 0; i < n; i++) { const t = i / SR, f = 1500 + 1600 * Math.exp(-t * 18);
        d[i] = (Math.random() < 0.3 ? noise() * 0.8 : 0) * Math.exp(-t * 8) + Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 12) * 0.45; } });
    B.surge = buf(1.8, (d, n) => {  // the tide surging in under the water: a low, muffled push
      for (let i = 0; i < n; i++) { const t = i / SR; d[i] = noise() * Math.sin(Math.PI * t / 1.8) ** 2; } lp(d, 0.05); lp(d, 0.05);
      for (let i = 0; i < n; i++) d[i] *= 5; });
    B.breath = buf(2.6, (d, n) => { // a breath inside his helmet: in (thin, rising), out (lower, longer), close and muffled
      let a = 0, b = 0; for (let i = 0; i < n; i++) { const t = i / SR, inh = t < 0.95, u = inh ? t / 0.95 : (t - 1.1) / 1.4;
        const env = t >= 0.95 && t < 1.1 ? 0 : Math.sin(Math.PI * Math.max(0, Math.min(1, u))) ** 1.6 * (inh ? 0.7 : 1);
        const k = inh ? 0.05 + 0.05 * u : 0.06 - 0.03 * u, w = noise(); a += k * (w - a); b += 0.006 * (a - b);
        d[i] = (a - b) * env; } });
    B.drip = buf(0.5, (d, n) => {   // a drop of water falling into a still pool, far off: a plink, its pitch falling, a tail
      for (let i = 0; i < n; i++) { const t = i / SR, f = 1400 * Math.exp(-t * 9) + 520;
        d[i] = (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 18) + noise() * 0.15 * Math.exp(-t * 60)) * Math.min(1, t / 0.002); } });
    B.flick = buf(0.05, (d, n) => { for (let i = 0; i < n; i++) { const t = i / SR; d[i] = (noise() * 0.5 + Math.sin(2 * Math.PI * 3000 * t) * 0.5) * Math.exp(-t * 120); } });
    B.o2 = buf(0.18, (d, n) => {    // the helmet's low-air chirp
      for (let i = 0; i < n; i++) { const t = i / SR; d[i] = Math.sin(2 * Math.PI * (t < 0.08 ? 1320 : 990) * t) * Math.min(1, t / 0.005) * Math.exp(-((t % 0.09)) * 30) * 0.5; }
    });
    B.glass = buf(3, (d, n) => {    // cold glassy synth: sine with a faint fifth shimmer
      for (let i = 0; i < n; i++) { const t = i / SR;
        d[i] = (Math.sin(2 * Math.PI * C4 * t) + 0.2 * Math.sin(2 * Math.PI * C4 * 3 * t) * Math.exp(-t * 2) + 0.12 * Math.sin(2 * Math.PI * C4 * 1.5 * t + Math.sin(t * 3)))
             * Math.min(1, t / 0.25) * Math.exp(-t * 0.9); }
    });
    B.gurgle = buf(0.7, (d, n) => { // bubbles rising: quick upward chirps
      for (let k = 0; k < 6; k++) { const at = k * 0.09 + Math.random() * 0.05, f = 300 + Math.random() * 500;
        for (let i = Math.floor(at * SR); i < n; i++) { const u = i / SR - at; if (u > 0.08) break; d[i] += Math.sin(2 * Math.PI * f * (1 + u * 14) * u) * Math.sin(Math.PI * u / 0.08) * 0.5; } }
      lp(d, 0.3);
    });
    B.drill = buf(3, (d, n) => {    // distant machinery: a grinding, chattering drill
      let ph = 0, y = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (95 + 8 * Math.sin(t * 2.3)) / SR;
        const saw = (ph % 1) * 2 - 1, chat = (Math.sin(2 * Math.PI * 17 * t) > 0 ? 1 : 0.35);
        y += 0.15 * ((saw * 0.7 + noise() * 0.5) * chat - y);
        d[i] = y * Math.min(1, t / 0.4) * Math.min(1, (3 - t) / 0.6); }
      lp(d, 0.2);
    });
    B.deepamb = buf(6, (d, n) => {  // the pressure of deep water: low rumble, slow swell
      let y = 0, z = 0; for (let i = 0; i < n; i++) { const t = i / SR; y += 0.004 * (noise() - y); z += 0.02 * (noise() - z);
        d[i] = y * 9 * (0.7 + 0.3 * Math.sin(2 * Math.PI * t / 6)) + z * 0.4; }
    });
    // ── City instruments ──
    B.epiano = buf(3, (d, n) => {  // FM electric piano: warm tine with a bell attack and gentle tremolo
      for (let i = 0; i < n; i++) { const t = i / SR, I = 2.2 * Math.exp(-t * 5) + 0.35;
        const m = Math.sin(2 * Math.PI * C4 * t);
        d[i] = (Math.sin(2 * Math.PI * C4 * t + I * m) + 0.18 * Math.sin(2 * Math.PI * C4 * 14 * t) * Math.exp(-t * 30))
             * Math.exp(-t * 1.1) * Math.min(1, t / 0.004) * (1 + 0.12 * Math.sin(2 * Math.PI * 4.6 * t)); }
    });
    B.sub = buf(1.6, (d, n) => {   // round sub bass with a little grit
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += 65.41 / SR;
        const v = Math.sin(2 * Math.PI * ph) + 0.25 * Math.sin(4 * Math.PI * ph);
        d[i] = Math.tanh(v * 1.6) * Math.min(1, t / 0.006) * Math.exp(-t * 1.4); }
    });
    B.pulse = buf(2.5, (d, n) => { // soft pulse-wave lead, slow PWM, delayed vibrato
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, vib = 1 + 0.006 * Math.sin(2 * Math.PI * 5.2 * t) * Math.min(1, Math.max(0, t - 0.25) / 0.4);
        ph = (ph + C4 * vib / SR) % 1; const duty = 0.3 + 0.12 * Math.sin(2 * Math.PI * 0.7 * t);
        d[i] = (ph < duty ? 1 : -1) * Math.min(1, t / 0.03) * Math.exp(-t * 0.5); }
      lp(d, 0.22); lp(d, 0.3);
    });
    B.horn = buf(3, (d, n) => {    // a soft horn (the title's): a sawtooth's harmonics, its brightness swelling in and settling, slow vibrato
      let ph = 0;
      for (let i = 0; i < n; i++) { const t = i / SR, vib = 1 + 0.005 * Math.sin(2 * Math.PI * 5 * t) * Math.min(1, Math.max(0, t - 0.3) / 0.5);
        ph += C4 * vib / SR; const br = 0.3 + 0.55 * Math.min(1, t / 0.09) * (0.55 + 0.45 * Math.exp(-t * 2));
        let v = 0; for (let k = 1; k <= 10; k++) v += Math.sin(2 * Math.PI * k * ph) / k * Math.pow(br, k - 1);
        d[i] = v * Math.min(1, t / 0.05) * Math.exp(-t * 0.25); }
    });
    B.rim = buf(0.12, (d, n) => { for (let i = 0; i < n; i++) { const t = i / SR; d[i] = Math.sin(2 * Math.PI * 1750 * t) * Math.exp(-t * 80) + noise() * Math.exp(-t * 160) * 0.6; } });
    B.clap = buf(0.35, (d, n) => { for (let i = 0; i < n; i++) { const t = i / SR, k = [0, 0.011, 0.023].reduce((a, o) => a + (t >= o ? Math.exp(-(t - o) * (o === 0.023 ? 18 : 120)) : 0), 0); d[i] = noise() * k; } lp(d, 0.5); });
    B.shaker = buf(0.06, (d, n) => { let pr = 0; for (let i = 0; i < n; i++) { const t = i / SR, w = noise(); d[i] = (w - pr) * Math.min(1, t / 0.01) * Math.exp(-t * 60); pr = w; } });
    B.waves = buf(8, (d, n) => {    // surf: two slow swells breaking and hissing back, loops
      let y = 0, y2 = 0; for (let i = 0; i < n; i++) { const t = i / SR, w = noise(); y += 0.18 * (w - y); y2 += 0.02 * (w - y2);
        const sw = Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * t / 4), 2.2), hiss = Math.pow(Math.max(0, Math.sin(2 * Math.PI * (t / 4 - 0.15))), 3);
        d[i] = (y - y2) * (0.15 + sw * 0.9) + (w - y) * hiss * 0.12; }
      for (let i = 0; i < 3000; i++) { const f = i / 3000; d[i] *= f; d[n - 1 - i] *= f; }
    });
    B.heart = buf(0.35, (d, n) => {   // a muffled heartbeat thump
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (62 - 30 * Math.min(1, t * 8)) / SR;
        d[i] = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 13) * Math.min(1, t / 0.005) + noise() * Math.exp(-t * 90) * 0.04; }
    });
    B.creak = buf(1.0, (d, n) => {   // old timber under strain (the Wreck): stick-slip, a train of little knocks through a hollow body
      let next = 0, k = 0; for (let i = 0; i < n; i++) { const t = i / SR, rate = 38 + 70 * Math.sin(Math.PI * Math.min(1, t / 0.9));
        if (t >= next) { next = t + 1 / rate * (0.85 + Math.random() * 0.3); k = 0; }
        const u = k++ / SR; d[i] = (Math.sin(2 * Math.PI * 430 * u) * 0.7 + Math.sin(2 * Math.PI * 910 * u) * 0.3 + noise() * 0.25) * Math.exp(-u * 70) * Math.sin(Math.PI * Math.min(1, t / 0.95)); }
      lp(d, 0.3);
    });
    // ── HOMEBOUND 2: the Shallows ──
    B.sand = buf(0.12, (d, n) => {   // a footstep in dry sand: a scatter of tiny grains crunching, over a soft body
      for (let k = 0; k < 18; k++) { const at = Math.floor(Math.random() * 0.075 * SR), len = Math.floor(SR * 0.004), a = (0.3 + Math.random() * 0.7) * Math.exp(-at / SR * 18);
        for (let j = 0; j < len && at + j < n; j++) d[at + j] += noise() * a * Math.exp(-j / (len / 4)); }
      let y = 0; for (let i = 0; i < n; i++) { const t = i / SR; y += 0.06 * (noise() - y); d[i] += y * 2.2 * Math.exp(-t * 45); }
    });
    B.stone = buf(0.1, (d, n) => {   // a footstep on rock: a dry tap
      for (let i = 0; i < n; i++) { const t = i / SR; d[i] = Math.sin(2 * Math.PI * 190 * t) * Math.exp(-t * 70) * 0.6 + noise() * Math.exp(-t * 220); } lp(d, 0.35);
    });
    B.wade = buf(0.5, (d, n) => {    // a step through waist-deep water: a slosh and a few bubbles
      for (let i = 0; i < n; i++) { const t = i / SR; d[i] = noise() * Math.sin(Math.PI * Math.min(1, t / 0.38)) * (t < 0.38 ? 1 : 0); } lp(d, 0.05); lp(d, 0.12);
      for (let k = 0; k < 3; k++) { const at = 0.08 + Math.random() * 0.25; let ph = 0;
        for (let i = Math.floor(at * SR); i < n && i < (at + 0.05) * SR; i++) { const u = i / SR - at; ph += (320 + 900 * u / 0.05) / SR; d[i] += Math.sin(2 * Math.PI * ph) * 0.25 * Math.exp(-u * 60); } }
    });
    B.sea = buf(8, (d, n) => {       // the lagoon: a gentle wash, rising and falling (loops)
      let y = 0, y2 = 0; for (let i = 0; i < n; i++) { const t = i / SR, u = t / 8 * 2 * Math.PI;
        y += 0.03 * (noise() - y); y2 += 0.004 * (noise() - y2);
        d[i] = (y * 0.8 + y2 * 3) * (0.55 + 0.3 * Math.sin(u * 2) + 0.15 * Math.sin(u * 3 + 1)); }
    });
    B.lap = buf(6, (d, n) => {       // water lapping at stone: clops and slaps, a gurgle running back (loops)
      let at = 0.1; while (at < 5.9) { const f = 130 + Math.random() * 110, a = 0.5 + Math.random() * 0.5, st = Math.floor(at * SR);
        let y = 0; for (let j = 0; j < SR * 0.6; j++) { const i = (st + j) % n, u = j / SR; y += 0.09 * (noise() - y);
          d[i] += a * (Math.sin(2 * Math.PI * f * u * (1 - u * 0.6)) * Math.exp(-u * 32) * 0.8 + noise() * Math.exp(-u * 40) * 0.35 + y * Math.exp(-u * 6) * 0.9); }
        at += 0.45 + Math.random() * 0.9; }
      lp(d, 0.3);
    });
    const callOf = (d, n, f0, notes, slide) => {   // the creature: notes [start, length, ratio], gliding between them, warbling
      let ph = 0, ph2 = 0, f = f0 * notes[0][2];
      for (let i = 0; i < n; i++) { const t = i / SR; let k = 0; while (k < notes.length - 1 && t >= notes[k + 1][0]) k++;
        const [s0, len, r] = notes[k], u = t - s0, last = k === notes.length - 1;
        const target = f0 * r * (last ? 1 + Math.max(0, u) * slide : 1); f += (target - f) * 0.005;
        const e = u < 0 ? 0 : u < len ? Math.min(1, u / 0.015) * (1 - 0.35 * u / len) : Math.max(0, 0.65 * (1 - (u - len) / 0.06));
        const vib = 1 + 0.012 * Math.sin(2 * Math.PI * 7 * t), warb = 0.72 + 0.28 * Math.sin(2 * Math.PI * 23 * t);
        ph += f * vib / SR; ph2 += f * 1.75 * vib / SR;      // and a ringing voice a 7/4 above: not quite any scale of ours
        d[i] = (Math.sin(2 * Math.PI * ph) + 0.22 * Math.sin(4 * Math.PI * ph) + 0.2 * Math.sin(2 * Math.PI * ph2)) * e * warb; }
    };
    B.call = buf(1.4, (d, n) => callOf(d, n, 990, [[0, 0.18, 1], [0.22, 0.16, 11 / 8], [0.42, 0.14, 7 / 6], [0.6, 0.5, 13 / 8]], 0.35));
    B.call2 = buf(1.0, (d, n) => callOf(d, n, 820, [[0, 0.16, 1], [0.24, 0.42, 3 / 2]], 0.7));
    B.grind = buf(2.6, (d, n) => {   // stone sliding on stone, then settling with a clunk
      let y = 0; for (let i = 0; i < n; i++) { const t = i / SR, env = Math.min(1, t / 0.2) * (t < 2.1 ? 1 : Math.max(0, (2.4 - t) / 0.3));
        y += 0.09 * (noise() - y); const st = 0.55 + 0.45 * Math.sin(2 * Math.PI * 13 * t + 3 * Math.sin(2 * Math.PI * 1.7 * t));
        d[i] = (y * 2.4 * st + Math.sin(2 * Math.PI * 47 * t) * 0.3) * env;
        if (t > 2.3) { const u = t - 2.3; d[i] += (Math.sin(2 * Math.PI * 68 * u) * 0.9 + noise() * 0.4) * Math.exp(-u * 18); } }
    });
    // the Reef's blocks, crag rock (old coral stone: porous, brittle) dragged over stone. drag: the scrape while one
    // moves (looped, SND.drag); give: its first give, a dull crunch as it breaks free (or lands), grit trickling after
    B.drag = buf(2, (d, n) => {     // a block dragged, held: one smooth grating scrape, looped (its roughness swells and eases
      let y = 0, y2 = 0, g = 0;      // on whole cycles of the loop, so it joins without a seam), crumbs now and then
      for (let i = 0; i < n; i++) { const t = i / SR;
        y += 0.16 * (noise() - y); y2 += 0.04 * (noise() - y2);
        const rough = 0.75 + 0.15 * Math.sin(2 * Math.PI * 3 * t / 2) + 0.1 * Math.sin(2 * Math.PI * 7 * t / 2 + 1);
        g *= 0.88; if (Math.random() < 0.0012) g = noise();
        d[i] = (y * 1.2 + y2 * 2.2) * rough + g * 0.6; }
      const f = Math.floor(SR * 0.05); for (let i = 0; i < f; i++) { const u = i / f; d[i] = d[i] * u + d[n - f + i] * (1 - u); }   // (the seam crossfaded)
      lp(d, 0.3); });
    B.give = buf(0.4, (d, n) => { let g = 0;
      for (let i = 0; i < n; i++) { const t = i / SR; g *= 0.9; if (Math.random() < (t < 0.05 ? 0.05 : 0.004 * Math.exp(-t * 6))) g = noise() * 1.2;
        d[i] = Math.sin(2 * Math.PI * (70 - t * 60) * t) * Math.exp(-t * 22) * 0.9 + noise() * Math.exp(-t * 40) * 0.5 + g * Math.exp(-t * 4); } lp(d, 0.25); });
    // the Reef's end: the dive. rush: the wind of a long drop, rising as it goes, gusting; plunge: the gannet's way in,
    // a sharp crack on the water, a deep thump, the fizz of the bubbles after him
    B.rush = buf(3.2, (d, n) => { let y = 0, y2 = 0;
      for (let i = 0; i < n; i++) { const t = i / SR, u = t / 3.2, k = 0.02 + 0.16 * u * u;
        y += k * (noise() - y); y2 += 0.01 * (noise() - y2);
        const env = Math.min(1, t / 0.4) * (0.35 + 0.65 * u) * (1 + 0.25 * Math.sin(2 * Math.PI * 1.3 * t) * Math.sin(2 * Math.PI * 0.7 * t + 1));
        d[i] = (y * 2.2 + y2 * 3) * env; } });
    B.plunge = buf(1.4, (d, n) => {
      for (let i = 0; i < n; i++) { const t = i / SR, f = 70 + 90 * Math.exp(-t * 12);
        d[i] = noise() * Math.exp(-t * 60) * 1.1 + Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 5) * 0.9
          + noise() * 0.35 * Math.exp(-t * 2.2) * (0.5 + 0.5 * Math.sin(t * 140 + Math.sin(t * 37) * 3)) * Math.min(1, t / 0.05); }
      lp(d, 0.3); });
    B.hum = buf(1.9, (d, n) => {     // the alien door: a hum rising through it, air, and a bell as it opens
      let y = 0, p1 = 0, p2 = 0, p3 = 0; for (let i = 0; i < n; i++) { const t = i / SR, f = 170 + 250 * Math.min(1, t / 1.2), env = Math.min(1, t / 0.3) * (t > 1.5 ? Math.max(0, (1.9 - t) / 0.4) : 1);
        p1 += f / SR; p2 += f * 1.006 / SR; p3 += f * 2.003 / SR; y += 0.05 * (noise() - y);
        d[i] = (Math.sin(2 * Math.PI * p1) + Math.sin(2 * Math.PI * p2) + 0.35 * Math.sin(2 * Math.PI * p3) + y * 1.5) * env * 0.5;
        if (t > 1.2) { const u = t - 1.2; d[i] += (Math.sin(2 * Math.PI * 1320 * u) + 0.3 * Math.sin(2 * Math.PI * 1320 * 2.76 * u)) * Math.exp(-u * 5) * 0.5; } }
    });
    B.glint = buf(0.8, (d, n) => {   // a diamond catching the light: a tiny, very high bell
      for (let i = 0; i < n; i++) { const t = i / SR, f = 2637;
        d[i] = (Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(2 * Math.PI * f * 2.76 * t) + 0.22 * Math.sin(2 * Math.PI * f * 5.4 * t) * Math.exp(-t * 20)) * Math.min(1, t / 0.002) * Math.exp(-t * 6.5); }
    });
    B.chime = buf(2.2, (d, n) => bell(d, [[660, 0], [990, 0.07]]));   // a stone lighting
    B.egg = buf(1.6, (d, n) => {      // an egg into his pack: a soft bubble, then two glassy notes (a fifth, rising)
      bell(d, [[1046, 0.07], [1568, 0.15]]);
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; d[i] *= 0.5;
        if (t < 0.09) { ph += (260 + 420 * t / 0.09) / SR; d[i] += Math.sin(2 * Math.PI * ph) * Math.sin(Math.PI * t / 0.09) * 0.8; } }
    });
    B.ping = buf(2.2, (d, n) => {    // the sonar
      for (let i = 0; i < n; i++) { const t = i / SR, f = 1250 * (1 - 0.03 * t);
        d[i] = (Math.sin(2 * Math.PI * f * t) + 0.2 * Math.sin(2 * Math.PI * f * 2.01 * t) * Math.exp(-t * 4)) * Math.min(1, t / 0.004) * Math.exp(-t * 2); }
    });
  }

  // ── THE FIXES (2026-12-13, on trial: the jukebox's FIXED versions, `<song>_fx`, in test play; the levels still play
  // the songs as they were). Three things the review found in every song:
  // 1. Held notes cut short. A sample is played faster for a higher note, so it runs out sooner: the 3s flute ended a
  //    high held note at half its length, a pad chord lost its top notes halfway through the bar. These last long
  //    enough for the longest note asked of them, and the flute and horn now sustain (they faded away before).
  // 2. Unheard on a phone. A phone's speaker plays almost nothing under 200Hz; the heartbeat (about 30-60Hz) all but
  //    vanished there, and the bass and kick lost their punch. These keep their low end and add the harmonics and a
  //    knock a small speaker can play, so the ear hears the low note it can't.
  // 3. Loudness. Each fixed song has a trim (FXTRIM, below) so the songs sit within a few dB of each other.
  function buildFixes() {
    const C4 = 261.63;
    B.leadL = buf(10, (d, n) => {   // the flute, held: breathes in, settles, sings on
      let ph = 0;
      for (let i = 0; i < n; i++) {
        const t = i / SR, vib = 1 + 0.007 * Math.sin(2 * Math.PI * 5 * t) * Math.min(1, t / 0.5);
        ph += C4 * vib / SR;
        const s = Math.sin(2 * Math.PI * ph) + 0.3 * Math.sin(4 * Math.PI * ph) + 0.1 * Math.sin(6 * Math.PI * ph);
        d[i] = (s + noise() * 0.05) * Math.min(1, t / 0.12) * (0.72 + 0.28 * Math.exp(-t * 0.6)) * Math.min(1, (10 - t) / 0.3);
      }
    });
    B.hornL = buf(10, (d, n) => {   // the horn, held
      let ph = 0;
      for (let i = 0; i < n; i++) { const t = i / SR, vib = 1 + 0.005 * Math.sin(2 * Math.PI * 5 * t) * Math.min(1, Math.max(0, t - 0.3) / 0.5);
        ph += C4 * vib / SR; const br = 0.3 + 0.55 * Math.min(1, t / 0.09) * (0.55 + 0.45 * Math.exp(-t * 2));
        let v = 0; for (let k = 1; k <= 10; k++) v += Math.sin(2 * Math.PI * k * ph) / k * Math.pow(br, k - 1);
        d[i] = v * Math.min(1, t / 0.05) * (0.78 + 0.22 * Math.exp(-t * 0.5)) * Math.min(1, (10 - t) / 0.3); }
    });
    B.padL = buf(12, (d, n) => {    // the pad, held as long as the bar
      const det = [1, 1.0035, 0.9965, 1.007, 0.993], ph = det.map(() => Math.random());
      for (let i = 0; i < n; i++) { let s = 0; det.forEach((k, j) => { ph[j] = (ph[j] + C4 * k / SR) % 1; s += ph[j] * 2 - 1; }); d[i] = s; }
      lp(d, 0.07); lp(d, 0.07);
      for (let i = 0; i < n; i++) { const t = i / SR; d[i] *= Math.min(1, t / 0.7) * Math.min(1, (12 - t) / 0.7); }
    });
    B.pulseL = buf(6, (d, n) => {   // the pulse lead, its fade let finish
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, vib = 1 + 0.006 * Math.sin(2 * Math.PI * 5.2 * t) * Math.min(1, Math.max(0, t - 0.25) / 0.4);
        ph = (ph + C4 * vib / SR) % 1; const duty = 0.3 + 0.12 * Math.sin(2 * Math.PI * 0.7 * t);
        d[i] = (ph < duty ? 1 : -1) * Math.min(1, t / 0.03) * Math.exp(-t * 0.5); }
      lp(d, 0.22); lp(d, 0.3);
    });
    B.glassL = buf(5, (d, n) => {   // the glass, its ring let finish
      for (let i = 0; i < n; i++) { const t = i / SR;
        d[i] = (Math.sin(2 * Math.PI * C4 * t) + 0.2 * Math.sin(2 * Math.PI * C4 * 3 * t) * Math.exp(-t * 2) + 0.12 * Math.sin(2 * Math.PI * C4 * 1.5 * t + Math.sin(t * 3)))
             * Math.min(1, t / 0.25) * Math.exp(-t * 0.9); }
    });
    B.heartP = buf(0.4, (d, n) => { // the heartbeat, for a phone too: the same thump, warmed into harmonics, and the valve's knock
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (62 - 30 * Math.min(1, t * 8)) / SR;
        const s = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 13) * Math.min(1, t / 0.005);
        d[i] = Math.tanh(s * 2.6) * 0.8 + Math.sin(2 * Math.PI * (380 - 120 * Math.min(1, t * 10)) * t) * Math.exp(-t * 30) * 0.6 * Math.min(1, t / 0.003)
             + noise() * Math.exp(-t * 60) * 0.2; }
      lp(d, 0.3);
    });
    B.kickP = buf(0.5, (d, n) => {  // the kick, for a phone too: warmed, with the beater's click
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (42 + 90 * Math.exp(-t * 25)) / SR;
        d[i] = Math.tanh(Math.sin(2 * Math.PI * ph) * Math.exp(-t * 6) * 2.6) * 0.85 + noise() * Math.exp(-t * 150) * 0.45; }
    });
    B.subP = buf(3, (d, n) => {     // the bass, for a phone too: its harmonics up where a small speaker can play them
      let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += 65.41 / SR;
        const v = Math.sin(2 * Math.PI * ph) + 0.3 * Math.sin(4 * Math.PI * ph) + 0.22 * Math.sin(6 * Math.PI * ph);
        d[i] = Math.tanh(v * 2.8) * Math.min(1, t / 0.006) * Math.exp(-t * 1.2); }
    });
    FXB = new Map([[B.lead, B.leadL], [B.horn, B.hornL], [B.pad, B.padL], [B.pulse, B.pulseL], [B.glass, B.glassL],
      [B.heart, B.heartP], [B.kick, B.kickP], [B.sub, B.subP]]);
  }
  let FXB = null, FX = 0;            // while a fixed song's row plays: its trim (0: not a fixed song)

  function reverb() {
    const len = Math.floor(ac.sampleRate * 3.2), ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = noise() * Math.pow(1 - i / len, 3); }
    const cv = ac.createConvolver(); cv.buffer = ir; return cv;
  }

  function play(b, rate, t, vol, pan, dur, dest) {
    if (FX) { b = FXB.get(b) || b; vol *= FX; }                  // a fixed song: the fixed samples, at its trim
    const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = rate;
    const g = ac.createGain(); g.gain.setValueAtTime(vol, t);
    const p = panner(); p.pan.value = pan;
    s.connect(g); g.connect(p); p.connect(dest); s.start(t);
    if (dur) { g.gain.setValueAtTime(vol, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.2); s.stop(t + dur + 0.25); }
  }
  const r60 = m => Math.pow(2, (m - 60) / 12), r36 = m => Math.pow(2, (m - 36) / 12);

  // ── HOMEBOUND's tune: the first game's theme, in D minor (its jungle's flute). HOMEBOUND 2's title theme is this, in
  // D major (TT_A, below) ──
  const MEL_A = [[[69,4],[74,4],[77,6],[76,2]], [[74,6],[72,2],[70,8]], [[70,4],[74,4],[79,6],[77,2]], [[76,8],[73,4],[76,4]]];
  const DSC = [62, 64, 65, 69, 71, 72, 76, 77];             // D dorian, a little lost
  const DEEP = {
    bpm: 50,
    sec: {
      still: { drone: [38, 45], up: false, down: false },
      rise:  { drone: [38, 45], up: true },
      fall:  { drone: [36, 43], down: true },
      low:   { drone: [34, 41], up: true, low: true },
    },
    order: ['still', 'rise', 'fall', 'still', 'low', 'fall'],
    row(t, S, bar, row) {
      if (row === 0 && bar % 2 === 0) S.drone.forEach((m, i) => play(B.pad, r60(m + 12), t, 0.11, i ? 0.4 : -0.4, 30 * ROW, musicBus));
      if ((S.up || S.down) && row % 4 === 0) {
        const k = bar * 4 + row / 4, idx = S.up ? k % DSC.length : (DSC.length - 1 - k % DSC.length), m = DSC[idx] - (S.low ? 12 : 0);
        if ((k * 5) % 7 !== 3) {
          play(B.glass, r60(m), t, 0.085, -0.5 + idx / 7, 3.5 * ROW, musicBus);
          play(B.glass, r60(m + 12), t + 3 * ROW, 0.03, 0.5 - idx / 7, 2 * ROW, musicBus);    // a ghost of it, an octave up
        }
      }
      if (Math.random() < 0.07) play(B.gurgle, 0.7 + Math.random() * 0.8, t, 0.11, Math.random() * 1.6 - 0.8, 0, musicBus);
    },
  };


  // ── HOMEBOUND 2's songs (HOMEBOUND's others, unused here, were taken out, 2026-12-10; its title's, shore, 2026-12-12) ──
  const SHC = {
    Dmaj7: { pad: [62, 66, 69, 73], arp: [62, 66, 69, 73, 76, 78], bass: 38 },
    'E/D': { pad: [64, 68, 71],     arp: [62, 64, 68, 71, 74, 76], bass: 38 },
    Bm7:   { pad: [59, 62, 66, 69], arp: [59, 62, 66, 69, 71, 74], bass: 35 },
    Gmaj7: { pad: [55, 59, 62, 66], arp: [55, 59, 62, 66, 67, 71], bass: 31 },
    A:     { pad: [57, 61, 64, 69], arp: [57, 61, 64, 69, 71, 73], bass: 33 },
    'F#m7':{ pad: [57, 61, 64, 66], arp: [54, 57, 61, 64, 66, 69], bass: 30 },
  };
  const SHM_A = [[[73,6],[71,2],[69,8]], [[68,4],[69,4],[71,8]], [[74,6],[73,2],[69,8]], [[66,12],[0,4]]];
  const SHM_B = [[[71,4],[74,4],[78,8]], [[76,6],[73,2],[69,8]], [[73,4],[76,4],[78,6],[76,2]], [[74,12],[0,4]]];
  const SH_ARP = [0, 2, 4, 5, 3, 1, 2, 4];
  const SHALLOWS_SONG = {
    bpm: 70,
    sec: {
      intro: { ch: ['Dmaj7','E/D','Dmaj7','E/D'] },
      A:     { ch: ['Dmaj7','E/D','Bm7','Gmaj7'], lead: SHM_A, harp: true },
      B:     { ch: ['Gmaj7','A','F#m7','Bm7'],    lead: SHM_B, harp: true, keys: true },
      C:     { ch: ['Gmaj7','E/D','Gmaj7','A'],   glass: true, harp: true },
    },
    order: ['intro','A','B','A','C','B'],
    row(t, S, bar, row) {
      const c = SHC[S.ch[bar]];
      if (row === 0) { c.pad.forEach((m, i) => play(B.pad, r60(m), t + i * 0.02, 0.07, -0.4 + i * 0.27, 16 * ROW, musicBus));
        play(B.sub, r36(c.bass + 12), t, 0.17, 0, 9 * ROW, musicBus); }
      if (row === 10) play(B.sub, r36(c.bass + 12), t, 0.1, 0, 5 * ROW, musicBus);
      if (S.harp && row % 2 === 0) play(B.harp, r60(c.arp[SH_ARP[row / 2]]), t, row % 8 === 0 ? 0.09 : 0.06, -0.5, 0, musicBus);
      if (!S.harp && row % 4 === 2) play(B.harp, r60(c.arp[(row / 2 + bar) % c.arp.length] + 12), t, 0.035, -0.5 + bar * 0.3, 0, musicBus);
      if ((row === 3 && bar % 2 === 0) || (row === 11 && bar % 2 === 1))                        // a drop of light
        play(B.glass, r60(c.arp[(bar * 3 + row) % c.arp.length] + 12), t, 0.035, 0.6 - bar * 0.3, 3 * ROW, musicBus);
      if (S.glass && row % 2 === 0) { const k = bar * 8 + row / 2; play(B.glass, r60(c.arp[k % c.arp.length] + (k >= 16 ? 12 : 0)), t, 0.045, -0.6 + (k % 8) / 6, 2 * ROW, musicBus); }
      if (S.keys && (row === 4 || row === 12)) c.pad.forEach((m, i) => play(B.epiano, r60(m), t + i * 0.01, 0.025, -0.2 + i * 0.15, 3 * ROW, musicBus));
      if (S.lead) { let at = 0; for (const [m, len] of S.lead[bar]) { if (at === row && m) {
        play(B.lead, r60(m), t, 0.14, 0.25, len * ROW * 0.9, musicBus);
        play(B.lead, r60(m), t + 3 * ROW, 0.04, -0.45, len * ROW * 0.7, musicBus); }      // its echo, across the water
        at += len; } }
    },
  };
  // ── The Shallows, level 2 (the stacks): the Landing's theme, with more mystery. The same tune, slower, coloured
  // by a borrowed chord (B flat, the flat sixth) and a G minor shadow over the D: the light hasn't gone, but
  // something is watching. Its last note bends down a semitone (F sharp to F). The echo carries further; a low
  // pulse on D now and then, like something far below; the harp thinner.
  Object.assign(SHC, {
    'Bbmaj7': { pad: [58, 62, 65, 69], arp: [58, 62, 65, 69, 72, 74], bass: 34 },
    'Gm/D':   { pad: [62, 67, 70],     arp: [55, 58, 62, 67, 70, 74], bass: 38 },
    Em7:      { pad: [59, 62, 64, 67], arp: [55, 59, 62, 64, 67, 71], bass: 28 },
    // level 3: the same, in D minor
    Dm9:      { pad: [62, 65, 69, 76], arp: [62, 65, 69, 72, 76, 77], bass: 38 },
    'Eo/D':   { pad: [64, 67, 70],     arp: [62, 64, 67, 70, 74, 76], bass: 38 },
    Gm7:      { pad: [55, 58, 62, 65], arp: [55, 58, 62, 65, 67, 70], bass: 31 },
    A7sus:    { pad: [57, 62, 64, 67], arp: [57, 62, 64, 67, 69, 74], bass: 33 },
    A7:       { pad: [57, 61, 64, 67], arp: [57, 61, 64, 67, 69, 73], bass: 33 },
  });
  const STM_A = [SHM_A[0], SHM_A[1], SHM_A[2], [[65,12],[0,4]]];                              // ...and down to F, over B flat
  const STM_B = [SHM_B[0], [[74,6],[71,2],[67,8]], [[74,4],[77,4],[79,6],[77,2]], [[74,12],[0,4]]];
  const STACKS_SONG = {
    bpm: 66,
    sec: {
      intro: { ch: ['Dmaj7','Gm/D','Dmaj7','Gm/D'] },
      A:     { ch: ['Dmaj7','E/D','Bm7','Bbmaj7'], lead: STM_A, harp: true },
      B:     { ch: ['Gmaj7','Em7','Gm/D','Dmaj7'], lead: STM_B, harp: true, keys: true },
      C:     { ch: ['Bbmaj7','Gm/D','Bbmaj7','A'], glass: true, deep: true },
    },
    order: ['intro','A','B','A','C','B'],
    row(t, S, bar, row) {
      const c = SHC[S.ch[bar]];
      if (row === 0) { c.pad.forEach((m, i) => play(B.pad, r60(m), t + i * 0.03, 0.065, -0.4 + i * 0.27, 16 * ROW, musicBus));
        play(B.sub, r36(c.bass + 12), t, 0.17, 0, 9 * ROW, musicBus); }
      if (row === 10) play(B.sub, r36(c.bass + 12), t, 0.09, 0, 5 * ROW, musicBus);
      if ((row === 0 && bar % 2 === 0) || (S.deep && row === 8)) play(B.pulse, r60(38), t, 0.05, 0, 7 * ROW, musicBus);   // far below
      if (S.harp && row % 4 === 0) play(B.harp, r60(c.arp[SH_ARP[(row / 2 + bar) % 8]]), t, row % 8 === 0 ? 0.085 : 0.055, -0.5, 0, musicBus);
      if (!S.harp && row % 4 === 2) play(B.harp, r60(c.arp[(row / 2 + bar) % c.arp.length] + 12), t, 0.03, -0.5 + bar * 0.3, 0, musicBus);
      if ((row === 3 && bar % 2 === 0) || (row === 11 && bar % 2 === 1))                        // a drop of light
        play(B.glass, r60(c.arp[(bar * 3 + row) % c.arp.length] + 12), t, 0.035, 0.6 - bar * 0.3, 3 * ROW, musicBus);
      if (S.glass && row % 2 === 0) { const k = bar * 8 + row / 2; play(B.glass, r60(c.arp[k % c.arp.length] + (k >= 16 ? 12 : 0)), t, 0.04, -0.6 + (k % 8) / 6, 2 * ROW, musicBus); }
      if (S.keys && (row === 4 || row === 12)) c.pad.forEach((m, i) => play(B.epiano, r60(m), t + i * 0.012, 0.022, -0.2 + i * 0.15, 3 * ROW, musicBus));
      if (S.lead) { let at = 0; for (const [m, len] of S.lead[bar]) { if (at === row && m) {
        play(B.lead, r60(m), t, 0.13, 0.25, len * ROW * 0.9, musicBus);
        play(B.lead, r60(m), t + 3 * ROW, 0.045, -0.45, len * ROW * 0.7, musicBus);              // its echo, across the water
        play(B.lead, r60(m), t + 6 * ROW, 0.018, 0.5, len * ROW * 0.5, musicBus); }             // and again, further off
        at += len; } }
    },
  };

  // ── The Shallows, level 3 (the spouts): the same again, only darker. D minor; the tune in minor, low on the
  // pulse, the flute a ghost over it; heavier sub, sparser harp, water gurgling in the rock. At the end, as he sinks
  // into the well and it all goes black, wellMood(1): the music falls away to silence, the sea too, and leaves only
  // a slow heartbeat.
  const SPM_A = [[[72,6],[70,2],[69,8]], [[67,4],[69,4],[70,8]], [[74,6],[72,2],[69,8]], [[65,12],[0,4]]];
  const SPM_B = [[[70,4],[74,4],[77,8]], [[76,6],[73,2],[69,8]], [[74,4],[77,4],[81,6],[77,2]], [[73,12],[0,4]]];
  const SPS = { fade: 0, want: 0 };
  const SPOUTS_SONG = {
    bpm: 62,
    sec: {
      intro: { ch: ['Dm9','Eo/D','Dm9','Eo/D'] },
      A:     { ch: ['Dm9','Eo/D','Gm7','Bbmaj7'], lead: SPM_A, harp: true },
      B:     { ch: ['Gm7','A7sus','Bbmaj7','A7'],  lead: SPM_B, harp: true },
      C:     { ch: ['Bbmaj7','Gm7','Eo/D','A7'],   glass: true },
    },
    order: ['intro','A','B','A','C','B'],
    row(t, S, bar, row) {
      SPS.fade += Math.sign(SPS.want - SPS.fade) * Math.min(Math.abs(SPS.want - SPS.fade), 1 / 18);   // (about four seconds)
      const c = SHC[S.ch[bar]], v = 1 - SPS.fade;
      if (SPS.fade > 0){ if (row % 4 === 0) play(B.heart, 0.9, t, 0.34 * SPS.fade, 0, 0, musicBus);   // the heartbeat, alone at the last
        if (row % 4 === 1) play(B.heart, 1.08, t + ROW * 0.4, 0.2 * SPS.fade, 0, 0, musicBus); }
      if (v <= 0.01) return;
      if (row === 0) { c.pad.forEach((m, i) => play(B.pad, r60(m - 12), t + i * 0.04, 0.07 * v, -0.4 + i * 0.27, 16 * ROW, musicBus));
        play(B.sub, r36(c.bass + 12), t, 0.24 * v, 0, 10 * ROW, musicBus); }
      if (row === 8) play(B.sub, r36(c.bass + 12), t, 0.12 * v, 0, 6 * ROW, musicBus);
      if (S.harp && row % 4 === 2) play(B.harp, r60(c.arp[SH_ARP[(row / 2 + bar) % 8]]), t, 0.05 * v, -0.5, 0, musicBus);
      if ((row === 3 && bar % 2 === 0) || (row === 11 && bar % 2 === 1))
        play(B.glass, r60(c.arp[(bar * 3 + row) % c.arp.length]), t, 0.03 * v, 0.6 - bar * 0.3, 3 * ROW, musicBus);
      if (S.glass && row % 2 === 0) { const k = 15 - (bar * 4 + row / 2) % 16; play(B.glass, r60(c.arp[k % c.arp.length] + (k >= 8 ? 12 : 0)), t, 0.035 * v, 0.6 - (k % 8) / 6, 2 * ROW, musicBus); }   // falling
      if (row === 6 && Math.random() < 0.3) play(B.gurgle, 0.5 + Math.random() * 0.4, t, 0.05 * v, Math.random() * 1.4 - 0.7, 0, musicBus);   // water in the rock
      if (S.lead) { let at = 0; for (const [m, len] of S.lead[bar]) { if (at === row && m) {
        play(B.pulse, r60(m - 12), t, 0.1 * v, 0.2, len * ROW * 0.9, musicBus);
        play(B.lead, r60(m), t + ROW * 0.5, 0.05 * v, -0.3, len * ROW * 0.8, musicBus);           // a ghost of the flute over it
        play(B.pulse, r60(m - 12), t + 4 * ROW, 0.03 * v, -0.5, len * ROW * 0.6, musicBus); }
        at += len; } }
    },
  };
  function wellMood(on) { SPS.want = on ? 1 : 0;           // the music to silence, the sea too; only the heartbeat
    if (ac && ambGains.shallows) ambGains.shallows.gain.setTargetAtTime(on ? 0 : ambGains.shallows.level, ac.currentTime, 1.2);
    if (ac && lapG && on) lapG.gain.setTargetAtTime(0, ac.currentTime, 0.8); }
  // ── The Shallows, level 4 (the conch): no song at the bottom of the well. Level 3's heartbeat goes on alone as
  // the level's pulse, and races when his air runs short (conchAir, the game telling it how much he has: HOMEBOUND's
  // mountain did the same). conchAir(a, hush): hush 1 drops it to a faint, slow beat (inside her, in the dark).
  const CNS = { air: 1, hush: 0 };
  const CONCH_SONG = {
    bpm: 62,
    sec: { A: { ch: ['Dm9','Dm9','Dm9','Dm9'] } }, order: ['A'],
    row(t, S, bar, row) {
      const v = 0.36 * (1 - CNS.hush * 0.5), race = CNS.air < 0.3 && !CNS.hush, q = row % 4;
      if (q === 0) play(B.heart, 0.9, t, v, 0, 0, musicBus);
      if (q === 1) play(B.heart, 1.08, t + ROW * 0.4, v * 0.6, 0, 0, musicBus);
      if (race && q === 2) play(B.heart, 0.9, t, v * (CNS.air < 0.1 ? 1.15 : 0.9), 0, 0, musicBus);   // racing: twice as fast
      if (race && q === 3) play(B.heart, 1.08, t + ROW * 0.4, v * 0.55, 0, 0, musicBus);
    },
  };
  function conchAir(a, hush) { CNS.air = a; CNS.hush = hush ? 1 : 0; }
  // ── The Reef, level 1 (the crags): its own theme, not the Shallows'. B minor with a Phrygian rub (C over B): angry
  // water. A pulse under it all the way (the sub, on the eighths); a low, muffled tune on the pulse lead, a flute
  // ghost over it; the harp sparse. No drums (kept for the Reef's last level). Under it the deep's own pressure (the
  // ambience). When his air runs low the heartbeat comes in and races (conchAir, as level 4's).
  // Murkier and creepier (the owner's: "slightly creepier... 25% more atmospheric... the constricted air part. That's
  // really what governs this level... it's murky, grey"): slower; the whole song heard through grey water (a lowpass,
  // `murk`, that closes as his air runs down: the world narrowing); his breath in the helmet, every two bars, quicker
  // and closer as the air goes; the flute's ghost a shade flat, so it never sits right; a tritone (F under B) groaning
  // far below now and then; a high cold figure far off, the tritone again, once in a long while.
  const RFC = {
    Bm:    { pad: [59, 62, 66],     arp: [59, 62, 66, 71, 74, 78], bass: 35 },
    'C/B': { pad: [60, 64, 67],     arp: [59, 60, 64, 67, 72, 76], bass: 35 },
    G:     { pad: [55, 59, 62, 66], arp: [55, 59, 62, 66, 67, 71], bass: 31 },
    'F#7': { pad: [58, 61, 64, 66], arp: [54, 58, 61, 64, 66, 70], bass: 30 },
    Em:    { pad: [55, 59, 64],     arp: [52, 55, 59, 64, 67, 71], bass: 28 },
  };
  const RFM_A = [[[66,6],[67,2],[66,8]], [[64,4],[62,4],[60,8]], [[62,6],[64,2],[67,8]], [[66,12],[0,4]]];
  const RFM_B = [[[71,4],[69,4],[67,8]], [[66,6],[67,2],[71,8]], [[72,6],[71,2],[67,8]], [[70,12],[0,4]]];
  let murk = null, murkF = 0;
  const CRAGS_SONG = {
    bpm: 70,
    sec: {
      intro: { ch: ['Bm','C/B','Bm','C/B'] },
      A:     { ch: ['Bm','C/B','G','F#7'], lead: RFM_A, harp: true },
      B:     { ch: ['Em','G','C/B','F#7'], lead: RFM_B, harp: true },
      C:     { ch: ['G','C/B','Em','F#7'], glass: true },
    },
    order: ['intro','A','B','A','C','B'],
    row(t, S, bar, row) {
      const c = RFC[S.ch[bar]], race = CNS.air < 0.3, q = row % 4, air = Math.max(0, Math.min(1, CNS.air)), M = murk || musicBus;
      if (murk && row % 4 === 0){ const f = 650 + 950 * air; if (Math.abs(f - murkF) > 20){ murkF = f; murk.frequency.setTargetAtTime(f, t, 1.2); } }   // grey water, closing as his air goes
      if (row === 0) c.pad.forEach((m, i) => play(B.pad, r60(m - 12), t + i * 0.04, 0.065, -0.4 + i * 0.27, 16 * ROW, M));
      if (row % 2 === 0) play(B.sub, r36(c.bass + 12), t, row % 8 === 0 ? 0.2 : 0.08, 0, 1.6 * ROW, M);   // the pulse
      if (row === 8 && bar === 2 && (S.glass || !S.lead)) play(B.pulse, r60(41 - 12), t, 0.07, 0, 14 * ROW, M);   // far below: F under B, groaning
      if (S.harp && row % 8 === 6) play(B.harp, r60(c.arp[(bar * 2 + row) % c.arp.length]), t, 0.045, -0.5, 0, M);
      if ((row === 5 && bar % 2 === 0) || (row === 13 && bar % 2 === 1))
        play(B.glass, r60(c.arp[(bar * 3 + row) % c.arp.length]), t, 0.026, 0.6 - bar * 0.3, 3 * ROW, M);
      if (S.glass && row % 2 === 0) { const k = bar * 8 + row / 2; play(B.glass, r60(c.arp[k % c.arp.length] + (k % 16 >= 8 ? 12 : 0)), t, 0.028, -0.6 + (k % 8) / 6, 2 * ROW, M); }
      if (row === 10 && bar === 3 && Math.random() < 0.35) { const pn = Math.random() < 0.5 ? -0.8 : 0.8;   // a cold figure, far off: B, F, B
        [[83, 0], [77, 3], [71, 6]].forEach(([m, d2]) => play(B.glass, r60(m), t + d2 * ROW, 0.018, pn, 3 * ROW, revSend)); }
      if (S.lead) { let at = 0; for (const [m, len] of S.lead[bar]) { if (at === row && m) {
        play(B.pulse, r60(m - 12), t, 0.1, 0.2, len * ROW * 0.9, M);
        play(B.lead, r60(m) * 0.991, t + ROW * 0.5, 0.045, -0.3, len * ROW * 0.8, M); }        // its ghost, a shade flat
        at += len; } }
      const every = air < 0.5 ? 1 : 2;                                                          // his breath: every two bars; every bar as it runs short
      if (row === 0 && bar % every === 0) play(B.breath, 0.95 + (1 - air) * 0.35, t, 0.05 + (1 - air) * 0.05, 0, 0, musicBus);
      if (race && q === 0) play(B.heart, 0.9, t, CNS.air < 0.1 ? 0.4 : 0.3, 0, 0, musicBus);   // his air low: the heartbeat, racing
      if (race && q === 1) play(B.heart, 1.08, t + ROW * 0.4, 0.18, 0, 0, musicBus);
    },
  };
  // the Reef's level 2 (the owner's: in the dark room "no music this whole time, just distant echoing dripping
  // water"; the level makes the drips). Silent until the level says (coralMusic(1): her door opens, the level truly
  // begins); then sparse and open, E minor, the Crags' murk gone (inkier, not muddier): a pad breathing, a slow pulse,
  // glass high up, a harp now and then, and a long-held line, as if something might come right
  const CRL = { on: 0 };
  function coralMusic(k) { CRL.on = k; }
  const CRL_M = [[[71,8],[67,8]], [[69,12],[0,4]], [[67,6],[66,2],[64,8]], [[66,12],[0,4]]];
  const CORAL_SONG = {
    bpm: 64,
    sec: { intro: { ch: ['Em','C/B','Em','G'] }, A: { ch: ['Em','G','C/B','Bm'], lead: true, harp: true }, B: { ch: ['G','Em','C/B','F#7'], harp: true } },
    order: ['intro','A','B','A','intro','B'],
    row(t, S, bar, row) {
      if (!CRL.on) return;
      const c = RFC[S.ch[bar]];
      if (row === 0) c.pad.forEach((m, i) => play(B.pad, r60(m - 12), t + i * 0.06, 0.05, -0.5 + i * 0.33, 16 * ROW, musicBus));
      if (row % 8 === 0) play(B.sub, r36(c.bass + 12), t, row === 0 ? 0.14 : 0.07, 0, 3 * ROW, musicBus);
      if (S.harp && (row === 6 || (row === 14 && bar % 2))) play(B.harp, r60(c.arp[(bar * 3 + row) % c.arp.length] + 12), t, 0.035, 0.4 - bar * 0.25, 0, musicBus);
      if (row % 4 === 2) play(B.glass, r60(c.arp[(bar * 4 + row / 2) % c.arp.length] + 12), t, 0.018, -0.6 + (row % 8) / 5, 2 * ROW, revSend);
      if (S.lead) { let at = 0; for (const [m, len] of CRL_M[bar]) { if (at === row && m) play(B.lead, r60(m), t, 0.05, -0.2, len * ROW * 0.9, musicBus); at += len; } }
    },
  };
  // THE DEEP RUN (the owner's: "a heart racing electronic soundtrack. Think Daft Punk mixed with the Prodigy"). E
  // minor, 138: a breakbeat over a four-to-the-floor kick, a sub on the off-beats, an acid line squelching, filtered
  // chord stabs whose filter (the crags' murk, reused) sweeps open over each phrase, and, in the lights, the Shallows'
  // tune hidden in the lead, so it's still this game's. Silent until she comes (deepRunMusic(1)); the level raises
  // DRM.lvl stretch by stretch (1 her arrival, 2 the walls, 3 her rage, 4 the lights); cut dead at her crash (0)
  const DRM = { on: 0, lvl: 1 };
  function deepRunMusic(on, lvl) { DRM.on = on; if (lvl != null) DRM.lvl = lvl; }
  // E Phrygian: E minor leaning on F (the half step above) and B flat (the tritone). No major lift anywhere: threat
  const DRC = { Em: { bass: 28, stab: [52, 55, 59] }, F: { bass: 29, stab: [53, 57, 60] }, Bb: { bass: 22, stab: [46, 50, 53] }, Ed: { bass: 28, stab: [52, 55, 58] } };
  const DR_ACID = [0, 0, 1, 0, 12, 0, 1, 6, 0, 0, 1, 0, 13, 12, 6, 1];                        // chewing on the half step and the tritone
  const DR_ACC = [1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1];
  const DR_GALLOP = [0, 2, 3, 6, 8, 10, 11, 14];                                               // the bass: driving, never bouncing
  const DR_BREAK = { k: [0, 10], s: [4, 12], g: [7, 9, 15] };                                   // the break: kick, snare, ghosts
  const DR_SIREN = [[76, 77], [76, 77], [76, 70], [77, 76]];                                   // the last stretch: a siren, E and F (and the tritone)
  const DEEPRUN_SONG = {
    bpm: 138,
    sec: { A: { ch: ['Em','Em','F','Em'] }, B: { ch: ['Em','Bb','F','Ed'] } },
    order: ['A','A','B','A'],
    row(t, S, bar, row) {
      if (!DRM.on) return;
      const c = DRC[S.ch[bar]], L = DRM.lvl, beat = row % 4 === 0, M = murk || musicBus;
      if (murk && row === 0) { const f = 380 + 2600 * ((bar + 1) / 4) ** 2 * (L >= 4 ? 1.3 : 1); murk.frequency.setTargetAtTime(f, t, 0.5); }   // the sweep, darker
      if (beat) play(B.kick, 0.92, t, 0.46, 0, 0, musicBus);                                    // the heart of it
      if (L >= 2) { if (DR_BREAK.k.includes(row) && !beat) play(B.kick, 0.98, t, 0.32, 0, 0, musicBus);
        if (DR_BREAK.s.includes(row)) play(B.snare, 0.9, t, 0.22, 0.05, 0, musicBus);
        if (DR_BREAK.g.includes(row)) play(B.snare, 1.05, t, 0.05, -0.1, 0, musicBus); }
      if (L >= 3 && (row === 4 || row === 12)) play(B.clap, 0.85, t, 0.13, 0.15, 0, musicBus);
      play(B.hat, row % 4 === 2 ? 0.9 : 1.15, t, row % 4 === 2 ? 0.07 : 0.03, 0.35, 0, musicBus);
      if (L >= 3) play(B.shaker, 0.9, t + ROW * 0.5, 0.02, -0.35, 0, musicBus);
      if (DR_GALLOP.includes(row)) play(B.sub, r36(c.bass + 12 + (row === 14 && bar === 3 ? 1 : 0)), t, row % 4 === 0 ? 0.34 : 0.24, 0, 0.9 * ROW, musicBus);   // the gallop, low
      if (L >= 2 && row % 8 === 0) play(B.sub, r36(c.bass + 24) * 1.006, t, 0.07, 0.2, 1.8 * ROW, M);   // its grit, an octave up, a hair out
      { const m = c.bass + 24 + DR_ACID[row] + (L >= 3 && DR_ACC[row] ? 12 : 0);                // the acid line
        play(B.acid, Math.pow(2, (m - 48) / 12), t, (DR_ACC[row] ? 0.1 : 0.055) * (L >= 3 ? 1.3 : 1), 0.4 * Math.sin(bar + row * 0.5), 0, M); }
      if (L >= 2 && (row === 3 || row === 6 || row === 11 || (L >= 3 && row === 14)))           // stabs: low, close, a hair detuned
        c.stab.forEach((m, i) => { play(B.pulse, r60(m - 12), t + i * 0.003, 0.05, -0.3 + i * 0.3, 1.1 * ROW, M); play(B.pulse, r60(m - 12) * 1.012, t, 0.03, 0.3 - i * 0.3, 1.1 * ROW, M); });
      if (row === 0 && bar % 2 === 0) [c.bass + 24, c.bass + 31].forEach((m, i) => play(B.pad, r60(m), t + i * 0.04, 0.05, -0.4 + i * 0.8, 30 * ROW, M));   // a low drone: root and fifth
      if (L >= 4 && (row === 0 || row === 8)) { const m = DR_SIREN[bar][row >> 3];               // the siren
        play(B.lead, r60(m), t, 0.07, -0.3, 7.6 * ROW, musicBus); play(B.lead, r60(m - 12) * 1.008, t, 0.05, 0.3, 7.6 * ROW, M); }
      if (bar === 3 && row >= 12 && L >= 2) play(B.snare, 0.9 + (row - 12) * 0.08, t, 0.06 + (row - 12) * 0.03, 0, 0, musicBus);   // a fill into the phrase
    },
  };
  // ── The title theme (the owner's: "a sweeping title track... echoes the Shallows, the Reef, and even the Deep Run
  // (though not as thumping or fast)... about a minute long... triumph at its heart". It plays again when he takes the
  // kelp and finds the Wreck: the game's turning point). D major, 88. HOMEBOUND's own tune turned major (TT_A: A, D,
  // F sharp, E...), so the first game's theme is the sequel's. A minute's journey down the game and back up: dawn on
  // the Shallows' lift (D, then E over D), the tune called once, far off, its echo across the water; the Reef (its B
  // minor and Phrygian C, the eighth-note sub, its own tune on the pulse); the Deep (E Phrygian: the Run's gallop and
  // acid at well under its pace, its siren, E and F, turned into a climb out: E minor, F, G, A, and a snare roll);
  // then the theme in full, flute and horn over harp and a light march; its answer climbing to the high B and landing
  // home on D; and the Shallows' lift again, their tune quoted, round to the start.
  const TTC = Object.assign({}, SHC, RFC, {
    D: { pad: [62, 66, 69], arp: [62, 66, 69, 74, 78, 81], bass: 38 },
    F: { pad: [60, 65, 69], arp: [53, 57, 60, 65, 69, 72], bass: 29 },
  });
  const toMajor = m => m + ([5, 0, 10].includes(((m % 12) + 12) % 12) ? 1 : 0);              // D minor to D major: F, C, B flat up
  const TT_A = MEL_A.map(b => b.map(([m, len]) => [toMajor(m), len]));                          // HOMEBOUND's tune, in major
  const TT_B = [[[81,8],[79,4],[78,4]], [[78,6],[76,2],[73,8]], [[76,4],[79,4],[83,6],[81,2]], [[81,12],[0,4]]];   // its answer, up to B
  const TT_CALL = [[[0,16]], [[0,16]], [[69,4],[74,4],[76,8]], [[78,12],[0,4]]];                // dawn: the call, far off
  const TT_DEEP = [[[76,8],[77,8]], [[76,8],[77,8]], [[79,8],[78,8]], [[81,16]]];                // the Run's siren, climbing out
  const TT_HOME = [[[73,6],[71,2],[69,8]], [[68,4],[69,4],[71,8]], [[71,4],[74,4],[78,8]], [[74,12],[0,4]]];   // the Shallows' tune, home
  const TT_ACID = [0, 0, 1, 0, 12, 0, 1, 7, 0, 0, 1, 0, 12, 7, 1, 0];
  const TT_GALLOP = [0, 3, 6, 8, 11, 14];
  const TITLE_SONG = {
    bpm: 88,
    sec: {
      dawn: { ch: ['Dmaj7','E/D','Dmaj7','E/D'], lead: TT_CALL, far: true },
      reef: { ch: ['Bm','C/B','G','F#7'],        lead: RFM_A, reef: true },
      deep: { ch: ['Em','F','G','A'],            lead: TT_DEEP, deep: true },
      tri:  { ch: ['D','Bm7','Gmaj7','A'],       lead: TT_A, full: true },
      tri2: { ch: ['Gmaj7','A','Bm7','D'],       lead: TT_B, full: true, sparkle: true },
      home: { ch: ['Dmaj7','E/D','Gmaj7','Dmaj7'], lead: TT_HOME },
    },
    order: ['dawn','reef','deep','tri','tri2','home'],
    row(t, S, bar, row) {
      const c = TTC[S.ch[bar]], low = S.reef || S.deep ? -12 : 0, beat = row % 4 === 0;
      if (row === 0) c.pad.forEach((m, i) => play(B.pad, r60(m + low), t + i * 0.03, S.full ? 0.075 : 0.065, -0.4 + i * 0.27, 16 * ROW, musicBus));
      // the bass: the Shallows' long notes; the Reef's eighths; the Deep's gallop
      if (S.reef){ if (row % 2 === 0) play(B.sub, r36(c.bass + 12), t, row % 8 === 0 ? 0.2 : 0.08, 0, 1.6 * ROW, musicBus); }
      else if (S.deep){ if (TT_GALLOP.includes(row)) play(B.sub, r36(c.bass + 12), t, beat ? 0.26 : 0.17, 0, 1.4 * ROW, musicBus); }
      else { if (row === 0) play(B.sub, r36(c.bass + 12), t, S.full ? 0.2 : 0.17, 0, 9 * ROW, musicBus);
        if (row === 10 || (S.full && row === 8)) play(B.sub, r36(c.bass + 12), t, 0.1, 0, 5 * ROW, musicBus); }
      // the harp: the Shallows' arpeggio (fuller in the triumph); the Reef's, sparse; none in the Deep
      if (!S.reef && !S.deep && row % 2 === 0) play(B.harp, r60(c.arp[SH_ARP[row / 2]]), t, S.full ? (row % 8 === 0 ? 0.1 : 0.065) : (row % 8 === 0 ? 0.08 : 0.05), -0.5, 0, musicBus);
      if (S.reef && row % 8 === 6) play(B.harp, r60(c.arp[(bar * 2 + row) % c.arp.length]), t, 0.05, -0.5, 0, musicBus);
      // drops of light (not in the Deep); in the answer, glass climbing
      if (!S.deep && ((row === 3 && bar % 2 === 0) || (row === 11 && bar % 2 === 1)))
        play(B.glass, r60(c.arp[(bar * 3 + row) % c.arp.length] + 12), t, 0.035, 0.6 - bar * 0.3, 3 * ROW, musicBus);
      if (S.sparkle && row % 2 === 0) { const k = bar * 8 + row / 2; play(B.glass, r60(c.arp[k % c.arp.length] + (k >= 16 ? 24 : 12)), t, 0.03, -0.6 + (k % 8) / 6, 2 * ROW, musicBus); }
      // the Deep: its acid, quiet and at half the Run's pace; a hat; a soft kick on one and three; a roll up into the light
      if (S.deep){ if (row % 2 === 0) play(B.acid, Math.pow(2, (c.bass + 24 + TT_ACID[row] - 48) / 12), t, row % 8 === 0 ? 0.06 : 0.035, 0.4 * Math.sin(bar + row * 0.5), 0, musicBus);
        if (row % 4 === 2) play(B.hat, 0.95, t, 0.04, 0.35, 0, musicBus);
        if (row === 0 || row === 8) play(B.kick, 0.9, t, 0.28, 0, 0, musicBus);
        if (bar === 3 && row >= 4){ const k = (row - 4) / 11; play(B.snare, 0.95 + k * 0.15, t, 0.03 + k * 0.12, 0, 0, musicBus);
          if (row >= 10) play(B.snare, 1 + k * 0.15, t + ROW / 2, 0.03 + k * 0.1, 0, 0, musicBus); } }
      // the triumph: a light march, a timpani on the way in, a fill into the answer
      if (S.full){ if (row === 0 || row === 8) play(B.kick, 0.85, t, 0.3, 0, 0, musicBus);
        if (row === 0 && bar === 0) play(B.kick, 0.6, t, 0.34, 0, 0, revSend);                      // the timpani, ringing
        if (row === 12 || (row === 14 && bar % 2)) play(B.snare, 1, t, 0.07, 0.05, 0, musicBus);
        if (row % 4 === 2) play(B.shaker, 1, t, 0.02, -0.3, 0, musicBus);
        if (bar === 3 && row >= 12 && !S.sparkle) play(B.snare, 1 + (row - 12) * 0.05, t, 0.06 + (row - 12) * 0.03, 0, 0, musicBus); }
      // the tune
      if (S.lead) { let at = 0; for (const [m, len] of S.lead[bar]) { if (at === row && m) { const d = len * ROW;
        if (S.far){ play(B.horn, r60(m), t, 0.05, -0.35, d * 0.85, revSend);                         // far off: the call
          play(B.lead, r60(m), t + 3 * ROW, 0.03, 0.45, d * 0.7, musicBus); }                        // and its echo, across the water
        else if (S.reef){ play(B.pulse, r60(m), t, 0.09, 0.2, d * 0.9, musicBus);
          play(B.lead, r60(m + 12) * 0.993, t + ROW * 0.5, 0.035, -0.3, d * 0.8, musicBus); }       // its ghost, a shade flat
        else if (S.deep){ play(B.lead, r60(m), t, 0.07, -0.3, d * 0.95, musicBus);
          play(B.pulse, r60(m - 12) * 1.008, t, 0.045, 0.3, d * 0.95, musicBus); }
        else if (S.full){ play(B.lead, r60(m), t, 0.13, 0.25, d * 0.88, musicBus);
          play(B.horn, r60(m - 12), t, 0.12, -0.25, d * 0.92, musicBus);                              // the horn under the flute
          play(B.lead, r60(m), t + 3 * ROW, 0.035, -0.5, d * 0.6, musicBus);
          if (S.sparkle) play(B.pulse, r60(m + 12), t, 0.025, 0.5, d * 0.7, musicBus); }
        else { play(B.lead, r60(m), t, 0.12, 0.25, d * 0.9, musicBus);
          play(B.lead, r60(m), t + 3 * ROW, 0.04, -0.45, d * 0.7, musicBus);
          play(B.lead, r60(m), t + 6 * ROW, 0.016, 0.5, d * 0.5, musicBus); } }
        at += len; } }
      if (S.full && row === 0) play(B.horn, r60(c.bass + 24), t, 0.04, 0.5, 14 * ROW, musicBus);   // the horns' held root, wide
    },
  };
  // ── THE WHITE THEME (the owner's: "the white theme. Something new. Something that changes the music from here
  // on"). Jelly's colour gone for good, first heard in the Deep Run from the kelp to the Wreck, and carried by the
  // music from then on. Her tune with the colour drained out: the title theme's tune (TT_A, HOMEBOUND's turned major)
  // at half its pace with every third bleached to a fourth (F sharp to G, C sharp to D), so nothing resolves; under it
  // open fifths only, no thirds anywhere: colourless. It grows as she drains (SND.white(stage)): 0, glass alone over
  // a low drone, muffled under the water; 1, clear, in air: the open-fifth pads and a soft flute; 2, at the mural as
  // she lights it with the last of her colour: the whole of it, the horn under the tune, a slow heartbeat ──
  const WHC = {                                                                                 // open fifths: no thirds
    D5:  { pad: [50, 57, 62, 69], arp: [62, 69, 74, 81], bass: 38 },
    B5:  { pad: [47, 54, 59, 66], arp: [59, 66, 71, 78], bass: 35 },
    G5:  { pad: [43, 50, 55, 62], arp: [55, 62, 67, 74], bass: 31 },
    A4:  { pad: [45, 52, 57, 62], arp: [57, 62, 64, 69], bass: 33 },                          // (A sus4: the D held over, never let go)
  };
  const bleach = m => m + ([6, 1].includes(((m % 12) + 12) % 12) ? 1 : 0);                   // F sharp, C sharp up: the thirds gone
  const WH_A = TT_A.map(b => b.map(([m, len]) => [bleach(m), len]));                           // her tune, drained
  const WH_B = [[[74,8],[0,8]], [[71,8],[76,8]], [[74,16]], [[0,16]]];                          // what's left of it: a fragment, then nothing
  const WHM = { stage: 0 };
  function white(stage) { WHM.stage = stage; }
  const WHITE_SONG = {
    bpm: 72,
    sec: { W1: { ch: ['D5','B5','G5','A4'], lead: WH_A }, W2: { ch: ['D5','G5','D5','A4'], lead: WH_B } },
    order: ['W1','W2'],
    row(t, S, bar, row) {
      const c = WHC[S.ch[bar]], st = WHM.stage, M = murk || musicBus;
      if (murk && row === 0) murk.frequency.setTargetAtTime(st ? 16000 : 800, t, st ? 1.2 : 0.3);   // under the water, then the air
      if (row === 0) play(B.sub, r36(c.bass), t, 0.16, 0, 15 * ROW, M);                         // the drone, low
      if (row % 4 === 0 || (st === 0 && row % 2 === 0)) { const k = (bar * 4 + (row >> 2)) % c.arp.length;   // glass: cold, slow, falling
        play(B.glass, r60(c.arp[c.arp.length - 1 - k] + 12), t, st === 0 ? 0.05 : 0.035, -0.6 + (row / 16) * 1.2, 4 * ROW, M); }
      if (st >= 1 && row === 0) c.pad.forEach((m, i) => play(B.pad, r60(m + 12), t + i * 0.05, 0.05, -0.45 + i * 0.3, 16 * ROW, M));
      if (st >= 2 && (row === 0 || row === 6)) play(B.kick, 0.7, t, row ? 0.12 : 0.2, 0, 0, M);   // a heartbeat, slow
      { let at = 0; for (const [m, len] of S.lead[bar]) { if (at === row && m) { const d = len * ROW;   // the tune
        if (st === 0) play(B.glass, r60(m), t, 0.06, 0.2, d * 0.9, M);
        else { play(B.lead, r60(m), t, st >= 2 ? 0.11 : 0.08, 0.2, d * 0.9, M); play(B.lead, r60(m), t + 4 * ROW, 0.025, -0.5, d * 0.6, revSend); }
        if (st >= 2) play(B.horn, r60(m - 12), t, 0.08, -0.25, d * 0.95, M); }
        at += len; } }
    },
  };
  // ── THE SHANTY (the Wreck; DESIGN.md: a sci-fi sea shanty on the white theme, eerie, not cheery). Her drained tune
  // (the white theme's: every third bleached to a fourth, open fifths under it, no thirds) recast in a rolling 6/8:
  // twelve rows a bar, two slow sways. A lone voice calls the tune; a low crew answers; stamping and creaking timber
  // for the beat; a drone like a hurdy-gurdy; the tuning wavering a little, like a song heard through a hull. It
  // grows by chapter (SND.shanty(stage)): 0, the Gangway: the drone, the creaks, a far call, as if the ship sang;
  // 1, call and response, high and open (the Shrouds, the Tops); 2, the whole crew, stamping (the Hold) ──
  const SH_A = [[[69,4],[74,2],[79,4],[76,2]], [[74,4],[74,2],[71,6]], [[71,4],[74,2],[79,4],[79,2]], [[76,4],[74,2],[76,6]]];   // the call: her tune, drained, swaying
  const SH_B = [[[74,6],[0,6]], [[71,4],[76,2],[74,6]], [[0,12]], [[69,6],[0,6]]];                                          // what's left of it
  const SH_R = [[[0,12]], [[0,6],[62,4],[57,2]], [[0,12]], [[0,6],[57,3],[62,3]]];                                         // the crew's answer, low: "heave"
  const SHM = { stage: 0 };
  function shanty(stage) { SHM.stage = stage; }
  const SHANTY_SONG = {
    bpm: 96, rows: 12,
    sec: { S1: { ch: ['D5','G5','D5','A4'], lead: SH_A }, S2: { ch: ['B5','G5','D5','A4'], lead: SH_B } },
    order: ['S1','S1','S2'],
    row(t, S, bar, row) {
      const c = WHC[S.ch[bar]], st = SHM.stage, M = musicBus, wv = 1 + 0.005 * Math.sin(t * 0.7) + 0.003 * Math.sin(t * 2.3);   // (wavering)
      if (row === 0) { play(B.pad, r60(c.bass + 12) * wv, t, 0.08, -0.3, 12 * ROW, M); play(B.pad, r60(c.bass + 19) * wv, t + 0.04, 0.06, 0.3, 12 * ROW, M); }   // the drone: an open fifth
      if (row === 0 && bar % 2 === 0) play(B.sub, r36(c.bass) * wv, t, 0.13, 0, 22 * ROW, M);
      if (st >= 1 && row % 6 === 0) play(B.pulse, r60(c.bass + 12) * wv, t, 0.025, 0.15, 6 * ROW, M);                       // the hurdy-gurdy's buzz
      if ((row === 0 && bar % 2 === 1) || (st >= 1 && row === 6)) play(B.kick, 0.55, t, st >= 1 ? 0.16 : 0.07, 0, 0, st ? M : revSend);   // a stamp on the boards (far off, at first)
      if (st >= 2 && (row === 3 || row === 9)) play(B.clap, 0.7, t, 0.05, 0.4, 0, revSend);
      if (row === 4 && (bar === 1 || bar === 3) && S.lead === SH_A) play(B.creak, 0.75 + bar * 0.05, t, 0.08, bar === 1 ? -0.6 : 0.6, 0, revSend);   // the timbers
      { let at = 0; for (const [m, len] of S.lead[bar]) { if (at === row && m) { const d = len * ROW;               // the call
          if (st === 0) { play(B.glass, r60(m) * wv, t, 0.06, 0.3, d * 0.9, revSend); play(B.glass, r60(m) * wv, t, 0.035, 0.3, d * 0.9, M); play(B.glass, r60(m - 12) * wv, t, 0.035, -0.3, d * 0.9, M); }   // far off, as if the ship sang it
          else { play(B.lead, r60(m) * wv, t, 0.08, 0.25, d * 0.9, M); play(B.lead, r60(m) * wv, t + 3 * ROW, 0.022, -0.5, d * 0.6, revSend); } }
        at += len; } }
      if (st >= 1 && S.lead === SH_A) { let at = 0; for (const [m, len] of SH_R[bar]) { if (at === row && m) { const d = len * ROW;   // the crew answers
          play(B.lead, r60(m - 12) * wv, t, st >= 2 ? 0.1 : 0.06, -0.2, d * 0.9, M); play(B.pad, r60(m) * wv, t, 0.035, 0.2, d, M);
          if (st >= 2) play(B.lead, r60(m - 5) * wv, t + 0.02, 0.05, 0.4, d * 0.9, M); }
        at += len; } }
    },
  };
  let song = TITLE_SONG, want = 'title', sec = 0, bar = 0, row = 0, next = 0;
  const SONGS = { deeprun: DEEPRUN_SONG, white: WHITE_SONG, shanty: SHANTY_SONG, shallows: SHALLOWS_SONG, stacks: STACKS_SONG, spouts: SPOUTS_SONG, conch: CONCH_SONG, crags: CRAGS_SONG, coral: CORAL_SONG, deep: DEEP, title: TITLE_SONG };   // (deep: the workbench's, HOMEBOUND's)
  // the fixed versions (THE FIXES, above): each song again as `<name>_fx`, the same score with the fixed samples, and a
  // trim that sets its loudness (a number, or from the song's state, for the songs a level grows). base(name) is the
  // song it fixes: the levels' and the ambience's checks go by that
  // trims measured on the fixed songs (music only, EBU R128): the full songs at -29 LUFS, the old songs' middle, so
  // they sit as before against the sounds; the Deep Run, a chase, a little hotter at -27 (it was -22); the quiet
  // scenes at -31 to -32 (the coral, the conch's heartbeat, the white theme under the water, the shanty far off),
  // quieter than the rest but heard (the coral was -36, the shanty far off -36)
  const FXTRIM = { title: 0.85, shallows: 1, stacks: 1.16, spouts: 1.1, conch: 1.2, crags: 1.1, coral: 1.8, deeprun: 0.55,
    white: () => [1.36, 1.15, 0.97][WHM.stage] || 1, shanty: () => [1.46, 1.38, 1.36][SHM.stage] || 1 };
  for (const k in FXTRIM) { const T = FXTRIM[k]; SONGS[k + '_fx'] = Object.assign({}, SONGS[k], { fx: typeof T === 'function' ? T : () => T }); }
  const base = n => n.replace(/_fx$/, '');
  function scheduleRow(t) { FX = song.fx && FXB ? song.fx() : 0; song.row(t, song.sec[song.order[sec]], bar, row); FX = 0; }
  function advance() {
    if (++row === (song.rows || 16)) { row = 0; if (++bar === 4) { bar = 0; sec = (sec + 1) % song.order.length; } }
  }
  let ambGains = {}, lapG = null, lapP = null, dragG = null, dragP = null, dragW = null;
  // a block being dragged: the level says how hard (0 when it stops: the scrape eases out in a tenth of a second),
  // where, and how much of the room's reverb
  let dragAt = 0;
  function drag(v, pan, wet = 0) { if (!ac || !dragG) return; const now = ac.currentTime, k = v > 0 ? 0.05 : 0.03; if (v > 0) dragAt = now;
    dragG.gain.setTargetAtTime(v * 0.3 * (1 - wet * 0.4), now, k); dragW.gain.setTargetAtTime(v * 0.3 * wet, now, k);
    if (dragP.pan) dragP.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), now, 0.1); }
  const AREA = { stacks: 'shallows', spouts: 'shallows', crags: 'deep', title: 'shore' }, amb = n => AREA[base(n)] || base(n);   // songs that share an area's sounds
  // water lapping at stone: the level says how near he is to it (0-1) and which side
  function lap(v, pan) { if (!ac || !lapG) return; lapG.gain.setTargetAtTime(amb(want) === 'shallows' && !SPS.want ? v * 0.2 : 0, ac.currentTime, 0.35);
    if (lapP.pan) lapP.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), ac.currentTime, 0.35); }
  function applySong() {   // swap tune and ambience; the new song starts from its intro
    song = SONGS[want]; ROW = 60 / song.bpm / 4; sec = 0; bar = 0; row = 0; SPS.fade = SPS.want = 0;
    if (ac) { next = ac.currentTime + 0.15;
      for (const k in ambGains) ambGains[k].gain.setTargetAtTime(k === amb(want) ? ambGains[k].level : 0, ac.currentTime, 0.6);
      if (lapG && amb(want) !== 'shallows') lapG.gain.setTargetAtTime(0, ac.currentTime, 0.6); }
  }
  function setSong(name) { if (!SONGS[name] || (name === want && song === SONGS[name])) return; want = name; if (duckK) duck(0); if (ac) applySong(); }   // (a new song is never left ducked)
  let nextCall = 0;
  function tick() {
    const now = ac.currentTime;
    if (dragG && dragAt && now - dragAt > 0.12) { dragAt = 0; dragG.gain.setTargetAtTime(0, now, 0.03); dragW.gain.setTargetAtTime(0, now, 0.03); }   // (no longer told: paused, or the level gone)
    if (next < now) next = now + 0.05;
    while (next < now + 0.2) { if (musicOn) scheduleRow(next); next += ROW; advance(); }
    if (now > nextCall && base(want) === 'deep') { // somewhere in the rock, something is drilling
      nextCall = now + 9 + Math.random() * 12;
      const s2 = ac.createBufferSource(), g = ac.createGain(), p = panner();
      s2.buffer = B.drill; s2.playbackRate.value = 0.7 + Math.random() * 0.6; g.gain.value = 0.09 + Math.random() * 0.06; p.pan.value = Math.random() * 1.6 - 0.8;
      s2.connect(g); g.connect(p); p.connect(ambBus); p.connect(revSend); s2.start(now + 0.1);
    }
    if (now > nextCall && amb(want) === 'shallows' && !SPS.want) { // the creature's kind, calling far off across the water
      nextCall = now + 12 + Math.random() * 14;
      const s2 = ac.createBufferSource(), g = ac.createGain(), p = panner();
      s2.buffer = Math.random() < 0.5 ? B.call : B.call2; s2.playbackRate.value = 0.8 + Math.random() * 0.35; g.gain.value = 0.03 + Math.random() * 0.02;
      if (p.pan) p.pan.value = Math.random() * 1.6 - 0.8;
      s2.connect(g); g.connect(p); p.connect(ambBus); p.connect(revSend); s2.start(now + 0.1);
    }
    if (now > nextCall && !(base(want) === 'coral' && !CRL.on) && !['deeprun', 'white', 'shanty'].includes(base(want))) { // distant alien call (not in the dark room: only the drips)
      nextCall = now + 7 + Math.random() * 9;
      const o = ac.createOscillator(), g = ac.createGain(), p = panner(), t = now + 0.1, f = 700 + Math.random() * 500;
      o.type = 'sine'; p.pan.value = Math.random() * 1.6 - 0.8;
      for (let k = 0; k < 2; k++) {
        const s = t + k * 0.45;
        o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(f * 1.8, s + 0.12); o.frequency.exponentialRampToValueAtTime(f * 0.8, s + 0.35);
        g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.025, s + 0.05); g.gain.linearRampToValueAtTime(0, s + 0.38);
      }
      o.connect(g); g.connect(p); p.connect(ambBus); p.connect(revSend); o.start(t); o.stop(t + 1);
    }
  }

  // older Safari lacks StereoPanner: fall back to a plain gain node (mono, but it plays)
  function panner() {
    if (ac.createStereoPanner) return ac.createStereoPanner();
    const g = ac.createGain(); g.pan = { value: 0 }; return g;
  }
  // iPhones on silent mute Web Audio. Asking for the 'playback' audio session (newer iOS),
  // and looping a silent <audio> element from inside the tap (older iOS), puts the page in
  // media mode, which ignores the silent switch like a video would.
  let silentEl = null;
  function mediaMode() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    try {
      if (!silentEl) {
        const n = 4410, buf = new ArrayBuffer(44 + n), v = new DataView(buf), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
        w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
        v.setUint32(24, 22050, true); v.setUint32(28, 22050, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
        for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);                 // 8-bit silence
        silentEl = document.createElement('audio');
        silentEl.src = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
        silentEl.loop = true; silentEl.setAttribute('playsinline', ''); silentEl.volume = 0.01;
      }
      if (silentEl.paused) { const pr = silentEl.play(); if (pr && pr.catch) pr.catch(() => {}); }
    } catch (e) {}
  }
  function unlock() { // a silent one-sample blip inside the gesture wakes iOS audio
    try { const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0); } catch (e) {}
  }
  function start() {
    mediaMode();
    if (ac) { if (ac.state !== 'running') { ac.resume(); unlock(); } return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    unlock(); if (ac.state !== 'running') ac.resume();
    master = ac.createGain(); master.gain.value = 0.7; master.connect(ac.destination);
    const rv = reverb(); revSend = ac.createGain(); revSend.gain.value = 0.35; revSend.connect(rv); rv.connect(master);
    musicBus = ac.createGain(); musicBus.gain.value = 0.6; musicBus.connect(master); musicBus.connect(revSend);
    scope = ac.createAnalyser(); scope.fftSize = 512; scope.smoothingTimeConstant = 0.72; musicBus.connect(scope);   // the jukebox's spectrum: it only listens
    murk = ac.createBiquadFilter(); murk.type = 'lowpass'; murk.frequency.value = 1600; murk.Q.value = 0.9; murk.connect(musicBus);   // the crags' grey water
    sfxBus = ac.createGain(); sfxBus.gain.value = 0.7; sfxBus.connect(master);
    const sfxRev = ac.createGain(); sfxRev.gain.value = 0.25; sfxBus.connect(sfxRev); sfxRev.connect(revSend);
    ambBus = ac.createGain(); ambBus.gain.value = 1; ambBus.connect(master);
    build(); buildFixes();
    const loop = (b, level, name) => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true;
      const g = ac.createGain(); g.level = level; g.gain.value = amb(want) === name ? level : 0; s.connect(g); g.connect(ambBus); s.start(); ambGains[name] = g; };
    loop(B.deepamb, 0.1, 'deep');
    loop(B.waves, 0.09, 'shore');                                     // the title's surf
    loop(B.sea, 0.05, 'shallows');
    { const s2 = ac.createBufferSource(); s2.buffer = B.lap; s2.loop = true; lapG = ac.createGain(); lapG.gain.value = 0; lapP = panner();
      s2.connect(lapG); lapG.connect(lapP); lapP.connect(ambBus); s2.start(); }
    { const s2 = ac.createBufferSource(); s2.buffer = B.drag; s2.loop = true; dragG = ac.createGain(); dragG.gain.value = 0; dragW = ac.createGain(); dragW.gain.value = 0;
      dragP = panner(); s2.connect(dragP); dragP.connect(dragG); dragP.connect(dragW); dragG.connect(sfxBus); dragW.connect(revSend); s2.start(); }
    applySong();
    next = ac.currentTime + 0.1; nextCall = ac.currentTime + 4;
    setInterval(tick, 25);
  }

  const VOL = { sand: 0.2, stone: 0.08, wade: 0.13, call: 0.15, call2: 0.15, grind: 0.3, hum: 0.28, glint: 0.06, chime: 0.2, egg: 0.24, ping: 0.26, jump: 0.25, land: 0.35, step: 0.12, drop: 0.25, orb: 0.22, scrap: 0.2, splash: 0.35, win: 0.35, chute: 0.3, pinch: 0.3, stomp: 0.35, alarm: 0.22, crash: 0.4, lever: 0.35, rumble: 0.6, swim: 0.18, flick: 0.3, o2: 0.22, heart: 0.55, sting: 0.32, surge: 0.3, drip: 0.2, give: 0.4, rush: 0.32, plunge: 0.45, gurgle: 0.25, grumble: 0.28, snap: 0.2, creak: 0.22 };
  const VARY = { step: 0.3, sand: 0.35, stone: 0.3, wade: 0.25, scrap: 0.2, orb: 0.06, glint: 0 };
  // pan -1 left to 1 right; v scales its usual volume; wet (0-1) sends more of it into the reverb, so it
  // sounds further off, echoing back across the water
  function sfx(name, r, pan = 0, v = 1, wet = 0) {
    if (!ac || ac.state !== 'running' || !B[name]) return;
    const rate = r ? r : VARY[name] ? 1 - VARY[name] / 2 + Math.random() * VARY[name] : 1;
    const s2 = ac.createBufferSource(); s2.buffer = B[name]; s2.playbackRate.value = rate;
    const g = ac.createGain(); g.gain.value = VOL[name] * v * (1 - wet * 0.5);
    const p = panner(); if (p.pan) p.pan.value = Math.max(-1, Math.min(1, pan));
    s2.connect(g); g.connect(p); p.connect(sfxBus);
    if (wet > 0) { const w = ac.createGain(); w.gain.value = VOL[name] * v * wet * 1.6; p.connect(w); w.connect(revSend); }
    s2.start(ac.currentTime);
  }
  // rain: a loop of soft noise through a lowpass. Muffled when he's indoors and the rain is on the other side of a wall.
  let rainSrc = null, rainLP = null, rainG = null;
  function rain(v, muffle) {
    if (!ac) return;
    if (!rainSrc) {
      const n = SR * 2, b = ac.createBuffer(1, n, SR), d = b.getChannelData(0); let p = 0;
      for (let i = 0; i < n; i++) { p = p * 0.55 + (Math.random() * 2 - 1) * 0.45; d[i] = p + (Math.random() < 0.0015 ? (Math.random() - 0.5) * 1.6 : 0); }   // a hiss, with drops in it
      rainSrc = ac.createBufferSource(); rainSrc.buffer = b; rainSrc.loop = true;
      rainLP = ac.createBiquadFilter(); rainLP.type = 'lowpass'; rainLP.frequency.value = 2400;
      rainG = ac.createGain(); rainG.gain.value = 0;
      rainSrc.connect(rainLP); rainLP.connect(rainG); rainG.connect(ambBus); rainSrc.start();
    }
    rainLP.frequency.setTargetAtTime(muffle ? 420 : 2600, ac.currentTime, 0.15);
    rainG.gain.setTargetAtTime(v * 0.32, ac.currentTime, 0.35);
  }
  let duckK = 0;
  function duck(k) { duckK = k; if (ac && musicOn) musicBus.gain.setTargetAtTime(0.6 * (1 - k), ac.currentTime, 0.4); }
  function toggleMusic() {
    musicOn = !musicOn;
    if (ac) musicBus.gain.setTargetAtTime(musicOn ? 0.6 * (1 - duckK) : 0, ac.currentTime, 0.1);
    return musicOn;
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ac && ac.state !== 'running') ac.resume().catch(() => {}); });
  // the music's spectrum, for the jukebox (game/jukebox.js): fills out (a Uint8Array) with 0-255 per band, low to
  // high; false while there is no sound yet
  let scope = null;
  // a song's length: one pass through its sections (it then loops), and where the playing one is in its pass, both in
  // seconds (the jukebox's clock: read from the sequencer, so it keeps step with the music, paused audio and all)
  const passRows = S => S.order.length * 4 * (S.rows || 16);
  function songLength(name) { const S = SONGS[name]; return S ? passRows(S) * 60 / S.bpm / 4 : 0; }
  function songPos() { return ((sec * 4 + bar) * (song.rows || 16) + row) * ROW; }
  function spectrum(out) { if (!scope || !ac || ac.state !== 'running') return false; scope.getByteFrequencyData(out); return true; }
  return { start, sfx, spectrum, songLength, songPos, lap, toggleMusic, duck, rain, setSong, wellMood, conchAir, coralMusic, deepRunMusic, white, shanty, drag, get shantyStage() { return SHM.stage; }, get deepRunOn() { return DRM.on; }, get whiteStage() { return WHM.stage; }, get coralOn() { return CRL.on; }, get song() { return want; }, get musicOn() { return musicOn; }, get running() { return !!ac && ac.state === 'running'; } };
})();
