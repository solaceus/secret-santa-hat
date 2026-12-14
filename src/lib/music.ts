"use client";

/**
 * A tiny Web Audio "music box" that loops the chorus of "Jingle Bells"
 * (James Lord Pierpont, 1857 — public domain). No audio files needed.
 */

type Ev = { t: number; freq: number; dur: number; gain: number; bass?: boolean };

const SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const freqOf = (note: string) => {
  const m = /^([A-G])(#?)(\d)$/.exec(note)!;
  const midi = 12 * (Number(m[3]) + 1) + SEMI[m[1]] + (m[2] ? 1 : 0);
  return 440 * Math.pow(2, (midi - 69) / 12);
};

const BPM = 112;
const BEAT = 60 / BPM;

// [note, beats]; "R" = rest. Played an octave up for a music-box sparkle.
const MELODY: [string, number][] = [
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5],
  ["E5", 4],
  ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5],
  ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
  ["E5", 1], ["D5", 1], ["D5", 1], ["E5", 1],
  ["D5", 2], ["G5", 2],
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5],
  ["E5", 4],
  ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5],
  ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
  ["G5", 1], ["G5", 1], ["F5", 1], ["D5", 1],
  ["C5", 4],
  ["R", 4],
];

// One chord root per bar (4 beats), matching the melody above.
const CHORDS = ["C", "C", "C", "C", "F", "C", "G", "G", "C", "C", "C", "C", "F", "C", "G", "C", "C"];
const ROOTS: Record<string, [string, string]> = { C: ["C3", "G3"], F: ["F3", "C4"], G: ["G3", "D4"] };

function buildEvents(): { events: Ev[]; length: number } {
  const events: Ev[] = [];
  let t = 0;
  for (const [note, beats] of MELODY) {
    if (note !== "R") events.push({ t, freq: freqOf(note), dur: beats, gain: 0.22 });
    t += beats;
  }
  CHORDS.forEach((c, bar) => {
    if (bar === CHORDS.length - 1) return; // resting bar
    const [root, fifth] = ROOTS[c];
    events.push({ t: bar * 4, freq: freqOf(root), dur: 2, gain: 0.1, bass: true });
    events.push({ t: bar * 4 + 2, freq: freqOf(fifth), dur: 2, gain: 0.07, bass: true });
  });
  events.sort((a, b) => a.t - b.t);
  return { events, length: t };
}

class MusicBox {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: GainNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private loopStart = 0;
  private idx = 0;
  private song = buildEvents();
  playing = false;

  private ensure() {
    if (this.ctx) return this.ctx;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    // Soft echo for a cozy, roomy music-box feel.
    const bus = ctx.createGain();
    const delay = ctx.createDelay();
    delay.delayTime.value = 0.28;
    const fb = ctx.createGain();
    fb.gain.value = 0.28;
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 2400;
    bus.connect(master);
    bus.connect(delay);
    delay.connect(tone);
    tone.connect(fb);
    fb.connect(delay);
    tone.connect(master);

    this.ctx = ctx;
    this.master = master;
    this.bus = bus;
    return ctx;
  }

  private pluck(freq: number, when: number, gain: number, decay: number) {
    const ctx = this.ctx!;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, when);
    out.gain.exponentialRampToValueAtTime(gain, when + 0.008);
    out.gain.exponentialRampToValueAtTime(0.0001, when + decay);
    out.connect(this.bus!);

    // Fundamental + bright inharmonic partials = tine-like music box tone.
    const partials: [number, number, OscillatorType][] = [
      [1, 1, "sine"],
      [2.01, 0.35, "sine"],
      [3.98, 0.12, "triangle"],
    ];
    for (const [mult, amp, type] of partials) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq * mult;
      const g = ctx.createGain();
      g.gain.setValueAtTime(amp, when);
      g.gain.exponentialRampToValueAtTime(0.001, when + decay / mult);
      osc.connect(g);
      g.connect(out);
      osc.start(when);
      osc.stop(when + decay + 0.05);
    }
  }

  private tick = () => {
    const ctx = this.ctx;
    if (!ctx || !this.playing) return;
    const horizon = ctx.currentTime + 0.35;
    const { events, length } = this.song;
    for (;;) {
      if (this.idx >= events.length) {
        this.idx = 0;
        this.loopStart += length * BEAT;
      }
      const ev = events[this.idx];
      const when = this.loopStart + ev.t * BEAT;
      if (when > horizon) break;
      if (when >= ctx.currentTime - 0.05) {
        this.pluck(ev.freq, when, ev.gain, ev.bass ? 1.6 : Math.min(2.2, 0.9 + ev.dur * BEAT));
      }
      this.idx++;
    }
  };

  async start() {
    const ctx = this.ensure();
    if (!ctx || this.playing) return;
    if (ctx.state === "suspended") await ctx.resume();
    this.playing = true;
    this.idx = 0;
    this.loopStart = ctx.currentTime + 0.15;
    const g = this.master!.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(g.value, ctx.currentTime);
    g.linearRampToValueAtTime(0.35, ctx.currentTime + 1.2);
    this.timer = setInterval(this.tick, 60);
    this.tick();
  }

  stop() {
    const ctx = this.ctx;
    this.playing = false;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (!ctx || !this.master) return;
    const g = this.master.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(g.value, ctx.currentTime);
    g.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
  }

  /** A little rising sparkle for celebratory moments (only while music is on). */
  sparkle() {
    const ctx = this.ctx;
    if (!ctx || !this.playing) return;
    ["C6", "E6", "G6", "C7"].forEach((n, i) => this.pluck(freqOf(n), ctx.currentTime + i * 0.07, 0.16, 1.2));
  }
}

export const musicBox: MusicBox =
  typeof window === "undefined"
    ? (null as unknown as MusicBox)
    : ((window as unknown as { __musicBox?: MusicBox }).__musicBox ??= new MusicBox());

export const MUSIC_PREF_KEY = "ss-music";
