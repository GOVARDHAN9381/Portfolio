"use client";

/* ════════════════════════════════════════════════════════════════════
   AMBIENT AUDIO ENGINE — a synthesized cyber drone, zero audio files.
   Two detuned saws + a sub sine through a slowly breathing lowpass.
   Started only from a user gesture (nav SND button / `sound` command),
   so browser autoplay policies are never violated.
   ════════════════════════════════════════════════════════════════════ */

export const EVENT_SOUND = "ngt:sound";

class AmbientEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private nodes: OscillatorNode[] = [];
  private lfo: OscillatorNode | null = null;
  on = false;

  start() {
    if (this.on || typeof window === "undefined") return;
    try {
      const Ctx =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 340;
      filter.Q.value = 0.7;
      filter.connect(master);

      /* two detuned saws — the classic synthwave bed */
      const mk = (freq: number, type: OscillatorType, g: number) => {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.value = freq;
        const og = ctx.createGain();
        og.gain.value = g;
        osc.connect(og).connect(filter);
        osc.start();
        this.nodes.push(osc);
        return osc;
      };
      mk(55.0, "sawtooth", 0.5);
      mk(55.45, "sawtooth", 0.42);
      mk(110.2, "triangle", 0.2);
      mk(27.5, "sine", 0.55); // sub

      /* slow LFO breathing on the filter — the drone feels alive */
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.06;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 150;
      lfo.connect(lfoGain).connect(filter.frequency);
      lfo.start();
      this.lfo = lfo;

      master.gain.linearRampToValueAtTime(0.045, ctx.currentTime + 1.8);

      this.ctx = ctx;
      this.master = master;
      this.on = true;
    } catch {
      /* audio blocked — stay silent */
    }
  }

  stop() {
    if (!this.on || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    this.master.gain.cancelScheduledValues(ctx.currentTime);
    this.master.gain.setValueAtTime(this.master.gain.value, ctx.currentTime);
    this.master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
    const nodes = this.nodes;
    const lfo = this.lfo;
    window.setTimeout(() => {
      nodes.forEach((n) => {
        try {
          n.stop();
        } catch {
          /* already stopped */
        }
      });
      try {
        lfo?.stop();
      } catch {
        /* noop */
      }
      ctx.close().catch(() => {});
    }, 700);
    this.ctx = null;
    this.master = null;
    this.nodes = [];
    this.lfo = null;
    this.on = false;
  }

  toggle(): boolean {
    if (this.on) this.stop();
    else this.start();
    return this.on;
  }
}

export const ambient = new AmbientEngine();

/* toggle + broadcast so nav SND / terminal stay in sync */
export function toggleSound(): boolean {
  const on = ambient.toggle();
  window.dispatchEvent(new CustomEvent(EVENT_SOUND, { detail: { on } }));
  return on;
}
