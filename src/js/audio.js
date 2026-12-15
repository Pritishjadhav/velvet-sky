import { CONFIG } from "../config.js";
import { ICONS, iconSvg } from "./icons.js";

/**
 * Background music controller:
 * - Never autoplays before the first user tap.
 * - Plays /audio/birthday-melody.mp3 if available, or falls back to a
 *   gentle built-in Web Audio API romantic piano arpeggio.
 */
class MusicController {
  constructor() {
    this.isPlaying = false;
    this.isMuted = false;
    this.audioEl = null;
    this.ctx = null;
    this.loopTimer = null;
    this.btn = null;
    this.usingSynth = false;
  }

  attachButton(btn) {
    this.btn = btn;
    this.btn?.addEventListener("click", () => this.toggle());
    this.syncUI();
  }

  async unlockAndPlay() {
    if (this.isPlaying) return;
    this.isMuted = false;

    if (!this.audioEl && CONFIG.audio?.src) {
      try {
        const res = await fetch(CONFIG.audio.src, { method: "HEAD" });
        if (res.ok) {
          this.audioEl = new Audio(CONFIG.audio.src);
          this.audioEl.loop = true;
          this.audioEl.volume = CONFIG.audio.volume ?? 0.35;
          await this.audioEl.play();
          this.isPlaying = true;
          this.usingSynth = false;
          this.syncUI();
          return;
        }
      } catch {
        // Fall back to soft Web Audio piano
      }
    }

    this.startSoftPiano();
  }

  startSoftPiano() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) this.ctx = new AudioCtx();
    if (this.ctx.state === "suspended") this.ctx.resume();

    this.usingSynth = true;
    this.isPlaying = true;
    this.syncUI();

    const notes = [
      349.23, 440.0, 523.25, 659.25,
      293.66, 349.23, 440.0, 523.25,
      233.08, 293.66, 349.23, 440.0,
      261.63, 329.63, 392.0, 587.33,
    ];
    let idx = 0;

    const playNote = () => {
      if (!this.isPlaying || this.isMuted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(notes[idx % notes.length], now);
      idx += 1;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.55);
    };

    if (this.loopTimer) clearInterval(this.loopTimer);
    playNote();
    this.loopTimer = setInterval(playNote, 680);
  }

  toggle() {
    if (!this.isPlaying && !this.usingSynth && !this.audioEl) {
      this.unlockAndPlay();
      return;
    }

    this.isMuted = !this.isMuted;

    if (this.audioEl) {
      this.audioEl.muted = this.isMuted;
      if (!this.isMuted && this.audioEl.paused) {
        this.audioEl.play().catch(() => {});
      }
    }

    if (this.usingSynth && this.ctx) {
      if (this.isMuted) this.ctx.suspend();
      else this.ctx.resume();
    }

    this.syncUI();
  }

  syncUI() {
    if (!this.btn) return;
    const active = this.isPlaying && !this.isMuted;
    this.btn.setAttribute("aria-pressed", String(active));
    this.btn.setAttribute(
      "aria-label",
      active ? "Mute background music" : "Unmute background music"
    );
    this.btn.innerHTML = active
      ? iconSvg(ICONS.Volume2, 19)
      : iconSvg(ICONS.VolumeX, 19);
  }
}

export const music = new MusicController();
