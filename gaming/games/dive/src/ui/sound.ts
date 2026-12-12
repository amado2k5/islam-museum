// What a diver hears, made in the page and not played from a file.
//
//   - the sea itself: a low rumble that swells and falls with the surge, everything above it muffled as water muffles;
//   - the surface: a wash of small waves, heard only near it and from above;
//   - the diver's own breath: the hiss of the regulator on the way in, a run of bubbles on the way out;
//   - the reef: the crackle of snapping shrimp, which is what a living reef sounds like, coming from where its heads
//     of coral stand, louder as they are neared, each from its own side.
//
// Nothing sounds until the diver asks for it (a browser allows no sound before a touch or a key, and a museum should
// not surprise anyone with one). All chance in it comes from a seeded source, as everywhere in DIVE.
import { seeded } from "../view/reef/rocks";

export interface Ear {
  x: number;
  y: number;
  z: number;
  /** the way the diver faces, a unit vector */
  fx: number;
  fy: number;
  fz: number;
}

const SURGE = 7.1;
/** how loud the whole is: an ambience under whatever else the visitor is listening to, not a film's mix */
const LEVEL = 2.6;

export class Sound {
  on = false;
  private ctx?: AudioContext;
  private out?: GainNode;
  private wash?: GainNode;
  private rumble?: GainNode;
  private noise?: AudioBuffer;
  private readonly reef: { pan: PannerNode; gain: GainNode }[] = [];
  private timer = 0;
  private next = 0;
  private breath = 0;
  private readonly rnd = seeded(0x51a7e);
  private heads: readonly (readonly [number, number, number, number])[] = [];

  /** Turn the sound on or off; the first turning-on must come from the diver's own touch or key. */
  async toggle(): Promise<boolean> {
    if (!this.ctx) this.build();
    const ctx = this.ctx!;
    this.on = !this.on;
    if (this.on) {
      await ctx.resume();
      this.next = ctx.currentTime + 0.1;
      this.breath = ctx.currentTime + 0.6;
      this.timer = window.setInterval(() => this.schedule(), 200);
    } else {
      window.clearInterval(this.timer);
    }
    this.out!.gain.setTargetAtTime(this.on ? LEVEL : 0, ctx.currentTime, 0.25);
    return this.on;
  }

  /** The tab is hidden, or the sea has stopped: the sound is suspended, not turned off. (A tab that plays sound is
   * never discarded by Chrome to free memory, so a hidden one is kept silent.) */
  quiet(): void {
    // (a refusal is no matter: the sound is then left as it was, and quieted again at the next hiding)
    if (this.ctx && this.ctx.state === "running") void this.ctx.suspend().catch(() => {});
  }
  /** The tab is shown again: the sound comes back if the diver had it on. */
  wake(): void {
    if (this.ctx && this.on && this.ctx.state !== "running") void this.ctx.resume().catch(() => {});
  }

  /** Where the nearest heads of the reef stand (x, top, z, width): the crackle comes from them. */
  setHeads(heads: readonly (readonly [number, number, number, number])[]): void {
    this.heads = heads;
    if (!this.ctx) return;
    this.reef.forEach((r, k) => {
      const h = heads[k];
      r.gain.gain.setTargetAtTime(h ? 1 : 0, this.ctx!.currentTime, 0.4);
      if (h) {
        r.pan.positionX.value = h[0];
        r.pan.positionY.value = h[1];
        r.pan.positionZ.value = h[2];
      }
    });
  }

  /** Each frame: where the diver's ears are. */
  update(ear: Ear): void {
    const ctx = this.ctx;
    if (!ctx || !this.on) return;
    const l = ctx.listener;
    if (l.positionX) {
      l.positionX.value = ear.x;
      l.positionY.value = ear.y;
      l.positionZ.value = ear.z;
      l.forwardX.value = ear.fx;
      l.forwardY.value = ear.fy;
      l.forwardZ.value = ear.fz;
      l.upX.value = 0;
      l.upY.value = 1;
      l.upZ.value = 0;
    } else {
      l.setPosition(ear.x, ear.y, ear.z);
      l.setOrientation(ear.fx, ear.fy, ear.fz, 0, 1, 0);
    }
    // the wash of the surface: gone by eight metres down
    const depth = Math.max(0, -ear.y);
    this.wash!.gain.setTargetAtTime(0.16 * Math.exp(-depth / 3.2), ctx.currentTime, 0.3);
    // the rumble grows a little with depth, as the surface's own noise falls away
    this.rumble!.gain.setTargetAtTime(0.22 + 0.1 * Math.min(1, depth / 30), ctx.currentTime, 0.5);
  }

  private build(): void {
    const ctx = new AudioContext();
    this.ctx = ctx;
    // two seconds of noise, used for everything that hisses, rumbles or cracks
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = this.rnd() * 2 - 1;
    this.noise = buffer;
    const out = ctx.createGain();
    out.gain.value = 0;
    // water takes the top off every sound
    const muffle = ctx.createBiquadFilter();
    muffle.type = "lowpass";
    muffle.frequency.value = 5200;
    muffle.Q.value = 0.3;
    // (a gentle limiter: a crack beside the ear never jumps out of the rest)
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -16;
    limit.knee.value = 12;
    limit.ratio.value = 4;
    limit.attack.value = 0.004;
    limit.release.value = 0.2;
    muffle.connect(limit).connect(out).connect(ctx.destination);
    this.out = out;
    const loop = (): AudioBufferSourceNode => {
      const s = ctx.createBufferSource();
      s.buffer = buffer;
      s.loop = true;
      s.start();
      return s;
    };
    // ---- the sea's rumble, breathing with the surge
    const low = ctx.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.value = 230;
    low.Q.value = 0.7;
    const rumble = ctx.createGain();
    rumble.gain.value = 0.22;
    const swell = ctx.createGain();
    swell.gain.value = 0.75;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 1 / SURGE;
    const depthOfSwell = ctx.createGain();
    depthOfSwell.gain.value = 0.25;
    lfo.connect(depthOfSwell).connect(swell.gain);
    lfo.start();
    loop().connect(low).connect(swell).connect(rumble).connect(muffle);
    this.rumble = rumble;
    // ---- the surface's wash
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 620;
    band.Q.value = 0.5;
    const wash = ctx.createGain();
    wash.gain.value = 0;
    const lap = ctx.createOscillator();
    lap.frequency.value = 0.31;
    const lapDepth = ctx.createGain();
    lapDepth.gain.value = 180;
    lap.connect(lapDepth).connect(band.frequency);
    lap.start();
    loop().connect(band).connect(wash).connect(muffle);
    this.wash = wash;
    // ---- the reef's crackle: four places it can come from
    for (let k = 0; k < 4; k++) {
      const pan = ctx.createPanner();
      pan.panningModel = "HRTF";
      pan.distanceModel = "inverse";
      pan.refDistance = 4;
      pan.rolloffFactor = 1.3;
      pan.maxDistance = 90;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(pan).connect(muffle);
      this.reef.push({ pan, gain });
    }
    this.setHeads(this.heads);
  }

  /** A short burst of the noise through a filter: a hiss, a crack. */
  private burst(to: AudioNode, at: number, long: number, type: BiquadFilterType, hz: number, q: number, loud: number, attack = 0.004): void {
    const ctx = this.ctx!;
    const s = ctx.createBufferSource();
    s.buffer = this.noise!;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = hz;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(loud, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + long);
    s.connect(f).connect(g).connect(to);
    s.start(at, this.rnd() * 1.5, long + 0.05);
  }

  /** One bubble: a small note that rises as the bubble does, and is gone. */
  private bubble(to: AudioNode, at: number, hz: number, loud: number): void {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(hz, at);
    o.frequency.exponentialRampToValueAtTime(hz * 1.6, at + 0.09);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(loud, at + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.11);
    o.connect(g).connect(to);
    o.start(at);
    o.stop(at + 0.13);
  }

  /** Lay down the next half second of what happens by chance. */
  private schedule(): void {
    const ctx = this.ctx!;
    const until = ctx.currentTime + 0.5;
    const out = this.out!;
    // the diver's breath: in for a second and a half, a pause, out in bubbles for two seconds, a pause
    while (this.breath < until) {
      const at = this.breath;
      this.burst(out, at, 1.5, "bandpass", 1150, 1.4, 0.075, 0.35);
      const start = at + 1.9;
      for (let b = 0; b < 46; b++) {
        const t = start + Math.pow(this.rnd(), 0.8) * 2.0;
        this.bubble(out, t, 260 + 900 * this.rnd() * this.rnd(), 0.018 + 0.03 * this.rnd());
      }
      this.burst(out, start, 1.9, "lowpass", 420, 0.6, 0.05, 0.12);
      this.breath = at + 5.6 + this.rnd() * 0.8;
    }
    // the shrimps: a few cracks a second from each head of the reef
    while (this.next < until) {
      const k = Math.floor(this.rnd() * this.reef.length);
      if (this.heads[k]) this.burst(this.reef[k]!.gain, this.next, 0.012 + 0.02 * this.rnd(), "bandpass", 2600 + 2600 * this.rnd(), 2.5, 0.25 + 0.5 * this.rnd(), 0.0008);
      this.next += 0.02 + 0.14 * this.rnd() * this.rnd();
    }
  }
}
