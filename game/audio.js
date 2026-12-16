// Sound: the music's sequencer (the songs themselves are the score, game/score.js, registered here with addSong),
// the sound effects (synthesised at the device's own rate, in floating point), the ambience (each area's sea, the lap of water, the drilling in the rock,
// the creature's kind calling), rain, and what the levels tell the music (the well, his air, the Deep Run, the stages).
const SND = (() => {
  // the sounds are made at the device's rate (SR, set as the sound starts). They were written at 22050: K(a) turns a
  // one-pole filter's step at that rate into the same filter at this one, so each keeps its colour
  let SR = 22050, KC = {};
  const Kx = a => 1 - Math.pow(1 - a, 22050 / SR), K = a => KC[a] || (KC[a] = Kx(a));
  let ROW = 60 / 88 / 4;                 // seconds per row of the score; each song sets its own tempo
  let ac = null, master, musicBus, sfxBus, ambBus, revSend;
  let musicOn = true;
  const B = {};

  // a sound is made the first time it's wanted (got), and the rest a few at a time once the sound starts, so the
  // first tap doesn't stall: buf only notes how to make it
  const buf = (sec, fn) => ({ lazy: 1, sec, fn });
  const got = k => { const b = B[k]; return b && b.lazy ? (B[k] = make(b.sec, b.fn)) : b; };
  function make(sec, fn) {
    const n = Math.floor(sec * SR), b = ac.createBuffer(1, n, SR), d = b.getChannelData(0);
    fn(d, n);
    let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i]));
    const g = pk > 0 ? 0.95 / pk : 1;
    for (let i = 0; i < n; i++) d[i] *= g;
    return b;
  }
  const lp = (d, a) => { const k = K(a); let y = 0; for (let i = 0; i < d.length; i++) { y += k * (d[i] - y); d[i] = y; } };
  const noise = () => Math.random() * 2 - 1;
  const soft = (d, hz) => { const k = 1 - Math.exp(-2 * Math.PI * hz / SR); for (let p = 0; p < 2; p++) { let y = 0; for (let i = 0; i < d.length; i++) { y += k * (d[i] - y); d[i] = y; } } };   // the top rolled off (two poles)

  function bell(d, notes) {
    for (let i = 0; i < d.length; i++) {
      const t = i / SR; let s = 0;
      notes.forEach(([f, at]) => { if (t >= at) { const u = t - at, e = Math.exp(-u * 4);
        s += (Math.sin(2 * Math.PI * f * u) + 0.25 * Math.sin(2 * Math.PI * f * 2.76 * u)) * e; } });
      d[i] = s;
    }
  }

  function build() {
    B.jump = buf(0.2, (d, n) => { let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (160 + 420 * t) / SR; d[i] = ((ph % 1) < 0.5 ? 0.4 : -0.4) * Math.exp(-t * 16) + noise() * 0.25 * Math.exp(-t * 25); } lp(d, 0.25); });
    B.land = buf(0.16, (d, n) => { for (let i = 0; i < n; i++) d[i] = noise() * Math.exp(-i / SR * 32); lp(d, 0.07); lp(d, 0.1); });
    B.step = buf(0.07, (d, n) => { for (let i = 0; i < n; i++) d[i] = noise() * Math.exp(-i / SR * 70); lp(d, 0.2); });
    B.breath = buf(2.6, (d, n) => { for (let i = 0; i < n; i++) { const t = i / SR;   // his breath in the helmet: in (0 to 0.9s), a held beat, out (1.1 to 2.6s)
      const e = t < 0.9 ? Math.sin(t / 0.9 * Math.PI) * 0.55 : t > 1.1 ? Math.sin((t - 1.1) / 1.5 * Math.PI) * Math.exp(-(t - 1.1) * 0.6) : 0; d[i] = noise() * e; } lp(d, 0.06); lp(d, 0.09); });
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
    // ── more sounds ──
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
        y += K(0.02) * (noise() - y);
        d[i] = (Math.sin(2 * Math.PI * ph) * 0.6 + y * 3) * Math.min(1, t / 0.3) * Math.min(1, (2.2 - t) / 0.8); }
    });
    // ── the deep's sounds ──
    B.swim = buf(0.4, (d, n) => {   // a swim stroke: soft water push
      let y = 0; for (let i = 0; i < n; i++) { const t = i / SR; y += K(0.06) * (noise() - y); d[i] = y * 4 * Math.sin(Math.PI * Math.min(1, t / 0.4)); }
    });
    B.sting = buf(0.4, (d, n) => {  // her sting: a crackle of sparks over a falling zap (HOMEBOUND 2, the Reef)
      for (let i = 0; i < n; i++) { const t = i / SR, f = 1500 + 1600 * Math.exp(-t * 18);
        d[i] = (Math.random() < 0.3 ? noise() * 0.8 : 0) * Math.exp(-t * 8) + Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 12) * 0.45; } });
    B.surge = buf(1.8, (d, n) => {  // the tide surging in under the water: a low, muffled push
      for (let i = 0; i < n; i++) { const t = i / SR; d[i] = noise() * Math.sin(Math.PI * t / 1.8) ** 2; } lp(d, 0.05); lp(d, 0.05);
      for (let i = 0; i < n; i++) d[i] *= 5; });
    B.drip = buf(0.5, (d, n) => {   // a drop of water falling into a still pool, far off: a plink, its pitch falling, a tail
      for (let i = 0; i < n; i++) { const t = i / SR, f = 1400 * Math.exp(-t * 9) + 520;
        d[i] = (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 18) + noise() * 0.15 * Math.exp(-t * 60)) * Math.min(1, t / 0.002); } });
    B.flick = buf(0.05, (d, n) => { for (let i = 0; i < n; i++) { const t = i / SR; d[i] = (noise() * 0.5 + Math.sin(2 * Math.PI * 3000 * t) * 0.5) * Math.exp(-t * 120); } });
    B.o2 = buf(0.18, (d, n) => {    // the helmet's low-air chirp
      for (let i = 0; i < n; i++) { const t = i / SR; d[i] = Math.sin(2 * Math.PI * (t < 0.08 ? 1320 : 990) * t) * Math.min(1, t / 0.005) * Math.exp(-((t % 0.09)) * 30) * 0.5; }
    });
    B.gurgle = buf(0.7, (d, n) => { // bubbles rising: quick upward chirps
      for (let k = 0; k < 6; k++) { const at = k * 0.09 + Math.random() * 0.05, f = 300 + Math.random() * 500;
        for (let i = Math.floor(at * SR); i < n; i++) { const u = i / SR - at; if (u > 0.08) break; d[i] += Math.sin(2 * Math.PI * f * (1 + u * 14) * u) * Math.sin(Math.PI * u / 0.08) * 0.5; } }
      lp(d, 0.3);
    });
    B.drill = buf(3, (d, n) => {    // distant machinery: a grinding, chattering drill
      let ph = 0, y = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (95 + 8 * Math.sin(t * 2.3)) / SR;
        const saw = (ph % 1) * 2 - 1, chat = (Math.sin(2 * Math.PI * 17 * t) > 0 ? 1 : 0.35);
        y += K(0.15) * ((saw * 0.7 + noise() * 0.5) * chat - y);
        d[i] = y * Math.min(1, t / 0.4) * Math.min(1, (3 - t) / 0.6); }
      lp(d, 0.2);
    });
    B.deepamb = buf(6, (d, n) => {  // the pressure of deep water: low rumble, slow swell
      let y = 0, z = 0; for (let i = 0; i < n; i++) { const t = i / SR; y += K(0.004) * (noise() - y); z += K(0.02) * (noise() - z);
        d[i] = y * 9 * (0.7 + 0.3 * Math.sin(2 * Math.PI * t / 6)) + z * 0.4; }
    });
    // ── ambience ──
    B.waves = buf(8, (d, n) => {    // surf: two slow swells breaking and hissing back, loops
      let y = 0, y2 = 0; for (let i = 0; i < n; i++) { const t = i / SR, w = noise(); y += K(0.18) * (w - y); y2 += K(0.02) * (w - y2);
        const sw = Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * t / 4), 2.2), hiss = Math.pow(Math.max(0, Math.sin(2 * Math.PI * (t / 4 - 0.15))), 3);
        d[i] = (y - y2) * (0.15 + sw * 0.9) + (w - y) * hiss * 0.12; }
      soft(d, 9000);                                                   // (the hiss crisp, not fizzing)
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
      let y = 0; for (let i = 0; i < n; i++) { const t = i / SR; y += K(0.06) * (noise() - y); d[i] += y * 2.2 * Math.exp(-t * 45); }
      soft(d, 9000);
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
        y += K(0.03) * (noise() - y); y2 += K(0.004) * (noise() - y2);
        d[i] = (y * 0.8 + y2 * 3) * (0.55 + 0.3 * Math.sin(u * 2) + 0.15 * Math.sin(u * 3 + 1)); }
    });
    B.lap = buf(6, (d, n) => {       // water lapping at stone: clops and slaps, a gurgle running back (loops)
      let at = 0.1; while (at < 5.9) { const f = 130 + Math.random() * 110, a = 0.5 + Math.random() * 0.5, st = Math.floor(at * SR);
        let y = 0; for (let j = 0; j < SR * 0.6; j++) { const i = (st + j) % n, u = j / SR; y += K(0.09) * (noise() - y);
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
    B.chirp = buf(0.9, (d, n) => {   // the watchers' chatter (their C): two quick chirps, sweeping up and falling back
      for (let k = 0; k < 2; k++) { const s0 = Math.floor(k * 0.45 * SR); let ph = 0;
        for (let i = s0; i < n; i++) { const u = (i - s0) / SR; if (u > 0.4) break;
          const f = u < 0.12 ? 1000 * Math.pow(1.8, u / 0.12) : 1800 * Math.pow(0.8 / 1.8, Math.min(1, (u - 0.12) / 0.23));
          ph += f / SR; d[i] += Math.sin(2 * Math.PI * ph) * (u < 0.05 ? u / 0.05 : Math.max(0, 1 - (u - 0.05) / 0.33)); } }
    });
    B.call2 = buf(1.0, (d, n) => callOf(d, n, 820, [[0, 0.16, 1], [0.24, 0.42, 3 / 2]], 0.7));
    B.grind = buf(2.6, (d, n) => {   // stone sliding on stone, then settling with a clunk
      let y = 0; for (let i = 0; i < n; i++) { const t = i / SR, env = Math.min(1, t / 0.2) * (t < 2.1 ? 1 : Math.max(0, (2.4 - t) / 0.3));
        y += K(0.09) * (noise() - y); const st = 0.55 + 0.45 * Math.sin(2 * Math.PI * 13 * t + 3 * Math.sin(2 * Math.PI * 1.7 * t));
        d[i] = (y * 2.4 * st + Math.sin(2 * Math.PI * 47 * t) * 0.3) * env;
        if (t > 2.3) { const u = t - 2.3; d[i] += (Math.sin(2 * Math.PI * 68 * u) * 0.9 + noise() * 0.4) * Math.exp(-u * 18); } }
    });
    // the Reef's blocks, crag rock (old coral stone: porous, brittle) dragged over stone. drag: the scrape while one
    // moves (looped, SND.drag); give: its first give, a dull crunch as it breaks free (or lands), grit trickling after
    B.drag = buf(2, (d, n) => {     // a block dragged, held: one smooth grating scrape, looped (its roughness swells and eases
      let y = 0, y2 = 0, g = 0;      // on whole cycles of the loop, so it joins without a seam), crumbs now and then
      for (let i = 0; i < n; i++) { const t = i / SR;
        y += K(0.16) * (noise() - y); y2 += K(0.04) * (noise() - y2);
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
        y += Kx(k) * (noise() - y); y2 += K(0.01) * (noise() - y2);
        const env = Math.min(1, t / 0.4) * (0.35 + 0.65 * u) * (1 + 0.25 * Math.sin(2 * Math.PI * 1.3 * t) * Math.sin(2 * Math.PI * 0.7 * t + 1));
        d[i] = (y * 2.2 + y2 * 3) * env; } });
    B.plunge = buf(1.4, (d, n) => {
      for (let i = 0; i < n; i++) { const t = i / SR, f = 70 + 90 * Math.exp(-t * 12);
        d[i] = noise() * Math.exp(-t * 60) * 1.1 + Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 5) * 0.9
          + noise() * 0.35 * Math.exp(-t * 2.2) * (0.5 + 0.5 * Math.sin(t * 140 + Math.sin(t * 37) * 3)) * Math.min(1, t / 0.05); }
      lp(d, 0.3); });
    B.hum = buf(1.9, (d, n) => {     // the alien door: a hum rising through it, air, and a bell as it opens
      let y = 0, p1 = 0, p2 = 0, p3 = 0; for (let i = 0; i < n; i++) { const t = i / SR, f = 170 + 250 * Math.min(1, t / 1.2), env = Math.min(1, t / 0.3) * (t > 1.5 ? Math.max(0, (1.9 - t) / 0.4) : 1);
        p1 += f / SR; p2 += f * 1.006 / SR; p3 += f * 2.003 / SR; y += K(0.05) * (noise() - y);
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

  function reverb() {
    const len = Math.floor(ac.sampleRate * 3.2), ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = noise() * Math.pow(1 - i / len, 3); }
    const cv = ac.createConvolver(); cv.buffer = ir; return cv;
  }

  // ── what the levels tell the music (game/score.js reads these): the well's fall to a heartbeat, his air, the
  // coral's door, the Deep Run's stretches and crash, the white theme's and the Wreck's stages, the grey theme ──
  const SPS = { fade: 0, want: 0 };
  function wellMood(on) { SPS.want = on ? 1 : 0;           // the music to silence, the sea too; only the heartbeat
    if (ac && ambGains.shallows) ambGains.shallows.gain.setTargetAtTime(on ? 0 : ambGains.shallows.level, ac.currentTime, 1.2);
    if (ac && lapG && on) lapG.gain.setTargetAtTime(0, ac.currentTime, 0.8); }
  const CNS = { air: 1, hush: 0 };
  function conchAir(a, hush) { CNS.air = a; CNS.hush = hush ? 1 : 0; }
  const CRL = { on: 0 };
  function coralMusic(k) { CRL.on = k; }
  const DRM = { on: 0, lvl: 1 };
  // her arrival (off to on): the song starts again from its first bar, whatever bar the silent run had reached
  function deepRunMusic(on, lvl) { if (on && !DRM.on && want === 'deeprun' && ac) { sec = bar = row = 0; next = ac.currentTime + 0.02; }
    DRM.on = on; if (lvl != null) DRM.lvl = lvl; }
  const WHM = { stage: 0 };
  function white(stage) { WHM.stage = stage; }
  const SHM = { stage: 0, muffle: 0, crew: 0, pirate: 0 };
  function shanty(stage, muffle = 0, crew = 0) { SHM.stage = stage; SHM.muffle = muffle; SHM.crew = crew; }   // muffle: heard through the hull; crew: 0 to 1, near them
  function pirate(k) { SHM.pirate = Math.max(0, Math.min(1, k)); }   // the Wreck's Caribbean rhythm section coming in (0 to 1: the Tops, game/wreck.js)
  // the grey theme (from the pearl to the Wreck's end): on, the Wreck's song plays nothing new and gives way to `grey`
  // at its next bar line (tick, below); asked for the Wreck's song while it's on, the grey theme plays instead; off,
  // the Wreck's song back (if the grey theme came from it). Any other song forgets it
  const GRM = { on: 0, from: 0 };
  function grey(on) { GRM.on = on ? 1 : 0;
    if (on && want === 'shanty' && !ac) setSong('grey');                        // (no sound yet: at once)
    if (!on && GRM.from && want === 'grey') setSong('shanty');
    if (!on) GRM.from = 0; }
  // the Lost City (DESIGN.md): the grey theme loses a voice with each of her powers lost (lost: 0 to 5), and the city's
  // own hum, the makers' machines in cold fifths, grows into the space she leaves (hum: 0 to 1)
  const LCM = { lost: 0, hum: 0, city: 0, threat: 0, glide: 0 };
  function lostCityGlide(on) { LCM.glide = on ? 1 : 0; }   // the long glide over the inner void: the city theme without its music box (the owner's)
  function lostCityThreat(k) { LCM.threat = Math.max(0, Math.min(1, k)); }   // the scuttlers on screen: the city theme's tension (0 to 1)
  function lostCity(lost, hum, city) { LCM.lost = lost; if (hum != null) LCM.hum = hum; if (city != null) LCM.city = city ? 1 : 0; }   // city: its own theme, at the next bar line
  let song = null, want = 'title', sec = 0, bar = 0, row = 0, next = 0;
  // the songs (game/score.js adds each one before the music starts)
  const SONGS = {};
  function addSong(name, S) { SONGS[name] = S; }
  function scheduleRow(t) { song.row(t, song.sec[song.order[sec]], bar, row); }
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
  const AREA = { stacks: 'shallows', spouts: 'shallows', crags: 'deep', title: 'shore' }, amb = n => AREA[n] || n;   // songs that share an area's sounds
  // water lapping at stone: the level says how near he is to it (0-1) and which side
  function lap(v, pan) { if (!ac || !lapG) return; lapG.gain.setTargetAtTime(amb(want) === 'shallows' && !SPS.want ? v * 0.2 : 0, ac.currentTime, 0.35);
    if (lapP.pan) lapP.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), ac.currentTime, 0.35); }
  function applySong() {   // swap tune and ambience; the new song starts from its intro
    song = SONGS[want]; ROW = 60 / song.bpm / 4; sec = 0; bar = 0; row = 0; SPS.fade = SPS.want = 0;
    if (ac) { next = ac.currentTime + 0.15;
      song.init();
      for (const k in ambGains) ambGains[k].gain.setTargetAtTime(k === amb(want) ? ambGains[k].level : 0, ac.currentTime, 0.6);
      if (lapG && amb(want) !== 'shallows') lapG.gain.setTargetAtTime(0, ac.currentTime, 0.6); }
  }
  function setSong(name) {
    if (name === 'shanty' && GRM.on) name = 'grey';                             // (the grey theme on: the Wreck's song is the grey theme)
    if (name !== 'shanty' && name !== 'grey') GRM.on = GRM.from = 0; else if (name === 'grey' && GRM.on) GRM.from = 1;
    if (name !== 'grey' && name !== 'city') LCM.city = 0; else if (name === 'grey' && LCM.city) name = 'city';   // (the city's theme, once it has come: stays)
    if (!SONGS[name] || (name === want && song === SONGS[name])) return; want = name; if (duckK) duck(0); if (ac) applySong(); }   // (a new song is never left ducked)
  let nextCall = 0;
  function tick() {
    const now = ac.currentTime;
    if (dragG && dragAt && now - dragAt > 0.12) { dragAt = 0; dragG.gain.setTargetAtTime(0, now, 0.03); dragW.gain.setTargetAtTime(0, now, 0.03); }   // (no longer told: paused, or the level gone)
    if (next < now) next = now + 0.05;
    while (next < now + 0.2) { if (musicOn && song) scheduleRow(next); next += ROW; advance();
      if (GRM.on && want === 'shanty' && row === 0) setSong('grey');             // the Wreck giving way to the grey theme, at a bar line
      if (LCM.city && want === 'grey' && row === 0 && SONGS.city) setSong('city'); }   // the Lost City's theme taking over from it
    if (now > nextCall && amb(want) === 'deep') { // somewhere in the rock, something is drilling
      nextCall = now + 9 + Math.random() * 12;
      const s2 = ac.createBufferSource(), g = ac.createGain(), p = panner();
      s2.buffer = got('drill'); s2.playbackRate.value = 0.7 + Math.random() * 0.6; g.gain.value = 0.09 + Math.random() * 0.06; p.pan.value = Math.random() * 1.6 - 0.8;
      s2.connect(g); g.connect(p); p.connect(ambBus); p.connect(revSend); s2.start(now + 0.1);
    }
    // the watchers' kind chattering far off (their C, `chirp`: their everyday calling; their A and B mean something,
    // game/creature.js, so they're kept for when they do): across the water in the Shallows, and somewhere about
    // everywhere else (not in the dark room, only the drips; not in the Deep Run or on the Wreck)
    const shore = amb(want) === 'shallows' && !SPS.want;
    if (now > nextCall && (shore || !(want === 'coral' && !CRL.on) && !['deeprun', 'white', 'shanty', 'grey', 'garden', 'flower', 'flowerjb', 'hush', 'stair', 'gold', 'homecoming', 'home'].includes(want))) {
      nextCall = now + (shore ? 10 + Math.random() * 12 : 7 + Math.random() * 9);
      const s2 = ac.createBufferSource(), g = ac.createGain(), p = panner();
      s2.buffer = got('chirp'); s2.playbackRate.value = 0.7 + Math.random() * 0.5; g.gain.value = 0.04 + Math.random() * 0.025;
      if (p.pan) p.pan.value = Math.random() * 1.6 - 0.8;
      s2.connect(g); g.connect(p); p.connect(ambBus); p.connect(revSend); s2.start(now + 0.1);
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
    musicBus = ac.createGain(); musicBus.gain.value = 0.6; musicBus.connect(master);
    scope = ac.createAnalyser(); scope.fftSize = 512; scope.smoothingTimeConstant = 0.72; musicBus.connect(scope);   // the jukebox's spectrum: it only listens
    sfxBus = ac.createGain(); sfxBus.gain.value = 0.7; sfxBus.connect(master);
    const sfxRev = ac.createGain(); sfxRev.gain.value = 0.25; sfxBus.connect(sfxRev); sfxRev.connect(revSend);
    ambBus = ac.createGain(); ambBus.gain.value = 1; ambBus.connect(master);
    SR = ac.sampleRate; KC = {}; build();
    { const rest = Object.keys(B); (function more() { const t0 = performance.now();   // the rest, a few at a time
      while (rest.length && performance.now() - t0 < 6) got(rest.shift()); if (rest.length) setTimeout(more, 40); })(); }
    const loop = (b, level, name) => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true;
      const g = ac.createGain(); g.level = level; g.gain.value = amb(want) === name ? level : 0; s.connect(g); g.connect(ambBus); s.start(); ambGains[name] = g; };
    loop(got('deepamb'), 0.1, 'deep');
    loop(got('waves'), 0.09, 'shore');                                     // the title's surf
    loop(got('sea'), 0.05, 'shallows');
    { const s2 = ac.createBufferSource(); s2.buffer = got('lap'); s2.loop = true; lapG = ac.createGain(); lapG.gain.value = 0; lapP = panner();
      s2.connect(lapG); lapG.connect(lapP); lapP.connect(ambBus); s2.start(); }
    { const s2 = ac.createBufferSource(); s2.buffer = got('drag'); s2.loop = true; dragG = ac.createGain(); dragG.gain.value = 0; dragW = ac.createGain(); dragW.gain.value = 0;
      dragP = panner(); s2.connect(dragP); dragP.connect(dragG); dragP.connect(dragW); dragG.connect(sfxBus); dragW.connect(revSend); s2.start(); }
    applySong();
    next = ac.currentTime + 0.1; nextCall = ac.currentTime + 4;
    setInterval(tick, 25);
  }

  const VOL = { breath: 0.16, sand: 0.2, stone: 0.08, wade: 0.13, call: 0.15, call2: 0.15, chirp: 0.13, grind: 0.3, hum: 0.28, glint: 0.06, chime: 0.2, egg: 0.24, ping: 0.26, jump: 0.25, land: 0.35, step: 0.12, drop: 0.25, orb: 0.22, scrap: 0.2, splash: 0.35, win: 0.35, chute: 0.3, pinch: 0.3, stomp: 0.35, alarm: 0.22, crash: 0.4, lever: 0.35, rumble: 0.6, swim: 0.18, flick: 0.3, o2: 0.22, heart: 0.55, sting: 0.32, surge: 0.3, drip: 0.2, give: 0.4, rush: 0.32, plunge: 0.45, gurgle: 0.25, grumble: 0.28, snap: 0.2, creak: 0.22 };
  const VARY = { step: 0.3, sand: 0.35, stone: 0.3, wade: 0.25, scrap: 0.2, orb: 0.06, glint: 0 };
  // pan -1 left to 1 right; v scales its usual volume; wet (0-1) sends more of it into the reverb, so it
  // sounds further off, echoing back across the water
  function sfx(name, r, pan = 0, v = 1, wet = 0) {
    if (!ac || ac.state !== 'running' || !B[name]) return;
    const rate = r ? r : VARY[name] ? 1 - VARY[name] / 2 + Math.random() * VARY[name] : 1;
    const s2 = ac.createBufferSource(); s2.buffer = got(name); s2.playbackRate.value = rate;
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
  function songPos() { return song ? ((sec * 4 + bar) * (song.rows || 16) + row) * ROW : 0; }
  function spectrum(out) { if (!scope || !ac || ac.state !== 'running') return false; scope.getByteFrequencyData(out); return true; }
  const core = () => ac && { ac, musicBus, sampleRate: ac.sampleRate };
  const state = { SPS, CNS, CRL, DRM, WHM, SHM, GRM, LCM };
  return { core, state, addSong, start, sfx, spectrum, songLength, songPos, lap, toggleMusic, duck, rain, setSong, wellMood, conchAir, coralMusic, deepRunMusic, white, shanty, pirate, grey, lostCity, lostCityThreat, lostCityGlide, drag, get shantyStage() { return SHM.stage; }, get pirateK() { return SHM.pirate; }, get greyOn() { return GRM.on; }, get deepRunOn() { return DRM.on; }, get whiteStage() { return WHM.stage; }, get coralOn() { return CRL.on; }, get song() { return want; }, get musicOn() { return musicOn; }, get running() { return !!ac && ac.state === 'running'; } };
})();
