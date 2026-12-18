import { CONFIG } from "../config.js";
import { ICONS, iconSvg } from "./icons.js";

const MUTE_STORAGE_KEY = "velvet-sky-muted";

/**
 * Background music controller:
 * - Enabled by default. Attempts playback on load and falls back to the first
 *   valid user interaction if blocked by browser autoplay policy.
 * - Persists explicit user mute preference and never auto-unmutes after mute.
 * - Supports seamless MP3 looping with smooth fade-in/out, plus Web Audio piano fallback.
 */
class MusicController {
  constructor() {
    this.isPlaying = false;
    this.isMuted = this.readSavedMute();
    this.audioEl = null;
    this.ctx = null;
    this.masterGain = null;
    this.loopTimer = null;
    this.btn = null;
    this.usingSynth = false;
    this.unlockPromise = null;
    this.gestureBound = false;
  }

  readSavedMute() {
    try {
      return localStorage.getItem(MUTE_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  }

  saveMute(val) {
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, String(val));
    } catch {
      // Ignore storage errors
    }
  }

  attachButton(btn) {
    this.btn = btn;
    this.btn?.addEventListener("click", () => this.toggle());
    this.syncUI();
  }

  /**
   * Called once on app startup: attempts immediate autoplay if not muted,
   * and arms a one-time user-gesture listener if the browser blocks autoplay.
   */
  async initAutoplay() {
    this.syncUI();
    if (this.isMuted) return;

    const started = await this.unlockAndPlay(true);
    if (!started && !this.gestureBound) {
      this.gestureBound = true;
      const onFirstGesture = () => {
        if (this.isMuted) {
          cleanup();
          return;
        }
        this.unlockAndPlay(false).then((ok) => {
          if (ok) cleanup();
        });
      };
      const cleanup = () => {
        window.removeEventListener("pointerdown", onFirstGesture, true);
        window.removeEventListener("keydown", onFirstGesture, true);
        window.removeEventListener("touchstart", onFirstGesture, true);
      };
      window.addEventListener("pointerdown", onFirstGesture, true);
      window.addEventListener("keydown", onFirstGesture, true);
      window.addEventListener("touchstart", onFirstGesture, true);
    }
  }

  fadeAudioVolume(targetVol, durationMs = 600) {
    if (!this.audioEl) return;
    const start = this.audioEl.volume;
    const diff = targetVol - start;
    const steps = 18;
    let step = 0;
    const stepMs = durationMs / steps;
    const timer = setInterval(() => {
      step += 1;
      if (!this.audioEl) {
        clearInterval(timer);
        return;
      }
      this.audioEl.volume = Math.max(0, Math.min(1, start + (diff * step) / steps));
      if (step >= steps) clearInterval(timer);
    }, stepMs);
  }

  async unlockAndPlay(fromAutoplay = false) {
    // Respect explicit mute preference unless triggered by user unmute toggle
    if (this.isMuted) return false;
    if (this.isPlaying) return true;
    if (this.unlockPromise) return this.unlockPromise;

    this.unlockPromise = (async () => {
      try {
        if (!this.audioEl && CONFIG.audio?.src) {
          try {
            const res = await fetch(CONFIG.audio.src, { method: "HEAD" });
            if (res.ok) {
              this.audioEl = new Audio(CONFIG.audio.src);
              this.audioEl.loop = true;
              this.audioEl.volume = 0;
              this.audioEl.addEventListener("ended", () => {
                this.isPlaying = false;
                this.syncUI("ended");
              });
              this.audioEl.addEventListener("pause", () => {
                if (!this.isMuted && this.audioEl && !this.audioEl.ended) {
                  this.isPlaying = false;
                  this.syncUI("paused");
                }
              });
              await this.audioEl.play();
              this.isPlaying = true;
              this.usingSynth = false;
              this.fadeAudioVolume(CONFIG.audio.volume ?? 0.35, 900);
              this.syncUI();
              return true;
            }
          } catch {
            // If MP3 play failed due to autoplay block, let gesture handler retry;
            // if missing, fall through to Web Audio piano.
            if (this.audioEl && fromAutoplay) {
              this.audioEl = null;
              return false;
            }
          }
        }

        return this.startSoftPiano(fromAutoplay);
      } finally {
        this.unlockPromise = null;
      }
    })();

    return this.unlockPromise;
  }

  startSoftPiano(fromAutoplay = false) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    // If still suspended during initial load without user gesture, wait for first gesture
    if (fromAutoplay && this.ctx.state === "suspended") {
      return false;
    }

    if (this.isMuted) return false;

    this.usingSynth = true;
    this.isPlaying = true;
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(1, this.ctx.currentTime + 0.9);
    this.syncUI();

    const notes = [
      349.23, 440.0, 523.25, 659.25,
      293.66, 349.23, 440.0, 523.25,
      233.08, 293.66, 349.23, 440.0,
      261.63, 329.63, 392.0, 587.33,
    ];
    let idx = 0;

    const playNote = () => {
      if (!this.isPlaying || this.isMuted || !this.ctx || !this.masterGain) return;
      if (this.ctx.state === "suspended") return;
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
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.55);
    };

    if (!this.loopTimer) {
      playNote();
      this.loopTimer = setInterval(playNote, 680);
    }
    return true;
  }

  toggle() {
    this.isMuted = !this.isMuted;
    this.saveMute(this.isMuted);

    if (!this.isMuted && !this.isPlaying) {
      this.unlockAndPlay(false);
      return;
    }

    if (this.audioEl) {
      if (this.isMuted) {
        this.fadeAudioVolume(0, 260);
        setTimeout(() => {
          if (this.audioEl && this.isMuted) this.audioEl.muted = true;
        }, 280);
      } else {
        this.audioEl.muted = false;
        if (this.audioEl.paused) this.audioEl.play().catch(() => {});
        this.fadeAudioVolume(CONFIG.audio.volume ?? 0.35, 500);
      }
    }

    if (this.usingSynth && this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      if (this.isMuted) {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
        setTimeout(() => {
          if (this.isMuted && this.ctx?.state === "running") this.ctx.suspend();
        }, 280);
      } else {
        this.ctx.resume().then(() => {
          const t = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(t);
          this.masterGain.gain.linearRampToValueAtTime(1, t + 0.5);
        });
      }
    }

    this.syncUI();
  }

  getPlaybackStatus() {
    if (this.isMuted) return "muted";
    if (this.isPlaying) return "playing";
    return "not_started";
  }

  syncUI(explicitStatus = null) {
    const status = explicitStatus || (this.isMuted ? "muted" : this.isPlaying ? "playing" : "paused");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("velvet-music-state", { detail: { status } }));
    }
    if (!this.btn) return;
    const active = !this.isMuted;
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
