// ═══ THE SCORE: HOMEBOUND 2's music (rewritten (the owner's, 2026-12-13: "each track rewritten. Follow the guidance,
// the description, but drop the need for that Amiga sound. Sweeping modern electronic soundtrack is the flavour of
// the day. Bring emotions, drama, and intrigue to the party"; and, hearing it, made the game's only music) ═══
// Each song keeps its brief (DESIGN.md): its key, tempo, tune,
// sections, and everything a level drives (the crags' air, the coral's door, the Deep Run's stretches and crash, the
// white theme's and the Wreck's stages, the Wreck's grey theme, the well's fall to a heartbeat). What changes is the sound: live synth
// voices at the full sample rate, not 8-bit samples (wide detuned pads, strings, a brass voice, a formant choir,
// plucked arpeggios through a tempo-synced ping-pong delay), modern drums, risers, impacts and sidechain pumping, a
// room per song, and a glue compressor over the whole, so every note lasts as long as it's written, the bass and the
// heartbeat carry on a phone, and the songs sit at one loudness.
// Each song is registered with game/audio.js (SND.addSong), whose sequencer plays it a row at a time; what the levels
// tell the music (SND.state) steers it. Nothing here makes a sound until the music starts.
(() => {
  const ST = SND.state;

  // ═══ the tunes and their chords (each song's own are described over it, below). A tune is a bar per row: [[midi,
  // length in rows]], 0 a rest. A chord: its pad's notes, its arpeggio's, and its bass ═══
  // HOMEBOUND's tune: the first game's theme, in D minor. HOMEBOUND 2's title theme is this, in D major (TT_A)
  const MEL_A = [[[69,4],[74,4],[77,6],[76,2]], [[74,6],[72,2],[70,8]], [[70,4],[74,4],[79,6],[77,2]], [[76,8],[73,4],[76,4]]];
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
  const SPM_A = [[[72,6],[70,2],[69,8]], [[67,4],[69,4],[70,8]], [[74,6],[72,2],[69,8]], [[65,12],[0,4]]];
  const SPM_B = [[[70,4],[74,4],[77,8]], [[76,6],[73,2],[69,8]], [[74,4],[77,4],[81,6],[77,2]], [[73,12],[0,4]]];
  const RFC = {
    Bm:    { pad: [59, 62, 66],     arp: [59, 62, 66, 71, 74, 78], bass: 35 },
    'C/B': { pad: [60, 64, 67],     arp: [59, 60, 64, 67, 72, 76], bass: 35 },
    G:     { pad: [55, 59, 62, 66], arp: [55, 59, 62, 66, 67, 71], bass: 31 },
    'F#7': { pad: [58, 61, 64, 66], arp: [54, 58, 61, 64, 66, 70], bass: 30 },
    Em:    { pad: [55, 59, 64],     arp: [52, 55, 59, 64, 67, 71], bass: 28 },
  };
  const RFM_A = [[[66,6],[67,2],[66,8]], [[64,4],[62,4],[60,8]], [[62,6],[64,2],[67,8]], [[66,12],[0,4]]];
  const RFM_B = [[[71,4],[69,4],[67,8]], [[66,6],[67,2],[71,8]], [[72,6],[71,2],[67,8]], [[70,12],[0,4]]];
  const CRL_M = [[[71,8],[67,8]], [[69,12],[0,4]], [[67,6],[66,2],[64,8]], [[66,12],[0,4]]];
  const DRC = { Em: { bass: 28, stab: [52, 55, 59] }, F: { bass: 29, stab: [53, 57, 60] }, Bb: { bass: 22, stab: [46, 50, 53] }, Ed: { bass: 28, stab: [52, 55, 58] } };
  const DR_ACID = [0, 0, 1, 0, 12, 0, 1, 6, 0, 0, 1, 0, 13, 12, 6, 1];                        // chewing on the half step and the tritone
  const DR_ACC = [1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1];
  const DR_GALLOP = [0, 2, 3, 6, 8, 10, 11, 14];                                               // the bass: driving, never bouncing
  const DR_BREAK = { k: [0, 10], s: [4, 12], g: [7, 9, 15] };                                   // the break: kick, snare, ghosts
  const DR_SIREN = [[76, 77], [76, 77], [76, 70], [77, 76]];                                   // the last stretch: a siren, E and F (and the tritone)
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
  const WHC = {                                                                                 // open fifths: no thirds
    D5:  { pad: [50, 57, 62, 69], arp: [62, 69, 74, 81], bass: 38 },
    B5:  { pad: [47, 54, 59, 66], arp: [59, 66, 71, 78], bass: 35 },
    G5:  { pad: [43, 50, 55, 62], arp: [55, 62, 67, 74], bass: 31 },
    A4:  { pad: [45, 52, 57, 62], arp: [57, 62, 64, 69], bass: 33 },                          // (A sus4: the D held over, never let go)
  };
  const bleach = m => m + ([6, 1].includes(((m % 12) + 12) % 12) ? 1 : 0);                   // F sharp, C sharp up: the thirds gone
  const WH_A = TT_A.map(b => b.map(([m, len]) => [bleach(m), len]));                           // her tune, drained
  const WH_B = [[[74,8],[0,8]], [[71,8],[76,8]], [[74,16]], [[0,16]]];                          // what's left of it: a fragment, then nothing
  // the Wreck's (a dark habanera): D minor with its Phrygian shadow, E flat over the D (and A7 flat 9, the harmonic
  // minor's C sharp and B flat at once). Pads, a voice's notes, the bass
  const WKC = {
    Dm:       { pad: [50, 57, 62, 65], arp: [62, 65, 69, 74], bass: 38 },
    'Eb/D':   { pad: [51, 55, 58, 63], arp: [63, 67, 70, 75], bass: 38 },
    Bbmaj7:   { pad: [46, 53, 57, 62], arp: [58, 62, 65, 69], bass: 34 },
    Gm:       { pad: [43, 50, 55, 58], arp: [55, 58, 62, 67], bass: 31 },
    A7b9:     { pad: [45, 55, 61, 70], arp: [57, 61, 64, 70], bass: 33 },
  };
  // the call: her tune's opening (A, D, F, then E) in the habanera's 3+3+2, its E turned to E flat; long gaps
  const WK_CA = [[[69,6],[74,6],[77,4]], [[75,10],[0,6]], [[0,16]], [[73,6],[70,6],[69,4]]];
  const WK_CB = [[[74,6],[77,6],[81,4]], [[79,10],[0,6]], [[75,6],[74,6],[70,4]], [[69,12],[0,4]]];
  // the answer from far off, in the gaps (the crew: louder near them in the Hull)
  const WK_FA = [[[0,16]], [[0,16]], [[0,4],[77,6],[75,6]], [[0,16]]];
  const WK_FB = [[[0,16]], [[0,8],[70,4],[69,4]], [[0,16]], [[0,8],[75,8]]];
  const WK_FC = [[[0,16]], [[0,4],[69,6],[74,6]], [[77,6],[75,10]], [[0,16]]];                  // (alone: the call, sung by them)
  // the grey theme's: the white theme's tune with its colour gone the other way: into D minor (its bleached fourths
  // fallen to minor thirds, B to B flat: the first game's own tune, MEL_A, at last), over the white theme's chords made
  // minor; its fragment sighing down a half step; the tune again, and its last E left hanging, never home to D
  const GRC = {
    Dm:     { pad: [50, 57, 62, 65], arp: [62, 65, 69, 74, 77], bass: 38 },
    Bb:     { pad: [46, 53, 58, 62], arp: [58, 62, 65, 70, 74], bass: 34 },
    Gm:     { pad: [43, 50, 55, 58], arp: [55, 58, 62, 67, 70], bass: 31 },
    A:      { pad: [45, 52, 57, 61], arp: [57, 61, 64, 69, 73], bass: 33 },
    Asus:   { pad: [45, 52, 57, 62], arp: [57, 62, 64, 69, 74], bass: 33 },
    'Dm/F': { pad: [53, 57, 62],     arp: [53, 57, 62, 65, 69], bass: 29 },
  };
  const GR_A = MEL_A;                                                                           // A D F E, D C B flat, B flat D G F, E C sharp E
  const GR_B = [[[74,8],[0,8]], [[70,8],[69,8]], [[65,12],[0,4]], [[0,16]]];                   // D; B flat, sighing to A; F; nothing
  const GR_C = [[[69,4],[74,4],[77,8]], [[74,6],[72,2],[70,8]], [[70,4],[74,4],[79,8]], [[76,10],[0,6]]];   // fewer notes; the E left hanging
  const CH = Object.assign({}, SHC, RFC, TTC);
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  let ac = null, sr = 44100, sg, glue, murk, dry, pumpG, close, revIn, rev, revOut, delIn, dL, dR, fb, cut = false;
  const BF = {}, IRS = {};

  // the loudness (each song's trim, measured on the songs, EBU R128, music alone): the full songs at -29 LUFS, which
  // sits them right against the sounds; the Deep Run at its height -27, growing to it from -30;
  // the quiet scenes -31 to -32 (the coral, the conch's heartbeat, the white theme under the water, the ship far off)
  // (the Wreck's and the grey theme's, 2026-12-14, measured as RMS on the music bus against the title's: the Wreck about
  // the title's level, 3 dB softer in the Hull; the grey theme 2 dB softer)
  // ── the rig: song gain ← murk ← glue ← (dry, pumped, the room, the delay); `close` skips the murk (his breath) ──
  function rig() {
    const C = SND.core(); ac = C.ac; sr = ac.sampleRate;
    const G = v => { const g = ac.createGain(); g.gain.value = v; return g; };
    sg = G(1); sg.connect(C.musicBus);
    murk = ac.createBiquadFilter(); murk.type = 'lowpass'; murk.frequency.value = 20000; murk.Q.value = 0.7; murk.connect(sg);
    glue = ac.createDynamicsCompressor(); glue.threshold.value = -10; glue.knee.value = 8; glue.ratio.value = 2; glue.attack.value = 0.02; glue.release.value = 0.3;   // (peaks only: the swells kept)
    glue.connect(murk);
    close = G(1); close.connect(sg);
    dry = G(1); dry.connect(glue); pumpG = G(1); pumpG.connect(dry);
    revIn = G(1); rev = ac.createConvolver(); revOut = G(0.55); revIn.connect(rev); rev.connect(revOut); revOut.connect(glue);
    delIn = G(1); dL = ac.createDelay(2); dR = ac.createDelay(2); fb = G(0.4);                 // ping-pong
    const pl = ac.createStereoPanner(), pr = ac.createStereoPanner(), tone = ac.createBiquadFilter(), dOut = G(0.7), dRev = G(0.35);
    pl.pan.value = -0.85; pr.pan.value = 0.85; tone.type = 'lowpass'; tone.frequency.value = 4200;
    delIn.connect(dL); dL.connect(pl); dL.connect(dR); dR.connect(pr); dR.connect(tone); tone.connect(fb); fb.connect(dL);
    pl.connect(dOut); pr.connect(dOut); dOut.connect(glue); dOut.connect(dRev); dRev.connect(revIn);
    drums();
  }
  // a room: stereo noise, its highs dying faster than its lows, after a moment's pre-delay
  function room(name) {
    const R = { hall: [3.6, 1.6, 0.025], vast: [6.5, 0.9, 0.04], cave: [2.4, 2.6, 0.012], chamber: [5, 2.2, 0.03] }[name] || [3.6, 1.6, 0.025];
    if (!IRS[name]) { const [len, damp, pre] = R, n = Math.floor(sr * (len + pre)), b = ac.createBuffer(2, n, sr);
      for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0;
        for (let i = 0; i < n; i++) { const t = i / sr - pre; if (t < 0) continue;
          const a = 0.04 + 0.9 * Math.exp(-t * damp); y += a * ((Math.random() * 2 - 1) - y);
          d[i] = y * Math.exp(-6.9 * t / len) * (t < 0.08 && Math.random() < 0.002 ? 4 : 1); } }
      IRS[name] = b; }
    if (rev.buffer !== IRS[name]) rev.buffer = IRS[name];
  }
  function init(S) {
    if (!ac) rig();
    const now = ac.currentTime;
    room(S.room); const beat = 60 / S.bpm;
    dL.delayTime.setValueAtTime(beat * (S.dly || 0.75), now); dR.delayTime.setValueAtTime(beat * (S.dly || 0.75), now);
    fb.gain.setValueAtTime(S.fb != null ? S.fb : 0.4, now);
    sg.gain.cancelScheduledValues(now); S.lv = trimOf(S); sg.gain.setTargetAtTime(S.lv, now, 0.05); cut = false;
    murk.frequency.cancelScheduledValues(now); murk.frequency.setTargetAtTime(20000, now, 0.05);
    pumpG.gain.cancelScheduledValues(now); pumpG.gain.setValueAtTime(1, now);
  }
  function kill(t, S) { if (cut) return; cut = true; sg.gain.cancelScheduledValues(t); sg.gain.setTargetAtTime(0, t, 0.012); }   // dead, at once
  function wake(t, S) { if (!cut) return; cut = false; sg.gain.cancelScheduledValues(t); sg.gain.setTargetAtTime(S.lv = trimOf(S), t, 0.01); }
  const murkTo = (f, t, k) => murk.frequency.setTargetAtTime(Math.min(20000, f), t, k);
  function pump(t, depth, rel) { pumpG.gain.setValueAtTime(1 - depth, t); pumpG.gain.setTargetAtTime(1, t + 0.012, rel / 3); }

  // ── the synth voice: oscillators (spread left and right) → filter (or a vowel's formants) → envelope → pan → out ──
  // P: osc [[type, semitones, cents, gain, side 0 L / 1 R / 2 both]], f [start, peak, decay, sustain] (Hz at middle C,
  // keytracked by kt), fa (the filter's rise), q, ft (filter type), vowel, a d s r, v (level), rev, del (sends), vib
  // [rate, cents, delay], br (breath), fm [ratio, index, decay], drive, lfo [rate, Hz] on the cutoff, trem [rate, depth],
  // pump. o: v, pan, rev, del, bright (cutoff scale), cents, glide [from, secs], pump, close
  const curves = {};
  const shaper = k => curves[k] || (curves[k] = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh(k * (i / 511.5 - 1)) / Math.tanh(k)));
  // ── baked voices: a short note (a pluck, a bell, the bass, the acid) is synthesised once per pitch, length and
  // brightness, in JavaScript, at the full sample rate (band-limited oscillators, a resonant state-variable filter
  // with its envelope, the drive), and played from then on as a buffer: the same sound for a fraction of the work of
  // a live voice, which matters on a phone. Long, moving voices (pads, strings, choirs, brass, the leads) stay live ──
  const baked = new Map();
  const blep = (p, dt) => p < dt ? (p /= dt, p + p - p * p - 1) : p > 1 - dt ? (p = (p - 1) / dt, p * p + p + p + 1) : 0;
  function bake(P, m, dur, bright) {
    const key = P.id + '|' + m + '|' + dur + '|' + bright; let b = baked.get(key); if (b) return b;
    if (baked.size > 600) baked.delete(baked.keys().next().value);                                         // (the oldest goes)
    const f = mtof(m), len = (P.s ? dur + P.r * 2.3 : Math.min(dur + P.r * 2.3, P.a + P.d * 2.3)) + 0.02, n = Math.ceil(len * sr);
    const stereo = P.osc.some(o => o[4] !== 2); b = ac.createBuffer(stereo ? 2 : 1, n, sr);
    const kt = Math.pow(f / 261.6, P.kt != null ? P.kt : 0.5) * bright, [f0, f1, fd, fs] = P.f, fa = P.fa || 0.005, Q = P.q || 0.7;
    const dr = P.drive ? Math.tanh(P.drive) : 0, end = Math.max(dur, P.a + 0.01);
    for (let ch = 0; ch < (stereo ? 2 : 1); ch++) {
      const d = b.getChannelData(ch), os = P.osc.filter(o => o[4] === 2 || o[4] === ch || !stereo)
        .map(([type, semi, cents, g]) => ({ type, g, dt: f * Math.pow(2, semi / 12 + cents / 1200) / sr, p: Math.random() }));
      let ic1 = 0, ic2 = 0, a1 = 0, a2 = 0, a3 = 0, mp = 0, tri = 0;
      for (let i = 0; i < n; i++) { const t = i / sr;
        if ((i & 15) === 0) { const fc = Math.min(sr * 0.45, Math.max(25, kt * (!f1 ? f0 : t < fa ? f0 + (f1 - f0) * t / fa : fs + (f1 - fs) * Math.exp(-(t - fa) * 3 / fd))));
          const g = Math.tan(Math.PI * fc / sr), k = 1 / Q; a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; }
        let x = 0;
        for (const o of os) { let v;
          if (P.fm) { const I = P.fm[1] / P.fm[0] * (0.15 + 0.85 * Math.exp(-t * 3 / P.fm[2])); v = Math.sin(2 * Math.PI * o.p + I * Math.sin(2 * Math.PI * mp)); }
          else if (o.type === 'sawtooth') v = 2 * o.p - 1 - blep(o.p, o.dt);
          else if (o.type === 'square') { const q = (o.p + 0.5) % 1; v = (2 * o.p - 1 - blep(o.p, o.dt)) - (2 * q - 1 - blep(q, o.dt)); }
          else if (o.type === 'triangle') v = 1 - 4 * Math.abs(o.p - 0.5);
          else v = Math.sin(2 * Math.PI * o.p);
          x += v * o.g; o.p += o.dt; if (o.p >= 1) o.p -= 1; }
        if (P.fm) mp = (mp + f * P.fm[0] / sr) % 1;
        const v3 = x - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3; ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2;
        let y = P.ft === 'bandpass' ? v1 : v2; if (dr) y = Math.tanh(P.drive * y) / dr;
        const env = t < P.a ? t / P.a : t < end ? P.s + (1 - P.s) * Math.exp(-(t - P.a) * 3 / P.d)
          : (P.s + (1 - P.s) * Math.exp(-(end - P.a) * 3 / P.d)) * Math.exp(-(t - end) * 3 / P.r);
        d[i] = y * env; }
    }
    baked.set(key, b); return b;
  }
  function playBaked(t, ms, dur, P, o) {
    const g = ac.createGain(); g.gain.value = (o.v != null ? o.v : 1) * P.v;
    const q = Math.round(dur * 100) / 100, br = Math.round((o.bright || 1) * 20) / 20;
    for (const m of ms) { const s = ac.createBufferSource(); s.buffer = bake(P, m, q, br); if (o.cents) s.playbackRate.value = Math.pow(2, o.cents / 1200); s.connect(g); s.start(t); }
    out(g, t, o.pan != null ? o.pan : (P.pan || 0), o, P);
  }
  function note(t, m, dur, P, o = {}) {
    if (P.bake && !o.glide) return playBaked(t, Array.isArray(m) ? m : [m], dur, P, o);
    const ms = Array.isArray(m) ? m : [m], f = mtof(ms[0]), vol = (o.v != null ? o.v : 1) * P.v, end = t + Math.max(dur, P.a + 0.01);
    const stop = (P.s ? end + P.r * 2.3 : Math.min(end + P.r * 2.3, t + P.a + P.d * 2.3)) + 0.02;   // (once it has died away)
    const mg = ac.createChannelMerger(2), oscs = [];
    ms.forEach(mm => { const f = mtof(mm); P.osc.forEach(([type, semi, cents, g, side]) => {
      const os = ac.createOscillator(), og = ac.createGain(); os.type = type;
      const fr = f * Math.pow(2, semi / 12);
      if (o.glide) { os.frequency.setValueAtTime(mtof(o.glide[0]) * Math.pow(2, semi / 12), t); os.frequency.exponentialRampToValueAtTime(fr, t + o.glide[1]); }
      else os.frequency.value = fr;
      os.detune.value = cents + (o.cents || 0); og.gain.value = g;
      os.connect(og); if (side === 2) { og.connect(mg, 0, 0); og.connect(mg, 0, 1); } else og.connect(mg, 0, side);
      os.start(t); os.stop(stop); oscs.push(os);
    }); });
    if (P.vib) { const lf = ac.createOscillator(), lg = ac.createGain(); lf.frequency.value = P.vib[0] * (0.95 + Math.random() * 0.1);
      lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(P.vib[1], t + P.vib[2] + 0.3);
      lf.connect(lg); oscs.forEach(os => lg.connect(os.detune)); lf.start(t); lf.stop(stop); }
    if (P.fm) { const mo = ac.createOscillator(), mgn = ac.createGain(); mo.frequency.value = f * P.fm[0];
      mgn.gain.setValueAtTime(f * P.fm[1], t); mgn.gain.setTargetAtTime(f * P.fm[1] * 0.15, t, P.fm[2] / 3);
      mo.connect(mgn); oscs.forEach(os => mgn.connect(os.frequency)); mo.start(t); mo.stop(stop); }
    if (P.br) { const ns = ac.createBufferSource(), bp = ac.createBiquadFilter(), ng = ac.createGain(); ns.buffer = BF.noise; ns.loop = true;
      bp.type = 'bandpass'; bp.frequency.value = Math.min(12000, f * 2); bp.Q.value = 1.2; ng.gain.value = P.br;
      ns.connect(bp); bp.connect(ng); ng.connect(mg, 0, 0); ng.connect(mg, 0, 1); ns.start(t, Math.random()); ns.stop(stop); }
    let head = mg, tail;
    if (P.vowel) { const F = { a: [[730, 1], [1090, 0.5], [2440, 0.3]], o: [[500, 1], [800, 0.45], [2500, 0.2]], u: [[330, 1], [800, 0.3], [2300, 0.15]] }[P.vowel];
      tail = ac.createGain(); F.forEach(([fq, g]) => { const bp = ac.createBiquadFilter(), bg = ac.createGain(); bp.type = 'bandpass'; bp.frequency.value = fq * (o.bright || 1);
        bp.Q.value = 6; bg.gain.value = g * 3; mg.connect(bp); bp.connect(bg); bg.connect(tail); }); }
    else { const fl = ac.createBiquadFilter(); fl.type = P.ft || 'lowpass'; fl.Q.value = P.q || 0.7;
      const kt = Math.pow(f / 261.6, P.kt != null ? P.kt : 0.5) * (o.bright || 1), lim = x => Math.min(18000, Math.max(30, x * kt)), [f0, f1, fd, fs] = P.f;
      fl.frequency.setValueAtTime(lim(f0), t);
      if (f1) { fl.frequency.linearRampToValueAtTime(lim(f1), t + (P.fa || 0.005)); fl.frequency.linearRampToValueAtTime(lim(fs), t + (P.fa || 0.005) + fd); }   // (it settles, and stops costing)
      if (P.lfo) { const lf = ac.createOscillator(), lg = ac.createGain(); lf.frequency.value = P.lfo[0]; lg.gain.value = P.lfo[1]; lf.connect(lg); lg.connect(fl.frequency); lf.start(t); lf.stop(stop); }
      head.connect(fl); tail = fl; }
    if (P.drive) { const ws = ac.createWaveShaper(); ws.curve = shaper(P.drive); tail.connect(ws); tail = ws; }
    const amp = ac.createGain(), g = amp.gain;
    g.setValueAtTime(0, t); g.linearRampToValueAtTime(vol, t + P.a); g.setTargetAtTime(vol * P.s, t + P.a, P.d / 3); g.setTargetAtTime(0, end, P.r / 3);
    if (P.trem) { const lf = ac.createOscillator(), lg = ac.createGain(); lf.frequency.value = P.trem[0]; lg.gain.value = vol * P.trem[1]; lf.connect(lg); lg.connect(g); lf.start(t); lf.stop(stop); }
    tail.connect(amp); out(amp, t, o.pan != null ? o.pan : (P.pan || 0), o, P);
  }
  // out: a note to its place in the stereo field (shared panned buses, eleven places to each way out: a panner per
  // note costs a phone too much) and its sends to the room and the delay
  const PB = {};
  function pbus(dest, key, pan) { const q = Math.round(Math.max(-1, Math.min(1, pan)) * 5) / 5, k = key + q;
    if (!PB[k]) { const p = ac.createStereoPanner(); p.pan.value = q; p.connect(dest); PB[k] = p; } return PB[k]; }
  function out(node, t, pan, o, P = {}) {
    node.connect(o.close ? pbus(close, 'c', pan) : (o.pump != null ? o.pump : P.pump) ? pbus(pumpG, 'p', pan) : pbus(dry, 'd', pan));
    const rv = o.rev != null ? o.rev : (P.rev || 0), dl = o.del != null ? o.del : (P.del || 0);
    if (rv) { const s = ac.createGain(); s.gain.value = rv; node.connect(s); s.connect(revIn); }
    if (dl) { const s = ac.createGain(); s.gain.value = dl; node.connect(s); s.connect(delIn); }
  }
  // a recorded sound (the drums and the like): BF[name], at a level, pitch (rate), pan and sends
  function hit(t, name, v, o = {}) {
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = BF[name]; s.playbackRate.value = o.rate || 1; g.gain.value = v;
    s.connect(g); out(g, t, o.pan || 0, o); s.start(t);
  }
  // a riser: noise through a band that sweeps up, swelling to the downbeat
  function riser(t, dur, v, f0 = 300, f1 = 7000) {
    const s = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = BF.noise; s.loop = true;
    bp.type = 'bandpass'; bp.Q.value = 2.5; bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + dur); g.gain.setTargetAtTime(0, t + dur, 0.03);
    s.connect(bp); bp.connect(g); out(g, t, 0, { rev: 0.5 }); s.start(t); s.stop(t + dur + 0.3);
  }
  // a sub drop: the floor falling away under an impact
  function drop(t, v, f0 = 90, f1 = 32, len = 1.6) {
    const os = ac.createOscillator(), g = ac.createGain(); os.frequency.setValueAtTime(f0, t); os.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + len * 0.4, len / 3); os.connect(g); out(g, t, 0, {}); os.start(t); os.stop(t + len * 2);
  }

  // ── the drums and sounds, made once at the full sample rate ──
  function drums() {
    const mk = (sec, fn) => { const n = Math.floor(sec * sr), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0); fn(d, n);
      let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i])); if (pk) for (let i = 0; i < n; i++) d[i] /= pk; return b; };
    const nz = () => Math.random() * 2 - 1, PI2 = 2 * Math.PI;
    const hp = (d, k) => { let y = 0, x0 = 0; for (let i = 0; i < d.length; i++) { const x = d[i]; y = k * (y + x - x0); x0 = x; d[i] = y; } };
    const lp = (d, k) => { let y = 0; for (let i = 0; i < d.length; i++) { y += k * (d[i] - y); d[i] = y; } };
    BF.noise = mk(2, d => { for (let i = 0; i < d.length; i++) d[i] = nz(); });
    BF.kick = mk(0.7, d => { let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; ph += (46 + 120 * Math.exp(-t * 30)) / sr;
      d[i] = Math.tanh(Math.sin(PI2 * ph) * Math.exp(-t * 5.5) * 2) * 0.9 + nz() * Math.exp(-t * 260) * 0.45 + Math.sin(PI2 * 1700 * t) * Math.exp(-t * 110) * 0.25; } });
    BF.snare = mk(0.5, d => { const n = new Float32Array(d.length); for (let i = 0; i < n.length; i++) n[i] = nz(); hp(n, 0.85); lp(n, 0.5);
      for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = Math.sin(PI2 * (190 - 50 * t) * t) * Math.exp(-t * 20) * 0.75 + Math.sin(PI2 * 340 * t) * Math.exp(-t * 28) * 0.3 + n[i] * Math.exp(-t * 11) * 0.9; } });
    BF.clap = mk(0.5, d => { for (let i = 0; i < d.length; i++) { const t = i / sr; let e = 0;
        for (const o of [0, 0.011, 0.022, 0.034]) if (t >= o) e += o === 0.034 ? Math.exp(-(t - o) * 13) : Math.exp(-(t - o) * 160); d[i] = nz() * e; } hp(d, 0.92); lp(d, 0.35); });
    const metal = (sec, k) => mk(sec, d => { const fr = [205.3, 304.4, 369.6, 522.7, 540, 800].map(x => x * 1.7);
      for (let i = 0; i < d.length; i++) { const t = i / sr; let v = 0; for (const q of fr) v += Math.sin(PI2 * q * t) > 0 ? 1 : -1; d[i] = (v / 6 * 0.6 + nz() * 0.5) * Math.exp(-t * k); }
      hp(d, 0.55); hp(d, 0.55); });
    BF.hat = metal(0.12, 42); BF.ohat = metal(0.9, 5.5);
    BF.shaker = mk(0.09, d => { for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = nz() * Math.min(1, t / 0.015) * Math.exp(-t * 45); } hp(d, 0.7); });
    BF.tom = mk(0.9, d => { let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; ph += (82 + 50 * Math.exp(-t * 14)) / sr;
      d[i] = Math.tanh(Math.sin(PI2 * ph) * Math.exp(-t * 6) * 1.6) + nz() * Math.exp(-t * 50) * 0.25; } });
    BF.boom = mk(3.5, d => { let ph = 0, y = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; ph += (30 + 40 * Math.exp(-t * 4)) / sr; y += 0.02 * (nz() - y);
      d[i] = Math.tanh(Math.sin(PI2 * ph) * Math.exp(-t * 1.3) * 2.2) * 0.8 + y * 6 * Math.exp(-t * 2.5) + nz() * Math.exp(-t * 35) * 0.6; } });
    BF.swell = mk(2.5, d => { for (let i = 0; i < d.length; i++) { const u = i / d.length; d[i] = nz() * u * u * u * Math.min(1, (1 - u) * 200); } hp(d, 0.6); });
    BF.heart = mk(0.45, d => { let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; ph += (58 - 22 * Math.min(1, t * 8)) / sr;
      d[i] = Math.tanh(Math.sin(PI2 * ph) * Math.exp(-t * 12) * 2.4) * 0.85 + Math.sin(PI2 * (300 - 120 * Math.min(1, t * 10)) * t) * Math.exp(-t * 28) * 0.5
        + nz() * Math.exp(-t * 60) * 0.12; } lp(d, 0.25); });
    BF.stomp = mk(0.7, d => { let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; ph += (62 + 40 * Math.exp(-t * 20)) / sr;
      d[i] = Math.tanh(Math.sin(PI2 * ph) * Math.exp(-t * 9) * 2) * 0.8 + Math.sin(PI2 * 230 * t) * Math.exp(-t * 45) * 0.45 + nz() * Math.exp(-t * 30) * 0.35; } });
    BF.breath = mk(2.6, d => { let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, inh = t < 0.95, u = inh ? t / 0.95 : (t - 1.1) / 1.4;   // (his breath in the helmet)
      const env = t >= 0.95 && t < 1.1 ? 0 : Math.sin(Math.PI * Math.max(0, Math.min(1, u))) ** 1.6 * (inh ? 0.7 : 1);
      const k = (inh ? 0.05 + 0.05 * u : 0.06 - 0.03 * u) * 22050 / sr, w = nz(); a += k * (w - a); b += 0.006 * 22050 / sr * (a - b); d[i] = (a - b) * env; } });
    BF.creak = mk(1.0, d => { let next = 0, k = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, rate = 38 + 70 * Math.sin(Math.PI * Math.min(1, t / 0.9));
      if (t >= next) { next = t + 1 / rate * (0.85 + Math.random() * 0.3); k = 0; }
      const u = k++ / sr; d[i] = (Math.sin(PI2 * 430 * u) * 0.7 + Math.sin(PI2 * 910 * u) * 0.3 + nz() * 0.25) * Math.exp(-u * 70) * Math.sin(Math.PI * Math.min(1, t / 0.95)); } lp(d, 0.35); });
    BF.bubble = mk(0.7, d => { for (let k = 0; k < 6; k++) { const at = k * 0.09 + Math.random() * 0.05, f = 300 + Math.random() * 500;
      for (let i = Math.floor(at * sr); i < d.length; i++) { const u = i / sr - at; if (u > 0.08) break; d[i] += Math.sin(PI2 * f * (1 + u * 14) * u) * Math.sin(Math.PI * u / 0.08) * 0.5; } } });
  }

  // ── the instruments ──
  const U = (type, n, spread, g = 1) => Array.from({ length: n }, (_, i) => [type, 0, (i / (n - 1) - 0.5) * 2 * spread, g / Math.sqrt(n), i % 2]);
  const PR = {
    pad:   { osc: U('sawtooth', 4, 15), f: [1000, 0, 0, 0], kt: 0.3, q: 0.6, a: 1.3, d: 1.2, s: 0.85, r: 2.2, v: 0.065, rev: 0.45 },
    warm:  { osc: [...U('sawtooth', 4, 11), ['triangle', 0, 0, 0.5, 2]], f: [800, 0, 0, 0], kt: 0.3, a: 1.8, d: 2, s: 0.8, r: 3, v: 0.06, rev: 0.5 },
    str:   { osc: U('sawtooth', 3, 9), f: [2100, 0, 0, 0], kt: 0.4, q: 0.5, a: 0.55, d: 1, s: 0.9, r: 1.5, v: 0.06, rev: 0.55 },
    brass: { osc: U('sawtooth', 2, 7, 1.2), f: [380, 3000, 0.4, 1400], fa: 0.12, kt: 0.5, q: 1.8, a: 0.08, d: 0.5, s: 0.82, r: 0.6, v: 0.075, rev: 0.4, vib: [5, 9, 0.5] },
    lead:  { osc: [['triangle', 0, 0, 1, 2], ['sawtooth', 0, 4, 0.14, 2]], f: [2600, 0, 0, 0], kt: 0.6, a: 0.09, d: 0.8, s: 0.85, r: 0.7, v: 0.1, br: 0.07, rev: 0.4, del: 0.25, vib: [5, 12, 0.35] },
    mute:  { osc: [['square', 0, 0, 0.6, 2], ['triangle', 0, 5, 1, 2]], f: [900, 0, 0, 0], kt: 0.5, q: 1.2, a: 0.06, d: 0.8, s: 0.8, r: 0.5, v: 0.09, rev: 0.4, vib: [4.5, 8, 0.4] },
    glass: { bake: 1, osc: [['sine', 0, 0, 1, 2], ['sine', 12, 3, 0.3, 0], ['sine', 19, -3, 0.12, 1]], f: [9000, 0, 0, 0], a: 0.01, d: 3.5, s: 0, r: 1.5, v: 0.06, rev: 0.6, del: 0.3 },
    bell:  { bake: 1, osc: [['sine', 0, 0, 1, 2]], fm: [3.5, 2.5, 0.9], f: [12000, 0, 0, 0], a: 0.003, d: 3, s: 0, r: 1.2, v: 0.045, rev: 0.6, del: 0.3 },
    metal: { bake: 1, osc: [['sine', 0, 0, 1, 2]], fm: [1.414, 3, 1.5], f: [9000, 0, 0, 0], a: 0.004, d: 4, s: 0, r: 1.5, v: 0.03, rev: 0.8 },
    pluck: { bake: 1, osc: [['sawtooth', 0, -7, 1, 0], ['sawtooth', 0, 7, 1, 1]], f: [300, 4200, 0.22, 380], fa: 0.003, kt: 0.6, q: 2, a: 0.002, d: 0.45, s: 0, r: 0.3, v: 0.045, rev: 0.3, del: 0.45 },
    keys:  { bake: 1, osc: [['triangle', 0, 0, 1, 2], ['sine', 12, 2, 0.35, 2], ['sine', 24, 0, 0.08, 2]], f: [1500, 3400, 0.15, 1500], fa: 0.004, a: 0.004, d: 2.4, s: 0, r: 0.8, v: 0.06, rev: 0.45, del: 0.15 },
    bass:  { bake: 1, osc: [['sine', 0, 0, 1, 2], ['sawtooth', 0, 0, 0.5, 2]], f: [220, 1000, 0.12, 330], fa: 0.005, kt: 0.2, q: 1, a: 0.006, d: 0.4, s: 0.85, r: 0.12, v: 0.15 },
    sub:   { bake: 1, osc: [['sine', 0, 0, 1, 2], ['triangle', 12, 0, 0.2, 2]], f: [700, 0, 0, 0], a: 0.02, d: 1, s: 0.9, r: 0.35, v: 0.15 },
    reese: { bake: 1, osc: [['sawtooth', 0, -16, 1, 0], ['sawtooth', 0, 16, 1, 1], ['sine', -12, 0, 0.5, 2]], f: [300, 2200, 0.1, 1100], fa: 0.005, kt: 0.3, q: 1.3, drive: 2.5, a: 0.005, d: 0.3, s: 0.8, r: 0.08, v: 0.11 },
    acid:  { bake: 1, osc: [['sawtooth', 0, 0, 1, 2]], f: [260, 3400, 0.13, 420], fa: 0.003, kt: 0.4, q: 13, drive: 3, a: 0.003, d: 0.2, s: 0.5, r: 0.06, v: 0.08, rev: 0.1, del: 0.2 },
    stab:  { bake: 1, osc: U('sawtooth', 4, 12), f: [420, 3400, 0.18, 700], fa: 0.003, kt: 0.4, q: 1.5, a: 0.003, d: 0.3, s: 0.25, r: 0.12, v: 0.04, rev: 0.3, del: 0.25 },
    riff:  { bake: 1, osc: [['sawtooth', 0, -10, 1, 0], ['sawtooth', 0, 10, 1, 1], ['square', -12, 0, 0.5, 2]], f: [500, 3200, 0.15, 1300], fa: 0.003, kt: 0.4, q: 2.2, drive: 2, a: 0.003, d: 0.3, s: 0.7, r: 0.08, v: 0.05, rev: 0.25, del: 0.2 },
    siren: { osc: [['sawtooth', 0, -6, 1, 0], ['sawtooth', 0, 6, 1, 1], ['sawtooth', -12, 9, 0.7, 2]], f: [2200, 0, 0, 0], q: 3, kt: 0.4, a: 0.04, d: 1, s: 0.9, r: 0.4, v: 0.045, rev: 0.5, del: 0.35, vib: [6, 25, 0.2] },
    choir: { osc: U('sawtooth', 3, 10), vowel: 'a', a: 0.7, d: 1, s: 0.9, r: 1.8, v: 0.09, rev: 0.6 },
    choirO:{ osc: U('sawtooth', 3, 10), vowel: 'o', a: 0.25, d: 1, s: 0.9, r: 0.7, v: 0.11, rev: 0.5 },
    drone: { osc: [['sawtooth', 0, -5, 1, 0], ['sawtooth', 0, 5, 1, 1], ['sine', -12, 0, 1, 2]], f: [380, 0, 0, 0], kt: 0.2, q: 0.8, a: 2.5, d: 2, s: 0.9, r: 3, v: 0.05, rev: 0.5 },
    steel: { bake: 1, osc: [['sine', 0, 0, 1, 2]], fm: [2, 2.2, 0.18], f: [7000, 0, 0, 0], a: 0.003, d: 0.9, s: 0, r: 0.35, v: 0.07, rev: 0.35, del: 0.2 },   // a steel pan
    marimba: { bake: 1, osc: [['sine', 0, 0, 1, 2], ['sine', 24, 0, 0.22, 2], ['sine', 12, 3, 0.1, 2]], f: [6000, 0, 0, 0], a: 0.002, d: 0.45, s: 0, r: 0.2, v: 0.075, rev: 0.3 },
    organ: { bake: 1, osc: [['square', 0, 0, 0.45, 2], ['sine', 12, 0, 0.6, 2], ['sine', 19, 0, 0.25, 2]], f: [1900, 0, 0, 0], a: 0.004, d: 0.12, s: 0.55, r: 0.05, v: 0.03, rev: 0.25 },   // the skank's chop
    hurdy: { osc: [['sawtooth', 0, -4, 1, 0], ['sawtooth', 0, 4, 1, 1], ['square', 0, 0, 0.4, 2]], f: [1300, 0, 0, 0], ft: 'bandpass', q: 0.9, trem: [6.5, 0.3], a: 0.15, d: 1, s: 0.9, r: 0.6, v: 0.06, rev: 0.35 },
    tank:  { bake: 1, osc: [['sine', 0, 0, 1, 2], ['sine', 12, 4, 0.12, 2]], fm: [2, 1.3, 0.35], f: [5200, 0, 0, 0], kt: 0.3, a: 0.004, d: 2.6, s: 0, r: 1.4, v: 0.075, rev: 0.6, del: 0.45 },   // a steel pan, soft and long (the Wreck's)
    block: { bake: 1, osc: [['sine', 0, 0, 1, 2], ['sine', 19, 0, 0.45, 2]], f: [5000, 0, 0, 0], a: 0.001, d: 0.07, s: 0, r: 0.05, v: 0.05, rev: 0.35, del: 0.2 },   // claves, a woodblock
    thin:  { osc: [['sine', 0, 0, 1, 2], ['triangle', 12, 3, 0.1, 2]], f: [2400, 0, 0, 0], kt: 0.4, a: 0.3, d: 1.6, s: 0.65, r: 2.4, v: 0.1, br: 0.05, rev: 0.65, del: 0.35, vib: [4, 16, 0.7] },   // the grey theme's: a thread of a voice
  };
  // the Lost City's: an old music box, and a ghost of a voice ("oo", wavering, far off)
  PR.box = { bake: 1, osc: [['sine', 0, 0, 1, 2], ['sine', 24, 0, 0.22, 2], ['sine', 31, 4, 0.07, 2]], f: [9000, 0, 0, 0], a: 0.002, d: 1.9, s: 0, r: 1.1, v: 0.05, rev: 0.6, del: 0.35 };
  PR.ghost = { osc: U('sawtooth', 3, 14), vowel: 'u', a: 1.3, d: 1, s: 0.9, r: 2.6, v: 0.06, rev: 0.9, vib: [4.6, 24, 1.4] };
  for (const k in PR) PR[k].id = k;
  // the notes of a tune starting on this row: [[midi, length in rows]]
  const at = (seq, bar, row) => { const o = []; let p = 0; for (const [m, len] of seq[bar]) { if (p === row && m) o.push([m, len]); p += len; } return o; };
  // a song: registered with game/audio.js; init brings up its room, delay and level whenever it starts
  // its loudness (trim: a number, or from its stage) follows it as a level changes its stage
  const trimOf = S => typeof S.trim === 'function' ? S.trim() : (S.trim || 1);
  function song(name, S) { S.init = () => init(S); const row = S.row;
    S.row = function (t, ...a) { const v = trimOf(S); if (!cut && v !== S.lv) { S.lv = v; sg.gain.setTargetAtTime(v, t, 0.6); } return row.call(S, t, ...a); };
    SND.addSong(name, S); }

  // ═══ HOMEBOUND 2: THE THEME. A minute's journey down the game and back (DESIGN.md: the title theme): dawn on the
  // Shallows' lift, the call far off over a shimmering arpeggio; the Reef's B minor on a pulsing bass, its tune muted
  // with its flat ghost; the Deep's gallop and acid, its siren gliding E to F and climbing out over a riser and a
  // snare roll; then the impact, and the theme (HOMEBOUND's tune, turned major) in full: brass and strings in
  // octaves over a driving half-time beat and a sixteenth-note arpeggio; its answer with the choir, climbing to the
  // high B and landing home on D; and the Shallows' tune, quiet, round to the start ═══
  let ttPrev = 0;
  song('title', {
    bpm: 88, room: 'hall', fb: 0.38, trim: 0.5,
    sec: { dawn: { ch: ['Dmaj7', 'E/D', 'Dmaj7', 'E/D'], lead: TT_CALL, far: true }, reef: { ch: ['Bm', 'C/B', 'G', 'F#7'], lead: RFM_A, reef: true },
      deep: { ch: ['Em', 'F', 'G', 'A'], lead: TT_DEEP, deep: true }, tri: { ch: ['D', 'Bm7', 'Gmaj7', 'A'], lead: TT_A, full: true },
      tri2: { ch: ['Gmaj7', 'A', 'Bm7', 'D'], lead: TT_B, full: true, sparkle: true }, home: { ch: ['Dmaj7', 'E/D', 'Gmaj7', 'Dmaj7'], lead: TT_HOME, home: true } },
    order: ['dawn', 'reef', 'deep', 'tri', 'tri2', 'home'],
    row(t, S, bar, row) {
      const R = 60 / 88 / 4, c = CH[S.ch[bar]], beat = row % 4 === 0, low = S.reef || S.deep ? -12 : 0;
      if (row === 0) {                                                                                     // the harmony
        note(t, c.pad.map(m => m + low), 16 * R, S.full ? PR.pad : PR.warm, { v: S.full ? 1 : 0.85, pump: S.full });
        if (S.full) note(t, c.pad.map(m => m + 12), 16 * R, PR.str, { v: 0.45 });
        if (S.sparkle) note(t, c.pad, 16 * R, PR.choir, { v: 0.55 });
      }
      if (S.reef) { if (row % 2 === 0) note(t, c.bass + 12, 1.6 * R, PR.bass, { v: row % 8 === 0 ? 0.9 : 0.5 }); }   // the bass: the Reef's eighths,
      else if (S.deep) { if (TT_GALLOP.includes(row)) note(t, c.bass + 12, 1.2 * R, PR.reese, { v: beat ? 0.9 : 0.65, pump: true }); }   // the Deep's gallop,
      else { if (row === 0) note(t, c.bass, 15.5 * R, PR.sub, { v: 0.9 });                                    // else long, and pulsing in the triumph
        if (S.full && (row % 4 === 2)) note(t, c.bass + 12, 1.5 * R, PR.bass, { v: 0.45, pump: true }); }
      // the arpeggio: dawn's, rising in; sparse in the Reef; the Deep's acid; sixteenths in the triumph
      if ((S.far || S.home) && row % 2 === 0) note(t, c.arp[SH_ARP[row / 2]] + 12, 0.9 * R, PR.pluck, { v: S.far ? 0.35 + bar * 0.15 : 0.7 - bar * 0.12, pan: -0.4 + (row % 8) / 10 });
      if (S.reef && row % 8 === 6) note(t, c.arp[(bar * 2 + row) % c.arp.length], R, PR.pluck, { v: 0.6, pan: -0.5 });
      if (S.deep && row % 2 === 0) note(t, c.bass + 24 + TT_ACID[row], 0.9 * R, PR.acid, { v: row % 8 === 0 ? 0.8 : 0.5, bright: 0.5 + bar * 0.2, pan: 0.4 * Math.sin(bar + row) });
      if (S.full) note(t, c.arp[(row * 3 + bar) % c.arp.length] + 12, 0.8 * R, PR.pluck, { v: row % 4 === 0 ? 0.75 : 0.45, pan: Math.sin(row * 0.8) * 0.6, pump: true });
      if (S.sparkle && row % 2 === 1) note(t, c.arp[(bar * 8 + row) % c.arp.length] + 24, 2 * R, PR.glass, { v: 0.35, pan: -0.6 + (row % 8) / 6 });
      if (!S.deep && !S.full && ((row === 3 && bar % 2 === 0) || (row === 11 && bar % 2 === 1)))
        note(t, c.arp[(bar * 3 + row) % c.arp.length] + 12, 3 * R, PR.bell, { v: 0.6, pan: 0.6 - bar * 0.3 });
      // the drums
      if (S.reef) { if (row % 4 === 2) hit(t, 'hat', 0.06, { pan: 0.3 }); if (row === 12 && bar % 2) hit(t, 'clap', 0.05, { rev: 0.6 }); }
      if (S.deep) { if (row === 0 || row === 8 || (row === 10 && bar % 2)) { hit(t, 'kick', 0.5); pump(t, 0.4, 0.25); }
        if (row % 2 === 0) hit(t, 'hat', row % 4 === 2 ? 0.07 : 0.03, { pan: 0.35 });
        if (bar === 2 && row === 0) riser(t, 32 * R, 0.12);
        if (bar === 3 && row >= 4) { const k = (row - 4) / 11; hit(t, 'snare', 0.05 + k * 0.2, {}); if (row >= 10) hit(t + R / 2, 'snare', 0.05 + k * 0.18, {}); }
        if (bar === 3 && (row === 12 || row === 14)) hit(t, 'tom', 0.3, { rate: row === 12 ? 1 : 0.8, rev: 0.3 }); }
      if (S.full) {
        if (bar === 0 && row === 0) { hit(t, 'boom', S.sparkle ? 0.35 : 0.55, { rev: 0.4 }); hit(t, 'ohat', 0.18, { rev: 0.4 }); if (!S.sparkle) drop(t, 0.25); }
        if (row === 0 || row === 10) { hit(t, 'kick', 0.55); pump(t, 0.5, 0.3); }
        if (row === 8) hit(t, 'snare', 0.3, { rev: 0.35 });
        if (row % 4 === 2) hit(t, 'hat', 0.06, { pan: 0.3 });
        if (row % 2 === 1) hit(t, 'tom', 0.06, { rate: 1.4, pan: -0.5 });                                     // a low pulse under it
        if (bar === 3 && row >= 12) hit(t, 'tom', 0.2 + (row - 12) * 0.06, { rate: 1.3 - (row - 12) * 0.12, rev: 0.3 });
        if (S.sparkle && bar === 3 && row === 0) { hit(t, 'boom', 0.45, { rev: 0.5 }); hit(t, 'ohat', 0.2, { rev: 0.5 }); }   // home on D
      }
      if (S.reef && bar === 3 && row === 8) hit(t, 'swell', 0.2, { rate: 2.5 / (8 * R), rev: 0.3 });
      if (S.far && bar === 3 && row === 8) hit(t, 'swell', 0.12, { rate: 2.5 / (8 * R), rev: 0.3 });
      // the tune
      for (const [m, len] of at(S.lead, bar, row)) { const d = len * R * 0.95;
        if (S.far) note(t, m, d, PR.lead, { v: 0.7, rev: 0.85, del: 0.5, pan: -0.3 });
        else if (S.reef) { note(t, m, d, PR.mute, { v: 0.95 }); note(t + R * 0.5, m + 12, d * 0.8, PR.lead, { v: 0.3, cents: -14, pan: -0.4, rev: 0.7 }); }
        else if (S.deep) { note(t, m, d, PR.siren, { glide: ttPrev ? [ttPrev, 0.25] : null, v: 1.1 }); note(t, m - 12, d, PR.brass, { v: 0.6 }); }
        else if (S.full) { note(t, m - 12, d, PR.brass, { v: 1.15 }); note(t, m, d, PR.str, { v: 1.2, pan: 0.2, del: 0.15 });
          if (S.sparkle) note(t, m + 12, d, PR.str, { v: 0.4, pan: 0.5 }); }
        else note(t, m, d, PR.lead, { v: 0.85, del: 0.4 });
        ttPrev = m; }
    },
  });

  // ═══ THE SHALLOWS (the landing): wonder. The lagoon in D, the bright lift of E over D; a plucked arpeggio
  // shimmering through the delay like light on water, a warm pad breathing, a long soft bass; the Shallows' tune on
  // a breathy lead; felt keys in its answer, glass in the bridge; a soft pulse under the answer, the only beat ═══
  function shallowsRow(t, S, bar, row, X) {
    const R = 60 / X.bpm / 4, c = CH[S.ch[bar]], v = X.v || 1;
    if (row === 0) { note(t, c.pad.map(m => m + (X.low || 0)), 16 * R, PR.warm, { v: 0.9 * v, bright: X.dark || 1, pump: X.pump });
      note(t, c.bass, 15.5 * R, PR.sub, { v: 0.85 * v }); note(t, c.bass + 12, 8 * R, PR.bass, { v: 0.4 * v, bright: 0.7 }); }
    if (row === (X.b2 || 10)) note(t, c.bass + 12, 5 * R, PR.bass, { v: 0.3 * v, bright: 0.7 });
    if (S.harp && row % (X.arp || 2) === (X.arpOff || 0)) note(t, c.arp[SH_ARP[(row / 2 + (X.arp > 2 ? bar : 0)) % 8 | 0]] + (X.arpUp || 0), 0.9 * R, PR.pluck,
      { v: (row % 8 === 0 ? 0.85 : 0.6) * v, pan: -0.45 + (row % 8) / 9, bright: X.dark || 1 });
    if (!S.harp && row % 4 === 2) note(t, c.arp[(row / 2 + bar) % c.arp.length] + 12, 2 * R, PR.glass, { v: 0.5 * v, pan: -0.5 + bar * 0.3 });
    if ((row === 3 && bar % 2 === 0) || (row === 11 && bar % 2 === 1)) note(t, c.arp[(bar * 3 + row) % c.arp.length] + 12, 3 * R, PR.bell, { v: 0.55 * v, pan: 0.6 - bar * 0.3 });
    if (S.glass && row % 2 === 0) { const k = X.fall ? 15 - (bar * 4 + row / 2) % 16 : bar * 8 + row / 2;
      note(t, c.arp[k % c.arp.length] + (X.fall ? (k >= 8 ? 12 : 0) : (k >= 16 ? 12 : 0)), 2 * R, PR.glass, { v: 0.55 * v, pan: -0.6 + (k % 8) / 6 }); }
    if (S.glass && row === 0) note(t, c.pad.map(m => m + 12), 16 * R, PR.str, { v: 0.35 * v });
    if (S.keys && (row === 4 || row === 12)) note(t, c.pad, 3 * R, PR.keys, { v: 0.55 * v });
  }
  song('shallows', {
    bpm: 70, room: 'hall', fb: 0.42, trim: 0.54,
    sec: { intro: { ch: ['Dmaj7', 'E/D', 'Dmaj7', 'E/D'] }, A: { ch: ['Dmaj7', 'E/D', 'Bm7', 'Gmaj7'], lead: SHM_A, harp: true },
      B: { ch: ['Gmaj7', 'A', 'F#m7', 'Bm7'], lead: SHM_B, harp: true, keys: true, beat: true }, C: { ch: ['Gmaj7', 'E/D', 'Gmaj7', 'A'], glass: true, harp: true } },
    order: ['intro', 'A', 'B', 'A', 'C', 'B'],
    row(t, S, bar, row) {
      const R = 60 / 70 / 4;
      shallowsRow(t, S, bar, row, { bpm: 70, pump: S.beat });
      if (S.beat) { if (row === 0 || row === 10) { hit(t, 'kick', 0.25); pump(t, 0.3, 0.35); } if (row % 4 === 2) hit(t, 'shaker', 0.05, { pan: 0.4 }); if (row === 8) hit(t, 'clap', 0.06, { rev: 0.5 }); }
      if (S.harp && !S.beat && row % 2 === 1) hit(t, 'shaker', 0.02, { pan: -0.4 });
      if (!S.harp && bar === 3 && row === 8) hit(t, 'swell', 0.12, { rate: 2.5 / (8 * R) });
      if (S.lead) for (const [m, len] of at(S.lead, bar, row)) note(t, m, len * R * 0.95, PR.lead, { v: 1, del: 0.3, pan: 0.15 });
    },
  });

  // ═══ THE STACKS: the Landing's theme with more mystery. The same tune, slower, darker in the pad; the borrowed
  // B flat and a G minor shadow over the D; the arpeggio thinned to quarters, its echo carrying further; a pulse on
  // D far below; a clock ticking somewhere; a bell on the tritone now and then; the tune's last note bending from
  // F sharp down to F ═══
  song('stacks', {
    bpm: 66, room: 'hall', fb: 0.55, trim: 0.51,
    sec: { intro: { ch: ['Dmaj7', 'Gm/D', 'Dmaj7', 'Gm/D'] }, A: { ch: ['Dmaj7', 'E/D', 'Bm7', 'Bbmaj7'], lead: STM_A, harp: true },
      B: { ch: ['Gmaj7', 'Em7', 'Gm/D', 'Dmaj7'], lead: STM_B, harp: true, keys: true }, C: { ch: ['Bbmaj7', 'Gm/D', 'Bbmaj7', 'A'], glass: true, deep: true } },
    order: ['intro', 'A', 'B', 'A', 'C', 'B'],
    row(t, S, bar, row) {
      const R = 60 / 66 / 4;
      shallowsRow(t, S, bar, row, { bpm: 66, arp: 4, dark: 0.75 });
      if ((row === 0 && bar % 2 === 0) || (S.deep && row === 8)) { note(t, 38, 7 * R, PR.bass, { v: 0.5, rev: 0.5, bright: 0.6 }); hit(t, 'tom', 0.12, { rate: 0.6, rev: 0.6 }); }   // far below
      if (S.harp && row % 4 === 2) hit(t, 'hat', 0.025, { pan: row % 8 === 2 ? -0.8 : 0.8, rev: 0.2 });                       // the clock
      if (row === 6 && bar === 2 && Math.random() < 0.4) note(t, 80, 4 * R, PR.metal, { v: 0.7, pan: Math.random() < 0.5 ? -0.7 : 0.7 });   // the tritone, far off
      if (S.deep && bar === 2 && row === 0) [70, 81, 82].forEach((m, i) => note(t + i * 0.05, m, 8 * R, PR.glass, { v: 0.3, pan: -0.5 + i * 0.5 }));   // a cold cluster
      if (bar === 3 && row === 8) hit(t, 'swell', 0.1, { rate: 2.5 / (8 * R) });
      if (S.lead) for (const [m, len] of at(S.lead, bar, row)) {
        const bend = S.lead === STM_A && bar === 3;                                                         // F sharp, sinking to F
        note(t, bend ? 65 : m, len * R * 0.95, PR.lead, { v: 1, del: 0.45, pan: 0.15, glide: bend ? [66, len * R * 0.6] : null }); }
    },
  });

  // ═══ THE SPOUTS: the same again, only darker. D minor; the tune low on a dark brass, the breathy lead a ghost over
  // it; the bass heavier; the arpeggio sparse, the bridge's glass falling; water gurgling in the rock; toms far off
  // and a low pulse building in the answer. At the end (SND.wellMood) it all falls away to a heartbeat ═══
  song('spouts', {
    bpm: 62, room: 'hall', fb: 0.45, trim: 0.59,
    sec: { intro: { ch: ['Dm9', 'Eo/D', 'Dm9', 'Eo/D'] }, A: { ch: ['Dm9', 'Eo/D', 'Gm7', 'Bbmaj7'], lead: SPM_A, harp: true },
      B: { ch: ['Gm7', 'A7sus', 'Bbmaj7', 'A7'], lead: SPM_B, harp: true, pulse: true }, C: { ch: ['Bbmaj7', 'Gm7', 'Eo/D', 'A7'], glass: true } },
    order: ['intro', 'A', 'B', 'A', 'C', 'B'],
    row(t, S, bar, row) {
      const R = 60 / 62 / 4, SP = ST.SPS;
      SP.fade += Math.sign(SP.want - SP.fade) * Math.min(Math.abs(SP.want - SP.fade), 1 / 18);              // (about four seconds)
      const v = 1 - SP.fade;
      if (SP.fade > 0) { if (row % 4 === 0) hit(t, 'heart', 0.5 * SP.fade, { rev: 0.15 }); if (row % 4 === 1) hit(t + R * 0.4, 'heart', 0.3 * SP.fade, { rate: 1.1, rev: 0.15 }); }
      if (v <= 0.01) return;
      shallowsRow(t, S, bar, row, { bpm: 62, low: -12, arp: 4, arpOff: 2, fall: true, b2: 8, v, dark: 0.8 });
      if (row === 0) note(t, CH[S.ch[bar]].bass + 12, 12 * R, PR.drone, { v: 0.5 * v });
      if (row === 6 && Math.random() < 0.3) hit(t, 'bubble', 0.18 * v, { rate: 0.5 + Math.random() * 0.4, pan: Math.random() * 1.4 - 0.7, rev: 0.5 });   // water in the rock
      if (row === 0 && bar === 0 && S.lead) hit(t, 'tom', 0.3 * v, { rate: 0.7, rev: 0.6 });
      if (S.pulse && (row === 0 || row === 6 || row === 8)) { hit(t, 'kick', (row === 6 ? 0.15 : 0.25) * v); }
      if (S.pulse && row === 0) note(t, CH[S.ch[bar]].pad, 16 * R, PR.str, { v: 0.3 * v });
      if (S.lead) for (const [m, len] of at(S.lead, bar, row)) { const d = len * R * 0.92;
        note(t, m - 12, d, PR.brass, { v: 0.85 * v, bright: 0.55 }); note(t + R * 0.5, m, d * 0.85, PR.lead, { v: 0.35 * v, rev: 0.7, pan: -0.3 }); }
    },
  });

  // ═══ THE CONCH: no song at the bottom of the well. The heartbeat is the level's pulse, racing when his air runs
  // short (SND.conchAir); under it now a low dark drone, and once in a while the Shallows' tune drifting down through
  // the rock, muffled, far above (DESIGN.md's proposal for the sound pass). Hushed inside her: a faint slow beat ═══
  song('conch', {
    bpm: 62, room: 'chamber', fb: 0.35, trim: 0.4,
    sec: { A: { ch: ['Dm9', 'Dm9', 'Dm9', 'Dm9'] } }, order: ['A'],
    row(t, S, bar, row) {
      const R = 60 / 62 / 4, C = ST.CNS, h = C.hush, v = 0.6 * (1 - h * 0.5), race = C.air < 0.3 && !h, q = row % 4;
      if (q === 0) hit(t, 'heart', v);
      if (q === 1) hit(t + R * 0.4, 'heart', v * 0.6, { rate: 1.1 });
      if (race && q === 2) hit(t, 'heart', v * (C.air < 0.1 ? 1.1 : 0.9));                               // racing: twice as fast
      if (race && q === 3) hit(t + R * 0.4, 'heart', v * 0.55, { rate: 1.1 });
      if (bar === 0 && row === 0) note(t, [38, 45], 63 * R, PR.drone, { v: h ? 0.3 : 0.6 });
      if (bar === 0 && row === 0 && !h && Math.random() < 0.35)                                            // the Shallows, far above
        for (let b = 0; b < 2; b++) { let p = 0; for (const [m, len] of SHM_A[b]) { note(t + (b * 16 + p) * R, m, len * R, PR.lead, { v: 0.35, bright: 0.12, rev: 0.9, del: 0.3 }); p += len; } }
      if (race && C.air < 0.15 && row === 8 && bar % 2 === 0) note(t, 86, 8 * R, PR.glass, { v: 0.25, rev: 0.5 });   // a thin high warning
    },
  });

  // ═══ THE CRAGS: angry, constricted water (the owner's: creepier, murky, grey, the constricted air above all). B
  // minor with the Phrygian C; a pulsing bass on the eighths and no drums; a dark pad; the tune on a muted voice with
  // its ghost a shade flat; the tritone (F under B) rising out of the deep as a slow brass groan; metal ringing far
  // off; the cold figure (B, F, B) once in a long while. All of it heard through grey water that closes as his air
  // runs down (SND.conchAir); his breath in the helmet, quicker and closer as it goes; his heart racing at the last ═══
  song('crags', {
    bpm: 70, room: 'cave', fb: 0.35, trim: 0.55,
    sec: { intro: { ch: ['Bm', 'C/B', 'Bm', 'C/B'] }, A: { ch: ['Bm', 'C/B', 'G', 'F#7'], lead: RFM_A, harp: true },
      B: { ch: ['Em', 'G', 'C/B', 'F#7'], lead: RFM_B, harp: true }, C: { ch: ['G', 'C/B', 'Em', 'F#7'], glass: true } },
    order: ['intro', 'A', 'B', 'A', 'C', 'B'],
    row(t, S, bar, row) {
      const R = 60 / 70 / 4, C = ST.CNS, c = CH[S.ch[bar]], air = Math.max(0, Math.min(1, C.air)), race = C.air < 0.3;
      if (row % 4 === 0) murkTo(450 + 3200 * Math.pow(air, 1.6), t, 1.2);                                  // grey water, closing as his air goes
      if (row === 0) { note(t, c.pad.map(m => m - 12), 16 * R, PR.warm, { v: 0.85, bright: 0.7 });
        note(t, c.bass, 15.5 * R, PR.sub, { v: 0.8 }); }
      if (row % 2 === 0) note(t, c.bass + 12, 1.5 * R, PR.bass, { v: row % 8 === 0 ? 0.85 : 0.45, bright: row % 8 === 0 ? 1.2 : 0.8 });   // the pulse
      if (row === 8 && bar === 2 && (S.glass || !S.lead)) { note(t, 41, 14 * R, PR.brass, { v: 0.9, bright: 0.45 }); note(t, 29, 14 * R, PR.drone, { v: 0.8 }); }   // the tritone, groaning
      if (S.harp && row % 8 === 6) note(t, c.arp[(bar * 2 + row) % c.arp.length], R, PR.pluck, { v: 0.5, pan: -0.5, bright: 0.6 });
      if ((row === 5 && bar % 2 === 0) || (row === 13 && bar % 2 === 1)) note(t, c.arp[(bar * 3 + row) % c.arp.length] + 12, 4 * R, PR.metal, { v: 0.6, pan: 0.6 - bar * 0.3 });
      if (S.glass && row % 2 === 0) { const k = bar * 8 + row / 2; note(t, c.arp[k % c.arp.length] + (k % 16 >= 8 ? 12 : 0), 2 * R, PR.glass, { v: 0.4, pan: -0.6 + (k % 8) / 6 }); }
      if (row === 10 && bar === 3 && Math.random() < 0.35) { const pn = Math.random() < 0.5 ? -0.8 : 0.8;   // a cold figure, far off: B, F, B
        [[83, 0], [77, 3], [71, 6]].forEach(([m, d]) => note(t + d * R, m, 3 * R, PR.bell, { v: 0.45, pan: pn, rev: 0.95, del: 0.4 })); }
      if (S.lead) for (const [m, len] of at(S.lead, bar, row)) { const d = len * R * 0.92;
        note(t, m - 12, d, PR.mute, { v: 1.05, pan: 0.15 }); note(t + R * 0.5, m, d * 0.85, PR.lead, { v: 0.32, cents: -16, pan: -0.35, rev: 0.6 }); }   // its ghost, a shade flat
      const every = air < 0.5 ? 1 : 2;                                                                       // his breath, close: not through the water
      if (row === 0 && bar % every === 0) hit(t, 'breath', 0.12 + (1 - air) * 0.1, { rate: 0.95 + (1 - air) * 0.35, close: true });
      if (race && row % 4 === 0) hit(t, 'heart', C.air < 0.1 ? 0.6 : 0.45, { close: true });
      if (race && row % 4 === 1) hit(t + R * 0.4, 'heart', 0.28, { rate: 1.1, close: true });
    },
  });

  // ═══ THE CORAL (the Reef's level 2). Silent in the dark room until her door opens (SND.coralMusic(1)); then sparse
  // and open, E minor, inkier than the Crags, not muddier: a pad breathing in a long dark room, a slow soft pulse,
  // felt keys now and then, bells high up, and a long-held line on strings, swelling, as if something might come
  // right; in the answer a choir, far off, almost hope ═══
  song('coral', {
    bpm: 64, room: 'chamber', fb: 0.5, trim: 0.77,
    sec: { intro: { ch: ['Em', 'C/B', 'Em', 'G'] }, A: { ch: ['Em', 'G', 'C/B', 'Bm'], lead: true, harp: true }, B: { ch: ['G', 'Em', 'C/B', 'F#7'], harp: true, choir: true } },
    order: ['intro', 'A', 'B', 'A', 'intro', 'B'],
    row(t, S, bar, row) {
      if (!ST.CRL.on) return;
      const R = 60 / 64 / 4, c = CH[S.ch[bar]];
      if (row === 0) { note(t, c.pad.map(m => m - 12), 16 * R, PR.warm, { v: 0.8, bright: 0.8 });
        note(t, c.bass, 15.5 * R, PR.sub, { v: 0.6 }); }
      if (row === 8) note(t, c.bass + 12, 3 * R, PR.bass, { v: 0.3, bright: 0.6, rev: 0.3 });
      if (S.harp && (row === 6 || (row === 14 && bar % 2))) note(t, c.arp[(bar * 3 + row) % c.arp.length] + 12, 4 * R, PR.keys, { v: 0.6, pan: 0.4 - bar * 0.25, rev: 0.6, del: 0.35 });
      if (row % 4 === 2) note(t, c.arp[(bar * 4 + row / 2) % c.arp.length] + 24, 2 * R, PR.bell, { v: 0.3, pan: -0.6 + (row % 8) / 5, rev: 0.85, del: 0.4 });
      if (S.choir && row === 0) note(t + 0.1, c.pad, 16 * R, PR.choir, { v: 0.35, rev: 0.8 });
      if (S.lead) for (const [m, len] of at(CRL_M, bar, row)) { note(t, m, len * R * 0.95, PR.str, { v: 1.1, pan: -0.15 }); note(t, m + 12, len * R * 0.9, PR.lead, { v: 0.22, rev: 0.7 }); }
      if (bar === 3 && row === 8 && S.lead) hit(t, 'swell', 0.08, { rate: 2.5 / (8 * R), rev: 0.5 });
    },
  });

  // ═══ THE DEEP RUN (the owner's: "a heart racing electronic soundtrack... Daft Punk mixed with the Prodigy";
  // threatening, not jolly). E Phrygian at 138: E minor leaning on F and B flat, no major lift. Silent until she
  // comes; each stretch adds a layer (SND.deepRunMusic: 1 her arrival, 2 the walls, 3 her rage, 4 the lights); cut
  // dead at her crash. A four-to-the-floor kick pumping everything; a distorted reese gallop; an acid line chewing
  // on the half step and the tritone, its filter opening over each phrase; then a breakbeat, low detuned stabs, claps
  // and open hats; in her rage a hook, the theme's own shape (up a fourth, up a half step, back: HOMEBOUND's A D F E
  // turned to B E F E) on a distorted lead; the siren, E and F, in the lights; and once the walls close in, a
  // breakdown with a riser that slams back in on an impact ═══
  const DR_RIFF = [[[71, 3], [76, 3], [77, 2], [76, 4], [70, 4]], [[76, 6], [74, 2], [77, 4], [76, 4]], [[71, 3], [76, 3], [77, 2], [79, 4], [77, 4]], [[76, 6], [70, 2], [71, 8]]];
  let drPrev = 0, drLast = '';
  song('deeprun', {
    bpm: 138, room: 'hall', fb: 0.3, trim: 0.41,
    sec: { A: { ch: ['Em', 'Em', 'F', 'Em'] }, B: { ch: ['Em', 'Bb', 'F', 'Ed'], riff: true }, C: { ch: ['Em', 'Em', 'F', 'Ed'], brk: true } },
    order: ['A', 'A', 'B', 'B', 'A', 'C'],
    row(t, S, bar, row) {
      const X = DRC, DM = ST.DRM;
      if (!DM.on) { kill(t, this); return; }
      const woke = cut; wake(t, this);
      if (woke) { drLast = ''; hit(t, 'boom', 0.6, { rev: 0.3 }); }   // her arrival: in on an impact, at bar 1
      const R = 60 / 138 / 4, c = X[S.ch[bar]], Lv = DM.lvl, beat = row % 4 === 0, brk = S.brk && Lv >= 2, sweep = (0.55 + 0.6 * ((bar + 1) / 4) ** 2) * (Lv >= 4 ? 1.25 : 1);
      if (bar === 0 && row === 0) { if (drLast === 'C' && Lv >= 2) { hit(t, 'boom', 0.6, { rev: 0.3 }); hit(t, 'ohat', 0.25, { rev: 0.3 }); drop(t, 0.3); }
        drLast = S === this.sec.C ? 'C' : 'x'; }
      // the beat
      if (!brk) {
        if (beat) { hit(t, 'kick', 0.62); pump(t, 0.6, 0.2); }
        if (Lv >= 2) { if (DR_BREAK.k.includes(row) && !beat) hit(t, 'kick', 0.55);
          if (DR_BREAK.s.includes(row)) hit(t, 'snare', 0.42, { rev: 0.15 });
          if (DR_BREAK.g.includes(row)) hit(t, 'snare', 0.08, { pan: -0.15 }); }
        if (Lv >= 3) { if (row === 4 || row === 12) hit(t, 'clap', 0.3, { rev: 0.25 }); if (row % 4 === 2) hit(t, 'ohat', 0.07, { pan: 0.25 }); hit(t + R * 0.5, 'shaker', 0.04, { pan: -0.35 }); }
      }
      hit(t, 'hat', row % 4 === 2 ? 0.12 : 0.05, { pan: 0.35 });
      // the gallop and the drone
      if (!brk && DR_GALLOP.includes(row)) note(t, c.bass + 12 + (row === 14 && bar === 3 ? 1 : 0), 0.85 * R, PR.reese, { v: beat ? 1 : 0.75, pump: true });
      if (row === 0 && bar % 2 === 0) note(t, [c.bass + 24, c.bass + 31], 30 * R, PR.drone, { v: brk ? 1 : 0.7, pump: !brk });
      // the acid line
      { const m = c.bass + 24 + DR_ACID[row] + (Lv >= 3 && DR_ACC[row] ? 12 : 0);
        note(t, m, 0.9 * R, PR.acid, { v: (DR_ACC[row] ? 1 : 0.6) * (Lv >= 3 ? 1.2 : 1) * (brk ? 0.7 : 1), bright: brk ? 0.3 + bar * 0.2 : sweep, pan: 0.4 * Math.sin(bar + row * 0.5) }); }
      // stabs: low, close, detuned
      if (Lv >= 2 && !brk && (row === 3 || row === 6 || row === 11 || (Lv >= 3 && row === 14)))
        note(t, c.stab, 1.1 * R, PR.stab, { v: 1, pump: true, bright: sweep });
      // the hook, in her rage
      if (Lv >= 3 && S.riff) for (const [m, len] of at(DR_RIFF, bar, row)) note(t, m - 12, len * R * 0.9, PR.riff, { v: 1.1, pump: true, bright: sweep });
      // the siren, in the lights
      if (Lv >= 4 && (row === 0 || row === 8)) { const m = DR_SIREN[bar][row >> 3];
        note(t, m, 7.6 * R, PR.siren, { glide: drPrev ? [drPrev, 0.18] : null }); drPrev = m; }   // (its octave below in the voice)
      // into the phrase: a fill; in the breakdown a riser and a roll
      if (!brk && bar === 3 && row >= 12 && Lv >= 2) hit(t, 'snare', 0.1 + (row - 12) * 0.07, { rate: 0.95 + (row - 12) * 0.05 });
      if (brk && bar === 0 && row === 0) riser(t, 64 * R, 0.18, 200, 9000);
      if (brk && bar >= 2) { const k = ((bar - 2) * 16 + row) / 32, step = bar === 3 ? 1 : 2;
        if (row % step === 0) hit(t, 'snare', 0.05 + k * 0.35, { rate: 0.9 + k * 0.3 });
        if (bar === 3 && row === 15) hit(t, 'swell', 0.25, { rate: 2 }); }
    },
  });

  // ═══ THE WHITE THEME (the owner's: "Something new. Something that changes the music from here on"). Her tune with
  // the colour drained: the title theme's tune at half pace, every third bleached to a fourth, over open fifths, no
  // thirds anywhere; vast and cold. It grows as she drains (SND.white): 0, under the water, glass alone over a low
  // drone, muffled; 1, in air, clear: open-fifth pads and a soft choir, the tune on a breathy lead; 2, at the mural:
  // the whole of it, the brass under the tune, strings over it, a slow heartbeat, a distant impact. Its last D held
  // until it's gone ═══
  song('white', {
    bpm: 72, room: 'vast', fb: 0.45, trim: () => [0.53, 0.53, 0.49][ST.WHM.stage] || 0.5,
    sec: { W1: { ch: ['D5', 'B5', 'G5', 'A4'], lead: WH_A }, W2: { ch: ['D5', 'G5', 'D5', 'A4'], lead: WH_B } },
    order: ['W1', 'W2'],
    row(t, S, bar, row) {
      const R = 60 / 72 / 4, c = WHC[S.ch[bar]], st = ST.WHM.stage;
      if (row === 0) murkTo(st ? 20000 : 900, t, st ? 1.2 : 0.3);                                           // under the water, then the air
      if (row === 0) { note(t, c.bass, 15.5 * R, PR.sub, { v: 0.8 }); note(t, [c.bass + 12, c.bass + 19], 16 * R, PR.drone, { v: 0.5 }); }
      if (row % 4 === 0 || (st === 0 && row % 2 === 0)) { const k = (bar * 4 + (row >> 2)) % c.arp.length;      // glass: cold, slow, falling
        note(t, c.arp[c.arp.length - 1 - k] + 12, 4 * R, PR.glass, { v: st === 0 ? 0.75 : 0.5, pan: -0.6 + (row / 16) * 1.2 }); }
      if (st >= 1 && row === 0) { note(t, c.pad.map(m => m + 12), 16 * R, PR.pad, { v: 0.55, bright: 0.8 }); note(t, c.pad.map(m => m + 12), 16 * R, PR.choir, { v: 0.3 }); }
      if (st >= 2 && (row === 0 || row === 6)) hit(t, 'heart', row ? 0.3 : 0.5, { rev: 0.25 });             // a heartbeat, slow
      if (st >= 2 && bar === 0 && row === 0 && S.lead === WH_A) hit(t, 'boom', 0.2, { rev: 0.7 });
      for (const [m, len] of at(S.lead, bar, row)) { const d = len * R * 0.98;
        if (st === 0) note(t, m, d, PR.bell, { v: 0.9, pan: 0.2 });
        else { note(t, m, d, PR.lead, { v: st >= 2 ? 1.1 : 0.9, del: 0.35, pan: 0.15 }); }
        if (st >= 2) { note(t, m - 12, d, PR.brass, { v: 0.85, bright: 0.7, pan: -0.25 }); note(t, m + 12, d, PR.str, { v: 0.3, pan: 0.4 }); } }
    },
  });

  // ═══ THE WRECK (its song is still called 'shanty'; the owner's, 2026-12-14: "I was wrong about the shanty and the
  // jig... more spacious atmosphere, keep the basic caribbean vibes but add a dark twist"). A dark habanera: D minor at
  // 70 with its Phrygian shadow (E flat over the D) and the harmonic minor's A7 flat 9; lots of air. A low drone
  // always; a soft steel pan calls her tune's opening (A, D, F) and finds E flat where the E was, its notes repeating
  // through a long ping-pong echo into a vast room; in the gaps an answer from far off (a dark bell, a low hummed voice:
  // the crew), never close; creaking timbers; a ship's horn far off; dissonant string swells (D against E flat, A
  // against B flat) into each phrase's end. By chapter (SND.shanty): 0, the drone, the far call and its answer, as if
  // the ship sang; 1, a soft bass on the habanera's first beats, a dark pad, a hummed answer, a slow drum far down;
  // 2, a choir's shadow over the pad. Across the Tops (SND.pirate, 0 to 1, his progress) the Caribbean rhythm section
  // comes in a layer at a time, sparse and soft: a shaker; the full habanera bass and congas; a marimba's tresillo
  // off the beat; claves (3-2) and a deep drum; a low steel pan's counter-line; whole at the breach. Never cheery: the
  // call stays dark over it all.
  // Inside the hull (SND.shanty's muffle): all of it through the timbers (lowpassed), the call an octave down; the
  // crew's answer louder the nearer he is to them (crew, 0 to 1), and close (past the timbers) when near.
  // When the grey theme is asked for (SND.grey) the Wreck plays nothing new: its echoes ring out and at the next bar
  // line the grey theme takes over (game/audio.js) ═══
  song('shanty', {
    bpm: 70, room: 'vast', fb: 0.55, dly: 0.75, trim: () => ([0.62, 0.56, 0.52][ST.SHM.stage] || 0.55) * (1 - 0.2 * (ST.SHM.pirate || 0)) * (ST.SHM.muffle ? 0.75 : 1),
    sec: { A: { ch: ['Dm', 'Eb/D', 'Dm', 'A7b9'], lead: WK_CA, far: WK_FA, creak: true }, B: { ch: ['Bbmaj7', 'Gm', 'Eb/D', 'A7b9'], lead: WK_CB, far: WK_FB },
      C: { ch: ['Dm', 'Eb/D', 'Dm', 'Eb/D'], far: WK_FC, horn: true, creak: true } },
    order: ['A', 'B', 'A', 'C'],
    row(t, S, bar, row) {
      if (ST.GRM.on) return;                                                                            // (giving way to the grey theme)
      const R = 60 / 70 / 4, c = WKC[S.ch[bar]], H = ST.SHM, st = H.stage, k = H.pirate || 0, mu = H.muffle || 0;
      const rp = (a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));                              // a layer's share
      const w = 6 * Math.sin(t * 0.5) + 3 * Math.sin(t * 1.7);                                          // (a little wavering, in cents)
      const cr = mu ? 0.5 + 1.3 * (H.crew || 0) : 1, lo = mu ? -12 : 0, rv = mu ? 0.75 : 1;            // (inside the hull)
      if (row === 0) murkTo(mu ? 650 : 20000, t, 0.4);
      // the deep: a drone on D always, the root under it, the pad from the Shrouds, a choir's shadow from stage 2
      if (row === 0 && bar % 2 === 0) note(t, [38, 45], 32 * R, PR.drone, { v: 0.6, cents: w });
      if (row === 0) note(t, c.bass, 15 * R, PR.sub, { v: st ? 0.7 : 0.5 });
      if (row === 0 && st >= 1) note(t, c.pad, 16 * R, PR.warm, { v: 0.5, bright: 0.55, cents: w });
      if (row === 0 && st >= 2) note(t + 0.1, c.pad.map(m => m + 12), 16 * R, PR.choir, { v: 0.2, rev: 0.85, cents: w });
      // the timbers, the horn, the swells
      if (S.creak && row === 4 && (bar === 1 || bar === 3)) hit(t, 'creak', 0.25, { rate: 0.7 + bar * 0.05, pan: bar === 1 ? -0.7 : 0.7, rev: 0.8 });
      if (S.horn && bar === 0 && row === 0) note(t, 38, 24 * R, PR.brass, { v: 0.55, bright: 0.3, rev: 0.95, cents: w });   // a ship's horn, far off
      if (bar === 3 && row === 4) note(t, S.ch[3] === 'A7b9' ? [69, 70] : [62, 63, 69], 12 * R, PR.str, { v: 0.32, rev: 0.8, cents: w, pan: 0.2 });   // a dissonant swell
      if (bar === 3 && row === 8) hit(t, 'swell', 0.08 * rv, { rate: 2.5 / (8 * R), rev: 0.6 });
      // the bass: the habanera's first beats from the Shrouds (rows 0 and 6); its whole as the rhythm comes (8, 12)
      if (st >= 1 && row === 0) note(t, c.bass + 12, 5 * R, PR.bass, { v: 0.55, bright: 0.5 });
      if (st >= 1 && row === 6) note(t, c.bass + 12, 2 * R, PR.bass, { v: 0.35, bright: 0.5 });
      const hv = rp(0.2, 0.45);
      if (hv && row === 8) note(t, c.bass + 19, 3 * R, PR.bass, { v: 0.5 * hv, bright: 0.5 });
      if (hv && row === 12) note(t, c.bass + 12, 3 * R, PR.bass, { v: 0.45 * hv, bright: 0.5 });
      if (st >= 1 && row === 0 && bar % 2 === 0) hit(t, 'tom', 0.16, { rate: 0.55, rev: 0.7 });         // a slow drum, far down
      // the call: the steel pan, its echoes (a breathy shadow under it from the Shrouds)
      for (const [m, len] of at(S.lead || [[], [], [], []], bar, row)) { const d = len * R * 0.95;
        note(t, m + lo, d, PR.tank, { v: (st ? 1 : 0.85) * rv, cents: w, pan: 0.2, rev: st ? 0.6 : 0.85 });
        if (st >= 1) note(t, m - 12 + lo, d, PR.thin, { v: 0.35 * rv, cents: w, pan: -0.2, del: 0.2 }); }
      // the answer, from far off: a dark bell across the water, and (from the Shrouds) the crew humming it low
      for (const [m, len] of at(S.far, bar, row)) { const d = len * R * 0.95, side = bar % 2 ? -0.8 : 0.8;
        note(t, m + 12, d, PR.bell, { v: 0.55 * rv, bright: 0.3, rev: 1, del: 0.5, pan: side, cents: w - 8 });
        if (st >= 1) note(t, m - 12, d, PR.choirO, { v: Math.min(1.2, 0.6 * cr), cents: w - 6, pan: -side * 0.5, rev: 0.8, close: mu && (H.crew || 0) > 0.5 }); }
      if (k <= 0.05) return;
      // ── the Caribbean rhythm section, a layer at a time across the Tops (soft: through the timbers in the Hull) ──
      const jm = mu ? 0.7 : 1;
      const sv = jm * rp(0.05, 0.3);                                                                    // a shaker on the off-beats
      if (sv && row % 4 === 2) hit(t, 'shaker', 0.08 * sv * (row === 6 || row === 14 ? 1 : 0.6), { pan: 0.5, rev: 0.4 });
      const gv = jm * rp(0.25, 0.5);                                                                    // congas
      if (gv) { const cg = { 6: 2.3, 7: 2.8, 12: 2.3, 14: 2.8 }[row]; if (cg && !(row === 7 && bar % 2)) hit(t, 'tom', 0.2 * gv * (row === 7 ? 0.6 : 1), { rate: cg, pan: -0.45, rev: 0.4 }); }
      const mv = jm * rp(0.45, 0.7);                                                                    // the marimba, off the beat
      if (mv && (row === 3 || row === 6 || row === 11)) note(t, c.arp[(row + bar) % c.arp.length] + (row === 11 ? 12 : 0), 2 * R, PR.marimba, { v: 0.5 * mv, pan: -0.5 + (row / 16), rev: 0.5, del: 0.3 });
      const kv = jm * rp(0.65, 0.9);                                                                    // claves (3-2) and a deep drum
      if (kv && (bar % 2 === 0 ? [0, 6, 12] : [4, 8]).includes(row)) note(t, 91, 0.3 * R, PR.block, { v: 0.7 * kv, pan: 0.55 });
      if (kv && (row === 0 || row === 10)) hit(t, 'tom', (row ? 0.18 : 0.26) * kv, { rate: 0.8, rev: 0.5 });
      const pv = jm * rp(0.85, 1);                                                                      // a low steel pan's counter-line
      if (pv && (row === 2 || row === 10) && !(S.lead && at(S.lead, bar, row).length)) note(t, c.arp[(bar + row / 2) % c.arp.length] - 12 + lo, 4 * R, PR.tank, { v: 0.55 * pv, pan: -0.35, cents: w });
    },
  });

  // ═══ THE GREY THEME (the owner's, 2026-12-14: "once the pearl is collected... a minor key version of the white
  // theme. It's sad, it's slow. It's Jelly drawing her last breath"). The white theme's tune in D minor (GR_A: its
  // fourths fallen to minor thirds, the first game's own tune at last) at 52, over the white theme's chords made minor
  // (D minor, B flat, G minor, A); its fragment sighing down a half step (B flat to A) and sinking to F; the tune again
  // with fewer notes and its last E left hanging, never home to D; then a long breath and nothing. A thread of a voice
  // (a breathy sine, slow to speak, each phrase fading as it goes, its echo carrying), a thin pad, cold glass falling,
  // a faint heartbeat that thins section by section and stops. Played from the pearl to the Wreck's end (SND.grey) ═══
  song('grey', {
    bpm: 52, room: 'vast', fb: 0.5, trim: 0.43,
    sec: { A: { ch: ['Dm', 'Bb', 'Gm', 'A'], lead: GR_A, beat: [0, 6] }, B: { ch: ['Gm', 'Bb', 'Dm/F', 'Asus'], lead: GR_B, beat: [0] },
      C: { ch: ['Dm', 'Bb', 'Gm', 'Asus'], lead: GR_C, beat: [0], thin: true }, end: { ch: ['Dm', 'Dm', 'Bb', 'Asus'], breath: true } },
    order: ['A', 'B', 'C', 'end'],
    row(t, S, bar, row) {
      const R = 60 / 52 / 4, c = GRC[S.ch[bar]], lost = ST.LCM.lost, thin = 1 - 0.14 * lost;    // (the Lost City: a voice less with each power lost)
      if (row === 0) { note(t, c.bass, 15.5 * R, PR.sub, { v: S.breath ? 0.4 : 0.6 });
        note(t, c.pad, 16 * R, PR.warm, { v: (S.breath ? 0.3 : 0.45) * thin, bright: 0.45 - 0.05 * lost }); }
      if (row === 0 && bar % 2 === 0) note(t, [38, 45], 32 * R, PR.drone, { v: 0.35 });
      if (row === 0 && bar % 2 === 1 && ST.LCM.hum > 0) note(t, [40, 47, 52], 32 * R, PR.drone, { v: 0.28 * ST.LCM.hum, pan: -0.3 });   // the city's hum: E and B, not her key
      if (row % 8 === 4 && !(S.breath && bar === 3) && !(lost >= 1 && row === 4 && bar % 2)) { const k = (bar * 2 + (row >> 3)) % c.arp.length;   // glass: cold, slow, falling
        note(t, c.arp[c.arp.length - 1 - k] + 12, 6 * R, PR.glass, { v: S.breath ? 0.3 : 0.4, pan: -0.6 + (bar / 3) * 1.2 }); }
      if (S.beat && S.beat.includes(row) && !(S.thin && bar % 2)) hit(t, 'heart', (row ? 0.14 : 0.24) * (S.thin ? 0.7 : 1), { rev: 0.4 });   // her heart, thinning
      if (S.breath && bar === 0 && row === 2) hit(t, 'breath', 0.07, { rate: 0.5, rev: 0.9 });       // a last breath
      if (S.breath && bar === 2 && row === 0) note(t, 81, 12 * R, PR.glass, { v: 0.3, rev: 0.9, pan: 0.5 });   // her call's first note, unanswered
      if (S.lead) for (const [m, len] of at(S.lead, bar, row)) { const d = len * R * 0.98, fade = 1 - 0.3 * (row / 16) - (bar === 3 ? 0.15 : 0);   // (each phrase fading as it goes)
        note(t, m, d, PR.thin, { v: (S.thin ? 0.85 : 1) * fade, pan: 0.1 });
        if (row === 0 && !S.thin) note(t, m + 12, d, PR.glass, { v: 0.18, pan: -0.4 }); }
    },
  });

  // ═══ THE BLACK THEME (the owner's, 2026-12-15: "the darkest variation on the White / Grey theme so far. Something
  // slow, something sad, something that should make me cry"). The Terraces, chapter 4, with her spent and black on his
  // pack; and on, under the white, at its end. The grey theme's D minor at 44, with nothing of the city's in it: no hum,
  // no box, no heart. A piano alone, far off, over a lament bass falling by steps, D C B flat A, as it will every bar;
  // the first game's tune on it, slower than it has ever been. A: the piano alone, the tune's first phrase. B: the whole
  // tune, strings under it. C: a choir; the tune's last phrase, and its E, left hanging as ever, but over D major: the
  // white theme's key, the light, once; then gone. End: the piano alone again, a few notes of it, and one heartbeat,
  // faint, under its last E; and round again ═══
  const BKC = {
    Dm:      { pad: [50, 57, 62, 65], bass: 38 },
    'Dm/C':  { pad: [48, 57, 62, 65], bass: 36 },
    'Gm/Bb': { pad: [46, 55, 58, 62], bass: 34 },
    Bbmaj7:  { pad: [46, 53, 57, 62], bass: 34 },
    Gm:      { pad: [43, 50, 55, 58], bass: 31 },
    A:       { pad: [45, 52, 57, 61], bass: 33 },
    D:       { pad: [50, 57, 62, 66], bass: 38 },                                                // (the white's: once)
    Dm9:     { pad: [50, 57, 64, 65], bass: 38 },
  };
  const BK_A = [[[69,8],[74,8]], [[77,12],[76,4]], [[74,8],[72,4],[70,4]], [[69,16]]];               // A, D; F, E; D, C, B flat; A
  const BK_END = [[[69,8],[0,8]], [[72,8],[70,8]], [[69,12],[0,4]], [[64,16]]];                     // A; C, B flat; A; E, hanging
  song('black', {
    bpm: 44, room: 'vast', fb: 0.45, trim: 0.6,                                                // (about 1.5 dB under the grey theme's: hushed)
    sec: { A: { ch: ['Dm', 'Dm/C', 'Bbmaj7', 'A'], lead: BK_A, alone: true }, B: { ch: ['Dm', 'Dm/C', 'Gm/Bb', 'A'], lead: GR_A, str: true },
      C: { ch: ['Bbmaj7', 'Gm', 'Gm/Bb', 'D'], lead: GR_C, str: true, choir: true }, end: { ch: ['Dm', 'Dm/C', 'Bbmaj7', 'Dm9'], lead: BK_END, alone: true, last: true } },
    order: ['A', 'B', 'C', 'end'],
    row(t, S, bar, row) {
      const R = 60 / 44 / 4, c = BKC[S.ch[bar]], hush = S.last && bar === 3;
      if (row === 0) note(t, c.bass, 15.5 * R, PR.sub, { v: S.alone ? 0.42 : 0.55 });                            // the lament: falling
      if (row === 0) note(t, c.bass + 12, 6 * R, PR.keys, { v: 0.55, pan: -0.2, rev: 0.7 });                     // (the piano's left hand)
      if ((row === 4 || row === 8 || (row === 12 && !S.alone)) && !hush) {                                       //  and its chord, broken, slow
        const k = row / 4 - 1; note(t, c.pad[1 + k % (c.pad.length - 1)], 8 * R, PR.keys, { v: 0.32, pan: -0.1 + k * 0.1, rev: 0.7 }); }
      if (S.str && row === 0) { note(t, c.pad, 16 * R, PR.str, { v: S.choir ? 0.4 : 0.32, bright: 0.35 });      // strings, low and dark
        note(t, c.bass + 12, 16 * R, PR.str, { v: 0.3, pan: -0.4, bright: 0.3 }); }                              //  (a cello on the bass)
      if (S.choir && row === 0) note(t, c.pad.slice(1).map(m => m + 12), 16 * R, PR.choirO, { v: bar === 3 ? 0.5 : 0.34, pan: 0.3 });   // a choir
      if (S.choir && bar === 3 && row === 0) hit(t, 'swell', 0.07, { rate: 0.6, rev: 0.95 });                    //  (the light: once)
      if (S.lead) for (const [m, len] of at(S.lead, bar, row)) { const d = len * R * 0.98;                      // the tune, on the piano
        note(t, m, Math.max(d, 4 * R), PR.keys, { v: S.alone ? 0.85 : 0.8, pan: 0.15, rev: 0.6 });
        if (S.str) note(t, m - 12, d, PR.str, { v: 0.22, pan: 0.35, bright: 0.4 });                              //  (and under it, the strings)
        if (S.choir && bar === 3) note(t, m + 12, d, PR.glass, { v: 0.16, pan: -0.5, rev: 0.9 }); }
      if (S.last && bar === 2 && row === 8) hit(t, 'heart', 0.12, { rev: 0.7 });                               // one heartbeat, faint
    },
  });

  // ═══ THE GARDEN (DESIGN.md section 9; music by subtraction). `garden`: the white itself, barely there: a high open
  // fifth (A and E, no third: the white theme's colourlessness) breathing slowly, and now and then one glass note, D, A
  // or E, as a mote rises past. His steps and his breath are the level's. `flower`: the flower's theme, about ten
  // seconds from the pick to the mural: the Landing's tune, high and light, on bell, glass and harp; no beat, no bass,
  // no brass, no choir (those are the Gold theme's). Its major thirds are the first since the kelp: its colour. It ends
  // unresolved on E over D (the Landing's own second chord, the E the Black Theme left hanging), and holds there, a
  // pad, if he dawdles, until the flower is in the mural. `hush`: nothing at all ═══
  const GD_GLASS = [74, 81, 76, 86, 88, 81];
  song('garden', {
    bpm: 40, room: 'vast', fb: 0.5, trim: 0.69,
    sec: { A: { ch: ['Dmaj7', 'Dmaj7', 'Dmaj7', 'Dmaj7'] } }, order: ['A'],
    row(t, S, bar, row) {
      const R = 60 / 40 / 4;
      if (row === 0 && bar % 2 === 0) note(t, [69, 76], 31 * R, PR.thin, { v: 0.32, pan: bar ? 0.2 : -0.2, rev: 0.8 });   // the white: A and E, open
      if (row === 8 && bar % 2 === 1) note(t, [81], 14 * R, PR.thin, { v: 0.12, pan: 0.4, rev: 0.9 });
      if ((row === 5 || row === 13) && Math.random() < 0.28) note(t, GD_GLASS[(Math.random() * GD_GLASS.length) | 0], 6 * R, PR.glass, { v: 0.22, pan: Math.random() * 1.4 - 0.7, rev: 0.9 });
    },
  });
  const FLOWER = {
    bpm: 84, room: 'hall', fb: 0.45, trim: 1.0,
    sec: { A: { ch: ['Dmaj7', 'E/D', 'Bm7', 'E/D'], lead: SHM_A }, hold: { ch: ['E/D', 'E/D', 'E/D', 'E/D'] } },
    order: ['A', 'hold', 'hold', 'hold', 'hold', 'hold', 'hold', 'hold', 'hold'],   // (in the level: the theme once, then held to the mural)
    row(t, S, bar, row) {
      const R = 60 / 84 / 4, c = CH[S.ch[bar]];
      if (S.lead) {
        if (row === 0) note(t, c.pad.map(m => m + 12), 16 * R, PR.str, { v: 0.2, bright: 0.6 });                    // light strings, high
        if (row % 2 === 0) note(t, c.arp[SH_ARP[(row / 2) % 8]] + 12, 1.6 * R, PR.pluck, { v: row % 8 === 0 ? 0.55 : 0.38, pan: -0.45 + (row % 8) / 9 });   // the harp
        for (const [m, len] of at(S.lead, bar, row)) { note(t, m + 12, len * R * 0.95, PR.bell, { v: 0.85, pan: 0.15 });   // the tune: bell,
          note(t, m + 12, len * R * 0.95, PR.glass, { v: 0.32, pan: -0.25 }); }                                     //  and glass under it
        if (bar === 3 && row === 0) note(t, c.pad.map(m => m + 12), 16 * R, PR.warm, { v: 0.3 });                   // (and it hangs)
      } else if (row === 0 && bar === 0) note(t, c.pad.map(m => m + 12), 64 * R, PR.warm, { v: 0.22 });           // held: E over D, unresolved
    },
  };
  song('flower', FLOWER);
  song('flowerjb', { ...FLOWER, order: ['A', 'hold'] });                        // the jukebox's: the theme and one held phrase, again

  song('hush', { bpm: 60, sec: { A: { ch: ['Dmaj7', 'Dmaj7', 'Dmaj7', 'Dmaj7'] } }, order: ['A'], row() {} });

  // ═══ THE POOL, the Stair in the code (the owner's: nothing but the stair, the white and the light). Almost nothing: the light's pulse, a
  // low D and A held so softly it is more felt than heard, swelling as the light breathes; now and then one high
  // glass note, as far off as the light. The old voice silent. Under the water, 'hush' ═══
  song('stair', {
    bpm: 40, room: 'vast', fb: 0.5, trim: 1.69,
    sec: { A: { ch: ['Dmaj7', 'Dmaj7', 'Dmaj7', 'Dmaj7'] } }, order: ['A'],
    row(t, S, bar, row) {
      const R = 60 / 40 / 4;
      if (row === 0 && bar % 2 === 0) note(t, [50, 57], 31 * R, PR.warm, { v: 0.26, rev: 0.7 });                   // the light's breath: D and A, low
      if (row === 0 && bar % 2 === 1) note(t, [62, 69], 15 * R, PR.choir, { v: 0.1, rev: 0.9 });
      if (row === 8 && bar === 3) note(t, [86], 8 * R, PR.glass, { v: 0.18, pan: 0.4, rev: 0.95 });            // one note, far off
    },
  });

  // ═══ THE GOLD THEME (DESIGN.md section 9, point 5: her tune in full colour at last). The white theme's source,
  // HOMEBOUND's tune turned major (TT_A), its thirds back, at full pace: first the rising (the chords the white theme
  // drained, D, B minor, G, A, whole again, a choir swelling, no tune yet); then the tune on brass and strings in
  // octaves with the choir over a half-time beat; its answer climbing to the high B and home on D; and the Shallows'
  // tune, home, quietly. The music's arc completes: white, grey, black, gold ═══
  song('gold', {
    bpm: 92, room: 'hall', fb: 0.4, trim: 0.5,
    sec: { rise: { ch: ['D', 'Bm7', 'Gmaj7', 'A'], swell: true }, tune: { ch: ['D', 'Bm7', 'Gmaj7', 'A'], lead: TT_A, full: true },
      answer: { ch: ['Gmaj7', 'A', 'Bm7', 'D'], lead: TT_B, full: true, sparkle: true }, home: { ch: ['Dmaj7', 'E/D', 'Gmaj7', 'Dmaj7'], lead: TT_HOME, home: true } },
    order: ['rise', 'tune', 'answer', 'home'],
    row(t, S, bar, row) {
      const R = 60 / 92 / 4, c = CH[S.ch[bar]];
      if (row === 0) {                                                                                       // the harmony: the thirds back
        note(t, c.pad, 16 * R, S.full ? PR.pad : PR.warm, { v: S.swell ? 0.6 + bar * 0.12 : S.full ? 1 : 0.7, pump: S.full });
        note(t, c.pad.map(m => m + 12), 16 * R, PR.choir, { v: S.swell ? 0.25 + bar * 0.12 : S.home ? 0.25 : 0.55 });
        if (S.full) note(t, c.pad.map(m => m + 12), 16 * R, PR.str, { v: 0.5 });
        note(t, c.bass, 15.5 * R, PR.sub, { v: S.swell ? 0.5 + bar * 0.1 : 0.9 });
      }
      if (S.swell && bar === 3 && row === 0) riser(t, 16 * R, 0.14);
      if ((S.swell || S.home) && row % 2 === 0) note(t, c.arp[SH_ARP[row / 2]] + 12, 0.9 * R, PR.pluck, { v: S.swell ? 0.3 + bar * 0.1 : 0.55, pan: -0.4 + (row % 8) / 10 });
      if (S.full) { note(t, c.arp[(row * 3 + bar) % c.arp.length] + 12, 0.8 * R, PR.pluck, { v: row % 4 === 0 ? 0.7 : 0.4, pan: Math.sin(row * 0.8) * 0.6, pump: true });
        if (row % 4 === 2) note(t, c.bass + 12, 1.5 * R, PR.bass, { v: 0.45, pump: true });
        if (bar === 0 && row === 0) { hit(t, 'boom', 0.5, { rev: 0.5 }); hit(t, 'ohat', 0.16, { rev: 0.5 }); }
        if (row === 0 || row === 10) { hit(t, 'kick', 0.5); pump(t, 0.45, 0.3); }
        if (row === 8) hit(t, 'snare', 0.28, { rev: 0.4 });
        if (row % 4 === 2) hit(t, 'hat', 0.05, { pan: 0.3 });
        if (bar === 3 && row >= 12) hit(t, 'tom', 0.2 + (row - 12) * 0.06, { rate: 1.3 - (row - 12) * 0.12, rev: 0.3 }); }
      if (S.sparkle && row % 2 === 1) note(t, c.arp[(bar * 8 + row) % c.arp.length] + 24, 2 * R, PR.glass, { v: 0.32, pan: -0.6 + (row % 8) / 6 });
      for (const [m, len] of at(S.lead || [[], [], [], []], bar, row)) { const d = len * R * 0.95;            // the tune: brass, strings an octave up, the choir
        if (S.home) { note(t, m, d, PR.bell, { v: 0.8, pan: 0.15 }); continue; }
        note(t, m, d, PR.brass, { v: 0.95, bright: 0.8, pan: -0.15 }); note(t, m + 12, d, PR.str, { v: 0.45, pan: 0.3 }); note(t, m, d, PR.choir, { v: 0.3 }); }
    },
  });

  // ═══ THE HOMECOMING (DESIGN.md section 9, "The homecoming"). Two songs. 'homecoming': the door and the goodbye, gently:
  // the gold theme's home chords at half its pace, a harp, her tune (TT_HOME) on glass, far off, over a low D; no beat.
  // 'home': the last shot, after her ping: the tune once more, on bell and choir, resolving home on D; then held, a D
  // and an A and a high glass note, for as long as the title stays over her ═══
  const HOMEC = { sec: { A: { ch: ['Dmaj7', 'E/D', 'Gmaj7', 'Dmaj7'] }, B: { ch: ['Dmaj7', 'E/D', 'Gmaj7', 'Dmaj7'], lead: TT_HOME } } };
  song('homecoming', {
    bpm: 60, room: 'hall', fb: 0.45, trim: 0.4, ...HOMEC, order: ['A', 'B'],
    row(t, S, bar, row) {
      const R = 60 / 60 / 4, c = CH[S.ch[bar]];
      if (row === 0) { note(t, c.pad, 16 * R, PR.warm, { v: 0.5, rev: 0.6 }); note(t, c.bass, 15.5 * R, PR.sub, { v: 0.5 }); }
      if (row % 2 === 0) note(t, c.arp[SH_ARP[row / 2]] + 12, 1.8 * R, PR.pluck, { v: 0.32, pan: -0.5 + (row % 8) / 8, rev: 0.5 });
      for (const [m, len] of at(S.lead || [[], [], [], []], bar, row)) note(t, m + 12, len * R * 0.95, PR.glass, { v: 0.4, pan: 0.2, rev: 0.7 });
    },
  });
  song('home', {
    bpm: 66, room: 'vast', fb: 0.5, trim: 0.45,
    sec: { home: { ch: ['Dmaj7', 'E/D', 'Gmaj7', 'D'], lead: TT_HOME, tune: true }, rest: { ch: ['D', 'D', 'D', 'D'] } },
    order: ['home', 'rest', 'rest', 'rest', 'rest', 'rest', 'rest', 'rest'],
    row(t, S, bar, row) {
      const R = 60 / 66 / 4, c = CH[S.ch[bar]];
      if (row === 0 && S.tune) { note(t, c.pad, 16 * R, PR.pad, { v: 0.75 }); note(t, c.pad.map(m => m + 12), 16 * R, PR.choir, { v: 0.35 }); note(t, c.bass, 15.5 * R, PR.sub, { v: 0.8 }); }
      if (S.tune && row % 2 === 0) note(t, c.arp[SH_ARP[row / 2]] + 12, 1.2 * R, PR.pluck, { v: 0.4, pan: -0.4 + (row % 8) / 10 });
      for (const [m, len] of at(S.lead || [[], [], [], []], bar, row)) { const d = len * R * 0.95; note(t, m, d, PR.bell, { v: 0.85, pan: 0.1 }); note(t, m, d, PR.choir, { v: 0.3 }); }
      if (!S.tune && row === 0 && bar % 2 === 0) note(t, [50, 57, 62], 31 * R, PR.warm, { v: 0.32, rev: 0.8 });   // home: held
      if (!S.tune && row === 8 && bar === 1) note(t, [86], 10 * R, PR.glass, { v: 0.16, pan: -0.3, rev: 0.95 });
    },
  });

  // ═══ THE LOST CITY (the owner's, 2026-12-14: "haunting, lilting, ghost-like, creepy"). The city's own key, E (its
  // hum's E and B, against her D), in a lilting 6/8 at 66 (twelve rows a bar): an old music box turning a lullaby over a
  // pedal E, its notes a little out of true and wandering further as it goes; the Phrygian F over the E (their dark),
  // a tritone (B flat) where a lullaby would rest; a ghost of a voice, far off, wordless; long breaths of air rising;
  // and her heart, faint, under it. A: the box alone over the hum. B: its lullaby. C: the lullaby answered, sinking by
  // half steps. D: the ghost (the box out of tune, the voice, a swell). B again, and E: the box winding down. With each
  // power she loses (SND.lostCity) a voice of it goes. With the scuttlers on screen (SND.lostCityThreat), tension under it. Takes
  // over from the grey theme as the passage's runes wake ═══
  const LCC = {
    Em9:    { pad: [52, 59, 62, 66], arp: [64, 67, 71, 74, 78], bass: 40 },
    'F/E':  { pad: [53, 57, 60, 64], arp: [65, 69, 72, 76, 77], bass: 40 },
    Cmaj7:  { pad: [48, 55, 59, 64], arp: [60, 64, 67, 71, 76], bass: 36 },
    Am6:    { pad: [45, 52, 57, 60, 66], arp: [57, 60, 64, 66, 69], bass: 33 },
    B7b9:   { pad: [47, 51, 54, 57, 60], arp: [59, 63, 66, 69, 72], bass: 35 },
    'G#o7': { pad: [44, 50, 53, 59], arp: [56, 59, 62, 65, 68], bass: 40 },
  };
  const LC_A = [[[71,4],[76,2],[79,4],[78,2]], [[76,6],[74,2],[71,4]], [[72,4],[76,2],[81,4],[79,2]], [[78,8],[0,4]]];   // the lullaby
  const LC_B = [[[79,4],[77,2],[76,4],[75,2]], [[76,6],[71,6]], [[72,4],[71,2],[70,4],[71,2]], [[64,10],[0,2]]];          // answered: F, D sharp, B flat
  const LC_C = [[[83,12]], [[82,6],[0,6]], [[79,4],[78,2],[77,6]], [[76,12]]];                                             // the ghost's: B, B flat; G, F sharp, F; E
  const LC_BOX = [0, 2, 4, 3, 1, 2];                                                                                       // the box's figure, an eighth a step
  song('city', {
    bpm: 66, rows: 12, room: 'vast', fb: 0.5, trim: 0.55,
    sec: { A: { ch: ['Em9', 'F/E', 'Em9', 'F/E'], intro: true }, B: { ch: ['Em9', 'Cmaj7', 'Am6', 'B7b9'], lead: LC_A },
      C: { ch: ['Cmaj7', 'F/E', 'Em9', 'B7b9'], lead: LC_B }, D: { ch: ['F/E', 'G#o7', 'F/E', 'Em9'], lead: LC_C, ghost: true },
      E: { ch: ['Em9', 'F/E', 'Em9', 'Em9'], wind: true } },
    order: ['A', 'B', 'C', 'D', 'B', 'E'],
    row(t, S, bar, row) {
      const R = 60 / 66 / 4, c = LCC[S.ch[bar]], lost = ST.LCM.lost, keep = k => lost < k;           // (a voice less with each power lost)
      const sour = (S.ghost ? 22 : 7) + 4 * lost, cents = () => (Math.random() * 2 - 1) * sour;      // the box, out of true
      if (row === 0) { note(t, c.bass, 11.5 * R, PR.sub, { v: 0.5 });
        note(t, c.pad, 12 * R, PR.warm, { v: (S.intro || S.wind ? 0.28 : 0.38) * (1 - 0.12 * lost), bright: 0.4 }); }
      if (row === 0 && bar % 2 === 0) note(t, [40, 47], 24 * R, PR.drone, { v: 0.32 });                     // the city's hum: E and B
      if (row === 0 && bar % 2 === 1 && ST.LCM.hum > 0) note(t, [41, 47, 52], 24 * R, PR.drone, { v: 0.2 * ST.LCM.hum, pan: -0.3 });   // and its F, rubbing
      const box = !ST.LCM.glide;                                                                            // (the glide: no box, the owner's: the dark sound alone)
      if (row % 2 === 0 && keep(4) && box && !(S.wind && bar === 3 && row > 4)) {                                   // the music box: an eighth a note,
        const k = LC_BOX[(row / 2) % 6], wd = S.wind ? 1 + bar * 0.35 : 1;                                     //  winding down at the end
        if (!(S.wind && row % (2 * Math.ceil(wd)) !== 0)) note(t + (S.wind ? bar * 0.02 * (row / 2) : 0), c.arp[k % c.arp.length] + 12, 4 * R, PR.box,
          { v: (row === 0 ? 0.62 : 0.42) * (S.lead && keep(2) ? 0.75 : 1) * (1 - 0.4 * ST.LCM.threat), pan: -0.45 + (row / 12) * 0.9, cents: cents() }); }
      if (S.lead && keep(3)) for (const [m, len] of at(S.lead, bar, row)) { const d = len * R * 0.97;            // the tune: the box, an octave up, sweet and
        if (box) note(t, m + 12, d, PR.box, { v: S.ghost ? 0.5 : 0.75, pan: 0.15, cents: cents() * 0.6 });               //  wrong; doubled by a thread of a voice
        note(t, m, d, PR.thin, { v: S.ghost ? 0.5 : 0.62, pan: -0.1 });
        if (S.ghost && keep(2)) note(t, m - 12, d, PR.ghost, { v: 0.55, pan: 0.5 * Math.sin(bar + row), bright: 1.1 }); }
      if (S.ghost && row === 0 && bar === 0) hit(t, 'swell', 0.08, { rate: 0.7, rev: 0.9 });                  // air, rising
      if (S.ghost && row === 6 && bar % 2 === 1 && keep(3) && box) note(t, 70, 9 * R, PR.glass, { v: 0.3, pan: 0.7, cents: -30 });   // the tritone, cold
      if (!S.intro && row === 0 && bar === 2 && keep(1)) note(t, [88, 95], 10 * R, PR.ghost, { v: 0.22, pan: -0.7 });   // high, far off: a ghost's sigh
      if (row === 0 || row === 6) hit(t, 'heart', (row ? 0.09 : 0.15) * (1 - 0.18 * lost), { rev: 0.5 });     // her heart, faint
      if (S.wind && bar === 3 && row === 0) hit(t, 'breath', 0.06, { rate: 0.45, rev: 0.95 });
      // the scuttlers (ST.LCM.threat, from city-warren.js): under the lullaby, a low pulse grinding E against F, quickening
      // with them; their legs, ticking all round; a high cluster trembling; her heart racing; in the chase, the drums
      const th = ST.LCM.threat; if (th > 0.02) {
        const half = row < 6 ? 0 : 1, root = (bar + half) % 2 ? 29 : 28, every = th > 0.7 ? 1 : th > 0.4 ? 2 : 3;
        if (row % every === 0) note(t, root, every * R * 0.9, PR.reese, { v: (0.18 + 0.32 * th) * (row % 3 === 0 ? 1 : 0.7), pan: 0 });
        if (row % 3 === 0) note(t, root + 12, 2.5 * R, PR.sub, { v: 0.3 * th });
        if (row % 2 === 1 || (th > 0.6 && Math.random() < 0.5)) hit(t + Math.random() * 0.02, Math.random() < 0.5 ? 'hat' : 'shaker', 0.05 + 0.09 * th, { rate: 1.4 + Math.random() * 0.8, pan: Math.random() * 1.6 - 0.8 });
        if (th > 0.35 && row % 2 === 0) note(t, [76, 77], 2 * R, PR.str, { v: 0.1 + 0.16 * th, bright: 1.2, pan: 0.4 * Math.sin(row) });
        if (th > 0.6 && (row === 3 || row === 9)) hit(t, 'heart', 0.12 * th, { rev: 0.3 });
        if (th > 0.85){ if (row === 0 || row === 6) hit(t, 'boom', 0.35 * th, { rev: 0.4 }); if (row === 9 || (bar % 2 === 1 && (row === 10 || row === 11))) hit(t, 'tom', 0.3 * th, { rate: 0.9 + 0.05 * (row % 3) }); }
      }
    },
  });
})();
