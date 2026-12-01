/**
 * CABLED IN - Main Entrypoint & Game Engine Loop
 * 
 * Key Architecture:
 * - Momentum Physics: Configurable SPEED and extra slippery FRICTION for high-speed drifting
 * - Server Rack Hitboxes: Elastic deflection, bounce, sparks, slalom gaps, and crossways
 * - Critical Overheat & 30s Explosion: Unresolved errors cause server racks to explode after 30s!
 * - Expensive Replacement Chassis: Exploded racks permanently drop uptime to 0% until replaced (250 ⚡)
 * - Universal Server Code System: ALL servers provide diagnostic PINs when scanned
 * - IT Supply Shop & Powerups: Kiosk station & on-demand store (Nitro, Mag-Grip, Nanobots, Coolant, Replacement Chassis)
 * - Incident 1 (Patch Cable): Drag wire from failing rack and connect to partner across warehouse
 * - Incident 2 (Auth Lockout): Visit the failing rack to retrieve its 4-digit PIN, then enter at South NOC Desk
 * - Virtual Tracking Camera: Smooth follow with velocity lookahead & visceral explosion screen shake
 * - Viewport Culling & Directional Radar: Dynamic edge beacons pointing to objectives, alarms, & kiosks
 */

// ============================================================================
// Procedural Audio Synthesizer (Zero external dependencies)
// ============================================================================
class SoundFX {
  constructor() {
    this.ctx = null;
    this.rebootOsc = null;
    this.rebootGain = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
  }

  playGrab() {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.09);
    } catch (e) { }
  }

  playPlugSuccess() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.06);
        gain.gain.setValueAtTime(0.25, now + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.19);
      });
    } catch (e) { }
  }

  playError() {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, this.ctx.currentTime);
      osc.frequency.setValueAtTime(180, this.ctx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.14);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.15);
    } catch (e) { }
  }

  playExplosion() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      // Heavy sub-bass boom
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(24, now + 0.65);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.71);

      // Sputtering white/square noise impact
      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      subOsc.type = 'square';
      subOsc.frequency.setValueAtTime(80, now);
      subOsc.frequency.exponentialRampToValueAtTime(30, now + 0.45);
      subGain.gain.setValueAtTime(0.35, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      subOsc.connect(subGain);
      subGain.connect(this.ctx.destination);
      subOsc.start(now);
      subOsc.stop(now + 0.51);
    } catch (e) { }
  }

  playBump() {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(95, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.07);
      gain.gain.setValueAtTime(0.22, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.07);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch (e) { }
  }

  playKey() {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200 + Math.random() * 200, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.035);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.04);
    } catch (e) { }
  }

  playTerminalSuccess() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [659.25, 880, 1318.51].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        gain.gain.setValueAtTime(0.25, now + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.16);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.17);
      });
    } catch (e) { }
  }

  playTerminalFail() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.setValueAtTime(110, now + 0.1);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    } catch (e) { }
  }

  playBuy() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [587.33, 880, 1174.66].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.05);
        gain.gain.setValueAtTime(0.25, now + i * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.14);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.15);
      });
    } catch (e) { }
  }

  playPowerup() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(1250, now + 0.22);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    } catch (e) { }
  }

  playUpgrade() {
    this.playPowerup();
  }

  playGlitchHit() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      // Dual oscillator square/sawtooth bitcrush glitch impact
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(740, now);
      osc1.frequency.exponentialRampToValueAtTime(120, now + 0.18);
      gain1.gain.setValueAtTime(0.35, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.22);

      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'square';
      osc2.frequency.setValueAtTime(180, now);
      osc2.frequency.exponentialRampToValueAtTime(45, now + 0.35);
      gain2.gain.setValueAtTime(0.3, now);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(now);
      osc2.stop(now + 0.4);
    } catch (e) { }
  }

  playRebootCharge(progress) {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const targetFreq = 160 + Math.min(1.0, progress) * 720;
      if (!this.rebootOsc) {
        this.rebootOsc = this.ctx.createOscillator();
        this.rebootGain = this.ctx.createGain();
        this.rebootOsc.type = 'triangle';
        this.rebootOsc.frequency.setValueAtTime(targetFreq, now);
        this.rebootGain.gain.setValueAtTime(0.01, now);
        this.rebootGain.gain.linearRampToValueAtTime(0.18, now + 0.08);
        this.rebootOsc.connect(this.rebootGain);
        this.rebootGain.connect(this.ctx.destination);
        this.rebootOsc.start();
      } else {
        this.rebootOsc.frequency.setTargetAtTime(targetFreq, now, 0.05);
      }
    } catch (e) { }
  }

  stopRebootCharge() {
    if (this.rebootOsc && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.rebootGain.gain.linearRampToValueAtTime(0.001, now + 0.05);
        this.rebootOsc.stop(now + 0.06);
      } catch (e) { }
      this.rebootOsc = null;
      this.rebootGain = null;
    }
  }

  playRebootCancel() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.22);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    } catch (e) { }
  }

  playBusHop() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [587.33, 880].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.22, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.16);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.17);
      });
    } catch (e) { }
  }

  playTimeFreeze() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.28);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.31);
    } catch (e) { }
  }

  playCannonLaunch() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      // Heavy sub-bass cannon blast
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(460, now);
      osc1.frequency.exponentialRampToValueAtTime(42, now + 0.36);
      gain1.gain.setValueAtTime(0.5, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.42);

      // Kinetic air hockey snap & laser whoosh
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(1300, now);
      osc2.frequency.exponentialRampToValueAtTime(220, now + 0.18);
      gain2.gain.setValueAtTime(0.25, now);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(now);
      osc2.stop(now + 0.22);
    } catch (e) { }
  }

  playAirHockeyClack() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    } catch (e) { }
  }

  playAlarm() {
    this.playBossAlarm();
  }

  playBossAlarm() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(680, now + i * 0.28);
        osc.frequency.setValueAtTime(440, now + i * 0.28 + 0.14);
        gain.gain.setValueAtTime(0.3, now + i * 0.28);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.28 + 0.27);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.28);
        osc.stop(now + i * 0.28 + 0.28);
      }
    } catch (e) { }
  }

  playBossRoar() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(75, now);
      osc.frequency.linearRampToValueAtTime(140, now + 0.35);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.85);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.92);
    } catch (e) { }
  }

  playBossLunge() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.18);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    } catch (e) { }
  }

  playBossWrapCinch() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'square';
      osc1.frequency.setValueAtTime(820, now);
      osc1.frequency.exponentialRampToValueAtTime(220, now + 0.15);
      gain1.gain.setValueAtTime(0.35, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.22);

      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(1400, now + 0.05);
      osc2.frequency.exponentialRampToValueAtTime(350, now + 0.18);
      gain2.gain.setValueAtTime(0.3, now + 0.05);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(now + 0.05);
      osc2.stop(now + 0.24);
    } catch (e) { }
  }

  playBossWrapUnwind() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(220, now);
      osc1.frequency.exponentialRampToValueAtTime(740, now + 0.16);
      gain1.gain.setValueAtTime(0.3, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.21);

      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(320, now + 0.03);
      osc2.frequency.exponentialRampToValueAtTime(920, now + 0.16);
      gain2.gain.setValueAtTime(0.2, now + 0.03);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(now + 0.03);
      osc2.stop(now + 0.22);
    } catch (e) { }
  }

  playPlayerDamage() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.setValueAtTime(80, now + 0.08);
      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch (e) { }
  }

  playBossDefeat() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [392.00, 523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);
        gain.gain.setValueAtTime(0.3, now + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.6);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.62);
      });
      const boom = this.ctx.createOscillator();
      const boomGain = this.ctx.createGain();
      boom.type = 'sawtooth';
      boom.frequency.setValueAtTime(110, now + 0.2);
      boom.frequency.exponentialRampToValueAtTime(25, now + 0.9);
      boomGain.gain.setValueAtTime(0.5, now + 0.2);
      boomGain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
      boom.connect(boomGain);
      boomGain.connect(this.ctx.destination);
      boom.start(now + 0.2);
      boom.stop(now + 1.05);
    } catch (e) { }
  }

  playBugSquish() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      // Low squish sweep
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(380, now);
      osc1.frequency.exponentialRampToValueAtTime(45, now + 0.18);
      gain1.gain.setValueAtTime(0.4, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.24);

      // Cyber crunch snap
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'square';
      osc2.frequency.setValueAtTime(1100, now);
      osc2.frequency.exponentialRampToValueAtTime(120, now + 0.08);
      gain2.gain.setValueAtTime(0.35, now);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(now);
      osc2.stop(now + 0.12);

      // Resonant splash pop
      const osc3 = this.ctx.createOscillator();
      const gain3 = this.ctx.createGain();
      osc3.type = 'triangle';
      osc3.frequency.setValueAtTime(80, now + 0.04);
      osc3.frequency.exponentialRampToValueAtTime(30, now + 0.25);
      gain3.gain.setValueAtTime(0.45, now + 0.04);
      gain3.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc3.connect(gain3);
      gain3.connect(this.ctx.destination);
      osc3.start(now + 0.04);
      osc3.stop(now + 0.3);
    } catch (e) { }
  }

  playCryoSpray() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      // High-pressure hissing cryo vapor
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(650, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.25);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.29);

      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(950, now);
      osc2.frequency.exponentialRampToValueAtTime(450, now + 0.22);
      gain2.gain.setValueAtTime(0.18, now);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(now);
      osc2.stop(now + 0.26);
    } catch (e) { }
  }

  playIceShatter() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      // High-impact crystal fracture chime cluster
      [1100, 1650, 2200, 3100, 4200].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.02);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.4, now + idx * 0.02 + 0.35);
        gain.gain.setValueAtTime(0.35, now + idx * 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.02 + 0.4);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.02);
        osc.stop(now + idx * 0.02 + 0.42);
      });

      // Heavy resonant shatter boom
      const boom = this.ctx.createOscillator();
      const boomGain = this.ctx.createGain();
      boom.type = 'sawtooth';
      boom.frequency.setValueAtTime(140, now);
      boom.frequency.exponentialRampToValueAtTime(20, now + 0.8);
      boomGain.gain.setValueAtTime(0.55, now);
      boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      boom.connect(boomGain);
      boomGain.connect(this.ctx.destination);
      boom.start(now);
      boom.stop(now + 0.88);
    } catch (e) { }
  }

  playPylonDeploy() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [440, 660, 880, 1320].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);
        gain.gain.setValueAtTime(0.28, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.35);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.37);
      });
      // Ground anchor thud
      const thud = this.ctx.createOscillator();
      const thudGain = this.ctx.createGain();
      thud.type = 'triangle';
      thud.frequency.setValueAtTime(120, now + 0.18);
      thud.frequency.exponentialRampToValueAtTime(40, now + 0.38);
      thudGain.gain.setValueAtTime(0.4, now + 0.18);
      thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      thud.connect(thudGain);
      thudGain.connect(this.ctx.destination);
      thud.start(now + 0.18);
      thud.stop(now + 0.44);
    } catch (e) { }
  }

  playLaserGridHum() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.setValueAtTime(220, now + 0.08);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    } catch (e) { }
  }

  playLimpetAttach() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      // Heavy metallic magnetic clamp
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);
      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);

      // High lock ping
      const ping = this.ctx.createOscillator();
      const pingGain = this.ctx.createGain();
      ping.type = 'triangle';
      ping.frequency.setValueAtTime(880, now + 0.06);
      ping.frequency.exponentialRampToValueAtTime(1760, now + 0.18);
      pingGain.gain.setValueAtTime(0.3, now + 0.06);
      pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      ping.connect(pingGain);
      pingGain.connect(this.ctx.destination);
      ping.start(now + 0.06);
      ping.stop(now + 0.26);
    } catch (e) { }
  }

  playCabinetOpen() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.15);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    } catch (e) { }
  }

  playSwitchToggle(isOn = true) {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(isOn ? 180 : 340, now);
      osc.frequency.exponentialRampToValueAtTime(isOn ? 520 : 130, now + 0.08);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);

      const sub = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      sub.type = 'sawtooth';
      sub.frequency.setValueAtTime(isOn ? 65 : 45, now + 0.04);
      subGain.gain.setValueAtTime(0.18, now + 0.04);
      subGain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
      sub.connect(subGain);
      subGain.connect(this.ctx.destination);
      sub.start(now + 0.04);
      sub.stop(now + 0.23);
    } catch (e) { }
  }

  playTeleportDeploy(nodeIndex = 0) {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      if (nodeIndex === 0) {
        // Node Alpha: rising futuristic quantum sweep & lock ping
        const osc1 = this.ctx.createOscillator();
        const gain1 = this.ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(220, now);
        osc1.frequency.exponentialRampToValueAtTime(880, now + 0.22);
        gain1.gain.setValueAtTime(0.35, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc1.connect(gain1);
        gain1.connect(this.ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.26);

        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(1318.5, now + 0.08); // E6 ping
        gain2.gain.setValueAtTime(0.3, now + 0.08);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        osc2.connect(gain2);
        gain2.connect(this.ctx.destination);
        osc2.start(now + 0.08);
        osc2.stop(now + 0.38);
      } else {
        // Node Beta: Synchronized resonant harmonic chord (Quantum Link Lock!)
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.05);
          gain.gain.setValueAtTime(0.28, now + idx * 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.45);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + idx * 0.05);
          osc.stop(now + idx * 0.05 + 0.48);
        });

        const sub = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        sub.type = 'triangle';
        sub.frequency.setValueAtTime(110, now);
        sub.frequency.exponentialRampToValueAtTime(55, now + 0.4);
        subGain.gain.setValueAtTime(0.4, now);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        sub.connect(subGain);
        subGain.connect(this.ctx.destination);
        sub.start(now);
        sub.stop(now + 0.44);
      }
    } catch (e) { }
  }

  playTeleportWarp() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      // Subspace sub-bass sweep drop
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(240, now);
      osc1.frequency.exponentialRampToValueAtTime(32, now + 0.38);
      gain1.gain.setValueAtTime(0.55, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.44);

      // Quantum phase-shift swoop
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(800, now);
      osc2.frequency.linearRampToValueAtTime(1600, now + 0.12);
      osc2.frequency.exponentialRampToValueAtTime(350, now + 0.32);
      gain2.gain.setValueAtTime(0.35, now);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(now);
      osc2.stop(now + 0.35);

      // High-frequency energy spark
      const osc3 = this.ctx.createOscillator();
      const gain3 = this.ctx.createGain();
      osc3.type = 'sawtooth';
      osc3.frequency.setValueAtTime(2200, now);
      osc3.frequency.exponentialRampToValueAtTime(400, now + 0.14);
      gain3.gain.setValueAtTime(0.2, now);
      gain3.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc3.connect(gain3);
      gain3.connect(this.ctx.destination);
      osc3.start(now);
      osc3.stop(now + 0.18);
    } catch (e) { }
  }

  playIceShatter() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [1400, 1850, 2400, 3100].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.03);
        osc.frequency.exponentialRampToValueAtTime(300, now + idx * 0.03 + 0.16);
        gain.gain.setValueAtTime(0.18, now + idx * 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.03 + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.03);
        osc.stop(now + idx * 0.03 + 0.2);
      });
    } catch (e) { }
  }

  playGlitchStatic() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(80, now);
      osc.frequency.setValueAtTime(880, now + 0.04);
      osc.frequency.setValueAtTime(140, now + 0.08);
      osc.frequency.setValueAtTime(1200, now + 0.12);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.23);
    } catch (e) { }
  }

  playLaserSweep() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(2600, now + 0.28);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.33);
    } catch (e) { }
  }

  playEmpShockwave() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(160, now);
      subOsc.frequency.exponentialRampToValueAtTime(32, now + 0.45);
      subGain.gain.setValueAtTime(0.5, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      subOsc.connect(subGain);
      subGain.connect(this.ctx.destination);
      subOsc.start(now);
      subOsc.stop(now + 0.5);

      const highOsc = this.ctx.createOscillator();
      const highGain = this.ctx.createGain();
      highOsc.type = 'sawtooth';
      highOsc.frequency.setValueAtTime(1800, now);
      highOsc.frequency.exponentialRampToValueAtTime(220, now + 0.35);
      highGain.gain.setValueAtTime(0.28, now);
      highGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      highOsc.connect(highGain);
      highGain.connect(this.ctx.destination);
      highOsc.start(now);
      highOsc.stop(now + 0.4);
    } catch (e) { }
  }

  playNitrousBurn() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.linearRampToValueAtTime(380, now + 0.35);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.48);
    } catch (e) { }
  }
  playShutdown() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.35);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.37);
    } catch (e) { }
  }

  playShake() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(90, now);
      osc.frequency.linearRampToValueAtTime(140, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } catch (e) { }
  }

  playDisinfect() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.linearRampToValueAtTime(1600, now + 0.15);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } catch (e) { }
  }

  playQuarantineSeal() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [330, 440, 660, 880].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.2, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.3);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.32);
      });
    } catch (e) { }
  }

  playFirewallDeploy() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.45);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    } catch (e) { }
  }

  playFirewallBlock() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.42);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.46);

      const chime = this.ctx.createOscillator();
      const cGain = this.ctx.createGain();
      chime.type = 'triangle';
      chime.frequency.setValueAtTime(520, now);
      chime.frequency.exponentialRampToValueAtTime(1040, now + 0.25);
      cGain.gain.setValueAtTime(0.18, now);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      chime.connect(cGain);
      cGain.connect(this.ctx.destination);
      chime.start(now);
      chime.stop(now + 0.3);
    } catch (e) { }
  }

  playTrojanCharge() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(560, now + 0.22);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.42);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
    } catch (e) { }
  }

  playMedkitHeal() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [440, 554.37, 659.25, 880].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.065);
        gain.gain.setValueAtTime(0.18, now + idx * 0.065);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 0.28);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.065);
        osc.stop(now + idx * 0.065 + 0.3);
      });
    } catch (e) { }
  }

}

// ============================================================================
// Constants & Configuration
// ============================================================================
const CONFIG = {
  // ==========================================================================
  // MOVEMENT CONTROLS & PHYSICS (TWEAK THESE DIRECTLY):
  // ==========================================================================
  SPEED: 650,                // Top sliding speed limit (e.g. 400 = slow/tactical, 650 = standard, 900 = hyper-speed)
  FRICTION: 0.982,           // Floor slipperiness (0.90 = grippy rubber, 0.965 = slick, 0.982 = EXTRA SLIPPERY DRIFT, 0.995 = ice)
  ACCELERATION: 1150,        // Keyboard push responsiveness from a standstill
  BRAKE_FRICTION: 0.88,      // Friction when holding [SPACE] to anchor/brake (lower = stops faster)
  INTERACT_RADIUS: 90,       // Distance in pixels to interact with racks or the console
  RESTITUTION: 0.45,         // Bounciness when colliding with server rack hitboxes (0.0 = thud, 0.5 = energetic bounce)
  WALL_RESTITUTION: 0.60,    // Bounciness when bouncing off facility perimeter walls

  // Kinetic Cannon Slingshot & Air Hockey Puck Physics
  CANNON: {
    LAUNCH_SPEED: 2150,        // Extreme air hockey puck launch velocity (px/s)
    PUCK_GLIDE_TIME: 2.8,      // Duration of near-frictionless glide in seconds
    PUCK_FRICTION: 0.997,      // Minimal drag for extended air hockey glide
    PUCK_RESTITUTION: 0.92,    // High elastic bounce off racks and walls
    TRAJECTORY_MAX_DIST: 440,  // Length of dotted aiming trajectory line in world pixels
    DOT_SPACING: 20,           // Distance between dots
    COST: 150,                 // Credit cost in shop (set price)
    EMERGENCY_COOLDOWN: 30.0,  // Cooldown in seconds before supplies closet can dispense another emergency charge
  },

  // Facility Supplies Closet, Firewall & Heavy Carry Config
  SUPPLIES: {
    MEDKIT_COST: 300,              // Credits to buy Emergency Medkit (full heal)
    FIREWALL_COOLDOWN: 8.0,        // Cooldown between Firewall charge refills at Supplies Closet
    FIREWALL_DURATION: 5.0,        // How long a placed Firewall burns on the floor
    FIREWALL_WIDTH: 190,           // Length of deployed wall of fire (px)
    FIREWALL_THICKNESS: 24,        // Collision thickness of wall of fire (px)
    FIREWALL_MAX_RANGE: 340,       // Max placement distance from player in bullet-time freeze
    HEAVY_CARRY_SPEED_MULT: 0.70,  // 30% speed penalty while carrying Heavy Rope or Fire Extinguisher
  },

  // Unique Quantum Teleporter Pair (Boss Defeat Reward)
  TELEPORTER: {
    NODE_RADIUS: 28,           // Visual & physical pad radius
    ACTIVATION_RADIUS: 30,     // Proximity distance to auto-trigger step-on teleport
    INTERACT_RADIUS: 52,       // Proximity distance for [E] / [T] prompt
    COOLDOWN: 1.2,             // Cooldown in seconds before pad can warp again
    MIN_DISTANCE: 120,         // Minimum distance between Node Alpha and Node Beta
  },

  WORLD: {
    WIDTH: 4200,
    HEIGHT: 3200,
    TILE_SIZE: 64,
  },
  CLOSET_GEAR_SLOW_MULTIPLIER: 0.70, // -30% movement speed & acceleration while carrying heavy Supplies Closet gear (Fire Extinguisher / Heavy Rope)
  RACKS: {
    WIDTH: 58,
    HEIGHT: 92,
    ROW_SPACING_X: 300,      // Horizontal distance between aisle columns (~242px wide lanes)
    RACK_SPACING_Y: 155,     // Vertical step (~63px gap between racks for chaotic slalom slides)
    AISLE_BREAK_EVERY: 5,    // Every 5th vertical slot is left open as a cross-aisle corridor
    UPGRADE_HOLD_TIME: 15.0, // Continuous 15-second hold without stopping to upgrade a healthy server rack
    UPGRADE_COST: 50,        // Credit cost (⚡) to upgrade a server rack
    UPGRADE_EXTRA_TIME: 5.0, // +5 seconds extra before an upgraded server explodes during any error
    UPGRADE_ERROR_WEIGHT: 0.6, // Upgraded servers have a 40% lower relative chance of being selected for errors
  },
  CAMERA: {
    LERP_SPEED: 0.08,        // Camera follow dampening factor
    LOOKAHEAD_FACTOR: 0.35,  // Camera lead based on player momentum
    CULL_MARGIN: 140,        // Frustum culling buffer in world units
    MAX_VIEW_WIDTH: 1500,    // Hard cap on visible world width (prevents zooming out to see full map)
    MAX_VIEW_HEIGHT: 860,    // Hard cap on visible world height (prevents zooming out to see full map)
  },
  DIFFICULTY: {
    INITIAL_SPAWN_INTERVAL: 12.0, // Fault interval at start (seconds)
    MIN_SPAWN_INTERVAL: 3.5,     // Fastest fault rate at peak escalation (seconds)
    RAMP_DURATION: 360,          // Duration to reach peak threat (360s = 6 minutes for average runs)
    INITIAL_MAX_ERRORS: 1,       // Max concurrent faults at start
    PEAK_MAX_ERRORS: 6,          // Max concurrent faults at peak threat
  },
  BOSS: {
    TRIGGER_TIME: 180,           // 3 minutes (180 seconds between boss breaches)
    MIN_WRAPS: 3,                // Minimum cable wraps to defeat
    MAX_WRAPS: 5,                // Maximum cable wraps to defeat
    RADIUS: 46,                  // Collision circle radius
    SPEED: 175,                  // Normal stalk crawling speed
    LUNGE_SPEED: 720,            // Speed during lunge attack
    COLLISION_DAMAGE: 20,        // Contact damage to player HP
    LUNGE_DAMAGE: 25,            // Lunge attack damage
    EMP_DAMAGE: 15,              // Static EMP spark damage
    REWARD_CREDITS: 500,         // Victory bonus credits
  },
  ERRORS: {
    // 4 Core Error Types
    RUN_WIRE: 'RUN_WIRE',
    CABLE_DISCONNECT: 'RUN_WIRE', // Backward compatibility alias
    ACCESS_DENIED: 'ACCESS_DENIED',
    AUTH_LOCKOUT: 'ACCESS_DENIED', // Backward compatibility alias
    RESTART_REQUIRED: 'RESTART_REQUIRED',
    HARD_REBOOT: 'RESTART_REQUIRED', // Backward compatibility alias
    CHAIN_WIRES: 'CHAIN_WIRES',
    MULTI_CABLE_CHAIN: 'CHAIN_WIRES', // Backward compatibility alias

    // 4 Boss-Related Error Types
    SERVER_BUG: 'SERVER_BUG',
    BUG_INFESTATION: 'SERVER_BUG', // Backward compatibility alias
    SERVER_OVERHEAT: 'SERVER_OVERHEAT',
    COOLANT_LEAK: 'SERVER_OVERHEAT', // Backward compatibility alias
    SERVER_SMALL_VIRUS: 'SERVER_SMALL_VIRUS',
    NETWORK_WORM: 'SERVER_SMALL_VIRUS', // Backward compatibility alias
    SERVER_CORRUPTED_FILE: 'SERVER_CORRUPTED_FILE',

    // Timers & Values
    REBOOT_HOLD_TIME: 3.0,       // Seconds player must hold on terminal to fix power
    TERMINAL_POWER_HOLD_TIME: 3.0, // 3-second hold on NOC terminal to fix power error
    MIN_LINK_DISTANCE: 450,      // Min distance to target rack for patch cable
    MAX_LINK_DISTANCE: 1800,     // Max distance to target rack
    CRITICAL_FAIL_TIME: 45.0,    // 45 seconds before critical explosion
    CHAIN_WIRES_TIME: 90.0,      // 1 minute 30 seconds (90s) for multi-rack chain wires
    BUG_RACK_EXPLODE_TIME: 30.0, // 30 seconds before bug destroys rack & moves
    SMALL_VIRUS_TIME: 60.0,      // 60 seconds before small virus erupts into major virus
    CORRUPTED_FILE_TIME: 60.0,   // 60 seconds before corrupted file server detonates
    REPLACEMENT_COST: 1000,      // Cost in credits (⚡) to replace an exploded server
    SMALL_BUG_SPEED: 180,        // Speed of scuttling rogue bugs across warehouse
  },
  // Modular Boss Catalog (5 Core Bosses with cycling variants, every 3 minutes)
  BOSS_CATALOG: [
    {
      id: 'BUG_BOSS',
      name: 'MASSIVE BUG',
      baseTitle: 'DEFCON 1 ANOMALY // MASSIVE GLITCH BUG',
      icon: '👾',
      restraintName: 'CONTAINMENT WIRE',
      triggerTime: 180, // 3 minutes (Wave 1)
      minWraps: 3,
      maxWraps: 5,
      rewardCredits: 500,
      rewardItem: 'Quantum Teleporter Kit',
      unlockedError: 'SERVER_BUG',
      color: '#ff2a55',
    },
    {
      id: 'OVERHEAT_DAEMON',
      name: 'OVERHEAT DAEMON',
      baseTitle: 'DEFCON 1 OVERHEAT // OVERHEAT DAEMON',
      icon: '🔥',
      restraintName: 'FIRE EXTINGUISHER',
      triggerTime: 360, // 6 minutes (Wave 2)
      minWraps: 4,
      maxWraps: 6,
      rewardCredits: 750,
      rewardItem: 'Cryo Deflector Shield',
      unlockedError: 'SERVER_OVERHEAT',
      color: '#ff5500',
    },
    {
      id: 'GLITCHED_SPRITE',
      name: 'GLITCHED SPRITE',
      baseTitle: 'DEFCON 1 CORRUPTION // GLITCHED SPRITE',
      icon: '👾',
      restraintName: 'KINETIC CANNON CHARGES',
      triggerTime: 540, // 9 minutes (Wave 3)
      minWraps: 6,
      maxWraps: 6,
      rewardCredits: 1000,
      rewardItem: 'Antivirus Purge Field',
      unlockedError: 'SERVER_BUG',
      color: '#00f3ff',
    },
    {
      id: 'CORRUPTED_FILE',
      name: 'CORRUPTED FILE',
      baseTitle: 'DEFCON 1 EXECUTION // CORRUPT_SYS.EXE',
      icon: '🙂',
      restraintName: 'HEAVY ROPE',
      triggerTime: 720, // 12 minutes (Wave 4)
      minWraps: 3,
      maxWraps: 3,
      rewardCredits: 1250,
      rewardItem: 'Admin Execution Kernel',
      unlockedError: 'SERVER_CORRUPTED_FILE',
      color: '#22c55e',
    },
    {
      id: 'TROJAN_HORSE',
      name: 'HACKED TROJAN HORSE',
      baseTitle: 'DEFCON 1 INTRUSION // TROJAN_HORSE.BIN',
      icon: '🐴',
      restraintName: 'FIREWALL',
      triggerTime: 900, // 15 minutes (Wave 5)
      minWraps: 3,
      maxWraps: 3,
      rewardCredits: 1500,
      rewardItem: 'Firewall Matrix',
      unlockedError: 'SERVER_OVERHEAT',
      color: '#ef4444',
    },
  ],
  getBossForWave(waveNumber) {
    const catalog = this.BOSS_CATALOG;
    const index = (waveNumber - 1) % catalog.length;
    const variantLevel = Math.floor((waveNumber - 1) / catalog.length);
    const base = catalog[index];

    const variantTitles = [
      '',
      ' // OVERCLOCKED VARIANT',
      ' // INFERNAL PRIME VARIANT',
      ' // APEX MUTANT VARIANT',
      ' // OMEGA CORRUPTION',
    ];
    const suffix = variantTitles[Math.min(variantLevel, variantTitles.length - 1)];

    return {
      wave: waveNumber,
      variantLevel: variantLevel,
      id: base.id,
      name: base.name + (variantLevel > 0 ? ` [V${variantLevel + 1}]` : ''),
      title: base.baseTitle + suffix,
      icon: base.icon,
      restraintName: base.restraintName,
      minWraps: base.minWraps + variantLevel,
      maxWraps: base.maxWraps + variantLevel,
      rewardCredits: base.rewardCredits + (variantLevel * 300),
      rewardItem: base.rewardItem,
      unlockedError: base.unlockedError,
      color: variantLevel === 0 ? base.color : (variantLevel === 1 ? '#c084fc' : '#38bdf8'),
    };
  },
  COLORS: {
    BG_TILE_LIGHT: '#111726',
    BG_TILE_DARK: '#0d121e',
    GRID_LINE: '#192237',
    PLAYER: '#00f3ff',
    PLAYER_TRAIL: 'rgba(0, 243, 255, 0.25)',
    RACK_OK: '#1e293b',
    RACK_OK_BORDER: '#334155',
    RACK_LED_GREEN: '#00ff9d',
    RACK_LED_AMBER: '#ffb800',
    RACK_LED_RED: '#ff2a55',
    ALERT_PULSE: 'rgba(255, 42, 85, 0.3)',
    CABLE_ORANGE: '#ff8800',
    CABLE_GLOW: 'rgba(255, 136, 0, 0.4)',
    CABLE_CONNECTED: '#00ff9d',
    CABLE_CHAIN: '#e879f9',
    CABLE_CHAIN_GLOW: 'rgba(232, 121, 249, 0.4)',
    TARGET_BEACON: '#00ff9d',
    CONSOLE_CYAN: '#00f3ff',
    CONSOLE_AMBER: '#ffb800',
    TELEPORTER_ALPHA: '#00f3ff',
    TELEPORTER_BETA: '#e024c3',
    TELEPORTER_LINK: 'rgba(0, 243, 255, 0.35)',
  },

  // ==========================================================================
  // SCENARIO DEFINITIONS (Level Selection)
  // ==========================================================================
  SCENARIOS: {
    beginner: {
      id: 'beginner',
      name: 'BEGINNER DEPLOYMENT',
      subtitle: 'SCENARIO 1 // TRAINING FACILITY',
      description: 'A compact server room with fewer racks. Perfect for learning the ropes before tackling the full warehouse.',
      serverCount: 50,
      locked: false,
      world: { WIDTH: 2600, HEIGHT: 2300, TILE_SIZE: 64 },
      racks: { WIDTH: 58, HEIGHT: 92, ROW_SPACING_X: 300, RACK_SPACING_Y: 150, AISLE_BREAK_EVERY: 6 },
      difficulty: {
        INITIAL_SPAWN_INTERVAL: 14.0,
        MIN_SPAWN_INTERVAL: 4.5,
        RAMP_DURATION: 360,
        INITIAL_MAX_ERRORS: 1,
        PEAK_MAX_ERRORS: 5,
      },
      boss: { TRIGGER_TIME: 180 },
      maxDestroyedAllowed: 10,
      icon: '🖥️',
      accentColor: '#00f3ff',
      tags: ['50 SERVERS', '10 LOSS LIMIT', '3m BOSSES'],
    },
    classic: {
      id: 'classic',
      name: 'CLASSIC WAREHOUSE',
      subtitle: 'ORIGINAL SCENARIO // FULL DEPLOYMENT',
      description: 'The original full-scale data center with maximum server density and aggressive fault escalation.',
      serverCount: null, // dynamic based on layout
      locked: false,
      world: { WIDTH: 4200, HEIGHT: 3200, TILE_SIZE: 64 },
      racks: { WIDTH: 58, HEIGHT: 92, ROW_SPACING_X: 300, RACK_SPACING_Y: 155, AISLE_BREAK_EVERY: 5 },
      difficulty: {
        INITIAL_SPAWN_INTERVAL: 12.0,
        MIN_SPAWN_INTERVAL: 3.5,
        RAMP_DURATION: 360,
        INITIAL_MAX_ERRORS: 2,
        PEAK_MAX_ERRORS: 6,
      },
      boss: { TRIGGER_TIME: 180 },
      maxDestroyedAllowed: 20,
      icon: '🏭',
      accentColor: '#ffb800',
      tags: ['100+ SERVERS', '20 LOSS LIMIT', '3m BOSSES'],
    },
    scenario_3: {
      id: 'scenario_3',
      name: 'OVERCLOCKED FACILITY',
      subtitle: 'SCENARIO 3 // HIGH DENSITY',
      description: 'A hyper-dense server farm with tighter aisles and accelerated fault rates.',
      locked: true,
      icon: '⚡',
      accentColor: '#a855f7',
      tags: ['COMING SOON'],
    },
    scenario_4: {
      id: 'scenario_4',
      name: 'ARCTIC DATA BUNKER',
      subtitle: 'SCENARIO 4 // EXTREME COLD',
      description: 'Sub-zero cooling systems create icy floors with near-zero friction drift physics.',
      locked: true,
      icon: '❄️',
      accentColor: '#38bdf8',
      tags: ['COMING SOON'],
    },
    scenario_5: {
      id: 'scenario_5',
      name: 'EMERGENCY PROTOCOL',
      subtitle: 'SCENARIO 5 // SURVIVAL',
      description: 'Start with half the servers already failing. Hold uptime as long as possible.',
      locked: true,
      icon: '🚨',
      accentColor: '#ff2a55',
      tags: ['COMING SOON'],
    },
    scenario_6: {
      id: 'scenario_6',
      name: 'QUANTUM MAINFRAME',
      subtitle: 'SCENARIO 6 // ENDGAME',
      description: 'A massive quantum computing complex with unprecedented scale and difficulty.',
      locked: true,
      icon: '🌌',
      accentColor: '#e024c3',
      tags: ['COMING SOON'],
    },
  },
};

// ============================================================================
// Virtual Tracking Camera (Smooth Lerp + Explosion Shake)
// ============================================================================
class Camera2D {
  constructor(viewportWidth, viewportHeight) {
    this.x = CONFIG.WORLD.WIDTH / 2;
    this.y = CONFIG.WORLD.HEIGHT / 2;
    this.targetX = this.x;
    this.targetY = this.y;
    this.viewportWidth = viewportWidth;
    this.viewportHeight = viewportHeight;
    this.shakeIntensity = 0;
    this.shakeDuration = 0;
  }

  resize(width, height) {
    this.viewportWidth = width;
    this.viewportHeight = height;
  }

  shake(intensity = 18, duration = 0.6) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeDuration = Math.max(this.shakeDuration, duration);
  }

  update(target, dt) {
    if (typeof target === 'number') {
      dt = target;
      target = null;
    }
    const tx = (target && typeof target.x === 'number') ? target.x : this.targetX;
    const ty = (target && typeof target.y === 'number') ? target.y : this.targetY;
    const tvx = (target && typeof target.vx === 'number') ? target.vx : 0;
    const tvy = (target && typeof target.vy === 'number') ? target.vy : 0;

    const lookaheadX = tvx * CONFIG.CAMERA.LOOKAHEAD_FACTOR;
    const lookaheadY = tvy * CONFIG.CAMERA.LOOKAHEAD_FACTOR;

    this.targetX = tx + lookaheadX;
    this.targetY = ty + lookaheadY;

    this.x += (this.targetX - this.x) * CONFIG.CAMERA.LERP_SPEED;
    this.y += (this.targetY - this.y) * CONFIG.CAMERA.LERP_SPEED;

    const halfW = this.viewportWidth / 2;
    const halfH = this.viewportHeight / 2;
    this.x = Math.max(halfW, Math.min(CONFIG.WORLD.WIDTH - halfW, this.x));
    this.y = Math.max(halfH, Math.min(CONFIG.WORLD.HEIGHT - halfH, this.y));

    if (isNaN(this.x)) this.x = CONFIG.WORLD.WIDTH / 2;
    if (isNaN(this.y)) this.y = CONFIG.WORLD.HEIGHT / 2;

    // Apply visceral screen shake
    if (this.shakeDuration > 0) {
      this.shakeDuration -= (dt || 0.016);
      const ox = (Math.random() * 2 - 1) * this.shakeIntensity;
      const oy = (Math.random() * 2 - 1) * this.shakeIntensity;
      this.x += ox;
      this.y += oy;
      this.shakeIntensity = Math.max(0, this.shakeIntensity - 24 * (dt || 0.016));
    }
  }

  toScreen(worldX, worldY) {
    return {
      x: worldX - (this.x - this.viewportWidth / 2),
      y: worldY - (this.y - this.viewportHeight / 2)
    };
  }

  toWorld(screenX, screenY) {
    return {
      x: screenX + (this.x - this.viewportWidth / 2),
      y: screenY + (this.y - this.viewportHeight / 2)
    };
  }

  isBoundingBoxVisible(x, y, w, h, margin = CONFIG.CAMERA.CULL_MARGIN) {
    const left = this.x - this.viewportWidth / 2 - margin;
    const right = this.x + this.viewportWidth / 2 + margin;
    const top = this.y - this.viewportHeight / 2 - margin;
    const bottom = this.y + this.viewportHeight / 2 + margin;

    return (x + w >= left && x <= right && y + h >= top && y <= bottom);
  }
}

// ============================================================================
// Particle Spark & Explosion Effect System
// ============================================================================
class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  spawnSparks(x, y, count = 16, color = '#00ff9d') {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 180;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        decay: 1.6 + Math.random() * 1.6,
        color,
        size: 2 + Math.random() * 2.5,
      });
    }
  }

  spawnExplosion(x, y) {
    const colors = ['#ff2a55', '#ff7700', '#ffe600', '#ffffff', '#475569', '#1e293b'];
    for (let i = 0; i < 55; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 80 + Math.random() * 280;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        decay: 1.0 + Math.random() * 1.6,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 3 + Math.random() * 5.0,
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= p.decay * dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(ctx, cam, isOptimized = false) {
    if (isOptimized) {
      for (const p of this.particles) {
        if (!cam.isBoundingBoxVisible(p.x - 5, p.y - 5, 10, 10)) continue;
        const screenPos = cam.toScreen(p.x, p.y);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillRect(screenPos.x - p.size, screenPos.y - p.size, p.size * 2, p.size * 2);
      }
    } else {
      for (const p of this.particles) {
        if (!cam.isBoundingBoxVisible(p.x - 5, p.y - 5, 10, 10)) continue;
        const screenPos = cam.toScreen(p.x, p.y);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.beginPath();
        ctx.arc(screenPos.x, screenPos.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1.0;
  }
}

// ============================================================================
// Patch Cable Entity
// ============================================================================
class PatchCable {
  constructor(sourceRack, targetRack) {
    this.sourceRack = sourceRack;
    this.targetRack = targetRack;
    this.isConnected = false;
    this.sourcePoint = {
      x: sourceRack.x + sourceRack.width / 2,
      y: sourceRack.y + sourceRack.height / 2,
    };
    this.targetPoint = {
      x: targetRack.x + targetRack.width / 2,
      y: targetRack.y + targetRack.height / 2,
    };

    this.nodes = [
      { x: this.sourcePoint.x, y: this.sourcePoint.y },
      { x: this.sourcePoint.x, y: this.sourcePoint.y },
      { x: this.sourcePoint.x, y: this.sourcePoint.y },
      { x: this.sourcePoint.x, y: this.sourcePoint.y },
    ];

    this.packetProgress = [0.0, 0.33, 0.66];
    this.color = CONFIG.COLORS.CABLE_ORANGE;
  }

  update(player, dt) {
    const endX = this.isConnected ? this.targetPoint.x : player.x;
    const endY = this.isConnected ? this.targetPoint.y : player.y;

    const count = this.nodes.length;
    this.nodes[0].x = this.sourcePoint.x;
    this.nodes[0].y = this.sourcePoint.y;
    this.nodes[count - 1].x = endX;
    this.nodes[count - 1].y = endY;

    for (let i = 1; i < count - 1; i++) {
      const factor = i / (count - 1);
      const targetInterpX = this.sourcePoint.x + (endX - this.sourcePoint.x) * factor;
      const targetInterpY = this.sourcePoint.y + (endY - this.sourcePoint.y) * factor;
      this.nodes[i].x += (targetInterpX - this.nodes[i].x) * (0.25 * 60 * dt);
      this.nodes[i].y += (targetInterpY - this.nodes[i].y) * (0.25 * 60 * dt);
    }

    if (this.isConnected) {
      for (let i = 0; i < this.packetProgress.length; i++) {
        this.packetProgress[i] = (this.packetProgress[i] + 0.85 * dt) % 1.0;
      }
    }
  }

  connect(targetRack) {
    this.isConnected = true;
    this.targetRack = targetRack;
    this.targetPoint = {
      x: targetRack.x + targetRack.width / 2,
      y: targetRack.y + targetRack.height / 2,
    };
    this.color = CONFIG.COLORS.CABLE_CONNECTED;
  }

  render(ctx, cam) {
    const screenNodes = this.nodes.map(n => cam.toScreen(n.x, n.y));

    // Outer Glow
    ctx.beginPath();
    ctx.moveTo(screenNodes[0].x, screenNodes[0].y);
    for (let i = 1; i < screenNodes.length - 1; i++) {
      const xc = (screenNodes[i].x + screenNodes[i + 1].x) / 2;
      const yc = (screenNodes[i].y + screenNodes[i + 1].y) / 2;
      ctx.quadraticCurveTo(screenNodes[i].x, screenNodes[i].y, xc, yc);
    }
    ctx.lineTo(screenNodes[screenNodes.length - 1].x, screenNodes[screenNodes.length - 1].y);

    ctx.strokeStyle = this.isConnected ? 'rgba(0, 255, 157, 0.25)' : CONFIG.COLORS.CABLE_GLOW;
    ctx.lineWidth = 6;
    ctx.stroke();

    // Core Wire
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Connector ends
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(screenNodes[0].x, screenNodes[0].y, 4, 0, Math.PI * 2);
    ctx.arc(screenNodes[screenNodes.length - 1].x, screenNodes[screenNodes.length - 1].y, 4, 0, Math.PI * 2);
    ctx.fill();

    // Data packets
    if (this.isConnected) {
      for (const prog of this.packetProgress) {
        const idx = Math.floor(prog * (screenNodes.length - 1));
        const subProg = (prog * (screenNodes.length - 1)) - idx;
        const n1 = screenNodes[idx];
        const n2 = screenNodes[Math.min(idx + 1, screenNodes.length - 1)];
        const px = n1.x + (n2.x - n1.x) * subProg;
        const py = n1.y + (n2.y - n1.y) * subProg;

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

// ============================================================================
// Multi-Hop Daisy-Chain Cable Entity (Runs cord across multiple servers)
// ============================================================================
class MultiHopCable {
  constructor(sourceRack, hopRacks) {
    this.sourceRack = sourceRack;
    this.hops = hopRacks;
    this.currentHopIndex = 1;
    this.completedSegments = [];
    this.isConnected = false;
    this.color = CONFIG.COLORS.CABLE_CHAIN || '#e879f9';

    this.activeSegment = new PatchCable(this.hops[0], this.hops[1]);
    this.activeSegment.color = this.color;
  }

  getCurrentTargetRack() {
    return this.hops[this.currentHopIndex] || null;
  }

  advanceHop(nearRack) {
    this.activeSegment.connect(nearRack);
    this.completedSegments.push(this.activeSegment);

    this.currentHopIndex++;

    if (this.currentHopIndex < this.hops.length) {
      nearRack.isTargetDestination = false;
      const nextTarget = this.hops[this.currentHopIndex];
      nextTarget.isTargetDestination = true;

      this.activeSegment = new PatchCable(nearRack, nextTarget);
      this.activeSegment.color = this.color;
      return false;
    } else {
      nearRack.isTargetDestination = false;
      this.isConnected = true;
      this.activeSegment = null;
      return true;
    }
  }

  update(player, dt) {
    for (const seg of this.completedSegments) {
      seg.update(player, dt);
    }
    if (!this.isConnected && this.activeSegment) {
      this.activeSegment.update(player, dt);
    }
  }

  render(ctx, cam) {
    for (const seg of this.completedSegments) {
      seg.render(ctx, cam);
    }
    if (!this.isConnected && this.activeSegment) {
      this.activeSegment.render(ctx, cam);
    }
  }
}

// ============================================================================
// High-Voltage Containment Wire Entity (Physically coils around Corrupted Bug Boss)
// ============================================================================
class ContainmentWire {
  constructor(sourceRack, boss) {
    this.sourceRack = sourceRack;
    this.boss = boss;
    this.isConnected = false;
    this.sourcePoint = {
      x: sourceRack.x + sourceRack.width / 2,
      y: sourceRack.y + sourceRack.height / 2,
    };
    this.targetRack = sourceRack;

    // Lead-in nodes: from host server rack to boss entry point
    this.leadInNodes = [
      { x: this.sourcePoint.x, y: this.sourcePoint.y },
      { x: this.sourcePoint.x, y: this.sourcePoint.y },
      { x: this.sourcePoint.x, y: this.sourcePoint.y },
      { x: this.sourcePoint.x, y: this.sourcePoint.y },
    ];

    // Trailing nodes: from boss exit point to player cart
    this.trailingNodes = [
      { x: this.sourcePoint.x, y: this.sourcePoint.y },
      { x: this.sourcePoint.x, y: this.sourcePoint.y },
      { x: this.sourcePoint.x, y: this.sourcePoint.y },
      { x: this.sourcePoint.x, y: this.sourcePoint.y },
    ];

    this.packetProgress = [0.0, 0.25, 0.5, 0.75];
    this.color = boss.cableColor || boss.color || '#ff8800';
    this.glowColor = boss.glowColor || 'rgba(255, 136, 0, 0.45)';
    this.sparkTimer = 0;
  }

  update(player, dt, game) {
    const boss = this.boss;
    if (!boss || !boss.isAlive) {
      return;
    }

    const pDist = Math.hypot(player.x - boss.x, player.y - boss.y);
    const curAngle = Math.atan2(player.y - boss.y, player.x - boss.x);

    // Entry angle from boss to host server rack
    const srcAngle = Math.atan2(this.sourcePoint.y - boss.y, this.sourcePoint.x - boss.x);
    const coilRadius = 38;

    // Entry tangent point on boss perimeter
    const entryX = boss.x + Math.cos(srcAngle) * coilRadius;
    const entryY = boss.y + Math.sin(srcAngle) * coilRadius;

    // Update Lead-In Nodes (Host Rack -> Boss Entry Point)
    const leadCount = this.leadInNodes.length;
    this.leadInNodes[0].x = this.sourcePoint.x;
    this.leadInNodes[0].y = this.sourcePoint.y;
    this.leadInNodes[leadCount - 1].x = entryX;
    this.leadInNodes[leadCount - 1].y = entryY;

    for (let i = 1; i < leadCount - 1; i++) {
      const factor = i / (leadCount - 1);
      const tx = this.sourcePoint.x + (entryX - this.sourcePoint.x) * factor;
      const ty = this.sourcePoint.y + (entryY - this.sourcePoint.y) * factor;
      this.leadInNodes[i].x += (tx - this.leadInNodes[i].x) * (0.32 * 60 * dt);
      this.leadInNodes[i].y += (ty - this.leadInNodes[i].y) * (0.32 * 60 * dt);
    }

    // Wrapping Physics Tracking (Supports Clockwise and Counter-Clockwise with Reversal/Unwinding)
    const canWrapNow = typeof boss.canAcceptRopeWrap === 'function' ? boss.canAcceptRopeWrap() : true;
    const maxWrapDist = 440; // Proximity to accumulate wraps
    if (canWrapNow && pDist < maxWrapDist) {
      if (boss.lastPlayerAngle !== null) {
        let diff = curAngle - boss.lastPlayerAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;

        if (Math.abs(diff) > 0.0001) {
          // If no active wrap direction (or completely unwound back to 0), adopt new movement direction
          if (!boss.wrapDirection || (boss.completedWraps === 0 && (boss.currentWrapAngle || 0) <= 0.0001)) {
            if (Math.abs(diff) > 0.005) {
              boss.wrapDirection = Math.sign(diff);
            }
          }

          const dir = boss.wrapDirection || 1;
          const progressDelta = diff * dir;
          let newAngle = (boss.currentWrapAngle || 0) + progressDelta;

          // Forward wrapping: complete full 360-degree revolutions
          while (newAngle >= Math.PI * 2 - 0.001) {
            boss.completedWraps++;
            newAngle = Math.max(0, newAngle - Math.PI * 2);
            boss.flinchTimer = 0.4;

            if (game) {
              game.camera.shake(20, 0.5);
              game.particles.spawnSparks(boss.x, boss.y, 50, boss.cableColor || '#00ff9d');
              game.particles.spawnSparks(boss.x, boss.y, 35, '#00f3ff');
              game.particles.spawnSparks(boss.x, boss.y, 25, '#ffffff');
              game.sound.playBossWrapCinch();
              const rName = boss.restraintName || 'COIL';
              const dirLabel = boss.wrapDirection > 0 ? 'CLOCKWISE' : 'COUNTER-CLOCKWISE';
              game.showTemporaryToast(`⚡ ${rName} ${boss.completedWraps}/${boss.maxWraps} CINCHED! [${dirLabel}]`);
              game.updateBossHUD();

              if (boss.completedWraps >= boss.maxWraps) {
                boss.currentWrapAngle = 0;
                if (game.defeatBoss) {
                  game.defeatBoss(boss);
                } else {
                  game.defeatBugBoss();
                }
                return;
              }
            }
          }

          // Reverse unwinding: if player reverses, unwind in-progress and completed wraps
          while (newAngle < 0) {
            if (boss.completedWraps > 0) {
              boss.completedWraps--;
              newAngle += Math.PI * 2;
              boss.flinchTimer = 0.25;

              if (game) {
                game.camera.shake(10, 0.3);
                game.particles.spawnSparks(boss.x, boss.y, 30, '#ffaa00');
                game.particles.spawnSparks(boss.x, boss.y, 20, '#ff0055');
                game.sound.playBossWrapUnwind();
                const rName = boss.restraintName || 'COIL';
                game.showTemporaryToast(`↩️ ${rName} UNWOUND! [${boss.completedWraps}/${boss.maxWraps}]`, '↩️');
                game.updateBossHUD();
              }
            } else {
              // No completed wraps remaining and newAngle < 0:
              // The rope has completely unwound and player is continuing in reverse!
              // Switch wrap direction so the player now begins wrapping in the reverse direction!
              boss.wrapDirection = -boss.wrapDirection;
              newAngle = -newAngle;
              if (newAngle >= Math.PI * 2 - 0.001) {
                while (newAngle >= Math.PI * 2 - 0.001) {
                  boss.completedWraps++;
                  newAngle = Math.max(0, newAngle - Math.PI * 2);
                }
              }
              break;
            }
          }

          boss.currentWrapAngle = Math.max(0, newAngle);
          if (boss.completedWraps === 0 && boss.currentWrapAngle <= 0.0001) {
            boss.wrapDirection = 0;
            boss.currentWrapAngle = 0;
          }
        }
      }
      boss.lastPlayerAngle = curAngle;
    } else {
      boss.lastPlayerAngle = curAngle;
    }

    // Determine Exit Point where wire leaves monster to player
    let exitX = entryX;
    let exitY = entryY;

    if (boss.completedWraps === 0 && (boss.currentWrapAngle || 0) < 0.06) {
      exitX = this.sourcePoint.x;
      exitY = this.sourcePoint.y;
    } else {
      const dir = boss.wrapDirection || 1;
      const currentAngle = srcAngle + (boss.currentWrapAngle || 0) * dir;
      const wrapSlot = Math.min(boss.maxWraps - 1, boss.completedWraps);
      const spineOff = (wrapSlot - (boss.maxWraps - 1) / 2) * 8.5;
      const r = coilRadius + wrapSlot * 2.0;

      const cosF = Math.cos(boss.facingAngle);
      const sinF = Math.sin(boss.facingAngle);

      exitX = boss.x + Math.cos(currentAngle) * r + spineOff * cosF;
      exitY = boss.y + Math.sin(currentAngle) * r + spineOff * sinF;
    }

    // Update Trailing Nodes (Boss Exit Point -> Player Cart)
    const trailCount = this.trailingNodes.length;
    this.trailingNodes[0].x = exitX;
    this.trailingNodes[0].y = exitY;
    this.trailingNodes[trailCount - 1].x = player.x;
    this.trailingNodes[trailCount - 1].y = player.y;

    for (let i = 1; i < trailCount - 1; i++) {
      const factor = i / (trailCount - 1);
      const tx = exitX + (player.x - exitX) * factor;
      const ty = exitY + (player.y - exitY) * factor;
      this.trailingNodes[i].x += (tx - this.trailingNodes[i].x) * (0.35 * 60 * dt);
      this.trailingNodes[i].y += (ty - this.trailingNodes[i].y) * (0.35 * 60 * dt);
    }

    // Advance high-voltage energy packet animations
    for (let i = 0; i < this.packetProgress.length; i++) {
      this.packetProgress[i] = (this.packetProgress[i] + 1.2 * dt) % 1.0;
    }

    // Periodic electrical sparks at contact pinch points
    this.sparkTimer += dt;
    if (this.sparkTimer > 0.12 && (boss.completedWraps > 0 || boss.currentWrapAngle > 0.2)) {
      this.sparkTimer = 0;
      if (game && Math.random() < 0.6) {
        const randTurn = Math.random() * ((boss.completedWraps || 0) + (boss.currentWrapAngle ? 1 : 0));
        const slot = Math.floor(randTurn);
        const spineOff = (slot - (boss.maxWraps - 1) / 2) * 8.5;
        const sparkAng = Math.random() * Math.PI * 2;
        const r = coilRadius + slot * 2.0;
        const sx = boss.x + Math.cos(sparkAng) * r + spineOff * Math.cos(boss.facingAngle);
        const sy = boss.y + Math.sin(sparkAng) * r + spineOff * Math.sin(boss.facingAngle);
        game.particles.spawnSparks(sx, sy, 3, '#00ff9d');
      }
    }
  }

  render(ctx, cam) {
    const boss = this.boss;
    const isWrapping = boss && boss.isAlive && (boss.completedWraps > 0 || (boss.currentWrapAngle || 0) > 0.06);

    if (!isWrapping) {
      // Prior to wrapping, render as single trailing cord from host rack to player cart
      const screenNodes = this.trailingNodes.map(n => cam.toScreen(n.x, n.y));
      screenNodes[0] = cam.toScreen(this.sourcePoint.x, this.sourcePoint.y);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(screenNodes[0].x, screenNodes[0].y);
      for (let i = 1; i < screenNodes.length - 1; i++) {
        const xc = (screenNodes[i].x + screenNodes[i + 1].x) / 2;
        const yc = (screenNodes[i].y + screenNodes[i + 1].y) / 2;
        ctx.quadraticCurveTo(screenNodes[i].x, screenNodes[i].y, xc, yc);
      }
      ctx.lineTo(screenNodes[screenNodes.length - 1].x, screenNodes[screenNodes.length - 1].y);
      ctx.strokeStyle = this.glowColor;
      ctx.lineWidth = 7;
      ctx.stroke();

      ctx.strokeStyle = this.color;
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(screenNodes[0].x, screenNodes[0].y, 4, 0, Math.PI * 2);
      ctx.arc(screenNodes[screenNodes.length - 1].x, screenNodes[screenNodes.length - 1].y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // 1. Render Floor Lead-In (Source Rack -> Boss Entry Point)
    const leadScreen = this.leadInNodes.map(n => cam.toScreen(n.x, n.y));
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(leadScreen[0].x, leadScreen[0].y);
    for (let i = 1; i < leadScreen.length - 1; i++) {
      const xc = (leadScreen[i].x + leadScreen[i + 1].x) / 2;
      const yc = (leadScreen[i].y + leadScreen[i + 1].y) / 2;
      ctx.quadraticCurveTo(leadScreen[i].x, leadScreen[i].y, xc, yc);
    }
    ctx.lineTo(leadScreen[leadScreen.length - 1].x, leadScreen[leadScreen.length - 1].y);
    ctx.strokeStyle = 'rgba(255, 136, 0, 0.4)';
    ctx.lineWidth = 7;
    ctx.stroke();

    ctx.strokeStyle = '#ff8800';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(leadScreen[0].x, leadScreen[0].y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Render Trailing Lead-Out (Boss Exit Point -> Player Cart)
    const trailScreen = this.trailingNodes.map(n => cam.toScreen(n.x, n.y));
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(trailScreen[0].x, trailScreen[0].y);
    for (let i = 1; i < trailScreen.length - 1; i++) {
      const xc = (trailScreen[i].x + trailScreen[i + 1].x) / 2;
      const yc = (trailScreen[i].y + trailScreen[i + 1].y) / 2;
      ctx.quadraticCurveTo(trailScreen[i].x, trailScreen[i].y, xc, yc);
    }
    ctx.lineTo(trailScreen[trailScreen.length - 1].x, trailScreen[trailScreen.length - 1].y);

    ctx.strokeStyle = 'rgba(0, 255, 157, 0.45)';
    ctx.lineWidth = 7;
    ctx.stroke();

    ctx.strokeStyle = '#00ff9d';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(trailScreen[trailScreen.length - 1].x, trailScreen[trailScreen.length - 1].y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  renderCoilsOnBoss(ctx, cam) {
    const boss = this.boss;
    if (!boss || !boss.isAlive) return;

    const completed = boss.completedWraps || 0;
    const currentWrap = boss.currentWrapAngle || 0;
    if (completed === 0 && currentWrap < 0.05) return;

    const srcAngle = Math.atan2(this.sourcePoint.y - boss.y, this.sourcePoint.x - boss.x);
    const dir = boss.wrapDirection || 1;
    const cosF = Math.cos(boss.facingAngle);
    const sinF = Math.sin(boss.facingAngle);
    const baseRadius = 38;

    ctx.save();

    // 1. Render all locked completed 360-degree cinched coils
    for (let i = 0; i < completed; i++) {
      const spineOff = (i - (boss.maxWraps - 1) / 2) * 8.5;
      const r = baseRadius + i * 2.0;

      ctx.beginPath();
      const step = Math.PI / 20;
      for (let a = 0; a <= Math.PI * 2 + 0.01; a += step) {
        const wx = boss.x + Math.cos(a) * r + spineOff * cosF;
        const wy = boss.y + Math.sin(a) * r + spineOff * sinF;
        const sp = cam.toScreen(wx, wy);
        if (a === 0) ctx.moveTo(sp.x, sp.y);
        else ctx.lineTo(sp.x, sp.y);
      }

      ctx.strokeStyle = i % 2 === 0 ? 'rgba(0, 255, 157, 0.55)' : 'rgba(255, 136, 0, 0.55)';
      ctx.lineWidth = 8;
      ctx.stroke();

      ctx.strokeStyle = i % 2 === 0 ? '#00ff9d' : '#ff8800';
      ctx.lineWidth = 4.5;
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Cinch clamp buckle on the coil
      const clampAng = srcAngle + i * 0.55 * dir;
      const cx = boss.x + Math.cos(clampAng) * r + spineOff * cosF;
      const cy = boss.y + Math.sin(clampAng) * r + spineOff * sinF;
      const csp = cam.toScreen(cx, cy);

      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#00ff9d';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(csp.x, csp.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(csp.x, csp.y, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Render In-Progress Active Coil wrapping around monster in real-time
    if (currentWrap > 0.05) {
      const activeSlot = Math.min(boss.maxWraps - 1, completed);
      const spineOff = (activeSlot - (boss.maxWraps - 1) / 2) * 8.5;
      const r = baseRadius + activeSlot * 2.0;

      ctx.beginPath();
      const totalArc = currentWrap;
      const steps = Math.max(6, Math.floor((totalArc / (Math.PI * 2)) * 44));
      const stepAngle = totalArc / steps;

      for (let s = 0; s <= steps; s++) {
        const a = srcAngle + (s * stepAngle * dir);
        const wx = boss.x + Math.cos(a) * r + spineOff * cosF;
        const wy = boss.y + Math.sin(a) * r + spineOff * sinF;
        const sp = cam.toScreen(wx, wy);
        if (s === 0) ctx.moveTo(sp.x, sp.y);
        else ctx.lineTo(sp.x, sp.y);
      }

      ctx.strokeStyle = 'rgba(0, 243, 255, 0.65)';
      ctx.lineWidth = 8;
      ctx.stroke();

      ctx.strokeStyle = '#00f3ff';
      ctx.lineWidth = 4.5;
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Glowing contact head spark where wire leads off
      const headAngle = srcAngle + (totalArc * dir);
      const hx = boss.x + Math.cos(headAngle) * r + spineOff * cosF;
      const hy = boss.y + Math.sin(headAngle) * r + spineOff * sinF;
      const hsp = cam.toScreen(hx, hy);

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(hsp.x, hsp.y, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(0, 243, 255, 0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hsp.x, hsp.y, 7 + Math.sin(performance.now() * 0.02) * 2.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}

// ============================================================================
// Heavy High-Tensile Restraint Rope Entity (Retrieved from Supplies Closet)
// ============================================================================
class RestraintRope extends ContainmentWire {
  constructor(sourceStation, boss) {
    super(sourceStation, boss);
    this.sourceStation = sourceStation;
    this.isRope = true;
    this.color = '#d97706'; // Braided hemp/nylon amber
    this.glowColor = 'rgba(217, 119, 6, 0.4)';
  }

  render(ctx, cam) {
    const boss = this.boss;
    const isWrapping = boss && boss.isAlive && (boss.completedWraps > 0 || (boss.currentWrapAngle || 0) > 0.06);

    if (!isWrapping) {
      // Prior to wrapping, render as braided rope from supplies closet to player cart
      const screenNodes = this.trailingNodes.map(n => cam.toScreen(n.x, n.y));
      screenNodes[0] = cam.toScreen(this.sourcePoint.x, this.sourcePoint.y);

      ctx.save();
      // Base dark hemp outline
      ctx.beginPath();
      ctx.moveTo(screenNodes[0].x, screenNodes[0].y);
      for (let i = 1; i < screenNodes.length - 1; i++) {
        const xc = (screenNodes[i].x + screenNodes[i + 1].x) / 2;
        const yc = (screenNodes[i].y + screenNodes[i + 1].y) / 2;
        ctx.quadraticCurveTo(screenNodes[i].x, screenNodes[i].y, xc, yc);
      }
      ctx.lineTo(screenNodes[screenNodes.length - 1].x, screenNodes[screenNodes.length - 1].y);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 7.5;
      ctx.stroke();

      // Braided amber body
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4.5;
      ctx.stroke();

      // Twisted fiber thread highlights
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Spool ring and carabiner anchor
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(screenNodes[0].x, screenNodes[0].y, 5, 0, Math.PI * 2);
      ctx.arc(screenNodes[screenNodes.length - 1].x, screenNodes[screenNodes.length - 1].y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // 1. Lead-in from Supplies Closet to Boss entry point
    const leadScreen = this.leadInNodes.map(n => cam.toScreen(n.x, n.y));
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(leadScreen[0].x, leadScreen[0].y);
    for (let i = 1; i < leadScreen.length - 1; i++) {
      const xc = (leadScreen[i].x + leadScreen[i + 1].x) / 2;
      const yc = (leadScreen[i].y + leadScreen[i + 1].y) / 2;
      ctx.quadraticCurveTo(leadScreen[i].x, leadScreen[i].y, xc, yc);
    }
    ctx.lineTo(leadScreen[leadScreen.length - 1].x, leadScreen[leadScreen.length - 1].y);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 7.5;
    ctx.stroke();

    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4.5;
    ctx.stroke();

    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 2. Trailing Lead-Out from Boss Exit point to Player Cart
    const trailScreen = this.trailingNodes.map(n => cam.toScreen(n.x, n.y));
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(trailScreen[0].x, trailScreen[0].y);
    for (let i = 1; i < trailScreen.length - 1; i++) {
      const xc = (trailScreen[i].x + trailScreen[i + 1].x) / 2;
      const yc = (trailScreen[i].y + trailScreen[i + 1].y) / 2;
      ctx.quadraticCurveTo(trailScreen[i].x, trailScreen[i].y, xc, yc);
    }
    ctx.lineTo(trailScreen[trailScreen.length - 1].x, trailScreen[trailScreen.length - 1].y);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 7.5;
    ctx.stroke();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4.5;
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  renderCoilsOnBoss(ctx, cam) {
    const boss = this.boss;
    if (!boss || !boss.isAlive) return;

    const completed = boss.completedWraps || 0;
    const currentWrap = boss.currentWrapAngle || 0;
    if (completed === 0 && currentWrap < 0.05) return;

    const srcAngle = Math.atan2(this.sourcePoint.y - boss.y, this.sourcePoint.x - boss.x);
    const dir = boss.wrapDirection || 1;
    const cosF = Math.cos(boss.facingAngle);
    const sinF = Math.sin(boss.facingAngle);
    const baseRadius = 38;

    ctx.save();

    // 1. Render all locked completed cinched rope coils
    for (let i = 0; i < completed; i++) {
      const spineOff = (i - (boss.maxWraps - 1) / 2) * 8.5;
      const r = baseRadius + i * 2.0;

      ctx.beginPath();
      const step = Math.PI / 20;
      for (let a = 0; a <= Math.PI * 2 + 0.01; a += step) {
        const wx = boss.x + Math.cos(a) * r + spineOff * cosF;
        const wy = boss.y + Math.sin(a) * r + spineOff * sinF;
        const sp = cam.toScreen(wx, wy);
        if (a === 0) ctx.moveTo(sp.x, sp.y);
        else ctx.lineTo(sp.x, sp.y);
      }

      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 8;
      ctx.stroke();

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Knotted rope hitch buckle with steel iron carabiner
      const clampAng = srcAngle + i * 0.55 * dir;
      const cx = boss.x + Math.cos(clampAng) * r + spineOff * cosF;
      const cy = boss.y + Math.sin(clampAng) * r + spineOff * sinF;
      const csp = cam.toScreen(cx, cy);

      // Knot hitch
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(csp.x, csp.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(csp.x, csp.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Render In-Progress Active Rope Coil
    if (currentWrap > 0.05) {
      const activeSlot = Math.min(boss.maxWraps - 1, completed);
      const spineOff = (activeSlot - (boss.maxWraps - 1) / 2) * 8.5;
      const r = baseRadius + activeSlot * 2.0;

      ctx.beginPath();
      const totalArc = currentWrap;
      const steps = Math.max(6, Math.floor((totalArc / (Math.PI * 2)) * 44));
      const stepAngle = totalArc / steps;

      for (let s = 0; s <= steps; s++) {
        const a = srcAngle + (s * stepAngle * dir);
        const wx = boss.x + Math.cos(a) * r + spineOff * cosF;
        const wy = boss.y + Math.sin(a) * r + spineOff * sinF;
        const sp = cam.toScreen(wx, wy);
        if (s === 0) ctx.moveTo(sp.x, sp.y);
        else ctx.lineTo(sp.x, sp.y);
      }

      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 8;
      ctx.stroke();

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }
}

// ============================================================================
// Rack Heavy Restraint Rope (Wraps 360° around a Corrupted File Server Rack)
// ============================================================================
class RackRestraintRope extends RestraintRope {
  constructor(sourceStation, targetRack = null) {
    // Pass a lightweight proxy target for ContainmentWire base properties
    const proxyBoss = {
      isAlive: true,
      x: targetRack ? targetRack.x + targetRack.width / 2 : sourceStation.x,
      y: targetRack ? targetRack.y + targetRack.height / 2 : sourceStation.y,
      facingAngle: 0,
      completedWraps: 0,
      maxWraps: 1,
      currentWrapAngle: 0,
      wrapDirection: 0,
      lastPlayerAngle: null,
      restraintName: 'HEAVY ROPE',
      cableColor: '#22c55e',
    };
    super(sourceStation, proxyBoss);
    this.isRackRope = true;
    this.rackTarget = targetRack;
  }

  update(player, dt, game) {
    // Dynamically pick or retain an active SERVER_CORRUPTED_FILE rack
    if (game) {
      if (!this.rackTarget || this.rackTarget.isDestroyed || !this.rackTarget.isFailing || this.rackTarget.error?.type !== CONFIG.ERRORS.SERVER_CORRUPTED_FILE) {
        const corruptedRacks = game.racks.filter(r => r.isFailing && !r.isDestroyed && r.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE);
        if (corruptedRacks.length === 0) {
          this.rackTarget = null;
          this.boss.completedWraps = 0;
          this.boss.currentWrapAngle = 0;
          this.boss.wrapDirection = 0;
          this.boss.lastPlayerAngle = null;
        } else {
          corruptedRacks.sort((a, b) => {
            const da = Math.hypot(player.x - (a.x + a.width / 2), player.y - (a.y + a.height / 2));
            const db = Math.hypot(player.x - (b.x + b.width / 2), player.y - (b.y + b.height / 2));
            return da - db;
          });
          this.rackTarget = corruptedRacks[0];
          this.boss.completedWraps = 0;
          this.boss.currentWrapAngle = 0;
          this.boss.wrapDirection = 0;
          this.boss.lastPlayerAngle = null;
        }
      } else if (this.boss.completedWraps === 0 && (this.boss.currentWrapAngle || 0) < 0.15) {
        // Before wrapping starts, switch target if player moved closer to a different corrupted rack
        const corruptedRacks = game.racks.filter(r => r.isFailing && !r.isDestroyed && r.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE);
        if (corruptedRacks.length > 1) {
          corruptedRacks.sort((a, b) => {
            const da = Math.hypot(player.x - (a.x + a.width / 2), player.y - (a.y + a.height / 2));
            const db = Math.hypot(player.x - (b.x + b.width / 2), player.y - (b.y + b.height / 2));
            return da - db;
          });
          if (corruptedRacks[0] !== this.rackTarget) {
            this.rackTarget = corruptedRacks[0];
            this.boss.lastPlayerAngle = null;
          }
        }
      }
    }

    const rack = this.rackTarget;
    if (!rack) {
      // Just trail rope from supplies closet to player
      const trailCount = this.trailingNodes.length;
      this.trailingNodes[0].x = this.sourcePoint.x;
      this.trailingNodes[0].y = this.sourcePoint.y;
      this.trailingNodes[trailCount - 1].x = player.x;
      this.trailingNodes[trailCount - 1].y = player.y;
      for (let i = 1; i < trailCount - 1; i++) {
        const f = i / (trailCount - 1);
        const tx = this.sourcePoint.x + (player.x - this.sourcePoint.x) * f;
        const ty = this.sourcePoint.y + (player.y - this.sourcePoint.y) * f;
        this.trailingNodes[i].x += (tx - this.trailingNodes[i].x) * (0.35 * 60 * dt);
        this.trailingNodes[i].y += (ty - this.trailingNodes[i].y) * (0.35 * 60 * dt);
      }
      return;
    }

    const rx = rack.x + rack.width / 2;
    const ry = rack.y + rack.height / 2;
    this.boss.x = rx;
    this.boss.y = ry;
    this.targetRack = rack;

    const pDist = Math.hypot(player.x - rx, player.y - ry);
    const curAngle = Math.atan2(player.y - ry, player.x - rx);
    const srcAngle = Math.atan2(this.sourcePoint.y - ry, this.sourcePoint.x - rx);
    const coilRadius = 56;
    const entryX = rx + Math.cos(srcAngle) * coilRadius;
    const entryY = ry + Math.sin(srcAngle) * coilRadius;

    // Update lead-in nodes
    const leadCount = this.leadInNodes.length;
    this.leadInNodes[0].x = this.sourcePoint.x;
    this.leadInNodes[0].y = this.sourcePoint.y;
    this.leadInNodes[leadCount - 1].x = entryX;
    this.leadInNodes[leadCount - 1].y = entryY;
    for (let i = 1; i < leadCount - 1; i++) {
      const f = i / (leadCount - 1);
      const tx = this.sourcePoint.x + (entryX - this.sourcePoint.x) * f;
      const ty = this.sourcePoint.y + (entryY - this.sourcePoint.y) * f;
      this.leadInNodes[i].x += (tx - this.leadInNodes[i].x) * (0.32 * 60 * dt);
      this.leadInNodes[i].y += (ty - this.leadInNodes[i].y) * (0.32 * 60 * dt);
    }

    // Track 360-degree wrap around the corrupted server rack
    if (pDist < 260) {
      if (this.boss.lastPlayerAngle !== null) {
        let diff = curAngle - this.boss.lastPlayerAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;

        if (Math.abs(diff) > 0.0001) {
          if (!this.boss.wrapDirection || (this.boss.currentWrapAngle || 0) <= 0.0001) {
            if (Math.abs(diff) > 0.005) {
              this.boss.wrapDirection = Math.sign(diff);
            }
          }
          const dir = this.boss.wrapDirection || 1;
          let newAngle = (this.boss.currentWrapAngle || 0) + diff * dir;

          if (newAngle < 0) {
            this.boss.wrapDirection = -dir;
            newAngle = -newAngle;
          }

          this.boss.currentWrapAngle = Math.max(0, newAngle);
          if (rack.error) {
            rack.error.wrapProgress = Math.min(1.0, this.boss.currentWrapAngle / (Math.PI * 2));
          }

          if (this.boss.currentWrapAngle >= Math.PI * 2 - 0.05) {
            // 1 Full 360° wrap completed -> Execute & Purge Corrupted File Server!
            if (game) {
              game.camera.shake(18, 0.45);
              game.particles.spawnSparks(rx, ry, 55, '#22c55e');
              game.particles.spawnSparks(rx, ry, 30, '#f59e0b');
              game.sound.playBossWrapCinch();
              game.sound.playPlugSuccess();
              rack.resolveError();
              const bonus = (game.activeSynergies?.netops >= 1) ? 30 : 0;
              game.addCredits(110 + bonus, `+${110 + bonus} ⚡ CORRUPTED FILE SERVER EXECUTED & PURGED (${rack.id})`);
              game.showTemporaryToast(`🪢 ${rack.id} SURROUNDED & EXECUTED! CORRUPTED FILE PURGED!`, '🙂');
              // Check if another corrupted server exists; if not, reel rope in cleanly
              const remainingCorrupted = game.racks.filter(r => r.isFailing && !r.isDestroyed && r.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE);
              if (remainingCorrupted.length === 0) {
                game.dropActiveCable(true);
              } else {
                this.rackTarget = remainingCorrupted[0];
                this.boss.currentWrapAngle = 0;
                this.boss.wrapDirection = 0;
                this.boss.lastPlayerAngle = null;
              }
              game.updateObjectiveUI();
            }
            return;
          }
        }
      }
      this.boss.lastPlayerAngle = curAngle;
    } else {
      this.boss.lastPlayerAngle = curAngle;
    }

    // Determine exit point
    let exitX = this.sourcePoint.x;
    let exitY = this.sourcePoint.y;
    if ((this.boss.currentWrapAngle || 0) >= 0.06) {
      const dir = this.boss.wrapDirection || 1;
      const curA = srcAngle + (this.boss.currentWrapAngle || 0) * dir;
      exitX = rx + Math.cos(curA) * coilRadius;
      exitY = ry + Math.sin(curA) * coilRadius;
    }

    const trailCount = this.trailingNodes.length;
    this.trailingNodes[0].x = exitX;
    this.trailingNodes[0].y = exitY;
    this.trailingNodes[trailCount - 1].x = player.x;
    this.trailingNodes[trailCount - 1].y = player.y;
    for (let i = 1; i < trailCount - 1; i++) {
      const f = i / (trailCount - 1);
      const tx = exitX + (player.x - exitX) * f;
      const ty = exitY + (player.y - exitY) * f;
      this.trailingNodes[i].x += (tx - this.trailingNodes[i].x) * (0.35 * 60 * dt);
      this.trailingNodes[i].y += (ty - this.trailingNodes[i].y) * (0.35 * 60 * dt);
    }
  }

  render(ctx, cam) {
    super.render(ctx, cam);
    if (this.rackTarget && (this.boss.currentWrapAngle || 0) > 0.05) {
      const rx = this.rackTarget.x + this.rackTarget.width / 2;
      const ry = this.rackTarget.y + this.rackTarget.height / 2;
      const srcAngle = Math.atan2(this.sourcePoint.y - ry, this.sourcePoint.x - rx);
      const dir = this.boss.wrapDirection || 1;
      const r = 56;
      const totalArc = this.boss.currentWrapAngle;
      const steps = Math.max(8, Math.floor((totalArc / (Math.PI * 2)) * 44));
      const stepAngle = totalArc / steps;

      ctx.save();
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const a = srcAngle + (s * stepAngle * dir);
        const sp = cam.toScreen(rx + Math.cos(a) * r, ry + Math.sin(a) * r);
        if (s === 0) ctx.moveTo(sp.x, sp.y);
        else ctx.lineTo(sp.x, sp.y);
      }
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }
}

// ============================================================================
// Player Entity (Momentum Physics + Hitbox Collision Handling)
// ============================================================================
class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 16;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0;
    this.trail = [];
    this.trailMax = 12;
    this.permanentSpeedBonus = 0;
    this.permanentFrictionBonus = 0;
    this.permanentReachBonus = 0;

    // Health & Combat System
    this.maxHp = 100;
    this.hp = 100;
    this.invulnerableTimer = 0;

    // Build & Synergy Mechanics
    this.hasNitrous = false;
    this.nitrousTimer = 0;
    this.nitrousCooldown = 0;

    this.hasPhaseDash = false;
    this.dashCooldown = 0;

    this.hasEmpShockwave = false;
    this.empCooldown = 0;

    this.hasSpikedBumper = false;
    this.hasSlalomSprings = false;
    this.hasTeflonSkids = false;

    this.hasCryoShield = false;
    this.cryoShieldCooldown = 0;

    this.hasNanotechHub = false;
    this.defibrillatorCharges = 0;
    this.hasSuperReel = false;
    this.hasHexDecoder = false;
    this.hasPatchDrone = false;
    this.hasTriLink = false;
    this.isCarryingClosetGear = false;
    this.adrenalineTimer = 0;
    this.lastWallBounceTime = 0;
    this.lastWallBounceX = 0;
    this.lastWallBounceY = 0;
  }

  reset(x = this.x, y = this.y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0;
    this.trail = [];
    this.permanentSpeedBonus = 0;
    this.permanentFrictionBonus = 0;
    this.permanentReachBonus = 0;
    this.maxHp = 100;
    this.hp = 100;
    this.invulnerableTimer = 0;
    this.hasNitrous = false;
    this.nitrousTimer = 0;
    this.nitrousCooldown = 0;
    this.hasPhaseDash = false;
    this.dashCooldown = 0;
    this.hasEmpShockwave = false;
    this.empCooldown = 0;
    this.hasSpikedBumper = false;
    this.hasSlalomSprings = false;
    this.hasTeflonSkids = false;
    this.hasCryoShield = false;
    this.cryoShieldCooldown = 0;
    this.hasNanotechHub = false;
    this.defibrillatorCharges = 0;
    this.hasSuperReel = false;
    this.hasHexDecoder = false;
    this.hasPatchDrone = false;
    this.hasTriLink = false;
    this.isCarryingClosetGear = false;
    this.adrenalineTimer = 0;
    this.lastWallBounceTime = 0;
    this.lastWallBounceX = 0;
    this.lastWallBounceY = 0;
  }

  takeDamage(amount, knockX = 0, knockY = 0, sound = null, particles = null) {
    if (this.invulnerableTimer > 0) return false;

    // Cryo Deflector Shield absorption
    if (this.hasCryoShield && this.cryoShieldCooldown <= 0) {
      this.cryoShieldCooldown = 45.0; // 45s recharge
      this.invulnerableTimer = 1.2;
      if (sound) sound.playIceShatter();
      if (particles) particles.spawnSparks(this.x, this.y, 40, '#00f3ff');
      return 'SHIELD_ABSORBED';
    }

    this.hp = Math.max(0, this.hp - amount);
    this.invulnerableTimer = 1.2; // 1.2s invulnerability frames
    this.vx += knockX;
    this.vy += knockY;
    if (sound) sound.playPlayerDamage();
    if (particles) particles.spawnSparks(this.x, this.y, 20, '#ff2a55');
    return true;
  }

  update(keys, dt, buffs = {}, isCannonPuck = false, sound = null, particles = null, carrySpeedMult = 1.0) {
    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer = Math.max(0, this.invulnerableTimer - dt);
    }

    // Active powerup timers
    if (this.nitrousTimer > 0) {
      this.nitrousTimer = Math.max(0, this.nitrousTimer - dt);
      if (particles && Math.random() < 0.8) {
        particles.spawnSparks(this.x - Math.cos(this.angle) * 16, this.y - Math.sin(this.angle) * 16, 2, '#00f3ff');
      }
    }
    if (this.adrenalineTimer > 0) {
      this.adrenalineTimer = Math.max(0, this.adrenalineTimer - dt);
      if (particles && Math.random() < 0.5) {
        particles.spawnSparks(this.x - Math.cos(this.angle) * 14, this.y - Math.sin(this.angle) * 14, 2, '#f59e0b');
      }
    }
    if (this.nitrousCooldown > 0) this.nitrousCooldown = Math.max(0, this.nitrousCooldown - dt);
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.empCooldown > 0) this.empCooldown = Math.max(0, this.empCooldown - dt);
    if (this.cryoShieldCooldown > 0) this.cryoShieldCooldown = Math.max(0, this.cryoShieldCooldown - dt);

    // Nanotech Auto-Repair Hub passive regeneration
    if (this.hasNanotechHub && this.hp < this.maxHp) {
      this.hp = Math.min(this.maxHp, this.hp + 3.0 * dt);
    }

    let moveX = 0;
    let moveY = 0;

    if (keys['KeyW'] || keys['ArrowUp']) moveY -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) moveY += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) moveX -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) moveX += 1;

    const inputLen = Math.hypot(moveX, moveY);
    if (inputLen > 0) {
      moveX /= inputLen;
      moveY /= inputLen;
      this.angle = Math.atan2(moveY, moveX);
    }

    // ACCELERATION: scales responsive push with permanent speed upgrades & nitrous (reduced by -30% when carrying heavy gear)
    const isClosetSlowed = Boolean(this.isCarryingClosetGear || buffs?.closetGearSlow);
    const closetSlowMult = isClosetSlowed ? (CONFIG.CLOSET_GEAR_SLOW_MULTIPLIER ?? 0.70) : 1.0;
    const effectiveCarryMult = isCannonPuck ? 1.0 : Math.min(carrySpeedMult, closetSlowMult);
    let accelBase = (CONFIG.ACCELERATION ?? 1150) + (this.permanentSpeedBonus * 1.2);
    if (this.nitrousTimer > 0) accelBase += 850;
    if (this.adrenalineTimer > 0) accelBase += 550;
    accelBase *= effectiveCarryMult;
    this.vx += moveX * accelBase * dt;
    this.vy += moveY * accelBase * dt;

    // FRICTION:
    // If in Cannon Puck Glide, near-zero friction for effortless air hockey table gliding!
    // Teflon Skids: extra slippery drift.
    const isBraking = Boolean(keys['Space']);
    let friction;
    if (isBraking) {
      friction = CONFIG.BRAKE_FRICTION ?? 0.88;
      if (this.adrenalineTimer > 0) friction = 0.80;
    } else if (isCannonPuck) {
      friction = CONFIG.CANNON.PUCK_FRICTION ?? 0.997;
    } else {
      const baseFriction = this.hasTeflonSkids ? 0.988 : (CONFIG.FRICTION ?? 0.982);
      friction = Math.max(0.920, baseFriction - this.permanentFrictionBonus);
      if (this.adrenalineTimer > 0) friction = Math.max(0.905, friction - 0.012);
    }

    this.vx *= Math.pow(friction, dt * 60);
    this.vy *= Math.pow(friction, dt * 60);

    // SPEED: Permanent energy drinks boost top speed; Nitrous gives +400 px/s burst; Heavy gear reduces top speed by 30%
    let maxSpeed = isCannonPuck
      ? (CONFIG.CANNON.LAUNCH_SPEED ?? 2150)
      : (((CONFIG.SPEED ?? 650) + this.permanentSpeedBonus + (this.nitrousTimer > 0 ? 400 : 0) + (this.adrenalineTimer > 0 ? 40 : 0)) * effectiveCarryMult);

    const currentSpeed = Math.hypot(this.vx, this.vy);
    if (currentSpeed > maxSpeed) {
      this.vx = (this.vx / currentSpeed) * maxSpeed;
      this.vy = (this.vy / currentSpeed) * maxSpeed;
    }

    // Integrate position
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Clamp / Bounce inside world borders (Air hockey table cushions!)
    const minX = this.radius;
    const maxX = CONFIG.WORLD.WIDTH - this.radius;
    const minY = this.radius;
    const maxY = CONFIG.WORLD.HEIGHT - this.radius;
    let bounced = false;
    let impactSpeed = 0;

    const restitution = isCannonPuck
      ? (CONFIG.CANNON.PUCK_RESTITUTION ?? 0.92)
      : Math.max(0.35, (CONFIG.WALL_RESTITUTION ?? 0.60) - (this.permanentFrictionBonus * 3));

    if (this.x < minX) {
      this.x = minX;
      impactSpeed = Math.max(impactSpeed, Math.abs(this.vx));
      this.vx = Math.abs(this.vx) * restitution;
      bounced = true;
    } else if (this.x > maxX) {
      this.x = maxX;
      impactSpeed = Math.max(impactSpeed, Math.abs(this.vx));
      this.vx = -Math.abs(this.vx) * restitution;
      bounced = true;
    }

    if (this.y < minY) {
      this.y = minY;
      impactSpeed = Math.max(impactSpeed, Math.abs(this.vy));
      this.vy = Math.abs(this.vy) * restitution;
      bounced = true;
    } else if (this.y > maxY) {
      this.y = maxY;
      impactSpeed = Math.max(impactSpeed, Math.abs(this.vy));
      this.vy = -Math.abs(this.vy) * restitution;
      bounced = true;
    }

    if (bounced) {
      if (typeof window !== 'undefined' && window.game?.interactiveTutorial?.isActive) {
        window.game.interactiveTutorial.hasBounced = true;
      }
      this.lastWallBounceTime = performance.now();
      this.lastWallBounceX = this.x;
      this.lastWallBounceY = this.y;

      // Slalom Precision Springs: +25% instantaneous speed burst on bounce!
      if (this.hasSlalomSprings && Math.hypot(this.vx, this.vy) > 220) {
        this.vx *= 1.25;
        this.vy *= 1.25;
        if (particles) particles.spawnSparks(this.x, this.y, 8, '#00ff9d');
      }

      if (isCannonPuck) {
        if (sound) sound.playAirHockeyClack();
        if (particles) particles.spawnSparks(this.x, this.y, 14, '#00f3ff');
      } else {
        const curSpd = Math.hypot(this.vx, this.vy);
        if (impactSpeed > 60 || curSpd > 80) {
          if (sound) {
            if (impactSpeed > 350) {
              sound.playAirHockeyClack();
            } else {
              sound.playBump();
            }
          }
          if (particles) {
            const count = Math.min(12, Math.max(4, Math.floor(impactSpeed / 35)));
            particles.spawnSparks(this.x, this.y, count, '#00f3ff');
          }
        }
      }
    }

    this.trail.push({
      x: this.x,
      y: this.y,
      speed: currentSpeed,
      isPuck: isCannonPuck || this.nitrousTimer > 0
    });
    if (this.trail.length > this.trailMax) {
      this.trail.shift();
    }
  }

  resolveAABBCollision(boxX, boxY, boxW, boxH, sound, particles, buffs = {}, isCannonPuck = false) {
    const closestX = Math.max(boxX, Math.min(this.x, boxX + boxW));
    const closestY = Math.max(boxY, Math.min(this.y, boxY + boxH));

    const dx = this.x - closestX;
    const dy = this.y - closestY;
    const distSq = dx * dx + dy * dy;

    if (distSq < this.radius * this.radius) {
      let dist = Math.sqrt(distSq);
      let nx, ny;
      if (dist < 0.0001) {
        const distLeft = this.x - boxX;
        const distRight = (boxX + boxW) - this.x;
        const distTop = this.y - boxY;
        const distBottom = (boxY + boxH) - this.y;
        const minDist = Math.min(distLeft, distRight, distTop, distBottom);
        if (minDist === distLeft) { nx = -1; ny = 0; }
        else if (minDist === distRight) { nx = 1; ny = 0; }
        else if (minDist === distTop) { nx = 0; ny = -1; }
        else { nx = 0; ny = 1; }
        dist = -minDist;
      } else {
        nx = dx / dist;
        ny = dy / dist;
      }
      const overlap = this.radius - dist;

      this.x += nx * overlap;
      this.y += ny * overlap;

      const dot = this.vx * nx + this.vy * ny;
      if (dot < 0) {
        // Air hockey puck ricochet (0.92) vs magnet grip absorption vs standard bounce (0.45)
        let restitution;
        if (isCannonPuck) {
          restitution = CONFIG.CANNON.PUCK_RESTITUTION ?? 0.92;
        } else {
          restitution = Math.max(0.20, (CONFIG.RESTITUTION ?? 0.45) - (this.permanentFrictionBonus * 5));
        }

        this.vx -= (1 + restitution) * dot * nx;
        this.vy -= (1 + restitution) * dot * ny;

        // Slalom Springs: +25% instantaneous speed burst on rack ricochet!
        if (this.hasSlalomSprings && Math.hypot(this.vx, this.vy) > 220) {
          this.vx *= 1.25;
          this.vy *= 1.25;
          if (particles) particles.spawnSparks(closestX, closestY, 8, '#00ff9d');
        }

        const impact = Math.abs(dot);
        if (impact > 80) {
          if (typeof window !== 'undefined' && window.game?.interactiveTutorial?.isActive) {
            window.game.interactiveTutorial.hasBounced = true;
          }
          if (isCannonPuck) {
            if (sound) sound.playAirHockeyClack();
            if (particles) {
              particles.spawnSparks(closestX, closestY, 14, '#00f3ff');
            }
          } else if (impact > 110) {
            if (sound) sound.playBump();
            if (particles) {
              particles.spawnSparks(closestX, closestY, Math.min(6, Math.floor(impact / 40)), '#38bdf8');
            }
          }
        }
      }
    }
  }

  getSpeed() {
    return Math.hypot(this.vx, this.vy);
  }
}

// ============================================================================
// Server Rack Entity (Solid Hitbox, 30s Explosion Overheat, & Rebuild)
// ============================================================================
class ServerRack {
  constructor(id, x, y, width = CONFIG.RACKS.WIDTH, height = CONFIG.RACKS.HEIGHT) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.uptime = 100;
    this.isFailing = false;
    this.isDestroyed = false; // Exploded rack state
    this.isUpgraded = false;  // Upgraded server state (-40% error chance & +5s error buffer)
    this.isRevealed = false;  // Scanned on-foot state for reworked terminal
    this.failDuration = 0;    // Time in failure (explodes if >= 30s)
    this.error = null;
    this.isTargetDestination = false;
    this.alertTimer = 0;
    this.smokeTimer = 0;
    this.isShutdown = false;
    // Every server rack has its own persistent diagnostic PIN
    this.code = String(Math.floor(1000 + Math.random() * 9000));
  }

  getUpgradeBonusTime() {
    return this.isUpgraded ? (CONFIG.RACKS?.UPGRADE_EXTRA_TIME ?? 5.0) : 0;
  }

  getMaxErrorTime(game = null) {
    const isGoldNetOps = Boolean(game?.activeSynergies?.netops >= 3);
    const upgradeBonus = this.getUpgradeBonusTime();
    if (this.error?.type === CONFIG.ERRORS.CHAIN_WIRES) {
      return (CONFIG.ERRORS.CHAIN_WIRES_TIME ?? 90.0) + (isGoldNetOps ? 15.0 : 0) + upgradeBonus;
    }
    if (this.error?.type === CONFIG.ERRORS.SERVER_BUG) {
      return (CONFIG.ERRORS.BUG_RACK_EXPLODE_TIME ?? 30.0) + upgradeBonus;
    }
    if (this.error?.type === CONFIG.ERRORS.SERVER_SMALL_VIRUS) {
      return (CONFIG.ERRORS.SMALL_VIRUS_TIME ?? 60.0) + upgradeBonus;
    }
    if (this.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT) {
      return 30.0 + (isGoldNetOps ? 15.0 : 0) + upgradeBonus;
    }
    if (this.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE) {
      return (CONFIG.ERRORS.CORRUPTED_FILE_TIME ?? 60.0) + (isGoldNetOps ? 15.0 : 0) + upgradeBonus;
    }
    return (CONFIG.ERRORS.CRITICAL_FAIL_TIME ?? 45.0) + (isGoldNetOps ? 15.0 : 0) + upgradeBonus;
  }

  triggerRunWireError(partnerRack) {
    if (this.isDestroyed || partnerRack.isDestroyed) return;
    this.isFailing = true;
    this.failDuration = 0;
    this.error = {
      type: CONFIG.ERRORS.RUN_WIRE,
      partnerRack: partnerRack,
      partnerId: partnerRack.id,
      description: `RUN WIRE ➔ CONNECT TO ${partnerRack.id}`,
    };
    partnerRack.isFailing = true;
    partnerRack.failDuration = 0;
    partnerRack.error = {
      type: CONFIG.ERRORS.RUN_WIRE,
      partnerRack: this,
      partnerId: this.id,
      description: `RUN WIRE ➔ CONNECT TO ${this.id}`,
    };
  }

  // Alias for backward compatibility
  triggerCableError(targetRack) {
    this.triggerRunWireError(targetRack);
  }

  triggerAccessDeniedError() {
    if (this.isDestroyed) return;
    this.isFailing = true;
    this.isRevealed = false;
    this.failDuration = 0;
    this.error = {
      type: CONFIG.ERRORS.ACCESS_DENIED,
      hasBeenInspected: false,
      description: 'ACCESS DENIED ➔ SCAN RACK & CLICK AT NOC TERMINAL',
    };
  }

  // Alias for backward compatibility
  triggerAuthError() {
    this.triggerAccessDeniedError();
  }

  triggerRestartRequiredError() {
    if (this.isDestroyed) return;
    this.isFailing = true;
    this.isRevealed = false;
    this.failDuration = 0;
    this.isShutdown = false;
    this.rebootAllowed = false;
    this.pinVerified = false;
    this.error = {
      type: CONFIG.ERRORS.RESTART_REQUIRED,
      hasBeenInspected: false,
      isShutdown: false,
      rebootAllowed: false,
      rebootProgress: 0,
      description: 'RESTART REQUIRED ➔ SCAN RACK, THEN HOLD 3s AT NOC TERMINAL TO FIX POWER',
    };
  }

  // Alias for backward compatibility
  triggerHardRebootError() {
    this.triggerRestartRequiredError();
  }

  triggerChainWiresError(hopRacks) {
    if (this.isDestroyed) return;
    this.isFailing = true;
    this.failDuration = 0;
    this.error = {
      type: CONFIG.ERRORS.CHAIN_WIRES,
      hops: hopRacks,
      description: `CHAIN WIRES ➔ CONNECT ${hopRacks.length} SERVERS (90s)`,
    };
    hopRacks.forEach(h => { h.isTargetDestination = true; });
  }

  // Alias for backward compatibility
  triggerMultiChainError(hopRacks) {
    this.triggerChainWiresError(hopRacks);
  }

  triggerServerBugError(originRack = null) {
    if (this.isDestroyed) return;
    this.isFailing = true;
    this.failDuration = 0;
    const bugMax = (CONFIG.ERRORS.BUG_RACK_EXPLODE_TIME ?? 30.0) + this.getUpgradeBonusTime();
    this.error = {
      type: CONFIG.ERRORS.SERVER_BUG,
      hasBeenInspected: false,
      originRack: originRack,
      isShutdown: false,
      bugTimer: bugMax,
      shakeProgress: 0,
      description: `BUG INFESTED ➔ SHUT DOWN AT TERMINAL & EXTRACT BUG (${bugMax}s)`,
    };
  }

  triggerServerOverheatError() {
    if (this.isDestroyed) return;
    this.isFailing = true;
    this.failDuration = 0;
    const fireMax = 30 + this.getUpgradeBonusTime();
    this.error = {
      type: CONFIG.ERRORS.SERVER_OVERHEAT,
      isShutdown: false,
      description: `SERVER ON FIRE ➔ USE FIRE EXTINGUISHER TO PUT OUT FLAMES BEFORE ${fireMax}s EXPLOSION`,
    };
  }

  triggerServerSmallVirusError() {
    if (this.isDestroyed) return;
    this.isFailing = true;
    this.failDuration = 0;
    this.isVirusInfected = true;
    const virusMax = (CONFIG.ERRORS.SMALL_VIRUS_TIME ?? 60.0) + this.getUpgradeBonusTime();
    this.error = {
      type: CONFIG.ERRORS.SERVER_SMALL_VIRUS,
      hasBeenInspected: false,
      isShutdown: false,
      disinfectProgress: 0,
      virusTimer: virusMax,
      description: `VIRUS SLIME ➔ SHUT DOWN AT TERMINAL & DISINFECT (${virusMax}s)`,
    };
  }

  triggerCorruptedFileError() {
    if (this.isDestroyed) return;
    this.isFailing = true;
    this.failDuration = 0;
    this.error = {
      type: CONFIG.ERRORS.SERVER_CORRUPTED_FILE,
      isShutdown: false,
      wrapProgress: 0,
      description: 'CORRUPTED FILE ➔ SURROUND SERVER WITH HEAVY ROPE TO EXECUTE (60s)',
    };
  }

  shutdownBreaker() {
    this.isShutdown = true;
    if (this.error) {
      this.error.isShutdown = true;
    }
  }

  resolveError() {
    this.isFailing = false;
    this.isShutdown = false;
    this.rebootAllowed = false;
    this.pinVerified = false;
    this.isVirusInfected = false;
    if (this.error?.partnerRack) {
      this.error.partnerRack.isTargetDestination = false;
      if (this.error.partnerRack.error?.type === CONFIG.ERRORS.RUN_WIRE) {
        this.error.partnerRack.isFailing = false;
        this.error.partnerRack.error = null;
        this.error.partnerRack.uptime = 100;
      }
    }
    if (this.error?.targetRack) {
      this.error.targetRack.isTargetDestination = false;
    }
    if (this.error?.hops) {
      this.error.hops.forEach(h => {
        h.isTargetDestination = false;
        if (h.id !== this.id && h.error?.type === CONFIG.ERRORS.CHAIN_WIRES) {
          h.isFailing = false;
          h.error = null;
          h.uptime = 100;
        }
      });
    }
    this.error = null;
    this.failDuration = 0;
  }

  rebuild() {
    this.isDestroyed = false;
    this.isFailing = false;
    this.isUpgraded = false;
    this.isShutdown = false;
    this.isVirusInfected = false;
    this.error = null;
    this.uptime = 100;
    this.failDuration = 0;
    this.code = String(Math.floor(1000 + Math.random() * 9000));
  }

  update(dt, game) {
    if (this.isDestroyed) {
      this.uptime = 0;
      this.smokeTimer += dt;
      if (this.smokeTimer >= 0.22) {
        this.smokeTimer = 0;
        if (game && Math.random() < 0.6) {
          game.particles.particles.push({
            x: this.x + 8 + Math.random() * (this.width - 16),
            y: this.y + 8 + Math.random() * (this.height - 16),
            vx: (Math.random() - 0.5) * 20,
            vy: -15 - Math.random() * 25,
            life: 1.0,
            decay: 1.2,
            color: Math.random() < 0.35 ? '#ff4400' : '#475569',
            size: 2 + Math.random() * 2.5
          });
        }
      }
      return;
    }

    if (this.isFailing) {
      this.alertTimer += dt;

      // When shutdown remotely, critical explosion timers halt indefinitely!
      if (this.error?.isShutdown) {
        this.uptime = Math.max(10, this.uptime); // Offline safe state
        // Idle offline hum particles
        if (game && Math.random() < 0.1) {
          game.particles.spawnSparks(this.x + this.width / 2, this.y + this.height / 2, 1, '#ffb800');
        }
        return;
      }

      // Live countdown when NOT shutdown:
      this.failDuration += dt;

      // Special timer for SERVER_BUG (30s + upgrade bonus before rack explodes and bug flees to find a new server)
      if (this.error?.type === CONFIG.ERRORS.SERVER_BUG) {
        const bugMaxTime = this.getMaxErrorTime(game);
        this.error.bugTimer -= dt;
        this.uptime = Math.max(0, 100 * (this.error.bugTimer / bugMaxTime));
        if (this.error.bugTimer <= 0) {
          const existingBug = this.error?.bugEntity;
          this.explode(game);
          // Bug escapes the explosion and flees on the warehouse floor to find a new server!
          if (game) {
            const livingRacks = game.racks.filter(r => !r.isDestroyed && r.id !== this.id);
            const nextTarget = livingRacks.length > 0 ? livingRacks[Math.floor(Math.random() * livingRacks.length)] : null;
            const bug = existingBug || new SmallBug(this.x + this.width / 2, this.y + this.height / 2, this, nextTarget);
            bug.isInsideRack = false;
            bug.currentRack = null;
            bug.isAlive = true;
            bug.x = this.x + this.width / 2;
            bug.y = this.y + this.height / 2;
            bug.targetRack = nextTarget;
            if (!game.smallBugs.includes(bug)) {
              game.smallBugs.push(bug);
            }
            if (nextTarget) {
              game.showTemporaryToast(`💥 ${this.id} EXPLODED! BUG ESCAPED TO FIND ${nextTarget.id} ➔ SQUISH IT!`, '🐛');
            } else {
              game.showTemporaryToast(`💥 ${this.id} EXPLODED! BUG ESCAPED ONTO THE FLOOR ➔ SQUISH IT!`, '🐛');
            }
          }
          return;
        }
        return;
      }

      // Special timer for SERVER_SMALL_VIRUS (60s + upgrade bonus before turning into Major Virus)
      if (this.error?.type === CONFIG.ERRORS.SERVER_SMALL_VIRUS) {
        const virusMaxTime = this.getMaxErrorTime(game);
        this.error.virusTimer -= dt;
        this.uptime = Math.max(0, 100 * (this.error.virusTimer / virusMaxTime));
        if (game && Math.random() < 0.3) {
          game.particles.spawnSparks(this.x + Math.random() * this.width, this.y + this.height - 10, 2, '#10b981');
        }
        if (this.error.virusTimer <= 0) {
          // Turns into full Major Virus encounter!
          if (game && game.spawnMajorVirusFromRack) {
            game.spawnMajorVirusFromRack(this);
          }
          return;
        }
        return;
      }

      // Special timer for CHAIN_WIRES (90s), SERVER_OVERHEAT (30s), SERVER_CORRUPTED_FILE (60s), & standard (45s) + upgrade bonus (+5s)
      const maxTime = this.getMaxErrorTime(game);

      this.uptime = Math.max(0, 100 * (1 - this.failDuration / maxTime));

      // Warning sparks when under 10 seconds remaining
      if (maxTime - this.failDuration <= 10 && game && Math.random() < 0.25) {
        game.particles.spawnSparks(this.x + this.width / 2, this.y + this.height / 2, 2, '#ffaa00');
      }

      // Overheat fire particles
      if (this.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT && game) {
        if (Math.random() < 0.4) {
          game.particles.spawnSparks(this.x + Math.random() * this.width, this.y + Math.random() * this.height, 2, '#ff5500');
        }
      }

      // Corrupted File binary green sparks
      if (this.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE && game) {
        if (Math.random() < 0.32) {
          game.particles.spawnSparks(this.x + Math.random() * this.width, this.y + Math.random() * this.height, 2, '#22c55e');
        }
      }

      // Explode if error is unresolved for > maxTime seconds!
      if (this.failDuration >= maxTime) {
        this.explode(game);
      }
    } else if (this.uptime < 100) {
      this.uptime = Math.min(100, this.uptime + 5.0 * dt);
    }
  }

  explode(game) {
    this.isDestroyed = true;
    this.isFailing = false;
    this.isUpgraded = false;
    this.uptime = 0;
    this.failDuration = 0;
    this.isVirusInfected = false;

    const errorCopy = this.error;
    this.error = null;

    if (game) {
      const centerX = this.x + this.width / 2;
      const centerY = this.y + this.height / 2;

      game.particles.spawnExplosion(centerX, centerY);
      game.sound.playExplosion();
      game.camera.shake(22, 0.75);

      if (game.activeCable) {
        if (game.activeCable instanceof MultiHopCable) {
          if (game.activeCable.hops.some(h => h.id === this.id)) {
            game.dropActiveCable();
          }
        } else if (game.activeCable instanceof RackRestraintRope) {
          if (game.activeCable.rackTarget?.id === this.id) {
            game.activeCable.rackTarget = null;
          }
        } else if (game.activeCable.sourceRack?.id === this.id || game.activeCable.targetRack?.id === this.id) {
          game.dropActiveCable();
        }
      }
      if (Array.isArray(game.extraCables) && game.extraCables.length > 0) {
        game.extraCables = game.extraCables.filter(c => {
          if (c instanceof MultiHopCable) return !c.hops.some(h => h.id === this.id);
          return c.sourceRack?.id !== this.id && c.targetRack?.id !== this.id;
        });
      }

      if (game.rebootingRack?.id === this.id) {
        game.rebootingRack = null;
        game.rebootHoldTime = 0;
        game.sound.stopRebootCharge();
      }

      if (game.upgradingRack?.id === this.id) {
        game.upgradingRack = null;
        game.upgradeHoldTime = 0;
        game.sound.stopRebootCharge();
      }

      if (game.terminalPowerTargetRack?.id === this.id) {
        game.terminalPowerTargetRack = null;
        game.terminalPowerHoldTime = 0;
        game.sound.stopRebootCharge();
      }

      if (game.activeCodeMemo?.rackId === this.id) {
        game.activeCodeMemo = null;
        if (game.memoCodeVal) game.memoCodeVal.textContent = '--';
      }

      // 1. RUN_WIRE: Both racks explode!
      if (errorCopy?.type === CONFIG.ERRORS.RUN_WIRE && errorCopy.partnerRack && !errorCopy.partnerRack.isDestroyed) {
        errorCopy.partnerRack.explode(game);
      }

      // 2. CHAIN_WIRES: All racks in chain explode!
      if (errorCopy?.type === CONFIG.ERRORS.CHAIN_WIRES && Array.isArray(errorCopy.hops)) {
        errorCopy.hops.forEach(h => {
          if (h.id !== this.id && !h.isDestroyed) {
            h.explode(game);
          }
        });
      }

      // 3. SERVER_OVERHEAT: Starts a fire that spreads to nearby living servers!
      if (errorCopy?.type === CONFIG.ERRORS.SERVER_OVERHEAT) {
        const neighbors = game.racks.filter(r => !r.isDestroyed && !r.isFailing && r.id !== this.id);
        let ignitedCount = 0;
        neighbors.forEach(nr => {
          const dist = Math.hypot(nr.x - this.x, nr.y - this.y);
          if (dist < 420) {
            nr.triggerServerOverheatError();
            ignitedCount++;
            game.particles.spawnSparks(nr.x + nr.width / 2, nr.y + nr.height / 2, 40, '#ff5500');
          }
        });
        if (ignitedCount === 0 && neighbors.length > 0) {
          neighbors.sort((a, b) => {
            const dA = Math.hypot(a.x - this.x, a.y - this.y);
            const dB = Math.hypot(b.x - this.x, b.y - this.y);
            return dA - dB;
          });
          neighbors[0].triggerServerOverheatError();
          ignitedCount++;
          game.particles.spawnSparks(neighbors[0].x + neighbors[0].width / 2, neighbors[0].y + neighbors[0].height / 2, 40, '#ff5500');
        }
        game.showTemporaryToast(`🔥 ${this.id} EXPLODED! FIRE SPREAD TO ${ignitedCount} NEARBY SERVERS! SHUT DOWN AT TERMINAL (30s)!`, '🔥');
      } else {
        game.showTemporaryToast(`💥 CRITICAL EXPLOSION AT ${this.id}! PERMANENT UPTIME DAMAGE!`, '💥');
      }

      // Check Game Over condition: if lost servers reaches the limit (10 in 50-server map, 20 in main)
      const destroyedCount = game.racks.filter(r => r.isDestroyed).length;
      const maxAllowed = game.getMaxAllowedServerLoss ? game.getMaxAllowedServerLoss() : 20;
      if (destroyedCount >= maxAllowed) {
        game.triggerGameOver('SERVER_LOSS_LIMIT');
      } else {
        const remaining = maxAllowed - destroyedCount;
        if (remaining <= 3) {
          game.showTemporaryToast(`🚨 CRITICAL SERVER CASUALTIES: ${destroyedCount}/${maxAllowed} LOST! (${remaining} LEFT BEFORE TOTAL FAILURE!)`, '💥');
        }
        game.updateObjectiveUI();
      }
    }
  }
}

class NOCTerminalStation {
  constructor(x, y, width = 240, height = 74) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }

  render(ctx, cam) {
    const pos = cam.toScreen(this.x, this.y);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(pos.x + 6, pos.y + 6, this.width, this.height);

    ctx.fillStyle = '#0a101d';
    ctx.fillRect(pos.x, pos.y, this.width, this.height);
    ctx.strokeStyle = CONFIG.COLORS.CONSOLE_CYAN;
    ctx.lineWidth = 2;
    ctx.strokeRect(pos.x, pos.y, this.width, this.height);

    const monitorWidth = (this.width - 24) / 3;
    for (let i = 0; i < 3; i++) {
      const mx = pos.x + 6 + i * (monitorWidth + 6);
      const my = pos.y + 8;
      ctx.fillStyle = '#04070d';
      ctx.fillRect(mx, my, monitorWidth, 34);
      ctx.strokeStyle = '#00f3ff';
      ctx.lineWidth = 1;
      ctx.strokeRect(mx, my, monitorWidth, 34);

      ctx.fillStyle = i === 1 ? '#00ff9d' : '#38bdf8';
      for (let line = 0; line < 3; line++) {
        ctx.fillRect(mx + 6, my + 6 + line * 8, monitorWidth - 12 - (line * 8), 3);
      }
    }

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(pos.x + 20, pos.y + 48, this.width - 40, 16);
    ctx.fillStyle = '#00ff9d';
    ctx.fillRect(pos.x + 30, pos.y + 54, 8, 4);
    ctx.fillStyle = '#ffb800';
    ctx.fillRect(pos.x + 44, pos.y + 54, 8, 4);

    ctx.font = 'bold 11px "Orbitron", sans-serif';
    ctx.fillStyle = CONFIG.COLORS.CONSOLE_CYAN;
    ctx.textAlign = 'center';
    ctx.fillText('NOC MASTER OVERRIDE CONSOLE', pos.x + this.width / 2, pos.y - 8);
  }
}

// ============================================================================
// Portable Field NOC Terminal Station (Deployable Apex Reward)
// ============================================================================
class PortableTerminalStation {
  constructor(x, y, width = 110, height = 58) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.animTime = 0;
  }

  isNear(px, py, maxDist = 95) {
    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;
    return Math.hypot(px - cx, py - cy) <= maxDist;
  }

  update(dt) {
    this.animTime += dt;
  }

  render(ctx, cam) {
    const pos = cam.toScreen(this.x, this.y);
    const pulse = Math.sin(this.animTime * 3) * 0.5 + 0.5;

    // Ground hologram emission ring
    ctx.save();
    ctx.strokeStyle = `rgba(0, 255, 157, ${0.3 + pulse * 0.35})`;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.ellipse(pos.x + this.width / 2, pos.y + this.height / 2, 70, 42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Drop Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(pos.x + 4, pos.y + 4, this.width, this.height);

    // Main Chassis
    ctx.fillStyle = '#060b13';
    ctx.fillRect(pos.x, pos.y, this.width, this.height);
    ctx.strokeStyle = '#00ff9d';
    ctx.lineWidth = 2;
    ctx.strokeRect(pos.x, pos.y, this.width, this.height);

    // Dual Miniature Holographic Monitors
    const monW = (this.width - 16) / 2;
    for (let i = 0; i < 2; i++) {
      const mx = pos.x + 6 + i * (monW + 4);
      const my = pos.y + 6;
      ctx.fillStyle = '#02050a';
      ctx.fillRect(mx, my, monW, 26);
      ctx.strokeStyle = i === 0 ? '#00f3ff' : '#00ff9d';
      ctx.lineWidth = 1;
      ctx.strokeRect(mx, my, monW, 26);

      ctx.fillStyle = i === 0 ? '#00f3ff' : '#00ff9d';
      for (let l = 0; l < 2; l++) {
        ctx.fillRect(mx + 4, my + 5 + l * 7, monW - 8 - (l * 6), 2);
      }
    }

    // Glowing Antenna Beacon
    const ax = pos.x + this.width / 2;
    const ay = pos.y;
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax, ay - 14);
    ctx.stroke();

    ctx.fillStyle = pulse > 0.5 ? '#00ff9d' : '#00f3ff';
    ctx.beginPath();
    ctx.arc(ax, ay - 14, 4, 0, Math.PI * 2);
    ctx.fill();

    // Keypad Base Strip
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(pos.x + 10, pos.y + 36, this.width - 20, 14);
    ctx.fillStyle = '#00ff9d';
    ctx.fillRect(pos.x + 16, pos.y + 40, 6, 6);
    ctx.fillStyle = '#ffb800';
    ctx.fillRect(pos.x + 28, pos.y + 40, 6, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(pos.x + 40, pos.y + 40, 6, 6);

    // Label
    ctx.font = 'bold 9px "Orbitron", sans-serif';
    ctx.fillStyle = '#00ff9d';
    ctx.textAlign = 'center';
    ctx.fillText('PORTABLE FIELD NOC', pos.x + this.width / 2, pos.y - 20);
  }
}

// ============================================================================
// IT Supply Depot / Hardware Shop Kiosk Entity (Bottom Right Station)
// ============================================================================
class ShopKioskStation {
  constructor(x, y, width = 180, height = 74) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }

  render(ctx, cam) {
    const pos = cam.toScreen(this.x, this.y);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(pos.x + 6, pos.y + 6, this.width, this.height);

    ctx.fillStyle = '#111827';
    ctx.fillRect(pos.x, pos.y, this.width, this.height);
    ctx.strokeStyle = '#ffaa00';
    ctx.lineWidth = 2;
    ctx.strokeRect(pos.x, pos.y, this.width, this.height);

    ctx.fillStyle = '#04070d';
    ctx.fillRect(pos.x + 10, pos.y + 8, this.width - 20, 34);
    ctx.strokeStyle = '#ffb800';
    ctx.lineWidth = 1;
    ctx.strokeRect(pos.x + 10, pos.y + 8, this.width - 20, 34);

    const icons = ['🥤', '🧲', '🎯', '🏗️'];
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    icons.forEach((ic, i) => {
      ctx.fillText(ic, pos.x + 28 + i * 36, pos.y + 30);
    });

    ctx.fillStyle = '#1f2937';
    ctx.fillRect(pos.x + 20, pos.y + 48, this.width - 40, 16);
    ctx.fillStyle = '#ffaa00';
    ctx.fillRect(pos.x + 28, pos.y + 54, 8, 4);
    ctx.fillStyle = '#00ff9d';
    ctx.fillRect(pos.x + 42, pos.y + 54, 8, 4);

    ctx.font = 'bold 11px "Orbitron", sans-serif';
    ctx.fillStyle = '#ffaa00';
    ctx.textAlign = 'center';
    ctx.fillText('IT SUPPLY DEPOT // SHOP', pos.x + this.width / 2, pos.y - 8);
  }
}

// ============================================================================
// Facility Supplies Closet Entity (South Wall Utility & DEFCON Locker)
// ============================================================================
class SuppliesClosetStation {
  constructor(x, y, width = 180, height = 74) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.animTime = 0;
  }

  update(dt) {
    this.animTime += dt;
  }

  render(ctx, cam) {
    const pos = cam.toScreen(this.x, this.y);

    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(pos.x + 6, pos.y + 6, this.width, this.height);

    // Outer steel cabinet frame
    ctx.fillStyle = '#0b111e';
    ctx.fillRect(pos.x, pos.y, this.width, this.height);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(pos.x, pos.y, this.width, this.height);

    // Hazard warning diagonal stripes on top header
    ctx.save();
    ctx.beginPath();
    ctx.rect(pos.x + 4, pos.y + 4, this.width - 8, 12);
    ctx.clip();
    for (let hx = -20; hx < this.width + 40; hx += 16) {
      ctx.fillStyle = '#eab308';
      ctx.fillRect(pos.x + hx, pos.y + 4, 8, 12);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(pos.x + hx + 8, pos.y + 4, 8, 12);
    }
    ctx.restore();

    // Steel double door panels
    const doorW = (this.width - 24) / 2;
    // Left door
    ctx.fillStyle = '#162032';
    ctx.fillRect(pos.x + 8, pos.y + 20, doorW, this.height - 28);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pos.x + 8, pos.y + 20, doorW, this.height - 28);

    // Right door
    ctx.fillStyle = '#162032';
    ctx.fillRect(pos.x + 16 + doorW, pos.y + 20, doorW, this.height - 28);
    ctx.strokeRect(pos.x + 16 + doorW, pos.y + 20, doorW, this.height - 28);

    // Visual equipment inside doors:
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(pos.x + 8 + doorW / 2, pos.y + 36, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🪢', pos.x + 8 + doorW / 2, pos.y + 40);

    ctx.fillStyle = '#00f3ff';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('❄️', pos.x + 16 + doorW + 16, pos.y + 40);
    ctx.fillText('⚡', pos.x + 16 + doorW + 42, pos.y + 40);

    // Handles
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(pos.x + 8 + doorW - 5, pos.y + 36, 3, 14);
    ctx.fillRect(pos.x + 16 + doorW + 2, pos.y + 36, 3, 14);

    // Overhead status LED
    const pulse = Math.sin(this.animTime * 4) * 0.3 + 0.7;
    ctx.fillStyle = `rgba(56, 189, 248, ${pulse})`;
    ctx.beginPath();
    ctx.arc(pos.x + this.width / 2, pos.y + 10, 4, 0, Math.PI * 2);
    ctx.fill();

    // Holographic label
    ctx.font = 'bold 10px "Orbitron", sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.textAlign = 'center';
    ctx.fillText('FACILITY SUPPLIES CLOSET', pos.x + this.width / 2, pos.y - 8);
  }
}

// ============================================================================
// Quantum Teleporter Node Entity (Permanent Post-Boss Reward Pad)
// ============================================================================
const TELEPORTER_PAIRS = [
  { nameA: 'NODE α', nameB: 'NODE β', colorA: '#00f3ff', colorB: '#e024c3', secA: '#00ff9d', secB: '#ff007f' },
  { nameA: 'NODE γ', nameB: 'NODE δ', colorA: '#ffaa00', colorB: '#a855f7', secA: '#ffd700', secB: '#ec4899' },
  { nameA: 'NODE ε', nameB: 'NODE ζ', colorA: '#10b981', colorB: '#3b82f6', secA: '#34d399', secB: '#60a5fa' },
  { nameA: 'NODE η', nameB: 'NODE θ', colorA: '#f43f5e', colorB: '#06b6d4', secA: '#fb7185', secB: '#22d3ee' }
];

class TeleporterNode {
  constructor(id, x, y, name, color, secondaryColor) {
    this.id = id; // 'alpha' or 'beta'
    this.x = x;
    this.y = y;
    const isAlpha = (id === 'alpha');
    this.name = name || (isAlpha ? 'NODE α' : 'NODE β');
    this.color = color || (isAlpha ? (CONFIG.COLORS?.TELEPORTER_ALPHA ?? '#00f3ff') : (CONFIG.COLORS?.TELEPORTER_BETA ?? '#e024c3'));
    this.secondaryColor = secondaryColor || (isAlpha ? '#00ff9d' : '#ff007f');
    this.radius = CONFIG.TELEPORTER?.NODE_RADIUS ?? 28;
    this.animTime = 0;
    this.ambientParticles = [];
  }

  update(dt) {
    this.animTime += dt;

    // Spawn ambient swirling quantum particle embers
    if (Math.random() < 0.4) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 4 + Math.random() * (this.radius - 8);
      const isAlpha = this.id === 'alpha';
      const mainCol = this.color || (isAlpha ? '#00f3ff' : '#e024c3');
      const secCol = this.secondaryColor || (isAlpha ? '#00ff9d' : '#ff007f');
      this.ambientParticles.push({
        x: this.x + Math.cos(angle) * dist,
        y: this.y + Math.sin(angle) * dist,
        vy: -16 - Math.random() * 22,
        vx: (Math.random() - 0.5) * 12,
        life: 0.6 + Math.random() * 0.4,
        maxLife: 1.0,
        size: 1.5 + Math.random() * 2.5,
        color: Math.random() < 0.6 ? mainCol : secCol
      });
    }

    for (let i = this.ambientParticles.length - 1; i >= 0; i--) {
      const p = this.ambientParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        this.ambientParticles.splice(i, 1);
      }
    }
  }

  render(ctx, cam, isLinked = false, cooldownRatio = 0) {
    const isAlpha = this.id === 'alpha';
    const mainColor = this.color || (isAlpha ? (CONFIG.COLORS?.TELEPORTER_ALPHA ?? '#00f3ff') : (CONFIG.COLORS?.TELEPORTER_BETA ?? '#e024c3'));
    const secColor = this.secondaryColor || (isAlpha ? '#00ff9d' : '#ff007f');
    this.color = mainColor;
    this.secondaryColor = secColor;
    if (!this.name) this.name = isAlpha ? 'NODE α' : 'NODE β';

    const screenPos = cam.toScreen(this.x, this.y);
    const r = this.radius;

    ctx.save();
    ctx.translate(screenPos.x, screenPos.y);

    // 1. Drop shadow & ambient ground glow
    const glowGrad = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.8);
    glowGrad.addColorStop(0, mainColor + (isLinked ? '55' : '33'));
    glowGrad.addColorStop(0.6, mainColor + '15');
    glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.8, 0, Math.PI * 2);
    ctx.fill();

    // 2. Beveled Metallic Octagonal Base Chassis
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = '#0a101d';
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Outer glow rim
    ctx.beginPath();
    ctx.arc(0, 0, r - 2, 0, Math.PI * 2);
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 2;
    ctx.shadowColor = mainColor;
    ctx.shadowBlur = isLinked ? 14 : 6;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 3. Etched Circuit Traces radiating outward
    ctx.strokeStyle = mainColor + '88';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r - 9), Math.sin(a) * (r - 9));
      ctx.lineTo(Math.cos(a) * (r - 2), Math.sin(a) * (r - 2));
      ctx.stroke();
    }

    // 4. Rotating Concentric Rings
    ctx.save();
    ctx.rotate(-this.animTime * 1.2);
    ctx.strokeStyle = secColor + 'aa';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.save();
    ctx.rotate(this.animTime * 1.6);
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.45, 0, Math.PI * 0.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.45, Math.PI, Math.PI * 1.8);
    ctx.stroke();
    ctx.restore();

    // 5. Central Quantum Vortex Core
    const corePulse = 0.85 + Math.sin(this.animTime * 4) * 0.15;
    const coreGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 0.35 * corePulse);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.3, mainColor);
    coreGrad.addColorStop(0.8, secColor + 'bb');
    coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0.85)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.35 * corePulse, 0, Math.PI * 2);
    ctx.fill();

    // 6. Cooldown Recharge Progress Sweep (if cooling down)
    if (cooldownRatio > 0) {
      ctx.beginPath();
      ctx.arc(0, 0, r + 4, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * (1 - cooldownRatio)));
      ctx.strokeStyle = '#ffb800';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    ctx.restore();

    // 7. Ambient Rising Particles
    for (const p of this.ambientParticles) {
      const sp = cam.toScreen(p.x, p.y);
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // 8. Floating Holographic Label Tag (bobbing sinewave above pad)
    const floatY = Math.sin(this.animTime * 2.5) * 3;
    const labelPos = cam.toScreen(this.x, this.y - r - 12 + floatY);

    ctx.save();
    ctx.font = 'bold 11px "Orbitron", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = mainColor;
    ctx.shadowColor = mainColor;
    ctx.shadowBlur = 8;
    ctx.fillText(`[${this.name}]`, labelPos.x, labelPos.y);

    if (isLinked) {
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.fillStyle = '#00ff9d';
      ctx.shadowColor = '#00ff9d';
      ctx.shadowBlur = 4;
      ctx.fillText('ONLINE', labelPos.x, labelPos.y + 11);
    } else {
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.fillStyle = '#ffaa00';
      ctx.shadowColor = '#ffaa00';
      ctx.shadowBlur = 4;
      ctx.fillText('STANDBY', labelPos.x, labelPos.y + 11);
    }
    ctx.restore();
  }
}

// ============================================================================
// EMF Grounding Resonance Pylon (Deployed from Supplies Closet for Spectral Daemon)
// ============================================================================
class EMFGroundingPylon {
  constructor(x, y, id) {
    this.x = x;
    this.y = y;
    this.id = id;
    this.radius = 16;
    this.animTime = 0;
  }

  update(dt) {
    this.animTime += dt;
  }

  render(ctx, cam) {
    const pos = cam.toScreen(this.x, this.y);

    ctx.save();
    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.arc(pos.x + 3, pos.y + 3, 14, 0, Math.PI * 2);
    ctx.fill();

    // Heavy tripod magnetic base
    ctx.strokeStyle = '#c084fc';
    ctx.fillStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tripod feet struts
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2 / 3) + this.animTime * 0.4;
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
      ctx.lineTo(pos.x + Math.cos(a) * 20, pos.y + Math.sin(a) * 20);
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Foot anchor pad
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(pos.x + Math.cos(a) * 20, pos.y + Math.sin(a) * 20, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing central resonance crystal
    const pulse = 0.8 + Math.sin(this.animTime * 6) * 0.2;
    ctx.fillStyle = '#00f3ff';
    ctx.shadowColor = '#c084fc';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 6 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Vertical ion beam pillar
    const grad = ctx.createLinearGradient(pos.x, pos.y, pos.x, pos.y - 50);
    grad.addColorStop(0, 'rgba(192, 132, 252, 0.7)');
    grad.addColorStop(0.5, 'rgba(0, 243, 255, 0.35)');
    grad.addColorStop(1, 'rgba(0, 243, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(pos.x - 3, pos.y - 50, 6, 50);

    // Overhead pylon identifier
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.fillStyle = '#c084fc';
    ctx.textAlign = 'center';
    ctx.fillText(`EMF PYLON #${this.id}`, pos.x, pos.y - 18);

    ctx.restore();
  }
}

function isPointInTriangle(px, py, p1, p2, p3) {
  const d1 = (px - p2.x) * (p1.y - p2.y) - (p1.x - p2.x) * (py - p2.y);
  const d2 = (px - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (py - p3.y);
  const d3 = (px - p1.x) * (p3.y - p1.y) - (p3.x - p1.x) * (py - p1.y);
  const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
  const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
  return !(hasNeg && hasPos);
}

// ============================================================================
// Corrupted Bug Boss Entity (Emerges after 10m; Restrain with Heavy Rope from Supplies Closet)
// ============================================================================
class BugBoss {
  constructor(x, y, hostRack, variantLevel = 0) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = CONFIG.BOSS?.RADIUS ?? 46;
    this.hostRack = hostRack;
    this.isAlive = true;
    this.variantLevel = variantLevel;
    this.wave = 1 + variantLevel * 3;
    this.name = variantLevel === 0 ? 'MASSIVE BUG' : `MASSIVE BUG [V${variantLevel + 1}]`;
    this.title = 'DEFCON 1 ANOMALY // ' + (variantLevel === 0 ? 'MASSIVE GLITCH BUG' : 'MASSIVE BUG // OVERCLOCKED VARIANT');
    this.icon = '👾';
    this.restraintName = 'CONTAINMENT WIRE';
    this.cableColor = variantLevel === 0 ? '#00ff9d' : '#c084fc';
    this.glowColor = variantLevel === 0 ? 'rgba(0, 255, 157, 0.45)' : 'rgba(192, 132, 252, 0.45)';
    this.color = variantLevel === 0 ? '#ff2a55' : '#e024c3';
    this.maxWraps = Math.min(8, (CONFIG.BOSS?.MIN_WRAPS ?? 3) + variantLevel);
    this.speed = (CONFIG.BOSS?.SPEED ?? 175) + variantLevel * 25;

    // Wire/rope wrapping restraint parameters (randomized between 3 and 5 wraps)
    const minW = CONFIG.BOSS?.MIN_WRAPS ?? 3;
    const maxW = CONFIG.BOSS?.MAX_WRAPS ?? 5;
    this.maxWraps = Math.floor(Math.random() * (maxW - minW + 1)) + minW;
    this.completedWraps = 0;
    this.currentWrapAngle = 0;
    this.wrapDirection = 0;
    this.lastPlayerAngle = null;
    this.flinchTimer = 0;
    this.coils = []; // Completed coil visual bands wrapped around bug

    // State machine: 'EMERGING' | 'STALK' | 'LUNGE_PREP' | 'LUNGE_DASH' | 'EMP_CHARGE'
    this.state = 'EMERGING';
    this.stateTimer = 1.6;
    this.animTime = 0;
    this.facingAngle = 0;

    // Combat timers
    this.lungeCooldown = 4.5 + Math.random() * 2;
    this.empCooldown = 7.0 + Math.random() * 2;
    this.projectiles = []; // Radial EMP sparks
  }

  update(player, activeCable, dt, game) {
    if (!this.isAlive) return;

    this.animTime += dt;

    // Update EMP Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;

      // Collision with player
      const pDist = Math.hypot(player.x - p.x, player.y - p.y);
      if (pDist < player.radius + p.radius) {
        const damage = CONFIG.BOSS?.EMP_DAMAGE ?? 15;
        if (player.takeDamage(damage, p.vx * 0.4, p.vy * 0.4, game.sound, game.particles)) {
          game.triggerDamageFlash();
          game.updatePlayerHealthUI();
          game.camera.shake(12, 0.3);
          game.showTemporaryToast('⚡ HIT BY STATIC EMP SPARK! [-15 HP]');
        }
        p.life = 0;
      }

      if (p.life <= 0) {
        this.projectiles.splice(i, 1);
      }
    }

    // State Machine
    if (this.state === 'EMERGING') {
      this.stateTimer -= dt;
      if (Math.random() < 0.4) {
        game.particles.spawnSparks(this.x, this.y, 4, '#ff2a55');
      }
      if (this.stateTimer <= 0) {
        this.state = 'STALK';
        game.sound.playBossRoar();
        game.camera.shake(20, 0.6);
      }
      return;
    }

    const toPlayerAngle = Math.atan2(player.y - this.y, player.x - this.x);
    const distToPlayer = Math.hypot(player.x - this.x, player.y - this.y);

    if (this.state === 'STALK') {
      let diff = toPlayerAngle - this.facingAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.facingAngle += diff * Math.min(1.0, 5.0 * dt);

      // Physically slow down monster as more heavy high-voltage coils are cinched
      const wrapSpeedPenalty = Math.max(0.35, 1.0 - (this.completedWraps / this.maxWraps) * 0.65);
      const speed = (CONFIG.BOSS?.SPEED ?? 175) * wrapSpeedPenalty;
      this.vx = Math.cos(this.facingAngle) * speed;
      this.vy = Math.sin(this.facingAngle) * speed;

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      this.x = Math.max(this.radius + 20, Math.min(CONFIG.WORLD.WIDTH - this.radius - 20, this.x));
      this.y = Math.max(this.radius + 20, Math.min(CONFIG.WORLD.HEIGHT - this.radius - 20, this.y));

      this.lungeCooldown -= dt;
      if (this.lungeCooldown <= 0 && distToPlayer < 750) {
        this.state = 'LUNGE_PREP';
        this.stateTimer = 0.8;
        this.vx = 0;
        this.vy = 0;
        return;
      }

      this.empCooldown -= dt;
      if (this.empCooldown <= 0) {
        this.state = 'EMP_CHARGE';
        this.stateTimer = 1.0;
        this.vx = 0;
        this.vy = 0;
        return;
      }
    } else if (this.state === 'LUNGE_PREP') {
      this.stateTimer -= dt;
      this.facingAngle = toPlayerAngle;

      if (Math.random() < 0.5) {
        game.particles.spawnSparks(this.x, this.y, 2, '#ff2a55');
      }

      if (this.stateTimer <= 0) {
        this.state = 'LUNGE_DASH';
        this.stateTimer = 0.65;
        const lungeSpeed = CONFIG.BOSS?.LUNGE_SPEED ?? 720;
        this.vx = Math.cos(this.facingAngle) * lungeSpeed;
        this.vy = Math.sin(this.facingAngle) * lungeSpeed;
        game.sound.playBossLunge();
        game.camera.shake(14, 0.35);
      }
    } else if (this.state === 'LUNGE_DASH') {
      this.stateTimer -= dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;

      this.x = Math.max(this.radius, Math.min(CONFIG.WORLD.WIDTH - this.radius, this.x));
      this.y = Math.max(this.radius, Math.min(CONFIG.WORLD.HEIGHT - this.radius, this.y));

      if (distToPlayer < this.radius + player.radius + 10) {
        const damage = CONFIG.BOSS?.LUNGE_DAMAGE ?? 25;
        if (player.takeDamage(damage, this.vx * 0.5, this.vy * 0.5, game.sound, game.particles)) {
          game.triggerDamageFlash();
          game.updatePlayerHealthUI();
          game.camera.shake(22, 0.5);
          game.showTemporaryToast('💥 CORRUPTED BUG LUNGE ATTACK HIT! [-25 HP]');
        }
      }

      // Collide with server racks during high-speed lunge
      for (const rack of game.racks) {
        if (!rack.isDestroyed && !rack.isFailing && rack !== this.hostRack) {
          const clampX = Math.max(rack.x, Math.min(this.x, rack.x + rack.width));
          const clampY = Math.max(rack.y, Math.min(this.y, rack.y + rack.height));
          const dist = Math.hypot(this.x - clampX, this.y - clampY);
          if (dist < this.radius + 8) {
            game.triggerRackCrashFault(rack);
            game.camera.shake(12, 0.3);
            game.showTemporaryToast(`💥 BUG BOSS RAMMED INTO ${rack.id}! HARDWARE DAMAGE DETECTED!`, '💥');
          }
        }
      }

      if (this.stateTimer <= 0) {
        this.state = 'STALK';
        this.lungeCooldown = 4.5 + Math.random() * 2.5;
        this.vx = 0;
        this.vy = 0;
      }
    } else if (this.state === 'EMP_CHARGE') {
      this.stateTimer -= dt;
      if (Math.random() < 0.6) {
        game.particles.spawnSparks(this.x, this.y, 3, '#00f3ff');
      }

      if (this.stateTimer <= 0) {
        this.fireEMPBurst(game);
        this.state = 'STALK';
        this.empCooldown = 8.0 + Math.random() * 3.0;
      }
    }

    // Contact melee collision with player
    if (distToPlayer < this.radius + player.radius) {
      const damage = CONFIG.BOSS?.COLLISION_DAMAGE ?? 20;
      const pushX = Math.cos(toPlayerAngle) * 450;
      const pushY = Math.sin(toPlayerAngle) * 450;
      if (player.takeDamage(damage, pushX, pushY, game.sound, game.particles)) {
        game.triggerDamageFlash();
        game.updatePlayerHealthUI();
        game.camera.shake(15, 0.35);
        game.showTemporaryToast('⚠️ CORRUPTED CHASSIS CONTACT! [-20 HP]');
      }
    }

    if (this.flinchTimer > 0) {
      this.flinchTimer -= dt;
    }
  }

  fireEMPBurst(game) {
    game.sound.playExplosion();
    game.camera.shake(16, 0.4);
    const count = 8;
    const speed = 230;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      this.projectiles.push({
        x: this.x,
        y: this.y,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        radius: 9,
        life: 3.6,
        maxLife: 3.6
      });
    }
    game.particles.spawnSparks(this.x, this.y, 35, '#00f3ff');
    game.showTemporaryToast('⚡ CORRUPTED STATIC EMP DISCHARGE! DODGE THE PACKETS!');
  }

  render(ctx, cam) {
    if (!this.isAlive) return;

    // 1. Render EMP Projectiles
    for (const p of this.projectiles) {
      const sPos = cam.toScreen(p.x, p.y);
      const pulse = 1.0 + 0.2 * Math.sin(this.animTime * 12);
      ctx.save();
      ctx.beginPath();
      ctx.arc(sPos.x, sPos.y, (p.radius + 4) * pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 243, 255, 0.35)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(sPos.x, sPos.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#00f3ff';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(sPos.x, sPos.y, p.radius * 0.45, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.restore();
    }

    if (!cam.isBoundingBoxVisible(this.x - 120, this.y - 120, 240, 240)) {
      return;
    }

    const pos = cam.toScreen(this.x, this.y);

    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(this.facingAngle);

    if (this.state === 'LUNGE_PREP' || this.flinchTimer > 0) {
      const shakeX = (Math.random() - 0.5) * 8;
      const shakeY = (Math.random() - 0.5) * 8;
      ctx.translate(shakeX, shakeY);
    }

    // 6 Articulated Mechanical Insect Legs
    const legCount = 3;
    const legSideSigns = [-1, 1];

    for (const side of legSideSigns) {
      for (let i = 0; i < legCount; i++) {
        const baseOffset = (i - 1) * 22;
        const phase = this.animTime * 11 + i * 1.8 + (side === 1 ? Math.PI : 0);
        const cycle = Math.sin(phase);

        const hipX = baseOffset;
        const hipY = side * 28;

        const kneeDist = 38 + cycle * 4;
        const kneeAngle = (side * Math.PI / 2) + (cycle * 0.25) - (i * 0.15 * side);
        const kneeX = hipX + Math.cos(kneeAngle) * kneeDist;
        const kneeY = hipY + Math.sin(kneeAngle) * kneeDist;

        const footDist = 32;
        const footAngle = kneeAngle + (side * 0.55);
        const footX = kneeX + Math.cos(footAngle) * footDist;
        const footY = kneeY + Math.sin(footAngle) * footDist;

        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(hipX, hipY);
        ctx.lineTo(kneeX, kneeY);
        ctx.stroke();

        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(kneeX, kneeY);
        ctx.lineTo(footX, footY);
        ctx.stroke();

        ctx.fillStyle = (this.state === 'LUNGE_PREP' || this.state === 'LUNGE_DASH') ? '#ff2a55' : '#00f3ff';
        ctx.beginPath();
        ctx.arc(kneeX, kneeY, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ff2a55';
        ctx.beginPath();
        ctx.arc(footX, footY, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Shadow
    ctx.beginPath();
    ctx.ellipse(0, 0, 48, 38, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fill();

    // Abdomen
    ctx.beginPath();
    ctx.ellipse(-28, 0, 36, 28, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#090d16';
    ctx.fill();
    ctx.strokeStyle = '#ff2a55';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    for (let r = -48; r <= -14; r += 10) {
      ctx.beginPath();
      ctx.arc(r, 0, 16, -Math.PI / 2.5, Math.PI / 2.5);
      ctx.strokeStyle = 'rgba(255, 42, 85, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Thorax
    ctx.beginPath();
    ctx.roundRect(-16, -24, 34, 48, 8);
    ctx.fillStyle = '#111827';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const corePulse = 1.0 + 0.15 * Math.sin(this.animTime * 8);
    ctx.beginPath();
    ctx.arc(0, 0, 9 * corePulse, 0, Math.PI * 2);
    ctx.fillStyle = (this.state === 'LUNGE_PREP' || this.state === 'LUNGE_DASH') ? 'rgba(255, 42, 85, 0.75)' : 'rgba(0, 243, 255, 0.75)';
    ctx.fill();

    // Head
    ctx.beginPath();
    ctx.moveTo(18, -16);
    ctx.lineTo(38, -8);
    ctx.lineTo(44, 0);
    ctx.lineTo(38, 8);
    ctx.lineTo(18, 16);
    ctx.closePath();
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.strokeStyle = '#ff2a55';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Mandibles
    const pincerOpen = 0.25 + 0.18 * Math.sin(this.animTime * 14);
    ctx.save();
    ctx.translate(40, -6);
    ctx.rotate(-pincerOpen);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(14, -6, 22, -1);
    ctx.lineTo(16, 2);
    ctx.closePath();
    ctx.fillStyle = '#ff2a55';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(40, 6);
    ctx.rotate(pincerOpen);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(14, 6, 22, 1);
    ctx.lineTo(16, -2);
    ctx.closePath();
    ctx.fillStyle = '#ff2a55';
    ctx.fill();
    ctx.restore();

    // Eyes
    const eyeColor = (this.state === 'LUNGE_PREP' || this.state === 'LUNGE_DASH') ? '#ff003c' : '#ffaa00';
    ctx.beginPath();
    ctx.ellipse(32, -9, 5, 3.5, -0.4, 0, Math.PI * 2);
    ctx.fillStyle = eyeColor;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(32, 9, 5, 3.5, 0.4, 0, Math.PI * 2);
    ctx.fillStyle = eyeColor;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Antennae
    const antTwitch = Math.sin(this.animTime * 16) * 0.15;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(34, -5);
    ctx.quadraticCurveTo(52, -18 + antTwitch * 12, 66, -14);
    ctx.stroke();
    ctx.fillStyle = '#00f3ff';
    ctx.beginPath();
    ctx.arc(66, -14, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(34, 5);
    ctx.quadraticCurveTo(52, 18 - antTwitch * 12, 66, 14);
    ctx.stroke();
    ctx.fillStyle = '#00f3ff';
    ctx.beginPath();
    ctx.arc(66, 14, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Physically render realistic coiled containment wire on top of monster carapace
    if (window.game?.activeCable instanceof ContainmentWire) {
      window.game.activeCable.renderCoilsOnBoss(ctx, cam);
    }

    // In-World Boss Overhead Readout (Sleek minimalist tag so view of monster & coils is clear)
    ctx.save();
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    const text = `⚡ ${this.completedWraps}/${this.maxWraps} WRAPS`;
    const tw = ctx.measureText(text).width;
    ctx.fillStyle = 'rgba(7, 10, 18, 0.75)';
    ctx.strokeStyle = this.completedWraps > 0 ? '#00ff9d' : '#ff2a55';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(pos.x - tw / 2 - 6, pos.y - this.radius - 20, tw + 12, 16, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = this.completedWraps > 0 ? '#00ff9d' : '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, pos.x, pos.y - this.radius - 12);
    ctx.restore();
  }
}

// ============================================================================
// Rogue Small Cyber Bug Entity (Post-Boss Infestation / Dev Spawn)
// Crawls out of a server rack; scuttles across aisles to destroy target servers!
// If not crushed, it continuously travels to subsequent servers and destroys them!
// ============================================================================
class SmallBug {
  constructor(x, y, originRack, targetRack) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 15;
    this.speed = CONFIG.ERRORS?.SMALL_BUG_SPEED ?? 180;
    this.originRack = originRack;
    this.targetRack = targetRack;
    this.isAlive = true;
    this.isInsideRack = false;
    this.currentRack = null;
    this.animTime = Math.random() * 10;
    this.angle = 0;
    this.serversDestroyed = 0;
    this.trailTimer = 0;
    this.scuttlePhase = Math.random() * Math.PI * 2;
  }

  pickNextTarget(game) {
    if (!game || !game.racks) return;
    const candidates = game.racks.filter(r => !r.isDestroyed && (!this.currentRack || r.id !== this.currentRack.id));
    if (candidates.length > 0) {
      const uninfested = candidates.filter(r => !r.isFailing);
      const pool = uninfested.length > 0 ? uninfested : candidates;
      this.targetRack = pool[Math.floor(Math.random() * pool.length)];
    } else {
      this.targetRack = null;
    }
  }

  enterRack(hitRack, game) {
    if (!hitRack || hitRack.isDestroyed) {
      this.pickNextTarget(game);
      return;
    }
    this.isInsideRack = true;
    this.currentRack = hitRack;
    this.x = hitRack.x + hitRack.width / 2;
    this.y = hitRack.y + hitRack.height / 2;
    this.vx = 0;
    this.vy = 0;

    hitRack.triggerServerBugError(this.originRack || hitRack);
    if (hitRack.error) {
      hitRack.error.bugEntity = this;
      hitRack.error.bugTimer = CONFIG.ERRORS?.BUG_RACK_EXPLODE_TIME ?? 30.0;
    }

    if (game) {
      game.sound.playError();
      game.camera.shake(10, 0.3);
      game.particles.spawnSparks(this.x, this.y, 35, '#ff0055');
      game.particles.spawnSparks(this.x, this.y, 25, '#ffaa00');

      if (hitRack.isShutdown) {
        game.showTemporaryToast(
          `🛑 BUG ENTERED OFFLINE SERVER ${hitRack.id} AND IS TRAPPED! GO TO RACK & HOLD [E] TO TAKE IT OUT!`,
          '🛑'
        );
      } else {
        game.showTemporaryToast(
          `🐛 BUG WENT INTO SERVER ${hitRack.id}! [30s BEFORE EXPLOSION] ➔ TYPE PIN [${hitRack.code}] AT NOC DESK TO SHUT DOWN!`,
          '⚠️'
        );
      }
      game.updateObjectiveUI();
    }
  }

  update(player, dt, game) {
    if (!this.isAlive) return;

    // If inside a server, monitor the server
    if (this.isInsideRack) {
      if (!this.currentRack || this.currentRack.isDestroyed) {
        // Exploded: bug escapes to find a new server
        this.isInsideRack = false;
        if (this.currentRack) {
          this.x = this.currentRack.x + this.currentRack.width / 2;
          this.y = this.currentRack.y + this.currentRack.height / 2;
        }
        this.currentRack = null;
        this.pickNextTarget(game);
      }
      return;
    }

    this.animTime += dt;
    this.scuttlePhase += dt * 18;

    // If target rack is destroyed or missing, acquire the next available server
    if (!this.targetRack || this.targetRack.isDestroyed) {
      this.pickNextTarget(game);
    }

    let targetX = this.x;
    let targetY = this.y;

    if (this.targetRack) {
      targetX = this.targetRack.x + this.targetRack.width / 2;
      targetY = this.targetRack.y + this.targetRack.height / 2;
    } else {
      // Wander across center if no living servers remain
      targetX = CONFIG.WORLD.WIDTH / 2 + Math.cos(this.animTime * 0.5) * 800;
      targetY = CONFIG.WORLD.HEIGHT / 2 + Math.sin(this.animTime * 0.7) * 600;
    }

    const dx = targetX - this.x;
    const dy = targetY - this.y;

    // Insects scuttle with natural lateral wiggle
    const baseAngle = Math.atan2(dy, dx);
    const wiggle = Math.sin(this.animTime * 14) * 0.35;
    this.angle = baseAngle + wiggle;

    this.vx = Math.cos(this.angle) * this.speed;
    this.vy = Math.sin(this.angle) * this.speed;

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Keep clamped within warehouse boundaries
    this.x = Math.max(30, Math.min(CONFIG.WORLD.WIDTH - 30, this.x));
    this.y = Math.max(30, Math.min(CONFIG.WORLD.HEIGHT - 30, this.y));

    // Toxic glitch spark trail behind scuttling bug
    this.trailTimer += dt;
    if (this.trailTimer >= 0.08) {
      this.trailTimer = 0;
      if (game && Math.random() < 0.6) {
        game.particles.spawnSparks(this.x, this.y, 1, Math.random() < 0.5 ? '#ff0055' : '#00ff9d');
      }
    }

    // 1. Check collision with Player: Player CRUSHES / SQUISHES the rogue bug!
    const distToPlayer = Math.hypot(player.x - this.x, player.y - this.y);
    const crushMulti = player.hasSpikedBumper ? 1.8 : 1.0;
    const crushDistance = (player.radius + this.radius + 6) * crushMulti; // Generous squash hitbox

    if (distToPlayer <= crushDistance) {
      this.crush(player, game);
      return;
    }

    // 2. Check collision with Target Server Rack: Crawl inside and infest it!
    if (this.targetRack && !this.targetRack.isDestroyed) {
      const rackCenterX = this.targetRack.x + this.targetRack.width / 2;
      const rackCenterY = this.targetRack.y + this.targetRack.height / 2;
      const distToRack = Math.hypot(this.x - rackCenterX, this.y - rackCenterY);

      if (distToRack < 38 ||
        (this.x >= this.targetRack.x && this.x <= this.targetRack.x + this.targetRack.width &&
          this.y >= this.targetRack.y && this.y <= this.targetRack.y + this.targetRack.height)) {
        this.enterRack(this.targetRack, game);
      }
    }
  }

  crush(player, game) {
    this.isAlive = false;

    // Gold Combat synergy: crushing bug heals 15 HP!
    if (game.activeSynergies?.combat >= 3 && player.hp < player.maxHp) {
      player.hp = Math.min(player.maxHp, player.hp + 15);
      game.updatePlayerHealthUI();
      game.particles.spawnSparks(player.x, player.y, 20, '#00ff9d');
    }

    // Crunch & squish audio
    if (game.sound?.playBugSquish) {
      game.sound.playBugSquish();
    } else {
      game.sound.playPlugSuccess();
    }

    // Heavy neon-cyber splat particles
    game.particles.spawnExplosion(this.x, this.y);
    game.particles.spawnSparks(this.x, this.y, 45, '#00ff9d');
    game.particles.spawnSparks(this.x, this.y, 35, '#ff0055');
    game.particles.spawnSparks(this.x, this.y, 25, '#ffe600');
    game.camera.shake(14, 0.35);

    // Reward Data Credits
    const reward = 85;
    game.addCredits(reward, `+${reward} ⚡ ROGUE CYBER BUG SQUISHED!`);

    game.showTemporaryToast(
      `💥 SQUISHED! Rogue Bug eliminated! Data center saved from further destruction! (+${reward} ⚡)`,
      '🥾'
    );
  }

  render(ctx, cam) {
    if (!this.isAlive || this.isInsideRack) return;

    const pos = cam.toScreen(this.x, this.y);

    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(this.angle);

    // Animated scuttling cyber legs (3 pairs)
    const legCount = 3;
    ctx.strokeStyle = '#ff0055';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    for (let i = 0; i < legCount; i++) {
      const offset = (i - 1) * 7;
      const legWave = Math.sin(this.scuttlePhase + i * 1.6) * 0.45;

      // Left leg
      ctx.beginPath();
      ctx.moveTo(offset, -6);
      const leftJointX = offset - 4;
      const leftJointY = -12 + legWave * 6;
      const leftTipX = offset - 10;
      const leftTipY = -18 + legWave * 8;
      ctx.quadraticCurveTo(leftJointX, leftJointY, leftTipX, leftTipY);
      ctx.stroke();

      // Right leg
      ctx.beginPath();
      ctx.moveTo(offset, 6);
      const rightJointX = offset - 4;
      const rightJointY = 12 - legWave * 6;
      const rightTipX = offset - 10;
      const rightTipY = 18 - legWave * 8;
      ctx.quadraticCurveTo(rightJointX, rightJointY, rightTipX, rightTipY);
      ctx.stroke();
    }

    // Segmented Bug Body (Abdomen & Thorax)
    // Abdomen (rear)
    ctx.beginPath();
    ctx.ellipse(-7, 0, 11, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#1e081c';
    ctx.fill();
    ctx.strokeStyle = '#ff0055';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Abdomen glowing hazard stripes
    ctx.strokeStyle = '#ff0055';
    ctx.lineWidth = 1.2;
    for (let s = -12; s <= -3; s += 4) {
      ctx.beginPath();
      ctx.moveTo(s, -5);
      ctx.lineTo(s, 5);
      ctx.stroke();
    }

    // Thorax (middle)
    ctx.beginPath();
    ctx.ellipse(3, 0, 8, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#2b0c26';
    ctx.fill();
    ctx.strokeStyle = '#ff0055';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Glowing core reactor
    const pulse = 0.8 + 0.25 * Math.sin(this.animTime * 12);
    ctx.beginPath();
    ctx.arc(3, 0, 3.5 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = '#00ff9d';
    ctx.fill();

    // Head
    ctx.beginPath();
    ctx.moveTo(8, -5);
    ctx.lineTo(15, -3);
    ctx.lineTo(17, 0);
    ctx.lineTo(15, 3);
    ctx.lineTo(8, 5);
    ctx.closePath();
    ctx.fillStyle = '#160413';
    ctx.fill();
    ctx.strokeStyle = '#ff0055';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Glowing Red Eyes
    ctx.fillStyle = '#ff003c';
    ctx.beginPath();
    ctx.arc(13, -3.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(13, 3.5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Twitching Antennae
    const antWave = Math.sin(this.animTime * 20) * 0.2;
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(14, -2);
    ctx.quadraticCurveTo(20, -8 + antWave * 5, 25, -6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, 2);
    ctx.quadraticCurveTo(20, 8 - antWave * 5, 25, 6);
    ctx.stroke();

    ctx.restore();

    // Overhead Alert Banner Tag in world space so player can immediately spot the scuttling bug!
    ctx.save();
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    const targetTag = this.targetRack ? `➔ TARGET: ${this.targetRack.id}` : 'STALKING';
    const tagText = `⚠️ ROGUE BUG (${targetTag})`;
    const tw = ctx.measureText(tagText).width;

    ctx.fillStyle = 'rgba(15, 3, 15, 0.88)';
    ctx.strokeStyle = '#ff0055';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(pos.x - tw / 2 - 5, pos.y - this.radius - 22, tw + 10, 15, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff2a55';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tagText, pos.x, pos.y - this.radius - 14);
    ctx.restore();
  }
}

// ============================================================================
// Thermal Golem Boss (Wave 2 - 20:00; Freeze Core with Cryo Canister, then Shatter!)
// ============================================================================
class ThermalGolemBoss {
  constructor(x, y, hostRack, variantLevel = 0) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 52;
    this.hostRack = hostRack;
    this.isAlive = true;
    this.variantLevel = variantLevel;
    this.wave = 2 + variantLevel * 3;
    this.name = variantLevel === 0 ? 'OVERHEAT DAEMON' : `OVERHEAT DAEMON [V${variantLevel + 1}]`;
    this.title = 'DEFCON 1 OVERHEAT // ' + (variantLevel === 0 ? 'OVERHEAT DAEMON' : 'OVERHEAT DAEMON // INFERNAL PRIME');
    this.icon = '🔥';
    this.restraintName = 'FIRE EXTINGUISHER';
    this.color = variantLevel === 0 ? '#ff5500' : '#38bdf8';
    this.cableColor = '#ffffff';
    this.glowColor = 'rgba(255, 255, 255, 0.45)';

    this.temperature = 1000 + variantLevel * 350;
    this.maxTemperature = this.temperature;
    this.isFrozen = false;
    this.flinchTimer = 0;

    this.state = 'EMERGING';
    this.stateTimer = 1.8;
    this.animTime = 0;
    this.facingAngle = 0;

    this.slamCooldown = 5.0 + Math.random() * 2;
    this.flameCooldown = 4.0 + Math.random() * 2;
    this.machineGunCooldown = 1.5 + Math.random() * 1.5;
    this.machineGunShotsLeft = 0;
    this.machineGunShotInterval = 0;
    this.projectiles = []; // Flame jet embers & machine-gun fireballs
    this.shockwaves = [];  // Expanding molten slam rings
  }

  update(player, activeCable, dt, game) {
    if (!this.isAlive) return;
    this.animTime += dt;

    // 1. Frozen / Extinguished Solid State: Vulnerable to high-speed cart ramming or Kinetic Cannon shatter!
    if (this.isFrozen) {
      this.vx = 0;
      this.vy = 0;
      this.state = 'FROZEN_SOLID';

      // Ambient extinguishing mist
      if (Math.random() < 0.4) {
        game.particles.spawnSparks(this.x + (Math.random() - 0.5) * 40, this.y + (Math.random() - 0.5) * 40, 1, '#ffffff');
      }

      // Check collision with player cart
      const pDist = Math.hypot(player.x - this.x, player.y - this.y);
      if (pDist < this.radius + player.radius) {
        const pSpeed = Math.hypot(player.vx, player.vy);
        if (pSpeed > 260 || player.isCannonPuck) {
          // SHATTER THE EXTINGUISHED TITAN!
          game.camera.shake(38, 1.2);
          game.sound.playIceShatter();
          game.particles.spawnExplosion(this.x, this.y);
          game.particles.spawnSparks(this.x, this.y, 80, '#ff5500');
          game.particles.spawnSparks(this.x, this.y, 80, '#ffffff');
          game.particles.spawnSparks(this.x, this.y, 60, '#cbd5e1');
          game.showTemporaryToast('💥 CRITICAL IMPACT! EXTINGUISHED DAEMON SHATTERED TO ASH & RUBBLE!');
          game.defeatBoss(this);
          return;
        } else {
          // Low-speed nudge deflection
          const ang = Math.atan2(player.y - this.y, player.x - this.x);
          player.x = this.x + Math.cos(ang) * (this.radius + player.radius + 3);
          player.y = this.y + Math.sin(ang) * (this.radius + player.radius + 3);
          player.vx *= -0.5;
          player.vy *= -0.5;
          game.showTemporaryToast('🧯 DAEMON IS EXTINGUISHED SOLID! SLIDE AT HIGH SPEED (>260px/s) TO SHATTER IT!', '🧯');
        }
      }
      return;
    }

    // 2. Active Fire Extinguisher Spray Injection Check (with Pressure Gauge drain)
    const distToPlayer = Math.hypot(player.x - this.x, player.y - this.y);
    const isHoldingSpray = (game.keys['KeyE'] || game.keys['Space']);
    if ((game.hasFireExtinguisher || game.hasCryoCanister) && distToPlayer < 240 && isHoldingSpray) {
      if ((game.extinguisherPressure ?? 100) > 0) {
        game.isExtinguisherSpraying = true;
        game.extinguisherPressure = Math.max(0, (game.extinguisherPressure ?? 100) - 32 * dt);
        this.temperature = Math.max(0, this.temperature - 280 * dt);
        this.flinchTimer = 0.25;

        if (Math.random() < 0.35) {
          game.sound.playCryoSpray();
          game.camera.shake(4, 0.1);
        }

        // Spray chemical fire extinguisher foam stream from player to daemon
        const toGolem = Math.atan2(this.y - player.y, this.x - player.x);
        const sprayX = player.x + Math.cos(toGolem) * 20;
        const sprayY = player.y + Math.sin(toGolem) * 20;
        game.particles.spawnSparks(sprayX, sprayY, 3, '#ffffff');
        game.particles.spawnSparks(this.x + (Math.random() - 0.5) * 45, this.y + (Math.random() - 0.5) * 45, 3, '#e2e8f0');
        game.particles.spawnSparks(this.x + (Math.random() - 0.5) * 45, this.y + (Math.random() - 0.5) * 45, 1, '#94a3b8');
        game.updateBossHUD();

        if (this.temperature <= 0 && !this.isFrozen) {
          this.isFrozen = true;
          this.state = 'FROZEN_SOLID';
          this.vx = 0;
          this.vy = 0;
          game.sound.playIceShatter();
          game.camera.shake(24, 0.6);
          game.showTemporaryToast('🧯 FIERY DAEMON EXTINGUISHED SOLID AT 0°C! RAM CART AT SPEED (>260px/s) TO SHATTER!', '🧯');
          game.updateBossHUD();
          return;
        }
      } else {
        if (Math.random() < 0.04) {
          game.sound?.playTerminalFail?.();
          game.showTemporaryToast('⚠️ EXTINGUISHER DEPRESSURIZED (0%)! RELEASE TRIGGER TO REPRESSURIZE!', '🧯');
        }
      }
    }

    // Update Flame Jet & Machine-Gun Fireball Embers
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;

      // Check collision with solid server racks (server racks provide cover!)
      for (const rack of game.racks) {
        if (!rack.isDestroyed &&
          p.x >= rack.x && p.x <= rack.x + rack.width &&
          p.y >= rack.y && p.y <= rack.y + rack.height) {
          p.life = 0;
          game.particles.spawnSparks(p.x, p.y, 6, '#ff5500');
          game.particles.spawnSparks(p.x, p.y, 4, '#ffaa00');
          break;
        }
      }

      const pDist = Math.hypot(player.x - p.x, player.y - p.y);
      if (pDist < player.radius + p.radius && p.life > 0) {
        if (player.takeDamage(18, p.vx * 0.35, p.vy * 0.35, game.sound, game.particles)) {
          game.triggerDamageFlash();
          game.updatePlayerHealthUI();
          game.camera.shake(12, 0.3);
          game.showTemporaryToast('🔥 HIT BY MOLTEN FIREBALL! [-18 HP]');
        }
        p.life = 0;
      }
      if (p.life <= 0) this.projectiles.splice(i, 1);
    }

    // Update Expanding Molten Shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.r += sw.speed * dt;
      sw.life -= dt;

      const pDist = Math.hypot(player.x - sw.x, player.y - sw.y);
      if (!sw.hasHitPlayer && Math.abs(pDist - sw.r) < 26) {
        if (player.takeDamage(26, Math.cos(this.facingAngle) * 400, Math.sin(this.facingAngle) * 400, game.sound, game.particles)) {
          game.triggerDamageFlash();
          game.updatePlayerHealthUI();
          game.camera.shake(18, 0.45);
          game.showTemporaryToast('💥 HIT BY MOLTEN SLAM SHOCKWAVE! [-26 HP]');
        }
        sw.hasHitPlayer = true;
      }
      if (sw.life <= 0 || sw.r >= sw.maxR) this.shockwaves.splice(i, 1);
    }

    if (this.state === 'EMERGING') {
      this.stateTimer -= dt;
      if (Math.random() < 0.5) game.particles.spawnSparks(this.x, this.y, 4, '#ff5500');
      if (this.stateTimer <= 0) {
        this.state = 'STALK';
        game.sound.playBossRoar();
        game.camera.shake(22, 0.7);
      }
      return;
    }

    const toPlayerAngle = Math.atan2(player.y - this.y, player.x - this.x);

    if (this.state === 'STALK') {
      let diff = toPlayerAngle - this.facingAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.facingAngle += diff * Math.min(1.0, 4.0 * dt);

      // Slower as temperature drops
      const frostPenalty = Math.max(0.35, this.temperature / 1000);
      const speed = 165 * frostPenalty;
      this.vx = Math.cos(this.facingAngle) * speed;
      this.vy = Math.sin(this.facingAngle) * speed;

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      this.x = Math.max(this.radius + 20, Math.min(CONFIG.WORLD.WIDTH - this.radius - 20, this.x));
      this.y = Math.max(this.radius + 20, Math.min(CONFIG.WORLD.HEIGHT - this.radius - 20, this.y));

      // Machine-gun fireball burst logic when player approaches within 750px
      this.machineGunCooldown -= dt;
      if (this.machineGunCooldown <= 0 && distToPlayer <= 750 && this.machineGunShotsLeft <= 0) {
        this.machineGunShotsLeft = 8;
        this.machineGunShotInterval = 0.11;
        this.machineGunCooldown = 3.6 + Math.random() * 1.6;
        game.sound?.playBossAlarm?.();
        game.showTemporaryToast('🔥 OVERHEAT DAEMON FIRING MACHINE-GUN FIREBALLS! TAKE COVER BEHIND RACKS!', '🔥');
      }

      if (this.machineGunShotsLeft > 0) {
        this.machineGunShotInterval -= dt;
        if (this.machineGunShotInterval <= 0) {
          this.machineGunShotInterval = 0.11;
          this.machineGunShotsLeft--;
          this.fireSingleFireball(game, player);
        }
      }

      this.slamCooldown -= dt;
      if (this.slamCooldown <= 0 && distToPlayer < 450) {
        this.state = 'SLAM_PREP';
        this.stateTimer = 0.9;
        this.vx = 0;
        this.vy = 0;
        return;
      }

      this.flameCooldown -= dt;
      if (this.flameCooldown <= 0 && distToPlayer < 650) {
        this.state = 'FLAME_JET';
        this.stateTimer = 1.0;
        this.vx = 0;
        this.vy = 0;
        this.fireFlameJet(game);
        return;
      }
    } else if (this.state === 'SLAM_PREP') {
      this.stateTimer -= dt;
      if (Math.random() < 0.6) game.particles.spawnSparks(this.x, this.y, 4, '#ffaa00');
      if (this.stateTimer <= 0) {
        this.executeMoltenSlam(game);
        this.state = 'STALK';
        this.slamCooldown = 6.0 + Math.random() * 2.5;
      }
    } else if (this.state === 'FLAME_JET') {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.state = 'STALK';
        this.flameCooldown = 5.0 + Math.random() * 2.5;
      }
    }

    // Contact melee collision while molten
    if (distToPlayer < this.radius + player.radius) {
      const pushX = Math.cos(toPlayerAngle) * 450;
      const pushY = Math.sin(toPlayerAngle) * 450;
      if (player.takeDamage(22, pushX, pushY, game.sound, game.particles)) {
        game.triggerDamageFlash();
        game.updatePlayerHealthUI();
        game.camera.shake(16, 0.4);
        game.showTemporaryToast('🔥 MAGMA CHASSIS CONTACT! [-22 HP]');
      }
    }

    if (this.flinchTimer > 0) this.flinchTimer -= dt;
  }

  executeMoltenSlam(game) {
    game.sound.playExplosion();
    game.camera.shake(24, 0.6);
    this.shockwaves.push({
      x: this.x,
      y: this.y,
      r: 20,
      maxR: 260,
      speed: 340,
      life: 0.8,
      hasHitPlayer: false,
    });
    game.particles.spawnSparks(this.x, this.y, 45, '#ff4500');
    game.particles.spawnSparks(this.x, this.y, 30, '#ffaa00');
    game.showTemporaryToast('💥 THERMAL GOLEM EXECUTED MOLTEN SLAM! DODGE THE SHOCKWAVE!');
  }

  fireSingleFireball(game, player) {
    if (game.sound?.playNitrousBurn) game.sound.playNitrousBurn();
    const toPlayer = Math.atan2(player.y - this.y, player.x - this.x);
    const spread = (Math.random() - 0.5) * 0.24;
    const ang = toPlayer + spread;
    const spd = 370 + Math.random() * 60;
    this.projectiles.push({
      x: this.x + Math.cos(ang) * (this.radius + 12),
      y: this.y + Math.sin(ang) * (this.radius + 12),
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      radius: 9,
      life: 2.5,
      isFireball: true
    });
    game.particles.spawnSparks(this.x + Math.cos(ang) * this.radius, this.y + Math.sin(ang) * this.radius, 4, '#ff5500');
  }

  fireFlameJet(game) {
    game.sound.playNitrousBurn();
    const count = 10;
    const baseAngle = this.facingAngle;
    for (let i = 0; i < count; i++) {
      const spread = (i - count / 2) * 0.1;
      const ang = baseAngle + spread;
      const spd = 260 + Math.random() * 80;
      this.projectiles.push({
        x: this.x,
        y: this.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        radius: 8,
        life: 2.2,
      });
    }
  }

  render(ctx, cam) {
    if (!this.isAlive) return;

    // Render Shockwaves
    for (const sw of this.shockwaves) {
      const sPos = cam.toScreen(sw.x, sw.y);
      ctx.save();
      ctx.beginPath();
      ctx.arc(sPos.x, sPos.y, sw.r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 69, 0, 0.7)';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sPos.x, sPos.y, sw.r * 0.9, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 170, 0, 0.5)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    // Render Flame Embers
    for (const p of this.projectiles) {
      const sPos = cam.toScreen(p.x, p.y);
      ctx.save();
      ctx.beginPath();
      ctx.arc(sPos.x, sPos.y, p.radius + 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 69, 0, 0.4)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sPos.x, sPos.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#ffaa00';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sPos.x, sPos.y, p.radius * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.restore();
    }

    if (!cam.isBoundingBoxVisible(this.x - 130, this.y - 130, 260, 260)) return;
    const pos = cam.toScreen(this.x, this.y);

    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(this.facingAngle);

    if (this.state === 'SLAM_PREP' || this.flinchTimer > 0) {
      ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    }

    const frostPct = 1.0 - (this.temperature / 1000);

    // Molten Basalt Armor Plates shifting to Frosted Glacial Shell
    const pulse = 1.0 + 0.08 * Math.sin(this.animTime * 8);
    const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, this.radius);

    if (this.isFrozen) {
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.4, '#00f3ff');
      grad.addColorStop(0.8, '#0284c7');
      grad.addColorStop(1, '#0c4a6e');
    } else {
      const r = Math.round(255 * (1 - frostPct * 0.6));
      const g = Math.round(170 * (1 - frostPct * 0.8) + 243 * (frostPct * 0.6));
      const b = Math.round(255 * frostPct);
      grad.addColorStop(0, frostPct > 0.6 ? '#ffffff' : '#ffedd5');
      grad.addColorStop(0.3, `rgb(${r}, ${g}, ${b})`);
      grad.addColorStop(0.7, frostPct > 0.5 ? '#0369a1' : '#ff4500');
      grad.addColorStop(1, '#1c1917');
    }

    ctx.beginPath();
    ctx.arc(0, 0, this.radius * pulse, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Jagged Basalt Shell
    ctx.strokeStyle = this.isFrozen ? '#0284c7' : '#1c1917';
    ctx.lineWidth = 9;
    ctx.stroke();

    // Floating Rock Shoulders
    const shoulderOff = 34;
    ctx.fillStyle = this.isFrozen ? '#0369a1' : '#1c1917';
    ctx.beginPath();
    ctx.arc(-10, -shoulderOff, 18, 0, Math.PI * 2);
    ctx.arc(-10, shoulderOff, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = this.isFrozen ? '#00f3ff' : '#ff4500';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Glowing Eyes
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = this.isFrozen ? '#00f3ff' : '#ff4500';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(24, -12, 5, 0, Math.PI * 2);
    ctx.arc(24, 12, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Creeping Cryo Frost Crystals
    if (frostPct > 0.05) {
      ctx.strokeStyle = '#00f3ff';
      ctx.lineWidth = 4 + frostPct * 6;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 0.9, -Math.PI * frostPct, Math.PI * frostPct);
      ctx.stroke();

      ctx.fillStyle = 'rgba(224, 242, 254, 0.4)';
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * frostPct, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // In-World Overhead Readout
    ctx.save();
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    const tagText = this.isFrozen ? '❄️ FROZEN SOLID [RAM TO SHATTER!]' : `🔥 ${Math.round(this.temperature)}°C / 1000°C`;
    const tw = ctx.measureText(tagText).width;
    ctx.fillStyle = 'rgba(7, 10, 18, 0.85)';
    ctx.strokeStyle = this.isFrozen ? '#00f3ff' : '#ff4500';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(pos.x - tw / 2 - 8, pos.y - this.radius - 22, tw + 16, 16, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = this.isFrozen ? '#00f3ff' : '#ffedd5';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tagText, pos.x, pos.y - this.radius - 14);
    ctx.restore();
  }
}

// ============================================================================
// Glitched Sprite Boss Entity (Wave 3 - 9:00; 6 Kinetic Cannon Charges Required)
// ============================================================================
class GlitchedSpriteBoss {
  constructor(x, y, hostRack, variantLevel = 0) {
    this.x = x;
    this.y = y;
    this.hostRack = hostRack;
    this.variantLevel = variantLevel;
    this.isAlive = true;
    this.radius = 52;
    this.speed = 165 + variantLevel * 25;
    this.color = '#00f3ff';
    this.glitchColor = '#ff0055';
    this.name = variantLevel === 0 ? 'GLITCHED SPRITE' : `GLITCHED SPRITE [V${variantLevel + 1}]`;
    this.title = 'DEFCON 1 CORRUPTION // ' + (variantLevel === 0 ? 'GLITCHED SPRITE' : 'GLITCHED SPRITE // APEX ENTITY');
    this.icon = '👾';
    this.restraintName = 'KINETIC CANNON CHARGES';

    // 6 kinetic cannon ram charges to defeat
    this.hitsRequired = 6;
    this.hitsTaken = 0;
    this.hitInvuln = 0; // Brief invulnerability cooldown after a hit so 1 launch = 1 hit

    // Movement & AI
    this.animPhase = 0;
    this.glitchTimer = 0;
    this.teleportCooldown = 3.0;
    this.teleportTimer = this.teleportCooldown;
    this.targetAisleX = x;
    this.targetAisleY = y;

    // Visual Glitch Generator
    this.sliceOffsets = [0, 0, 0, 0, 0, 0, 0, 0];
    this.matrixSymbols = ['0', '1', '§', '¿', 'Ø', '404', 'NaN', 'ERR', '0xFF', 'SYS', 'NULL', 'EOF'];
    this.hasDodgedCurrentLaunch = false;
  }

  update(player, activeCable, dt, game) {
    if (!this.isAlive) return;

    this.animPhase += dt * 5.0;
    this.glitchTimer += dt;
    if (this.hitInvuln > 0) {
      this.hitInvuln = Math.max(0, this.hitInvuln - dt);
    }

    // Jitter glitch slice offsets every ~60ms
    if (this.glitchTimer > 0.06) {
      this.glitchTimer = 0;
      for (let i = 0; i < this.sliceOffsets.length; i++) {
        this.sliceOffsets[i] = (Math.random() - 0.5) * (14 + this.hitsTaken * 3.5);
      }
    }

    // Erratic Digital Stalking AI: Periodically glitch-leap to keep player on their toes
    this.teleportTimer -= dt;
    if (this.teleportTimer <= 0) {
      this.teleportTimer = Math.max(2.0, this.teleportCooldown - this.variantLevel * 0.25);
      const angle = Math.random() * Math.PI * 2;
      const jumpDist = 130 + Math.random() * 160;
      this.targetAisleX = Math.max(160, Math.min(CONFIG.WORLD.WIDTH - 160, player.x + Math.cos(angle) * jumpDist));
      this.targetAisleY = Math.max(160, Math.min(CONFIG.WORLD.HEIGHT - 160, player.y + Math.sin(angle) * jumpDist));

      // Glitch teleport artifacts
      if (game && game.particles) {
        game.particles.spawnSparks(this.x, this.y, 25, this.glitchColor);
        game.particles.spawnSparks(this.targetAisleX, this.targetAisleY, 25, this.color);
      }
    }

    // Smooth movement towards target waypoint with sinusoidal drift
    const dx = this.targetAisleX - this.x;
    const dy = this.targetAisleY - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 15) {
      const moveSpeed = this.speed * (1.0 + (this.hitsTaken / this.hitsRequired) * 0.35); // Enrages as damaged!
      this.x += (dx / dist) * moveSpeed * dt;
      this.y += (dy / dist) * moveSpeed * dt;
    } else {
      // Float towards player directly
      const pdx = player.x - this.x;
      const pdy = player.y - this.y;
      const pdist = Math.hypot(pdx, pdy);
      if (pdist > 160) {
        this.x += (pdx / pdist) * this.speed * 0.7 * dt;
        this.y += (pdy / pdist) * this.speed * 0.7 * dt;
      }
    }

    // Bound within warehouse walls
    this.x = Math.max(120, Math.min(CONFIG.WORLD.WIDTH - 120, this.x));
    this.y = Math.max(120, Math.min(CONFIG.WORLD.HEIGHT - 120, this.y));

    // Spawn ambient glitch trail particles
    if (game && Math.random() < 0.4) {
      game.particles.particles.push({
        x: this.x + (Math.random() - 0.5) * this.radius * 1.4,
        y: this.y + (Math.random() - 0.5) * this.radius * 1.4,
        vx: (Math.random() - 0.5) * 40,
        vy: (Math.random() - 0.5) * 40,
        size: 3 + Math.random() * 4,
        color: Math.random() < 0.5 ? this.color : this.glitchColor,
        life: 0.6,
        decay: 1.6
      });
    }

    // ========================================================================
    // PLAYER COLLISION & KINETIC CANNON CHARGE HIT DETECTION
    // ========================================================================
    if (game && game.player) {
      const pDist = Math.hypot(this.x - game.player.x, this.y - game.player.y);
      const isCannonPuck = (game.cannonPuckTimer > 0);

      // Distance-Based Teleport Dodge:
      // If player launched from far away (>= 460px, ~4 server racks), Sprite has an 80% chance to teleport away upon approach!
      // Players must slalom close (<300px) to land guaranteed hits.
      if (isCannonPuck && (game.cannonLaunchDistance >= 460) && !this.hasDodgedCurrentLaunch) {
        if (pDist < 260) {
          this.hasDodgedCurrentLaunch = true;
          if (Math.random() < 0.8) {
            const angle = Math.random() * Math.PI * 2;
            const jumpDist = 280 + Math.random() * 180;
            this.x = Math.max(160, Math.min(CONFIG.WORLD.WIDTH - 160, this.x + Math.cos(angle) * jumpDist));
            this.y = Math.max(160, Math.min(CONFIG.WORLD.HEIGHT - 160, this.y + Math.sin(angle) * jumpDist));
            this.targetAisleX = this.x;
            this.targetAisleY = this.y;
            if (game.sound?.playTeleportWarp) game.sound.playTeleportWarp();
            if (game.camera) game.camera.shake(14, 0.35);
            if (game.particles) {
              game.particles.spawnSparks(this.x, this.y, 45, this.glitchColor);
              game.particles.spawnSparks(this.x, this.y, 30, this.color);
            }
            game.showTemporaryToast('👾 TELEPORT DODGE! GLITCHED SPRITE EVADED LONG-RANGE LAUNCH! SLALOM CLOSER (<300px)!', '👾');
            return;
          }
        }
      }
      if (!isCannonPuck) {
        this.hasDodgedCurrentLaunch = false;
      }

      if (pDist < this.radius + game.player.radius) {
        if (isCannonPuck) {
          // Player rammed the Glitched Sprite while in Kinetic Cannon puck launch!
          if (this.hitInvuln <= 0) {
            this.hitsTaken++;
            this.hitInvuln = 0.75; // Invulnerability window so 1 cannon launch = 1 clean hit

            // Heavy audiovisual impact
            if (game.camera) game.camera.shake(34, 0.75);
            if (game.sound) {
              if (game.sound.playGlitchHit) game.sound.playGlitchHit();
              else game.sound.playExplosion();
            }

            // Massive burst of glitch sparks & cyber particles
            if (game.particles) {
              game.particles.spawnSparks(this.x, this.y, 65, this.color);
              game.particles.spawnSparks(this.x, this.y, 45, this.glitchColor);
              game.particles.spawnSparks(game.player.x, game.player.y, 35, '#ffffff');
            }

            // Puck Ricochet Reflection: bounce player back with energetic elastic deflection
            const bounceAngle = Math.atan2(game.player.y - this.y, game.player.x - this.x);
            const curSpeed = Math.hypot(game.player.vx, game.player.vy) || 1600;
            game.player.vx = Math.cos(bounceAngle) * curSpeed * 0.75;
            game.player.vy = Math.sin(bounceAngle) * curSpeed * 0.75;

            // Knock boss back in opposite direction
            this.x -= Math.cos(bounceAngle) * 90;
            this.y -= Math.sin(bounceAngle) * 90;

            const remaining = Math.max(0, this.hitsRequired - this.hitsTaken);
            game.showTemporaryToast(
              `💥 KINETIC CANNON HIT LANDED! [${this.hitsTaken}/${this.hitsRequired} HITS] — ${remaining > 0 ? remaining + ' MORE NEEDED!' : 'CORRUPTED ENTITY SHATTERING!'}`,
              '🎯'
            );
            game.updateBossHUD();

            // 6 hits taken: DEFEAT!
            if (this.hitsTaken >= this.hitsRequired) {
              this.isAlive = false;
              if (game.particles) {
                game.particles.spawnExplosion(this.x, this.y);
                game.particles.spawnSparks(this.x, this.y, 100, this.color);
                game.particles.spawnSparks(this.x, this.y, 80, this.glitchColor);
                game.particles.spawnSparks(this.x, this.y, 80, '#ffffff');
              }
              game.defeatBoss(this);
              game.showTemporaryToast('🏆 GLITCHED SPRITE ANNIHILATED BY KINETIC CANNON! FACILITY RESTORED!', '👾');
              return;
            }
          }
        } else {
          // Regular cart collision (without cannon launch): Glitched Sprite shocks the player!
          if (game.player.invulnerableTimer <= 0) {
            const pushX = (game.player.x - this.x) * 4;
            const pushY = (game.player.y - this.y) * 4;
            game.player.takeDamage(20, pushX, pushY, game.sound, game.particles);
            game.triggerDamageFlash();
            game.showTemporaryToast('⚠️ GLITCH DISCHARGE CONTACT (-20 HP)! USE KINETIC CANNON [F] TO RAM IT!', '⚡');

            // "Make the way you die that if you die from a boss you lose"
            if (game.player.hp <= 0) {
              game.triggerGameOver('BOSS_DEFEAT');
              return;
            }
          }
        }
      }
    }
  }

  render(ctx, cam) {
    if (!this.isAlive) return;
    const pos = cam.toScreen(this.x, this.y);

    ctx.save();
    ctx.translate(pos.x, pos.y);

    const isHitFlashing = this.hitInvuln > 0.4;
    const pulse = 1.0 + Math.sin(this.animPhase) * 0.08;
    const size = this.radius * pulse;

    // 1. Digital Matrix Cyber Bounding Box / Corner Brackets
    ctx.strokeStyle = isHitFlashing ? '#ffffff' : this.color;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-size * 1.15, -size * 1.15, size * 2.3, size * 2.3);

    // Corner targeting reticles
    const bLen = 14;
    ctx.strokeStyle = this.glitchColor;
    ctx.lineWidth = 2.5;
    // Top-left
    ctx.beginPath(); ctx.moveTo(-size * 1.15, -size * 1.15 + bLen); ctx.lineTo(-size * 1.15, -size * 1.15); ctx.lineTo(-size * 1.15 + bLen, -size * 1.15); ctx.stroke();
    // Top-right
    ctx.beginPath(); ctx.moveTo(size * 1.15 - bLen, -size * 1.15); ctx.lineTo(size * 1.15, -size * 1.15); ctx.lineTo(size * 1.15, -size * 1.15 + bLen); ctx.stroke();
    // Bottom-left
    ctx.beginPath(); ctx.moveTo(-size * 1.15, size * 1.15 - bLen); ctx.lineTo(-size * 1.15, size * 1.15); ctx.lineTo(-size * 1.15 + bLen, size * 1.15); ctx.stroke();
    // Bottom-right
    ctx.beginPath(); ctx.moveTo(size * 1.15 - bLen, size * 1.15); ctx.lineTo(size * 1.15, size * 1.15); ctx.lineTo(size * 1.15, size * 1.15 - bLen); ctx.stroke();

    // 2. Pixelated 12x12 Corrupted Glitch Invader Matrix
    // 1 = solid pixel, 2 = glowing eye, 0 = transparent
    const spriteMatrix = [
      [0,0,0,1,1,0,0,1,1,0,0,0],
      [0,0,1,1,1,1,1,1,1,1,0,0],
      [0,1,1,1,1,1,1,1,1,1,1,0],
      [1,1,2,2,1,1,1,1,2,2,1,1],
      [1,1,2,2,1,1,1,1,2,2,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1],
      [0,1,1,0,1,1,1,1,0,1,1,0],
      [0,0,1,1,0,0,0,0,1,1,0,0],
      [0,1,1,0,0,1,1,0,0,1,1,0],
      [1,1,0,1,1,0,0,1,1,0,1,1],
      [1,0,0,1,0,0,0,0,1,0,0,1],
      [0,1,1,0,0,0,0,0,0,1,1,0]
    ];

    const pixelSize = (size * 1.8) / 12;
    const startOffset = -(size * 1.8) / 2;
    const numSlices = this.sliceOffsets.length;

    // Multi-pass Chromatic Aberration (Cyan / Magenta offset rendering)
    const passes = [
      { color: this.glitchColor, offsetX: 3.5, offsetY: -2.0, alpha: 0.75 },
      { color: this.color, offsetX: -3.5, offsetY: 2.0, alpha: 0.8 },
      { color: isHitFlashing ? '#ffffff' : '#00f3ff', eyeColor: '#ffffff', offsetX: 0, offsetY: 0, alpha: 1.0 }
    ];

    passes.forEach(pass => {
      ctx.save();
      ctx.globalAlpha = pass.alpha;
      ctx.translate(pass.offsetX, pass.offsetY);

      for (let r = 0; r < 12; r++) {
        const sliceIndex = Math.floor((r / 12) * numSlices);
        const sliceShift = this.sliceOffsets[sliceIndex] || 0;

        for (let c = 0; c < 12; c++) {
          const val = spriteMatrix[r][c];
          if (val === 0) continue;

          const px = startOffset + c * pixelSize + sliceShift;
          const py = startOffset + r * pixelSize;

          if (val === 2) {
            ctx.fillStyle = pass.eyeColor || (isHitFlashing ? '#ffffff' : '#ffff00');
          } else {
            ctx.fillStyle = pass.color;
          }
          ctx.fillRect(px, py, pixelSize - 1, pixelSize - 1);
        }
      }
      ctx.restore();
    });

    // 3. CRT Scanlines across sprite body
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    for (let sy = -size; sy < size; sy += 4) {
      ctx.fillRect(-size, sy, size * 2, 2);
    }

    // 4. Floating Glitch Artifact Symbols (Hex & Binary)
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i < 4; i++) {
      const symAngle = this.animPhase + (i * Math.PI / 2);
      const symDist = size * 1.35;
      const symX = Math.cos(symAngle) * symDist;
      const symY = Math.sin(symAngle) * symDist;
      const sym = this.matrixSymbols[(Math.floor(this.animPhase * 3) + i) % this.matrixSymbols.length];
      ctx.fillStyle = i % 2 === 0 ? this.color : this.glitchColor;
      ctx.fillText(sym, symX, symY);
    }

    // 5. Overhead Hits / Health Segment HUD
    const barWidth = 72;
    const barHeight = 8;
    const barY = -size - 22;
    const segWidth = (barWidth - (this.hitsRequired - 1) * 2) / this.hitsRequired;

    // Background pill
    ctx.fillStyle = 'rgba(6, 11, 20, 0.88)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    ctx.lineWidth = 1;
    ctx.roundRect(-barWidth / 2 - 3, barY - 2, barWidth + 6, barHeight + 4, 3);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < this.hitsRequired; i++) {
      const segX = -barWidth / 2 + i * (segWidth + 2);
      const isDamaged = i < this.hitsTaken;
      if (isDamaged) {
        // Red X or dark red damaged segment
        ctx.fillStyle = '#ff0055';
        ctx.fillRect(segX, barY, segWidth, barHeight);
      } else {
        // Active bright cyan segment
        ctx.fillStyle = '#00f3ff';
        ctx.fillRect(segX, barY, segWidth, barHeight);
      }
    }

    // Segment text readout
    ctx.font = 'bold 8.5px "JetBrains Mono", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(`KINETIC IMPACTS: ${this.hitsTaken}/${this.hitsRequired}`, 0, barY - 5);

    ctx.restore();
  }
}

// Backward compatibility alias
class MajorVirusBoss extends GlitchedSpriteBoss {}

// ============================================================================
// Firewall Barrier Entity (Wall of Fire deployed in bullet-time vs Boss 5)
// ============================================================================
class FirewallBarrier {
  constructor(x, y, angle, length = (CONFIG.SUPPLIES?.FIREWALL_WIDTH ?? 190), thickness = (CONFIG.SUPPLIES?.FIREWALL_THICKNESS ?? 24), duration = (CONFIG.SUPPLIES?.FIREWALL_DURATION ?? 5.0)) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.length = length;
    this.thickness = thickness;
    this.life = duration;
    this.maxLife = duration;
    this.animTime = 0;
    this.ignitedRackIds = new Set();
    this.isActive = true;
  }

  getEndpoints() {
    const half = this.length / 2;
    const dx = Math.cos(this.angle) * half;
    const dy = Math.sin(this.angle) * half;
    return {
      x1: this.x - dx,
      y1: this.y - dy,
      x2: this.x + dx,
      y2: this.y + dy,
    };
  }

  distanceToPoint(px, py) {
    const { x1, y1, x2, y2 } = this.getEndpoints();
    const vx = x2 - x1;
    const vy = y2 - y1;
    const lenSq = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / lenSq));
    const projX = x1 + t * vx;
    const projY = y1 + t * vy;
    return Math.hypot(px - projX, py - projY);
  }

  intersectsRect(rx, ry, rw, rh) {
    const { x1, y1, x2, y2 } = this.getEndpoints();
    const pad = this.thickness * 0.5;
    const steps = Math.max(12, Math.ceil(this.length / 10));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const sx = x1 + (x2 - x1) * f;
      const sy = y1 + (y2 - y1) * f;
      if (sx >= rx - pad && sx <= rx + rw + pad && sy >= ry - pad && sy <= ry + rh + pad) {
        return true;
      }
    }
    return false;
  }

  igniteTouchingRacks(racks, game) {
    let ignitedCount = 0;
    for (const rack of racks) {
      if (rack.isDestroyed || this.ignitedRackIds.has(rack.id)) continue;
      if (this.intersectsRect(rack.x, rack.y, rack.width, rack.height)) {
        this.ignitedRackIds.add(rack.id);
        if (!rack.isFailing || rack.error?.type !== CONFIG.ERRORS.SERVER_OVERHEAT) {
          rack.triggerServerOverheatError();
          ignitedCount++;
          if (game?.particles) {
            game.particles.spawnSparks(rack.x + rack.width / 2, rack.y + rack.height / 2, 35, '#ff5500');
            game.particles.spawnSparks(rack.x + rack.width / 2, rack.y + rack.height / 2, 20, '#fbbf24');
          }
        }
      }
    }
    if (ignitedCount > 0 && game) {
      game.showTemporaryToast(`🔥 FIREWALL IGNITED ${ignitedCount} SERVER${ignitedCount > 1 ? 'S' : ''}! USE FIRE EXTINGUISHER!`, '🔥');
    }
    return ignitedCount;
  }

  update(dt, game) {
    if (!this.isActive) return;
    this.animTime += dt;
    this.life -= dt;

    // Emit rising fire sparks along the wall
    if (game?.particles && Math.random() < 0.75) {
      const { x1, y1, x2, y2 } = this.getEndpoints();
      const f = Math.random();
      const fx = x1 + (x2 - x1) * f + (Math.random() - 0.5) * 12;
      const fy = y1 + (y2 - y1) * f + (Math.random() - 0.5) * 12;
      game.particles.particles.push({
        x: fx,
        y: fy,
        vx: (Math.random() - 0.5) * 28,
        vy: -30 - Math.random() * 55,
        size: 2.5 + Math.random() * 3.5,
        color: Math.random() < 0.45 ? '#ff5500' : (Math.random() < 0.65 ? '#fbbf24' : '#ffffff'),
        life: 0.55,
        decay: 1.5,
      });
    }

    if (game?.racks) {
      this.igniteTouchingRacks(game.racks, game);
    }

    if (this.life <= 0) {
      this.isActive = false;
    }
  }

  render(ctx, cam) {
    if (!this.isActive) return;
    const sp = cam.toScreen(this.x, this.y);
    const ratio = Math.max(0, Math.min(1, this.life / this.maxLife));

    ctx.save();
    ctx.translate(sp.x, sp.y);
    ctx.rotate(this.angle);

    const half = this.length / 2;
    const thick = this.thickness;

    // Outer crimson-orange heat glow
    ctx.shadowColor = '#ff5500';
    ctx.shadowBlur = 22;
    ctx.fillStyle = `rgba(239, 68, 68, ${(0.45 + 0.2 * Math.sin(this.animTime * 16)) * Math.min(1, ratio * 2)})`;
    ctx.beginPath();
    ctx.roundRect(-half - 6, -thick * 0.72, this.length + 12, thick * 1.44, 12);
    ctx.fill();

    // Roaring flame tongues along the wall
    const flameCount = 11;
    for (let i = 0; i < flameCount; i++) {
      const fx = -half + (i / (flameCount - 1)) * this.length;
      const wobble = Math.sin(this.animTime * 22 + i * 1.3) * 8;
      const flameH = 14 + Math.abs(Math.cos(this.animTime * 18 + i * 2.1)) * 14;
      ctx.fillStyle = i % 2 === 0 ? '#ff5500' : '#f59e0b';
      ctx.beginPath();
      ctx.ellipse(fx, wobble * 0.25, 13, flameH * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // White-hot blazing core bar
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.roundRect(-half + 4, -thick * 0.26, this.length - 8, thick * 0.52, 6);
    ctx.fill();

    // Metallic anchor emitters at both ends
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#ff5500';
    ctx.lineWidth = 2;
    for (const ex of [-half, half]) {
      ctx.beginPath();
      ctx.arc(ex, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();

    // Duration bar & label above center
    ctx.save();
    ctx.fillStyle = 'rgba(8, 12, 22, 0.85)';
    ctx.fillRect(sp.x - 38, sp.y - 34, 76, 5);
    ctx.fillStyle = '#ff5500';
    ctx.fillRect(sp.x - 38, sp.y - 34, 76 * ratio, 5);
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.fillStyle = '#fbbf24';
    ctx.textAlign = 'center';
    ctx.fillText(`🔥 FIREWALL ${this.life.toFixed(1)}s`, sp.x, sp.y - 39);
    ctx.restore();
  }
}

// ============================================================================
// Wave 4 Boss: Corrupted File Entity (Binary 0/1 Smiley Face)
// 3-Phase Execution:
//   1. Hold [E] at NOC Terminal / Portable Terminal for 10.0s (no modal)
//   2. Scan 5 random server PINs for Administrator Permission
//   3. Wrap Heavy Restraint Rope around Boss 3 times
// ============================================================================
class CorruptedFileBoss {
  constructor(x, y, hostRack, variantLevel = 0) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 52;
    this.hostRack = hostRack;
    this.isAlive = true;
    this.variantLevel = variantLevel;
    this.wave = 4 + variantLevel * 5;
    this.name = variantLevel === 0 ? 'CORRUPTED FILE' : `CORRUPTED FILE [V${variantLevel + 1}]`;
    this.title = 'DEFCON 1 EXECUTION // ' + (variantLevel === 0 ? 'CORRUPT_SYS.EXE' : `CORRUPT_SYS_V${variantLevel + 1}.EXE`);
    this.icon = '🙂';
    this.restraintName = 'HEAVY ROPE';
    this.restraintColor = '#22c55e';
    this.color = '#22c55e';
    this.cableColor = '#f59e0b';
    this.glowColor = 'rgba(34, 197, 94, 0.45)';
    this.unlockedError = CONFIG.ERRORS.SERVER_CORRUPTED_FILE;

    // 3-Phase Execution State
    this.phase = 'TERMINAL_HOLD'; // 'TERMINAL_HOLD' | 'ADMIN_PIN_SCAN' | 'ROPE_WRAP'
    this.terminalHoldRequired = 10.0;
    this.terminalHoldProgress = 0.0;
    this.adminPinsRequired = 5;
    this.adminTargetRackIds = new Set();
    this.scannedAdminRackIds = new Set();

    // Phase 3 Heavy Rope Wrap State (compatible with ContainmentWire / RestraintRope)
    this.completedWraps = 0;
    this.maxWraps = 3 + variantLevel;
    this.currentWrapAngle = 0;
    this.wrapDirection = 0;
    this.lastPlayerAngle = null;
    this.facingAngle = 0;
    this.flinchTimer = 0;

    // AI & Attacks
    this.speed = 152 + variantLevel * 20;
    this.animTime = 0;
    this.bitFlipTimer = 0;
    this.attackCooldown = 2.6;
    this.pulseCooldown = 5.0;
    this.projectiles = [];
    this.glitchPulses = [];

    // 9x9 Binary Smiley Matrix Pattern (1 = face glyph, 0 = empty)
    this.smileyMask = [
      '001111100',
      '010000010',
      '101000101',
      '101000101',
      '100000001',
      '101000101',
      '100111001',
      '010000010',
      '001111100',
    ];
    this.smileyBits = this.generateSmileyBits();
  }

  generateSmileyBits() {
    const bits = [];
    for (let r = 0; r < this.smileyMask.length; r++) {
      let row = '';
      for (let c = 0; c < this.smileyMask[r].length; c++) {
        row += Math.random() < 0.5 ? '0' : '1';
      }
      bits.push(row);
    }
    return bits;
  }

  canAcceptRopeWrap() {
    return this.phase === 'ROPE_WRAP';
  }

  selectAdminPinTargets(game) {
    this.adminTargetRackIds.clear();
    this.scannedAdminRackIds.clear();
    if (!game?.racks) return;
    const candidates = game.racks.filter(r => !r.isDestroyed && r !== this.hostRack);
    // Shuffle candidates
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    const count = Math.min(this.adminPinsRequired, candidates.length);
    for (let i = 0; i < count; i++) {
      this.adminTargetRackIds.add(candidates[i].id);
    }
  }

  completeTerminalHoldPhase(game) {
    if (this.phase !== 'TERMINAL_HOLD') return;
    this.terminalHoldProgress = this.terminalHoldRequired;
    this.phase = 'ADMIN_PIN_SCAN';
    this.selectAdminPinTargets(game);
    if (game) {
      game.camera.shake(20, 0.55);
      game.sound.playLevelUp?.() || game.sound.playPowerup();
      game.particles.spawnSparks(this.x, this.y, 50, '#22c55e');
      game.showTemporaryToast(`✅ TERMINAL EXECUTION INITIALIZED! SCAN ${this.adminTargetRackIds.size} HIGHLIGHTED SERVER PINS FOR ADMIN PERMISSION!`, '🔑');
      game.updateBossHUD();
    }
  }

  registerAdminPinScan(rack, game) {
    if (this.phase !== 'ADMIN_PIN_SCAN' || !rack) return false;
    if (!this.adminTargetRackIds.has(rack.id) || this.scannedAdminRackIds.has(rack.id)) {
      return false;
    }
    this.scannedAdminRackIds.add(rack.id);
    const scanned = this.scannedAdminRackIds.size;
    const total = this.adminTargetRackIds.size || this.adminPinsRequired;
    if (game) {
      game.sound.playTerminalSuccess();
      game.particles.spawnSparks(rack.x + rack.width / 2, rack.y + rack.height / 2, 35, '#22c55e');
      game.camera.shake(10, 0.25);
      if (scanned >= total) {
        this.phase = 'ROPE_WRAP';
        game.sound.playPowerup();
        game.particles.spawnSparks(this.x, this.y, 60, '#f59e0b');
        game.showTemporaryToast(`🔓 ADMIN PERMISSION GRANTED (${scanned}/${total})! RETRIEVE HEAVY ROPE AT SUPPLIES CLOSET & WRAP BOSS ${this.maxWraps}x!`, '🪢');
      } else {
        game.showTemporaryToast(`🔑 ADMIN PIN SCANNED [${rack.id}] (${scanned}/${total}) — ${total - scanned} MORE NEEDED!`, '🔑');
      }
      game.updateBossHUD();
    }
    return true;
  }

  update(player, activeCable, dt, game) {
    if (!this.isAlive) return;
    this.animTime += dt;
    this.bitFlipTimer += dt;
    if (this.flinchTimer > 0) this.flinchTimer = Math.max(0, this.flinchTimer - dt);

    if (this.bitFlipTimer >= 0.12) {
      this.bitFlipTimer = 0;
      this.smileyBits = this.generateSmileyBits();
    }

    // Stalk player across aisles (slows down slightly as ropes cinch in Phase 3)
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy) || 1;
    this.facingAngle = Math.atan2(dy, dx);

    const wrapSlow = this.phase === 'ROPE_WRAP' ? Math.max(0.55, 1 - this.completedWraps * 0.14) : 1.0;
    const phaseBoost = this.phase === 'ROPE_WRAP' ? 1.12 : (this.phase === 'ADMIN_PIN_SCAN' ? 1.06 : 0.92);
    const moveSpeed = this.speed * wrapSlow * phaseBoost;

    if (dist > 60) {
      this.vx += ((dx / dist) * moveSpeed - this.vx) * Math.min(1, dt * 3.2);
      this.vy += ((dy / dist) * moveSpeed - this.vy) * Math.min(1, dt * 3.2);
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.x = Math.max(100, Math.min(CONFIG.WORLD.WIDTH - 100, this.x));
    this.y = Math.max(100, Math.min(CONFIG.WORLD.HEIGHT - 100, this.y));

    // Binary Packet 3-way Burst Attack
    this.attackCooldown -= dt;
    if (this.attackCooldown <= 0 && dist < 820) {
      this.attackCooldown = Math.max(1.8, 3.0 - this.variantLevel * 0.25);
      const baseAngle = Math.atan2(dy, dx);
      for (const spread of [-0.22, 0, 0.22]) {
        const a = baseAngle + spread;
        const pSpeed = 420 + this.variantLevel * 40;
        this.projectiles.push({
          x: this.x + Math.cos(a) * (this.radius + 8),
          y: this.y + Math.sin(a) * (this.radius + 8),
          vx: Math.cos(a) * pSpeed,
          vy: Math.sin(a) * pSpeed,
          glyph: Math.random() < 0.5 ? '0' : '1',
          radius: 10,
          life: 2.8,
        });
      }
      if (game?.sound?.playGlitchStatic) game.sound.playGlitchStatic();
    }

    // Expanding Corrupted Data Pulse Ring
    this.pulseCooldown -= dt;
    if (this.pulseCooldown <= 0 && dist < 440) {
      this.pulseCooldown = Math.max(3.6, 5.2 - this.variantLevel * 0.3);
      this.glitchPulses.push({
        x: this.x,
        y: this.y,
        r: this.radius,
        maxR: 250,
        speed: 240,
        hasHitPlayer: false,
      });
      if (game?.camera) game.camera.shake(8, 0.25);
    }

    // Update Binary Projectiles (blocked by server racks)
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;

      if (game?.racks) {
        for (const rack of game.racks) {
          if (!rack.isDestroyed && p.x >= rack.x && p.x <= rack.x + rack.width && p.y >= rack.y && p.y <= rack.y + rack.height) {
            p.life = 0;
            game.particles.spawnSparks(p.x, p.y, 6, '#22c55e');
            break;
          }
        }
      }

      if (p.life > 0 && Math.hypot(player.x - p.x, player.y - p.y) < player.radius + p.radius) {
        if (player.takeDamage(18, p.vx * 0.35, p.vy * 0.35, game?.sound, game?.particles)) {
          game?.triggerDamageFlash?.();
          game?.updatePlayerHealthUI?.();
          game?.camera?.shake(10, 0.25);
          game?.showTemporaryToast('🙂 HIT BY CORRUPTED BINARY PACKET! [-18 HP]', '⚠️');
        }
        p.life = 0;
      }
      if (p.life <= 0) this.projectiles.splice(i, 1);
    }

    // Update Corrupted Pulse Rings
    for (let i = this.glitchPulses.length - 1; i >= 0; i--) {
      const ring = this.glitchPulses[i];
      ring.r += ring.speed * dt;
      const pDist = Math.hypot(player.x - ring.x, player.y - ring.y);
      if (!ring.hasHitPlayer && Math.abs(pDist - ring.r) < 18) {
        ring.hasHitPlayer = true;
        const ang = Math.atan2(player.y - ring.y, player.x - ring.x);
        if (player.takeDamage(16, Math.cos(ang) * 320, Math.sin(ang) * 320, game?.sound, game?.particles)) {
          game?.triggerDamageFlash?.();
          game?.updatePlayerHealthUI?.();
          game?.camera?.shake(12, 0.3);
          game?.showTemporaryToast('🙂 HIT BY CORRUPT_SYS.EXE DATA PULSE! [-16 HP]', '⚠️');
        }
      }
      if (ring.r >= ring.maxR) this.glitchPulses.splice(i, 1);
    }

    // Contact Damage with Player
    const pDist = Math.hypot(player.x - this.x, player.y - this.y);
    if (pDist < this.radius + player.radius) {
      const pushAng = Math.atan2(player.y - this.y, player.x - this.x);
      if (player.takeDamage(22, Math.cos(pushAng) * 440, Math.sin(pushAng) * 440, game?.sound, game?.particles)) {
        game?.triggerDamageFlash?.();
        game?.updatePlayerHealthUI?.();
        game?.camera?.shake(15, 0.35);
        game?.showTemporaryToast('🙂 CORRUPTED FILE CONTACT DAMAGE! [-22 HP]', '💥');
      }
    }
  }

  render(ctx, cam) {
    if (!this.isAlive) return;

    // Render Glitch Pulse Rings
    for (const ring of this.glitchPulses) {
      const rp = cam.toScreen(ring.x, ring.y);
      const alpha = Math.max(0, 1 - ring.r / ring.maxR);
      ctx.save();
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, ring.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(34, 197, 94, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.restore();
    }

    // Render Binary Packet Projectiles
    ctx.save();
    ctx.font = 'bold 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const p of this.projectiles) {
      const pp = cam.toScreen(p.x, p.y);
      ctx.fillStyle = 'rgba(6, 14, 10, 0.85)';
      ctx.beginPath();
      ctx.arc(pp.x, pp.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#4ade80';
      ctx.fillText(p.glyph, pp.x, pp.y + 1);
    }
    ctx.restore();

    const sp = cam.toScreen(this.x, this.y);
    const pulse = 1 + Math.sin(this.animTime * 6) * 0.04;
    const auraColor = this.phase === 'TERMINAL_HOLD' ? '#ffb800' : (this.phase === 'ADMIN_PIN_SCAN' ? '#00f3ff' : '#22c55e');

    ctx.save();
    ctx.translate(sp.x, sp.y);
    ctx.scale(pulse, pulse);

    // Dark corrupted file terminal disk backdrop
    ctx.shadowColor = this.flinchTimer > 0 ? '#ff2a55' : auraColor;
    ctx.shadowBlur = 24;
    ctx.fillStyle = 'rgba(5, 16, 10, 0.92)';
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + 6, 0, Math.PI * 2);
    ctx.fill();

    // Outer binary aura ring
    ctx.strokeStyle = this.flinchTimer > 0 ? '#ff2a55' : auraColor;
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 6]);
    ctx.lineDashOffset = -this.animTime * 40;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;

    // 9x9 Smiley Face constructed purely of glowing 0s and 1s!
    const cell = 10.5;
    const offset = ((this.smileyMask.length - 1) * cell) / 2;
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let r = 0; r < this.smileyMask.length; r++) {
      for (let c = 0; c < this.smileyMask[r].length; c++) {
        const isGlyph = this.smileyMask[r][c] === '1';
        const gx = c * cell - offset;
        const gy = r * cell - offset;
        const bit = this.smileyBits[r][c];
        if (isGlyph) {
          const isEyeOrMouth = r >= 2 && r <= 6 && c >= 2 && c <= 6;
          ctx.fillStyle = this.flinchTimer > 0 ? '#ff2a55' : (isEyeOrMouth ? '#ffffff' : '#4ade80');
          ctx.shadowColor = isEyeOrMouth ? '#4ade80' : '#22c55e';
          ctx.shadowBlur = isEyeOrMouth ? 10 : 5;
          ctx.fillText(bit, gx, gy);
        } else {
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(34, 197, 94, 0.14)';
          ctx.fillText(bit, gx, gy);
        }
      }
    }
    ctx.shadowBlur = 0;

    // Phase progress readout beneath the boss
    let phaseLabel = `PHASE 1: HOLD [E] AT TERMINAL (${this.terminalHoldProgress.toFixed(1)}s/10s)`;
    if (this.phase === 'ADMIN_PIN_SCAN') {
      phaseLabel = `PHASE 2: SCAN ADMIN PINS (${this.scannedAdminRackIds.size}/${this.adminTargetRackIds.size || 5})`;
    } else if (this.phase === 'ROPE_WRAP') {
      phaseLabel = `PHASE 3: WRAP HEAVY ROPE (${this.completedWraps}/${this.maxWraps})`;
    }
    ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = auraColor;
    ctx.fillText(phaseLabel, 0, this.radius + 22);
    ctx.restore();

    // Render cinched Heavy Rope coils when in Phase 3
    if (this.phase === 'ROPE_WRAP' && window.game?.activeCable instanceof RestraintRope && window.game.activeCable.boss === this) {
      window.game.activeCable.renderCoilsOnBoss(ctx, cam);
    }
  }
}

// ============================================================================
// Wave 5 Boss: Hacked Trojan Horse (Constant Kinetic-Speed Charges)
// Defeated by deploying Firewalls ([R] bullet-time) right before 3 charges!
// ============================================================================
class TrojanHorseBoss {
  constructor(x, y, hostRack, variantLevel = 0) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 54;
    this.hostRack = hostRack;
    this.isAlive = true;
    this.variantLevel = variantLevel;
    this.wave = 5 + variantLevel * 5;
    this.name = variantLevel === 0 ? 'HACKED TROJAN HORSE' : `HACKED TROJAN HORSE [V${variantLevel + 1}]`;
    this.title = 'DEFCON 1 INTRUSION // ' + (variantLevel === 0 ? 'TROJAN_HORSE.BIN' : `TROJAN_HORSE_V${variantLevel + 1}.BIN`);
    this.icon = '🐴';
    this.restraintName = 'FIREWALL';
    this.restraintColor = '#ef4444';
    this.color = '#ef4444';
    this.glowColor = 'rgba(239, 68, 68, 0.5)';
    this.unlockedError = CONFIG.ERRORS.SERVER_OVERHEAT;

    // 3 Firewall intercepts kill the boss
    this.hitsRequired = 3 + variantLevel;
    this.hitsTaken = 0;
    this.hitInvuln = 0;

    // Constant Charge State Machine
    this.state = 'TRACKING'; // 'TRACKING' | 'TELEGRAPH' | 'CHARGING' | 'STUNNED' | 'RECOVER'
    this.stateTimer = 1.6;
    this.facingAngle = 0;
    this.chargeAngle = 0;
    this.chargeSpeed = 1750 + variantLevel * 120; // Comparable to Kinetic Cannon launch!
    this.chargeDamage = 45; // Heavy damage if charge hits player!
    this.contactDamage = 28;
    this.animTime = 0;
    this.flinchTimer = 0;
    this.trail = [];
  }

  update(player, activeCable, dt, game) {
    if (!this.isAlive) return;
    this.animTime += dt;
    if (this.hitInvuln > 0) this.hitInvuln = Math.max(0, this.hitInvuln - dt);
    if (this.flinchTimer > 0) this.flinchTimer = Math.max(0, this.flinchTimer - dt);

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy) || 1;
    const angleToPlayer = Math.atan2(dy, dx);

    if (this.state === 'STUNNED') {
      this.vx *= Math.pow(0.86, dt * 60);
      this.vy *= Math.pow(0.86, dt * 60);
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.stateTimer -= dt;
      if (game?.particles && Math.random() < 0.5) {
        game.particles.spawnSparks(this.x + (Math.random() - 0.5) * 50, this.y + (Math.random() - 0.5) * 50, 2, '#ff5500');
      }
      if (this.stateTimer <= 0) {
        this.state = 'TRACKING';
        this.stateTimer = Math.max(1.1, 1.7 - this.variantLevel * 0.15);
      }
    } else if (this.state === 'TRACKING') {
      // Circle/stalk rapidly while lining up the next charge
      this.facingAngle = angleToPlayer;
      const trackSpeed = 230 + this.variantLevel * 25;
      this.vx += (Math.cos(angleToPlayer) * trackSpeed - this.vx) * Math.min(1, dt * 4.5);
      this.vy += (Math.sin(angleToPlayer) * trackSpeed - this.vy) * Math.min(1, dt * 4.5);
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.state = 'TELEGRAPH';
        this.stateTimer = Math.max(0.75, 0.95 - this.variantLevel * 0.06);
        this.chargeAngle = angleToPlayer;
        this.facingAngle = angleToPlayer;
        this.vx *= 0.2;
        this.vy *= 0.2;
        if (game?.sound?.playTrojanCharge) game.sound.playTrojanCharge();
        if (game?.camera) game.camera.shake(8, 0.25);
      }
    } else if (this.state === 'TELEGRAPH') {
      // Lock aim slightly during first half of telegraph, then commit so player can place Firewall cleanly!
      if (this.stateTimer > 0.35) {
        this.chargeAngle = angleToPlayer;
        this.facingAngle = angleToPlayer;
      }
      this.vx *= Math.pow(0.82, dt * 60);
      this.vy *= Math.pow(0.82, dt * 60);
      this.stateTimer -= dt;
      if (game?.particles && Math.random() < 0.65) {
        game.particles.spawnSparks(this.x - Math.cos(this.chargeAngle) * 35, this.y - Math.sin(this.chargeAngle) * 35, 2, '#ef4444');
      }
      if (this.stateTimer <= 0) {
        this.state = 'CHARGING';
        this.stateTimer = 1.35;
        this.vx = Math.cos(this.chargeAngle) * this.chargeSpeed;
        this.vy = Math.sin(this.chargeAngle) * this.chargeSpeed;
        if (game?.sound?.playCannonLaunch) game.sound.playCannonLaunch();
        if (game?.camera) game.camera.shake(18, 0.4);
      }
    } else if (this.state === 'CHARGING') {
      // Kinetic-cannon-like near-frictionless charge!
      this.vx *= Math.pow(0.992, dt * 60);
      this.vy *= Math.pow(0.992, dt * 60);
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.facingAngle = Math.atan2(this.vy, this.vx);
      this.stateTimer -= dt;

      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > 14) this.trail.shift();

      if (game?.particles && Math.random() < 0.8) {
        game.particles.spawnSparks(this.x, this.y, 2, '#ef4444');
      }

      // Check Firewall Barrier Intercept!
      if (game?.activeFirewalls && this.hitInvuln <= 0) {
        for (const fw of game.activeFirewalls) {
          if (!fw.isActive) continue;
          const dWall = fw.distanceToPoint(this.x, this.y);
          if (dWall < this.radius + fw.thickness * 0.55) {
            this.hitsTaken++;
            this.hitInvuln = 0.8;
            this.flinchTimer = 0.6;
            fw.isActive = false; // Firewall consumed on intercepting the charge!
            this.vx *= -0.35;
            this.vy *= -0.35;
            this.state = 'STUNNED';
            this.stateTimer = 2.2;
            this.trail = [];

            if (game.sound?.playFirewallBlock) game.sound.playFirewallBlock();
            if (game.camera) game.camera.shake(32, 0.75);
            if (game.particles) {
              game.particles.spawnExplosion(this.x, this.y);
              game.particles.spawnSparks(this.x, this.y, 65, '#ff5500');
              game.particles.spawnSparks(this.x, this.y, 45, '#fbbf24');
              game.particles.spawnSparks(this.x, this.y, 30, '#ffffff');
            }
            game.updateBossHUD();

            if (this.hitsTaken >= this.hitsRequired) {
              game.showTemporaryToast(`🔥🐴 TROJAN HORSE INCINERATED BY FIREWALL (${this.hitsTaken}/${this.hitsRequired})!`, '🏆');
              game.defeatBoss(this);
              return;
            } else {
              game.showTemporaryToast(`🔥 FIREWALL INTERCEPT! TROJAN HORSE SCORCHED (${this.hitsTaken}/${this.hitsRequired})!`, '🔥');
            }
            break;
          }
        }
      }

      if (this.state === 'CHARGING' && (this.stateTimer <= 0 || Math.hypot(this.vx, this.vy) < 320)) {
        this.state = 'RECOVER';
        this.stateTimer = 0.7;
        this.trail = [];
      }
    } else if (this.state === 'RECOVER') {
      this.vx *= Math.pow(0.85, dt * 60);
      this.vy *= Math.pow(0.85, dt * 60);
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.state = 'TRACKING';
        this.stateTimer = Math.max(1.0, 1.5 - this.variantLevel * 0.15);
      }
    }

    // Bounce off World Perimeter Walls
    const pad = this.radius + 12;
    if (this.x < pad) { this.x = pad; this.vx = Math.abs(this.vx) * 0.85; }
    else if (this.x > CONFIG.WORLD.WIDTH - pad) { this.x = CONFIG.WORLD.WIDTH - pad; this.vx = -Math.abs(this.vx) * 0.85; }
    if (this.y < pad) { this.y = pad; this.vy = Math.abs(this.vy) * 0.85; }
    else if (this.y > CONFIG.WORLD.HEIGHT - pad) { this.y = CONFIG.WORLD.HEIGHT - pad; this.vy = -Math.abs(this.vy) * 0.85; }

    // Player Collision Check (Heavy Charge Damage!)
    const pDist = Math.hypot(player.x - this.x, player.y - this.y);
    if (pDist < this.radius + player.radius && this.state !== 'STUNNED') {
      const isChargeHit = this.state === 'CHARGING';
      const dmg = isChargeHit ? this.chargeDamage : this.contactDamage;
      const knock = isChargeHit ? 820 : 420;
      const pushAng = isChargeHit ? this.chargeAngle : Math.atan2(player.y - this.y, player.x - this.x);
      if (player.takeDamage(dmg, Math.cos(pushAng) * knock, Math.sin(pushAng) * knock, game?.sound, game?.particles)) {
        game?.triggerDamageFlash?.();
        game?.updatePlayerHealthUI?.();
        game?.camera?.shake(isChargeHit ? 28 : 14, isChargeHit ? 0.6 : 0.3);
        game?.showTemporaryToast(
          isChargeHit ? `🐴💥 TRAMPLED BY TROJAN HORSE CHARGE! [-${dmg} HP]` : `🐴 TROJAN HORSE CONTACT! [-${dmg} HP]`,
          '💥'
        );
      }
    }
  }

  render(ctx, cam) {
    if (!this.isAlive) return;

    // 1. Charge Motion Trail
    for (let i = 0; i < this.trail.length; i++) {
      const pt = cam.toScreen(this.trail[i].x, this.trail[i].y);
      const alpha = ((i + 1) / this.trail.length) * 0.45;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, this.radius * (0.45 + 0.45 * (i / this.trail.length)), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(239, 68, 68, ${alpha.toFixed(2)})`;
      ctx.fill();
    }

    const sp = cam.toScreen(this.x, this.y);

    // 2. Telegraph Dotted Charge Lane (Kinetic-style warning corridor!)
    if (this.state === 'TELEGRAPH') {
      const endX = this.x + Math.cos(this.chargeAngle) * 780;
      const endY = this.y + Math.sin(this.chargeAngle) * 780;
      const ep = cam.toScreen(endX, endY);
      ctx.save();
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
      ctx.lineWidth = 4;
      ctx.setLineDash([14, 10]);
      ctx.lineDashOffset = -this.animTime * 140;
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(sp.x, sp.y);
      ctx.lineTo(ep.x, ep.y);
      ctx.stroke();

      // Warning band edges
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.22)';
      ctx.lineWidth = this.radius * 1.6;
      ctx.beginPath();
      ctx.moveTo(sp.x, sp.y);
      ctx.lineTo(ep.x, ep.y);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Armored Cyber Trojan Horse Chassis
    ctx.save();
    ctx.translate(sp.x, sp.y);
    ctx.rotate(this.facingAngle);

    const isCharging = this.state === 'CHARGING';
    const isStunned = this.state === 'STUNNED';
    const glowCol = isStunned ? '#ff5500' : (isCharging ? '#ff2a55' : '#ef4444');
    ctx.shadowColor = glowCol;
    ctx.shadowBlur = isCharging ? 28 : 16;

    // Armored Wooden/Steel Trojan Horse Body (top-down geometric silhouette)
    ctx.fillStyle = isStunned ? '#431407' : '#2b1810';
    ctx.strokeStyle = isCharging ? '#ff2a55' : '#d97706';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(48, 0);          // Armored horse snout / battering ram
    ctx.lineTo(28, -22);        // Neck / crest
    ctx.lineTo(14, -36);        // Left flank armor
    ctx.lineTo(-42, -32);       // Left rear haunch
    ctx.lineTo(-50, 0);         // Tail thruster
    ctx.lineTo(-42, 32);        // Right rear haunch
    ctx.lineTo(14, 36);         // Right flank armor
    ctx.lineTo(28, 22);         // Right neck
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Circuit plank seams & cyber-rivets
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-36, -18); ctx.lineTo(18, -18);
    ctx.moveTo(-36, 0);   ctx.lineTo(36, 0);
    ctx.moveTo(-36, 18);  ctx.lineTo(18, 18);
    ctx.stroke();

    // Crested Mechanical Mane & Ears
    ctx.fillStyle = '#7c2d12';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(16, -24); ctx.lineTo(24, -14); ctx.lineTo(6, -12); ctx.closePath();
    ctx.moveTo(16, 24);  ctx.lineTo(24, 14);  ctx.lineTo(6, 12);  ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Red Hacked Visor Eyes
    ctx.fillStyle = isStunned ? '#fbbf24' : '#ff003c';
    ctx.shadowColor = '#ff003c';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(28, -9, 4.5, 0, Math.PI * 2);
    ctx.arc(28, 9, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Rear Kinetic Charge Thrusters
    if (isCharging || this.state === 'TELEGRAPH') {
      ctx.fillStyle = '#00f3ff';
      ctx.beginPath();
      ctx.moveTo(-50, -14); ctx.lineTo(-76 - Math.random() * 18, 0); ctx.lineTo(-50, 14);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();

    // 4. Overhead Segmented Firewall Hit Track
    ctx.save();
    const barW = 92;
    const barH = 7;
    const bx = sp.x - barW / 2;
    const by = sp.y - this.radius - 22;
    ctx.fillStyle = 'rgba(7, 10, 18, 0.88)';
    ctx.fillRect(bx - 2, by - 2, barW + 4, barH + 4);
    const segGap = 3;
    const segW = (barW - segGap * (this.hitsRequired - 1)) / this.hitsRequired;
    for (let i = 0; i < this.hitsRequired; i++) {
      const remaining = this.hitsRequired - this.hitsTaken;
      ctx.fillStyle = i < remaining ? '#ef4444' : '#1e293b';
      ctx.fillRect(bx + i * (segW + segGap), by, segW, barH);
    }
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.fillStyle = isStunned ? '#fbbf24' : '#ffffff';
    ctx.textAlign = 'center';
    const stateTag = this.state === 'TELEGRAPH' ? '⚠️ INCOMING CHARGE! [PRESS R]' : (isStunned ? '🔥 SCORCHED!' : `FIREWALL BLOCKS: ${this.hitsTaken}/${this.hitsRequired}`);
    ctx.fillText(stateTag, sp.x, by - 5);
    ctx.restore();
  }
}

// Canonical 5 Boss Entities: BugBoss, ThermalGolemBoss (Overheat Daemon), GlitchedSpriteBoss, CorruptedFileBoss, TrojanHorseBoss

// ============================================================================
class PatchDroneEntity {
  constructor(player) {
    this.player = player;
    this.x = player.x;
    this.y = player.y - 45;
    this.vx = 0;
    this.vy = 0;
    this.radius = 12;
    this.animTime = 0;
  }

  update(dt, game) {
    this.animTime += dt;

    // Follow player with gentle float offset
    const targetX = this.player.x + Math.cos(this.animTime * 2) * 36;
    const targetY = this.player.y - 40 + Math.sin(this.animTime * 3) * 16;

    const dx = targetX - this.x;
    const dy = targetY - this.y;
    this.vx = dx * 6.0;
    this.vy = dy * 6.0;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Assist with rebooting rack or terminal power hold if nearby
    if (game.rebootingRack && Math.hypot(this.x - game.rebootingRack.x, this.y - game.rebootingRack.y) < 220) {
      game.rebootHoldTime += dt * 0.35; // Drone speeds up reboot hold!
      if (Math.random() < 0.25) {
        game.particles.spawnSparks(game.rebootingRack.x + 29, game.rebootingRack.y + 46, 2, '#00f3ff');
      }
    }
    if (game.terminalPowerTargetRack && game.terminalPowerHoldTime > 0) {
      game.terminalPowerHoldTime += dt * 0.35; // Drone speeds up terminal power hold!
    }

    // Auto-patch ALL carried cables (primary + Tri-Link extra cables) when within ~140px of target rack
    const allCables = typeof game.getAllActiveCables === 'function'
      ? game.getAllActiveCables()
      : (game.activeCable ? [game.activeCable] : []);
    for (const cable of allCables) {
      if (cable instanceof MultiHopCable) {
        const target = cable.getCurrentTargetRack();
        if (target) {
          const rCenter = { x: target.x + target.width / 2, y: target.y + target.height / 2 };
          const distToPlayer = Math.hypot(this.player.x - rCenter.x, this.player.y - rCenter.y);
          const distToDrone = Math.hypot(this.x - rCenter.x, this.y - rCenter.y);
          if (distToPlayer <= 140 || distToDrone <= 140) {
            const isDone = cable.advanceHop(target);
            if (!isDone) {
              game.sound?.playBusHop?.();
              game.particles?.spawnSparks?.(rCenter.x, rCenter.y, 22, '#00ff9d');
              const nextTarget = cable.getCurrentTargetRack();
              game.showTemporaryToast(`🛸 DRONE AUTO-PATCHED HOP! NEXT: ${nextTarget?.id || 'COMPLETE'}`);
              game.updateObjectiveUI?.();
            } else {
              game.connectedCables.push(cable);
              cable.sourceRack.resolveError();
              game.sound?.playPlugSuccess?.();
              game.particles?.spawnSparks?.(rCenter.x, rCenter.y, 45, '#00ff9d');
              const totalNodes = cable.hops.length;
              const reward = 30 + (totalNodes * 20);
              game.addCredits(reward, `+${reward} ⚡ AUTO-PATCH RESTORED BY DRONE (${totalNodes} NODES)`);
              if (typeof game.removeCarriedCable === 'function') game.removeCarriedCable(cable);
              else game.activeCable = null;
              game.updateObjectiveUI?.();
            }
          }
        }
      } else if (cable instanceof PatchCable && cable.targetRack) {
        const target = cable.targetRack;
        const rCenter = { x: target.x + target.width / 2, y: target.y + target.height / 2 };
        const distToPlayer = Math.hypot(this.player.x - rCenter.x, this.player.y - rCenter.y);
        const distToDrone = Math.hypot(this.x - rCenter.x, this.y - rCenter.y);
        if (distToPlayer <= 140 || distToDrone <= 140) {
          cable.connect(target);
          game.connectedCables.push(cable);
          cable.sourceRack.resolveError();
          target.isTargetDestination = false;
          game.sound?.playPlugSuccess?.();
          game.particles?.spawnSparks?.(rCenter.x, rCenter.y, 35, '#00ff9d');
          game.addCredits(60, '+60 ⚡ DRONE AUTO-PATCHED WIRE LINK');
          if (typeof game.removeCarriedCable === 'function') game.removeCarriedCable(cable);
          else game.activeCable = null;
          game.updateObjectiveUI?.();
        }
      }
    }
  }

  render(ctx, cam) {
    const sPos = cam.toScreen(this.x, this.y);
    ctx.save();
    ctx.translate(sPos.x, sPos.y);

    // Thruster glow
    ctx.beginPath();
    ctx.arc(0, 10, 6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 243, 255, 0.45)';
    ctx.fill();

    // Chassis body
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Sensor Eye
    ctx.beginPath();
    ctx.arc(0, -2, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#00ff9d';
    ctx.fill();

    // Spinning Micro-Antenna
    const spin = this.animTime * 15;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(spin) * 14, -8);
    ctx.lineTo(-Math.cos(spin) * 14, -8);
    ctx.stroke();

    ctx.restore();
  }
}

// ============================================================================
// Game Controller
// ============================================================================
class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.alertContainer = document.getElementById('alert-indicators-container');

    // HUD Elements
    this.speedReadout = document.getElementById('speed-readout');
    this.alertCountReadout = document.getElementById('alert-count');
    this.uptimeFill = document.getElementById('uptime-fill');
    this.uptimeVal = document.getElementById('uptime-val');
    this.memoCodeVal = document.getElementById('memo-code-val');
    this.creditsVal = document.getElementById('credits-val');
    this.activeBuffsContainer = document.getElementById('active-buffs-container');
    this.threatBadge = document.getElementById('threat-level-badge');

    // Player Health & Boss Encounter Elements
    this.hpFill = document.getElementById('hp-fill');
    this.hpVal = document.getElementById('hp-val');
    this.bossHudBanner = document.getElementById('boss-hud-banner');
    this.bossHpFill = document.getElementById('boss-hp-fill');
    this.bossStatusText = document.getElementById('boss-status-text');
    this.bossCoilsTrack = document.getElementById('boss-coils-track');
    this.bossCoilsCount = document.getElementById('boss-coils-count');
    this.damageVignette = document.getElementById('damage-vignette');

    // Telemetry Stats Modal Elements
    this.statsModal = document.getElementById('stats-modal');
    this.statsHpVal = document.getElementById('stats-hp-val');
    this.statsHpFill = document.getElementById('stats-hp-fill');
    this.statsUptimeVal = document.getElementById('stats-uptime-val');
    this.statsUptimeFill = document.getElementById('stats-uptime-fill');
    this.statsCreditsVal = document.getElementById('stats-credits-val');
    this.statsFpsVal = document.getElementById('stats-fps-val');
    this.statsSpeedVal = document.getElementById('stats-speed-val');
    this.statsFaultsVal = document.getElementById('stats-faults-val');
    this.isStatsOpen = false;
    this.lowHealthWarned = false;

    // Boss State & Progressive Waves
    this.activeBoss = null;
    this.bugBoss = null;
    this.bossSpawned = false;
    this.bossHostRack = null;
    this.bossDefeatedOnce = false;
    this.currentBossWave = 0;
    this.smallBugs = [];
    this.patchDrone = null;

    // Bottom In-Game Notification Toast (Between Drop Cable & Shop)
    this.notificationToast = document.getElementById('notification-toast');
    this.notificationToastText = document.getElementById('notification-toast-text');
    this.notificationToastIcon = document.getElementById('notification-toast-icon');
    this._toastTimeout = null;

    // Terminal Modal Elements
    this.terminalModal = document.getElementById('terminal-modal');
    this.terminalSelect = document.getElementById('terminal-rack-select');
    this.terminalCountdownVal = document.getElementById('terminal-countdown-val');
    this.terminalCountdownFill = document.getElementById('terminal-countdown-fill');
    this.terminalDigits = document.getElementById('terminal-input-display');
    this.terminalFeedback = document.getElementById('terminal-feedback');
    this.terminalInputBuffer = '';
    this.terminalShutdownPanel = document.getElementById('terminal-shutdown-panel');
    this.btnTerminalShutdown = document.getElementById('btn-terminal-shutdown');
    this.terminalKeypad = document.getElementById('terminal-keypad');

    // Terminal Reboot Breaker Switch & Redirect Power Controls
    this.terminalRebootControls = document.getElementById('terminal-reboot-controls');
    this.btnRebootToggleSwitch = document.getElementById('btn-reboot-toggle-switch');
    this.rebootSwitchStatus = document.getElementById('reboot-switch-status');
    this.rebootSwitchLabel = document.getElementById('reboot-switch-label');
    this.knifeSwitchApparatus = document.getElementById('knife-switch-apparatus');
    this.knifeHandleText = document.getElementById('knife-handle-text');
    this.knifeHandleArrow = document.getElementById('knife-handle-arrow');
    this.rebootBreakerLed = document.getElementById('reboot-breaker-led');
    this.btnTerminalRedirectPower = document.getElementById('btn-terminal-redirect-power');
    this.btnTerminalGrantAccess = document.getElementById('btn-terminal-redirect-power') || document.getElementById('btn-terminal-grant-access');
    this.terminalGrantAccessText = document.getElementById('terminal-grant-access-text');
    this.terminalRedirectSub = document.getElementById('terminal-redirect-sub');

    // Shop Modal Elements
    this.shopModal = document.getElementById('shop-modal');
    this.shopCreditsDisplay = document.getElementById('shop-credits-display');

    // Main Menu, Pause & Operations Manual Elements
    this.hudOverlay = document.getElementById('hud-overlay');
    this.mainMenuOverlay = document.getElementById('main-menu-overlay');
    this.tutorialModal = document.getElementById('tutorial-modal');
    this.pauseModal = document.getElementById('pause-modal');
    this.isTutorialOpen = false;
    this.currentTutorialStep = 0;
    this.totalTutorialSteps = 8;
    this.gameState = 'MENU'; // 'MENU' | 'PLAYING' | 'PAUSED' | 'COUNTDOWN' | 'GAME_OVER'

    // Run Save & Load System Elements
    this.saveFileInput = document.getElementById('save-file-input');
    this.runPreviewModal = document.getElementById('run-preview-modal');
    this.previewScenarioName = document.getElementById('preview-scenario-name');
    this.previewShiftTime = document.getElementById('preview-shift-time');
    this.previewRacksHealth = document.getElementById('preview-racks-health');
    this.previewActiveFaults = document.getElementById('preview-active-faults');
    this.previewCredits = document.getElementById('preview-credits');
    this.previewBossWave = document.getElementById('preview-boss-wave');
    this.previewPlayerHp = document.getElementById('preview-player-hp');
    this.previewSaveDate = document.getElementById('preview-save-date');
    this.previewPowerupsList = document.getElementById('preview-powerups-list');
    this.btnConfirmLoadRun = document.getElementById('btn-confirm-load-run');
    this.btnCancelLoadRun = document.getElementById('btn-cancel-load-run');
    this.btnClosePreview = document.getElementById('btn-close-preview');
    this.pendingLoadedRunData = null;

    // 3-Second Resume Countdown Overlay
    this.resumeCountdownOverlay = document.getElementById('resume-countdown-overlay');
    this.countdownNumber = document.getElementById('countdown-number');
    this.isResumingFromSave = false;
    this.resumeCountdownTimer = 0;

    // Game Over & Leaderboard Elements
    this.gameOverModal = document.getElementById('game-over-modal');
    this.goDuration = document.getElementById('go-duration');
    this.goBosses = document.getElementById('go-bosses');
    this.goCredits = document.getElementById('go-credits');
    this.goRecord = document.getElementById('go-record');
    this.leaderboardModal = document.getElementById('leaderboard-modal');
    this.leaderboardTbody = document.getElementById('leaderboard-tbody');
    this.isGameOver = false;

    // Post-boss errors state
    this.activeServerBug = null; // Currently creeping rogue server bug
    this.shakingRack = null;
    this.shakeHoldTime = 0;
    this.disinfectingRack = null;
    this.disinfectHoldTime = 0;

    // Unique Quantum Teleporter Item (Boss Defeat Reward)
    this.hasTeleporterItem = false;
    this.teleporterNodes = []; // Array of TeleporterNode
    this.teleporterKitsOwned = 0;
    this.teleportCooldown = 0;

    this.sound = new SoundFX();
    this.particles = new ParticleSystem();

    // System Settings & Performance Configuration
    this.settingsModal = document.getElementById('settings-modal');
    this.btnOpenSettings = document.getElementById('btn-open-settings');
    this.btnCloseSettings = document.getElementById('btn-close-settings');
    this.btnSaveSettings = document.getElementById('btn-save-settings');
    this.btnPauseSettings = document.getElementById('btn-pause-settings');
    this.btnMenuSettings = document.getElementById('btn-menu-settings');
    this.settingTogglePerf = document.getElementById('setting-toggle-perf');
    this.settingToggleFps = document.getElementById('setting-toggle-fps');
    this.settingToggleCrt = document.getElementById('setting-toggle-crt');
    this.settingToggleDev = document.getElementById('setting-toggle-dev');
    this.perfStatusDot = document.getElementById('perf-status-dot');
    this.perfStatusText = document.getElementById('perf-status-text');
    this.fpsCard = document.getElementById('fps-card');
    this.fpsVal = document.getElementById('fps-val');
    this.crtOverlay = document.querySelector('.crt-overlay');

    this.isSettingsOpen = false;
    this.isOptimizedMode = localStorage.getItem('cabled_in_perf_mode') === 'true';
    this.showFpsMeter = localStorage.getItem('cabled_in_show_fps') !== 'false';
    this.crtFilterEnabled = localStorage.getItem('cabled_in_crt_filter') !== 'false';
    this.isDevMode = localStorage.getItem('cabled_in_dev_mode') === 'true';
    this.showClassicScenario = localStorage.getItem('cabled_in_show_classic') === 'true';
    this.settingToggleClassic = document.getElementById('setting-toggle-classic');

    // Scenario Selection System
    this.scenarioModal = document.getElementById('scenario-modal');
    this.isScenarioModalOpen = false;
    this.activeScenarioId = 'beginner'; // Default scenario

    this.fpsFrames = 0;
    this.fpsLastTime = performance.now();
    this.currentFps = 60;
    this.lowFpsStreak = 0;
    this.hasWarnedLowFps = false;
    this.floorPattern = null;

    this.isPaused = false;
    this.isTerminalOpen = false;
    this.isShopOpen = false;
    this.lastTime = performance.now();
    this.gameTime = 0; // Elapsed gameplay time for dynamic difficulty
    this.keys = {};

    this.player = new Player(CONFIG.WORLD.WIDTH / 2, CONFIG.WORLD.HEIGHT / 2);
    this.camera = new Camera2D(window.innerWidth, window.innerHeight);

    // Kinetic Cannon Slingshot & Air Hockey Puck State
    this.cannonCharges = 1; // 1 Free starter charge for testing/delight!
    this.cannonCooldown = 0; // 10s cooldown between kinetic cannon shots
    this.cannonLaunchDistance = 0; // Launch distance to boss for teleport dodge check
    this.emergencyCannonCooldown = 0; // 30s cooldown between emergency closet refills
    this.isCannonAiming = false;
    this.aimAngle = 0;
    this.aimAnimOffset = 0;
    this.cannonPuckTimer = 0;
    this.mouseScreenX = window.innerWidth / 2;
    this.mouseScreenY = window.innerHeight / 2;
    this.renderScale = 1.0;

    // Bottom Stations: Master NOC Console, IT Supply Kiosk, and Facility Supplies Closet
    const initialStationY = CONFIG.WORLD.HEIGHT - 260;
    this.nocDesk = new NOCTerminalStation(
      CONFIG.WORLD.WIDTH / 2 - 120,
      initialStationY,
      240,
      74
    );

    this.shopKiosk = new ShopKioskStation(
      CONFIG.WORLD.WIDTH / 2 + 420,
      initialStationY,
      180,
      74
    );

    this.suppliesCloset = new SuppliesClosetStation(
      CONFIG.WORLD.WIDTH / 2 - 600,
      initialStationY,
      180,
      74
    );

    // Facility Supplies Closet & Boss Emergency Gear State
    this.suppliesModal = document.getElementById('supplies-modal');
    this.isSuppliesModalOpen = false;
    this.hasFireExtinguisher = false;
    this.hasCryoCanister = false;
    this.isCryoSpraying = false;
    this.extinguisherPressure = 100;
    this.maxExtinguisherPressure = 100;
    this.isExtinguisherSpraying = false;
    this.extinguishingRack = null;
    this.extinguishHoldTime = 0;
    this.emfPylonsRemaining = 0;
    this.deployedPylons = []; // Array of EMFGroundingPylon
    this.scramLimpetsRemaining = 0;
    this.adrenalineTimer = 0;

    this.racks = [];
    this.connectedCables = [];
    this.activeCable = null;
    this.extraCables = []; // Additional carried cables when owning Tri-Link (up to 3 total)
    this.incidentTimer = 0;
    this.dividendTimer = 0;
    this.activeCodeMemo = null;
    this.scannedPins = []; // Unlimited scanned PIN queue when owning Sentry Auto-Patch Companion
    this.unlockedErrors = new Set();

    // Hard reboot, server upgrade, NOC terminal power hold, & On-floor Terminal Hold state (Boss 4 / Sentry Batch)
    this.rebootingRack = null;
    this.rebootHoldTime = 0.0;
    this.upgradingRack = null;
    this.upgradeHoldTime = 0.0;
    this.terminalPowerTargetRack = null;
    this.terminalPowerHoldTime = 0.0;
    this.isMouseDown = false;
    this.terminalHoldMode = null; // 'BOSS4' | 'SENTRY_REBOOT' | null
    this.terminalHoldTime = 0.0;
    this.terminalHoldRequired = 10.0;
    this.terminalHoldStation = null;
    this.terminalBatchRebootRacks = [];

    // Boss 5 Firewall Deployer & Bullet-Time Aiming State
    this.firewallCharges = 0;
    this.firewallCooldown = 0;
    this.isFirewallAiming = false;
    this.firewallAimX = 0;
    this.firewallAimY = 0;
    this.firewallAimAngle = 0;
    this.firewallManualAngleOffset = 0;
    this.activeFirewalls = [];

    // Currency, Powerup Purchases & Permanent Upgrades
    this.credits = 100; // Starting credit balance
    this.energyDrinkPurchases = 0;
    this.magnetPurchases = 0;
    this.reachExtenderPurchases = 0;
    this.powerupMaxLimitBonus = 0;
    this.shopClearanceLevel = 0;
    this.hasPortableTerminal = false;
    this.portableTerminal = null;
    this.portableTerminals = []; // Array of PortableTerminalStation
    this.portableTerminalsLimit = 0;
    this.currentBossRewardChoices = [];
    this.isBossRewardOpen = false;
    this.bossRewardModal = document.getElementById('boss-reward-modal');
    this.activeBuffs = {
      nitro: 0,
      grip: 0,
    };

    // Build Synergies & Shop State
    this.activeSynergies = {
      drift: 0,
      combat: 0,
      netops: 0,
    };
    this.hasYieldBonds = false;
    this.shopCategory = 'all';
    this.shopSynergyText = document.getElementById('shop-synergy-text');

    this.isTutorialMode = false;
    const TutorialCls = (typeof InteractiveTutorial !== 'undefined')
      ? InteractiveTutorial
      : (typeof require !== 'undefined' ? (require('./interactive_tutorial.js').InteractiveTutorial || null) : null);
    this.interactiveTutorial = TutorialCls ? new TutorialCls(this) : null;

    this.initWarehouseMap();
    this.initEventListeners();
    this.initTerminalMinigame();
    this.initShopModal();
    this.initSuppliesModal();
    this.initBossRewardModal();
    this.initMenuAndTutorial();
    this.initScenarioModal();
    this.checkLocalQuickSave();
    this.applySettings(false);
    this.resizeCanvas();
    this.updateCreditsUI();
    this.updateBuffDisplay();

    // Initially hide HUD overlay while on Main Menu
    if (this.hudOverlay) this.hudOverlay.classList.add('hidden');

    requestAnimationFrame(this.loop.bind(this));
  }

  initWarehouseMap(scenarioId, skipInitialErrors = false) {
    const scenario = CONFIG.SCENARIOS[scenarioId || this.activeScenarioId] || CONFIG.SCENARIOS.beginner;
    const rackCfg = scenario.racks || CONFIG.RACKS;
    const worldCfg = scenario.world || CONFIG.WORLD;
    const { ROW_SPACING_X, RACK_SPACING_Y, AISLE_BREAK_EVERY, WIDTH, HEIGHT } = rackCfg;
    const maxServers = scenario.serverCount || Infinity;
    let idCounter = 1;

    // Apply scenario world dimensions to CONFIG for the active session
    CONFIG.WORLD.WIDTH = worldCfg.WIDTH;
    CONFIG.WORLD.HEIGHT = worldCfg.HEIGHT;
    CONFIG.WORLD.TILE_SIZE = worldCfg.TILE_SIZE || 64;

    // Apply scenario difficulty to CONFIG
    if (scenario.difficulty) {
      Object.assign(CONFIG.DIFFICULTY, scenario.difficulty);
    }
    if (scenario.boss) {
      CONFIG.BOSS.TRIGGER_TIME = scenario.boss.TRIGGER_TIME;
    }

    // Clear existing racks
    this.racks = [];

    if (scenario.serverCount === 50 || scenario.id === 'beginner') {
      // Symmetrical 5 columns x 10 racks layout = exactly 50 servers
      const numCols = 5;
      const colSpacing = ROW_SPACING_X; // 300
      const totalColSpan = (numCols - 1) * colSpacing; // 4 * 300 = 1200
      const startX = (CONFIG.WORLD.WIDTH - totalColSpan) / 2; // (2600 - 1200) / 2 = 700

      // 5 racks in upper half, central cross-aisle walkway, 5 racks in lower half
      const topStartY = 220;
      const aisleSpacing = 150;
      const centralWalkwayGap = 140;
      const bottomStartY = topStartY + 4 * aisleSpacing + HEIGHT + centralWalkwayGap; // 1052

      for (let c = 0; c < numCols; c++) {
        const x = startX + c * colSpacing;
        // Upper 5 racks (ends at y = 912)
        for (let r = 0; r < 5; r++) {
          const y = topStartY + r * aisleSpacing;
          this.racks.push(new ServerRack(`RACK-${String(idCounter++).padStart(2, '0')}`, x, y, WIDTH, HEIGHT));
        }
        // Lower 5 racks (ends at y = 1744)
        for (let r = 0; r < 5; r++) {
          const y = bottomStartY + r * aisleSpacing;
          this.racks.push(new ServerRack(`RACK-${String(idCounter++).padStart(2, '0')}`, x, y, WIDTH, HEIGHT));
        }
      }
    } else {
      for (let x = 320; x < CONFIG.WORLD.WIDTH - 320; x += ROW_SPACING_X) {
        let rowIndex = 0;
        for (let y = 260; y < CONFIG.WORLD.HEIGHT - 320; y += RACK_SPACING_Y) {
          if (idCounter > maxServers) break;
          rowIndex++;
          if (rowIndex % AISLE_BREAK_EVERY === 0) {
            continue;
          }

          const rack = new ServerRack(
            `RACK-${String(idCounter++).padStart(2, '0')}`,
            x,
            y,
            WIDTH,
            HEIGHT
          );
          this.racks.push(rack);
        }
        if (idCounter > maxServers) break;
      }
    }

    // Reposition bottom stations to match new world dimensions (balanced ~296px clearance from server racks)
    const stationY = (scenario.id === 'beginner' || scenario.serverCount === 50)
      ? CONFIG.WORLD.HEIGHT - 260
      : CONFIG.WORLD.HEIGHT - 170;

    if (this.nocDesk) {
      this.nocDesk.x = CONFIG.WORLD.WIDTH / 2 - 120;
      this.nocDesk.y = stationY;
    }
    if (this.shopKiosk) {
      this.shopKiosk.x = CONFIG.WORLD.WIDTH / 2 + 420;
      this.shopKiosk.y = stationY;
    }
    if (this.suppliesCloset) {
      this.suppliesCloset.x = CONFIG.WORLD.WIDTH / 2 - 600;
      this.suppliesCloset.y = stationY;
    }

    if (!skipInitialErrors) {
      this.triggerCableError();
      this.triggerAuthLockoutError();
    }
  }

  // ==========================================================================
  // Health & Combat System
  // ==========================================================================
  updatePlayerHealthUI() {
    if (this.hpVal) {
      this.hpVal.textContent = `${Math.max(0, Math.ceil(this.player.hp))} HP`;
    }
    if (this.hpFill) {
      const pct = Math.max(0, Math.min(100, this.player.hp));
      this.hpFill.style.width = `${pct}%`;
      this.hpFill.classList.remove('warning', 'danger');
      if (pct <= 30) {
        this.hpFill.classList.add('danger');
      } else if (pct <= 60) {
        this.hpFill.classList.add('warning');
      }
    }
    if (this.statsHpVal) {
      this.statsHpVal.textContent = `${Math.max(0, Math.ceil(this.player.hp))} / 100 HP`;
    }
    if (this.statsHpFill) {
      const pct = Math.max(0, Math.min(100, this.player.hp));
      this.statsHpFill.style.width = `${pct}%`;
      this.statsHpFill.classList.remove('warning', 'danger');
      if (pct <= 30) {
        this.statsHpFill.classList.add('danger');
      } else if (pct <= 60) {
        this.statsHpFill.classList.add('warning');
      }
    }

    // Low Health Warning (<= 25 HP): 3-second notification
    if (this.player.hp <= 25 && this.player.hp > 0) {
      if (!this.lowHealthWarned) {
        this.lowHealthWarned = true;
        this.showTemporaryToast('⚠️ CRITICAL HEALTH INTEGRITY: LOW HP WARNING!', 3000);
      }
    } else if (this.player.hp > 25) {
      this.lowHealthWarned = false;
    }
  }

  triggerDamageFlash() {
    if (!this.damageVignette) return;
    this.damageVignette.classList.add('flash');
    setTimeout(() => {
      this.damageVignette?.classList.remove('flash');
    }, 120);
  }

  respawnPlayerAtNOC() {
    this.player.hp = 75; // Emergency battery restore
    this.player.invulnerableTimer = 3.2; // 3.2s invulnerability buffer
    this.player.x = this.nocDesk.x + this.nocDesk.width / 2;
    this.player.y = this.nocDesk.y - 35;
    this.player.vx = 0;
    this.player.vy = 0;
    this.dropActiveCable();
    this.sound.playTerminalFail();
    this.camera.shake(20, 0.5);
    this.triggerDamageFlash();
    this.updatePlayerHealthUI();
    this.showTemporaryToast('⚠️ SYSTEM FAILURE // AUTOMATED DEFIBRILLATOR REBOOTED CART AT SOUTH NOC DESK!');
  }

  // ==========================================================================
  // Corrupted Bug Boss Encounter System
  // ==========================================================================
  spawnBoss(waveNumber = 1, isDevShortcut = false) {
    if (this.activeBoss && this.activeBoss.isAlive) {
      this.showTemporaryToast(`⚠️ ${this.activeBoss.name} ALREADY ACTIVE ON WAREHOUSE FLOOR!`);
      return;
    }

    // Pick a non-destroyed server rack near the center
    const availableRacks = this.racks.filter(r => !r.isDestroyed);
    if (availableRacks.length === 0) return;

    availableRacks.sort((a, b) => {
      const distA = Math.hypot(a.x - CONFIG.WORLD.WIDTH / 2, a.y - CONFIG.WORLD.HEIGHT / 2);
      const distB = Math.hypot(b.x - CONFIG.WORLD.WIDTH / 2, b.y - CONFIG.WORLD.HEIGHT / 2);
      return distA - distB;
    });

    const hostRack = availableRacks[0];
    this.bossHostRack = hostRack;
    hostRack.isBossHost = true;

    // Spawn boss
    const spawnX = hostRack.x + hostRack.width / 2;
    const spawnY = hostRack.y + hostRack.height + 70;

    this.currentBossWave = waveNumber;
    const coreIndex = (waveNumber - 1) % 5;
    const variantLevel = Math.floor((waveNumber - 1) / 5);
    let boss;
    if (coreIndex === 0) {
      boss = new BugBoss(spawnX, spawnY, hostRack, variantLevel);
    } else if (coreIndex === 1) {
      boss = new ThermalGolemBoss(spawnX, spawnY, hostRack, variantLevel);
    } else if (coreIndex === 2) {
      boss = new GlitchedSpriteBoss(spawnX, spawnY, hostRack, variantLevel);
    } else if (coreIndex === 3) {
      boss = new CorruptedFileBoss(spawnX, spawnY, hostRack, variantLevel);
    } else {
      boss = new TrojanHorseBoss(spawnX, spawnY, hostRack, variantLevel);
    }

    this.activeBoss = boss;
    this.bugBoss = boss; // Backward compatibility
    this.bossSpawned = true;
    if (boss instanceof GlitchedSpriteBoss) {
      this.emergencyCannonCooldown = 0;
    }
    if (boss instanceof TrojanHorseBoss) {
      this.firewallCooldown = 0;
    }

    // Dramatic spawn audio & visual feedback
    this.sound.playBossAlarm();
    this.camera.shake(32, 1.0);
    this.particles.spawnExplosion(spawnX, spawnY);
    this.particles.spawnSparks(hostRack.x + hostRack.width / 2, hostRack.y + hostRack.height / 2, 60, boss.color || '#ff2a55');

    // Initialize Boss HUD Banner
    if (this.bossHudBanner) {
      this.bossHudBanner.classList.remove('hidden');
      const iconEl = this.bossHudBanner.querySelector('.boss-banner-icon');
      if (iconEl) iconEl.textContent = boss.icon || '👾';
      const titleEl = this.bossHudBanner.querySelector('.boss-banner-title');
      if (titleEl) titleEl.textContent = boss.title || 'DEFCON 1 ANOMALY';
      const rLabel = this.bossHudBanner.querySelector('.boss-hud-meters .boss-meter-wrapper:nth-child(2) .boss-meter-label');
      if (rLabel) {
        if (boss instanceof BugBoss) rLabel.textContent = 'HEAVY ROPE WRAPS';
        else if (boss instanceof ThermalGolemBoss) rLabel.textContent = 'CORE TEMPERATURE';
        else if (boss instanceof GlitchedSpriteBoss) rLabel.textContent = 'KINETIC HITS';
        else if (boss instanceof CorruptedFileBoss) rLabel.textContent = 'EXECUTION PHASE';
        else if (boss instanceof TrojanHorseBoss) rLabel.textContent = 'FIREWALL BLOCKS';
        else rLabel.textContent = boss.restraintName || 'RESTRAINT COILS';
      }

      if (this.bossCoilsTrack) {
        this.bossCoilsTrack.innerHTML = '';
        let dotCount = boss.maxWraps || 3;
        if (boss instanceof GlitchedSpriteBoss || boss instanceof TrojanHorseBoss) dotCount = boss.hitsRequired;
        else if (boss instanceof ThermalGolemBoss) dotCount = 0;
        else if (boss instanceof CorruptedFileBoss) dotCount = 3; // 3 Execution Stages
        for (let i = 0; i < dotCount; i++) {
          const dot = document.createElement('div');
          dot.className = 'boss-coil-dot';
          dot.dataset.index = i;
          this.bossCoilsTrack.appendChild(dot);
        }
      }
      this.updateBossHUD();
    }

    const devTag = isDevShortcut ? `🛠️ [DEV SHORTCUT W${waveNumber}] ` : '🚨 DEFCON 1 BREACH // ';
    let objectiveHint = '';
    if (boss instanceof BugBoss) objectiveHint = 'RETRIEVE HEAVY ROPE FROM SUPPLIES CLOSET!';
    else if (boss instanceof ThermalGolemBoss) objectiveHint = 'RETRIEVE FIRE EXTINGUISHER FROM SUPPLIES CLOSET TO EXTINGUISH & SHATTER!';
    else if (boss instanceof GlitchedSpriteBoss) objectiveHint = 'GET EMERGENCY CANNON CHARGES FROM SUPPLIES CLOSET & RAM BOSS WITH [F]!';
    else if (boss instanceof CorruptedFileBoss) objectiveHint = 'PHASE 1: HOLD [E] AT NOC TERMINAL FOR 10s (DO NOT OPEN MODAL)!';
    else if (boss instanceof TrojanHorseBoss) objectiveHint = 'RETRIEVE FIREWALL FROM SUPPLIES CLOSET & DEPLOY WITH [R] BEFORE CHARGES (3x)!';
    else objectiveHint = `RETRIEVE ${boss.restraintName} FROM SUPPLIES CLOSET!`;

    this.showTemporaryToast(`${devTag}${boss.title} ACTIVE! ${objectiveHint}`, boss.icon);
  }

  spawnBugBoss(isDevShortcut = false) {
    this.spawnBoss(1, isDevShortcut);
  }

  spawnMajorVirusFromRack(hostRack) {
    if (this.activeBoss && this.activeBoss.isAlive) return;
    this.spawnBoss(3);
  }

  updateBossHUD() {
    const boss = this.activeBoss || this.bugBoss;
    if (!boss || !boss.isAlive) return;

    if (boss instanceof ThermalGolemBoss) {
      const tempPct = Math.max(0, Math.min(100, (boss.temperature / boss.maxTemperature) * 100));
      if (this.bossHpFill) {
        this.bossHpFill.style.width = `${tempPct.toFixed(1)}%`;
      }
      if (this.bossCoilsCount) {
        this.bossCoilsCount.textContent = `${Math.round(boss.temperature)}°C / ${boss.maxTemperature}°C`;
      }
      if (this.bossStatusText) {
        const press = Math.round(this.extinguisherPressure ?? 100);
        if (boss.isFrozen) {
          this.bossStatusText.textContent = '🧯 CORE EXTINGUISHED SOLID (0°C)! SLIDE/RAM CART AT HIGH SPEED (>260px/s) TO SHATTER!';
        } else if (this.hasFireExtinguisher || this.hasCryoCanister) {
          this.bossStatusText.textContent = `🧯 FIRE EXTINGUISHER [PRESSURE: ${press}%] — HOLD [E] TO SPRAY CHEMICAL FOAM!`;
        } else {
          this.bossStatusText.textContent = '🧯 RETRIEVE FIRE EXTINGUISHER FROM SOUTH SUPPLIES CLOSET!';
        }
      }
      return;
    }

    if (boss instanceof GlitchedSpriteBoss) {
      const remainingHits = Math.max(0, boss.hitsRequired - boss.hitsTaken);
      const remainingPct = Math.max(0, Math.min(100, (remainingHits / boss.hitsRequired) * 100));
      if (this.bossHpFill) {
        this.bossHpFill.style.width = `${remainingPct.toFixed(1)}%`;
        this.bossHpFill.style.backgroundColor = '#00f3ff';
      }
      if (this.bossCoilsCount) {
        this.bossCoilsCount.textContent = `${boss.hitsTaken} / ${boss.hitsRequired} HITS`;
      }
      if (this.bossCoilsTrack) {
        const dots = this.bossCoilsTrack.querySelectorAll('.boss-coil-dot');
        dots.forEach((dot, idx) => {
          if (idx < boss.hitsTaken) {
            dot.classList.add('completed');
            dot.style.backgroundColor = '#ff0055';
          } else {
            dot.classList.remove('completed');
            dot.style.backgroundColor = '';
          }
        });
      }
      if (this.bossStatusText) {
        if ((this.cannonCharges || 0) <= 0) {
          this.bossStatusText.textContent = '🎯 OUT OF AMMO! GET EMERGENCY CANNON CHARGES FROM SOUTH SUPPLIES CLOSET!';
        } else if ((this.cannonCooldown || 0) > 0) {
          this.bossStatusText.textContent = `⏳ CANNON RECHARGING (${this.cannonCooldown.toFixed(1)}s) // SLALOM CLOSE (<300px) TO PREVENT DODGES! (${boss.hitsTaken}/${boss.hitsRequired} HITS)`;
        } else {
          this.bossStatusText.textContent = `🎯 CANNON READY [PRESS F] // SLALOM CLOSE (<300px) OR SPRITE WILL DODGE LONG SHOTS! (${boss.hitsTaken}/${boss.hitsRequired} HITS)`;
        }
      }
      return;
    }

    if (boss instanceof CorruptedFileBoss) {
      let progressFrac = 0;
      let completedStages = 0;
      if (boss.phase === 'TERMINAL_HOLD') {
        progressFrac = (boss.terminalHoldProgress / boss.terminalHoldRequired) * 0.33;
        completedStages = 0;
      } else if (boss.phase === 'ADMIN_PIN_SCAN') {
        const totalPins = boss.adminTargetRackIds.size || 5;
        progressFrac = 0.33 + (boss.scannedAdminRackIds.size / totalPins) * 0.33;
        completedStages = 1;
      } else {
        const wrapFrac = Math.min(0.95, (boss.currentWrapAngle || 0) / (Math.PI * 2));
        progressFrac = 0.66 + ((boss.completedWraps + wrapFrac) / boss.maxWraps) * 0.34;
        completedStages = 2;
      }
      const remainingPct = Math.max(0, Math.min(100, (1.0 - progressFrac) * 100));
      if (this.bossHpFill) {
        this.bossHpFill.style.width = `${remainingPct.toFixed(1)}%`;
        this.bossHpFill.style.backgroundColor = '#22c55e';
      }
      if (this.bossCoilsTrack) {
        const dots = this.bossCoilsTrack.querySelectorAll('.boss-coil-dot');
        dots.forEach((dot, idx) => {
          dot.classList.toggle('active', idx < completedStages);
          dot.style.backgroundColor = idx < completedStages ? '#22c55e' : '';
        });
      }
      if (this.bossCoilsCount) {
        if (boss.phase === 'TERMINAL_HOLD') {
          this.bossCoilsCount.textContent = `${boss.terminalHoldProgress.toFixed(1)}s / 10s`;
        } else if (boss.phase === 'ADMIN_PIN_SCAN') {
          this.bossCoilsCount.textContent = `${boss.scannedAdminRackIds.size} / ${boss.adminTargetRackIds.size || 5} PINS`;
        } else {
          this.bossCoilsCount.textContent = `${boss.completedWraps} / ${boss.maxWraps} WRAPS`;
        }
      }
      if (this.bossStatusText) {
        if (boss.phase === 'TERMINAL_HOLD') {
          this.bossStatusText.textContent = `🙂 PHASE 1/3: HOLD [E] AT NOC TERMINAL FOR 10s (${boss.terminalHoldProgress.toFixed(1)}s/10.0s)!`;
        } else if (boss.phase === 'ADMIN_PIN_SCAN') {
          const left = Math.max(0, (boss.adminTargetRackIds.size || 5) - boss.scannedAdminRackIds.size);
          this.bossStatusText.textContent = `🔑 PHASE 2/3: SCAN ${left} MORE RANDOM ADMIN PIN SERVERS (${boss.scannedAdminRackIds.size}/${boss.adminTargetRackIds.size || 5})!`;
        } else if (!(this.activeCable instanceof RestraintRope)) {
          this.bossStatusText.textContent = `🪢 PHASE 3/3: ADMIN GRANTED! GET HEAVY ROPE AT SUPPLIES CLOSET & WRAP BOSS ${boss.maxWraps}x!`;
        } else {
          this.bossStatusText.textContent = `🪢 PHASE 3/3: CIRCLE CORRUPTED FILE TO WRAP HEAVY ROPE (${boss.completedWraps}/${boss.maxWraps})!`;
        }
      }
      return;
    }

    if (boss instanceof TrojanHorseBoss) {
      const remainingHits = Math.max(0, boss.hitsRequired - boss.hitsTaken);
      const remainingPct = Math.max(0, Math.min(100, (remainingHits / boss.hitsRequired) * 100));
      if (this.bossHpFill) {
        this.bossHpFill.style.width = `${remainingPct.toFixed(1)}%`;
        this.bossHpFill.style.backgroundColor = '#ef4444';
      }
      if (this.bossCoilsCount) {
        this.bossCoilsCount.textContent = `${boss.hitsTaken} / ${boss.hitsRequired} BLOCKS`;
      }
      if (this.bossCoilsTrack) {
        const dots = this.bossCoilsTrack.querySelectorAll('.boss-coil-dot');
        dots.forEach((dot, idx) => {
          dot.classList.toggle('completed', idx < boss.hitsTaken);
          dot.style.backgroundColor = idx < boss.hitsTaken ? '#ff5500' : '';
        });
      }
      if (this.bossStatusText) {
        if ((this.firewallCharges || 0) <= 0) {
          const cd = Math.ceil(this.firewallCooldown || 0);
          this.bossStatusText.textContent = cd > 0
            ? `🔥 FIREWALL DISPENSER RECHARGING (${cd}s) — DODGE TROJAN CHARGES! (${boss.hitsTaken}/${boss.hitsRequired})`
            : `🔥 RETRIEVE FIREWALL AT SOUTH SUPPLIES CLOSET! DEPLOY WITH [R] BEFORE CHARGES! (${boss.hitsTaken}/${boss.hitsRequired})`;
        } else {
          this.bossStatusText.textContent = `🔥 FIREWALL ARMED (${this.firewallCharges}) [PRESS R] — DROP WALL RIGHT BEFORE TROJAN CHARGES! (${boss.hitsTaken}/${boss.hitsRequired})`;
        }
      }
      return;
    }


    const currentFraction = Math.min(0.95, (boss.currentWrapAngle || 0) / (Math.PI * 2));
    const totalProgress = (boss.completedWraps + currentFraction) / boss.maxWraps;
    const remainingPct = Math.max(0, Math.min(100, (1.0 - totalProgress) * 100));

    if (this.bossHpFill) {
      this.bossHpFill.style.width = `${remainingPct.toFixed(1)}%`;
    }

    if (this.bossCoilsCount) {
      this.bossCoilsCount.textContent = `${boss.completedWraps} / ${boss.maxWraps} WRAPS`;
    }

    if (this.bossStatusText) {
      const remaining = Math.max(0, boss.maxWraps - boss.completedWraps);
      const isRope = this.activeCable instanceof RestraintRope;
      if (!isRope) {
        this.bossStatusText.textContent = '🪢 RETRIEVE HEAVY ROPE FROM SOUTH SUPPLIES CLOSET!';
      } else if (boss.completedWraps === 0) {
        if ((boss.currentWrapAngle || 0) > 0.1) {
          const dir = boss.wrapDirection > 0 ? 'CLOCKWISE' : 'COUNTER-CLOCKWISE';
          this.bossStatusText.textContent = `COILING ROPE 1 (${dir})... KEEP CIRCLING!`;
        } else {
          this.bossStatusText.textContent = 'CIRCLE AROUND BUG BOSS TO COIL HEAVY ROPE (CW OR CCW)!';
        }
      } else if (remaining === 1) {
        this.bossStatusText.textContent = `⚠️ 1 WRAP REMAINING! CONSTRICTION CRITICAL!`;
      } else {
        this.bossStatusText.textContent = `CHASSIS CONSTRICTING // ${remaining} WRAPS NEEDED`;
      }
    }

    if (this.bossCoilsTrack) {
      const dots = this.bossCoilsTrack.querySelectorAll('.boss-coil-dot');
      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx < boss.completedWraps);
      });
    }
  }

  triggerRackCrashFault(sourceRack) {
    if (!sourceRack || sourceRack.isDestroyed || sourceRack.isFailing || sourceRack === this.bossHostRack) return;
    const candidates = this.racks.filter(r => {
      if (r.id === sourceRack.id || r.isFailing || r.isDestroyed || r.isTargetDestination || r === this.bossHostRack) return false;
      const d = Math.hypot(r.x - sourceRack.x, r.y - sourceRack.y);
      return d >= (CONFIG.ERRORS.MIN_LINK_DISTANCE ?? 200) && d <= (CONFIG.ERRORS.MAX_LINK_DISTANCE ?? 1400);
    });
    if (candidates.length === 0) return;
    const targetRack = candidates[Math.floor(Math.random() * candidates.length)];
    sourceRack.triggerCableError(targetRack);
    sourceRack.uptime = 90;
    this.particles.spawnExplosion(sourceRack.x + sourceRack.width / 2, sourceRack.y + sourceRack.height / 2);
    this.particles.spawnSparks(sourceRack.x + sourceRack.width / 2, sourceRack.y + sourceRack.height / 2, 40, '#ff2a55');
    if (this.sound?.playAlarm) {
      this.sound.playAlarm();
    } else if (this.sound?.playBossAlarm) {
      this.sound.playBossAlarm();
    }
  }

  defeatBoss(boss = null) {
    const targetBoss = boss || this.activeBoss || this.bugBoss;
    if (!targetBoss) return;
    targetBoss.isAlive = false;

    // Immediately drop active restraint cable safely so player hands are freed
    this.dropActiveCable(true);
    this.activeCable = null;

    // Reset temporary boss gear
    this.hasCryoCanister = false;
    this.isCryoSpraying = false;
    this.emfPylonsRemaining = 0;
    this.deployedPylons = [];
    this.scramLimpetsRemaining = 0;
    if (this.isFirewallAiming) this.cancelFirewallAim();
    this.firewallCharges = 0;
    this.firewallCooldown = 0;
    if (this.terminalHoldMode === 'BOSS4') {
      this.terminalHoldMode = null;
      this.terminalHoldTime = 0;
      this.terminalHoldStation = null;
      this.sound.stopRebootCharge();
    }

    // Massive defeat explosion & sound effects
    this.camera.shake(38, 1.2);
    this.particles.spawnExplosion(targetBoss.x, targetBoss.y);
    this.particles.spawnSparks(targetBoss.x, targetBoss.y, 80, targetBoss.color || '#ff2a55');
    this.particles.spawnSparks(targetBoss.x, targetBoss.y, 80, targetBoss.cableColor || '#00ff9d');
    this.particles.spawnSparks(targetBoss.x, targetBoss.y, 60, '#ffffff');
    if (this.sound?.playBossDefeat) this.sound.playBossDefeat();

    // Post-Boss Crash Overload: The violent kinetic collapse of the boss violently overloads 2-3 nearby racks!
    try {
      const nearbyHealthy = [...this.racks]
        .filter(r => !r.isFailing && !r.isDestroyed && r !== this.bossHostRack)
        .sort((a, b) => {
          const da = Math.hypot(a.x - targetBoss.x, a.y - targetBoss.y);
          const db = Math.hypot(b.x - targetBoss.x, b.y - targetBoss.y);
          return da - db;
        });
      const racksToOverload = nearbyHealthy.slice(0, 3);
      for (const r of racksToOverload) {
        this.triggerRackCrashFault(r);
      }
      const finalDamaged = this.racks.filter(r => r.isFailing && !r.isDestroyed);
      if (this.sound?.playBossAlarm) this.sound.playBossAlarm();
      this.showTemporaryToast(
        `🚨 DEFCON NEUTRALIZED! HOWEVER, ${finalDamaged.length} CRASH-DAMAGED SERVERS ARE OVERHEATING! RUSH TO RESTORE THEM BEFORE THEY EXPLODE!`,
        '⚠️'
      );
    } catch (err) {
      console.warn('Crash overload fault warning:', err);
    }

    if (this.bossHostRack) {
      this.bossHostRack.isBossHost = false;
      this.bossHostRack = null;
    }

    // Safety clear active cable once more
    this.dropActiveCable(true);
    this.activeCable = null;

    // Hide Boss Banner
    this.bossHudBanner?.classList.add('hidden');

    const wave = targetBoss.wave || 1;
    const rewardCredits = 500 * Math.max(1, wave);

    // Register unlocked errors for incident catalog progression
    if (targetBoss.unlockedError) {
      this.unlockedErrors.add(targetBoss.unlockedError);
    } else {
      if (wave === 1) this.unlockedErrors.add(CONFIG.ERRORS.SERVER_BUG);
      if (wave === 2) this.unlockedErrors.add(CONFIG.ERRORS.SERVER_OVERHEAT);
      if (wave >= 3) this.unlockedErrors.add(CONFIG.ERRORS.SERVER_SMALL_VIRUS);
    }

    this.bossDefeatedOnce = true;
    this.addCredits(rewardCredits, `+${rewardCredits} ⚡ ${targetBoss.name} PURGED!`);
    this.updateBuffDisplay();
    this.showTemporaryToast(`🏆 ${targetBoss.name} PURGED! (+${rewardCredits} ⚡) — REQUISITION PROTOCOL READY!`, targetBoss.icon || '🏆');

    // Trigger Interactive Apex Boss Reward Choice Modal
    this.openBossRewardModal(targetBoss);

    if (this.interactiveTutorial?.isActive) {
      this.interactiveTutorial.handleBossDefeatedInTutorial();
    }

    this.activeBoss = null;
    this.bugBoss = null;
  }

  defeatBugBoss() {
    this.defeatBoss(this.activeBoss || this.bugBoss);
  }

  // ==========================================================================
  // Apex Boss Reward Requisition System (Draft Choice Modal)
  // ==========================================================================
  initBossRewardModal() {
    // Dynamic cards attached per draft invocation in openBossRewardModal
  }

  openBossRewardModal(targetBoss) {
    if (this.isTerminalOpen) this.closeTerminal();
    if (this.isShopOpen) this.closeShop();
    this.isBossRewardOpen = true;
    this.keys = {};

    const grid = document.querySelector('.boss-reward-grid');
    if (!grid) return;

    // Guaranteed Slot 1: Higher Shop Limits
    const slot1 = {
      id: 'shop_expansion',
      pill: 'SUPPLY EXPANSION',
      icon: '🔓',
      name: 'Shop Limits Overclock (+3 All Caps)',
      desc: `Overclocks hardware requisition clearance to Level ${this.shopClearanceLevel + 1}. Increases the maximum purchase cap on all depot items by +3!`,
      status: `CLEARANCE LVL ${this.shopClearanceLevel + 1} (+3 ALL CAPS)`,
      btnText: `CLAIM SHOP OVERCLOCK (+3)`
    };

    // Slots 2 & 3: Randomly drawn from [teleporter, portable_terminal, patch_drone (if unowned), tri_link_scanner (if unowned)]
    const randomPool = ['teleporter', 'portable_terminal'];
    if (!this.player.hasPatchDrone) {
      randomPool.push('patch_drone');
    }
    if (!this.player.hasTriLink) {
      randomPool.push('tri_link_scanner');
    }

    // Shuffle randomPool
    for (let i = randomPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [randomPool[i], randomPool[j]] = [randomPool[j], randomPool[i]];
    }

    const selectedIds = this.interactiveTutorial?.isActive
      ? ['teleporter', 'portable_terminal', 'shop_expansion']
      : [slot1.id, randomPool[0], randomPool[1]];
    this.currentBossRewardChoices = selectedIds;

    const cardsData = selectedIds.map(id => {
      if (id === 'shop_expansion') return slot1;
      if (id === 'teleporter') {
        const nextPairIdx = this.teleporterKitsOwned || 0;
        const pairNames = ['Node α & β', 'Node γ & δ', 'Node ε & ζ', 'Node η & θ'];
        const pairName = pairNames[nextPairIdx % pairNames.length];
        return {
          id: 'teleporter',
          pill: 'TACTICAL MOBILITY',
          icon: '🌀',
          name: `Quantum Teleporter Kit (${pairName})`,
          desc: `Deploy an additional linked pair of Quantum Warp Pads (${pairName}) across the warehouse floor using [T]. Step on either pad or tap [T] to warp instantly!`,
          status: `KITS OWNED: ${this.teleporterKitsOwned || 0} (+1 LINKED PAIR)`,
          btnText: `CLAIM TELEPORTER PAIR`
        };
      }
      if (id === 'portable_terminal') {
        const currentLimit = this.portableTerminalsLimit || 0;
        return {
          id: 'portable_terminal',
          pill: 'REMOTE COMMAND',
          icon: '💻',
          name: 'Portable Field NOC Terminal',
          desc: `Deploy a mobile NOC console anywhere on the floor with [P]! Tap [E] near it to redirect power, trip breakers, or enter PINs on the fly without sprinting south.`,
          status: `TERMINALS OWNED: ${currentLimit} (+1 MOBILE CONSOLE)`,
          btnText: `CLAIM FIELD CONSOLE`
        };
      }
      if (id === 'patch_drone') {
        return {
          id: 'patch_drone',
          pill: 'AUTOMATED LOGISTICS',
          icon: '🛸',
          name: 'Sentry Auto-Patch Companion',
          desc: `Auto-plugs carried cables within ~140px, speeds up reboots, AND lets you scan unlimited server PINs (auth, bug, reboot) and batch-fix/hold-reboot all of them at once at any NOC terminal!`,
          status: `PROTOTYPE DRONE: 1-TIME APEX REQUISITION`,
          btnText: `DEPLOY SENTRY DRONE`
        };
      }
      if (id === 'tri_link_scanner') {
        return {
          id: 'tri_link_scanner',
          pill: 'MULTI-THREAD OPS',
          icon: '🔗',
          name: 'Tri-Link Multi-Scanner & Reel',
          desc: `Pressing [E] automatically scans up to the 3 closest servers at once, OR picks up & carries patch wires for up to the 3 closest cable-fault servers simultaneously!`,
          status: `PROTOTYPE ARRAY: 1-TIME APEX REQUISITION`,
          btnText: `INSTALL TRI-LINK ARRAY`
        };
      }
    });

    grid.innerHTML = '';
    cardsData.forEach(card => {
      const cardEl = document.createElement('div');
      cardEl.className = 'boss-reward-card';
      cardEl.id = `card-reward-${card.id}`;
      cardEl.dataset.rewardId = card.id;
      cardEl.innerHTML = `
        <div class="boss-reward-pill">${card.pill}</div>
        <div class="boss-reward-icon">${card.icon}</div>
        <h3 class="boss-reward-name">${card.name}</h3>
        <p class="boss-reward-desc">${card.desc}</p>
        <div class="boss-reward-status" id="reward-${card.id}-status">${card.status}</div>
        <button type="button" class="btn-reward-select" id="btn-select-${card.id}">${card.btnText}</button>
      `;
      const btn = cardEl.querySelector('.btn-reward-select');
      btn.addEventListener('click', () => {
        this.claimBossReward(card.id);
      });
      grid.appendChild(cardEl);
    });

    this.bossRewardModal?.classList.remove('hidden');
    if (this.sound?.playLevelUp) this.sound.playLevelUp();

    if (this.interactiveTutorial?.isActive) {
      this.interactiveTutorial.startPowerupChoiceWalkthrough();
    }
  }

  claimBossReward(rewardId) {
    if (rewardId === 'shop_expansion') {
      this.grantShopClearanceReward();
    } else if (rewardId === 'teleporter') {
      this.grantTeleporterReward();
    } else if (rewardId === 'portable_terminal') {
      this.grantPortableTerminalReward();
    } else if (rewardId === 'patch_drone') {
      this.grantPatchDroneReward();
    } else if (rewardId === 'tri_link_scanner') {
      this.grantTriLinkReward();
    }

    if (this.interactiveTutorial?.isActive) {
      this.interactiveTutorial.onPowerupClaimed(rewardId);
    }
  }

  closeBossRewardModal() {
    this.isBossRewardOpen = false;
    this.bossRewardModal?.classList.add('hidden');
    this.keys = {};
  }

  grantTeleporterReward() {
    this.hasTeleporterItem = true;
    this.teleporterKitsOwned = (this.teleporterKitsOwned || 0) + 1;
    const pairIdx = this.teleporterKitsOwned - 1;
    const pairNames = ['Node α & β', 'Node γ & δ', 'Node ε & ζ', 'Node η & θ'];
    const pairName = pairNames[pairIdx % pairNames.length];
    if (this.sound?.playTeleportDeploy) this.sound.playTeleportDeploy(0);
    this.particles.spawnSparks(this.player.x, this.player.y, 45, '#00f3ff');
    this.showTemporaryToast(`🌀 QUANTUM TELEPORTER KIT UNLOCKED (${pairName})! Press [T] to anchor the first pad!`, '✨');
    this.closeBossRewardModal();
    this.updateBuffDisplay();
  }

  grantPortableTerminalReward() {
    this.hasPortableTerminal = true;
    this.portableTerminalsLimit = (this.portableTerminalsLimit || 0) + 1;
    if (this.sound?.playCabinetOpen) this.sound.playCabinetOpen();
    this.particles.spawnSparks(this.player.x, this.player.y, 45, '#00ff9d');
    this.showTemporaryToast(`💻 PORTABLE FIELD TERMINAL ACQUIRED! (Capacity: ${this.portableTerminalsLimit}) Press [P] to deploy!`, '💻');
    this.closeBossRewardModal();
    this.updateBuffDisplay();
    this.calculateSynergies();
  }

  grantPatchDroneReward() {
    this.player.hasPatchDrone = true;
    this.hasPatchDrone = true;
    this.patchDrone = new PatchDroneEntity(this.player);
    if (this.sound?.playLevelUp) this.sound.playLevelUp();
    this.particles.spawnSparks(this.player.x, this.player.y, 50, '#00f3ff');
    this.particles.spawnSparks(this.player.x, this.player.y, 30, '#00ff9d');
    this.showTemporaryToast('🛸 SENTRY DRONE ONLINE! Auto-plugs cables + unlimited multi-PIN scans & batch terminal fixes!', '🛸');
    this.closeBossRewardModal();
    this.updateBuffDisplay();
    this.calculateSynergies();
  }

  grantTriLinkReward() {
    this.player.hasTriLink = true;
    if (this.sound?.playLevelUp) this.sound.playLevelUp();
    this.particles.spawnSparks(this.player.x, this.player.y, 55, '#c084fc');
    this.particles.spawnSparks(this.player.x, this.player.y, 35, '#00ff9d');
    this.showTemporaryToast('🔗 TRI-LINK ARRAY INSTALLED! Scan or carry patch wires for the 3 closest servers at once!', '🔗');
    this.closeBossRewardModal();
    this.updateBuffDisplay();
    this.calculateSynergies();
  }

  grantShopClearanceReward() {
    this.shopClearanceLevel += 1;
    this.powerupMaxLimitBonus += 3;
    if (this.sound?.playBuy) this.sound.playBuy();
    if (this.sound?.playPowerup) this.sound.playPowerup();
    this.particles.spawnSparks(this.player.x, this.player.y, 55, '#c084fc');
    this.showTemporaryToast(`🔓 SHOP CLEARANCE LEVEL ${this.shopClearanceLevel} GRANTED! ALL POWERUP CAPS EXPANDED +3!`, '🔓');
    this.closeBossRewardModal();
    this.updateShopButtons();
    this.calculateSynergies();
  }

  // ==========================================================================
  // Economy & Powerups System
  // ==========================================================================
  addCredits(amount, reason = '') {
    this.credits = Math.max(0, this.credits + amount);
    this.updateCreditsUI();
    if (reason && amount > 0) {
      this.showTemporaryToast(reason);
    }
    this.updateShopButtons();
  }

  updateCreditsUI() {
    if (this.creditsVal) this.creditsVal.textContent = `${this.credits} ⚡`;
    if (this.statsCreditsVal) this.statsCreditsVal.textContent = `${this.credits} ⚡`;
    if (this.shopCreditsDisplay) this.shopCreditsDisplay.textContent = this.credits;
  }

  initShopModal() {
    document.querySelectorAll('.btn-buy[data-item]').forEach(btn => {
      btn.addEventListener('click', () => {
        const itemType = btn.dataset.item;
        const cost = parseInt(btn.dataset.cost, 10);
        this.buyItem(itemType, cost);
      });
    });

    // Category Tabs Filtering
    document.querySelectorAll('.shop-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.shop-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.shopCategory = tab.dataset.tab;
        this.filterShopCards(this.shopCategory);
      });
    });

    document.getElementById('btn-close-shop')?.addEventListener('click', () => this.closeShop());
    document.getElementById('btn-open-shop')?.addEventListener('click', () => this.openShop());
  }

  filterShopCards(category) {
    const activeItems = ['energy_drink', 'cannon', 'reach_extender', 'replacement_chassis'];
    document.querySelectorAll('.shop-card').forEach(card => {
      const item = card.dataset.item;
      if (!activeItems.includes(item)) {
        card.classList.add('hidden');
        return;
      }
      if (category === 'all' || card.dataset.category === category) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  }

  openShop() {
    if (this.interactiveTutorial?.isActive && !this.interactiveTutorial.isFeatureAllowed('shop')) {
      this.sound?.playTerminalFail?.();
      this.showTemporaryToast('🔒 IT SUPPLY DEPOT LOCKED — Unlocked in Lesson 9!', '🛒');
      return;
    }
    if (this.isTerminalOpen) this.closeTerminal();
    this.isShopOpen = true;
    if (this.interactiveTutorial?.isActive) {
      this.interactiveTutorial.onDedicatedPowerupAction('opened_shop');
    }
    this.filterShopCards(this.shopCategory || 'all');
    this.calculateSynergies();
    this.updateCreditsUI();
    this.updateShopButtons();
    this.shopModal?.classList.remove('hidden');
  }

  closeShop() {
    this.isShopOpen = false;
    this.shopModal?.classList.add('hidden');
    this.keys = {};
  }

  // ==========================================================================
  // Facility Supplies Closet System (Defcon Boss Gear & Maintenance Locker)
  // ==========================================================================
  initSuppliesModal() {
    document.getElementById('btn-close-supplies')?.addEventListener('click', () => this.closeSuppliesModal());
  }

  openSuppliesModal() {
    if (this.interactiveTutorial?.isActive && !this.interactiveTutorial.isFeatureAllowed('supplies')) {
      this.sound?.playTerminalFail?.();
      this.showTemporaryToast('🔒 SUPPLIES CLOSET LOCKED — Unlocked in Lesson 8!', '🚪');
      return;
    }
    if (this.isTerminalOpen) this.closeTerminal();
    if (this.isShopOpen) this.closeShop();
    this.isSuppliesModalOpen = true;
    if (this.interactiveTutorial?.isActive) {
      this.interactiveTutorial.hasOpenedCloset = true;
    }
    this.sound.playCabinetOpen();
    this.updateCreditsUI();
    this.updateSuppliesModalUI();
    this.suppliesModal?.classList.remove('hidden');
  }

  closeSuppliesModal() {
    this.isSuppliesModalOpen = false;
    this.suppliesModal?.classList.add('hidden');
    this.keys = {};
  }

  hasClosetGearEquipped() {
    return Boolean(
      this.hasFireExtinguisher ||
      this.hasCryoCanister ||
      (this.activeCable instanceof RestraintRope) ||
      (this.activeCable instanceof ContainmentWire) ||
      this.hasQuarantineBarrier ||
      (this.emfPylonsRemaining || 0) > 0 ||
      (this.scramLimpetsRemaining || 0) > 0
    );
  }

  syncClosetGearSpeedPenalty() {
    if (this.player) {
      this.player.isCarryingClosetGear = this.hasClosetGearEquipped();
    }
  }

  returnClosetGear() {
    if (!this.hasClosetGearEquipped()) return false;
    this.hasFireExtinguisher = false;
    this.hasCryoCanister = false;
    this.isExtinguisherSpraying = false;
    this.isCryoSpraying = false;
    this.extinguishingRack = null;
    this.extinguishHoldTime = 0;
    this.hasQuarantineBarrier = false;
    this.emfPylonsRemaining = 0;
    this.scramLimpetsRemaining = 0;
    if (this.activeCable instanceof RestraintRope || this.activeCable instanceof ContainmentWire) {
      this.dropActiveCable(true);
      this.activeCable = null;
    }
    this.syncClosetGearSpeedPenalty();
    this.sound?.playCabinetOpen?.();
    this.sound?.playPlugSuccess?.();
    if (this.suppliesCloset) {
      this.particles?.spawnSparks?.(
        this.suppliesCloset.x + this.suppliesCloset.width / 2,
        this.suppliesCloset.y + this.suppliesCloset.height / 2,
        35,
        '#00ff9d'
      );
    }
    this.showTemporaryToast('↩️ GEAR RETURNED TO SUPPLIES CLOSET // FULL MOVEMENT SPEED RESTORED!', '✅');
    this.updateBuffDisplay?.();
    this.updateSuppliesModalUI?.();
    this.updateBossHUD?.();
    this.updateObjectiveUI?.();
    return true;
  }

  buyMedkitFromCloset() {
    const cost = CONFIG.SUPPLIES?.MEDKIT_COST ?? 300;
    if (this.player.hp >= this.player.maxHp) {
      this.sound?.playTerminalFail?.();
      this.showTemporaryToast('🩺 INTEGRITY ALREADY AT 100% MAX HP!', '🩺');
      return false;
    }
    if (this.credits < cost) {
      this.sound?.playTerminalFail?.();
      this.showTemporaryToast(`❌ INSUFFICIENT FUNDS FOR MEDKIT (NEED ${cost} ⚡, HAVE ${this.credits} ⚡)`, '🩺');
      return false;
    }
    this.addCredits(-cost);
    this.player.hp = this.player.maxHp;
    this.updatePlayerHealthUI();
    this.sound?.playMedkitHeal?.();
    this.particles.spawnSparks(this.player.x, this.player.y, 45, '#00ff9d');
    this.particles.spawnSparks(this.player.x, this.player.y, 25, '#ffffff');
    this.showTemporaryToast(`🩺 TRAUMA MEDKIT APPLIED! INTEGRITY FULLY RESTORED (${this.player.maxHp}/${this.player.maxHp} HP)!`, '🩺');
    if (this.isSuppliesModalOpen) this.updateSuppliesModalUI();
    return true;
  }

  updateSuppliesModalUI() {
    const disp = document.getElementById('supplies-credits-display');
    if (disp) disp.textContent = this.credits;

    const createExtinguisherCard = () => {
      const card = document.createElement('div');
      card.className = 'shop-card';
      const isEquipped = Boolean(this.hasFireExtinguisher || this.hasCryoCanister);
      card.innerHTML = `
        <div class="card-icon">🧯</div>
        <div class="card-info">
          <div class="card-name">Class-C Industrial Fire Extinguisher <span style="font-size: 0.68rem; color: #ff5500;">[DEFCON 1 SUPPRESSION]</span></div>
          <div class="card-desc">Pressurized chemical CO2 foam (-30% move speed while carried). Hold [E] near the Overheat Daemon or burning server racks to extinguish flames! Return to closet or press [Q] when done.</div>
        </div>
        <button type="button" class="btn-buy" id="btn-retrieve-extinguisher" style="background: ${isEquipped ? 'linear-gradient(135deg, #059669, #10b981)' : 'linear-gradient(135deg, #ea580c, #ff5500)'}; color: #fff; font-weight: 700;">
          ${isEquipped ? '↩️ RETURN TO CLOSET' : 'FREE RETRIEVE'}
        </button>`;
      card.querySelector('#btn-retrieve-extinguisher')?.addEventListener('click', () => {
        if (this.hasFireExtinguisher || this.hasCryoCanister) {
          this.returnClosetGear();
          this.closeSuppliesModal();
          return;
        }
        this.hasFireExtinguisher = true;
        this.hasCryoCanister = true;
        this.syncClosetGearSpeedPenalty();
        this.sound.playCabinetOpen();
        this.showTemporaryToast('🧯 FIRE EXTINGUISHER EQUIPPED (-30% SPEED)! HOLD [E] NEAR DAEMON/FIRE OR RETURN TO CLOSET!', '🧯');
        this.updateBuffDisplay();
        this.closeSuppliesModal();
      });
      return card;
    };

    const createRackRopeCard = () => {
      const card = document.createElement('div');
      card.className = 'shop-card';
      const isEquipped = this.activeCable instanceof RackRestraintRope;
      card.innerHTML = `
        <div class="card-icon">🪢</div>
        <div class="card-info">
          <div class="card-name">Heavy Execution Rope <span style="font-size: 0.68rem; color: #22c55e;">[CORRUPTED FILE PURGE]</span></div>
          <div class="card-desc">Heavy braided restraint rope (-30% move speed while carried). Loop 1 full circle around a Corrupted File server rack to execute and purge it!</div>
        </div>
        <button type="button" class="btn-buy" id="btn-retrieve-rack-rope" style="background: ${isEquipped ? 'linear-gradient(135deg, #059669, #10b981)' : 'linear-gradient(135deg, #16a34a, #22c55e)'}; color: #fff; font-weight: 700;">
          ${isEquipped ? '↩️ RETURN TO CLOSET' : 'FREE RETRIEVE'}
        </button>`;
      card.querySelector('#btn-retrieve-rack-rope')?.addEventListener('click', () => {
        if (this.activeCable instanceof RackRestraintRope) {
          this.returnClosetGear();
          this.closeSuppliesModal();
          return;
        }
        if (this.activeCable) this.dropActiveCable(true);
        const targetRack = this.racks.find(r => r.isFailing && !r.isDestroyed && r.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE) || null;
        this.activeCable = new RackRestraintRope(this.suppliesCloset, targetRack);
        this.syncClosetGearSpeedPenalty();
        this.sound.playCabinetOpen();
        this.sound.playGrab();
        this.particles.spawnSparks(this.suppliesCloset.x + this.suppliesCloset.width / 2, this.suppliesCloset.y + this.suppliesCloset.height / 2, 40, '#22c55e');
        this.showTemporaryToast('🪢 HEAVY EXECUTION ROPE EQUIPPED (-30% SPEED)! CIRCLE CORRUPTED SERVER TO EXECUTE IT!', '🪢');
        this.updateBuffDisplay();
        this.closeSuppliesModal();
      });
      return card;
    };

    const createMedkitCard = () => {
      const cost = CONFIG.SUPPLIES?.MEDKIT_COST ?? 300;
      const isFull = this.player.hp >= this.player.maxHp;
      const canAfford = this.credits >= cost && !isFull;
      const card = document.createElement('div');
      card.className = 'shop-card';
      card.innerHTML = `
        <div class="card-icon">🩺</div>
        <div class="card-info">
          <div class="card-name">Emergency Trauma Medkit <span style="font-size: 0.68rem; color: #00ff9d;">[FULL HEAL]</span></div>
          <div class="card-desc">Field medical & chassis repair kit. Instantly restores operator integrity to 100% (${this.player.maxHp}/${this.player.maxHp} HP). Current: ${Math.ceil(this.player.hp)} HP.</div>
        </div>
        <button type="button" class="btn-buy" id="btn-buy-medkit" style="background: ${canAfford ? 'linear-gradient(135deg, #059669, #00ff9d)' : '#334155'}; color: ${canAfford ? '#000' : '#94a3b8'}; font-weight: 700; ${canAfford ? '' : 'cursor: not-allowed; opacity: 0.78;'}">
          ${isFull ? '✓ FULL HEALTH' : `BUY MEDKIT (${cost} ⚡)`}
        </button>`;
      card.querySelector('#btn-buy-medkit')?.addEventListener('click', () => {
        this.buyMedkitFromCloset();
      });
      return card;
    };

    // Active Supplies Closet Gear Grid (Always shows Heavy Rope, Fire Extinguisher, Medkit + Emergency Kinetic Cannon Charges when any boss is active)
    const gearGrid = document.getElementById('supplies-boss-gear-grid');
    if (!gearGrid) return;
    gearGrid.innerHTML = '';

    const boss = this.activeBoss || this.bugBoss;
    const isBossAlive = Boolean(boss && boss.isAlive);

    // 1. Heavy Rope Card (unified for BugBoss, Boss 4 Phase 3, Corrupted File racks, and general carry)
    const createHeavyRopeCard = () => {
      const card = document.createElement('div');
      card.className = 'shop-card';
      const isBoss4 = isBossAlive && boss instanceof CorruptedFileBoss;
      const isBoss4Locked = isBoss4 && boss.phase !== 'ROPE_WRAP' && !this.racks.some(r => r.isFailing && !r.isDestroyed && r.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE);
      const isEquipped = (this.activeCable instanceof RestraintRope) || (this.activeCable instanceof RackRestraintRope) || (this.activeCable instanceof ContainmentWire);

      let badge = '[RESTRAINT & EXECUTION]';
      let desc = 'Heavy braided restraint rope (-30% move speed while carried). Loop around the Bug Boss, CORRUPT_SYS.EXE (Phase 3), or Corrupted File server racks to execute them!';
      if (isBossAlive && boss instanceof BugBoss) {
        badge = '[BUG BOSS RESTRAINT]';
        desc = `Heavy reinforced nylon tether (-30% move speed while carried). Loop around Bug Boss ${boss.maxWraps} times (CW or CCW) to crush its chassis.`;
      } else if (isBoss4) {
        badge = `[CORRUPT_SYS.EXE ${boss.phase === 'ROPE_WRAP' ? 'PHASE 3' : 'LOCKED'}]`;
        desc = boss.phase === 'ROPE_WRAP'
          ? `Admin permission verified! Retrieve heavy rope (-30% move speed) and wrap around CORRUPT_SYS.EXE ${boss.maxWraps} times to execute it!`
          : `Complete Phase 1 (10s terminal [E] hold) & Phase 2 (5 Admin PINs) before wrapping CORRUPT_SYS.EXE (Current: ${boss.phase}). Still works on Corrupted File server racks!`;
      }

      card.innerHTML = `
        <div class="card-icon">🪢</div>
        <div class="card-info">
          <div class="card-name">Heavy Rope <span style="font-size: 0.68rem; color: #f59e0b;">${badge}</span></div>
          <div class="card-desc">${desc}</div>
        </div>
        <button type="button" class="btn-buy" id="btn-retrieve-rope" style="background: ${isEquipped ? 'linear-gradient(135deg, #059669, #10b981)' : (isBoss4Locked ? '#334155' : 'linear-gradient(135deg, #d97706, #f59e0b)')}; color: ${isBoss4Locked ? '#94a3b8' : '#fff'}; font-weight: 700;">
          ${isEquipped ? '↩️ RETURN TO CLOSET' : (isBoss4Locked ? '🔒 NEED ADMIN PERMISSION' : 'EQUIP ROPE')}
        </button>`;
      card.querySelector('#btn-retrieve-rope')?.addEventListener('click', () => {
        if (isEquipped) {
          this.returnClosetGear();
          this.closeSuppliesModal();
          return;
        }
        if (isBoss4Locked) {
          this.sound.playTerminalFail();
          this.showTemporaryToast('🔒 COMPLETE PHASE 1 (10s TERMINAL HOLD) & PHASE 2 (5 ADMIN PINS) FIRST!', '🔒');
          return;
        }
        if (this.activeCable) this.dropActiveCable(true);
        if (isBossAlive && (boss instanceof BugBoss || (boss instanceof CorruptedFileBoss && boss.phase === 'ROPE_WRAP'))) {
          this.activeCable = new RestraintRope(this.suppliesCloset, boss);
          this.showTemporaryToast(`🪢 HEAVY ROPE EQUIPPED (-30% SPEED)! WRAP ${boss.name} ${boss.maxWraps} TIMES!`, '🪢');
        } else if (isBossAlive && !(boss instanceof ThermalGolemBoss) && !(boss instanceof GlitchedSpriteBoss) && !(boss instanceof TrojanHorseBoss) && !(boss instanceof CorruptedFileBoss)) {
          this.activeCable = new ContainmentWire(this.suppliesCloset, boss);
          this.showTemporaryToast(`👑 ${boss.restraintName || 'HEAVY ROPE'} EQUIPPED (-30% SPEED)!`, '👑');
        } else {
          const targetRack = this.racks.find(r => r.isFailing && !r.isDestroyed && r.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE) || null;
          this.activeCable = new RackRestraintRope(this.suppliesCloset, targetRack);
          this.showTemporaryToast('🪢 HEAVY ROPE EQUIPPED (-30% SPEED)! CIRCLE A CORRUPTED SERVER TO EXECUTE IT!', '🪢');
        }
        this.syncClosetGearSpeedPenalty();
        this.sound.playCabinetOpen();
        this.sound.playGrab();
        this.particles.spawnSparks(this.suppliesCloset.x + this.suppliesCloset.width / 2, this.suppliesCloset.y + this.suppliesCloset.height / 2, 45, '#f59e0b');
        this.updateObjectiveUI();
        this.updateBossHUD();
        this.updateBuffDisplay();
        this.closeSuppliesModal();
      });
      return card;
    };

    // 2. Emergency Kinetic Cannon Charges Card (shown whenever ANY boss is active!)
    const createEmergencyCannonCard = () => {
      const card = document.createElement('div');
      card.className = 'shop-card';
      const isCooling = (this.emergencyCannonCooldown || 0) > 0;
      const secs = Math.ceil(this.emergencyCannonCooldown || 0);
      const bossHint = (boss instanceof GlitchedSpriteBoss)
        ? `Arm with [F] and ram into the Glitched Sprite! (${boss.hitsTaken}/${boss.hitsRequired} hits landed)`
        : `Arm with [F] and ram into ${boss.name || 'the Boss'} to STUN it for 5 seconds!`;
      card.innerHTML = `
        <div class="card-icon">🎯</div>
        <div class="card-info">
          <div class="card-name">Emergency Kinetic Cannon Charge <span style="font-size: 0.68rem; color: #00f3ff;">[BOSS EMERGENCY RESERVE]</span></div>
          <div class="card-desc">High-density kinetic propulsion charge from emergency reserve (1 charge every 30s). ${bossHint}</div>
        </div>
        <button type="button" class="btn-buy" id="btn-retrieve-cannon" style="background: ${isCooling ? '#334155' : 'linear-gradient(135deg, #0284c7, #00f3ff)'}; color: ${isCooling ? '#94a3b8' : '#000'}; font-weight: 700; ${isCooling ? 'cursor: not-allowed; opacity: 0.8;' : ''}">
          ${isCooling ? `⏳ RECHARGING (${secs}s)` : 'FREE RETRIEVE (+1 CHARGE)'}
        </button>`;
      card.querySelector('#btn-retrieve-cannon')?.addEventListener('click', () => {
        if (this.emergencyCannonCooldown > 0) {
          const s = Math.ceil(this.emergencyCannonCooldown);
          this.sound.playTerminalFail();
          this.showTemporaryToast(`⏳ EMERGENCY AMMO DISPENSER RECHARGING: ${s}s REMAINING!`, '⏳');
          return;
        }
        this.cannonCharges = (this.cannonCharges || 0) + 1;
        this.emergencyCannonCooldown = CONFIG.CANNON.EMERGENCY_COOLDOWN ?? 30.0;
        this.sound.playCabinetOpen();
        this.sound.playPowerup();
        this.particles.spawnSparks(this.suppliesCloset.x + this.suppliesCloset.width / 2, this.suppliesCloset.y + this.suppliesCloset.height / 2, 45, '#00f3ff');
        this.showTemporaryToast(`🎯 EMERGENCY CANNON CHARGE RETRIEVED! (${this.cannonCharges} ARMED) // NEXT AVAILABLE IN 30s!`, '🎯');
        this.updateBuffDisplay();
        this.updateSuppliesModalUI();
        this.updateBossHUD();
      });
      return card;
    };

    // Always render the 3 core closet boxes: Heavy Rope, Fire Extinguisher, Medkit
    gearGrid.appendChild(createHeavyRopeCard());
    gearGrid.appendChild(createExtinguisherCard());
    gearGrid.appendChild(createMedkitCard());

    // Whenever ANY boss is out, also show Emergency Kinetic Cannon Charges!
    if (isBossAlive) {
      gearGrid.appendChild(createEmergencyCannonCard());

      // Plus Tactical Firewall Emitter when Trojan Horse Boss is active
      if (boss instanceof TrojanHorseBoss) {
        const card = document.createElement('div');
        card.className = 'shop-card';
        const isCooling = (this.firewallCooldown || 0) > 0;
        const secs = Math.ceil(this.firewallCooldown || 0);
        card.innerHTML = `
          <div class="card-icon">🔥</div>
          <div class="card-info">
            <div class="card-name">Tactical Firewall Emitter <span style="font-size: 0.68rem; color: #ef4444;">[DEFCON 1 COUNTER-CHARGE]</span></div>
            <div class="card-desc">Press [R] to freeze time and place a literal wall of fire (ignites any racks it touches!). Block the Trojan Horse's charge 3 times to incinerate it! (${boss.hitsTaken}/${boss.hitsRequired} blocks)</div>
          </div>
          <button type="button" class="btn-buy" id="btn-retrieve-firewall" style="background: ${isCooling ? '#334155' : 'linear-gradient(135deg, #dc2626, #ff5500)'}; color: ${isCooling ? '#94a3b8' : '#fff'}; font-weight: 700; ${isCooling ? 'cursor: not-allowed; opacity: 0.8;' : ''}">
            ${isCooling ? `⏳ RECHARGING (${secs}s)` : `FREE RETRIEVE (+1 FIREWALL)`}
          </button>`;
        gearGrid.appendChild(card);
        card.querySelector('#btn-retrieve-firewall')?.addEventListener('click', () => {
          if ((this.firewallCooldown || 0) > 0) {
            this.sound.playTerminalFail();
            this.showTemporaryToast(`⏳ FIREWALL DISPENSER RECHARGING: ${Math.ceil(this.firewallCooldown)}s REMAINING!`, '⏳');
            return;
          }
          this.firewallCharges = Math.min(2, (this.firewallCharges || 0) + 1);
          this.firewallCooldown = CONFIG.SUPPLIES?.FIREWALL_COOLDOWN ?? 8.0;
          this.sound.playCabinetOpen();
          this.sound.playFirewallDeploy();
          this.particles.spawnSparks(this.suppliesCloset.x + this.suppliesCloset.width / 2, this.suppliesCloset.y + this.suppliesCloset.height / 2, 45, '#ff5500');
          this.showTemporaryToast(`🔥 FIREWALL CHARGE EQUIPPED (${this.firewallCharges} ARMED)! PRESS [R] TO FREEZE TIME & PLACE WALL!`, '🔥');
          this.updateBuffDisplay();
          this.updateBossHUD();
          this.closeSuppliesModal();
        });
      }
    }
  }

  calculateSynergies() {
    const driftCount = (this.energyDrinkPurchases > 0 ? 1 : 0) +
      (this.magnetPurchases > 0 ? 1 : 0) +
      (this.player.hasNitrous ? 1 : 0) +
      (this.player.hasSlalomSprings ? 1 : 0) +
      (this.player.hasTeflonSkids ? 1 : 0) +
      (this.player.hasPhaseDash ? 1 : 0);

    const combatCount = (this.cannonCharges > 1 ? 1 : 0) +
      (this.player.hasSpikedBumper ? 1 : 0) +
      (this.player.hasEmpShockwave ? 1 : 0) +
      (this.player.defibrillatorCharges > 0 ? 1 : 0) +
      (this.player.hasCryoShield ? 1 : 0);

    const netopsCount = (this.player.hasSuperReel ? 1 : 0) +
      (this.player.hasHexDecoder ? 1 : 0) +
      (this.player.hasPatchDrone ? 1 : 0) +
      (this.hasYieldBonds ? 1 : 0) +
      (this.hasPortableTerminal ? 1 : 0);

    this.activeSynergies.drift = driftCount >= 4 ? 3 : (driftCount >= 3 ? 2 : (driftCount >= 2 ? 1 : 0));
    this.activeSynergies.combat = combatCount >= 4 ? 3 : (combatCount >= 3 ? 2 : (combatCount >= 2 ? 1 : 0));
    this.activeSynergies.netops = netopsCount >= 4 ? 3 : (netopsCount >= 3 ? 2 : (netopsCount >= 2 ? 1 : 0));

    const parts = [];
    if (this.activeSynergies.drift > 0) {
      const tier = this.activeSynergies.drift === 3 ? 'GOLD (Sonic Velocity)' : (this.activeSynergies.drift === 2 ? 'SILVER (Drift King)' : 'BRONZE (Aisle Runner)');
      parts.push(`🏎️ DRIFT: ${tier}`);
    }
    if (this.activeSynergies.combat > 0) {
      const tier = this.activeSynergies.combat === 3 ? 'GOLD (Juggernaut)' : (this.activeSynergies.combat === 2 ? 'SILVER (Enforcer)' : 'BRONZE (Riot Guard)');
      parts.push(`🛡️ COMBAT: ${tier}`);
    }
    if (this.activeSynergies.netops > 0) {
      const tier = this.activeSynergies.netops === 3 ? 'GOLD (CIO Master)' : (this.activeSynergies.netops === 2 ? 'SILVER (Senior NetOps)' : 'BRONZE (Certified Admin)');
      parts.push(`⚡ NETOPS: ${tier}`);
    }

    if (this.shopSynergyText) {
      this.shopSynergyText.innerHTML = parts.length > 0
        ? parts.join(' &nbsp;|&nbsp; ')
        : 'Equip 2+ items of the same hardware category to activate powerful build bonuses!';
    }
  }

  updateShopButtons() {
    const maxEnergy = 3 + (this.powerupMaxLimitBonus || 0);
    const maxCannon = 3 + (this.powerupMaxLimitBonus || 0);
    const maxDefib = 2 + (this.powerupMaxLimitBonus || 0);

    const energyCost = 150 + (this.energyDrinkPurchases || 0) * 50;
    const magnetCost = 150 + (this.magnetPurchases || 0) * 50;
    const cannonCost = CONFIG.CANNON.COST ?? 150;
    const replacementCost = CONFIG.ERRORS.REPLACEMENT_COST ?? 1000;

    const btnEnergy = document.getElementById('btn-buy-energy_drink');
    if (btnEnergy) {
      btnEnergy.dataset.cost = energyCost;
      if ((this.energyDrinkPurchases || 0) >= maxEnergy) {
        btnEnergy.textContent = `MAXED OUT (${this.energyDrinkPurchases}/${maxEnergy})`;
        btnEnergy.disabled = true;
      } else {
        btnEnergy.textContent = `${energyCost} ⚡ BUY (${this.energyDrinkPurchases || 0}/${maxEnergy})`;
        btnEnergy.disabled = this.credits < energyCost;
      }
    }
    const descEnergy = document.getElementById('shop-desc-energy_drink');
    if (descEnergy) {
      const topSpeed = (CONFIG.SPEED ?? 650) + (this.player.permanentSpeedBonus || 0);
      descEnergy.textContent = `Permanently boosts top sliding speed by +35 px/s (Purchased: ${this.energyDrinkPurchases || 0}/${maxEnergy} | Top Speed: ${topSpeed} px/s)`;
    }

    const btnCannon = document.getElementById('btn-buy-cannon');
    if (btnCannon) {
      btnCannon.dataset.cost = cannonCost;
      if ((this.cannonCharges || 0) >= maxCannon) {
        btnCannon.textContent = `MAXED OUT (${this.cannonCharges}/${maxCannon})`;
        btnCannon.disabled = true;
      } else {
        btnCannon.textContent = `${cannonCost} ⚡ BUY (${this.cannonCharges}/${maxCannon} ARMED)`;
        btnCannon.disabled = this.credits < cannonCost;
      }
    }

    const maxReach = 5 + (this.powerupMaxLimitBonus || 0);
    const reachCost = 150 + (this.reachExtenderPurchases || 0) * 50;
    const btnReach = document.getElementById('btn-buy-reach_extender');
    if (btnReach) {
      btnReach.dataset.cost = reachCost;
      if ((this.reachExtenderPurchases || 0) >= maxReach) {
        btnReach.textContent = `MAXED OUT (${this.reachExtenderPurchases}/${maxReach})`;
        btnReach.disabled = true;
      } else {
        btnReach.textContent = `${reachCost} ⚡ BUY (${this.reachExtenderPurchases || 0}/${maxReach})`;
        btnReach.disabled = this.credits < reachCost;
      }
    }
    const descReach = document.getElementById('shop-desc-reach_extender');
    if (descReach) {
      const totalReach = 95 + (this.player.permanentReachBonus || 0);
      descReach.textContent = `Permanently extends wire pickup & PIN scan reach by +25 px per purchase (Purchased: ${this.reachExtenderPurchases || 0}/${maxReach} | Reach: ${totalReach}px)`;
    }

    const btnReplacement = document.getElementById('btn-buy-replacement_chassis');
    if (btnReplacement) {
      btnReplacement.dataset.cost = replacementCost;
      btnReplacement.textContent = `${replacementCost} ⚡ BUY`;
      btnReplacement.disabled = this.credits < replacementCost;
    }

    // Dynamic state for all other hardware items
    document.querySelectorAll('.btn-buy[data-item]').forEach(btn => {
      const item = btn.dataset.item;
      const cost = parseInt(btn.dataset.cost, 10);
      if (item === 'energy_drink' || item === 'magnet' || item === 'cannon' || item === 'reach_extender' || item === 'replacement_chassis') return;

      const card = btn.closest('.shop-card');

      // Prototype items clearance lock check
      if (item === 'cryo_shield' || item === 'phase_dash') {
        if (this.shopClearanceLevel === 0) {
          if (card) card.classList.add('is-prototype-locked');
          btn.textContent = '🔒 CLEARANCE REQ';
          btn.disabled = true;
          return;
        } else {
          if (card) card.classList.remove('is-prototype-locked');
        }
      }

      const isOwned = (item === 'nitrous' && this.player.hasNitrous) ||
        (item === 'slalom_springs' && this.player.hasSlalomSprings) ||
        (item === 'teflon_skids' && this.player.hasTeflonSkids) ||
        (item === 'spiked_bumper' && this.player.hasSpikedBumper) ||
        (item === 'emp_shockwave' && this.player.hasEmpShockwave) ||
        (item === 'super_reel' && this.player.hasSuperReel) ||
        (item === 'hex_decoder' && this.player.hasHexDecoder) ||
        (item === 'patch_drone' && this.player.hasPatchDrone) ||
        (item === 'yield_bonds' && this.hasYieldBonds) ||
        (item === 'cryo_shield' && this.player.hasCryoShield) ||
        (item === 'phase_dash' && this.player.hasPhaseDash);

      if (isOwned) {
        btn.textContent = '✓ INSTALLED';
        btn.disabled = true;
      } else if (item === 'defibrillator') {
        const curDefib = this.player.defibrillatorCharges || 0;
        if (curDefib >= maxDefib) {
          btn.textContent = `MAXED OUT (${curDefib}/${maxDefib})`;
          btn.disabled = true;
        } else {
          btn.textContent = `${cost} ⚡ BUY (${curDefib}/${maxDefib} CHARGES)`;
          btn.disabled = this.credits < cost;
        }
      } else {
        btn.textContent = `${cost} ⚡ BUY`;
        btn.disabled = this.credits < cost;
      }
    });
  }

  buyItem(itemType, cost) {
    if (this.interactiveTutorial?.isActive && !this.interactiveTutorial.isFeatureAllowed('shop')) {
      this.sound.playTerminalFail();
      this.showTemporaryToast('🔒 IT SUPPLY DEPOT LOCKED — Unlocked in Lesson 9!', '🛒');
      return;
    }

    if (this.credits < cost) {
      this.sound.playTerminalFail();
      this.showTemporaryToast(`❌ INSUFFICIENT FUNDS (NEED ${cost} ⚡, CURRENT: ${this.credits} ⚡)`);
      return;
    }

    if (this.interactiveTutorial?.isActive) {
      this.interactiveTutorial.hasPurchasedShopItem = true;
    }

    if (itemType === 'replacement_chassis') {
      const destroyedRack = this.racks.find(r => r.isDestroyed);
      if (!destroyedRack) {
        this.showTemporaryToast('⚠️ NO EXPLODED RACKS CURRENTLY NEED REPLACEMENT (FUNDS SAVED)');
        return;
      }
      this.addCredits(-cost);
      this.sound.playPlugSuccess();
      destroyedRack.rebuild();
      this.particles.spawnSparks(destroyedRack.x + destroyedRack.width / 2, destroyedRack.y + destroyedRack.height / 2, 45, '#00ff9d');
      this.showTemporaryToast(`🏗️ HOT-SWAP CHASSIS DEPLOYED TO ${destroyedRack.id}! UPTIME RESTORED!`);
      this.updateShopButtons();
      this.updateObjectiveUI();
      return;
    }

    if (itemType === 'energy_drink') {
      const maxEnergy = 3 + (this.powerupMaxLimitBonus || 0);
      if ((this.energyDrinkPurchases || 0) >= maxEnergy) {
        this.sound.playTerminalFail?.();
        this.showTemporaryToast(`⚠️ ENERGY DRINKS AT MAX CAPACITY (${maxEnergy}/${maxEnergy}) — EXPAND CAP VIA BOSS APEX REWARD!`);
        return;
      }
      this.addCredits(-cost);
      this.energyDrinkPurchases = (this.energyDrinkPurchases || 0) + 1;
      this.player.permanentSpeedBonus = (this.player.permanentSpeedBonus || 0) + 35;
      this.sound.playBuy();
      this.sound.playPowerup();
      this.particles.spawnSparks(this.player.x, this.player.y, 30, '#ffaa00');
      const topSpeed = (CONFIG.SPEED ?? 650) + this.player.permanentSpeedBonus;
      const nextCost = 150 + this.energyDrinkPurchases * 50;
      this.showTemporaryToast(`🥤 ENERGY DRINK CONSUMED! (${this.energyDrinkPurchases}/${maxEnergy}) TOP SPEED: ${topSpeed} px/s`);
      this.calculateSynergies();
      this.updateShopButtons();
      this.updateCreditsUI();
      this.updateBuffDisplay();
      return;
    }

    if (itemType === 'reach_extender') {
      const maxReach = 5 + (this.powerupMaxLimitBonus || 0);
      if ((this.reachExtenderPurchases || 0) >= maxReach) {
        this.sound.playTerminalFail?.();
        this.showTemporaryToast(`⚠️ TELESCOPIC REACH ARM AT MAX CAPACITY (${maxReach}/${maxReach}) — EXPAND CAP VIA BOSS APEX REWARD!`);
        return;
      }
      const actualCost = 150 + (this.reachExtenderPurchases || 0) * 50;
      if (this.credits < actualCost) {
        this.sound.playTerminalFail?.();
        this.showTemporaryToast(`❌ INSUFFICIENT FUNDS (NEED ${actualCost} ⚡, CURRENT: ${this.credits} ⚡)`);
        return;
      }
      this.addCredits(-actualCost);
      this.reachExtenderPurchases = (this.reachExtenderPurchases || 0) + 1;
      this.player.permanentReachBonus = (this.player.permanentReachBonus || 0) + 25;
      this.sound.playBuy();
      this.sound.playPowerup();
      this.particles.spawnSparks(this.player.x, this.player.y, 30, '#00ff9d');
      const totalReach = 95 + this.player.permanentReachBonus;
      this.showTemporaryToast(`🦾 TELESCOPIC REACH ARM UPGRADED! (${this.reachExtenderPurchases}/${maxReach}) WIRE & SCAN REACH: ${totalReach}px (+${this.player.permanentReachBonus}px)`, '🦾');
      this.calculateSynergies();
      this.updateShopButtons();
      this.updateCreditsUI();
      this.updateBuffDisplay();
      return;
    }

    if (itemType === 'cannon') {
      const maxCannon = 3 + (this.powerupMaxLimitBonus || 0);
      if ((this.cannonCharges || 0) >= maxCannon) {
        this.sound.playTerminalFail?.();
        this.showTemporaryToast(`⚠️ KINETIC CANNON AT MAX CAPACITY (${maxCannon}/${maxCannon}) — EXPAND CAP VIA BOSS APEX REWARD!`);
        return;
      }
      this.addCredits(-cost);
      this.cannonCharges = (this.cannonCharges || 0) + 1;
      this.sound.playBuy();
      this.sound.playPowerup();
      this.particles.spawnSparks(this.player.x, this.player.y, 30, '#00f3ff');
      this.showTemporaryToast(`🎯 KINETIC CANNON CHARGE ACQUIRED! (${this.cannonCharges}/${maxCannon}) // PRESS [F] TO ARM`);
      this.calculateSynergies();
      this.updateShopButtons();
      this.updateCreditsUI();
      this.updateBuffDisplay();
      return;
    }

    if (itemType === 'cryo_shield') {
      if (this.shopClearanceLevel === 0) {
        this.sound.playTerminalFail?.();
        this.showTemporaryToast(`🔒 CRYO DEFLECTOR SHIELD IS LOCKED — DEFEAT A MAIN BOSS & SELECT SHOP CLEARANCE!`);
        return;
      }
      if (this.player.hasCryoShield) {
        this.showTemporaryToast(`✓ CRYO DEFLECTOR SHIELD IS ALREADY INSTALLED!`);
        return;
      }
      this.addCredits(-cost);
      this.player.hasCryoShield = true;
      this.player.cryoShieldCooldown = 0;
      this.sound.playBuy();
      this.sound.playPowerup();
      this.particles.spawnSparks(this.player.x, this.player.y, 35, '#00f3ff');
      this.showTemporaryToast(`🛡️ CRYO DEFLECTOR SHIELD INSTALLED! ABSORBS 1 FATAL DAMAGE HIT EVERY 45s!`);
      this.calculateSynergies();
      this.updateShopButtons();
      this.updateCreditsUI();
      this.updateBuffDisplay();
      return;
    }

    if (itemType === 'phase_dash') {
      if (this.shopClearanceLevel === 0) {
        this.sound.playTerminalFail?.();
        this.showTemporaryToast(`🔒 PHASE DASH MODULE IS LOCKED — DEFEAT A MAIN BOSS & SELECT SHOP CLEARANCE!`);
        return;
      }
      if (this.player.hasPhaseDash) {
        this.showTemporaryToast(`✓ PHASE DASH MODULE IS ALREADY INSTALLED!`);
        return;
      }
      this.addCredits(-cost);
      this.player.hasPhaseDash = true;
      this.sound.playBuy();
      this.sound.playPowerup();
      this.particles.spawnSparks(this.player.x, this.player.y, 35, '#a855f7');
      this.showTemporaryToast(`⚡ PHASE DASH MODULE INSTALLED! PRESS [SHIFT] TO PHASE DASH THROUGH OBSTACLES!`);
      this.calculateSynergies();
      this.updateShopButtons();
      this.updateCreditsUI();
      this.updateBuffDisplay();
      return;
    }

    // New Build Items:
    if (itemType === 'nitrous') {
      this.addCredits(-cost);
      this.player.hasNitrous = true;
      this.sound.playBuy();
      this.sound.playPowerup();
      this.particles.spawnSparks(this.player.x, this.player.y, 30, '#00f3ff');
      this.showTemporaryToast(`🚀 NITROUS AFTERBURNERS INSTALLED! PRESS [SHIFT] FOR A 3.0s ROCKET BOOST!`);
      this.calculateSynergies();
      this.updateShopButtons();
      this.updateCreditsUI();
      this.updateBuffDisplay();
      return;
    }

    if (itemType === 'slalom_springs') {
      this.addCredits(-cost);
      this.player.hasSlalomSprings = true;
      this.sound.playBuy();
      this.sound.playPowerup();
      this.particles.spawnSparks(this.player.x, this.player.y, 30, '#00ff9d');
      this.showTemporaryToast(`🌀 SLALOM SPRINGS INSTALLED! BOUNCING OFF RACKS NOW ACCELERATES VELOCITY (+25%)!`);
      this.calculateSynergies();
      this.updateShopButtons();
      this.updateCreditsUI();
      this.updateBuffDisplay();
      return;
    }

    if (itemType === 'teflon_skids') {
      this.addCredits(-cost);
      this.player.hasTeflonSkids = true;
      this.sound.playBuy();
      this.sound.playPowerup();
      this.particles.spawnSparks(this.player.x, this.player.y, 30, '#a855f7');
      this.showTemporaryToast(`⛸️ TEFLON SKIDS INSTALLED! FRICTIONLESS LATERAL SLIDES UNLOCKED!`);
      this.calculateSynergies();
      this.updateShopButtons();
      this.updateCreditsUI();
      this.updateBuffDisplay();
      return;
    }

    if (itemType === 'spiked_bumper') {
      this.addCredits(-cost);
      this.player.hasSpikedBumper = true;
      this.player.maxHp += 50;
      this.player.hp += 50;
      this.sound.playBuy();
      this.sound.playPowerup();
      this.particles.spawnSparks(this.player.x, this.player.y, 35, '#ff2a55');
      this.updatePlayerHealthUI();
      this.showTemporaryToast(`🛡️ SPIKED BUMPER INSTALLED! SQUASH RADIUS +80% & MAX HP +50!`);
      this.calculateSynergies();
      this.updateShopButtons();
      this.updateCreditsUI();
      this.updateBuffDisplay();
      return;
    }

    if (itemType === 'emp_shockwave') {
      this.addCredits(-cost);
      this.player.hasEmpShockwave = true;
      this.sound.playBuy();
      this.sound.playPowerup();
      this.particles.spawnSparks(this.player.x, this.player.y, 35, '#00f3ff');
      this.showTemporaryToast(`⚡ EMP PULSE CAPACITOR INSTALLED! PRESS [V] TO UNLEASH 400px ELECTRO-PULSE!`);
      this.calculateSynergies();
      this.updateShopButtons();
      this.updateCreditsUI();
      this.updateBuffDisplay();
      return;
    }

    if (itemType === 'defibrillator') {
      this.addCredits(-cost);
      this.player.defibrillatorCharges = (this.player.defibrillatorCharges || 0) + 1;
      this.sound.playBuy();
      this.sound.playPowerup();
      this.particles.spawnSparks(this.player.x, this.player.y, 35, '#ff2a55');
      this.showTemporaryToast(`💉 DEFIBRILLATOR CHARGE ARMED (TOTAL: ${this.player.defibrillatorCharges})! AUTO-REVIVES TO 100 HP!`);
      this.calculateSynergies();
      this.updateShopButtons();
      this.updateCreditsUI();
      this.updateBuffDisplay();
      return;
    }

    if (itemType === 'super_reel') {
      this.addCredits(-cost);
      this.player.hasSuperReel = true;
      this.sound.playBuy();
      this.sound.playPowerup();
      this.particles.spawnSparks(this.player.x, this.player.y, 30, '#00ff9d');
      this.showTemporaryToast(`🎣 SUPER REEL INSTALLED! ZERO CABLE DRAG & +120px MAGNETIC PORT SNAPPING!`);
      this.calculateSynergies();
      this.updateShopButtons();
      this.updateCreditsUI();
      this.updateBuffDisplay();
      return;
    }

    if (itemType === 'hex_decoder') {
      this.addCredits(-cost);
      this.player.hasHexDecoder = true;
      this.sound.playBuy();
      this.sound.playPowerup();
      this.particles.spawnSparks(this.player.x, this.player.y, 30, '#ffaa00');
      this.showTemporaryToast(`📶 HEX DECODER ONLINE! 180px PIN SCAN RADIUS & GREEN NOC KEYPAD HIGHLIGHTS!`);
      this.calculateSynergies();
      this.updateShopButtons();
      this.updateCreditsUI();
      this.updateBuffDisplay();
      return;
    }

    if (itemType === 'patch_drone') {
      this.addCredits(-cost);
      this.player.hasPatchDrone = true;
      this.patchDrone = new PatchDroneEntity(this.player);
      this.sound.playBuy();
      this.sound.playPowerup();
      this.particles.spawnSparks(this.player.x, this.player.y, 35, '#00f3ff');
      this.showTemporaryToast(`🛸 SENTRY PATCH DRONE DEPLOYED! ORBITS CART & ACCELERATES BREAKER REBOOTS!`);
      this.calculateSynergies();
      this.updateShopButtons();
      this.updateCreditsUI();
      this.updateBuffDisplay();
      return;
    }

    if (itemType === 'yield_bonds') {
      this.addCredits(-cost);
      this.hasYieldBonds = true;
      this.sound.playBuy();
      this.sound.playPowerup();
      this.particles.spawnSparks(this.player.x, this.player.y, 35, '#00ff9d');
      this.showTemporaryToast(`📈 HIGH-YIELD BONDS ACTIVE! +35 ⚡ DIVIDENDS PAID EVERY 30s WHEN UPTIME > 80%!`);
      this.calculateSynergies();
      this.updateShopButtons();
      this.updateCreditsUI();
      this.updateBuffDisplay();
      return;
    }
  }

  updateBuffDisplay() {
    if (!this.activeBuffsContainer) return;
    this.activeBuffsContainer.innerHTML = '';

    // Active Synergies Badges
    if (this.activeSynergies.drift > 0) {
      const dBadge = document.createElement('div');
      dBadge.className = 'buff-badge buff-synergy-drift';
      dBadge.innerHTML = `🏎️ DRIFT ${['BRONZE', 'SILVER', 'GOLD'][this.activeSynergies.drift - 1]}`;
      this.activeBuffsContainer.appendChild(dBadge);
    }
    if (this.activeSynergies.combat > 0) {
      const cBadge = document.createElement('div');
      cBadge.className = 'buff-badge buff-synergy-combat';
      cBadge.innerHTML = `🛡️ COMBAT ${['BRONZE', 'SILVER', 'GOLD'][this.activeSynergies.combat - 1]}`;
      this.activeBuffsContainer.appendChild(cBadge);
    }
    if (this.activeSynergies.netops > 0) {
      const nBadge = document.createElement('div');
      nBadge.className = 'buff-badge buff-synergy-netops';
      nBadge.innerHTML = `⚡ NETOPS ${['BRONZE', 'SILVER', 'GOLD'][this.activeSynergies.netops - 1]}`;
      this.activeBuffsContainer.appendChild(nBadge);
    }

    // Nitrous Afterburner Status
    if (this.player.hasNitrous) {
      const nBadge = document.createElement('div');
      nBadge.className = 'buff-badge buff-nitrous';
      if (this.player.nitrousTimer > 0) {
        nBadge.innerHTML = `🚀 NITROUS: ${this.player.nitrousTimer.toFixed(1)}s`;
      } else if (this.player.nitrousCooldown > 0) {
        nBadge.innerHTML = `🚀 NITROUS: ${this.player.nitrousCooldown.toFixed(1)}s`;
      } else {
        nBadge.innerHTML = `🚀 NITROUS READY [SHIFT]`;
      }
      this.activeBuffsContainer.appendChild(nBadge);
    }

    // Phase Dash Status
    if (this.player.hasPhaseDash) {
      const dBadge = document.createElement('div');
      dBadge.className = 'buff-badge buff-dash';
      if (this.player.dashCooldown > 0) {
        dBadge.innerHTML = `⚡ PHASE DASH: ${this.player.dashCooldown.toFixed(1)}s`;
      } else {
        dBadge.innerHTML = `⚡ PHASE DASH READY [SHIFT]`;
      }
      this.activeBuffsContainer.appendChild(dBadge);
    }

    // Cryo Deflector Shield Status
    if (this.player.hasCryoShield) {
      const sBadge = document.createElement('div');
      sBadge.className = 'buff-badge buff-shield';
      if (this.player.cryoShieldCooldown > 0) {
        sBadge.innerHTML = `🛡️ CRYO SHIELD: ${this.player.cryoShieldCooldown.toFixed(0)}s`;
      } else {
        sBadge.innerHTML = `🛡️ CRYO SHIELD ONLINE`;
      }
      this.activeBuffsContainer.appendChild(sBadge);
    }

    // EMP Shockwave Status
    if (this.player.hasEmpShockwave) {
      const eBadge = document.createElement('div');
      eBadge.className = 'buff-badge';
      eBadge.style.color = '#00f3ff';
      eBadge.style.borderColor = 'rgba(0, 243, 255, 0.4)';
      if (this.player.empCooldown > 0) {
        eBadge.innerHTML = `⚡ EMP PULSE: ${this.player.empCooldown.toFixed(0)}s`;
      } else {
        eBadge.innerHTML = `⚡ EMP PULSE READY [V]`;
      }
      this.activeBuffsContainer.appendChild(eBadge);
    }

    // Air hockey puck active glide timer
    if (this.cannonPuckTimer > 0) {
      const puckBadge = document.createElement('div');
      puckBadge.className = 'buff-badge buff-puck';
      puckBadge.innerHTML = `🏒 AIR HOCKEY PUCK: ${this.cannonPuckTimer.toFixed(1)}s`;
      this.activeBuffsContainer.appendChild(puckBadge);
    }

    // Kinetic Cannon Ready / Cooldown Badge
    if ((this.cannonCharges || 0) > 0 || (this.cannonCooldown || 0) > 0) {
      const cBadge = document.createElement('div');
      cBadge.className = 'buff-badge';
      cBadge.style.color = '#00f3ff';
      cBadge.style.borderColor = 'rgba(0, 243, 255, 0.4)';
      if ((this.cannonCooldown || 0) > 0) {
        cBadge.innerHTML = `🎯 CANNON: ${this.cannonCooldown.toFixed(1)}s`;
      } else {
        cBadge.innerHTML = `🎯 CANNON: ${this.cannonCharges} [F]`;
      }
      this.activeBuffsContainer.appendChild(cBadge);
    }

    // Fire Extinguisher Pressure & Heavy Closet Gear Slowdown Badge
    if (this.hasFireExtinguisher || this.hasCryoCanister) {
      const fBadge = document.createElement('div');
      fBadge.className = 'buff-badge';
      fBadge.style.color = '#ff5500';
      fBadge.style.borderColor = 'rgba(255, 85, 0, 0.4)';
      fBadge.innerHTML = `🧯 EXTINGUISHER: ${Math.round(this.extinguisherPressure ?? 100)}% [-30% SPD | Q: STOW]`;
      this.activeBuffsContainer.appendChild(fBadge);
    } else if (this.activeCable instanceof RestraintRope) {
      const rBadge = document.createElement('div');
      rBadge.className = 'buff-badge';
      rBadge.style.color = '#f59e0b';
      rBadge.style.borderColor = 'rgba(245, 158, 11, 0.45)';
      rBadge.innerHTML = `🪢 HEAVY ROPE [-30% SPD | Q: DROP]`;
      this.activeBuffsContainer.appendChild(rBadge);
    } else if (this.hasClosetGearEquipped()) {
      const gBadge = document.createElement('div');
      gBadge.className = 'buff-badge';
      gBadge.style.color = '#f59e0b';
      gBadge.style.borderColor = 'rgba(245, 158, 11, 0.4)';
      gBadge.innerHTML = `🏋️ HEAVY CLOSET GEAR [-30% SPD]`;
      this.activeBuffsContainer.appendChild(gBadge);
    }

    // Tactical Firewall Charges Badge
    if ((this.firewallCharges || 0) > 0 || (this.firewallCooldown || 0) > 0) {
      const fwBadge = document.createElement('div');
      fwBadge.className = 'buff-badge';
      fwBadge.style.color = '#ef4444';
      fwBadge.style.borderColor = 'rgba(239, 68, 68, 0.5)';
      if ((this.firewallCharges || 0) > 0) {
        fwBadge.innerHTML = `🔥 FIREWALL: ${this.firewallCharges} [PRESS R]`;
      } else {
        fwBadge.innerHTML = `🔥 FIREWALL RECHARGING: ${Math.ceil(this.firewallCooldown)}s`;
      }
      this.activeBuffsContainer.appendChild(fwBadge);
    }

    // Tri-Link Multi-Scanner & Reel Badge
    if (this.player.hasTriLink) {
      const tlBadge = document.createElement('div');
      tlBadge.className = 'buff-badge';
      tlBadge.style.color = '#c084fc';
      tlBadge.style.borderColor = 'rgba(192, 132, 252, 0.45)';
      const cableCount = typeof this.getAllActiveCables === 'function' ? this.getAllActiveCables().length : (this.activeCable ? 1 : 0);
      tlBadge.innerHTML = cableCount > 0 ? `🔗 TRI-LINK: 3x SCAN | WIRES ${cableCount}/3` : `🔗 TRI-LINK: 3x SCAN / 3x WIRES`;
      this.activeBuffsContainer.appendChild(tlBadge);
    }

    // Sentry Multi-Scan Queue Badge
    if (this.player.hasPatchDrone && Array.isArray(this.scannedPins) && this.scannedPins.length > 0) {
      const sBadge = document.createElement('div');
      sBadge.className = 'buff-badge';
      sBadge.style.color = '#00ff9d';
      sBadge.style.borderColor = 'rgba(0, 255, 157, 0.45)';
      sBadge.innerHTML = `🛸 SENTRY BUFFER: ${this.scannedPins.length} PIN${this.scannedPins.length > 1 ? 'S' : ''} READY`;
      this.activeBuffsContainer.appendChild(sBadge);
    }

    // Unique Quantum Teleporter Item Badge
    if (this.hasTeleporterItem) {
      const teleBadge = document.createElement('div');
      const maxNodes = (this.teleporterKitsOwned || 1) * 2;
      if (this.teleporterNodes.length < maxNodes) {
        const pairIdx = Math.floor(this.teleporterNodes.length / 2);
        const isEven = (this.teleporterNodes.length % 2 === 0);
        const cfg = TELEPORTER_PAIRS[pairIdx % TELEPORTER_PAIRS.length];
        const nextNodeName = isEven ? cfg.nameA : cfg.nameB;
        teleBadge.className = 'buff-badge buff-teleporter';
        teleBadge.innerHTML = `🌀 TELEPORTER: READY [PRESS T FOR ${nextNodeName}]`;
      } else {
        teleBadge.className = 'buff-badge buff-teleporter linked';
        if (this.teleportCooldown > 0) {
          teleBadge.innerHTML = `🌀 TELEPORT LINK RECHARGING: ${this.teleportCooldown.toFixed(1)}s`;
        } else {
          teleBadge.innerHTML = `🌀 TELEPORT LINKS ONLINE (${this.teleporterKitsOwned || 1} PAIRS) [T]`;
        }
      }
      this.activeBuffsContainer.appendChild(teleBadge);
    }

    // Portable Field NOC Terminal Badge
    if (this.hasPortableTerminal) {
      const termBadge = document.createElement('div');
      termBadge.className = 'buff-badge buff-portable-terminal';
      const deployed = this.portableTerminals.length > 0 ? this.portableTerminals.length : (this.portableTerminal ? 1 : 0);
      const cap = this.portableTerminalsLimit || 1;
      termBadge.innerHTML = deployed > 0
        ? `💻 FIELD CONSOLES: ${deployed}/${cap} [E: OPEN | P: RELOCATE]`
        : `💻 FIELD CONSOLES: 0/${cap} [PRESS P TO DEPLOY]`;
      this.activeBuffsContainer.appendChild(termBadge);
    }
  }

  // ==========================================================================
  // Main Menu, Pause & Interactive Tutorial System
  // ==========================================================================
  initMenuAndTutorial() {
    // Menu buttons
    document.getElementById('btn-menu-new-game')?.addEventListener('click', () => {
      this.sound.init();
      this.openScenarioModal();
    });

    document.getElementById('btn-menu-play')?.addEventListener('click', () => {
      this.sound.init();
      this.openScenarioModal();
    });

    document.getElementById('btn-menu-continue')?.addEventListener('click', () => {
      this.sound.init();
      this.loadQuickSaveFromBrowser();
    });

    document.getElementById('btn-menu-tutorial')?.addEventListener('click', () => {
      this.sound.init();
      this.openTutorial(0);
    });

    document.getElementById('btn-menu-interactive-tutorial')?.addEventListener('click', () => {
      this.sound.init();
      this.startInteractiveTutorial();
    });

    // In-game HUD manual button
    document.getElementById('btn-open-tutorial')?.addEventListener('click', () => {
      this.sound.init();
      this.openTutorial(0);
    });

    // Tutorial modal controls
    document.getElementById('btn-close-tutorial')?.addEventListener('click', () => {
      this.closeTutorial();
    });

    document.getElementById('btn-tut-prev')?.addEventListener('click', () => {
      this.prevTutorialStep();
    });

    document.getElementById('btn-tut-next')?.addEventListener('click', () => {
      this.nextTutorialStep();
    });

    document.getElementById('btn-tut-start')?.addEventListener('click', () => {
      this.sound.init();
      this.startGame();
    });

    // Pause modal buttons
    document.getElementById('btn-pause-resume')?.addEventListener('click', () => {
      this.togglePause();
    });

    document.getElementById('btn-pause-new-game')?.addEventListener('click', () => {
      this.sound.init();
      this.startNewGame(this.activeScenarioId);
    });

    document.getElementById('btn-pause-quicksave')?.addEventListener('click', () => {
      this.sound.init();
      this.quickSaveToBrowser();
    });

    document.getElementById('btn-pause-tutorial')?.addEventListener('click', () => {
      this.openTutorial(0);
    });

    document.getElementById('btn-pause-interactive-tutorial')?.addEventListener('click', () => {
      this.sound.init();
      this.startInteractiveTutorial();
    });

    document.getElementById('btn-pause-menu')?.addEventListener('click', () => {
      this.returnToMainMenu();
    });

    // Stats modal buttons & triggers
    document.getElementById('btn-open-stats')?.addEventListener('click', () => {
      this.sound.init();
      this.openStats();
    });
    document.getElementById('btn-open-stats-top')?.addEventListener('click', () => {
      this.sound.init();
      this.openStats();
    });
    document.getElementById('btn-pause-stats')?.addEventListener('click', () => {
      this.sound.init();
      this.openStats();
    });
    document.getElementById('btn-close-stats')?.addEventListener('click', () => {
      this.closeStats();
    });

    // Settings modal buttons & triggers
    document.getElementById('btn-open-settings')?.addEventListener('click', () => {
      this.sound.init();
      this.openSettings();
    });
    document.getElementById('btn-pause-settings')?.addEventListener('click', () => {
      this.openSettings();
    });
    document.getElementById('btn-menu-settings')?.addEventListener('click', () => {
      this.sound.init();
      this.openSettings();
    });
    document.getElementById('btn-close-settings')?.addEventListener('click', () => {
      this.closeSettings();
    });
    document.getElementById('btn-save-settings')?.addEventListener('click', () => {
      this.closeSettings();
    });
    this.settingTogglePerf?.addEventListener('click', () => {
      this.toggleOptimizedMode();
    });
    this.settingToggleFps?.addEventListener('click', () => {
      this.toggleFpsMeter();
    });
    this.settingToggleCrt?.addEventListener('click', () => {
      this.toggleCrtFilter();
    });
    this.settingToggleDev?.addEventListener('click', () => {
      this.toggleDevMode();
    });
    this.settingToggleClassic?.addEventListener('click', () => {
      this.toggleClassicScenario();
    });
    document.getElementById('btn-pause-scenarios')?.addEventListener('click', () => {
      this.sound.init();
      this.pauseModal?.classList.add('hidden');
      this.openScenarioModal();
    });

    // Save & Load File Handling Listeners
    document.getElementById('btn-pause-save')?.addEventListener('click', () => {
      this.sound.init();
      this.downloadSaveFile();
    });
    document.getElementById('btn-pause-load')?.addEventListener('click', () => {
      this.sound.init();
      this.openSaveFilePicker();
    });
    document.getElementById('btn-menu-load')?.addEventListener('click', () => {
      this.sound.init();
      this.openSaveFilePicker();
    });
    document.getElementById('btn-go-load')?.addEventListener('click', () => {
      this.sound.init();
      this.openSaveFilePicker();
    });
    this.saveFileInput?.addEventListener('change', (e) => {
      this.handleSaveFileSelected(e);
    });
    this.btnConfirmLoadRun?.addEventListener('click', () => {
      if (this.pendingLoadedRunData) {
        this.applyLoadedSave(this.pendingLoadedRunData);
      }
    });
    this.btnCancelLoadRun?.addEventListener('click', () => {
      this.closeRunPreviewModal();
    });
    this.btnClosePreview?.addEventListener('click', () => {
      this.closeRunPreviewModal();
    });

    // Leaderboard Listeners
    document.getElementById('btn-pause-leaderboard')?.addEventListener('click', () => {
      this.sound.init();
      this.openLeaderboard();
    });
    document.getElementById('btn-menu-leaderboard')?.addEventListener('click', () => {
      this.sound.init();
      this.openLeaderboard();
    });
    document.getElementById('btn-go-leaderboard')?.addEventListener('click', () => {
      this.sound.init();
      this.openLeaderboard();
    });
    document.getElementById('btn-close-leaderboard')?.addEventListener('click', () => {
      this.closeLeaderboard();
    });
    document.getElementById('btn-clear-leaderboard')?.addEventListener('click', () => {
      this.clearLeaderboard();
    });

    // Game Over Retry and Return Buttons
    document.getElementById('btn-go-retry')?.addEventListener('click', () => {
      this.sound.init();
      this.gameOverModal?.classList.add('hidden');
      this.isGameOver = false;
      this.startGame();
    });
    document.getElementById('btn-go-menu')?.addEventListener('click', () => {
      this.sound.init();
      this.gameOverModal?.classList.add('hidden');
      this.isGameOver = false;
      this.returnToMainMenu();
    });

    // Terminal Remote Shutdown Button
    this.btnTerminalShutdown?.addEventListener('click', () => {
      this.sound.init();
      this.submitTerminalCode();
    });

    // Terminal Reboot Breaker Switch (Click or Drag Lever Down)
    this.btnRebootToggleSwitch?.addEventListener('click', (e) => {
      e.preventDefault();
      this.sound.init();
      this.toggleRebootSwitch();
    });

    // Support pulling/dragging the lever handle downward
    let leverStartY = 0;
    let isDraggingLever = false;
    const leverElem = this.btnRebootToggleSwitch;
    if (leverElem) {
      leverElem.addEventListener('pointerdown', (e) => {
        leverStartY = e.clientY;
        isDraggingLever = true;
        try { leverElem.setPointerCapture(e.pointerId); } catch (_) {}
      });
      leverElem.addEventListener('pointermove', (e) => {
        if (!isDraggingLever) return;
        const dy = e.clientY - leverStartY;
        if (dy > 24 && !leverElem.classList.contains('on')) {
          isDraggingLever = false;
          this.sound.init();
          this.toggleRebootSwitch(true);
        } else if (dy < -24 && leverElem.classList.contains('on')) {
          isDraggingLever = false;
          this.sound.init();
          this.toggleRebootSwitch(false);
        }
      });
      const endDrag = (e) => {
        if (!isDraggingLever) return;
        isDraggingLever = false;
        try { leverElem.releasePointerCapture(e.pointerId); } catch (_) {}
      };
      leverElem.addEventListener('pointerup', endDrag);
      leverElem.addEventListener('pointercancel', endDrag);
    }

    // Terminal Redirect Power Button (for Bug and Standard PIN Errors)
    const handleRedirectPower = () => {
      this.sound.init();
      this.redirectPower();
    };
    this.btnTerminalRedirectPower?.addEventListener('click', handleRedirectPower);
    this.btnTerminalGrantAccess?.addEventListener('click', handleRedirectPower);

    // Tab buttons
    document.querySelectorAll('.tut-tab[data-step]').forEach(tab => {
      tab.addEventListener('click', () => {
        const step = parseInt(tab.dataset.step, 10);
        this.setTutorialStep(step);
      });
    });

    // Initialize progress dots
    const dotsContainer = document.getElementById('tut-progress-dots');
    if (dotsContainer) {
      dotsContainer.innerHTML = '';
      for (let i = 0; i < this.totalTutorialSteps; i++) {
        const dot = document.createElement('div');
        dot.className = `tut-dot ${i === 0 ? 'active' : ''}`;
        dot.dataset.step = i;
        dot.addEventListener('click', () => this.setTutorialStep(i));
        dotsContainer.appendChild(dot);
      }
    }
  }

  setTutorialStep(step) {
    this.currentTutorialStep = Math.max(0, Math.min(this.totalTutorialSteps - 1, step));
    this.sound.playKey();

    // Update tabs
    document.querySelectorAll('.tut-tab').forEach(tab => {
      const tabStep = parseInt(tab.dataset.step, 10);
      tab.classList.toggle('active', tabStep === this.currentTutorialStep);
    });

    // Update slides
    document.querySelectorAll('.tut-slide').forEach(slide => {
      const slideStep = parseInt(slide.dataset.step, 10);
      slide.classList.toggle('active', slideStep === this.currentTutorialStep);
    });

    // Update dots
    document.querySelectorAll('.tut-dot').forEach(dot => {
      const dotStep = parseInt(dot.dataset.step, 10);
      dot.classList.toggle('active', dotStep === this.currentTutorialStep);
    });

    // Update nav buttons
    const btnPrev = document.getElementById('btn-tut-prev');
    const btnNext = document.getElementById('btn-tut-next');
    const btnStart = document.getElementById('btn-tut-start');

    if (btnPrev) btnPrev.disabled = this.currentTutorialStep === 0;

    const isLastStep = this.currentTutorialStep === this.totalTutorialSteps - 1;
    if (btnNext) {
      btnNext.style.display = isLastStep ? 'none' : 'inline-flex';
    }
    if (btnStart) {
      btnStart.classList.toggle('visible', isLastStep);
    }
  }

  prevTutorialStep() {
    if (this.currentTutorialStep > 0) {
      this.setTutorialStep(this.currentTutorialStep - 1);
    }
  }

  nextTutorialStep() {
    if (this.currentTutorialStep < this.totalTutorialSteps - 1) {
      this.setTutorialStep(this.currentTutorialStep + 1);
    }
  }

  openTutorial(step = 0) {
    this.isTutorialOpen = true;
    this.setTutorialStep(step);
    this.tutorialModal?.classList.remove('hidden');
    this.sound.init();
  }

  closeTutorial() {
    this.isTutorialOpen = false;
    this.tutorialModal?.classList.add('hidden');
  }

  startInteractiveTutorial() {
    this.sound.init();
    if (this.isPaused) this.togglePause();
    this.resetRunState();
    if (this.isTutorialOpen) this.closeTutorial();
    if (this.isScenarioModalOpen) {
      this.isScenarioModalOpen = false;
      this.scenarioModal?.classList.add('hidden');
    }
    this.gameOverModal?.classList.add('hidden');
    this.isGameOver = false;
    if (this.interactiveTutorial) {
      this.interactiveTutorial.start();
    }
  }

  // ==========================================================================
  // Telemetry Stats Modal Controller
  // ==========================================================================
  openStats() {
    this.isStatsOpen = true;
    this.statsModal?.classList.remove('hidden');
    this.updateStatsUI();
  }

  closeStats() {
    this.isStatsOpen = false;
    this.statsModal?.classList.add('hidden');
  }

  toggleStats() {
    if (this.isStatsOpen) {
      this.closeStats();
    } else {
      this.openStats();
    }
  }

  updateStatsUI() {
    if (this.statsHpVal) {
      this.statsHpVal.textContent = `${Math.max(0, Math.ceil(this.player.hp))} / 100 HP`;
    }
    if (this.statsHpFill) {
      const pct = Math.max(0, Math.min(100, this.player.hp));
      this.statsHpFill.style.width = `${pct}%`;
      this.statsHpFill.classList.remove('warning', 'danger');
      if (pct <= 30) this.statsHpFill.classList.add('danger');
      else if (pct <= 60) this.statsHpFill.classList.add('warning');
    }
    const totalUptime = this.racks.reduce((acc, r) => acc + r.uptime, 0);
    const avgUptime = (totalUptime / this.racks.length).toFixed(1);
    if (this.statsUptimeVal) this.statsUptimeVal.textContent = `${avgUptime}%`;
    if (this.statsUptimeFill) this.statsUptimeFill.style.width = `${avgUptime}%`;
    if (this.statsCreditsVal) this.statsCreditsVal.textContent = `${this.credits} ⚡`;
    if (this.statsFpsVal) {
      this.statsFpsVal.textContent = `${this.currentFps} FPS`;
      if (this.currentFps >= 50) this.statsFpsVal.style.color = '#00ff9d';
      else if (this.currentFps >= 30) this.statsFpsVal.style.color = '#ffb800';
      else this.statsFpsVal.style.color = '#ff2a55';
    }
    if (this.statsSpeedVal) {
      const speed = (this.player.getSpeed() / 30).toFixed(1);
      this.statsSpeedVal.textContent = `${speed} m/s`;
    }
    if (this.statsFaultsVal) {
      const failingCount = this.racks.filter(r => r.isFailing && !r.isDestroyed).length;
      this.statsFaultsVal.textContent = failingCount === 1 ? '1 FAULT' : `${failingCount} FAULTS`;
      this.statsFaultsVal.style.color = failingCount > 0 ? '#ffb800' : '#00ff9d';
    }

    // Character Attributes & Powerups Readout
    const charSpeed = document.getElementById('char-stat-speed');
    const charFriction = document.getElementById('char-stat-friction');
    const charCannon = document.getElementById('char-stat-cannon');
    const charTeleport = document.getElementById('char-stat-teleport');
    const charUpgradesSummary = document.getElementById('char-upgrades-summary');

    if (charSpeed) {
      const topSpeed = (CONFIG.SPEED ?? 650) + this.player.permanentSpeedBonus;
      charSpeed.textContent = `${topSpeed} px/s (+${this.player.permanentSpeedBonus})`;
    }
    if (charFriction) {
      const baseFriction = this.player.hasTeflonSkids ? 0.988 : (CONFIG.FRICTION ?? 0.982);
      const curFriction = Math.max(0.920, baseFriction - this.player.permanentFrictionBonus).toFixed(3);
      charFriction.textContent = `${curFriction} (Traction: +${this.player.permanentFrictionBonus.toFixed(3)})`;
    }
    if (charCannon) {
      charCannon.textContent = `${this.cannonCharges} Charge${this.cannonCharges === 1 ? '' : 's'}`;
    }
    if (charTeleport) {
      if (!this.hasTeleporterItem) {
        charTeleport.textContent = 'LOCKED (DEFEAT BUG BOSS)';
        charTeleport.style.color = '#94a3b8';
      } else if (this.teleporterNodes.length < 2) {
        charTeleport.textContent = `READY (${this.teleporterNodes.length}/2 NODES SET)`;
        charTeleport.style.color = '#00f3ff';
      } else {
        charTeleport.textContent = 'SUPSPACE LINK ONLINE';
        charTeleport.style.color = '#00ff9d';
      }
    }
    if (charUpgradesSummary) {
      const items = [];
      if (this.energyDrinkPurchases > 0) items.push(`Energy Drinks (x${this.energyDrinkPurchases})`);
      if (this.magnetPurchases > 0) items.push(`Floor Magnets (x${this.magnetPurchases})`);
      if (this.player.hasNitrous) items.push('Nitrous Afterburners');
      if (this.player.hasSlalomSprings) items.push('Slalom Springs');
      if (this.player.hasTeflonSkids) items.push('Teflon Skids');
      if (this.player.hasSpikedBumper) items.push('Spiked Bumper');
      if (this.player.hasEmpShockwave) items.push('EMP Shockwave');
      if (this.player.hasHexDecoder) items.push('Hex Keypad Decoder');
      if (this.player.hasSuperReel) items.push('Super Magnetic Reel');
      if (this.player.hasPhaseDash) items.push('Phase Dash Coil');
      if (this.hasYieldBonds) items.push('High-Yield Bonds');
      if (this.player.defibrillatorCharges > 0) items.push(`Defibrillator (x${this.player.defibrillatorCharges})`);
      charUpgradesSummary.textContent = items.length > 0
        ? `Purchased Powerups: ${items.join(', ')}`
        : 'Purchased Powerups: None (Visit South IT Supply Depot)';
    }
  }

  // ==========================================================================
  // System Settings & Performance Configuration
  // ==========================================================================
  openSettings() {
    this.isSettingsOpen = true;
    this.settingsModal?.classList.remove('hidden');
    this.updateSettingsUI();
  }

  closeSettings() {
    this.isSettingsOpen = false;
    this.settingsModal?.classList.add('hidden');
  }

  toggleOptimizedMode() {
    this.isOptimizedMode = !this.isOptimizedMode;
    localStorage.setItem('cabled_in_perf_mode', this.isOptimizedMode ? 'true' : 'false');
    this.applySettings(true);
  }

  toggleFpsMeter() {
    this.showFpsMeter = !this.showFpsMeter;
    localStorage.setItem('cabled_in_show_fps', this.showFpsMeter ? 'true' : 'false');
    this.applySettings(false);
  }

  toggleCrtFilter() {
    this.crtFilterEnabled = !this.crtFilterEnabled;
    localStorage.setItem('cabled_in_crt_filter', this.crtFilterEnabled ? 'true' : 'false');
    this.applySettings(false);
  }

  toggleDevMode() {
    this.isDevMode = !this.isDevMode;
    localStorage.setItem('cabled_in_dev_mode', this.isDevMode ? 'true' : 'false');
    this.sound.playUpgrade();
    this.updateSettingsUI();
    this.showTemporaryToast(
      this.isDevMode
        ? '🛠️ DEV MODE ENABLED // Debug keys unlocked [B: Boss, N: Bug, 1-3: Errors, 8: Fire, 9: Virus]'
        : '🔒 DEV MODE DISABLED // Debug keys locked',
      this.isDevMode ? '🛠️' : '🔒'
    );
  }

  toggleClassicScenario() {
    this.showClassicScenario = !this.showClassicScenario;
    try {
      localStorage.setItem('cabled_in_show_classic', this.showClassicScenario ? 'true' : 'false');
    } catch (e) {
      console.warn('Could not save classic scenario setting:', e);
    }
    this.sound.playUpgrade();
    this.updateSettingsUI();
    this.updateClassicScenarioVisibility();
    this.showTemporaryToast(
      this.showClassicScenario
        ? '🏭 CLASSIC SCENARIO VISIBLE // Full warehouse deployment unlocked in scenario menu!'
        : '🔒 CLASSIC SCENARIO HIDDEN // Only Beginner scenario displayed in scenario menu.',
      this.showClassicScenario ? '🏭' : '🔒'
    );
  }

  applySettings(showToast = false) {
    if (this.isOptimizedMode) {
      document.body.classList.add('perf-optimized');
    } else {
      document.body.classList.remove('perf-optimized');
    }

    if (this.fpsCard) {
      this.fpsCard.style.display = this.showFpsMeter ? 'flex' : 'none';
    }

    if (this.crtOverlay) {
      if (this.isOptimizedMode || !this.crtFilterEnabled) {
        this.crtOverlay.style.display = 'none';
      } else {
        this.crtOverlay.style.display = 'block';
      }
    }

    this.updateSettingsUI();
    this.resizeCanvas();

    if (showToast) {
      if (this.isOptimizedMode) {
        this.showTemporaryToast('⚡ TURBO SMOOTH MODE ACTIVE: 60 FPS profile applied!', '🚀');
      } else {
        this.showTemporaryToast('💎 ULTRA GRAPHICS PROFILE RESTORED', '✨');
      }
    }
  }

  updateSettingsUI() {
    if (this.settingTogglePerf) {
      this.settingTogglePerf.classList.toggle('active', this.isOptimizedMode);
      const lbl = this.settingTogglePerf.querySelector('.switch-label');
      if (lbl) lbl.textContent = this.isOptimizedMode ? 'ON' : 'OFF';
    }

    if (this.settingToggleFps) {
      this.settingToggleFps.classList.toggle('active', this.showFpsMeter);
      const lbl = this.settingToggleFps.querySelector('.switch-label');
      if (lbl) lbl.textContent = this.showFpsMeter ? 'ON' : 'OFF';
    }

    if (this.settingToggleCrt) {
      const active = this.crtFilterEnabled && !this.isOptimizedMode;
      this.settingToggleCrt.classList.toggle('active', active);
      const lbl = this.settingToggleCrt.querySelector('.switch-label');
      if (lbl) lbl.textContent = active ? 'ON' : (this.isOptimizedMode ? 'BYPASS' : 'OFF');
    }

    if (this.settingToggleDev) {
      this.settingToggleDev.classList.toggle('active', this.isDevMode);
      const lbl = this.settingToggleDev.querySelector('.switch-label');
      if (lbl) lbl.textContent = this.isDevMode ? 'ON' : 'OFF';
    }

    if (this.settingToggleClassic) {
      this.settingToggleClassic.classList.toggle('active', this.showClassicScenario);
      const lbl = this.settingToggleClassic.querySelector('.switch-label');
      if (lbl) lbl.textContent = this.showClassicScenario ? 'ON' : 'OFF';
    }

    if (this.perfStatusDot) {
      this.perfStatusDot.classList.toggle('active-perf', this.isOptimizedMode);
    }
    if (this.perfStatusText) {
      this.perfStatusText.textContent = this.isOptimizedMode
        ? 'ACTIVE PROFILE: ⚡ TURBO SMOOTH (60 FPS / Low GPU Load)'
        : 'ACTIVE PROFILE: 💎 ULTRA FIDELITY (High Resolution)';
      this.perfStatusText.style.color = this.isOptimizedMode ? '#00ff9d' : '#00f3ff';
    }
  }

  // ==========================================================================
  // Scenario Selection System (Level Selection & Blueprints)
  // ==========================================================================
  initScenarioModal() {
    this.scenarioModal = document.getElementById('scenario-modal');
    this.scenarioCardClassic = document.getElementById('scenario-card-classic');

    // Close button
    document.getElementById('btn-close-scenario')?.addEventListener('click', () => {
      this.sound.init();
      this.closeScenarioModal();
    });

    // Wire up all scenario cards and select buttons
    const cards = document.querySelectorAll('.scenario-card');
    cards.forEach((card) => {
      const scenarioId = card.getAttribute('data-scenario');
      const isLocked = card.classList.contains('scenario-locked');

      const handleSelect = (e) => {
        // Prevent duplicate trigger if clicking the button directly inside card
        if (e.target.closest('.btn-scenario-select') && e.currentTarget === card) {
          return;
        }
        this.sound.init();
        if (isLocked) {
          this.sound.playTerminalFail?.();
          this.showTemporaryToast('🔒 SCENARIO LOCKED // Coming in future updates!', '🔒');
          return;
        }
        this.startGame(scenarioId);
      };

      card.addEventListener('click', handleSelect);

      const btn = card.querySelector('.btn-scenario-select');
      if (btn) {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.sound.init();
          if (isLocked) {
            this.sound.playTerminalFail?.();
            this.showTemporaryToast('🔒 SCENARIO LOCKED // Coming in future updates!', '🔒');
            return;
          }
          this.startGame(scenarioId);
        });
      }
    });

    // Initial sync of classic scenario card visibility
    this.updateClassicScenarioVisibility();
  }

  updateClassicScenarioVisibility() {
    if (this.scenarioCardClassic) {
      this.scenarioCardClassic.classList.toggle('scenario-classic-hidden', !this.showClassicScenario);
    }
  }

  openScenarioModal() {
    this.isScenarioModalOpen = true;
    this.scenarioModal?.classList.remove('hidden');
    this.updateClassicScenarioVisibility();
    this.renderScenarioPreviews();
  }

  closeScenarioModal() {
    this.isScenarioModalOpen = false;
    this.scenarioModal?.classList.add('hidden');
    if (this.gameState === 'PLAYING' && this.isPaused) {
      this.pauseModal?.classList.remove('hidden');
    } else if (this.gameState === 'MENU') {
      this.mainMenuOverlay?.classList.remove('hidden');
    }
  }

  renderScenarioPreviews() {
    // Double-buffered frame wait ensures CSS layout & dimension computations are complete
    requestAnimationFrame(() => {
      this.renderScenarioPreview('preview-canvas-beginner', 'beginner');
      this.renderScenarioPreview('preview-canvas-classic', 'classic');
    });
  }

  renderScenarioPreview(canvasId, scenarioId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scenario = CONFIG.SCENARIOS[scenarioId];
    if (!scenario) return;

    const worldW = scenario.world.WIDTH;
    const worldH = scenario.world.HEIGHT;

    const cw = canvas.width;
    const ch = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, cw, ch);

    // High-tech blueprint dark background
    ctx.fillStyle = '#050b14';
    ctx.fillRect(0, 0, cw, ch);

    // Inner layout padding
    const pad = 12;
    const availW = cw - pad * 2;
    const availH = ch - pad * 2 - 18; // Reserved space at bottom for legend
    const scale = Math.min(availW / worldW, availH / worldH);

    const mapDrawW = worldW * scale;
    const mapDrawH = worldH * scale;
    const offsetX = pad + (availW - mapDrawW) / 2;
    const offsetY = pad + (availH - mapDrawH) / 2;

    const toCanvasX = (wx) => offsetX + wx * scale;
    const toCanvasY = (wy) => offsetY + wy * scale;

    ctx.save();

    // Blueprint Grid Lines
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.08)';
    ctx.lineWidth = 1;
    const gridStep = Math.max(16, 250 * scale);
    for (let gx = offsetX; gx <= offsetX + mapDrawW + 0.1; gx += gridStep) {
      ctx.beginPath();
      ctx.moveTo(gx, offsetY);
      ctx.lineTo(gx, offsetY + mapDrawH);
      ctx.stroke();
    }
    for (let gy = offsetY; gy <= offsetY + mapDrawH + 0.1; gy += gridStep) {
      ctx.beginPath();
      ctx.moveTo(offsetX, gy);
      ctx.lineTo(offsetX + mapDrawW, gy);
      ctx.stroke();
    }

    // Warehouse Wall Boundary
    const isClassic = scenarioId === 'classic';
    const primaryColor = isClassic ? '#ffb800' : '#00f3ff';
    ctx.strokeStyle = isClassic ? 'rgba(255, 184, 0, 0.4)' : 'rgba(0, 243, 255, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(offsetX, offsetY, mapDrawW, mapDrawH);

    // Corner brackets
    const bLen = 8;
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 2;
    // Top-Left
    ctx.beginPath(); ctx.moveTo(offsetX, offsetY + bLen); ctx.lineTo(offsetX, offsetY); ctx.lineTo(offsetX + bLen, offsetY); ctx.stroke();
    // Top-Right
    ctx.beginPath(); ctx.moveTo(offsetX + mapDrawW - bLen, offsetY); ctx.lineTo(offsetX + mapDrawW, offsetY); ctx.lineTo(offsetX + mapDrawW, offsetY + bLen); ctx.stroke();
    // Bottom-Left
    ctx.beginPath(); ctx.moveTo(offsetX, offsetY + mapDrawH - bLen); ctx.lineTo(offsetX, offsetY + mapDrawH); ctx.lineTo(offsetX + bLen, offsetY + mapDrawH); ctx.stroke();
    // Bottom-Right
    ctx.beginPath(); ctx.moveTo(offsetX + mapDrawW - bLen, offsetY + mapDrawH); ctx.lineTo(offsetX + mapDrawW, offsetY + mapDrawH); ctx.lineTo(offsetX + mapDrawW, offsetY + mapDrawH - bLen); ctx.stroke();

    // Render all server racks for this scenario
    const rackW = Math.max(2.5, 58 * scale);
    const rackH = Math.max(4, 92 * scale);
    ctx.fillStyle = isClassic ? 'rgba(255, 184, 0, 0.85)' : 'rgba(0, 243, 255, 0.85)';

    let serverCountDrawn = 0;
    if (scenarioId === 'beginner') {
      const numCols = 5;
      const colSpacing = 300;
      const totalColSpan = (numCols - 1) * colSpacing;
      const startX = (worldW - totalColSpan) / 2;
      const topStartY = 220;
      const aisleSpacing = 150;
      const bottomStartY = topStartY + 4 * aisleSpacing + 92 + 140; // 1052

      for (let c = 0; c < numCols; c++) {
        const wx = startX + c * colSpacing;
        for (let r = 0; r < 5; r++) {
          const wy = topStartY + r * aisleSpacing;
          ctx.fillRect(toCanvasX(wx), toCanvasY(wy), rackW, rackH);
          serverCountDrawn++;
        }
        for (let r = 0; r < 5; r++) {
          const wy = bottomStartY + r * aisleSpacing;
          ctx.fillRect(toCanvasX(wx), toCanvasY(wy), rackW, rackH);
          serverCountDrawn++;
        }
      }
    } else {
      for (let wx = 320; wx < worldW - 320; wx += 300) {
        let rowIdx = 0;
        for (let wy = 260; wy < worldH - 320; wy += 155) {
          rowIdx++;
          if (rowIdx % 5 === 0) continue;
          ctx.fillRect(toCanvasX(wx), toCanvasY(wy), rackW, rackH);
          serverCountDrawn++;
        }
      }
    }

    // Stations along the South wall (balanced clearance)
    const stationWY = (scenarioId === 'beginner') ? (worldH - 260) : (worldH - 170);

    // 1. NOC Terminal (South Center)
    const nocWX = worldW / 2 - 120;
    const nocWY = stationWY;
    const nocW = Math.max(16, 240 * scale);
    const nocH = Math.max(7, 74 * scale);
    ctx.fillStyle = '#00f3ff';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 5;
    ctx.fillRect(toCanvasX(nocWX), toCanvasY(nocWY), nocW, nocH);
    ctx.shadowBlur = 0;

    // Label NOC
    ctx.font = 'bold 8px "Orbitron", sans-serif';
    ctx.fillStyle = '#00f3ff';
    ctx.textAlign = 'center';
    ctx.fillText('NOC', toCanvasX(nocWX) + nocW / 2, toCanvasY(nocWY) - 3);

    // 2. IT Shop Kiosk (South Right / East)
    const shopWX = worldW / 2 + 420;
    const shopWY = stationWY;
    const shopW = Math.max(13, 180 * scale);
    const shopH = Math.max(7, 74 * scale);
    ctx.fillStyle = '#ffaa00';
    ctx.shadowColor = '#ffaa00';
    ctx.shadowBlur = 5;
    ctx.fillRect(toCanvasX(shopWX), toCanvasY(shopWY), shopW, shopH);
    ctx.shadowBlur = 0;

    // Label SHOP
    ctx.fillStyle = '#ffaa00';
    ctx.fillText('SHOP', toCanvasX(shopWX) + shopW / 2, toCanvasY(shopWY) - 3);

    // 3. Facility Supplies Closet (South Left / West)
    const supWX = worldW / 2 - 600;
    const supWY = stationWY;
    const supW = Math.max(13, 180 * scale);
    const supH = Math.max(7, 74 * scale);
    ctx.fillStyle = '#00ff9d';
    ctx.shadowColor = '#00ff9d';
    ctx.shadowBlur = 5;
    ctx.fillRect(toCanvasX(supWX), toCanvasY(supWY), supW, supH);
    ctx.shadowBlur = 0;

    // Label SUPPLY
    ctx.fillStyle = '#00ff9d';
    ctx.fillText('SUPPLY', toCanvasX(supWX) + supW / 2, toCanvasY(supWY) - 3);

    // Player Start Location (Walkway cross-aisle)
    const pStartX = toCanvasX(worldW / 2);
    const pStartY = toCanvasY(scenarioId === 'beginner' ? 982 : worldH / 2);
    ctx.fillStyle = '#00ff9d';
    ctx.beginPath();
    ctx.arc(pStartX, pStartY, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 255, 157, 0.6)';
    ctx.beginPath();
    ctx.arc(pStartX, pStartY, 6, 0, Math.PI * 2);
    ctx.stroke();

    // Map Dimensions badge (top right)
    ctx.font = '8px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.textAlign = 'right';
    ctx.fillText(`${worldW}x${worldH} // ${serverCountDrawn} NODES`, offsetX + mapDrawW - 4, offsetY + 11);

    // Bottom Legend Bar
    const legY = ch - 5;
    ctx.font = '7.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';

    // Rack chip
    ctx.fillStyle = primaryColor;
    ctx.fillRect(pad + 2, legY - 6, 6, 6);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`RACK (${serverCountDrawn})`, pad + 11, legY);

    // NOC chip
    ctx.fillStyle = '#00f3ff';
    ctx.fillRect(pad + 78, legY - 6, 6, 6);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('NOC', pad + 87, legY);

    // Shop chip
    ctx.fillStyle = '#ffaa00';
    ctx.fillRect(pad + 118, legY - 6, 6, 6);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('SHOP', pad + 127, legY);

    // Supplies chip
    ctx.fillStyle = '#00ff9d';
    ctx.fillRect(pad + 162, legY - 6, 6, 6);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('SUPPLY', pad + 171, legY);

    // Start chip
    ctx.fillStyle = '#00ff9d';
    ctx.beginPath();
    ctx.arc(pad + 225, legY - 3, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('START', pad + 232, legY);

    ctx.restore();
  }

  createFloorPattern() {
    try {
      const tileSize = CONFIG.WORLD.TILE_SIZE; // 64
      const patternCanvas = document.createElement('canvas');
      patternCanvas.width = tileSize * 2;
      patternCanvas.height = tileSize * 2;
      const pCtx = patternCanvas.getContext('2d');
      if (!pCtx) return null;

      // 2x2 grid pattern (alternating light / dark tiles)
      pCtx.fillStyle = CONFIG.COLORS.BG_TILE_LIGHT;
      pCtx.fillRect(0, 0, tileSize, tileSize);
      pCtx.fillRect(tileSize, tileSize, tileSize, tileSize);

      pCtx.fillStyle = CONFIG.COLORS.BG_TILE_DARK;
      pCtx.fillRect(tileSize, 0, tileSize, tileSize);
      pCtx.fillRect(0, tileSize, tileSize, tileSize);

      // Clean grid lines
      pCtx.strokeStyle = CONFIG.COLORS.GRID_LINE;
      pCtx.lineWidth = 1;
      pCtx.strokeRect(0.5, 0.5, tileSize * 2 - 1, tileSize * 2 - 1);
      pCtx.strokeRect(0.5, 0.5, tileSize - 1, tileSize - 1);
      pCtx.strokeRect(tileSize + 0.5, tileSize + 0.5, tileSize - 1, tileSize - 1);

      return this.ctx.createPattern(patternCanvas, 'repeat');
    } catch (e) {
      console.warn('Could not create floor pattern:', e);
      return null;
    }
  }

  resetRunState({ preserveMap = false, preserveGameOver = false } = {}) {
    // Delete active boss entities & any boss projectiles / shockwaves
    for (const b of [this.activeBoss, this.bugBoss]) {
      if (b) {
        b.isAlive = false;
        if (Array.isArray(b.projectiles)) b.projectiles.length = 0;
        if (Array.isArray(b.shockwaves)) b.shockwaves.length = 0;
        if (Array.isArray(b.glitchPulses)) b.glitchPulses.length = 0;
      }
    }
    this.activeBoss = null;
    this.bugBoss = null;
    this.bossSpawned = false;
    this.bossDefeatedOnce = false;
    this.currentBossWave = 0;
    this.smallBugs = [];
    this.activeServerBug = null;
    if (this.bossHostRack) {
      this.bossHostRack.isBossHost = false;
      this.bossHostRack = null;
    }
    this.bossHudBanner?.classList.add('hidden');

    // Delete all powerups, companions, deployed gadgets, supplies & shop upgrades
    this.patchDrone = null;
    this.hasPatchDrone = false;
    this.hasTeleporterItem = false;
    this.teleporterNodes = [];
    this.teleporterKitsOwned = 0;
    this.teleportCooldown = 0;
    this.hasPortableTerminal = false;
    this.portableTerminal = null;
    this.portableTerminals = [];
    this.portableTerminalsLimit = 0;
    this.hasFireExtinguisher = false;
    this.hasCryoCanister = false;
    this.isCryoSpraying = false;
    this.isExtinguisherSpraying = false;
    this.extinguisherPressure = 100;
    this.maxExtinguisherPressure = 100;
    this.emfPylonsRemaining = 0;
    this.deployedPylons = [];
    this.scramLimpetsRemaining = 0;
    this.hasQuarantineBarrier = false;
    this.adrenalineTimer = 0;

    this.credits = 100;
    this.energyDrinkPurchases = 0;
    this.magnetPurchases = 0;
    this.reachExtenderPurchases = 0;
    this.powerupMaxLimitBonus = 0;
    this.shopClearanceLevel = 0;
    this.hasYieldBonds = false;
    this.yieldDividendTimer = 0;
    this.activeBuffs = { nitro: 0, grip: 0 };
    this.activeSynergies = { drift: 0, combat: 0, netops: 0 };
    this.cannonCharges = 1;
    this.cannonCooldown = 0;
    this.cannonLaunchDistance = 0;
    this.emergencyCannonCooldown = 0;
    this.isCannonAiming = false;
    this.cannonPuckTimer = 0;

    // Clear active cables, memos, incident timers, holds, firewalls, and open run modals
    this.activeCable = null;
    this.extraCables = [];
    this.connectedCables = [];
    this.activeCodeMemo = null;
    this.scannedPins = [];
    if (this.memoCodeVal) this.memoCodeVal.textContent = '--';
    this.unlockedErrors = new Set();
    this.incidentTimer = 0;
    this.dividendTimer = 0;
    this.gameTime = 0;

    this.sound?.stopRebootCharge?.();
    this.rebootingRack = null;
    this.rebootHoldTime = 0;
    this.upgradingRack = null;
    this.upgradeHoldTime = 0;
    this.terminalPowerTargetRack = null;
    this.terminalPowerHoldTime = 0;
    this.terminalHoldMode = null;
    this.terminalHoldTime = 0;
    this.terminalHoldStation = null;
    this.terminalBatchRebootRacks = [];
    this.firewallCharges = 0;
    this.firewallCooldown = 0;
    this.isFirewallAiming = false;
    this.activeFirewalls = [];
    this.shakingRack = null;
    this.shakeHoldTime = 0;
    this.disinfectingRack = null;
    this.disinfectHoldTime = 0;
    this.coolingRack = null;
    this.coolantHoldTime = 0;
    this.wormRack = null;
    this.wormHoldTime = 0;
    this.extinguishingRack = null;
    this.extinguishHoldTime = 0;
    this.isMouseDown = false;
    this.keys = {};

    this.currentBossRewardChoices = [];
    this.isBossRewardOpen = false;
    this.bossRewardModal?.classList.add('hidden');
    this.isSuppliesModalOpen = false;
    this.suppliesModal?.classList.add('hidden');
    this.isShopOpen = false;
    this.shopModal?.classList.add('hidden');
    this.isTerminalOpen = false;
    this.terminalModal?.classList.add('hidden');
    this.isStatsOpen = false;
    this.statsModal?.classList.add('hidden');

    if (this.player) {
      if (typeof this.player.reset === 'function') {
        this.player.reset();
      }
      if (preserveGameOver) {
        this.player.hp = 0;
      }
    }

    if (!preserveMap && this.particles) {
      this.particles.particles = [];
    }
    if (!preserveMap && Array.isArray(this.racks)) {
      for (const rack of this.racks) {
        rack.isDestroyed = false;
        rack.isFailing = false;
        rack.isUpgraded = false;
        rack.uptime = 100;
        rack.failDuration = 0;
        rack.isShutdown = false;
        rack.isVirusInfected = false;
        rack.isTargetDestination = false;
        rack.isBossHost = false;
        rack.error = null;
      }
    }

    this.calculateSynergies?.();
    this.updatePlayerHealthUI?.();
    this.updateCreditsUI?.();
    this.updateBuffDisplay?.();
    this.updateShopButtons?.();
    this.updateObjectiveUI?.();
  }

  startGame(scenarioId, skipTutorial = false) {
    // Apply scenario if provided
    if (scenarioId) {
      this.activeScenarioId = scenarioId;
    }

    // First level ('beginner') starts with the interactive tutorial (with Skip Tutorial button)
    if (this.activeScenarioId === 'beginner' && !skipTutorial && !this.isTutorialMode && this.interactiveTutorial) {
      this.startInteractiveTutorial();
      return;
    }

    this.gameState = 'PLAYING';
    this.isRunning = true;
    this.isPaused = false;
    this.isTutorialOpen = false;
    this.isScenarioModalOpen = false;
    this.isGameOver = false;
    this.scenarioModal?.classList.add('hidden');
    this.tutorialModal?.classList.add('hidden');
    this.pauseModal?.classList.add('hidden');
    this.gameOverModal?.classList.add('hidden');
    this.mainMenuOverlay?.classList.add('hidden');
    this.hudOverlay?.classList.remove('hidden');

    // Wipe any leftover bosses, powerups, upgrades, cables, and state from any previous run
    this.resetRunState();

    // Rebuild warehouse for this scenario
    this.initWarehouseMap(this.activeScenarioId);
    this.floorPattern = null; // Force floor pattern rebuild for new dimensions

    // Place player at warehouse center / central cross-aisle walkway
    this.player.x = CONFIG.WORLD.WIDTH / 2;
    this.player.y = (this.activeScenarioId === 'beginner' || this.racks.length === 50)
      ? 982
      : CONFIG.WORLD.HEIGHT / 2;
    this.player.vx = 0;
    this.player.vy = 0;
    this.camera.x = this.player.x;
    this.camera.y = this.player.y;
    this.camera.targetX = this.player.x;
    this.camera.targetY = this.player.y;

    this.resizeCanvas();
    this.sound.init();
    this.sound.playUpgrade();
    const scenarioName = CONFIG.SCENARIOS[this.activeScenarioId]?.name || 'UNKNOWN';
    this.showTemporaryToast(`🚀 ${scenarioName} SHIFT STARTED // MONITOR WAREHOUSE NODES`, '⚡');
    this.keys = {};
  }

  startNewGame(scenarioId) {
    this.startGame(scenarioId);
  }

  checkLocalQuickSave() {
    const btnContinue = document.getElementById('btn-menu-continue');
    if (!btnContinue) return;
    try {
      const qs = localStorage.getItem('cabled_in_quicksave');
      if (qs) {
        btnContinue.classList.remove('hidden');
      } else {
        btnContinue.classList.add('hidden');
      }
    } catch (e) {
      btnContinue.classList.add('hidden');
    }
  }

  quickSaveToBrowser() {
    // Prevent saving during active boss encounter
    if (this.activeBoss && this.activeBoss.isAlive) {
      this.sound.playTerminalFail();
      this.showTemporaryToast('⚠️ EMERGENCY PROTOCOL: CANNOT SAVE RUN DURING ACTIVE BOSS ENCOUNTER!', '⚠️');
      return;
    }

    try {
      const saveData = this.serializeSaveData();
      localStorage.setItem('cabled_in_quicksave', JSON.stringify(saveData));
      this.checkLocalQuickSave();
      this.sound.playUpgrade();
      this.showTemporaryToast('💾 RUN QUICK-SAVED TO BROWSER STORAGE!', '✅');
    } catch (err) {
      console.error('Quick-save failed:', err);
      this.sound.playTerminalFail();
      this.showTemporaryToast('❌ ERROR SAVING TO BROWSER STORAGE!');
    }
  }

  loadQuickSaveFromBrowser() {
    try {
      const qs = localStorage.getItem('cabled_in_quicksave');
      if (!qs) {
        this.showTemporaryToast('⚠️ NO SAVED RUN FOUND IN BROWSER STORAGE!');
        return;
      }
      const data = JSON.parse(qs);
      this.pendingLoadedRunData = data;
      this.showRunPreviewModal(data);
    } catch (err) {
      console.error('Failed to load quick-save:', err);
      this.showTemporaryToast('❌ INVALID BROWSER SAVE DATA!');
    }
  }

  returnToMainMenu() {
    this.gameState = 'MENU';
    this.isPaused = false;
    this.isGameOver = false;
    this.isTutorialOpen = false;
    this.isScenarioModalOpen = false;
    this.scenarioModal?.classList.add('hidden');
    this.gameOverModal?.classList.add('hidden');
    this.runPreviewModal?.classList.add('hidden');
    this.leaderboardModal?.classList.add('hidden');
    this.resumeCountdownOverlay?.classList.add('hidden');
    if (this.isCannonAiming) this.cancelCannonAim();
    if (this.isFirewallAiming) this.cancelFirewallAim();
    if (this.interactiveTutorial?.isActive) {
      this.interactiveTutorial.stop();
    }
    this.resetRunState();

    this.tutorialModal?.classList.add('hidden');
    this.pauseModal?.classList.add('hidden');
    this.hudOverlay?.classList.add('hidden');
    this.mainMenuOverlay?.classList.remove('hidden');
    this.checkLocalQuickSave();
    this.keys = {};
  }

  // ==========================================================================
  // Save & Load Run State Management System (.json file export/import)
  // ==========================================================================
  serializeSaveData() {
    const rackStates = this.racks.map(r => {
      let errData = null;
      if (r.isFailing && r.error) {
        errData = {
          type: r.error.type,
          partnerId: r.error.partnerId || r.error.partnerRack?.id || null,
          targetId: r.error.targetRack?.id || null,
          hopIds: r.error.hops ? r.error.hops.map(h => h.id) : null,
          code: r.error.code || null,
          hasBeenInspected: Boolean(r.error.hasBeenInspected),
          description: r.error.description || ''
        };
      }
      return {
        id: r.id,
        x: r.x,
        y: r.y,
        uptime: r.uptime,
        isFailing: r.isFailing,
        isDestroyed: r.isDestroyed,
        isUpgraded: Boolean(r.isUpgraded),
        failDuration: r.failDuration,
        isShutdown: Boolean(r.isShutdown),
        isVirusInfected: Boolean(r.isVirusInfected),
        code: r.code,
        error: errData
      };
    });

    const activeCableData = this.activeCable ? {
      type: this.activeCable instanceof MultiHopCable ? 'MultiHopCable' :
        (this.activeCable instanceof RestraintRope ? 'RestraintRope' :
          (this.activeCable instanceof ContainmentWire ? 'ContainmentWire' : 'PatchCable')),
      sourceId: this.activeCable.sourceRack?.id || null,
      targetId: this.activeCable.targetRack?.id || null,
      hopIds: this.activeCable.hops ? this.activeCable.hops.map(h => h.id) : null,
      currentHopIndex: this.activeCable.currentHopIndex || 0
    } : null;

    const connectedCablesData = this.connectedCables.map(c => ({
      sourceId: c.sourceRack?.id || null,
      targetId: c.targetRack?.id || null,
      hopIds: c.hops ? c.hops.map(h => h.id) : null
    }));

    const scenarioId = this.activeScenarioId || 'beginner';
    const scenarioConfig = CONFIG.SCENARIOS ? CONFIG.SCENARIOS[scenarioId] : null;

    return {
      version: '1.3.0',
      timestamp: new Date().toISOString(),
      formattedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
      scenarioId: scenarioId,
      scenarioName: scenarioConfig?.name || (scenarioId === 'beginner' ? 'BEGINNER DEPLOYMENT' : 'CLASSIC WAREHOUSE'),
      gameTime: this.gameTime,
      credits: this.credits,
      currentBossWave: this.currentBossWave || 0,
      activeBuffs: { ...(this.activeBuffs || { nitro: 0, grip: 0 }) },
      unlockedErrors: Array.from(this.unlockedErrors || []),
      player: {
        x: this.player.x,
        y: this.player.y,
        vx: this.player.vx,
        vy: this.player.vy,
        hp: this.player.hp,
        maxHp: this.player.maxHp,
        permanentSpeedBonus: this.player.permanentSpeedBonus || 0,
        permanentFrictionBonus: this.player.permanentFrictionBonus || 0,
        permanentReachBonus: this.player.permanentReachBonus || 0,
        hasNitrous: Boolean(this.player.hasNitrous),
        nitrousTimer: this.player.nitrousTimer || 0,
        nitrousCooldown: this.player.nitrousCooldown || 0,
        hasSlalomSprings: Boolean(this.player.hasSlalomSprings),
        hasTeflonSkids: Boolean(this.player.hasTeflonSkids),
        hasSpikedBumper: Boolean(this.player.hasSpikedBumper),
        hasEmpShockwave: Boolean(this.player.hasEmpShockwave),
        empCooldown: this.player.empCooldown || 0,
        hasHexDecoder: Boolean(this.player.hasHexDecoder),
        hasSuperReel: Boolean(this.player.hasSuperReel),
        hasPhaseDash: Boolean(this.player.hasPhaseDash),
        dashCooldown: this.player.dashCooldown || 0,
        hasCryoShield: Boolean(this.player.hasCryoShield),
        cryoShieldCooldown: this.player.cryoShieldCooldown || 0,
        hasPatchDrone: Boolean(this.player.hasPatchDrone),
        hasTriLink: Boolean(this.player.hasTriLink),
        hasNanotechHub: Boolean(this.player.hasNanotechHub),
        adrenalineTimer: this.player.adrenalineTimer || 0,
        defibrillatorCharges: this.player.defibrillatorCharges || 0
      },
      upgrades: {
        energyDrinkPurchases: this.energyDrinkPurchases || 0,
        magnetPurchases: this.magnetPurchases || 0,
        reachExtenderPurchases: this.reachExtenderPurchases || 0,
        cannonCharges: this.cannonCharges || 0,
        cannonCooldown: this.cannonCooldown || 0,
        emergencyCannonCooldown: this.emergencyCannonCooldown || 0,
        cannonPuckTimer: this.cannonPuckTimer || 0,
        hasPortableTerminal: Boolean(this.hasPortableTerminal),
        portableTerminalsLimit: this.portableTerminalsLimit || (this.hasPortableTerminal ? 1 : 0),
        portableTerminals: (this.portableTerminals || []).map(t => ({ x: t.x, y: t.y })),
        portableTerminal: this.portableTerminal ? { x: this.portableTerminal.x, y: this.portableTerminal.y } : null,
        shopClearanceLevel: this.shopClearanceLevel || 0,
        powerupMaxLimitBonus: this.powerupMaxLimitBonus || 0,
        hasTeleporterItem: Boolean(this.hasTeleporterItem),
        teleporterKitsOwned: this.teleporterKitsOwned || (this.hasTeleporterItem ? 1 : 0),
        teleportCooldown: this.teleportCooldown || 0,
        teleporterNodes: (this.teleporterNodes || []).map(n => ({
          id: n.id,
          name: n.name,
          x: n.x,
          y: n.y,
          color: n.color,
          secondaryColor: n.secondaryColor
        })),
        hasYieldBonds: Boolean(this.hasYieldBonds),
        hasFireExtinguisher: Boolean(this.hasFireExtinguisher),
        hasCryoCanister: Boolean(this.hasCryoCanister),
        firewallCharges: this.firewallCharges || 0,
        firewallCooldown: this.firewallCooldown || 0,
        scannedPins: Array.isArray(this.scannedPins) ? this.scannedPins.slice() : [],
        hasQuarantineBarrier: Boolean(this.hasQuarantineBarrier),
        emfPylonsRemaining: this.emfPylonsRemaining || 0,
        deployedPylons: (this.deployedPylons || []).map(p => ({
          id: p.id,
          x: p.x,
          y: p.y
        })),
        scramLimpetsRemaining: this.scramLimpetsRemaining || 0,
        adrenalineTimer: this.adrenalineTimer || 0,
        activeSynergies: { ...this.activeSynergies }
      },
      racks: rackStates,
      activeCable: activeCableData,
      connectedCables: connectedCablesData
    };
  }

  downloadSaveFile() {
    // Prevent saving during active boss encounter
    if (this.activeBoss && this.activeBoss.isAlive) {
      this.sound.playTerminalFail();
      this.showTemporaryToast('⚠️ EMERGENCY PROTOCOL: CANNOT SAVE RUN DURING ACTIVE BOSS ENCOUNTER!', '⚠️');
      return;
    }

    try {
      const saveData = this.serializeSaveData();
      const jsonStr = JSON.stringify(saveData, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const timeTag = Math.floor(this.gameTime);
      a.href = url;
      a.download = `cabled_in_save_t${timeTag}s_${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      this.sound.playUpgrade();
      this.showTemporaryToast('💾 RUN STATE SAVED & DOWNLOADED AS JSON!', '✅');
    } catch (err) {
      console.error('Save file generation failed:', err);
      this.sound.playTerminalFail();
      this.showTemporaryToast('❌ ERROR GENERATING SAVE FILE!');
    }
  }

  openSaveFilePicker() {
    if (this.saveFileInput) {
      this.saveFileInput.value = '';
      this.saveFileInput.click();
    }
  }

  handleSaveFileSelected(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (!data || !data.player || !Array.isArray(data.racks)) {
          throw new Error('Invalid or corrupted Cabled In save file schema.');
        }
        this.pendingLoadedRunData = data;
        this.showRunPreviewModal(data);
      } catch (err) {
        console.error('Failed to parse save file:', err);
        this.sound.playTerminalFail();
        alert('Could not read save file: ' + err.message);
      }
    };
    reader.readAsText(file);
  }

  showRunPreviewModal(data) {
    if (this.previewScenarioName) {
      const sName = data.scenarioName || (data.scenarioId ? (CONFIG.SCENARIOS?.[data.scenarioId]?.name || data.scenarioId.toUpperCase()) : 'CLASSIC WAREHOUSE');
      this.previewScenarioName.textContent = sName;
    }

    if (this.previewShiftTime) {
      const totalSec = Math.floor(data.gameTime || 0);
      const m = Math.floor(totalSec / 60);
      const s = totalSec % 60;
      this.previewShiftTime.textContent = `${m}m ${String(s).padStart(2, '0')}s`;
    }

    if (this.previewRacksHealth) {
      const totalRacks = data.racks?.length || 0;
      const destroyed = data.racks ? data.racks.filter(r => r.isDestroyed).length : 0;
      const operational = totalRacks - destroyed;
      const pct = totalRacks > 0 ? Math.round((operational / totalRacks) * 100) : 100;
      this.previewRacksHealth.textContent = `${pct}% Online (${operational}/${totalRacks})`;
    }

    if (this.previewActiveFaults) {
      const faults = data.racks ? data.racks.filter(r => r.isFailing && !r.isDestroyed).length : 0;
      this.previewActiveFaults.textContent = faults === 1 ? '1 Fault Active' : `${faults} Faults Active`;
    }

    if (this.previewCredits) {
      this.previewCredits.textContent = `${data.credits ?? 0} ⚡`;
    }

    if (this.previewBossWave) {
      this.previewBossWave.textContent = `Wave ${data.currentBossWave || 1}`;
    }

    if (this.previewPlayerHp) {
      const curHp = data.player?.hp ?? 100;
      const maxHp = data.player?.maxHp ?? 100;
      this.previewPlayerHp.textContent = `${curHp} / ${maxHp}`;
    }

    if (this.previewSaveDate) {
      this.previewSaveDate.textContent = data.formattedDate || data.timestamp || 'Unknown';
    }

    if (this.previewPowerupsList) {
      const p = data.player || {};
      const u = data.upgrades || {};
      const items = [];
      if (u.energyDrinkPurchases) items.push(`🥤 Energy Drinks x${u.energyDrinkPurchases}`);
      if (p.hasNitrous) items.push('🚀 Nitrous Boost');
      if (p.hasSlalomSprings) items.push('🌀 Slalom Springs');
      if (p.hasTeflonSkids) items.push('⛸️ Teflon Skids');
      if (p.hasSpikedBumper) items.push('🛡️ Spiked Bumper');
      if (p.hasEmpShockwave) items.push('⚡ EMP Shockwave');
      if (p.hasHexDecoder) items.push('📶 Hex Decoder');
      if (p.hasSuperReel) items.push('🎣 Super Reel');
      if (p.hasCryoShield) items.push('🛡️ Cryo Deflector Shield');
      if (p.hasPhaseDash) items.push('⚡ Phase Dash Module');
      if (p.hasPatchDrone) items.push('🛸 Sentry Patch Drone');
      if (p.hasTriLink) items.push('🔗 Tri-Link Multi-Scanner');
      if (p.hasNanotechHub) items.push('🔬 Nanotech Repair Hub');
      if (p.defibrillatorCharges) items.push(`💉 Defibrillator x${p.defibrillatorCharges}`);
      if (u.cannonCharges > 1) items.push(`🎯 Kinetic Cannon x${u.cannonCharges}`);
      if (u.hasTeleporterItem) items.push('🌌 Quantum Teleporter');
      if (u.hasPortableTerminal) items.push('💻 Field NOC Terminal');
      if (u.shopClearanceLevel) items.push(`🔓 Clearance Lv.${u.shopClearanceLevel}`);
      if (u.hasYieldBonds) items.push('📈 High-Yield Bonds');
      if (u.hasFireExtinguisher || u.hasCryoCanister) items.push('🧯 Fire Extinguisher');
      if (u.hasQuarantineBarrier) items.push('🟡 Quarantine Barrier');
      if (u.emfPylonsRemaining) items.push(`📡 EMF Pylons x${u.emfPylonsRemaining}`);
      if (u.scramLimpetsRemaining) items.push(`🧲 SCRAM Limpets x${u.scramLimpetsRemaining}`);
      if (u.activeSynergies?.drift > 0) items.push(`🏎️ Synergy: Drift T${u.activeSynergies.drift}`);
      if (u.activeSynergies?.combat > 0) items.push(`🛡️ Synergy: Combat T${u.activeSynergies.combat}`);
      if (u.activeSynergies?.netops > 0) items.push(`⚡ Synergy: NetOps T${u.activeSynergies.netops}`);

      this.previewPowerupsList.innerHTML = items.length > 0
        ? items.map(it => `<span class="preview-chip">${it}</span>`).join(' ')
        : '<span style="color: #64748b;">No upgrades installed</span>';
    }

    this.runPreviewModal?.classList.remove('hidden');
    this.sound.playPowerup();
  }

  closeRunPreviewModal() {
    this.runPreviewModal?.classList.add('hidden');
    this.pendingLoadedRunData = null;
  }

  applyLoadedSave(data) {
    this.closeRunPreviewModal();

    this.gameState = 'PLAYING';
    this.isRunning = true;
    this.isPaused = false;
    this.isGameOver = false;
    this.isTerminalOpen = false;
    this.terminalModal?.classList.add('hidden');
    this.isShopOpen = false;
    this.shopModal?.classList.add('hidden');
    this.isTutorialOpen = false;
    this.tutorialModal?.classList.add('hidden');
    this.pauseModal?.classList.add('hidden');
    this.mainMenuOverlay?.classList.add('hidden');
    this.gameOverModal?.classList.add('hidden');
    this.hudOverlay?.classList.remove('hidden');

    // 1. Restore Scenario and Re-Initialize Warehouse Map Dimensions & Stations
    this.activeScenarioId = data.scenarioId || (data.racks && data.racks.length <= 60 ? 'beginner' : 'classic');
    this.initWarehouseMap(this.activeScenarioId, true);
    this.floorPattern = null;
    this.resizeCanvas();

    // 2. Restore Clocks, Progression & Buffs
    this.gameTime = data.gameTime || 0;
    this.credits = data.credits || 0;
    this.currentBossWave = data.currentBossWave || 0;
    this.activeBuffs = {
      nitro: data.activeBuffs?.nitro || 0,
      grip: data.activeBuffs?.grip || 0
    };
    this.unlockedErrors = new Set(Array.isArray(data.unlockedErrors) ? data.unlockedErrors : []);
    this.activeBoss = null;
    this.bugBoss = null;
    this.bossSpawned = false;
    this.smallBugs = [];

    // 3. Restore Player Coordinates, Cooldowns & Powerups
    const pData = data.player || {};
    this.player.x = pData.x ?? CONFIG.WORLD.WIDTH / 2;
    this.player.y = pData.y ?? CONFIG.WORLD.HEIGHT / 2;
    this.player.vx = pData.vx ?? 0;
    this.player.vy = pData.vy ?? 0;
    this.player.hp = pData.hp ?? 100;
    this.player.maxHp = pData.maxHp ?? 100;
    this.player.permanentSpeedBonus = pData.permanentSpeedBonus ?? 0;
    this.player.permanentFrictionBonus = pData.permanentFrictionBonus ?? 0;
    this.player.permanentReachBonus = pData.permanentReachBonus ?? 0;
    this.player.hasNitrous = Boolean(pData.hasNitrous);
    this.player.nitrousTimer = pData.nitrousTimer ?? 0;
    this.player.nitrousCooldown = pData.nitrousCooldown ?? 0;
    this.player.hasSlalomSprings = Boolean(pData.hasSlalomSprings);
    this.player.hasTeflonSkids = Boolean(pData.hasTeflonSkids);
    this.player.hasSpikedBumper = Boolean(pData.hasSpikedBumper);
    this.player.hasEmpShockwave = Boolean(pData.hasEmpShockwave);
    this.player.empCooldown = pData.empCooldown ?? 0;
    this.player.hasHexDecoder = Boolean(pData.hasHexDecoder);
    this.player.hasSuperReel = Boolean(pData.hasSuperReel);
    this.player.hasPhaseDash = Boolean(pData.hasPhaseDash);
    this.player.dashCooldown = pData.dashCooldown ?? 0;
    this.player.hasCryoShield = Boolean(pData.hasCryoShield);
    this.player.cryoShieldCooldown = pData.cryoShieldCooldown ?? 0;
    this.player.hasNanotechHub = Boolean(pData.hasNanotechHub);
    this.player.adrenalineTimer = pData.adrenalineTimer ?? 0;
    this.player.defibrillatorCharges = pData.defibrillatorCharges ?? 0;

    // Restore Patch Drone & Tri-Link
    this.player.hasPatchDrone = Boolean(pData.hasPatchDrone);
    this.player.hasTriLink = Boolean(pData.hasTriLink);
    if (this.player.hasPatchDrone) {
      this.patchDrone = new PatchDroneEntity(this.player);
    } else {
      this.patchDrone = null;
    }

    // 4. Restore Upgrades, Supplies & Synergies
    const uData = data.upgrades || {};
    this.energyDrinkPurchases = uData.energyDrinkPurchases ?? 0;
    this.magnetPurchases = 0; // Magnet deprecated
    this.reachExtenderPurchases = uData.reachExtenderPurchases ?? 0;
    this.cannonCharges = uData.cannonCharges ?? 1;
    this.emergencyCannonCooldown = uData.emergencyCannonCooldown ?? 0;
    this.cannonPuckTimer = uData.cannonPuckTimer ?? 0;
    this.hasTeleporterItem = Boolean(uData.hasTeleporterItem);
    this.teleportCooldown = uData.teleportCooldown ?? 0;
    this.hasYieldBonds = Boolean(uData.hasYieldBonds);
    this.hasPortableTerminal = Boolean(uData.hasPortableTerminal);
    this.hasFireExtinguisher = Boolean(uData.hasFireExtinguisher);
    this.hasCryoCanister = Boolean(uData.hasCryoCanister || uData.hasFireExtinguisher);
    this.firewallCharges = uData.firewallCharges ?? 0;
    this.firewallCooldown = uData.firewallCooldown ?? 0;
    this.scannedPins = Array.isArray(uData.scannedPins) ? uData.scannedPins.slice() : [];
    this.extraCables = [];
    this.activeFirewalls = [];
    this.isFirewallAiming = false;
    this.terminalHoldMode = null;
    this.terminalHoldTime = 0;
    this.terminalHoldStation = null;
    this.terminalBatchRebootRacks = [];
    this.hasQuarantineBarrier = Boolean(uData.hasQuarantineBarrier);
    this.shopClearanceLevel = uData.shopClearanceLevel ?? 0;
    this.powerupMaxLimitBonus = uData.powerupMaxLimitBonus ?? 0;
    this.emfPylonsRemaining = uData.emfPylonsRemaining ?? 0;
    this.scramLimpetsRemaining = uData.scramLimpetsRemaining ?? 0;
    this.adrenalineTimer = uData.adrenalineTimer ?? 0;

    // Restore Deployed EMF Pylons
    this.deployedPylons = [];
    if (Array.isArray(uData.deployedPylons)) {
      uData.deployedPylons.forEach(p => {
        if (p && typeof p.x === 'number' && typeof p.y === 'number') {
          this.deployedPylons.push(new EMFGroundingPylon(p.x, p.y, p.id || (this.deployedPylons.length + 1)));
        }
      });
    }

    this.hasPortableTerminal = Boolean(uData.hasPortableTerminal);
    this.portableTerminalsLimit = uData.portableTerminalsLimit || (uData.hasPortableTerminal ? 1 : 0);
    this.portableTerminals = [];
    if (Array.isArray(uData.portableTerminals)) {
      uData.portableTerminals.forEach(t => {
        if (t && typeof t.x === 'number' && typeof t.y === 'number') {
          this.portableTerminals.push(new PortableTerminalStation(t.x, t.y));
        }
      });
    }
    if (this.portableTerminals.length > 0) {
      this.portableTerminal = this.portableTerminals[0];
    } else if (uData.portableTerminal && typeof uData.portableTerminal.x === 'number') {
      this.portableTerminal = new PortableTerminalStation(uData.portableTerminal.x, uData.portableTerminal.y);
      this.portableTerminals.push(this.portableTerminal);
    } else {
      this.portableTerminal = null;
    }

    if (uData.activeSynergies) {
      this.activeSynergies = { ...uData.activeSynergies };
    } else {
      this.calculateSynergies();
    }

    // Restore Quantum Teleporters & Cooldowns
    this.hasTeleporterItem = Boolean(uData.hasTeleporterItem);
    this.teleporterKitsOwned = uData.teleporterKitsOwned || (uData.hasTeleporterItem ? 1 : 0);
    this.cannonCooldown = uData.cannonCooldown || 0;
    this.teleporterNodes = [];
    if (Array.isArray(uData.teleporterNodes)) {
      uData.teleporterNodes.forEach(n => {
        const isAlpha = (n.id === 'alpha' || (typeof n.id === 'string' && n.id.endsWith('_a')));
        const defaultColor = isAlpha ? (CONFIG.COLORS?.TELEPORTER_ALPHA ?? '#00f3ff') : (CONFIG.COLORS?.TELEPORTER_BETA ?? '#e024c3');
        const defaultSecColor = isAlpha ? '#00ff9d' : '#ff007f';
        const tNode = new TeleporterNode(
          n.id,
          n.x,
          n.y,
          n.name || (isAlpha ? 'NODE α' : 'NODE β'),
          n.color || defaultColor,
          n.secondaryColor || defaultSecColor
        );
        this.teleporterNodes.push(tNode);
      });
    }

    // Center camera on player's saved position
    this.camera.x = this.player.x;
    this.camera.y = this.player.y;
    this.camera.targetX = this.player.x;
    this.camera.targetY = this.player.y;

    // 5. Restore Server Racks & Error States
    if (Array.isArray(data.racks)) {
      const rackMap = new Map();
      data.racks.forEach(rState => {
        let rack = this.racks.find(r => r.id === rState.id);
        if (rack) {
          rack.uptime = rState.uptime ?? 100;
          rack.isFailing = Boolean(rState.isFailing);
          rack.isDestroyed = Boolean(rState.isDestroyed);
          rack.isUpgraded = Boolean(rState.isUpgraded);
          rack.failDuration = rState.failDuration ?? 0;
          rack.isShutdown = Boolean(rState.isShutdown);
          rack.isVirusInfected = Boolean(rState.isVirusInfected);
          rack.code = rState.code || rack.code;
          rack.error = null;
          rackMap.set(rack.id, { rack, state: rState });
        }
      });

      // Restore rack error references (partners, hops, descriptions)
      rackMap.forEach(({ rack, state }) => {
        if (state.isFailing && state.error) {
          const e = state.error;
          rack.error = {
            type: e.type,
            code: e.code || rack.code,
            hasBeenInspected: Boolean(e.hasBeenInspected),
            description: e.description || ''
          };
          if (e.partnerId) {
            const partner = this.racks.find(r => r.id === e.partnerId);
            if (partner) {
              rack.error.partnerRack = partner;
              rack.error.partnerId = partner.id;
            }
          }
          if (e.targetId) {
            const tgt = this.racks.find(r => r.id === e.targetId);
            if (tgt) rack.error.targetRack = tgt;
          }
          if (Array.isArray(e.hopIds)) {
            rack.error.hops = e.hopIds.map(hid => this.racks.find(r => r.id === hid)).filter(Boolean);
          }
        }
      });
    }

    // 6. Restore Cables
    this.activeCable = null;
    this.connectedCables = [];

    if (Array.isArray(data.connectedCables)) {
      data.connectedCables.forEach(cData => {
        const src = this.racks.find(r => r.id === cData.sourceId);
        const tgt = this.racks.find(r => r.id === cData.targetId);
        if (src && tgt) {
          const cable = new PatchCable(src, tgt);
          cable.isConnected = true;
          this.connectedCables.push(cable);
        }
      });
    }

    if (data.activeCable && data.activeCable.sourceId) {
      const src = this.racks.find(r => r.id === data.activeCable.sourceId);
      const tgt = this.racks.find(r => r.id === data.activeCable.targetId);
      if (src && tgt && data.activeCable.type === 'PatchCable') {
        this.activeCable = new PatchCable(src, tgt);
      } else if (src && Array.isArray(data.activeCable.hopIds) && data.activeCable.type === 'MultiHopCable') {
        const hops = data.activeCable.hopIds.map(hid => this.racks.find(r => r.id === hid)).filter(Boolean);
        if (hops.length > 0) {
          const mhc = new MultiHopCable(src, hops);
          mhc.currentHopIndex = data.activeCable.currentHopIndex || 0;
          this.activeCable = mhc;
        }
      }
    }

    this.calculateSynergies();
    this.updatePlayerHealthUI();
    this.updateCreditsUI();
    this.updateBuffDisplay();
    this.updateShopButtons();
    this.updateObjectiveUI();

    // Start 3-Second Countdown before operator movement resumes
    this.startResumeCountdown();
  }

  startResumeCountdown() {
    this.isResumingFromSave = true;
    this.gameState = 'COUNTDOWN';
    this.resumeCountdownTimer = 3.0;
    if (this.countdownNumber) this.countdownNumber.textContent = '3';
    this.resumeCountdownOverlay?.classList.remove('hidden');
    this.sound.playKey();
  }

  // ==========================================================================
  // Endless Leaderboard Records & Game Over Handling
  // ==========================================================================
  getMaxAllowedServerLoss() {
    const is50ServerMap = (
      this.activeScenarioId === 'beginner' ||
      (this.racks && this.racks.length === 50) ||
      CONFIG.SCENARIOS[this.activeScenarioId]?.serverCount === 50
    );
    return is50ServerMap ? 10 : 20;
  }

  triggerGameOver(reason = 'SERVER_LOSS_LIMIT') {
    this.isGameOver = true;
    this.gameState = 'GAME_OVER';
    if (this.isCannonAiming) this.cancelCannonAim();
    this.sound.playExplosion();

    // Dynamic Game Over messaging based on loss condition
    const titleEl = document.getElementById('go-title');
    const headlineEl = document.getElementById('go-headline') || this.gameOverModal?.querySelector('.game-over-headline');
    const descEl = document.getElementById('go-desc') || this.gameOverModal?.querySelector('.game-over-desc');

    if (reason === 'BOSS_DEFEAT') {
      const boss = this.activeBoss || this.bugBoss;
      const bossName = boss?.name || 'DEFCON 1 BOSS';
      if (titleEl) titleEl.textContent = 'COMBAT CASUALTY // OPERATOR DOWN';
      if (headlineEl) headlineEl.innerHTML = `☠️ MAINTENANCE CART DESTROYED BY ${bossName}`;
      if (descEl) descEl.textContent = 'Your cart sustained critical chassis failure during combat against the boss entity. Shift terminated.';
    } else {
      const destroyedCount = this.racks ? this.racks.filter(r => r.isDestroyed).length : 0;
      const maxAllowed = this.getMaxAllowedServerLoss();
      const is50Server = (this.activeScenarioId === 'beginner' || (this.racks && this.racks.length === 50) || CONFIG.SCENARIOS[this.activeScenarioId]?.serverCount === 50);
      if (titleEl) titleEl.textContent = 'CASCADE TERMINATION // DATA CENTER OFFLINE';
      if (headlineEl) headlineEl.innerHTML = `💥 CRITICAL SERVER LOSS LIMIT REACHED (${destroyedCount}/${maxAllowed} DESTROYED)`;
      if (descEl) descEl.textContent = `The facility reached the critical threshold of ${maxAllowed} destroyed server racks (${is50Server ? '50-Server Training Facility' : 'Main Warehouse'}). Cascade collapse is irreversible.`;
    }

    // Calculate run statistics
    const totalSec = Math.floor(this.gameTime || 0);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    const durStr = `${m}m ${String(s).padStart(2, '0')}s`;

    if (this.goDuration) this.goDuration.textContent = durStr;
    if (this.goBosses) this.goBosses.textContent = `${this.currentBossWave || 0}`;
    if (this.goCredits) this.goCredits.textContent = `${this.credits} ⚡`;

    const isNewRecord = this.recordLeaderboardEntry({
      durationSec: totalSec,
      durationStr: durStr,
      bossesCleared: this.currentBossWave || 0,
      credits: this.credits,
      dateStr: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    });

    if (this.goRecord) {
      this.goRecord.textContent = isNewRecord ? '⭐ NEW RECORD SAVED!' : 'SHIFT LOGGED';
      this.goRecord.style.color = isNewRecord ? '#ffb800' : '#a855f7';
    }

    // Completely delete all active bosses, powerups, upgrades, companions, and gadgets on death
    if (this.interactiveTutorial?.isActive) {
      this.interactiveTutorial.stop();
    }
    this.resetRunState({ preserveMap: true, preserveGameOver: true });

    this.gameOverModal?.classList.remove('hidden');
    this.sound.playAlarm();
  }

  getLeaderboardRecords() {
    try {
      const raw = localStorage.getItem('cabled_in_leaderboard');
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.warn('Failed to parse leaderboard:', e);
      return [];
    }
  }

  recordLeaderboardEntry(entry) {
    const records = this.getLeaderboardRecords();
    records.push(entry);
    records.sort((a, b) => (b.durationSec || 0) - (a.durationSec || 0));
    const trimmed = records.slice(0, 10);
    try {
      localStorage.setItem('cabled_in_leaderboard', JSON.stringify(trimmed));
    } catch (e) {
      console.warn('Failed to store leaderboard:', e);
    }
    return trimmed[0]?.durationSec === entry.durationSec;
  }

  openLeaderboard() {
    this.renderLeaderboardTable();
    this.leaderboardModal?.classList.remove('hidden');
    this.sound.playKey();
  }

  closeLeaderboard() {
    this.leaderboardModal?.classList.add('hidden');
  }

  renderLeaderboardTable() {
    if (!this.leaderboardTbody) return;
    const records = this.getLeaderboardRecords();
    this.leaderboardTbody.innerHTML = '';

    if (records.length === 0) {
      const row = document.createElement('tr');
      row.innerHTML = '<td colspan="5" style="text-align: center; color: #64748b; padding: 22px;">NO RECORDED RUNS YET. START A SHIFT TO RECORD YOUR SURVIVAL TIME!</td>';
      this.leaderboardTbody.appendChild(row);
      return;
    }

    records.forEach((rec, idx) => {
      const row = document.createElement('tr');
      const rankBadge = idx === 0 ? '🥇 1ST' : (idx === 1 ? '🥈 2ND' : (idx === 2 ? '🥉 3RD' : `#${idx + 1}`));
      row.innerHTML = `
        <td style="font-weight: 700; color: ${idx === 0 ? '#ffb800' : (idx === 1 ? '#00f3ff' : '#94a3b8')};">${rankBadge}</td>
        <td style="color: #00ff9d; font-weight: 700;">${rec.durationStr || '0m 00s'}</td>
        <td style="color: #ffaa00;">${rec.bossesCleared ?? 0} Waves</td>
        <td style="color: #00f3ff;">${rec.credits ?? 0} ⚡</td>
        <td style="color: #64748b;">${rec.dateStr || '--'}</td>
      `;
      this.leaderboardTbody.appendChild(row);
    });
  }

  clearLeaderboard() {
    if (confirm('Are you sure you want to reset your local data center uptime records?')) {
      localStorage.removeItem('cabled_in_leaderboard');
      this.renderLeaderboardTable();
      this.sound.playKey();
    }
  }

  // ==========================================================================
  // Kinetic Cannon Slingshot & Air Hockey Puck System
  // ==========================================================================
  armCannon() {
    if (this.interactiveTutorial?.isActive && !this.interactiveTutorial.isFeatureAllowed('cannon')) {
      this.sound?.playTerminalFail?.();
      this.showTemporaryToast('🔒 KINETIC CANNON LOCKED — Unlocked in Lesson 10!', '🎯');
      return;
    }
    if (this.cannonCharges <= 0) {
      this.sound.playError();
      this.showTemporaryToast('❌ NO CANNON CHARGES // PURCHASE AT SOUTH IT SUPPLY DEPOT');
      return;
    }
    if ((this.cannonCooldown || 0) > 0) {
      this.sound?.playTerminalFail?.();
      this.showTemporaryToast(`⏳ KINETIC CANNON RECHARGING (${this.cannonCooldown.toFixed(1)}s REMAINING)`);
      return;
    }
    if (this.isShopOpen) this.closeShop();
    if (this.isTerminalOpen) this.closeTerminal();
    this.isCannonAiming = true;
    this.sound.playTimeFreeze();
    this.showTemporaryToast('🎯 CANNON ARMED // AIM WITH MOUSE // CLICK OR [SPACE] TO LAUNCH // [ESC] CANCEL');
    this.updateBuffDisplay();
  }

  cancelCannonAim() {
    if (!this.isCannonAiming) return;
    this.isCannonAiming = false;
    this.sound.playKey();
    this.showTemporaryToast('🎯 CANNON AIM CANCELLED (CHARGE PRESERVED)');
    this.updateBuffDisplay();
  }

  fireCannon() {
    if (!this.isCannonAiming || this.cannonCharges <= 0) return;
    if ((this.cannonCooldown || 0) > 0) return;

    if (this.interactiveTutorial?.isActive) {
      this.interactiveTutorial.hasFiredCannon = true;
    }

    this.isCannonAiming = false;
    this.cannonCharges--;
    this.cannonCooldown = 10.0; // 10-second cooldown between cannon shots
    const boss = this.activeBoss || this.bugBoss;
    this.cannonLaunchDistance = (boss && boss.isAlive) ? Math.hypot(this.player.x - boss.x, this.player.y - boss.y) : 0;

    this.sound.playCannonLaunch();
    this.camera.shake(26, 0.5);

    const launchSpeed = CONFIG.CANNON.LAUNCH_SPEED ?? 2150;
    this.player.vx = Math.cos(this.aimAngle) * launchSpeed;
    this.player.vy = Math.sin(this.aimAngle) * launchSpeed;
    this.player.angle = this.aimAngle;
    this.cannonPuckTimer = CONFIG.CANNON.PUCK_GLIDE_TIME ?? 2.8;

    // Launch propulsion shockwave sparks behind player
    const backAngle = this.aimAngle + Math.PI;
    for (let i = 0; i < 35; i++) {
      const spread = (Math.random() - 0.5) * 1.4;
      const speed = 120 + Math.random() * 320;
      this.particles.particles.push({
        x: this.player.x - Math.cos(this.aimAngle) * this.player.radius,
        y: this.player.y - Math.sin(this.aimAngle) * this.player.radius,
        vx: Math.cos(backAngle + spread) * speed,
        vy: Math.sin(backAngle + spread) * speed,
        size: 2.5 + Math.random() * 3,
        color: Math.random() < 0.6 ? '#00f3ff' : '#ffffff',
        life: 1.0,
        decay: 1.6 + Math.random() * 1.8
      });
    }

    this.showTemporaryToast('💥 KINETIC CANNON FIRED! AIR HOCKEY PUCK GLIDE ENGAGED!');
    this.updateBuffDisplay();
    this.updateObjectiveUI();
  }

  calculateCannonTrajectory(maxDist = (CONFIG.CANNON.TRAJECTORY_MAX_DIST ?? 440)) {
    const startX = this.player.x;
    const startY = this.player.y;
    const dirX = Math.cos(this.aimAngle);
    const dirY = Math.sin(this.aimAngle);

    let closestT = maxDist;
    let hitNormal = null;
    let hitPoint = null;

    // Check server racks near the player
    for (const rack of this.racks) {
      if (Math.abs(rack.x + rack.width / 2 - startX) > maxDist + 100 ||
        Math.abs(rack.y + rack.height / 2 - startY) > maxDist + 100) {
        continue;
      }
      const minX = rack.x - this.player.radius;
      const maxX = rack.x + rack.width + this.player.radius;
      const minY = rack.y - this.player.radius;
      const maxY = rack.y + rack.height + this.player.radius;

      let tNear = -Infinity;
      let tFar = Infinity;
      let normalX = 0, normalY = 0;

      if (Math.abs(dirX) > 0.0001) {
        let t1 = (minX - startX) / dirX;
        let t2 = (maxX - startX) / dirX;
        let n1 = -1, n2 = 1;
        if (t1 > t2) { [t1, t2] = [t2, t1]; n1 = 1; n2 = -1; }
        if (t1 > tNear) { tNear = t1; normalX = n1; normalY = 0; }
        if (t2 < tFar) { tFar = t2; }
      } else {
        if (startX < minX || startX > maxX) continue;
      }

      if (Math.abs(dirY) > 0.0001) {
        let t1 = (minY - startY) / dirY;
        let t2 = (maxY - startY) / dirY;
        let n1 = -1, n2 = 1;
        if (t1 > t2) { [t1, t2] = [t2, t1]; n1 = 1; n2 = -1; }
        if (t1 > tNear) { tNear = t1; normalX = 0; normalY = n1; }
        if (t2 < tFar) { tFar = t2; }
      } else {
        if (startY < minY || startY > maxY) continue;
      }

      if (tNear <= tFar && tNear > 6 && tNear < closestT) {
        closestT = tNear;
        hitNormal = { x: normalX, y: normalY };
        hitPoint = { x: startX + dirX * closestT, y: startY + dirY * closestT };
      }
    }

    // Check world borders
    const bounds = [
      { nx: 1, ny: 0, dist: (this.player.radius - startX) / dirX },
      { nx: -1, ny: 0, dist: (CONFIG.WORLD.WIDTH - this.player.radius - startX) / dirX },
      { nx: 0, ny: 1, dist: (this.player.radius - startY) / dirY },
      { nx: 0, ny: -1, dist: (CONFIG.WORLD.HEIGHT - this.player.radius - startY) / dirY }
    ];

    for (const b of bounds) {
      if (b.dist > 6 && b.dist < closestT) {
        closestT = b.dist;
        hitNormal = { x: b.nx, y: b.ny };
        hitPoint = { x: startX + dirX * closestT, y: startY + dirY * closestT };
      }
    }

    const segments = [];
    const seg1End = hitPoint || { x: startX + dirX * maxDist, y: startY + dirY * maxDist };
    segments.push({
      startX, startY,
      endX: seg1End.x, endY: seg1End.y,
      dirX, dirY,
      len: closestT
    });

    // If an obstacle is struck and distance remains, predict the bounce bank shot!
    if (hitPoint && hitNormal && closestT < maxDist) {
      const remDist = maxDist - closestT;
      const dot = dirX * hitNormal.x + dirY * hitNormal.y;
      const refX = dirX - 2 * dot * hitNormal.x;
      const refY = dirY - 2 * dot * hitNormal.y;
      segments.push({
        startX: hitPoint.x, startY: hitPoint.y,
        endX: hitPoint.x + refX * remDist, endY: hitPoint.y + refY * remDist,
        dirX: refX, dirY: refY,
        len: remDist
      });
    }

    return { segments, hitPoint, hitNormal };
  }

  renderCannonAimingUI(ctx, cam) {
    // 1. Bullet-Time Freeze Vignette
    const vignette = ctx.createRadialGradient(
      this.viewportWidth / 2, this.viewportHeight / 2, this.viewportWidth * 0.15,
      this.viewportWidth / 2, this.viewportHeight / 2, this.viewportWidth * 0.75
    );
    vignette.addColorStop(0, 'rgba(0, 243, 255, 0.05)');
    vignette.addColorStop(0.7, 'rgba(3, 8, 22, 0.65)');
    vignette.addColorStop(1, 'rgba(1, 4, 12, 0.88)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, this.viewportWidth, this.viewportHeight);

    // 2. Trajectory Calculation (Angry Birds Dotted Line)
    const trajectory = this.calculateCannonTrajectory();
    const spacing = CONFIG.CANNON.DOT_SPACING ?? 20;
    const maxD = CONFIG.CANNON.TRAJECTORY_MAX_DIST ?? 440;
    let accumulatedDist = 0;

    for (let s = 0; s < trajectory.segments.length; s++) {
      const seg = trajectory.segments[s];
      let d = (spacing - (this.aimAnimOffset % spacing)) % spacing;

      while (d < seg.len) {
        const prog = d / seg.len;
        const wx = seg.startX + (seg.endX - seg.startX) * prog;
        const wy = seg.startY + (seg.endY - seg.startY) * prog;
        const sPos = cam.toScreen(wx, wy);

        const totalD = accumulatedDist + d;
        const taper = Math.max(0.35, 1.0 - (totalD / maxD) * 0.55);
        const dotR = 5.0 * taper;

        // Glow halo
        ctx.beginPath();
        ctx.arc(sPos.x, sPos.y, dotR + 3, 0, Math.PI * 2);
        ctx.fillStyle = s === 0 ? 'rgba(0, 243, 255, 0.35)' : 'rgba(255, 170, 0, 0.35)';
        ctx.fill();

        // Solid core
        ctx.beginPath();
        ctx.arc(sPos.x, sPos.y, dotR, 0, Math.PI * 2);
        ctx.fillStyle = s === 0 ? '#ffffff' : '#ffea79';
        ctx.fill();

        d += spacing;
      }
      accumulatedDist += seg.len;
    }

    // 3. Bank-Shot Bounce Ring (if obstacle is hit)
    if (trajectory.hitPoint) {
      const hitScreen = cam.toScreen(trajectory.hitPoint.x, trajectory.hitPoint.y);
      const pulse = 1.0 + 0.2 * Math.sin(performance.now() * 0.01);
      ctx.save();
      ctx.beginPath();
      ctx.arc(hitScreen.x, hitScreen.y, 14 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = '#00f3ff';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(hitScreen.x, hitScreen.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.restore();
    }

    // 4. Trajectory End Air-Hockey Puck Reticle
    const lastSeg = trajectory.segments[trajectory.segments.length - 1];
    const endPos = cam.toScreen(lastSeg.endX, lastSeg.endY);
    const endAngle = Math.atan2(lastSeg.dirY, lastSeg.dirX);

    ctx.save();
    ctx.translate(endPos.x, endPos.y);
    ctx.rotate(endAngle);

    // Aim chevron / puck icon
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.8)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#00f3ff';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-6, -7);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 5. Player Aim Reticle Aura
    const pPos = cam.toScreen(this.player.x, this.player.y);
    ctx.save();
    ctx.translate(pPos.x, pPos.y);
    const pulseRing = 1.0 + 0.15 * Math.sin(performance.now() * 0.012);
    ctx.beginPath();
    ctx.arc(0, 0, (this.player.radius + 14) * pulseRing, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, this.player.radius + 6, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // 6. Centered Screen Freeze HUD Prompt
    ctx.save();
    const promptY = this.viewportHeight - 95;
    const promptText = '🎯 CANNON ARMED // [LEFT CLICK / SPACE] FIRE SLINGSHOT  |  [ESC] CANCEL';
    ctx.font = 'bold 13px "Orbitron", sans-serif';
    const textW = ctx.measureText(promptText).width;
    const pad = 16;

    ctx.fillStyle = 'rgba(6, 12, 26, 0.94)';
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(this.viewportWidth / 2 - textW / 2 - pad, promptY - 16, textW + pad * 2, 32, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#00f3ff';
    ctx.textAlign = 'center';
    ctx.fillText(promptText, this.viewportWidth / 2, promptY + 5);
    ctx.restore();
  }

  // ==========================================================================
  // Tactical Firewall Bullet-Time Placement System (Boss 5 Counter-Charge)
  // ==========================================================================
  armFirewall() {
    if ((this.firewallCharges || 0) <= 0) {
      this.sound?.playTerminalFail?.();
      const cd = Math.ceil(this.firewallCooldown || 0);
      this.showTemporaryToast(
        cd > 0
          ? `⏳ NO FIREWALL CHARGES — SUPPLIES CLOSET RECHARGING (${cd}s)`
          : `🔥 NO FIREWALL CHARGES — RETRIEVE AT SOUTH SUPPLIES CLOSET!`,
        '🔥'
      );
      return false;
    }
    if (this.isShopOpen) this.closeShop();
    if (this.isTerminalOpen) this.closeTerminal();
    if (this.isCannonAiming) this.cancelCannonAim();
    this.isFirewallAiming = true;
    this.firewallManualAngleOffset = 0;
    this.updateFirewallAimFromCursor();
    this.sound?.playTimeFreeze?.();
    this.showTemporaryToast('🔥 FIREWALL ARMED [TIME FROZEN] // POSITION WITH MOUSE, [Q/E] ROTATE, CLICK OR [SPACE] TO PLACE!', '🔥');
    this.updateBuffDisplay();
    return true;
  }

  cancelFirewallAim() {
    if (!this.isFirewallAiming) return;
    this.isFirewallAiming = false;
    this.sound?.playKey?.();
    this.showTemporaryToast('🔥 FIREWALL PLACEMENT CANCELLED (CHARGE PRESERVED)', '🔥');
    this.updateBuffDisplay();
  }

  updateFirewallAimFromCursor() {
    const wm = this.camera.toWorld(this.mouseScreenX, this.mouseScreenY);
    const dx = wm.x - this.player.x;
    const dy = wm.y - this.player.y;
    const dist = Math.hypot(dx, dy);
    const maxRange = CONFIG.SUPPLIES?.FIREWALL_MAX_RANGE ?? 340;
    if (dist > maxRange && dist > 0.001) {
      this.firewallAimX = this.player.x + (dx / dist) * maxRange;
      this.firewallAimY = this.player.y + (dy / dist) * maxRange;
    } else if (dist < 42) {
      // Default slightly in front of player facing angle
      const baseA = this.player.angle || 0;
      this.firewallAimX = this.player.x + Math.cos(baseA) * 90;
      this.firewallAimY = this.player.y + Math.sin(baseA) * 90;
    } else {
      this.firewallAimX = wm.x;
      this.firewallAimY = wm.y;
    }
    // Orient wall perpendicular to the player -> placement vector + manual rotation offset
    const toWallAngle = Math.atan2(this.firewallAimY - this.player.y, this.firewallAimX - this.player.x);
    this.firewallAimAngle = toWallAngle + Math.PI / 2 + (this.firewallManualAngleOffset || 0);
  }

  deployFirewall(customX = null, customY = null, customAngle = null) {
    if (!this.isFirewallAiming && customX === null) return null;
    if ((this.firewallCharges || 0) <= 0) return null;

    this.isFirewallAiming = false;
    this.firewallCharges--;

    const x = customX !== null ? customX : this.firewallAimX;
    const y = customY !== null ? customY : this.firewallAimY;
    const angle = customAngle !== null ? customAngle : this.firewallAimAngle;

    const barrier = new FirewallBarrier(x, y, angle);
    this.activeFirewalls.push(barrier);
    barrier.igniteTouchingRacks(this.racks, this);

    this.sound?.playFirewallDeploy?.();
    this.camera?.shake(14, 0.35);
    this.particles?.spawnSparks(x, y, 40, '#ff5500');
    this.particles?.spawnSparks(x, y, 25, '#fbbf24');
    this.showTemporaryToast('🔥 WALL OF FIRE DEPLOYED! INTERCEPT THE TROJAN HORSE CHARGE!', '🔥');
    this.updateBuffDisplay();
    this.updateBossHUD();
    return barrier;
  }

  renderFirewallAimingUI(ctx, cam) {
    // 1. Fiery Bullet-Time Freeze Vignette
    const vignette = ctx.createRadialGradient(
      this.viewportWidth / 2, this.viewportHeight / 2, this.viewportWidth * 0.15,
      this.viewportWidth / 2, this.viewportHeight / 2, this.viewportWidth * 0.75
    );
    vignette.addColorStop(0, 'rgba(255, 85, 0, 0.06)');
    vignette.addColorStop(0.7, 'rgba(24, 8, 4, 0.62)');
    vignette.addColorStop(1, 'rgba(12, 4, 2, 0.88)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, this.viewportWidth, this.viewportHeight);

    // 2. Placement Range Ring around Player
    const pScreen = cam.toScreen(this.player.x, this.player.y);
    const maxRange = CONFIG.SUPPLIES?.FIREWALL_MAX_RANGE ?? 340;
    ctx.save();
    ctx.beginPath();
    ctx.arc(pScreen.x, pScreen.y, maxRange, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 85, 0, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 8]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 3. Preview Barrier & Highlight Any Server Racks That Will Catch Fire!
    const preview = new FirewallBarrier(this.firewallAimX, this.firewallAimY, this.firewallAimAngle);
    let warnCount = 0;
    for (const rack of this.racks) {
      if (rack.isDestroyed) continue;
      if (preview.intersectsRect(rack.x, rack.y, rack.width, rack.height)) {
        warnCount++;
        const rp = cam.toScreen(rack.x, rack.y);
        ctx.save();
        ctx.strokeStyle = '#ff2a55';
        ctx.fillStyle = 'rgba(255, 42, 85, 0.32)';
        ctx.lineWidth = 3;
        ctx.fillRect(rp.x - 4, rp.y - 4, rack.width + 8, rack.height + 8);
        ctx.strokeRect(rp.x - 4, rp.y - 4, rack.width + 8, rack.height + 8);
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#fbbf24';
        ctx.textAlign = 'center';
        ctx.fillText(`🔥 WILL IGNITE!`, rp.x + rack.width / 2, rp.y - 10);
        ctx.restore();
      }
    }

    // 4. Ghost Wall of Fire Preview
    const wScreen = cam.toScreen(this.firewallAimX, this.firewallAimY);
    const half = preview.length / 2;
    const thick = preview.thickness;
    ctx.save();
    ctx.translate(wScreen.x, wScreen.y);
    ctx.rotate(this.firewallAimAngle);
    ctx.shadowColor = '#ff5500';
    ctx.shadowBlur = 18;
    ctx.fillStyle = 'rgba(255, 85, 0, 0.45)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.roundRect(-half, -thick / 2, preview.length, thick, 8);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 5. Centered Prompt Banner
    ctx.save();
    const promptY = this.viewportHeight - 95;
    const warnStr = warnCount > 0 ? `  ⚠️ IGNITES ${warnCount} RACK${warnCount > 1 ? 'S' : ''}!` : '';
    const promptText = `🔥 FIREWALL READY // [CLICK / SPACE] PLACE  |  [Q/E] ROTATE  |  [ESC] CANCEL${warnStr}`;
    ctx.font = 'bold 13px "Orbitron", sans-serif';
    const textW = ctx.measureText(promptText).width;
    const pad = 16;
    ctx.fillStyle = 'rgba(20, 8, 4, 0.94)';
    ctx.strokeStyle = '#ff5500';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(this.viewportWidth / 2 - textW / 2 - pad, promptY - 16, textW + pad * 2, 32, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.textAlign = 'center';
    ctx.fillText(promptText, this.viewportWidth / 2, promptY + 5);
    ctx.restore();
  }

  showTemporaryToast(message, duration = 3500) {
    if (!this.notificationToast || !this.notificationToastText) return;

    // Determine icon and color scheme based on notification type
    let icon = '⚡';
    let borderColor = 'var(--accent-cyan)';
    let glowColor = 'rgba(0, 243, 255, 0.4)';

    if (message.includes('❌') || message.includes('DENIED') || message.includes('INSUFFICIENT')) {
      icon = '❌';
      borderColor = 'var(--accent-crimson)';
      glowColor = 'rgba(255, 42, 85, 0.45)';
    } else if (message.includes('⚠️') || message.includes('WAIT') || message.includes('HOLD')) {
      icon = '⚠️';
      borderColor = 'var(--accent-amber)';
      glowColor = 'rgba(255, 184, 0, 0.45)';
    } else if (message.includes('🎯') || message.includes('CANNON')) {
      icon = '🎯';
      borderColor = '#00f3ff';
      glowColor = 'rgba(0, 243, 255, 0.55)';
    } else if (message.includes('🥤') || message.includes('ENERGY DRINK')) {
      icon = '🥤';
      borderColor = '#ffaa00';
      glowColor = 'rgba(255, 170, 0, 0.5)';
    } else if (message.includes('🧲') || message.includes('MAGNET') || message.includes('GRIP')) {
      icon = '🧲';
      borderColor = '#00ff9d';
      glowColor = 'rgba(0, 255, 157, 0.5)';
    } else if (message.includes('🏗️') || message.includes('CHASSIS') || message.includes('RESTORED') || message.includes('+')) {
      icon = '⚡';
      borderColor = 'var(--accent-emerald)';
      glowColor = 'rgba(0, 255, 157, 0.5)';
    }

    if (this.notificationToastIcon) {
      this.notificationToastIcon.textContent = icon;
    }

    // Strip redundant leading icon if already displayed
    const cleanMessage = message.replace(/^[⚡❌⚠️🎯🚀🧲🤖❄️🏗️✅💥🔌🥤]\s*/, '');
    this.notificationToastText.textContent = cleanMessage;

    this.notificationToast.style.borderColor = borderColor;
    this.notificationToast.style.boxShadow = `0 0 18px ${glowColor}`;

    // Pop-in animation reset
    this.notificationToast.classList.remove('hidden');
    this.notificationToast.style.animation = 'none';
    void this.notificationToast.offsetWidth; // Force CSS reflow to retrigger animation
    this.notificationToast.style.animation = '';

    if (this.notificationToastTimeout) {
      clearTimeout(this.notificationToastTimeout);
    }
    this.notificationToastTimeout = setTimeout(() => {
      this.notificationToast?.classList.add('hidden');
    }, duration);
  }

  executePhaseDash() {
    this.player.dashCooldown = 3.5;
    this.sound.playGlitchStatic();
    this.camera.shake(14, 0.3);

    const dashDist = 220;
    const dirX = Math.cos(this.player.angle);
    const dirY = Math.sin(this.player.angle);

    this.player.x = Math.max(this.player.radius, Math.min(CONFIG.WORLD.WIDTH - this.player.radius, this.player.x + dirX * dashDist));
    this.player.y = Math.max(this.player.radius, Math.min(CONFIG.WORLD.HEIGHT - this.player.radius, this.player.y + dirY * dashDist));
    this.player.invulnerableTimer = 0.8;

    this.particles.spawnSparks(this.player.x, this.player.y, 40, '#a855f7');
    this.showTemporaryToast('⚡ PHASE DASH EXECUTED! BLINKED THROUGH OBSTACLES!', '👻');
    this.updateBuffDisplay();
  }

  executeNitrousBoost() {
    this.player.nitrousTimer = 3.0;
    this.player.nitrousCooldown = 12.0;
    this.sound.playNitrousBurn();
    this.camera.shake(14, 0.3);
    this.particles.spawnSparks(this.player.x, this.player.y, 35, '#00f3ff');
    this.showTemporaryToast('🚀 NITROUS AFTERBURNER ENGAGED (+400 px/s BURST)!', '🔥');
    this.updateBuffDisplay();
  }

  executeEmpShockwave() {
    const cd = (this.activeSynergies.combat >= 2) ? 16.0 : 25.0;
    this.player.empCooldown = cd;
    this.sound.playEmpShockwave();
    this.camera.shake(22, 0.5);

    let bugsStunned = 0;
    for (const bug of this.smallBugs) {
      const d = Math.hypot(this.player.x - bug.x, this.player.y - bug.y);
      if (d < 400) {
        bug.animTime = 0;
        bug.vx = 0;
        bug.vy = 0;
        bugsStunned++;
      }
    }

    const curBoss = this.activeBoss || this.bugBoss;
    if (curBoss && curBoss.isAlive) {
      const bDist = Math.hypot(this.player.x - curBoss.x, this.player.y - curBoss.y);
      if (bDist < 420) {
        curBoss.flinchTimer = 3.5;
        curBoss.vx = 0;
        curBoss.vy = 0;
      }
    }

    this.particles.spawnSparks(this.player.x, this.player.y, 60, '#00f3ff');
    this.showTemporaryToast(`⚡ EMP SHOCKWAVE DETONATED! (${bugsStunned} BUGS & HAZARDS STUNNED FOR 3.5s)`, '⚡');
    this.updateBuffDisplay();
  }

  // Weighted random rack picker: upgraded servers have a lower chance (0.6x) of getting an error
  pickRackWithUpgradeWeight(candidates) {
    if (!Array.isArray(candidates) || candidates.length === 0) return null;
    if (candidates.length === 1) return candidates[0];
    const upgWeight = CONFIG.RACKS?.UPGRADE_ERROR_WEIGHT ?? 0.6;
    let totalWeight = 0;
    for (const r of candidates) {
      totalWeight += r.isUpgraded ? upgWeight : 1.0;
    }
    let roll = Math.random() * totalWeight;
    for (const r of candidates) {
      const w = r.isUpgraded ? upgWeight : 1.0;
      if (roll < w) return r;
      roll -= w;
    }
    return candidates[candidates.length - 1];
  }

  triggerCoolantLeakError(isDevShortcut = false) {
    const available = this.racks.filter(r => !r.isFailing && !r.isDestroyed && !r.isTargetDestination);
    if (available.length === 0) return;
    const rack = this.pickRackWithUpgradeWeight(available);
    rack.triggerCoolantLeakError();
    rack.uptime = 85;
    this.sound.playIceShatter();
    this.particles.spawnSparks(rack.x + rack.width / 2, rack.y + rack.height / 2, 35, '#00f3ff');
    const prefix = isDevShortcut ? '🛠️ [DEV] ' : '⚠️ ';
    this.showTemporaryToast(`${prefix}CRYO PIPE LEAK AT ${rack.id}! FLOOR ICED OVER ➔ HOLD [E] TO SEAL VALVE (3.5s)`, '❄️');
  }

  triggerPhantomGlitchError(isDevShortcut = false) {
    const available = this.racks.filter(r => !r.isFailing && !r.isDestroyed && !r.isTargetDestination);
    if (available.length < 3) return;
    const rack = this.pickRackWithUpgradeWeight(available);
    const otherCandidates = available.filter(r => r.id !== rack.id);
    const decoys = [otherCandidates[0], otherCandidates[1]];
    decoys.forEach(d => { d.isDecoy = true; });

    rack.triggerPhantomGlitchError(decoys);
    rack.uptime = 90;
    this.sound.playGlitchStatic();
    this.particles.spawnSparks(rack.x + rack.width / 2, rack.y + rack.height / 2, 35, '#a855f7');
    const prefix = isDevShortcut ? '🛠️ [DEV] ' : '⚠️ ';
    this.showTemporaryToast(`${prefix}HOLO-PHANTOM GLITCH AT ${rack.id}! GHOST COPIES SPAWNED ➔ SCAN REAL SERVER PIN [${rack.code}]`, '👻');
  }

  triggerNetworkWormError(isDevShortcut = false) {
    const available = this.racks.filter(r => !r.isFailing && !r.isDestroyed && !r.isTargetDestination);
    if (available.length === 0) return;
    const rack = this.pickRackWithUpgradeWeight(available);
    rack.triggerNetworkWormError();
    rack.uptime = 90;
    this.sound.playBossAlarm();
    this.particles.spawnSparks(rack.x + rack.width / 2, rack.y + rack.height / 2, 40, '#ff0055');
    const prefix = isDevShortcut ? '🛠️ [DEV] ' : '⚠️ ';
    this.showTemporaryToast(`${prefix}NETWORK WORM INFECTED ${rack.id}! WILL SPREAD IN 12s ➔ HOLD [E] TO PURGE`, '🐛');
  }

  spreadNetworkWorm(sourceRack) {
    const candidates = this.racks.filter(r => !r.isFailing && !r.isDestroyed && r.id !== sourceRack.id);
    if (candidates.length === 0) return;
    candidates.sort((a, b) => {
      const distA = Math.hypot(a.x - sourceRack.x, a.y - sourceRack.y);
      const distB = Math.hypot(b.x - sourceRack.x, b.y - sourceRack.y);
      return distA - distB;
    });
    const target = candidates[0];
    target.triggerNetworkWormError();
    this.sound.playBossAlarm();
    this.particles.spawnSparks(target.x + target.width / 2, target.y + target.height / 2, 35, '#ff0055');
    this.showTemporaryToast(`⚠️ NETWORK WORM SPREAD FROM ${sourceRack.id} TO ${target.id}! PURGE IMMEDIATELY!`, '🐛');
  }

  // ==========================================================================
  // Incident Generator
  // ==========================================================================
  triggerRandomIncident() {
    if (!this.unlockedErrors) {
      this.unlockedErrors = new Set();
    }
    // Check unlocked boss incident errors from design brief:
    if (this.unlockedErrors.has(CONFIG.ERRORS.SERVER_BUG) && Math.random() < 0.25) {
      this.triggerServerBugIncident();
      return;
    }
    if (this.unlockedErrors.has(CONFIG.ERRORS.SERVER_OVERHEAT) && Math.random() < 0.25) {
      this.triggerServerOverheatIncident();
      return;
    }
    if (this.unlockedErrors.has(CONFIG.ERRORS.SERVER_SMALL_VIRUS) && Math.random() < 0.25) {
      this.triggerServerSmallVirusIncident();
      return;
    }
    if (this.unlockedErrors.has(CONFIG.ERRORS.SERVER_CORRUPTED_FILE) && Math.random() < 0.24) {
      this.triggerCorruptedFileIncident();
      return;
    }

    const errorRoll = Math.random();
    if (errorRoll < 0.28) {
      this.triggerCableError();
    } else if (errorRoll < 0.56) {
      this.triggerAuthLockoutError();
    } else if (errorRoll < 0.78) {
      this.triggerMultiChainError();
    } else {
      this.triggerHardRebootError();
    }
  }

  triggerServerBugIncident(isDevShortcut = false) {
    const availableRacks = this.racks.filter(r => !r.isDestroyed);
    if (availableRacks.length < 2) return;

    const originRack = availableRacks[Math.floor(Math.random() * availableRacks.length)];
    const candidateTargets = availableRacks.filter(r => r.id !== originRack.id && !r.isDestroyed && !r.isFailing);
    if (candidateTargets.length === 0) return;
    const targetRack = this.pickRackWithUpgradeWeight(candidateTargets);

    targetRack.triggerServerBugError(originRack);
    this.sound.playBossAlarm();
    this.camera.shake(16, 0.4);
    this.particles.spawnSparks(originRack.x + originRack.width / 2, originRack.y + originRack.height / 2, 35, '#ff0055');
    this.particles.spawnSparks(targetRack.x + targetRack.width / 2, targetRack.y + targetRack.height / 2, 35, '#00ff9d');

    const prefix = isDevShortcut ? '🛠️ [DEV] ' : '🐛 ';
    this.showTemporaryToast(
      `${prefix}ROGUE BUG ENTERED ${targetRack.id}! SHUT DOWN AT NOC TERMINAL TO TRAP & SQUISH IT!`,
      '🐛'
    );
  }

  triggerServerOverheatIncident(isDevShortcut = false) {
    const availableRacks = this.racks.filter(r => !r.isFailing && !r.isDestroyed);
    if (availableRacks.length === 0) return;
    const rack = this.pickRackWithUpgradeWeight(availableRacks);

    rack.triggerServerOverheatError();
    this.sound.playBossAlarm();
    this.camera.shake(16, 0.4);
    this.particles.spawnSparks(rack.x + rack.width / 2, rack.y + rack.height / 2, 45, '#ff5500');

    const prefix = isDevShortcut ? '🛠️ [DEV] ' : '🔥 ';
    this.showTemporaryToast(
      `${prefix}SERVER ON FIRE AT ${rack.id}! RETRIEVE FIRE EXTINGUISHER TO EXTINGUISH FLAMES (${Math.round(rack.getMaxErrorTime(this))}s)!`,
      '🔥'
    );
  }

  triggerServerSmallVirusIncident(isDevShortcut = false) {
    const availableRacks = this.racks.filter(r => !r.isFailing && !r.isDestroyed);
    if (availableRacks.length === 0) return;
    const rack = this.pickRackWithUpgradeWeight(availableRacks);

    rack.triggerServerSmallVirusError();
    this.sound.playBossAlarm();
    this.camera.shake(16, 0.4);
    this.particles.spawnSparks(rack.x + rack.width / 2, rack.y + rack.height / 2, 45, '#a855f7');

    const prefix = isDevShortcut ? '🛠️ [DEV] ' : '☣️ ';
    this.showTemporaryToast(
      `${prefix}VIRUS SLIME ERUPTED AT ${rack.id}! SHUT DOWN & DISINFECT BEFORE MAJOR VIRUS ERUPTS (${Math.round(rack.getMaxErrorTime(this))}s)!`,
      '☣️'
    );
  }

  triggerSmallBugError(isDevShortcut = false) {
    this.triggerServerBugIncident(isDevShortcut);
  }

  triggerCorruptedFileIncident(isDevShortcut = false) {
    const availableRacks = this.racks.filter(r => !r.isFailing && !r.isDestroyed && !r.isTargetDestination);
    if (availableRacks.length === 0) return;
    const rack = this.pickRackWithUpgradeWeight(availableRacks);
    rack.triggerCorruptedFileError();
    this.sound.playBossAlarm();
    this.camera.shake(14, 0.35);
    this.particles.spawnSparks(rack.x + rack.width / 2, rack.y + rack.height / 2, 40, '#22c55e');
    const prefix = isDevShortcut ? '🛠️ [DEV] ' : '🙂 ';
    this.showTemporaryToast(
      `${prefix}CORRUPTED FILE AT ${rack.id}! GET HEAVY ROPE AT SUPPLIES CLOSET & SURROUND IT TO EXECUTE (${Math.round(rack.getMaxErrorTime(this))}s)!`,
      '🪢'
    );
  }

  triggerCableError() {
    const availableSources = this.racks.filter(r => !r.isFailing && !r.isDestroyed && !r.isTargetDestination);
    if (availableSources.length < 2) return;

    const sourceRack = this.pickRackWithUpgradeWeight(availableSources);

    const candidateTargets = this.racks.filter(r => {
      if (r.id === sourceRack.id || r.isFailing || r.isDestroyed || r.isTargetDestination) return false;
      const dist = Math.hypot(r.x - sourceRack.x, r.y - sourceRack.y);
      return dist >= CONFIG.ERRORS.MIN_LINK_DISTANCE && dist <= CONFIG.ERRORS.MAX_LINK_DISTANCE;
    });

    if (candidateTargets.length === 0) return;
    const targetRack = this.pickRackWithUpgradeWeight(candidateTargets);

    sourceRack.triggerCableError(targetRack);
    sourceRack.uptime = 90;
    this.sound.playError();
    this.showTemporaryToast(`⚠️ FAULT AT ${sourceRack.id}! [${Math.round(sourceRack.getMaxErrorTime(this))}s UNTIL EXPLOSION] ➔ RUN CABLE TO ${targetRack.id}`);
  }

  triggerMultiChainError() {
    const availableSources = this.racks.filter(r => !r.isFailing && !r.isDestroyed && !r.isTargetDestination);
    if (availableSources.length < 8) return;

    // Pick a random chain length between 3 and 8 servers (inclusive)
    const targetChainLength = Math.floor(Math.random() * 6) + 3; // 3, 4, 5, 6, 7, or 8

    const sourceRack = this.pickRackWithUpgradeWeight(availableSources);
    const hops = [sourceRack];
    const usedRackIds = new Set([sourceRack.id]);

    for (let i = 1; i < targetChainLength; i++) {
      const prevHop = hops[hops.length - 1];

      // Find candidates that are available and not already part of this chain
      const candidates = this.racks.filter(r => {
        if (usedRackIds.has(r.id) || r.isFailing || r.isDestroyed || r.isTargetDestination) return false;
        const d = Math.hypot(r.x - prevHop.x, r.y - prevHop.y);
        return d >= 260 && d <= 1250;
      });

      if (candidates.length > 0) {
        const nextHop = this.pickRackWithUpgradeWeight(candidates);
        hops.push(nextHop);
        usedRackIds.add(nextHop.id);
      } else {
        const fallbackCandidates = this.racks.filter(r =>
          !usedRackIds.has(r.id) && !r.isFailing && !r.isDestroyed && !r.isTargetDestination
        );
        if (fallbackCandidates.length === 0) break;
        fallbackCandidates.sort((a, b) => {
          const distA = Math.hypot(a.x - prevHop.x, a.y - prevHop.y);
          const distB = Math.hypot(b.x - prevHop.x, b.y - prevHop.y);
          return distA - distB;
        });
        const nextHop = fallbackCandidates[0];
        hops.push(nextHop);
        usedRackIds.add(nextHop.id);
      }
    }

    if (hops.length < 3) return;

    // Mark hops in incident tracking so other faults don't double-book them
    hops.slice(1).forEach(h => { h.isTargetDestination = true; });

    sourceRack.triggerMultiChainError(hops);
    sourceRack.uptime = 90;
    this.sound.playError();
    this.showTemporaryToast(`⚠️ FAULT AT ${sourceRack.id}! [${Math.round(sourceRack.getMaxErrorTime(this))}s UNTIL EXPLOSION] ➔ CHAIN ${hops.length} SERVERS`);
  }

  triggerHardRebootError() {
    const available = this.racks.filter(r => !r.isFailing && !r.isDestroyed && !r.isTargetDestination);
    if (available.length === 0) return;

    const rack = this.pickRackWithUpgradeWeight(available);
    rack.triggerHardRebootError();
    rack.uptime = 90;
    this.sound.playError();
    this.showTemporaryToast(`⚠️ FAULT AT ${rack.id}! [${Math.round(rack.getMaxErrorTime(this))}s UNTIL EXPLOSION] ➔ HOLD 3s AT NOC TERMINAL TO FIX POWER`);
  }

  triggerAuthLockoutError() {
    const available = this.racks.filter(r => !r.isFailing && !r.isDestroyed && !r.isTargetDestination);
    if (available.length === 0) return;

    const rack = this.pickRackWithUpgradeWeight(available);
    rack.triggerAuthError();
    rack.uptime = 90;
    this.sound.playError();
    this.showTemporaryToast(`⚠️ FAULT AT ${rack.id}! [${Math.round(rack.getMaxErrorTime(this))}s UNTIL EXPLOSION] ➔ SCAN RACK & CLICK AT NOC TERMINAL`);
  }

  // ==========================================================================
  // Event Listeners & Terminal Minigame UI
  // ==========================================================================
  initEventListeners() {
    window.addEventListener('resize', () => this.resizeCanvas());

    // Scale mouse aiming coordinates by virtual canvas renderScale
    window.addEventListener('mousemove', (e) => {
      this.mouseScreenX = e.clientX / (this.renderScale || 1.0);
      this.mouseScreenY = e.clientY / (this.renderScale || 1.0);
    });

    // Block accidental browser zoom shortcuts (Ctrl + Wheel) & rotate Firewall preview when aiming
    window.addEventListener('wheel', (e) => {
      if (e.ctrlKey) {
        e.preventDefault();
        return;
      }
      if (this.isFirewallAiming) {
        this.firewallManualAngleOffset = (this.firewallManualAngleOffset || 0) + (e.deltaY > 0 ? 0.18 : -0.18);
        this.updateFirewallAimFromCursor();
        e.preventDefault();
      }
    }, { passive: false });

    window.addEventListener('mousedown', (e) => {
      this.sound.init();
      if (this.interactiveTutorial?.isActive && this.interactiveTutorial.handleInput(e)) {
        return;
      }
      if (e.button === 0 && this.isFirewallAiming) {
        this.deployFirewall();
        e.preventDefault();
        return;
      }
      if (e.button === 0 && this.isCannonAiming) {
        this.fireCannon();
        e.preventDefault();
        return;
      }
      if (e.button === 0 && this.gameState === 'PLAYING' && !this.isPaused && !this.isShopOpen && !this.isSuppliesModalOpen && !this.isBossRewardOpen) {
        const isUIElement = Boolean(e.target?.closest?.('button, .shop-modal, .pause-modal, .settings-modal, .supplies-modal, .boss-reward-modal, #tutorial-guide-card'));
        if (!isUIElement) {
          // Clicking on the Supplies Closet unequips held closet gear or opens the Supplies Closet menu
          if (this.suppliesCloset) {
            const wm = this.camera.toWorld(this.mouseScreenX, this.mouseScreenY);
            const pad = 20;
            const sc = this.suppliesCloset;
            const clickedCloset = wm.x >= sc.x - pad && wm.x <= sc.x + sc.width + pad && wm.y >= sc.y - pad && wm.y <= sc.y + sc.height + pad;
            if (clickedCloset) {
              if (this.hasClosetGearEquipped()) {
                this.returnClosetGear();
              } else {
                this.openSuppliesModal();
              }
              e.preventDefault();
              return;
            }
          }
          this.isMouseDown = true;
          if (this.isAtAnyTerminal()) {
            this.handleTerminalInteract();
          }
        }
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) {
        this.isMouseDown = false;
        if (!this.keys['KeyE'] && this.terminalPowerTargetRack) {
          this.cancelTerminalPowerHold(true);
        }
        if (!this.keys['KeyE'] && this.upgradingRack) {
          this.cancelRackUpgradeHold(true);
        }
      }
    });

    window.addEventListener('keydown', (e) => {
      this.sound.init();

      if (this.interactiveTutorial?.isActive && this.interactiveTutorial.handleInput(e)) {
        e.preventDefault();
        return;
      }

      // Block browser zoom key combinations (Ctrl + Plus, Minus, Zero)
      if (e.ctrlKey && (e.key === '-' || e.key === '=' || e.key === '+' || e.key === '_' || e.key === '0' || e.code === 'NumpadSubtract' || e.code === 'NumpadAdd')) {
        e.preventDefault();
      }

      if (this.isStatsOpen) {
        if (e.code === 'Escape' || e.code === 'Tab' || e.code === 'KeyC') {
          e.preventDefault();
          this.closeStats();
          return;
        }
      }

      // Stats Modal Toggle [TAB] or [C]
      if (e.code === 'Tab' || e.code === 'KeyC') {
        e.preventDefault();
        if (this.isCannonAiming) this.cancelCannonAim();
        if (this.gameState === 'PLAYING') {
          this.openStats();
          return;
        }
      }

      if (this.isScenarioModalOpen) {
        if (e.code === 'Escape') {
          this.closeScenarioModal();
        }
        return;
      }

      if (this.isSettingsOpen) {
        if (e.code === 'Escape') {
          this.closeSettings();
        }
        return;
      }

      if (this.leaderboardModal && !this.leaderboardModal.classList.contains('hidden')) {
        if (e.code === 'Escape') {
          this.closeLeaderboard();
          return;
        }
      }

      if (this.runPreviewModal && !this.runPreviewModal.classList.contains('hidden')) {
        if (e.code === 'Escape') {
          this.closeRunPreviewModal();
          return;
        }
      }

      // Tutorial navigation & toggle
      if (e.code === 'KeyH') {
        if (this.isTutorialOpen) this.closeTutorial();
        else this.openTutorial(0);
        return;
      }

      if (this.isTutorialOpen) {
        if (e.code === 'ArrowLeft') {
          this.prevTutorialStep();
          return;
        } else if (e.code === 'ArrowRight') {
          this.nextTutorialStep();
          return;
        } else if (e.code === 'Escape') {
          this.closeTutorial();
          return;
        }
      }

      // Terminal Modal Input Handling (HIGHEST PRIORITY! Ensures 0-9, Backspace, Enter, Esc are never intercepted)
      if (this.isTerminalOpen) {
        if (e.key >= '0' && e.key <= '9') {
          this.handleKeypadDigit(e.key);
        } else if (e.key === 'Backspace') {
          this.handleKeypadBackspace();
        } else if (e.key === 'Enter') {
          this.submitTerminalCode();
        } else if (e.code === 'Space') {
          if (this.terminalRebootControls && !this.terminalRebootControls.classList.contains('hidden')) {
            this.toggleRebootSwitch();
          }
        } else if (e.code === 'KeyG') {
          this.redirectPower();
        } else if (e.code === 'Escape') {
          this.closeTerminal();
        }
        return;
      }

      // Boss Reward Selection Modal
      if (this.isBossRewardOpen) {
        const choices = this.currentBossRewardChoices || ['shop_expansion', 'teleporter', 'portable_terminal'];
        if (e.code === 'Digit1' || e.code === 'Numpad1') {
          if (choices[0]) this.claimBossReward(choices[0]);
        } else if (e.code === 'Digit2' || e.code === 'Numpad2') {
          if (choices[1]) this.claimBossReward(choices[1]);
        } else if (e.code === 'Digit3' || e.code === 'Numpad3') {
          if (choices[2]) this.claimBossReward(choices[2]);
        }
        return;
      }

      // Facility Supplies Closet Modal Handling
      if (this.isSuppliesModalOpen) {
        if (e.code === 'Escape') this.closeSuppliesModal();
        return;
      }

      // Hardware Shop Modal Handling
      if (this.isShopOpen) {
        if (e.code === 'Escape') this.closeShop();
        return;
      }

      // Developer Cheats Mode (ONLY active if isDevMode is enabled in Settings!)
      if (this.isDevMode && this.gameState === 'PLAYING') {
        // Dev Tool: Press [B] to skip to next Boss Wave / cycle active boss immediately
        if (e.code === 'KeyB') {
          if (this.activeBoss && this.activeBoss.isAlive) {
            this.defeatBoss(this.activeBoss);
          } else {
            const nextWave = (this.currentBossWave || 0) + 1;
            this.gameTime = Math.max(this.gameTime, nextWave * 180);
            this.spawnBoss(nextWave, true);
          }
          return;
        }

        // Dev Tool: Press [N] to spawn a Server Bug incident immediately
        if (e.code === 'KeyN') {
          this.triggerServerBugIncident(true);
          return;
        }

        // Dev Tool: Press [1] to spawn Coolant Leak error immediately
        if (e.code === 'Digit1') {
          this.triggerCoolantLeakError(true);
          return;
        }

        // Dev Tool: Press [2] to spawn Phantom Glitch error immediately
        if (e.code === 'Digit2') {
          this.triggerPhantomGlitchError(true);
          return;
        }

        // Dev Tool: Press [3] to spawn Network Worm error immediately
        if (e.code === 'Digit3') {
          this.triggerNetworkWormError(true);
          return;
        }

        // Dev Tool: Press [4] to spawn a Corrupted File Server incident immediately
        if (e.code === 'Digit4') {
          this.triggerCorruptedFileIncident(true);
          return;
        }

        // Dev Tool: Press [8] to spawn a Server Overheat fire incident immediately
        if (e.code === 'Digit8') {
          this.triggerServerOverheatIncident(true);
          return;
        }

        // Dev Tool: Press [9] to spawn a Server Small Virus incident immediately
        if (e.code === 'Digit9') {
          this.triggerServerSmallVirusIncident(true);
          return;
        }
      }

      // Tactical Firewall Bullet-Time Placement Keybind [R]
      if (e.code === 'KeyR') {
        if (this.isFirewallAiming) {
          this.deployFirewall();
        } else if (!this.isShopOpen && !this.isTerminalOpen && !this.isSuppliesModalOpen && this.gameState === 'PLAYING') {
          this.armFirewall();
        }
        return;
      }

      // While in bullet-time Firewall Placement mode
      if (this.isFirewallAiming) {
        if (e.code === 'Space' || e.code === 'Enter') {
          this.deployFirewall();
          e.preventDefault();
          return;
        }
        if (e.code === 'KeyQ') {
          this.firewallManualAngleOffset = (this.firewallManualAngleOffset || 0) - 0.26;
          this.updateFirewallAimFromCursor();
          return;
        }
        if (e.code === 'KeyE') {
          this.firewallManualAngleOffset = (this.firewallManualAngleOffset || 0) + 0.26;
          this.updateFirewallAimFromCursor();
          return;
        }
        if (e.code === 'Escape') {
          this.cancelFirewallAim();
          return;
        }
        return;
      }

      // Kinetic Cannon Slingshot Keybind [F]
      if (e.code === 'KeyF') {
        if (this.isCannonAiming) {
          this.fireCannon();
        } else if (!this.isShopOpen && !this.isTerminalOpen && this.gameState === 'PLAYING') {
          this.armCannon();
        }
        return;
      }

      // Quantum Teleporter Item Keybind [T]
      if (e.code === 'KeyT') {
        if (this.isCannonAiming) this.cancelCannonAim();
        if (this.gameState === 'PLAYING' && !this.isShopOpen && !this.isTerminalOpen) {
          if (e.shiftKey) {
            if (!this.isDevMode) return;
            // Dev shortcut: unlock immediately if dev mode enabled
            this.hasTeleporterItem = true;
            this.sound.playTeleportDeploy(0);
            this.showTemporaryToast('🌀 DEV: QUANTUM TELEPORTER KIT UNLOCKED! Press [T] to place Node Alpha.', '✨');
            this.updateBuffDisplay();
            return;
          }
          this.handleTeleporterKey();
        }
        return;
      }

      // Portable Field NOC Terminal Keybind [P]
      if (e.code === 'KeyP') {
        if (this.isCannonAiming) this.cancelCannonAim();
        if (this.gameState === 'PLAYING' && !this.isShopOpen && !this.isTerminalOpen && !this.isBossRewardOpen) {
          this.handlePortableTerminalKey();
        }
        return;
      }

      // Phase Dash / Nitrous Boost Keybind [SHIFT]
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        if (this.gameState === 'PLAYING' && !this.isShopOpen && !this.isTerminalOpen) {
          if (this.player.hasPhaseDash && this.player.dashCooldown <= 0) {
            this.executePhaseDash();
            return;
          }
          if (this.player.hasNitrous && this.player.nitrousCooldown <= 0 && this.player.nitrousTimer <= 0) {
            this.executeNitrousBoost();
            return;
          }
        }
      }

      // EMP Shockwave Keybind [V]
      if (e.code === 'KeyV') {
        if (this.gameState === 'PLAYING' && !this.isShopOpen && !this.isTerminalOpen) {
          if (this.player.hasEmpShockwave) {
            if (this.player.empCooldown <= 0) {
              this.executeEmpShockwave();
            } else {
              this.showTemporaryToast(`⏳ EMP SHOCKWAVE RECHARGING: ${this.player.empCooldown.toFixed(0)}s`);
            }
          }
        }
        return;
      }

      // While in bullet-time Cannon Aiming mode
      if (this.isCannonAiming) {
        if (e.code === 'Space' || e.code === 'Enter') {
          this.fireCannon();
          e.preventDefault();
          return;
        }
        if (e.code === 'Escape') {
          this.cancelCannonAim();
          return;
        }
      }

      if (e.code === 'Escape') {
        if (this.gameState === 'PLAYING' || this.gameState === 'PAUSED') {
          this.togglePause();
        }
        return;
      }

      if (this.gameState !== 'PLAYING') return;

      if (e.repeat) return; // Prevent OS key-repeat events while holding [E] from constantly zeroing hold progress

      this.keys[e.code] = true;

      if (e.code === 'KeyG') {
        const nearRack = this.getNearestRack(105);
        const nearNoc = this.player && Math.hypot((this.player.x + this.player.width / 2) - (this.nocDesk.x + this.nocDesk.width / 2), (this.player.y + this.player.height / 2) - (this.nocDesk.y + this.nocDesk.height / 2)) < 115;
        if (nearRack || nearNoc) {
          this.redirectPower();
          return;
        }
      }

      if (e.code === 'KeyE') {
        // Priority check: On-floor Terminal Hold (Boss 4 10s hold OR Sentry Auto-Patch Batch Resolve) — does NOT open terminal modal!
        const nearTerminalStation = this.getNearestTerminalStationForHold();
        if (nearTerminalStation) {
          const activeBoss = this.activeBoss || this.bugBoss;
          if (activeBoss && activeBoss.isAlive && activeBoss instanceof CorruptedFileBoss && activeBoss.phase === 'TERMINAL_HOLD') {
            this.startBoss4TerminalHold(nearTerminalStation);
            return;
          }
          if (this.player?.hasPatchDrone && this.processSentryBatchAtTerminal(nearTerminalStation)) {
            return;
          }
        }

        const nearRack = this.getNearestRack(105);
        const distToRack = nearRack ? this.getDistanceToRack(nearRack) : Infinity;
        if (this.isAtAnyTerminal() && distToRack >= 65) {
          this.handleTerminalInteract();
          return;
        }
        if (nearRack && nearRack.isFailing && (nearRack.error?.type === CONFIG.ERRORS.RESTART_REQUIRED || nearRack.error?.type === CONFIG.ERRORS.HARD_REBOOT)) {
          if (nearRack.isShutdown && nearRack.rebootAllowed) {
            if (this.rebootingRack !== nearRack) {
              this.rebootingRack = nearRack;
              this.rebootHoldTime = 0;
            }
          } else {
            this.scanRackOrTriLink(nearRack);
            this.sound.playKey();
            this.particles.spawnSparks(nearRack.x + nearRack.width / 2, nearRack.y + nearRack.height / 2, 14, '#00f3ff');
            this.showTemporaryToast(`⚡ POWER ERROR SCANNED AT ${nearRack.id} ➔ HOLD AT NOC TERMINAL FOR 3s TO FIX POWER!`, '⚡');
          }
        } else if (nearRack && nearRack.isFailing && nearRack.error?.type === CONFIG.ERRORS.SERVER_BUG) {
          if (nearRack.isShutdown) {
            if (this.shakingRack !== nearRack) {
              this.shakingRack = nearRack;
              this.shakeHoldTime = 0;
            }
          } else {
            this.scanRackOrTriLink(nearRack);
            this.showTemporaryToast(`🐛 ${nearRack.id} BUG FAULT SCANNED ➔ CLICK AT NOC TERMINAL TO SHUT DOWN & TRAP BUG!`, '🐛');
            this.sound.playKey();
          }
        } else if (nearRack && nearRack.isFailing && nearRack.error?.type === CONFIG.ERRORS.SERVER_SMALL_VIRUS) {
          if (nearRack.isShutdown) {
            if (this.disinfectingRack !== nearRack) {
              this.disinfectingRack = nearRack;
              this.disinfectHoldTime = 0;
            }
          } else {
            this.scanRackOrTriLink(nearRack);
            this.showTemporaryToast(`🦠 ${nearRack.id} VIRUS FAULT SCANNED ➔ CLICK AT NOC TERMINAL TO SHUT DOWN FIRST!`, '🦠');
            this.sound.playKey();
          }
        } else {
          this.handleInteractKey();
        }
      } else if (e.code === 'KeyQ') {
        if (this.activeCable || (this.extraCables && this.extraCables.length > 0)) {
          this.dropActiveCable();
        } else if (this.hasFireExtinguisher || this.hasCryoCanister) {
          this.hasFireExtinguisher = false;
          this.hasCryoCanister = false;
          this.syncClosetGearSpeedPenalty();
          this.sound.playCabinetOpen();
          this.showTemporaryToast('🧯 FIRE EXTINGUISHER STOWED! FULL MOVEMENT SPEED RESTORED.', '🧯');
          this.updateBuffDisplay();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      if (e.code === 'KeyE') {
        if (!this.isMouseDown && this.terminalPowerTargetRack) {
          this.cancelTerminalPowerHold(true);
        }
        if (!this.isMouseDown && this.upgradingRack) {
          this.cancelRackUpgradeHold(true);
        }
        if (this.terminalHoldMode) {
          if (this.terminalHoldTime > 0.3) this.sound.playRebootCancel();
          this.sound.stopRebootCharge();
          if (this.terminalHoldMode === 'BOSS4' && this.activeBoss instanceof CorruptedFileBoss && this.activeBoss.phase === 'TERMINAL_HOLD') {
            this.activeBoss.terminalHoldProgress = 0;
            this.updateBossHUD();
          }
          this.terminalHoldMode = null;
          this.terminalHoldTime = 0;
          this.terminalHoldStation = null;
          this.terminalBatchRebootRacks = [];
        }
        if (this.rebootingRack) {
          if (this.rebootHoldTime > 0.3) this.sound.playRebootCancel();
          this.sound.stopRebootCharge();
          this.rebootHoldTime = 0;
          this.rebootingRack = null;
          this.updateObjectiveUI();
        }
        if (this.shakingRack) {
          this.shakingRack = null;
          this.shakeHoldTime = 0;
        }
        if (this.disinfectingRack) {
          this.disinfectingRack = null;
          this.disinfectHoldTime = 0;
        }
        if (this.coolingRack) {
          this.coolingRack = null;
          this.coolantHoldTime = 0;
        }
        if (this.wormRack) {
          this.wormRack = null;
          this.wormHoldTime = 0;
        }
        if (this.extinguishingRack) {
          this.extinguishingRack = null;
          this.extinguishHoldTime = 0;
        }
      }
    });

    document.getElementById('btn-toggle-pause')?.addEventListener('click', () => this.togglePause());
    document.getElementById('btn-close-terminal')?.addEventListener('click', () => this.closeTerminal());
  }

  initTerminalMinigame() {
    document.querySelectorAll('.numpad-btn[data-key]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.sound.playKey();
        this.handleKeypadDigit(btn.dataset.key);
      });
    });

    document.getElementById('numpad-clear')?.addEventListener('click', () => {
      this.sound.playKey();
      this.terminalInputBuffer = '';
      this.updateTerminalDisplay();
    });

    document.getElementById('numpad-enter')?.addEventListener('click', () => {
      this.submitTerminalCode();
    });

    this.terminalSelect?.addEventListener('change', () => {
      this.terminalInputBuffer = '';
      this.updateTerminalDisplay();
      this.updateTerminalSelectionFeedback();
      this.updateTerminalLiveCountdowns();
    });
  }

  handleKeypadDigit(digit) {
    if (this.terminalInputBuffer.length < 4) {
      this.terminalInputBuffer += digit;
      this.sound.playKey();
      this.updateTerminalDisplay();
    }
  }

  handleKeypadBackspace() {
    if (this.terminalInputBuffer.length > 0) {
      this.terminalInputBuffer = this.terminalInputBuffer.slice(0, -1);
      this.sound.playKey();
      this.updateTerminalDisplay();
    }
  }

  setTerminalRebootVisible(visible) {
    if (this.terminalRebootControls) {
      if (visible) {
        this.terminalRebootControls.classList.remove('hidden');
        this.terminalModal?.querySelector('.terminal-window')?.classList.add('has-lever-open');
      } else {
        this.terminalRebootControls.classList.add('hidden');
        this.terminalModal?.querySelector('.terminal-window')?.classList.remove('has-lever-open');
      }
    }
  }

  updateTerminalDisplay() {
    if (!this.terminalDigits) return;
    const buf = this.terminalInputBuffer;
    let formatted = '';
    for (let i = 0; i < 4; i++) {
      formatted += (i < buf.length ? buf[i] : '_') + (i < 3 ? ' ' : '');
    }
    this.terminalDigits.textContent = formatted;
    this.updateKeypadHexHighlight();

    // Check if entered PIN aligns with selected rack for reboot error switch reveal
    const selectedRackId = this.terminalSelect?.value;
    const rack = this.racks.find(r => r.id === selectedRackId);
    const isRebootType = rack && rack.isFailing && (
      rack.error?.type === CONFIG.ERRORS.RESTART_REQUIRED ||
      rack.error?.type === CONFIG.ERRORS.HARD_REBOOT
    );

    if (isRebootType) {
      const hasScanned = Boolean(rack.error?.hasBeenInspected);
      const pinAligned = hasScanned && (this.terminalInputBuffer === rack.code && rack.code.length === 4);
      if (pinAligned || rack.rebootAllowed) {
        if (this.terminalRebootControls?.classList.contains('hidden')) {
          this.sound.playTerminalSuccess();
          this.particles.spawnSparks(this.nocDesk.x + this.nocDesk.width / 2, this.nocDesk.y, 25, '#00f3ff');
        }
        this.setTerminalRebootVisible(true);
        if (rack.rebootAllowed) {
          this.btnRebootToggleSwitch?.classList.remove('off');
          this.btnRebootToggleSwitch?.classList.add('on');
          this.knifeSwitchApparatus?.classList.add('on');
          if (this.knifeHandleText) this.knifeHandleText.textContent = 'SHUT DOWN';
          if (this.knifeHandleArrow) this.knifeHandleArrow.textContent = '▲';
          if (this.rebootSwitchLabel) this.rebootSwitchLabel.textContent = 'SHUT DOWN';
          this.rebootBreakerLed?.classList.add('on');
          this.btnRebootToggleSwitch?.setAttribute('aria-checked', 'true');
          if (this.rebootSwitchStatus) {
            this.rebootSwitchStatus.textContent = 'BREAKER ISOLATED ➔ VISIT RACK & HOLD [E] FOR 5s';
            this.rebootSwitchStatus.style.color = '#00ff9d';
          }
          if (this.terminalFeedback) {
            this.terminalFeedback.textContent = `BREAKER SWITCH ENGAGED: ${rack.id} COUNTDOWN FROZEN // VISIT RACK & HOLD [E] FOR 5s`;
            this.terminalFeedback.style.color = CONFIG.COLORS.CONSOLE_CYAN;
          }
        } else {
          this.btnRebootToggleSwitch?.classList.remove('on');
          this.btnRebootToggleSwitch?.classList.add('off');
          this.knifeSwitchApparatus?.classList.remove('on');
          if (this.knifeHandleText) this.knifeHandleText.textContent = 'PULL DOWN';
          if (this.knifeHandleArrow) this.knifeHandleArrow.textContent = '▼';
          if (this.rebootSwitchLabel) this.rebootSwitchLabel.textContent = 'ONLINE';
          this.rebootBreakerLed?.classList.remove('on');
          this.btnRebootToggleSwitch?.setAttribute('aria-checked', 'false');
          if (this.rebootSwitchStatus) {
            this.rebootSwitchStatus.textContent = 'PIN ALIGNED ➔ PULL LEVER DOWN TO SHUT DOWN';
            this.rebootSwitchStatus.style.color = '#00f3ff';
          }
          if (this.terminalFeedback) {
            this.terminalFeedback.textContent = `PIN [${rack.code}] VERIFIED! PULL THE MAIN BREAKER LEVER DOWN TO SHUT DOWN ➔`;
            this.terminalFeedback.style.color = CONFIG.COLORS.CONSOLE_CYAN;
          }
        }
        this.updateGrantAccessButtonState();
      } else {
        if (!rack.rebootAllowed) {
          this.setTerminalRebootVisible(false);
        }
      }
    } else {
      this.setTerminalRebootVisible(false);
    }
  }

  updateKeypadHexHighlight() {
    document.querySelectorAll('.numpad-btn[data-key]').forEach(btn => {
      btn.style.boxShadow = '';
      btn.style.borderColor = '';
      btn.style.color = '';
    });

    if (!this.player?.hasHexDecoder || !this.isTerminalOpen) return;
    const selectedRackId = this.terminalSelect?.value;
    const rack = this.racks.find(r => r.id === selectedRackId);
    if (!rack || !rack.code) return;
    if (rack.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT) return; // Sensors destroyed by flames: hex decoder cannot scan or decode
    if ((rack.error?.type === CONFIG.ERRORS.RESTART_REQUIRED || rack.error?.type === CONFIG.ERRORS.HARD_REBOOT) && !rack.error?.hasBeenInspected) return; // Reboot servers MUST be scanned on foot first!

    const nextDigit = rack.code[this.terminalInputBuffer.length];
    if (nextDigit !== undefined) {
      const targetBtn = document.querySelector(`.numpad-btn[data-key="${nextDigit}"]`);
      if (targetBtn) {
        targetBtn.style.borderColor = '#00ff9d';
        targetBtn.style.boxShadow = '0 0 16px rgba(0, 255, 157, 0.85), inset 0 0 8px rgba(0, 255, 157, 0.4)';
        targetBtn.style.color = '#00ff9d';
      }
    }
  }

  updateTerminalSelectionFeedback() {
    if (!this.terminalFeedback) return;
    const selectedRackId = this.terminalSelect?.value;
    const rack = this.racks.find(r => r.id === selectedRackId);

    // Keypad is always available for entering the 4-digit PIN!
    if (this.terminalKeypad) this.terminalKeypad.classList.remove('hidden');
    if (this.terminalShutdownPanel) this.terminalShutdownPanel.classList.add('hidden');

    const promptElem = document.querySelector('.terminal-prompt');

    if (!rack || !rack.isFailing) {
      this.terminalFeedback.textContent = 'AWAITING NODE SELECTION';
      this.terminalFeedback.style.color = CONFIG.COLORS.CONSOLE_AMBER;
      if (promptElem) promptElem.textContent = '> ENTER PIN:';
      this.setTerminalRebootVisible(false);
      return;
    }

    const errType = rack.error?.type;
    const isRebootType = (
      errType === CONFIG.ERRORS.RESTART_REQUIRED ||
      errType === CONFIG.ERRORS.HARD_REBOOT
    );
    const isShutdownType = (
      isRebootType ||
      errType === CONFIG.ERRORS.SERVER_BUG ||
      errType === CONFIG.ERRORS.SERVER_OVERHEAT ||
      errType === CONFIG.ERRORS.SERVER_SMALL_VIRUS
    );

    if (isRebootType) {
      this.setTerminalRebootVisible(true);
      const pinAligned = (this.terminalInputBuffer === rack.code && rack.code.length === 4) || rack.pinVerified;
      if (rack.rebootAllowed) {
        this.btnRebootToggleSwitch?.classList.remove('off');
        this.btnRebootToggleSwitch?.classList.add('on');
        this.knifeSwitchApparatus?.classList.add('on');
        if (this.knifeHandleText) this.knifeHandleText.textContent = 'SHUT DOWN';
        if (this.knifeHandleArrow) this.knifeHandleArrow.textContent = '▲';
        if (this.rebootSwitchLabel) this.rebootSwitchLabel.textContent = 'SHUT DOWN';
        this.rebootBreakerLed?.classList.add('on');
        this.btnRebootToggleSwitch?.setAttribute('aria-checked', 'true');
        if (this.rebootSwitchStatus) {
          this.rebootSwitchStatus.textContent = 'BREAKER ISOLATED ➔ VISIT RACK & HOLD [E] FOR 5s';
          this.rebootSwitchStatus.style.color = '#00ff9d';
        }
        if (promptElem) promptElem.textContent = '> REBOOT PERMITTED [ARMED]:';
        this.terminalFeedback.textContent = `BREAKER SWITCH ENGAGED: ${rack.id} COUNTDOWN FROZEN // VISIT RACK & HOLD [E] FOR 5s`;
        this.terminalFeedback.style.color = CONFIG.COLORS.CONSOLE_CYAN;
      } else if (pinAligned) {
        this.btnRebootToggleSwitch?.classList.remove('on');
        this.btnRebootToggleSwitch?.classList.add('off');
        this.knifeSwitchApparatus?.classList.remove('on');
        if (this.knifeHandleText) this.knifeHandleText.textContent = 'PULL DOWN';
        if (this.knifeHandleArrow) this.knifeHandleArrow.textContent = '▼';
        if (this.rebootSwitchLabel) this.rebootSwitchLabel.textContent = 'ONLINE';
        this.rebootBreakerLed?.classList.remove('on');
        this.btnRebootToggleSwitch?.setAttribute('aria-checked', 'false');
        if (this.rebootSwitchStatus) {
          this.rebootSwitchStatus.textContent = 'PIN VERIFIED ➔ PULL LEVER DOWN TO SHUT DOWN';
          this.rebootSwitchStatus.style.color = '#00f3ff';
        }
        if (promptElem) promptElem.textContent = '> PIN VERIFIED // PULL LEVER DOWN:';
        this.terminalFeedback.textContent = `PIN [${rack.code}] VERIFIED! PULL THE MAIN BREAKER LEVER DOWN TO SHUT DOWN ➔`;
        this.terminalFeedback.style.color = CONFIG.COLORS.CONSOLE_CYAN;
      } else {
        this.btnRebootToggleSwitch?.classList.remove('on');
        this.btnRebootToggleSwitch?.classList.add('off');
        this.knifeSwitchApparatus?.classList.remove('on');
        if (this.knifeHandleText) this.knifeHandleText.textContent = 'LOCKED';
        if (this.knifeHandleArrow) this.knifeHandleArrow.textContent = '▼';
        if (this.rebootSwitchLabel) this.rebootSwitchLabel.textContent = 'LOCKED';
        this.rebootBreakerLed?.classList.remove('on');
        this.btnRebootToggleSwitch?.setAttribute('aria-checked', 'false');
        if (this.rebootSwitchStatus) {
          this.rebootSwitchStatus.textContent = 'SAFETY LOCKED ➔ ENTER PIN TO UNLOCK LEVER';
          this.rebootSwitchStatus.style.color = '#f59e0b';
        }
        if (promptElem) promptElem.textContent = '> ENTER PIN TO UNLOCK REBOOT SWITCH:';
        if (!rack.error?.hasBeenInspected) {
          this.terminalFeedback.textContent = `PIN UNKNOWN ➔ VISIT ${rack.id} TO SCAN PIN (OR USE HEX DECODER)`;
          this.terminalFeedback.style.color = CONFIG.COLORS.CONSOLE_AMBER;
        } else {
          this.terminalFeedback.textContent = `SAVED PIN: [${rack.code}] ➔ ENTER PIN TO UNLOCK REBOOT BREAKER SWITCH`;
          this.terminalFeedback.style.color = CONFIG.COLORS.CONSOLE_CYAN;
        }
      }
      this.updateGrantAccessButtonState();
    } else {
      this.setTerminalRebootVisible(false);
      if (isShutdownType) {
        if (rack.isShutdown) {
          if (promptElem) promptElem.textContent = '> NODE BREAKER IS OFF [ISOLATED]:';
          this.terminalFeedback.textContent = `BREAKER POWER OFF: ${rack.id} SHUT DOWN // COMPLETE ON-FOOT ACTION`;
          this.terminalFeedback.style.color = CONFIG.COLORS.CONSOLE_CYAN;
        } else if (errType === CONFIG.ERRORS.SERVER_OVERHEAT) {
          if (promptElem) promptElem.textContent = '> OVERHEAT FLAME EMERGENCY:';
          this.terminalFeedback.textContent = `🔥 SENSORS MELTED BY FLAMES // HEX DECODER CANNOT SCAN // RETRIEVE FIRE EXTINGUISHER FROM SUPPLIES CLOSET!`;
          this.terminalFeedback.style.color = '#ff5500';
        } else {
          if (promptElem) promptElem.textContent = '> ENTER RACK PIN TO SHUT DOWN BREAKER:';
          if (!rack.error?.hasBeenInspected) {
            this.terminalFeedback.textContent = `PIN UNKNOWN ➔ VISIT ${rack.id} TO SCAN PIN FOR SHUTDOWN (OR USE HEX DECODER)`;
            this.terminalFeedback.style.color = CONFIG.COLORS.CONSOLE_AMBER;
          } else {
            this.terminalFeedback.textContent = `SAVED PIN: [${rack.code}] ➔ TYPE 4-DIGIT PIN & PRESS [ENTER] TO SHUT DOWN`;
            this.terminalFeedback.style.color = CONFIG.COLORS.CONSOLE_CYAN;
          }
        }
      } else {
        // Keypad PIN entry types (Auth lockout, phantom glitch)
        if (promptElem) promptElem.textContent = '> ENTER AUTH OVERRIDE PIN:';
        if (!rack.error?.hasBeenInspected) {
          this.terminalFeedback.textContent = `PIN UNKNOWN ➔ VISIT ${rack.id} TO RETRIEVE OVERRIDE CODE`;
          this.terminalFeedback.style.color = CONFIG.COLORS.CONSOLE_AMBER;
        } else {
          const isGlitch = errType === CONFIG.ERRORS.PHANTOM_GLITCH;
          this.terminalFeedback.textContent = isGlitch
            ? `AUTHENTIC PIN: [${rack.code}] ➔ ENTER PIN TO DISPEL PHANTOM GLITCH`
            : `SAVED PIN: [${rack.code}] ➔ ENTER PIN TO RESTORE NODE`;
          this.terminalFeedback.style.color = CONFIG.COLORS.CONSOLE_CYAN;
        }
      }
    }
    this.updateKeypadHexHighlight();
  }

  isAtAnyTerminal() {
    if (this.isNearNOCDesk(130)) return true;
    const nearPortable = this.getNearestPortableTerminal();
    if (nearPortable && nearPortable.isNear(this.player.x, this.player.y, 110)) return true;
    return false;
  }

  getTerminalSparkPos() {
    const nearPortable = this.getNearestPortableTerminal();
    if (nearPortable && nearPortable.isNear(this.player.x, this.player.y, 110)) {
      return { x: nearPortable.x + nearPortable.width / 2, y: nearPortable.y + nearPortable.height / 2 };
    }
    return { x: this.nocDesk.x + this.nocDesk.width / 2, y: this.nocDesk.y + this.nocDesk.height / 2 };
  }

  getActiveTerminalPinRack() {
    const isPinOrShutdownFault = (r) => r && r.isFailing && !r.isDestroyed && (
      r.error?.type === CONFIG.ERRORS.ACCESS_DENIED ||
      r.error?.type === CONFIG.ERRORS.AUTH_LOCKOUT ||
      r.error?.type === CONFIG.ERRORS.PHANTOM_GLITCH ||
      (!r.isShutdown && (r.error?.type === CONFIG.ERRORS.SERVER_BUG || r.error?.type === CONFIG.ERRORS.SERVER_SMALL_VIRUS))
    );
    const isScanned = (r) => Boolean(r?.error?.hasBeenInspected || r?.isRevealed);
    if (this.activeCodeMemo?.rackId) {
      const memoRack = this.racks.find(r => r.id === this.activeCodeMemo.rackId);
      if (isPinOrShutdownFault(memoRack) && isScanned(memoRack)) return memoRack;
    }
    return this.racks.find(r => isPinOrShutdownFault(r) && isScanned(r)) || null;
  }

  getActiveTerminalPowerRack() {
    const isPowerFault = (r) => r && r.isFailing && !r.isDestroyed && (
      r.error?.type === CONFIG.ERRORS.RESTART_REQUIRED ||
      r.error?.type === CONFIG.ERRORS.HARD_REBOOT
    );
    const isScanned = (r) => Boolean(r?.error?.hasBeenInspected || r?.isRevealed);
    if (this.activeCodeMemo?.rackId) {
      const memoRack = this.racks.find(r => r.id === this.activeCodeMemo.rackId);
      if (isPowerFault(memoRack) && isScanned(memoRack)) return memoRack;
    }
    return this.racks.find(r => isPowerFault(r) && isScanned(r)) || null;
  }

  cancelTerminalPowerHold(releasedEarly = false) {
    if (!this.terminalPowerTargetRack) return;
    const target = this.terminalPowerTargetRack;
    const heldTime = this.terminalPowerHoldTime;
    this.sound.stopRebootCharge();
    if (heldTime > 0.25) {
      this.sound.playRebootCancel();
    } else if (releasedEarly) {
      this.sound.playKey();
      this.showTemporaryToast(`⚡ HOLD CLICK OR [E] AT TERMINAL FOR 3 SECONDS TO FIX POWER AT ${target.id}!`, '⚡');
    }
    this.terminalPowerHoldTime = 0;
    this.terminalPowerTargetRack = null;
  }

  handleTerminalInteract() {
    if (this.interactiveTutorial?.isActive && !this.interactiveTutorial.isFeatureAllowed('terminal')) {
      this.sound?.playTerminalFail?.();
      this.showTemporaryToast('🔒 NOC TERMINAL LOCKED — Focus on basic cart training first!', '💻');
      return false;
    }

    // Priority 1: Boss 4 Phase 1 (10s hold at terminal) & Sentry Auto-Patch Batch Resolve
    const nearStation = this.getNearestTerminalStationForHold();
    if (nearStation) {
      const activeBoss = this.activeBoss || this.bugBoss;
      if (activeBoss && activeBoss.isAlive && activeBoss instanceof CorruptedFileBoss && activeBoss.phase === 'TERMINAL_HOLD') {
        return this.startBoss4TerminalHold(nearStation);
      }
      if (this.player?.hasPatchDrone && this.processSentryBatchAtTerminal(nearStation)) {
        return true;
      }
    }

    const memoRack = this.activeCodeMemo?.rackId
      ? this.racks.find(r => r.id === this.activeCodeMemo.rackId && r.isFailing && !r.isDestroyed)
      : null;
    const isMemoPower = memoRack && (
      memoRack.error?.type === CONFIG.ERRORS.RESTART_REQUIRED ||
      memoRack.error?.type === CONFIG.ERRORS.HARD_REBOOT
    );

    const pinRack = !isMemoPower ? this.getActiveTerminalPinRack() : null;
    const powerRack = this.getActiveTerminalPowerRack();

    if (pinRack) {
      const errType = pinRack.error?.type;
      const tPos = this.getTerminalSparkPos();
      if (errType === CONFIG.ERRORS.SERVER_BUG || errType === CONFIG.ERRORS.SERVER_SMALL_VIRUS) {
        this.shutdownServerNode(pinRack.id, true);
        if (this.activeCodeMemo?.rackId === pinRack.id) {
          this.activeCodeMemo = null;
          if (this.memoCodeVal) this.memoCodeVal.textContent = '--';
        }
        return true;
      }

      const isGlitch = errType === CONFIG.ERRORS.PHANTOM_GLITCH;
      pinRack.resolveError();
      this.sound.playTerminalSuccess();
      this.sound.playPlugSuccess?.();
      this.particles.spawnSparks(tPos.x, tPos.y, 35, '#00ff9d');
      this.particles.spawnSparks(pinRack.x + pinRack.width / 2, pinRack.y + pinRack.height / 2, 40, '#00ff9d');

      const bonus = (this.activeSynergies?.netops >= 1) ? 30 : 0;
      const amount = (isGlitch ? 90 : 75) + bonus;
      this.addCredits(amount, `+${amount} ⚡ ${pinRack.id} PIN ERROR FIXED AT TERMINAL`);
      this.showTemporaryToast(`✅ ${pinRack.id} PIN ERROR FIXED AT TERMINAL!`, '🔑');

      if (this.activeCodeMemo?.rackId === pinRack.id) {
        this.activeCodeMemo = null;
        if (this.memoCodeVal) this.memoCodeVal.textContent = '--';
      }
      this.updateObjectiveUI();

      // If a scanned power error is also active and player keeps holding, queue it up
      if (powerRack && (this.keys['KeyE'] || this.isMouseDown)) {
        this.terminalPowerTargetRack = powerRack;
        this.terminalPowerHoldTime = 0;
      }
      return true;
    }

    if (powerRack) {
      if (this.terminalPowerTargetRack !== powerRack) {
        this.terminalPowerTargetRack = powerRack;
        this.terminalPowerHoldTime = 0;
      }
      return true;
    }

    // Check if there are unscanned failing terminal/reboot racks — require scanning on foot first!
    const unscannedFault = this.racks.find(r => r && r.isFailing && !r.isDestroyed && !(r.error?.hasBeenInspected || r.isRevealed) && (
      r.error?.type === CONFIG.ERRORS.RESTART_REQUIRED ||
      r.error?.type === CONFIG.ERRORS.HARD_REBOOT ||
      r.error?.type === CONFIG.ERRORS.ACCESS_DENIED ||
      r.error?.type === CONFIG.ERRORS.AUTH_LOCKOUT ||
      r.error?.type === CONFIG.ERRORS.PHANTOM_GLITCH ||
      (!r.isShutdown && (r.error?.type === CONFIG.ERRORS.SERVER_BUG || r.error?.type === CONFIG.ERRORS.SERVER_SMALL_VIRUS))
    ));
    if (unscannedFault) {
      this.sound.playTerminalFail();
      this.showTemporaryToast(`🛑 MUST SCAN ${unscannedFault.id} ON FOOT WITH [E] FIRST BEFORE FIXING AT TERMINAL!`, '⚠️');
      return false;
    }

    this.sound.playKey();
    this.showTemporaryToast('✅ ALL TERMINAL SYSTEMS NOMINAL // NO ACTIVE PIN OR POWER ERRORS', '💻');
    return false;
  }

  openTerminal() {
    this.handleTerminalInteract();
  }

  shutdownServerNode(rackId, bypassPin = false) {
    const rack = this.racks.find(r => r.id === rackId);
    if (!rack || !rack.isFailing) {
      this.sound.playTerminalFail();
      return;
    }

    if (rack.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT) {
      this.sound.playTerminalFail();
      if (this.terminalFeedback) {
        this.terminalFeedback.textContent = '🔥 SENSORS DESTROYED BY FLAMES // REMOTE SHUTDOWN OFFLINE // USE FIRE EXTINGUISHER ON-FOOT!';
        this.terminalFeedback.style.color = '#ff5500';
      }
      this.showTemporaryToast(`🔥 ${rack.id} SENSORS MELTED! CANNOT SHUT DOWN VIA TERMINAL ➔ USE FIRE EXTINGUISHER!`, '🔥');
      return;
    }

    if (rack.isShutdown) {
      this.showTemporaryToast(`⚠️ ${rack.id} IS ALREADY POWERED OFF! COMPLETE ON-FOOT REPAIR.`);
      return;
    }

    if (!bypassPin && this.terminalInputBuffer !== rack.code) {
      this.sound.playTerminalFail();
      if (this.terminalFeedback) {
        this.terminalFeedback.textContent = 'TYPE CORRECT 4-DIGIT RACK PIN FIRST TO SHUT DOWN!';
        this.terminalFeedback.style.color = CONFIG.COLORS.RACK_LED_RED;
      }
      return;
    }

    rack.shutdownBreaker();
    this.sound.playShutdown?.() || this.sound.playPowerup();
    this.particles.spawnSparks(this.nocDesk.x + this.nocDesk.width / 2, this.nocDesk.y, 40, '#ff2a55');
    this.particles.spawnSparks(rack.x + rack.width / 2, rack.y + rack.height / 2, 45, '#00f3ff');

    const errType = rack.error?.type;
    let toastMsg = `🛑 ${rack.id} POWER BREAKER SHUT DOWN! `;
    if (errType === CONFIG.ERRORS.RESTART_REQUIRED) {
      toastMsg += `COUNTDOWN FROZEN! VISIT RACK & HOLD [E] FOR 5s TO TURN ON.`;
    } else if (errType === CONFIG.ERRORS.SERVER_BUG) {
      toastMsg += `NODE ISOLATED & BUG TRAPPED! VISIT RACK, HOLD [E] TO TAKE IT OUT & SQUISH IT!`;
    } else if (errType === CONFIG.ERRORS.SERVER_OVERHEAT) {
      toastMsg += `FIRE RISK ISOLATED! RACK RESTORING COOLANT RESERVES.`;
      setTimeout(() => {
        if (rack.isFailing && rack.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT) {
          rack.resolveError();
          this.addCredits(80, `+80 ⚡ ${rack.id} OVERHEAT RESOLVED`);
        }
      }, 4000);
    } else if (errType === CONFIG.ERRORS.SERVER_SMALL_VIRUS) {
      toastMsg += `VIRUS CONFINED! VISIT RACK & HOLD [E] TO DISINFECT BEFORE 60s!`;
    }
    this.showTemporaryToast(toastMsg, '🛑');

    this.updateTerminalSelectionFeedback();
    this.updateTerminalLiveCountdowns();
    this.updateObjectiveUI();
  }

  closeTerminal() {
    this.isTerminalOpen = false;
    this.terminalModal?.classList.add('hidden');
    this.setTerminalRebootVisible(false);
    this.keys = {};
    document.querySelectorAll('.numpad-btn[data-key]').forEach(btn => {
      btn.style.boxShadow = '';
      btn.style.borderColor = '';
      btn.style.color = '';
    });
  }

  toggleRebootSwitch(forceState = null) {
    const selectedRackId = this.terminalSelect?.value;
    let rack = this.racks.find(r => r.id === selectedRackId);

    const isRebootType = (r) => r && r.isFailing && !r.isDestroyed && (
      r.error?.type === CONFIG.ERRORS.RESTART_REQUIRED ||
      r.error?.type === CONFIG.ERRORS.HARD_REBOOT
    );

    if (!isRebootType(rack)) {
      const rebootRack = this.racks.find(r => isRebootType(r));
      if (rebootRack) {
        rack = rebootRack;
        if (this.terminalSelect) {
          this.terminalSelect.value = rebootRack.id;
          this.updateTerminalSelectionFeedback();
        }
      }
    }

    if (!rack || !rack.isFailing) {
      this.sound.playTerminalFail();
      return;
    }

    if (!isRebootType(rack)) {
      this.sound.playTerminalFail();
      return;
    }

    // Enforce On-Foot Scan Requirement before allowing Reboot Switch / PIN unlock!
    if (!rack.error?.hasBeenInspected && !rack.rebootAllowed) {
      this.sound.playTerminalFail();
      if (this.btnRebootToggleSwitch) {
        this.btnRebootToggleSwitch.classList.add('locked-shake');
        setTimeout(() => this.btnRebootToggleSwitch?.classList.remove('locked-shake'), 450);
      }
      if (this.terminalFeedback) {
        this.terminalFeedback.textContent = `❌ SCAN REQUIRED: VISIT ${rack.id} ON FOOT & PRESS [E] TO SCAN PIN FIRST!`;
        this.terminalFeedback.style.color = CONFIG.COLORS.RACK_LED_RED;
      }
      this.showTemporaryToast(`❌ SCAN ${rack.id} FIRST BEFORE OPERATING THE TERMINAL BREAKER!`, '⚠️');
      return;
    }

    // Safety Interlock: Must have entered 4-digit PIN first before lever can be engaged!
    const isPinVerified = (this.terminalInputBuffer === rack.code && rack.code.length === 4) || rack.pinVerified || rack.rebootAllowed;
    if (!isPinVerified) {
      this.sound.playTerminalFail();
      if (this.btnRebootToggleSwitch) {
        this.btnRebootToggleSwitch.classList.add('locked-shake');
        setTimeout(() => this.btnRebootToggleSwitch?.classList.remove('locked-shake'), 450);
      }
      const codeHint = rack.error?.hasBeenInspected ? `[${rack.code}]` : '[SCAN RACK FIRST]';
      if (this.terminalFeedback) {
        this.terminalFeedback.textContent = `❌ SAFETY INTERLOCK: ENTER 4-DIGIT PIN ${codeHint} TO UNLOCK LEVER!`;
        this.terminalFeedback.style.color = CONFIG.COLORS.RACK_LED_RED;
      }
      this.showTemporaryToast(`❌ SAFETY INTERLOCK: ENTER PIN ${codeHint} TO UNLOCK BREAKER LEVER!`, '⚠️');
      return;
    }

    if (!rack.rebootAllowed) {
      rack.rebootAllowed = true;
      rack.shutdownBreaker(); // Halts countdown, freezes timer, sets isShutdown = true!

      if (typeof this.sound.playSwitchToggle === 'function') {
        this.sound.playSwitchToggle(true);
      } else {
        this.sound.playPowerup();
      }

      this.particles.spawnSparks(this.nocDesk.x + this.nocDesk.width / 2, this.nocDesk.y, 45, '#00ff9d');
      this.particles.spawnSparks(rack.x + rack.width / 2, rack.y + rack.height / 2, 50, '#00f3ff');

      if (this.btnRebootToggleSwitch) {
        this.btnRebootToggleSwitch.classList.remove('off');
        this.btnRebootToggleSwitch.classList.add('on');
        this.btnRebootToggleSwitch.setAttribute('aria-checked', 'true');
      }
      if (this.knifeSwitchApparatus) {
        this.knifeSwitchApparatus.classList.add('on');
      }
      if (this.knifeHandleText) {
        this.knifeHandleText.textContent = 'SHUT DOWN';
      }
      if (this.knifeHandleArrow) {
        this.knifeHandleArrow.textContent = '▲';
      }
      if (this.rebootSwitchLabel) {
        this.rebootSwitchLabel.textContent = 'SHUT DOWN';
      }
      if (this.rebootBreakerLed) {
        this.rebootBreakerLed.classList.add('on');
      }
      if (this.rebootSwitchStatus) {
        this.rebootSwitchStatus.textContent = 'BREAKER ISOLATED ➔ VISIT RACK & HOLD [E] FOR 5s';
        this.rebootSwitchStatus.style.color = '#00ff9d';
      }
      if (this.terminalFeedback) {
        this.terminalFeedback.textContent = `BREAKER SWITCH PULLED DOWN: ${rack.id} SHUT DOWN! VISIT RACK & HOLD [E] FOR 5s`;
        this.terminalFeedback.style.color = CONFIG.COLORS.RACK_LED_GREEN;
      }

      this.showTemporaryToast(`⚡ ${rack.id} BREAKER SHUT DOWN! COUNTDOWN FROZEN ➔ VISIT RACK & HOLD [E] FOR 5s`, '⚡');
      this.updateGrantAccessButtonState();
      this.updateTerminalLiveCountdowns();
      this.updateObjectiveUI();
    } else {
      this.sound.playKey();
      this.showTemporaryToast(`ℹ️ ${rack.id} BREAKER IS ALREADY SHUT DOWN! VISIT RACK & HOLD [E] FOR 5s TO REBOOT`, 'ℹ️');
    }
  }

  redirectPower() {
    let target = null;
    const selectedRackId = this.terminalSelect?.value;
    const selectedRack = this.racks.find(r => r.id === selectedRackId);

    // 1. Check if currently selected rack in terminal has an eligible fault (BUG or PIN error)
    if (selectedRack && selectedRack.isFailing && !selectedRack.isDestroyed && (
      selectedRack.error?.type === CONFIG.ERRORS.SERVER_BUG ||
      selectedRack.error?.type === CONFIG.ERRORS.ACCESS_DENIED ||
      selectedRack.error?.type === CONFIG.ERRORS.AUTH_LOCKOUT
    )) {
      target = selectedRack;
    } else {
      // 2. Otherwise find the first active server in the warehouse with a BUG or PIN error
      target = this.racks.find(r =>
        r.isFailing &&
        !r.isDestroyed &&
        (r.error?.type === CONFIG.ERRORS.SERVER_BUG ||
         r.error?.type === CONFIG.ERRORS.ACCESS_DENIED ||
         r.error?.type === CONFIG.ERRORS.AUTH_LOCKOUT)
      );
    }

    if (!target) {
      this.sound.playTerminalFail();
      if (this.terminalFeedback) {
        this.terminalFeedback.textContent = 'NO ACTIVE BUG OR PIN ERROR SERVERS FOUND';
        this.terminalFeedback.style.color = CONFIG.COLORS.CONSOLE_AMBER;
      }
      this.showTemporaryToast('ℹ️ NO ACTIVE BUG OR PIN ERROR SERVERS TO REDIRECT POWER TO', 'ℹ️');
      return;
    }

    const isBug = target.error?.type === CONFIG.ERRORS.SERVER_BUG;

    // Resolve the error via high-voltage power redirection!
    target.resolveError();
    this.sound.playTerminalSuccess();
    this.sound.playPlugSuccess?.();
    if (typeof this.sound.playSwitchToggle === 'function') {
      this.sound.playSwitchToggle(true);
    }

    this.particles.spawnSparks(this.nocDesk.x + this.nocDesk.width / 2, this.nocDesk.y, 45, isBug ? '#f59e0b' : '#00ff9d');
    this.particles.spawnSparks(target.x + target.width / 2, target.y + target.height / 2, 50, isBug ? '#00f3ff' : '#00ff9d');

    const bonus = (this.activeSynergies?.netops >= 1) ? 30 : 0;
    const reward = (isBug ? 85 : 80) + bonus;
    const rewardMsg = isBug
      ? `+${reward} ⚡ POWER REDIRECTED: ${target.id} BUG INFESTATION PURGED`
      : `+${reward} ⚡ POWER REDIRECTED: ${target.id} PIN ERROR OVERRIDDEN`;
    this.addCredits(reward, rewardMsg);

    if (this.activeCodeMemo?.rackId === target.id) {
      this.activeCodeMemo = null;
      if (this.memoCodeVal) this.memoCodeVal.textContent = '--';
    }

    if (this.terminalFeedback) {
      this.terminalFeedback.textContent = isBug
        ? `⚡ POWER REDIRECTED: HIGH-VOLTAGE SURGE PURGED BUG IN ${target.id}!`
        : `⚡ POWER REDIRECTED: ${target.id} PIN ERROR REMOTELY OVERRIDDEN & RESTORED!`;
      this.terminalFeedback.style.color = CONFIG.COLORS.RACK_LED_GREEN;
    }

    const toastMsg = isBug
      ? `⚡ POWER REDIRECTED! HIGH-VOLTAGE PURGE ZAPPED BUG IN ${target.id}!`
      : `⚡ POWER REDIRECTED! SERVER ${target.id} PIN ERROR RESOLVED!`;
    this.showTemporaryToast(toastMsg, '⚡');

    const optToRemove = this.terminalSelect?.querySelector(`option[value="${target.id}"]`);
    optToRemove?.remove();

    this.updateGrantAccessButtonState();
    this.updateTerminalLiveCountdowns();
    this.updateObjectiveUI();
  }

  grantAccessForPinErrorServer() {
    this.redirectPower();
  }

  updateGrantAccessButtonState() {
    const btn = this.btnTerminalRedirectPower || this.btnTerminalGrantAccess;
    if (!btn) return;
    const eligibleRacks = this.racks.filter(r =>
      r.isFailing &&
      !r.isDestroyed &&
      (r.error?.type === CONFIG.ERRORS.ACCESS_DENIED ||
       r.error?.type === CONFIG.ERRORS.AUTH_LOCKOUT ||
       r.error?.type === CONFIG.ERRORS.SERVER_BUG)
    );

    if (eligibleRacks.length > 0) {
      btn.classList.remove('disabled');
      if (this.terminalGrantAccessText) {
        this.terminalGrantAccessText.textContent = `REDIRECT POWER (${eligibleRacks.length} ACTIVE)`;
      }
      if (this.terminalRedirectSub) {
        this.terminalRedirectSub.textContent = `OVERRIDE PIN ERRORS & PURGE BUG INFESTATIONS [G]`;
      }
      btn.style.opacity = '1';
      btn.title = `Redirect power to resolve bug or PIN faults (${eligibleRacks.length} active)`;
    } else {
      btn.classList.add('disabled');
      if (this.terminalGrantAccessText) {
        this.terminalGrantAccessText.textContent = 'REDIRECT POWER (0 ACTIVE)';
      }
      if (this.terminalRedirectSub) {
        this.terminalRedirectSub.textContent = 'NO ACTIVE BUG OR PIN FAULTS DETECTED';
      }
      btn.style.opacity = '0.55';
      btn.title = 'No active servers with bug or PIN errors';
    }
  }

  submitTerminalCode() {
    let selectedRackId = this.terminalSelect?.value;
    let targetRack = this.racks.find(r => r.id === selectedRackId);

    // If entered PIN does not match the currently selected target rack, or no rack was selected:
    // Auto-search if ANY active failing rack matches the entered PIN!
    if (!targetRack || !targetRack.isFailing || this.terminalInputBuffer !== targetRack.code) {
      const anyMatchingRack = this.racks.find(r =>
        r.isFailing &&
        !r.isDestroyed &&
        !r.isShutdown &&
        r.code === this.terminalInputBuffer
      );
      if (anyMatchingRack) {
        targetRack = anyMatchingRack;
        selectedRackId = anyMatchingRack.id;
        if (this.terminalSelect) {
          this.terminalSelect.value = anyMatchingRack.id;
        }
        this.updateTerminalSelectionFeedback();
      }
    }

    if (!targetRack || !targetRack.isFailing) {
      if (this.terminalFeedback) {
        this.terminalFeedback.textContent = 'SELECT AN ACTIVE FAULT FIRST';
        this.terminalFeedback.style.color = CONFIG.COLORS.RACK_LED_RED;
      }
      this.sound.playTerminalFail();
      return;
    }

    const isRebootType = (
      targetRack.error?.type === CONFIG.ERRORS.RESTART_REQUIRED ||
      targetRack.error?.type === CONFIG.ERRORS.HARD_REBOOT
    );

    const isShutdownType = (
      isRebootType ||
      targetRack.error?.type === CONFIG.ERRORS.SERVER_BUG ||
      targetRack.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT ||
      targetRack.error?.type === CONFIG.ERRORS.SERVER_SMALL_VIRUS
    );

    const isAuthType = (
      targetRack.error?.type === CONFIG.ERRORS.ACCESS_DENIED ||
      targetRack.error?.type === CONFIG.ERRORS.AUTH_LOCKOUT ||
      targetRack.error?.type === CONFIG.ERRORS.PHANTOM_GLITCH
    );

    if (!isShutdownType && !isAuthType) {
      if (this.terminalFeedback) {
        this.terminalFeedback.textContent = 'THIS FAULT REQUIRES PHYSICAL ON-FOOT REPAIR';
        this.terminalFeedback.style.color = CONFIG.COLORS.RACK_LED_RED;
      }
      this.sound.playTerminalFail();
      return;
    }

    if (isShutdownType && targetRack.isShutdown && !isRebootType) {
      if (this.terminalFeedback) {
        this.terminalFeedback.textContent = `${targetRack.id} IS ALREADY SHUT DOWN // COMPLETE ON-FOOT ACTION`;
        this.terminalFeedback.style.color = CONFIG.COLORS.CONSOLE_CYAN;
      }
      this.sound.playTerminalFail();
      return;
    }

    if (this.terminalInputBuffer === targetRack.code) {
      if (isRebootType) {
        if (!targetRack.error?.hasBeenInspected && !targetRack.rebootAllowed) {
          this.sound.playTerminalFail();
          if (this.terminalFeedback) {
            this.terminalFeedback.textContent = `❌ SCAN REQUIRED: VISIT ${targetRack.id} & PRESS [E] TO SCAN PIN BEFORE REBOOTING!`;
            this.terminalFeedback.style.color = CONFIG.COLORS.RACK_LED_RED;
          }
          this.showTemporaryToast(`❌ MUST SCAN ${targetRack.id} ON FOOT BEFORE TERMINAL REBOOT!`, '⚠️');
          this.terminalInputBuffer = '';
          this.updateTerminalDisplay();
          return;
        }
        targetRack.pinVerified = true;
        this.terminalRebootControls?.classList.remove('hidden');
        this.updateGrantAccessButtonState();
        if (!targetRack.rebootAllowed) {
          this.sound.playTerminalSuccess();
          this.particles.spawnSparks(this.nocDesk.x + this.nocDesk.width / 2, this.nocDesk.y, 25, '#00f3ff');
          if (this.btnRebootToggleSwitch) {
            this.btnRebootToggleSwitch.classList.remove('on');
            this.btnRebootToggleSwitch.classList.add('off');
            this.btnRebootToggleSwitch.setAttribute('aria-checked', 'false');
          }
          if (this.knifeSwitchApparatus) {
            this.knifeSwitchApparatus.classList.remove('on');
          }
          if (this.knifeHandleText) {
            this.knifeHandleText.textContent = 'PULL DOWN';
          }
          if (this.knifeHandleArrow) {
            this.knifeHandleArrow.textContent = '▼';
          }
          if (this.rebootSwitchLabel) {
            this.rebootSwitchLabel.textContent = 'ONLINE';
          }
          if (this.rebootBreakerLed) {
            this.rebootBreakerLed.classList.remove('on');
          }
          if (this.rebootSwitchStatus) {
            this.rebootSwitchStatus.textContent = 'PIN VERIFIED ➔ PULL LEVER DOWN TO SHUT DOWN';
            this.rebootSwitchStatus.style.color = '#00f3ff';
          }
          if (this.terminalFeedback) {
            this.terminalFeedback.textContent = `PIN [${targetRack.code}] VERIFIED! PULL THE MAIN BREAKER LEVER DOWN TO SHUT DOWN ➔`;
            this.terminalFeedback.style.color = CONFIG.COLORS.CONSOLE_CYAN;
          }
          this.showTemporaryToast(`✅ PIN VERIFIED! PULL THE BREAKER LEVER DOWN TO SHUT DOWN ${targetRack.id}!`, '⚡');
        } else {
          this.sound.playKey();
          if (this.terminalFeedback) {
            this.terminalFeedback.textContent = `BREAKER ALREADY SHUT DOWN // VISIT ${targetRack.id} AND HOLD [E] FOR 5s`;
            this.terminalFeedback.style.color = CONFIG.COLORS.RACK_LED_GREEN;
          }
        }
        this.updateTerminalDisplay();
        return;
      }

      if (isShutdownType) {
        this.sound.playTerminalSuccess();
        this.shutdownServerNode(targetRack.id, true);
        if (this.terminalFeedback) {
          this.terminalFeedback.textContent = `AUTH ACCEPTED: ${targetRack.id} POWER BREAKER SHUT DOWN // TIMER FROZEN`;
          this.terminalFeedback.style.color = CONFIG.COLORS.RACK_LED_GREEN;
        }
        this.terminalInputBuffer = '';
        this.updateTerminalDisplay();
        this.updateTerminalSelectionFeedback();
        this.updateObjectiveUI();
        return;
      }

      // isAuthType:
      const isGlitch = targetRack.error?.type === CONFIG.ERRORS.PHANTOM_GLITCH;
      targetRack.resolveError();
      this.sound.playTerminalSuccess();
      this.particles.spawnSparks(this.nocDesk.x + this.nocDesk.width / 2, this.nocDesk.y, 35, '#00ff9d');
      const bonus = (this.activeSynergies.netops >= 1) ? 30 : 0;
      const amount = (isGlitch ? 90 : 75) + bonus;
      this.addCredits(amount, `+${amount} ⚡ ${isGlitch ? 'HOLO-PHANTOM GLITCH DISPELLED' : 'OVERRIDE AUTHENTICATED'}`);

      if (this.terminalFeedback) {
        this.terminalFeedback.textContent = isGlitch
          ? `HOLO-PHANTOM DISPELLED: ${targetRack.id} RESTORED`
          : `AUTH OVERRIDE ACCEPTED: ${targetRack.id} RESTORED`;
        this.terminalFeedback.style.color = CONFIG.COLORS.RACK_LED_GREEN;
      }

      if (this.activeCodeMemo?.rackId === targetRack.id) {
        this.activeCodeMemo = null;
        if (this.memoCodeVal) this.memoCodeVal.textContent = '--';
      }

      setTimeout(() => {
        this.closeTerminal();
        this.updateObjectiveUI();
      }, 900);
    } else {
      this.sound.playTerminalFail();
      if (this.terminalFeedback) {
        this.terminalFeedback.textContent = isRebootType
          ? 'INVALID PIN // REBOOT AUTHORIZATION REJECTED'
          : (isShutdownType ? 'INVALID PIN // SHUTDOWN AUTHORIZATION REJECTED' : 'INVALID OVERRIDE PIN // ACCESS DENIED');
        this.terminalFeedback.style.color = CONFIG.COLORS.RACK_LED_RED;
      }
      this.terminalInputBuffer = '';
      this.updateTerminalDisplay();
    }
  }

  resizeCanvas() {
    const dpr = this.isOptimizedMode ? 1.0 : Math.min(window.devicePixelRatio || 1, 2.0);
    const winW = window.innerWidth;
    const winH = window.innerHeight;

    // Strict tactical viewport clamp: prevents zooming out of browser/game to reveal the full map
    const maxWorldW = Math.min(CONFIG.CAMERA?.MAX_VIEW_WIDTH ?? 1500, (CONFIG.WORLD?.WIDTH || 2600) * 0.58);
    const maxWorldH = Math.min(CONFIG.CAMERA?.MAX_VIEW_HEIGHT ?? 860, (CONFIG.WORLD?.HEIGHT || 2300) * 0.42);

    const scaleX = winW / maxWorldW;
    const scaleY = winH / maxWorldH;
    const zoomScale = Math.max(1.0, Math.max(scaleX, scaleY));
    this.renderScale = zoomScale;

    this.viewportWidth = Math.floor(winW / zoomScale);
    this.viewportHeight = Math.floor(winH / zoomScale);

    this.canvas.width = Math.floor(winW * dpr);
    this.canvas.height = Math.floor(winH * dpr);
    this.ctx.resetTransform();
    this.ctx.scale(dpr * zoomScale, dpr * zoomScale);

    this.camera.resize(this.viewportWidth, this.viewportHeight);
    this.floorPattern = this.createFloorPattern();
  }

  togglePause() {
    if (this.gameState === 'MENU' || this.isTerminalOpen || this.isShopOpen || this.isTutorialOpen || this.isSettingsOpen || this.isBossRewardOpen || this.isScenarioModalOpen) return;
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      this.gameState = 'PAUSED';
      this.pauseModal?.classList.remove('hidden');
    } else {
      this.gameState = 'PLAYING';
      this.pauseModal?.classList.add('hidden');
    }
    const btn = document.getElementById('btn-toggle-pause');
    if (btn) btn.textContent = this.isPaused ? 'RESUME [ESC]' : 'PAUSE [ESC]';
  }

  getDistanceToRack(rack) {
    if (!rack) return Infinity;
    const clampX = Math.max(rack.x, Math.min(this.player.x, rack.x + rack.width));
    const clampY = Math.max(rack.y, Math.min(this.player.y, rack.y + rack.height));
    return Math.hypot(this.player.x - clampX, this.player.y - clampY);
  }

  getNearestRack(maxDist = 95) {
    // Extend interaction / wire pickup / scan range with Telescopic Reach Arm (+25px per purchase) and Hex Decoder
    const reachBonus = this.player?.permanentReachBonus || 0;
    const baseDist = maxDist + reachBonus;
    const effectiveMaxDist = this.player?.hasHexDecoder ? Math.max(baseDist, 180 + reachBonus) : baseDist;

    // If boss is active and player is near bossHostRack, prioritize bossHostRack above all others
    const activeBoss = this.activeBoss || this.bugBoss;
    if (this.bossHostRack && activeBoss && activeBoss.isAlive) {
      if (this.getDistanceToRack(this.bossHostRack) <= 120) {
        return this.bossHostRack;
      }
    }

    let closestFailing = null;
    let closestFailingDist = effectiveMaxDist;
    let closest = null;
    for (const rack of this.racks) {
      const d = this.getDistanceToRack(rack);
      if (d < closestDist) {
        closest = rack;
        closestDist = d;
      }
      if (rack.isFailing && d < closestFailingDist) {
        closestFailing = rack;
        closestFailingDist = d;
      }
    }
    // If player is directly adjacent to a rack (within 65px), prioritize that immediate rack
    if (closest && closestDist < 65) {
      return closest;
    }
    return closestFailing || closest;
  }

  getDistanceToNOCDesk() {
    if (!this.nocDesk) return Infinity;
    const clampX = Math.max(this.nocDesk.x, Math.min(this.player.x, this.nocDesk.x + this.nocDesk.width));
    const clampY = Math.max(this.nocDesk.y, Math.min(this.player.y, this.nocDesk.y + this.nocDesk.height));
    return Math.hypot(this.player.x - clampX, this.player.y - clampY);
  }

  getDistanceToShopKiosk() {
    if (!this.shopKiosk) return Infinity;
    const clampX = Math.max(this.shopKiosk.x, Math.min(this.player.x, this.shopKiosk.x + this.shopKiosk.width));
    const clampY = Math.max(this.shopKiosk.y, Math.min(this.player.y, this.shopKiosk.y + this.shopKiosk.height));
    return Math.hypot(this.player.x - clampX, this.player.y - clampY);
  }

  getDistanceToSuppliesCloset() {
    if (!this.suppliesCloset) return Infinity;
    const clampX = Math.max(this.suppliesCloset.x, Math.min(this.player.x, this.suppliesCloset.x + this.suppliesCloset.width));
    const clampY = Math.max(this.suppliesCloset.y, Math.min(this.player.y, this.suppliesCloset.y + this.suppliesCloset.height));
    return Math.hypot(this.player.x - clampX, this.player.y - clampY);
  }

  isNearNOCDesk(maxDist = 110) {
    return this.getDistanceToNOCDesk() <= maxDist;
  }

  isNearShopKiosk(maxDist = 100) {
    return this.getDistanceToShopKiosk() <= maxDist;
  }

  isNearSuppliesCloset(maxDist = 100) {
    return this.getDistanceToSuppliesCloset() <= maxDist;
  }

  getNearestPortableTerminal() {
    const list = this.portableTerminals.length > 0 ? this.portableTerminals : (this.portableTerminal ? [this.portableTerminal] : []);
    let closest = null;
    let minDist = Infinity;
    for (const t of list) {
      const d = Math.hypot(this.player.x - (t.x + t.width / 2), this.player.y - (t.y + t.height / 2));
      if (d < minDist) {
        minDist = d;
        closest = t;
      }
    }
    return closest;
  }

  getNearTeleporterNode(maxDist = (CONFIG.TELEPORTER?.INTERACT_RADIUS ?? 52)) {
    for (const node of this.teleporterNodes) {
      const dist = Math.hypot(this.player.x - node.x, this.player.y - node.y);
      if (dist <= maxDist) return node;
    }
    return null;
  }

  getTeleporterPartner(node) {
    if (!node || !this.teleporterNodes) return null;
    const idx = this.teleporterNodes.indexOf(node);
    if (idx === -1) return null;
    return (idx % 2 === 0) ? (this.teleporterNodes[idx + 1] || null) : (this.teleporterNodes[idx - 1] || null);
  }

  // ==========================================================================
  // Multi-Cable (Tri-Link), Multi-PIN (Sentry Drone), & Terminal Hold Helpers
  // ==========================================================================
  getAllActiveCables() {
    const list = [];
    if (this.activeCable) list.push(this.activeCable);
    if (Array.isArray(this.extraCables)) {
      for (const c of this.extraCables) {
        if (c && c !== this.activeCable) list.push(c);
      }
    }
    return list;
  }

  removeCarriedCable(cable) {
    if (!cable) return;
    if (this.activeCable === cable) {
      this.activeCable = (this.extraCables && this.extraCables.length > 0) ? this.extraCables.shift() : null;
    } else if (Array.isArray(this.extraCables)) {
      const idx = this.extraCables.indexOf(cable);
      if (idx !== -1) this.extraCables.splice(idx, 1);
    }
    this.updateBuffDisplay();
  }

  getNearestTerminalStationForHold(maxDist = 145) {
    let best = null;
    let bestDist = maxDist;
    if (this.nocDesk) {
      const d = this.getDistanceToNOCDesk();
      if (d <= bestDist) {
        bestDist = d;
        best = this.nocDesk;
      }
    }
    const list = (this.portableTerminals && this.portableTerminals.length > 0)
      ? this.portableTerminals
      : (this.portableTerminal ? [this.portableTerminal] : []);
    for (const t of list) {
      const cx = Math.max(t.x, Math.min(this.player.x, t.x + t.width));
      const cy = Math.max(t.y, Math.min(this.player.y, t.y + t.height));
      const d = Math.hypot(this.player.x - cx, this.player.y - cy);
      if (d <= bestDist) {
        bestDist = d;
        best = t;
      }
    }
    return best;
  }

  pruneScannedPins() {
    if (!Array.isArray(this.scannedPins)) {
      this.scannedPins = [];
      return;
    }
    this.scannedPins = this.scannedPins.filter(entry => {
      const r = this.racks.find(x => x.id === entry.rackId);
      if (!r || r.isDestroyed || !r.isFailing || !r.error) return false;
      const t = r.error.type;
      return (
        t === CONFIG.ERRORS.ACCESS_DENIED ||
        t === CONFIG.ERRORS.AUTH_LOCKOUT ||
        t === CONFIG.ERRORS.PHANTOM_GLITCH ||
        t === CONFIG.ERRORS.RESTART_REQUIRED ||
        t === CONFIG.ERRORS.HARD_REBOOT ||
        t === CONFIG.ERRORS.SERVER_BUG ||
        t === CONFIG.ERRORS.SERVER_SMALL_VIRUS
      );
    });
  }

  recordScannedPin(rack) {
    if (!rack || rack.isDestroyed || rack.isDecoy) return false;
    if (rack.isFailing && rack.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT) return false;

    rack.isRevealed = true;
    if (rack.error) {
      rack.error.hasBeenInspected = true;
    }

    const errType = rack.error?.type;
    let memoTag = '';
    if (errType === CONFIG.ERRORS.RESTART_REQUIRED || errType === CONFIG.ERRORS.HARD_REBOOT) memoTag = ' [POWER]';
    else if (errType === CONFIG.ERRORS.SERVER_BUG) memoTag = ' [BUG]';
    else if (errType === CONFIG.ERRORS.SERVER_SMALL_VIRUS) memoTag = ' [VIRUS]';
    else if (rack.isFailing) memoTag = ' [PIN]';

    this.activeCodeMemo = { rackId: rack.id, type: errType };
    if (this.memoCodeVal) {
      this.memoCodeVal.textContent = `${rack.id}${memoTag}`;
    }
    if (this.terminalSelect) {
      this.terminalSelect.value = rack.id;
      this.updateTerminalSelectionFeedback();
    }

    // Sentry Auto-Patch Drone: store unlimited scanned server PINs for batch terminal resolution
    if (this.player?.hasPatchDrone && rack.isFailing && rack.error) {
      const t = rack.error.type;
      const isTerminalType = (
        t === CONFIG.ERRORS.ACCESS_DENIED ||
        t === CONFIG.ERRORS.AUTH_LOCKOUT ||
        t === CONFIG.ERRORS.PHANTOM_GLITCH ||
        t === CONFIG.ERRORS.RESTART_REQUIRED ||
        t === CONFIG.ERRORS.HARD_REBOOT ||
        t === CONFIG.ERRORS.SERVER_BUG ||
        t === CONFIG.ERRORS.SERVER_SMALL_VIRUS
      );
      if (isTerminalType) {
        if (!Array.isArray(this.scannedPins)) this.scannedPins = [];
        const existing = this.scannedPins.find(e => e.rackId === rack.id);
        if (existing) {
          existing.code = rack.code;
          existing.type = t;
        } else {
          this.scannedPins.push({ rackId: rack.id, code: rack.code, type: t });
        }
        this.pruneScannedPins();
        this.updateBuffDisplay();
      }
    }

    // Boss 4 Phase 2: Administrator Permission PIN Scan
    const activeBoss = this.activeBoss || this.bugBoss;
    if (activeBoss && activeBoss.isAlive && activeBoss instanceof CorruptedFileBoss && activeBoss.phase === 'ADMIN_PIN_SCAN') {
      activeBoss.registerAdminPinScan(rack, this);
    }
    return true;
  }

  scanRackOrTriLink(primaryRack) {
    if (!primaryRack) return [];
    const scanned = [];
    if (this.recordScannedPin(primaryRack)) {
      scanned.push(primaryRack);
    }

    if (this.player?.hasTriLink) {
      const activeBoss = this.activeBoss || this.bugBoss;
      const isBoss4Admin = Boolean(activeBoss && activeBoss.isAlive && activeBoss instanceof CorruptedFileBoss && activeBoss.phase === 'ADMIN_PIN_SCAN');
      const maxRange = 460;
      const candidates = this.racks
        .filter(r => r && r !== primaryRack && !r.isDestroyed && !r.isDecoy && !(r.isFailing && r.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT))
        .map(r => {
          const dist = this.getDistanceToRack(r);
          let priority = 3;
          if (isBoss4Admin && activeBoss.adminTargetRackIds.has(r.id) && !activeBoss.scannedAdminRackIds.has(r.id)) {
            priority = 0;
          } else if (r.isFailing && r.error && !r.error.hasBeenInspected) {
            priority = 1;
          } else if (r.isFailing) {
            priority = 2;
          }
          return { rack: r, dist, priority };
        })
        .filter(item => item.dist <= maxRange)
        .sort((a, b) => (a.priority !== b.priority) ? (a.priority - b.priority) : (a.dist - b.dist));

      for (const item of candidates) {
        if (scanned.length >= 3) break;
        if (this.recordScannedPin(item.rack)) {
          scanned.push(item.rack);
          this.particles.spawnSparks(item.rack.x + item.rack.width / 2, item.rack.y + item.rack.height / 2, 16, '#a855f7');
        }
      }

      if (scanned.length > 1) {
        const ids = scanned.map(r => `${r.id}[${r.code}]`).join(', ');
        this.showTemporaryToast(`🔱 TRI-LINK SCANNED ${scanned.length} SERVERS: ${ids}`, '🔱');
      }
    }
    return scanned;
  }

  grabWiresOrTriLink(primaryRack) {
    if (!primaryRack || !primaryRack.isFailing || primaryRack.isDestroyed) return false;
    const isWireFault = (r) => r && r.isFailing && !r.isDestroyed && (
      r.error?.type === CONFIG.ERRORS.RUN_WIRE ||
      r.error?.type === CONFIG.ERRORS.CABLE_DISCONNECT ||
      r.error?.type === CONFIG.ERRORS.CHAIN_WIRES ||
      r.error?.type === CONFIG.ERRORS.MULTI_CABLE_CHAIN
    );
    if (!isWireFault(primaryRack)) return false;

    const maxCarry = this.player?.hasTriLink ? 3 : 1;
    const createCableForRack = (r) => {
      if (r.error?.type === CONFIG.ERRORS.CHAIN_WIRES || r.error?.type === CONFIG.ERRORS.MULTI_CABLE_CHAIN) {
        return new MultiHopCable(r, r.error.hops);
      }
      const partner = r.error.partnerRack || r.error.targetRack;
      return new PatchCable(r, partner);
    };

    const existing = this.getAllActiveCables();
    const alreadyCarryingId = (id) => this.getAllActiveCables().some(c => c.sourceRack?.id === id);

    const grabbed = [];
    if (existing.length < maxCarry && !alreadyCarryingId(primaryRack.id)) {
      const cable = createCableForRack(primaryRack);
      if (!this.activeCable) this.activeCable = cable;
      else this.extraCables.push(cable);
      grabbed.push({ rack: primaryRack, cable });
      this.particles.spawnSparks(primaryRack.x + primaryRack.width / 2, primaryRack.y + primaryRack.height / 2, 16, '#ffaa00');
    }

    // Tri-Link: automatically grab up to 3 closest cable-fault wires simultaneously!
    if (this.player?.hasTriLink && this.getAllActiveCables().length < maxCarry) {
      const candidates = this.racks
        .filter(r => r !== primaryRack && isWireFault(r) && !alreadyCarryingId(r.id))
        .map(r => ({ rack: r, dist: this.getDistanceToRack(r) }))
        .filter(item => item.dist <= 480)
        .sort((a, b) => a.dist - b.dist);

      for (const item of candidates) {
        if (this.getAllActiveCables().length >= maxCarry) break;
        const cable = createCableForRack(item.rack);
        if (!this.activeCable) this.activeCable = cable;
        else this.extraCables.push(cable);
        grabbed.push({ rack: item.rack, cable });
        this.particles.spawnSparks(item.rack.x + item.rack.width / 2, item.rack.y + item.rack.height / 2, 18, '#a855f7');
      }
    }

    if (grabbed.length === 0) return false;
    this.sound.playGrab();
    this.updateObjectiveUI();
    this.updateBuffDisplay();

    const totalCarried = this.getAllActiveCables().length;
    if (totalCarried > 1) {
      const summary = grabbed.map(g => {
        const t = g.cable instanceof MultiHopCable ? g.cable.getCurrentTargetRack()?.id : g.cable.targetRack?.id;
        return `${g.rack.id}➔${t || '?'}`;
      }).join(' | ');
      this.showTemporaryToast(`🔱 TRI-LINK REEL (${totalCarried}/3 WIRES): ${summary}`, '🔱');
    } else {
      const first = grabbed[0];
      if (first.cable instanceof MultiHopCable) {
        const target = first.cable.getCurrentTargetRack();
        this.showTemporaryToast(`🔌 CHAIN WIRE GRABBED (1/${first.rack.error.hops.length - 1}) ➔ RUN TO ${target?.id}!`, '⛓️');
      } else {
        const partner = first.cable.targetRack;
        this.showTemporaryToast(`🔌 WIRE GRABBED FROM ${first.rack.id} ➔ RUN TO ${partner?.id || 'PARTNER NODE'}!`, '🔌');
      }
    }
    return true;
  }

  startBoss4TerminalHold(station) {
    const boss = this.activeBoss || this.bugBoss;
    if (!boss || !boss.isAlive || !(boss instanceof CorruptedFileBoss) || boss.phase !== 'TERMINAL_HOLD') return false;
    this.terminalHoldMode = 'BOSS4';
    this.terminalHoldStation = station;
    this.terminalHoldRequired = boss.terminalHoldRequired || 10.0;
    this.terminalHoldTime = boss.terminalHoldProgress || 0;
    this.showTemporaryToast('🙂 EXECUTING CORRUPT_SYS.EXE — KEEP HOLDING [E] AT TERMINAL FOR 10 SECONDS!', '⌨️');
    return true;
  }

  processSentryBatchAtTerminal(station) {
    if (!this.player?.hasPatchDrone) return false;
    this.pruneScannedPins();
    if (!this.scannedPins || this.scannedPins.length === 0) return false;

    const sx = station.x + station.width / 2;
    const sy = station.y + station.height / 2;
    const bonus = (this.activeSynergies?.netops >= 1) ? 30 : 0;

    let authFixed = 0;
    let shutdownFixed = 0;
    const rebootRacks = [];
    const remainingPins = [];

    for (const entry of this.scannedPins) {
      const rack = this.racks.find(r => r.id === entry.rackId);
      if (!rack || rack.isDestroyed || !rack.isFailing || !rack.error) continue;
      const t = rack.error.type;
      if (t === CONFIG.ERRORS.ACCESS_DENIED || t === CONFIG.ERRORS.AUTH_LOCKOUT || t === CONFIG.ERRORS.PHANTOM_GLITCH) {
        const isGlitch = t === CONFIG.ERRORS.PHANTOM_GLITCH;
        rack.resolveError();
        const amount = (isGlitch ? 90 : 75) + bonus;
        this.addCredits(amount);
        this.particles.spawnSparks(rack.x + rack.width / 2, rack.y + rack.height / 2, 24, '#00ff9d');
        if (this.activeCodeMemo?.rackId === rack.id) {
          this.activeCodeMemo = null;
          if (this.memoCodeVal) this.memoCodeVal.textContent = '--';
        }
        authFixed++;
      } else if (t === CONFIG.ERRORS.SERVER_BUG || t === CONFIG.ERRORS.SERVER_SMALL_VIRUS) {
        if (!rack.isShutdown) {
          this.shutdownServerNode(rack.id, true);
          shutdownFixed++;
        }
      } else if (t === CONFIG.ERRORS.RESTART_REQUIRED || t === CONFIG.ERRORS.HARD_REBOOT) {
        if (rack.error.hasBeenInspected) {
          rebootRacks.push(rack);
          remainingPins.push(entry);
        }
      }
    }

    this.scannedPins = remainingPins;
    this.updateBuffDisplay();

    if (authFixed > 0 || shutdownFixed > 0) {
      this.sound.playTerminalSuccess();
      this.particles.spawnSparks(sx, sy, 36, '#00ff9d');
    }

    if (rebootRacks.length > 0) {
      this.terminalHoldMode = 'SENTRY_REBOOT';
      this.terminalHoldTime = 0;
      this.terminalHoldRequired = 2.5;
      this.terminalHoldStation = station;
      this.terminalBatchRebootRacks = rebootRacks;
      const prefix = (authFixed + shutdownFixed > 0) ? `FIXED ${authFixed + shutdownFixed} NODE(S) & ` : '';
      this.showTemporaryToast(`🛸 SENTRY BATCH: ${prefix}HOLD [E] (2.5s) TO SHUT DOWN & REBOOT ${rebootRacks.length} SCANNED SERVER(S)!`, '🛸');
      return true;
    }

    if (authFixed > 0 || shutdownFixed > 0) {
      const parts = [];
      if (authFixed > 0) parts.push(`${authFixed} AUTH OVERRIDE(S) RESOLVED`);
      if (shutdownFixed > 0) parts.push(`${shutdownFixed} BUG/VIRUS BREAKER(S) SHUT DOWN`);
      this.showTemporaryToast(`🛸 SENTRY AUTO-BATCH COMPLETE: ${parts.join(' + ')}!`, '🛸');
      this.updateObjectiveUI();
      return true;
    }

    return false;
  }

  // ==========================================================================
  // Interactions: Grab Cable, Plug In, Read PIN, Replace Server, or Open Kiosks
  // ==========================================================================
  handleInteractKey() {
    // 0. Quantum Teleporter Node Proximity Warp ([E])
    const nearNode = this.getNearTeleporterNode();
    if (nearNode) {
      const idx = this.teleporterNodes.indexOf(nearNode);
      if (idx !== -1) {
        const partner = (idx % 2 === 0) ? this.teleporterNodes[idx + 1] : this.teleporterNodes[idx - 1];
        if (partner) {
          this.teleportPlayer(nearNode, partner);
          return;
        }
      }
    }

    const nearRack = this.getNearestRack();
    const distToRack = nearRack ? this.getDistanceToRack(nearRack) : Infinity;

    // 0.5. Portable Field NOC Terminal Proximity ([E])
    // Only open terminal if player isn't right on top of a server rack (< 65px)
    const nearPortable = this.getNearestPortableTerminal();
    if (nearPortable && nearPortable.isNear(this.player.x, this.player.y)) {
      const distToPortable = Math.hypot(
        this.player.x - (nearPortable.x + nearPortable.width / 2),
        this.player.y - (nearPortable.y + nearPortable.height / 2)
      );
      if (distToPortable < distToRack || distToRack >= 65) {
        this.openTerminal();
        return;
      }
    }

    // 1. South Stations: Master NOC Desk, Supplies Closet, and IT Supply Kiosk (Resolved by closest proximity)
    const dNOC = this.isNearNOCDesk() ? this.getDistanceToNOCDesk() : Infinity;
    const dCloset = this.isNearSuppliesCloset() ? this.getDistanceToSuppliesCloset() : Infinity;
    const dShop = this.isNearShopKiosk() ? this.getDistanceToShopKiosk() : Infinity;
    const minSouthDist = Math.min(dNOC, dCloset, dShop);

    if (minSouthDist < Infinity && (minSouthDist < distToRack || distToRack >= 65)) {
      if (minSouthDist === dNOC) {
        this.openTerminal();
        return;
      }
      if (minSouthDist === dShop) {
        this.openShop();
        return;
      }
      if (minSouthDist === dCloset) {
        if (this.hasClosetGearEquipped()) {
          this.returnClosetGear();
          return;
        }
        this.openSuppliesModal();
        return;
      }
    }

    // 2e. Boss Host Rack Guidance (Anomaly Ground Zero)
    const activeBoss = this.activeBoss || this.bugBoss;
    if (this.bossHostRack && activeBoss && activeBoss.isAlive) {
      const distToHost = this.getDistanceToRack(this.bossHostRack);
      if (distToHost <= 120) {
        if (activeBoss instanceof BugBoss) {
          this.showTemporaryToast('⚠️ ANOMALY EPICENTER! RETRIEVE HEAVY RESTRAINT ROPE AT THE SOUTH SUPPLIES CLOSET!', '🪢');
          return;
        } else if (activeBoss instanceof CorruptedFileBoss) {
          if (activeBoss.phase === 'TERMINAL_HOLD') {
            this.showTemporaryToast('🙂 PHASE 1: HOLD [E] FOR 10s AT THE NOC TERMINAL OR PORTABLE TERMINAL!', '⌨️');
          } else if (activeBoss.phase === 'ADMIN_PIN_SCAN') {
            this.showTemporaryToast(`🔑 PHASE 2: SCAN 5 HIGHLIGHTED SERVERS (${activeBoss.scannedAdminRackIds.size}/5) FOR ADMIN PERMISSION!`, '🔑');
          } else {
            this.showTemporaryToast('🪢 PHASE 3: RETRIEVE HEAVY ROPE AT SUPPLIES CLOSET & WRAP CORRUPTED FILE 3x!', '🪢');
          }
          return;
        } else if (activeBoss instanceof TrojanHorseBoss) {
          this.showTemporaryToast('🐴 TROJAN HORSE BREACH! GRAB FIREWALL CHARGES AT SUPPLIES CLOSET & PRESS [R] TO BLOCK CHARGES!', '🔥');
          return;
        } else if (activeBoss instanceof ThermalGolemBoss) {
          this.showTemporaryToast('⚠️ BOSS EMERGENCE POINT! RETRIEVE FIRE EXTINGUISHER FROM THE SOUTH SUPPLIES CLOSET!', '🧯');
          return;
        } else if (activeBoss instanceof GlitchedSpriteBoss) {
          this.showTemporaryToast('⚠️ GLITCH CORRUPTION EPICENTER! GET EMERGENCY CANNON CHARGES AT THE SOUTH SUPPLIES CLOSET!', '🎯');
          return;
        } else {
          this.showTemporaryToast(`⚠️ ANOMALY EPICENTER! RETRIEVE ${activeBoss.restraintName?.toUpperCase() || 'CONTAINMENT WIRE'} AT THE SUPPLIES CLOSET!`, '👑');
          return;
        }
      }
    }

    if (!nearRack) return;

    // Boss Host Rack Guidance
    if (nearRack.isBossHost || nearRack === this.bossHostRack) {
      const boss = this.activeBoss || this.bugBoss;
      if (boss && boss.isAlive) {
        if (boss instanceof BugBoss) {
          this.showTemporaryToast('⚠️ ANOMALY EPICENTER! RETRIEVE HEAVY RESTRAINT ROPE AT THE SOUTH SUPPLIES CLOSET!', '🪢');
          return;
        } else if (boss instanceof CorruptedFileBoss) {
          this.showTemporaryToast('🙂 CORRUPTED FILE GROUND ZERO! FOLLOW THE 3-PHASE EXECUTION PROTOCOL!', '🙂');
          return;
        } else if (boss instanceof TrojanHorseBoss) {
          this.showTemporaryToast('🐴 TROJAN HORSE GROUND ZERO! DEPLOY FIREWALLS [R] TO INTERCEPT ITS CHARGES!', '🔥');
          return;
        } else if (boss instanceof ThermalGolemBoss) {
          this.showTemporaryToast('⚠️ BOSS EMERGENCE POINT! RETRIEVE FIRE EXTINGUISHER FROM THE SOUTH SUPPLIES CLOSET!', '🧯');
          return;
        } else if (boss instanceof GlitchedSpriteBoss) {
          this.showTemporaryToast('⚠️ GLITCH CORRUPTION EPICENTER! GET EMERGENCY CANNON CHARGES AT THE SOUTH SUPPLIES CLOSET!', '🎯');
          return;
        } else {
          this.showTemporaryToast(`⚠️ ANOMALY EPICENTER! RETRIEVE ${boss.restraintName?.toUpperCase() || 'CONTAINMENT WIRE'} AT THE SUPPLIES CLOSET!`, '👑');
          return;
        }
      }
    }

    // 3. Exploded / Destroyed Rack: Replace with new chassis (Expensive: 1000 ⚡)
    if (nearRack.isDestroyed) {
      const cost = CONFIG.ERRORS.REPLACEMENT_COST ?? 1000;
      if (this.credits >= cost) {
        this.addCredits(-cost);
        nearRack.rebuild();
        this.sound.playPlugSuccess();
        this.particles.spawnSparks(nearRack.x + nearRack.width / 2, nearRack.y + nearRack.height / 2, 45, '#00ff9d');
        this.showTemporaryToast(`🏗️ REPLACEMENT NODE DEPLOYED! ${nearRack.id} RESTORED TO 100% UPTIME`);
        this.updateObjectiveUI();
      } else {
        this.sound.playTerminalFail();
        this.showTemporaryToast(`❌ INSUFFICIENT FUNDS (NEED ${cost} ⚡, CURRENT: ${this.credits} ⚡)`);
      }
      return;
    }

    // 4. Patch Cable Snapping & Connection (supports up to 3 simultaneous Tri-Link cables!):
    const carriedCables = this.getAllActiveCables();
    if (carriedCables.length > 0) {
      // 4a. Check if nearRack is the destination target for ANY carried PatchCable or MultiHopCable
      for (const cable of carriedCables) {
        if (cable instanceof MultiHopCable) {
          const target = cable.getCurrentTargetRack();
          if (target && nearRack.id === target.id) {
            const isDone = cable.advanceHop(nearRack);
            if (!isDone) {
              this.sound.playBusHop();
              this.particles.spawnSparks(nearRack.x + nearRack.width / 2, nearRack.y + nearRack.height / 2, 22, '#00ff9d');
              const nextTarget = cable.getCurrentTargetRack();
              this.showTemporaryToast(`🔌 HOP LINKED (${cable.currentHopIndex}/${cable.hops.length - 1}) ➔ NEXT: ${nextTarget?.id}`);
              this.updateObjectiveUI();
            } else {
              this.connectedCables.push(cable);
              cable.sourceRack.resolveError();
              this.sound.playPlugSuccess();
              this.particles.spawnSparks(nearRack.x + nearRack.width / 2, nearRack.y + nearRack.height / 2, 45, '#00ff9d');
              const totalNodes = cable.hops.length;
              const reward = 30 + (totalNodes * 20);
              this.addCredits(reward, `+${reward} ⚡ MULTI-NODE BUS RESTORED (${totalNodes} NODES)`);
              this.removeCarriedCable(cable);
              this.updateObjectiveUI();
            }
            return;
          }
        } else if (cable instanceof PatchCable) {
          if (cable.targetRack && nearRack.id === cable.targetRack.id) {
            cable.connect(nearRack);
            this.connectedCables.push(cable);
            cable.sourceRack.resolveError();
            nearRack.isTargetDestination = false;

            this.sound.playPlugSuccess();
            this.particles.spawnSparks(nearRack.x + nearRack.width / 2, nearRack.y + nearRack.height / 2, 28, '#00ff9d');
            this.addCredits(60, '+60 ⚡ RUN WIRE LINK RESTORED');

            this.removeCarriedCable(cable);
            this.updateObjectiveUI();
            return;
          }
        }
      }

      // 4b. ContainmentWire / RestraintRope / RackRestraintRope handling
      if (this.activeCable instanceof RackRestraintRope) {
        const anyCorrupted = this.racks.some(r => r.isFailing && !r.isDestroyed && r.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE);
        if (!anyCorrupted) {
          this.dropActiveCable(true);
        } else if (nearRack.isFailing && nearRack.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE) {
          this.showTemporaryToast(`🪢 CIRCLE ${nearRack.id} ONE FULL LOOP (360°) TO EXECUTE CORRUPTED FILE!`, '🪢');
          return;
        } else {
          this.showTemporaryToast('⚠️ HEAVY EXECUTION ROPE IN HAND! CIRCLE A CORRUPTED SERVER OR PRESS [Q] TO DROP!', '🪢');
          return;
        }
      } else if (this.activeCable instanceof ContainmentWire) {
        const boss = this.activeBoss || this.bugBoss;
        if (!boss || !boss.isAlive) {
          this.dropActiveCable(true);
        } else {
          this.showTemporaryToast('⚠️ RESTRAINT TETHER CANNOT BE PLUGGED INTO SERVERS! PRESS [Q] TO DROP.', '🪢');
          return;
        }
      } else {
        // 4c. Tri-Link: allow picking up additional cables from other failing wire racks (up to 3 total)
        const isWireFault = nearRack.isFailing && (
          nearRack.error?.type === CONFIG.ERRORS.RUN_WIRE ||
          nearRack.error?.type === CONFIG.ERRORS.CABLE_DISCONNECT ||
          nearRack.error?.type === CONFIG.ERRORS.CHAIN_WIRES ||
          nearRack.error?.type === CONFIG.ERRORS.MULTI_CABLE_CHAIN
        );
        const alreadyFromHere = carriedCables.some(c => c.sourceRack?.id === nearRack.id);
        if (isWireFault && !alreadyFromHere && this.player?.hasTriLink && carriedCables.length < 3) {
          this.grabWiresOrTriLink(nearRack);
          return;
        }
        if (alreadyFromHere) {
          this.dropActiveCable();
          return;
        }
        // Only block fall-through if this is another wire fault we can't pick up;
        // allow falling through so the player can scan PINs, reboots, bugs, viruses, or Admin PINs while carrying a wire!
        if (isWireFault) {
          return;
        }
      }
    }

    // 5 & 6. Grab Cable(s) from failing rack (Run Wire / Single Cable / Chain Wires — Tri-Link grabs up to 3!):
    if (nearRack.isFailing && (
      nearRack.error?.type === CONFIG.ERRORS.RUN_WIRE ||
      nearRack.error?.type === CONFIG.ERRORS.CABLE_DISCONNECT ||
      nearRack.error?.type === CONFIG.ERRORS.CHAIN_WIRES ||
      nearRack.error?.type === CONFIG.ERRORS.MULTI_CABLE_CHAIN
    )) {
      this.grabWiresOrTriLink(nearRack);
      return;
    }

    // 6.5. Corrupted File Rack Error (unlocked after Boss 4): requires Heavy Execution Rope wrap!
    if (nearRack.isFailing && nearRack.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE) {
      this.sound.playGlitchStatic?.();
      this.particles.spawnSparks(nearRack.x + nearRack.width / 2, nearRack.y + nearRack.height / 2, 22, '#22c55e');
      this.showTemporaryToast(`🙂 CORRUPTED FILE AT ${nearRack.id}! RETRIEVE HEAVY ROPE AT SUPPLIES CLOSET & WRAP 1 FULL CIRCLE AROUND THIS SERVER!`, '🪢');
      return;
    }

    // 7. Hold interaction tap notifications:
    if (nearRack.isFailing && (nearRack.error?.type === CONFIG.ERRORS.RESTART_REQUIRED || nearRack.error?.type === CONFIG.ERRORS.HARD_REBOOT)) {
      if (nearRack.isShutdown && nearRack.rebootAllowed) {
        this.showTemporaryToast('⚙️ HOLD [E] FOR 3 SECONDS TO REBOOT & TURN ON SERVER', '⚡');
      } else {
        this.scanRackOrTriLink(nearRack);
        this.sound.playKey();
        this.particles.spawnSparks(nearRack.x + nearRack.width / 2, nearRack.y + nearRack.height / 2, 14, '#00f3ff');
        this.showTemporaryToast(`⚡ POWER ERROR SCANNED AT ${nearRack.id} ➔ HOLD AT NOC TERMINAL FOR 3s TO FIX POWER!`, '⚡');
      }
      return;
    }
    if (nearRack.isFailing && nearRack.error?.type === CONFIG.ERRORS.SERVER_BUG) {
      if (nearRack.isShutdown) {
        this.showTemporaryToast('🐛 HOLD [E] FOR 1.5s TO TAKE BUG OUT, THEN SQUISH IT!', '🐛');
      } else {
        this.scanRackOrTriLink(nearRack);
        this.showTemporaryToast(`🐛 ${nearRack.id} BUG FAULT SCANNED ➔ CLICK AT NOC TERMINAL TO SHUT DOWN!`, '🐛');
      }
      this.sound.playKey();
      return;
    }
    if (nearRack.isFailing && nearRack.error?.type === CONFIG.ERRORS.SERVER_SMALL_VIRUS) {
      if (nearRack.isShutdown) {
        this.showTemporaryToast('🧪 HOLD [E] FOR 2.5s TO DISINFECT VIRUS SLIME', '🦠');
      } else {
        this.scanRackOrTriLink(nearRack);
        this.showTemporaryToast(`🦠 ${nearRack.id} VIRUS FAULT SCANNED ➔ CLICK AT NOC TERMINAL TO SHUT DOWN!`, '🦠');
      }
      this.sound.playKey();
      return;
    }
    if (nearRack.isFailing && nearRack.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT) {
      if (this.hasFireExtinguisher || this.hasCryoCanister) {
        this.showTemporaryToast(`🧯 HOLD [E] TO SPRAY FIRE EXTINGUISHER & PUT OUT FLAMES!`, '🧯');
      } else {
        this.sound.playTerminalFail();
        this.particles.spawnSparks(nearRack.x + nearRack.width / 2, nearRack.y + nearRack.height / 2, 25, '#ff5500');
        this.showTemporaryToast(`🔥 ${nearRack.id} IS ENGULFED IN FLAMES! SENSORS ARE MELTED ➔ RETRIEVE FIRE EXTINGUISHER FROM SUPPLIES CLOSET!`, '🔥');
      }
      return;
    }

    // 8. Holographic Decoy Rejection:
    if (nearRack.isDecoy) {
      this.sound.playGlitchStatic();
      this.particles.spawnSparks(nearRack.x + nearRack.width / 2, nearRack.y + nearRack.height / 2, 22, '#c084fc');
      this.showTemporaryToast('⚠️ HOLOGRAM DECOY DETECTED! SCAN REAL SERVER!', '👻');
      return;
    }

    // 9. Scan Server Rack (No 4-digit PIN displayed; Tri-Link scans up to 3 closest; healthy racks show upgrade prompt):
    const activeBossForAdmin = this.activeBoss || this.bugBoss;
    const wasAdminPinTarget = Boolean(
      activeBossForAdmin?.isAlive && activeBossForAdmin instanceof CorruptedFileBoss &&
      activeBossForAdmin.phase === 'ADMIN_PIN_SCAN' && activeBossForAdmin.adminTargetRackIds.has(nearRack.id)
    );
    const scannedList = this.scanRackOrTriLink(nearRack);
    this.sound.playKey();
    this.particles.spawnSparks(nearRack.x + nearRack.width / 2, nearRack.y + nearRack.height / 2, 14, '#00ff9d');

    if (scannedList.length <= 1 && !wasAdminPinTarget) {
      if (nearRack.isFailing && (nearRack.error?.type === CONFIG.ERRORS.ACCESS_DENIED || nearRack.error?.type === CONFIG.ERRORS.AUTH_LOCKOUT || nearRack.error?.type === CONFIG.ERRORS.PHANTOM_GLITCH)) {
        this.showTemporaryToast(`🔑 PIN ERROR SCANNED AT ${nearRack.id} ➔ CLICK OR PRESS [E] AT NOC TERMINAL TO FIX!`, '🔐');
        this.updateObjectiveUI();
      } else if (nearRack.isUpgraded) {
        this.showTemporaryToast(`★ ${nearRack.id} ALREADY UPGRADED (-40% FAULT CHANCE | +5s FAULT BUFFER)`, '★');
      } else {
        const cost = CONFIG.RACKS.UPGRADE_COST ?? 50;
        const req = CONFIG.RACKS.UPGRADE_HOLD_TIME ?? 15.0;
        if (this.credits < cost) {
          this.sound.playTerminalFail();
          this.showTemporaryToast(`❌ NEED ${cost} ⚡ TO UPGRADE ${nearRack.id} (CURRENT: ${this.credits} ⚡)`, '⬆️');
        } else {
          this.showTemporaryToast(`⬆️ HOLD [E] OR CLICK FOR ${req.toFixed(0)}s WITHOUT STOPPING TO UPGRADE ${nearRack.id} (${cost} ⚡)`, '⬆️');
        }
      }
    }
  }

  cancelRackUpgradeHold(playCancelSound = false) {
    if (!this.upgradingRack && this.upgradeHoldTime <= 0) return;
    if (playCancelSound && this.upgradeHoldTime > 0.3) {
      this.sound?.playRebootCancel?.();
    }
    this.sound?.stopRebootCharge?.();
    this.upgradingRack = null;
    this.upgradeHoldTime = 0;
  }

  dropActiveCable(silent = false) {
    const allCables = this.getAllActiveCables();
    if (allCables.length > 0) {
      for (const cable of allCables) {
        if (cable instanceof ContainmentWire && !(cable instanceof RackRestraintRope)) {
          const targetBoss = this.activeBoss || this.bugBoss;
          if (targetBoss && targetBoss.isAlive) {
            targetBoss.completedWraps = 0;
            targetBoss.currentWrapAngle = 0;
            targetBoss.wrapDirection = 0;
            targetBoss.lastPlayerAngle = null;
            this.updateBossHUD();
          }
        } else if (cable instanceof MultiHopCable) {
          cable.hops.forEach(h => {
            if (h.id !== cable.sourceRack.id) {
              h.isTargetDestination = false;
            }
          });
          if (cable.sourceRack?.error && cable.hops[1]) {
            cable.hops[1].isTargetDestination = true;
          }
        }
      }
      this.activeCable = null;
      this.extraCables = [];
      this.syncClosetGearSpeedPenalty();
      this.updateBuffDisplay();
      if (!silent) {
        this.showTemporaryToast('🔌 CABLE / ROPE DROPPED & REELED IN');
      }
    }
  }

  updateObjectiveUI() {
    // Legacy objective banner removed; all alerts dispatched as bottom toasts
  }

  updateActiveAlertsCount() {
    this.updateObjectiveUI?.();
  }

  triggerCatastrophicCascadeGameOver() {
    this.triggerGameOver('SERVER_LOSS_LIMIT');
  }

  // ==========================================================================
  // Portable Field NOC Terminal System (Deployable Apex Reward)
  // ==========================================================================
  handlePortableTerminalKey() {
    if (!this.hasPortableTerminal || (this.portableTerminalsLimit || 0) <= 0) {
      this.sound?.playTerminalFail?.();
      this.showTemporaryToast('🔒 PORTABLE FIELD TERMINAL LOCKED — Defeat a main boss to acquire this item! (Press [B] for boss)', '💻');
      return;
    }

    const limit = this.portableTerminalsLimit || 1;
    if (this.portableTerminals.length < limit) {
      const term = new PortableTerminalStation(this.player.x - 55, this.player.y - 29);
      this.portableTerminals.push(term);
      this.portableTerminal = term;
      if (this.sound?.playCabinetOpen) this.sound.playCabinetOpen();
      this.particles.spawnSparks(this.player.x, this.player.y, 40, '#00ff9d');
      this.camera.shake(6, 0.2);
      this.showTemporaryToast(`💻 PORTABLE FIELD TERMINAL #${this.portableTerminals.length} DEPLOYED! [E: OPEN | P: RELOCATE/DEPLOY]`, '💻');
    } else {
      const term = this.getNearestPortableTerminal() || this.portableTerminals[0];
      term.x = this.player.x - 55;
      term.y = this.player.y - 29;
      this.portableTerminal = term;
      if (this.sound?.playCabinetOpen) this.sound.playCabinetOpen();
      this.particles.spawnSparks(this.player.x, this.player.y, 40, '#00ff9d');
      this.showTemporaryToast('💻 PORTABLE FIELD TERMINAL RELOCATED TO CURRENT POSITION! [E: OPEN | P: RELOCATE]', '💻');
    }
    if (this.interactiveTutorial?.isActive) {
      this.interactiveTutorial.onDedicatedPowerupAction('placed');
    }
    this.updateBuffDisplay();
  }

  // ==========================================================================
  // Unique Quantum Teleporter System (Post-Boss Prototype Reward)
  // ==========================================================================
  handleTeleporterKey() {
    if (!this.hasTeleporterItem || (this.teleporterKitsOwned || 0) <= 0) {
      this.sound?.playTerminalFail?.();
      this.showTemporaryToast('🔒 QUANTUM TELEPORTER LOCKED — Defeat the Corrupted Bug Boss to acquire this item! (Press [B] for boss)', '🌀');
      return;
    }

    const maxNodes = (this.teleporterKitsOwned || 1) * 2;

    // Check if we need to deploy the next unplaced node
    if (this.teleporterNodes.length < maxNodes) {
      const pairIdx = Math.floor(this.teleporterNodes.length / 2);
      const isEven = (this.teleporterNodes.length % 2 === 0);
      const cfg = TELEPORTER_PAIRS[pairIdx % TELEPORTER_PAIRS.length];

      if (isEven) {
        // Deploy first node of pair (Node A)
        const nodeA = new TeleporterNode(
          `pair_${pairIdx}_a`,
          this.player.x,
          this.player.y,
          cfg.nameA,
          cfg.colorA,
          cfg.secA
        );
        this.teleporterNodes.push(nodeA);
        this.sound?.playTeleportDeploy?.(0);
        this.particles.spawnSparks(nodeA.x, nodeA.y, 45, cfg.colorA);
        this.particles.spawnSparks(nodeA.x, nodeA.y, 25, cfg.secA);
        this.camera.shake(8, 0.25);
        this.showTemporaryToast(`🌀 ${cfg.nameA} ANCHORED! Move across aisles and press [T] to anchor ${cfg.nameB}.`, '🌀');
        if (this.interactiveTutorial?.isActive) {
          this.interactiveTutorial.onDedicatedPowerupAction('deploy_alpha');
        }
        this.updateBuffDisplay();
        return;
      } else {
        // Deploy second node of pair (Node B)
        const nodeA = this.teleporterNodes[pairIdx * 2];
        const dist = Math.hypot(this.player.x - nodeA.x, this.player.y - nodeA.y);
        const minDist = CONFIG.TELEPORTER?.MIN_DISTANCE ?? 120;
        if (dist < minDist) {
          this.sound?.playTerminalFail?.();
          this.showTemporaryToast(`⚠️ TOO CLOSE TO ${cfg.nameA}! Move at least ${minDist}px away to establish subspace quantum link.`, '⚠️');
          return;
        }

        const nodeB = new TeleporterNode(
          `pair_${pairIdx}_b`,
          this.player.x,
          this.player.y,
          cfg.nameB,
          cfg.colorB,
          cfg.secB
        );
        this.teleporterNodes.push(nodeB);
        this.sound?.playTeleportDeploy?.(1);
        this.particles.spawnSparks(nodeB.x, nodeB.y, 60, cfg.colorB);
        this.particles.spawnSparks(nodeB.x, nodeB.y, 30, cfg.secB);
        this.particles.spawnSparks(nodeA.x, nodeA.y, 40, cfg.colorA);
        this.camera.shake(14, 0.35);
        this.showTemporaryToast(`⚡ QUANTUM LINK ESTABLISHED (${cfg.nameA} ↔ ${cfg.nameB})! Step onto pad or press [T]/[E] to warp!`, '🌀');
        if (this.interactiveTutorial?.isActive) {
          this.interactiveTutorial.onDedicatedPowerupAction('deploy_beta');
        }
        this.updateBuffDisplay();
        return;
      }
    }

    // All available nodes are deployed!
    const nearNode = this.getNearTeleporterNode();
    if (nearNode) {
      const idx = this.teleporterNodes.indexOf(nearNode);
      if (idx !== -1) {
        const partner = (idx % 2 === 0) ? this.teleporterNodes[idx + 1] : this.teleporterNodes[idx - 1];
        if (partner) {
          this.teleportPlayer(nearNode, partner);
          return;
        }
      }
    } else {
      this.showTemporaryToast(`🌀 ALL ${this.teleporterKitsOwned || 1} QUANTUM PAIRS ACTIVE! Step on any pad to warp across the warehouse.`, '🌀');
    }
  }

  teleportPlayer(fromNode, toNode) {
    if (this.teleportCooldown > 0) {
      this.sound.playTerminalFail();
      this.showTemporaryToast(`⏳ TELEPORTER RECHARGING (${this.teleportCooldown.toFixed(1)}s)`, '🌀');
      return;
    }

    // Quantum implosion at source
    this.particles.spawnSparks(fromNode.x, fromNode.y, 40, fromNode.color);
    this.particles.spawnSparks(fromNode.x, fromNode.y, 25, '#ffffff');

    // Teleport player
    this.player.x = toNode.x;
    this.player.y = toNode.y;

    // Snap camera immediately to destination
    this.camera.x = toNode.x;
    this.camera.y = toNode.y;
    this.camera.targetX = toNode.x;
    this.camera.targetY = toNode.y;
    this.camera.shake(16, 0.4);

    // Audio warp sound
    this.sound.playTeleportWarp();
    if (this.interactiveTutorial?.isActive) {
      this.interactiveTutorial.onDedicatedPowerupAction('warped');
    }

    // Trigger screen damage/warp vignette flash
    this.triggerWarpVignette();

    // Quantum explosion & shockwave at destination
    this.particles.spawnSparks(toNode.x, toNode.y, 55, toNode.color);
    this.particles.spawnSparks(toNode.x, toNode.y, 35, '#00f3ff');
    this.particles.spawnSparks(toNode.x, toNode.y, 25, '#ffffff');

    // Smoothly re-anchor all trailing active patch cables so they don't snap
    for (const cable of this.getAllActiveCables()) {
      if (cable && Array.isArray(cable.nodes)) {
        for (let i = 1; i < cable.nodes.length; i++) {
          cable.nodes[i].x = this.player.x;
          cable.nodes[i].y = this.player.y;
        }
      }
    }

    // Set cooldown
    this.teleportCooldown = CONFIG.TELEPORTER?.COOLDOWN ?? 1.2;
    this.updateBuffDisplay();
    this.showTemporaryToast(`⚡ QUANTUM WARP ➔ ${toNode.name}!`, '🌀');
  }

  triggerWarpVignette() {
    if (!this.damageVignette) return;
    this.damageVignette.classList.remove('warp-flash');
    void this.damageVignette.offsetWidth;
    this.damageVignette.classList.add('warp-flash');
    setTimeout(() => {
      this.damageVignette?.classList.remove('warp-flash');
    }, 450);
  }

  renderTeleporterLink(ctx, cam) {
    if (this.teleporterNodes.length < 2) return;
    for (let i = 0; i < this.teleporterNodes.length; i += 2) {
      const nodeA = this.teleporterNodes[i];
      const nodeB = this.teleporterNodes[i + 1];
      if (!nodeA || !nodeB) continue;

      const posA = cam.toScreen(nodeA.x, nodeA.y);
      const posB = cam.toScreen(nodeB.x, nodeB.y);

      ctx.save();
      // Glowing dashed quantum conduit
      ctx.beginPath();
      ctx.moveTo(posA.x, posA.y);
      ctx.lineTo(posB.x, posB.y);
      ctx.strokeStyle = nodeA.color ? `${nodeA.color}66` : 'rgba(0, 243, 255, 0.35)';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 16]);
      ctx.lineDashOffset = -this.gameTime * 45;
      ctx.shadowColor = nodeA.color || '#00f3ff';
      ctx.shadowBlur = 10;
      ctx.stroke();

      // Inner bright beam
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = '#ffffff';
      ctx.setLineDash([6, 22]);
      ctx.lineDashOffset = -this.gameTime * 45;
      ctx.stroke();
      ctx.restore();
    }
  }

  renderTeleporterPrompt(ctx, cam, node) {
    const pos = cam.toScreen(node.x, node.y - node.radius - 36);
    const boxW = 220;
    const boxH = 34;

    ctx.save();
    ctx.fillStyle = 'rgba(8, 14, 26, 0.94)';
    ctx.fillRect(pos.x - boxW / 2, pos.y - boxH / 2, boxW, boxH);
    ctx.strokeStyle = node.color;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pos.x - boxW / 2, pos.y - boxH / 2, boxW, boxH);

    ctx.font = 'bold 11px "Orbitron", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const idx = this.teleporterNodes.indexOf(node);
    const partner = (idx !== -1) ? ((idx % 2 === 0) ? this.teleporterNodes[idx + 1] : this.teleporterNodes[idx - 1]) : null;

    if (partner) {
      if (this.teleportCooldown > 0) {
        ctx.fillStyle = '#ffb800';
        ctx.fillText(`⏳ RECHARGING: ${this.teleportCooldown.toFixed(1)}s`, pos.x, pos.y);
      } else {
        ctx.fillStyle = '#00ff9d';
        ctx.fillText(`[E] / [T] WARP ➔ ${partner.name}`, pos.x, pos.y);
      }
    } else {
      ctx.fillStyle = '#00f3ff';
      ctx.fillText('[T] ANCHOR PARTNER NODE ELSEWHERE', pos.x, pos.y);
    }
    ctx.restore();
  }


  // ==========================================================================
  // Main Update Loop
  // ==========================================================================
  update(dt) {
    if (this.gameState === 'MENU') {
      const time = performance.now() * 0.0003;
      this.camera.targetX = CONFIG.WORLD.WIDTH / 2 + Math.cos(time) * 450;
      this.camera.targetY = CONFIG.WORLD.HEIGHT / 2 + Math.sin(time * 0.7) * 300;
      this.camera.update(this.camera, dt);
      this.particles.update(dt);
      return;
    }

    if (this.isGameOver || this.gameState === 'GAME_OVER') return;

    if (this.isResumingFromSave || this.gameState === 'COUNTDOWN') {
      this.resumeCountdownTimer -= dt;
      const displayNum = Math.max(1, Math.ceil(this.resumeCountdownTimer));
      if (this.countdownNumber) {
        this.countdownNumber.textContent = displayNum;
      }
      if (this.resumeCountdownTimer <= 0) {
        this.isResumingFromSave = false;
        this.gameState = 'PLAYING';
        this.resumeCountdownOverlay?.classList.add('hidden');
        this.sound.playUpgrade();
        this.showTemporaryToast('🟢 3... 2... 1... GO! RUN RESUMED!', '⚡');
      }
      return; // Hold player movement and error countdowns during countdown
    }

    if (this.isPaused || this.isShopOpen || this.isTutorialOpen || this.isBossRewardOpen || this.isSuppliesModalOpen) return;

    // Interactive Tutorial Hook: freeze or advance tutorial
    if (this.interactiveTutorial?.isActive) {
      this.interactiveTutorial.update(dt);
      if (this.interactiveTutorial.isFrozen) {
        this.camera.targetX = this.player.x;
        this.camera.targetY = this.player.y;
        this.camera.update(this.player, dt);
        this.particles.update(dt);
        return; // Timers, racks, entity movements frozen for tutorial explanation!
      }
    }

    // While in bullet-time Cannon Aiming or Firewall Aiming mode, EVERYTHING FREEZES!
    if (this.isCannonAiming) {
      this.aimAnimOffset = (this.aimAnimOffset + 35 * dt) % (CONFIG.CANNON.DOT_SPACING ?? 20);
      const wm = this.camera.toWorld(this.mouseScreenX, this.mouseScreenY);
      this.aimAngle = Math.atan2(wm.y - this.player.y, wm.x - this.player.x);
      return; // Racks, timers, movements completely frozen!
    }
    if (this.isFirewallAiming) {
      this.updateFirewallAimFromCursor();
      return; // World completely frozen while aiming Tactical Firewall!
    }

    // Tick puck glide timer
    if (this.cannonPuckTimer > 0) {
      this.cannonPuckTimer = Math.max(0, this.cannonPuckTimer - dt);
    }
    const isCannonPuck = this.cannonPuckTimer > 0;

    // Progressive Difficulty Escalation
    this.gameTime += dt;
    const diffCfg = CONFIG.DIFFICULTY;
    const ramp = Math.min(1.0, this.gameTime / diffCfg.RAMP_DURATION);
    const currentSpawnInterval = diffCfg.INITIAL_SPAWN_INTERVAL - (diffCfg.INITIAL_SPAWN_INTERVAL - diffCfg.MIN_SPAWN_INTERVAL) * ramp;
    const maxActiveErrors = Math.floor(diffCfg.INITIAL_MAX_ERRORS + (diffCfg.PEAK_MAX_ERRORS - diffCfg.INITIAL_MAX_ERRORS) * ramp);

    // 3-Minute Progressive Boss Encounter Trigger (Every 3 minutes: 3:00, 6:00, 9:00, 12:00, 15:00...)
    const expectedWave = Math.floor(this.gameTime / 180);
    if (!this.interactiveTutorial?.isActive && expectedWave > (this.currentBossWave || 0) && (!this.activeBoss || !this.activeBoss.isAlive) && this.gameState === 'PLAYING') {
      this.spawnBoss(expectedWave);
    }

    // Update Threat Level Badge in HUD
    if (this.threatBadge) {
      if (this.activeBoss && this.activeBoss.isAlive) {
        this.threatBadge.className = 'hud-badge threat-badge threat-defcon-1';
        this.threatBadge.textContent = this.activeBoss.title || 'DEFCON 1 // BOSS ANOMALY';
      } else {
        let tierClass = 'threat-defcon-5';
        let tierText = 'DEFCON 5 // STABLE';
        if (ramp >= 0.85) {
          tierClass = 'threat-defcon-1';
          tierText = 'DEFCON 1 // CASCADE CRITICAL';
        } else if (ramp >= 0.65) {
          tierClass = 'threat-defcon-2';
          tierText = 'DEFCON 2 // SEVERE';
        } else if (ramp >= 0.4) {
          tierClass = 'threat-defcon-3';
          tierText = 'DEFCON 3 // HIGH';
        } else if (ramp >= 0.18) {
          tierClass = 'threat-defcon-4';
          tierText = 'DEFCON 4 // ELEVATED';
        }
        this.threatBadge.className = `hud-badge threat-badge ${tierClass}`;
        this.threatBadge.textContent = tierText;
      }
    }

    // Tick active buffs
    if (this.activeBuffs.nitro > 0) {
      this.activeBuffs.nitro = Math.max(0, this.activeBuffs.nitro - dt);
    }
    if (this.activeBuffs.grip > 0) {
      this.activeBuffs.grip = Math.max(0, this.activeBuffs.grip - dt);
    }
    this.updateBuffDisplay();

    // Player Movement Physics (Disabled while docked at NOC keypad terminal)
    if (!this.isTerminalOpen) {
      this.syncClosetGearSpeedPenalty();
      const isCarryingHeavy = Boolean(
        this.hasFireExtinguisher ||
        this.hasCryoCanister ||
        (this.activeCable instanceof RestraintRope)
      );
      const carrySpeedMult = isCarryingHeavy ? (CONFIG.SUPPLIES?.HEAVY_CARRY_SPEED_MULT ?? 0.70) : 1.0;
      this.player.update(this.keys, dt, this.activeBuffs, isCannonPuck, this.sound, this.particles, carrySpeedMult);

      // Super Reel: Magnetic port snap from +120px away (supports all Tri-Link carried cables!)
      if (this.player.hasSuperReel) {
        for (const cable of this.getAllActiveCables()) {
          if (cable && !cable.isConnected && !(cable instanceof ContainmentWire)) {
            const targetRack = cable instanceof MultiHopCable
              ? cable.getCurrentTargetRack()
              : cable.targetRack;
            if (targetRack) {
              const tDist = Math.hypot(this.player.x - (targetRack.x + targetRack.width / 2), this.player.y - (targetRack.y + targetRack.height / 2));
              if (tDist <= 140) {
                this.handleInteractKey();
                break;
              }
            }
          }
        }
      }

      // Hitbox Collisions against Server Racks
      for (const rack of this.racks) {
        if (Math.abs(this.player.x - (rack.x + rack.width / 2)) < 110 &&
          Math.abs(this.player.y - (rack.y + rack.height / 2)) < 110) {
          this.player.resolveAABBCollision(
            rack.x, rack.y, rack.width, rack.height,
            this.sound, this.particles, this.activeBuffs, isCannonPuck
          );
        }
      }

      // Hitbox Collisions against Stations
      this.player.resolveAABBCollision(
        this.nocDesk.x, this.nocDesk.y, this.nocDesk.width, this.nocDesk.height,
        this.sound, this.particles, this.activeBuffs, isCannonPuck
      );
      this.player.resolveAABBCollision(
        this.shopKiosk.x, this.shopKiosk.y, this.shopKiosk.width, this.shopKiosk.height,
        this.sound, this.particles, this.activeBuffs, isCannonPuck
      );
      if (this.suppliesCloset) {
        this.player.resolveAABBCollision(
          this.suppliesCloset.x, this.suppliesCloset.y, this.suppliesCloset.width, this.suppliesCloset.height,
          this.sound, this.particles, this.activeBuffs, isCannonPuck
        );
      }
      const terms = this.portableTerminals.length > 0 ? this.portableTerminals : (this.portableTerminal ? [this.portableTerminal] : []);
      for (const term of terms) {
        term.update(dt);
        this.player.resolveAABBCollision(
          term.x, term.y, term.width, term.height,
          this.sound, this.particles, this.activeBuffs, isCannonPuck
        );
      }

      // On-Floor Terminal Hold Processing (Boss 4 10s Execution Hold OR Sentry Batch Reboot Hold)
      const holdingTerminalInput = Boolean(this.keys['KeyE'] || this.isMouseDown);
      if (this.terminalHoldMode && holdingTerminalInput && this.terminalHoldStation) {
        const st = this.terminalHoldStation;
        const cx = Math.max(st.x, Math.min(this.player.x, st.x + st.width));
        const cy = Math.max(st.y, Math.min(this.player.y, st.y + st.height));
        const distToStation = Math.hypot(this.player.x - cx, this.player.y - cy);

        if (distToStation <= 155) {
          if (this.terminalHoldMode === 'BOSS4') {
            const curBoss = this.activeBoss || this.bugBoss;
            if (curBoss && curBoss.isAlive && curBoss instanceof CorruptedFileBoss && curBoss.phase === 'TERMINAL_HOLD') {
              this.terminalHoldTime += dt;
              curBoss.terminalHoldProgress = Math.min(this.terminalHoldRequired, this.terminalHoldTime);
              const progress = Math.min(1.0, this.terminalHoldTime / Math.max(0.1, this.terminalHoldRequired));
              this.sound.playRebootCharge(progress);
              if (Math.random() < 0.45) {
                this.particles.spawnSparks(st.x + st.width / 2, st.y + st.height / 2, 2, '#22c55e');
              }
              this.updateBossHUD();
              if (this.terminalHoldTime >= this.terminalHoldRequired) {
                this.sound.stopRebootCharge();
                this.terminalHoldMode = null;
                this.terminalHoldTime = 0;
                this.terminalHoldStation = null;
                curBoss.completeTerminalHoldPhase(this);
              }
            } else {
              this.sound.stopRebootCharge();
              this.terminalHoldMode = null;
              this.terminalHoldTime = 0;
              this.terminalHoldStation = null;
            }
          } else if (this.terminalHoldMode === 'SENTRY_REBOOT') {
            this.terminalHoldTime += dt;
            const progress = Math.min(1.0, this.terminalHoldTime / Math.max(0.1, this.terminalHoldRequired));
            this.sound.playRebootCharge(progress);
            if (Math.random() < 0.45) {
              this.particles.spawnSparks(st.x + st.width / 2, st.y + st.height / 2, 2, '#00f3ff');
            }
            if (this.terminalHoldTime >= this.terminalHoldRequired) {
              this.sound.stopRebootCharge();
              this.sound.playPlugSuccess();
              const bonus = (this.activeSynergies?.netops >= 1) ? 30 : 0;
              let fixedCount = 0;
              let totalReward = 0;
              const resolvedIds = new Set();
              for (const r of (this.terminalBatchRebootRacks || [])) {
                if (r && !r.isDestroyed && r.isFailing && (r.error?.type === CONFIG.ERRORS.RESTART_REQUIRED || r.error?.type === CONFIG.ERRORS.HARD_REBOOT)) {
                  const isRestartReq = r.error?.type === CONFIG.ERRORS.RESTART_REQUIRED;
                  r.isShutdown = true;
                  r.rebootAllowed = true;
                  r.resolveError();
                  const reward = (isRestartReq ? 75 : 70) + bonus;
                  totalReward += reward;
                  fixedCount++;
                  resolvedIds.add(r.id);
                  this.particles.spawnSparks(r.x + r.width / 2, r.y + r.height / 2, 32, '#00ff9d');
                }
              }
              if (Array.isArray(this.scannedPins)) {
                this.scannedPins = this.scannedPins.filter(e => !resolvedIds.has(e.rackId));
              }
              if (fixedCount > 0) {
                this.addCredits(totalReward, `+${totalReward} ⚡ SENTRY BATCH REBOOTED ${fixedCount} SERVER(S)`);
                this.particles.spawnSparks(st.x + st.width / 2, st.y + st.height / 2, 40, '#00ff9d');
              }
              this.terminalHoldMode = null;
              this.terminalHoldTime = 0;
              this.terminalHoldStation = null;
              this.terminalBatchRebootRacks = [];
              this.updateBuffDisplay();
              this.updateObjectiveUI();
            }
          }
        } else {
          // Player drifted out of terminal range!
          if (this.terminalHoldTime > 0.3) this.sound.playRebootCancel();
          this.sound.stopRebootCharge();
          if (this.terminalHoldMode === 'BOSS4' && this.activeBoss instanceof CorruptedFileBoss && this.activeBoss.phase === 'TERMINAL_HOLD') {
            this.activeBoss.terminalHoldProgress = 0;
            this.updateBossHUD();
          }
          this.terminalHoldMode = null;
          this.terminalHoldTime = 0;
          this.terminalHoldStation = null;
          this.terminalBatchRebootRacks = [];
          this.showTemporaryToast('⚠️ DRIFTED AWAY FROM TERMINAL — HOLD [E] CANCELLED!', '⚠️');
        }
      } else if (this.terminalHoldMode && !holdingTerminalInput) {
        if (this.terminalHoldTime > 0.3) this.sound.playRebootCancel();
        this.sound.stopRebootCharge();
        if (this.terminalHoldMode === 'BOSS4' && this.activeBoss instanceof CorruptedFileBoss && this.activeBoss.phase === 'TERMINAL_HOLD') {
          this.activeBoss.terminalHoldProgress = 0;
          this.updateBossHUD();
        }
        this.terminalHoldMode = null;
        this.terminalHoldTime = 0;
        this.terminalHoldStation = null;
        this.terminalBatchRebootRacks = [];
      }

      // 3-Second Hold on NOC Terminal / Portable Field Terminal to Fix Scanned Power Error
      if (!this.terminalHoldMode && holdingTerminalInput && this.isAtAnyTerminal()) {
        if (!this.terminalPowerTargetRack || !this.terminalPowerTargetRack.isFailing || this.terminalPowerTargetRack.isDestroyed) {
          this.terminalPowerTargetRack = this.getActiveTerminalPowerRack();
          this.terminalPowerHoldTime = 0;
        }
        if (this.terminalPowerTargetRack) {
          const reqTime = CONFIG.ERRORS.TERMINAL_POWER_HOLD_TIME ?? 3.0;
          this.terminalPowerHoldTime += dt;
          const progress = Math.min(1.0, this.terminalPowerHoldTime / reqTime);
          if (this.terminalPowerTargetRack.error) {
            this.terminalPowerTargetRack.error.rebootProgress = progress;
          }
          this.sound.playRebootCharge(progress);

          const tPos = this.getTerminalSparkPos();
          if (Math.random() < 0.45) {
            this.particles.spawnSparks(tPos.x, tPos.y, 2, '#00f3ff');
          }

          if (this.terminalPowerHoldTime >= reqTime) {
            // Single hold resolves ALL scanned reboot/power servers at once!
            const targetRack = this.terminalPowerTargetRack;
            const allScannedPowerRacks = this.racks.filter(r =>
              r && r.isFailing && !r.isDestroyed &&
              (r.error?.type === CONFIG.ERRORS.RESTART_REQUIRED || r.error?.type === CONFIG.ERRORS.HARD_REBOOT) &&
              (r.error?.hasBeenInspected || r.isRevealed || r === targetRack)
            );
            const racksToFix = allScannedPowerRacks.length > 0 ? allScannedPowerRacks : [targetRack];

            this.sound.stopRebootCharge();
            this.sound.playTerminalSuccess();
            this.sound.playPlugSuccess();
            this.particles.spawnSparks(tPos.x, tPos.y, 45, '#00ff9d');

            const bonus = (this.activeSynergies?.netops >= 1) ? 30 : 0;
            const resolvedIds = new Set();
            let totalReward = 0;
            for (const r of racksToFix) {
              if (!r || !r.isFailing || r.isDestroyed) continue;
              this.particles.spawnSparks(r.x + r.width / 2, r.y + r.height / 2, 45, '#00ff9d');
              r.resolveError();
              resolvedIds.add(r.id);
              totalReward += (75 + bonus);
              if (this.activeCodeMemo?.rackId === r.id) {
                this.activeCodeMemo = null;
                if (this.memoCodeVal) this.memoCodeVal.textContent = '--';
              }
            }
            if (Array.isArray(this.scannedPins)) {
              this.scannedPins = this.scannedPins.filter(e => !resolvedIds.has(e.rackId));
            }

            if (racksToFix.length > 1) {
              this.addCredits(totalReward, `+${totalReward} ⚡ ${racksToFix.length} POWER SERVERS RESTORED AT TERMINAL`);
              this.showTemporaryToast(`⚡ BATCH POWER RESTORE: ${racksToFix.length} SCANNED REBOOT SERVERS FIXED AT ONCE (+${totalReward} ⚡)!`, '⚡');
            } else {
              this.addCredits(totalReward, `+${totalReward} ⚡ ${targetRack.id} POWER RESTORED AT TERMINAL`);
              this.showTemporaryToast(`⚡ ${targetRack.id} POWER FIXED AT TERMINAL!`, '⚡');
            }
            this.terminalPowerHoldTime = 0;
            this.terminalPowerTargetRack = null;
            this.updateBuffDisplay();
            this.updateObjectiveUI();
          }
        }
      } else if (this.terminalPowerTargetRack) {
        this.cancelTerminalPowerHold(false);
      }

      // Hold-to-Reboot / Shake / Disinfect / Extinguish Processing
      if (this.keys['KeyE'] && !this.terminalHoldMode) {
        if (!this.rebootingRack && !this.shakingRack && !this.disinfectingRack && !this.coolingRack && !this.wormRack && !this.extinguishingRack) {
          const near = this.getNearestRack(105);
          if (near && near.isFailing) {
            if ((near.error?.type === CONFIG.ERRORS.RESTART_REQUIRED || near.error?.type === CONFIG.ERRORS.HARD_REBOOT)) {
              if (near.isShutdown && near.rebootAllowed) {
                this.rebootingRack = near;
                this.rebootHoldTime = 0;
              }
            } else if (near.error?.type === CONFIG.ERRORS.SERVER_BUG && near.isShutdown) {
              this.shakingRack = near;
              this.shakeHoldTime = 0;
            } else if (near.error?.type === CONFIG.ERRORS.SERVER_SMALL_VIRUS && near.isShutdown) {
              this.disinfectingRack = near;
              this.disinfectHoldTime = 0;
            } else if (near.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT) {
              if (this.hasFireExtinguisher || this.hasCryoCanister) {
                this.extinguishingRack = near;
                this.extinguishHoldTime = 0;
              }
            } else if (near.error?.type === CONFIG.ERRORS.COOLANT_LEAK) {
              this.coolingRack = near;
              this.coolantHoldTime = 0;
            } else if (near.error?.type === CONFIG.ERRORS.NETWORK_WORM) {
              this.wormRack = near;
              this.wormHoldTime = 0;
            }
          }
        }

        // Reboot / Turn-On Processing (5.0s hold)
        if (this.rebootingRack) {
          const rackCenter = {
            x: this.rebootingRack.x + this.rebootingRack.width / 2,
            y: this.rebootingRack.y + this.rebootingRack.height / 2,
          };
          const dist = this.getDistanceToRack(this.rebootingRack);

          if (dist <= 115 && !this.rebootingRack.isDestroyed && this.rebootingRack.isFailing) {
            this.rebootHoldTime += dt;
            const reqTime = (this.activeSynergies.netops >= 2) ? 3.0 : (CONFIG.ERRORS.REBOOT_HOLD_TIME ?? 5.0);
            const progress = Math.min(1.0, this.rebootHoldTime / reqTime);
            this.sound.playRebootCharge(progress);

            if (Math.random() < 0.45) {
              this.particles.spawnSparks(rackCenter.x, rackCenter.y, 2, '#00f3ff');
            }

            if (this.rebootHoldTime >= reqTime) {
              this.sound.stopRebootCharge();
              this.sound.playPlugSuccess();
              this.particles.spawnSparks(rackCenter.x, rackCenter.y, 40, '#00ff9d');
              const isRestartReq = this.rebootingRack.error?.type === CONFIG.ERRORS.RESTART_REQUIRED;
              this.rebootingRack.resolveError();
              const bonus = (this.activeSynergies.netops >= 1) ? 30 : 0;
              const reward = isRestartReq ? 75 : 70;
              this.addCredits(reward + bonus, `+${reward + bonus} ⚡ ${isRestartReq ? 'SERVER MANUALLY TURNED ON' : 'HARD REBOOT COMPLETED'}`);
              this.rebootHoldTime = 0;
              this.rebootingRack = null;
              this.updateObjectiveUI();
            }
          } else {
            if (this.rebootHoldTime > 0.3) this.sound.playRebootCancel();
            this.sound.stopRebootCharge();
            this.rebootHoldTime = 0;
            this.rebootingRack = null;
            this.updateObjectiveUI();
          }
        }

        // Proximity inspection at non-shutdown bug server: scans fault for Master Terminal
        if (this.keys['KeyE']) {
          const near = this.getNearestRack(105);
          if (near && near.isFailing && near.error?.type === CONFIG.ERRORS.SERVER_BUG && !near.isShutdown) {
            const dist = this.getDistanceToRack(near);
            if (dist <= 105) {
              near.error.hasBeenInspected = true;
              this.activeCodeMemo = { rackId: near.id, type: near.error?.type };
              if (this.memoCodeVal) {
                this.memoCodeVal.textContent = `${near.id} [BUG]`;
              }
            }
          }
        }

        // Server Bug Extraction (1.5s hold to take out bug)
        if (this.shakingRack) {
          const rackCenter = { x: this.shakingRack.x + this.shakingRack.width / 2, y: this.shakingRack.y + this.shakingRack.height / 2 };
          const dist = this.getDistanceToRack(this.shakingRack);
          if (dist <= 120 && !this.shakingRack.isDestroyed && this.shakingRack.isFailing) {
            this.shakeHoldTime = (this.shakeHoldTime || 0) + dt;
            this.camera.shake(4, 0.1);
            if (Math.random() < 0.4) this.particles.spawnSparks(rackCenter.x, rackCenter.y, 2, '#f59e0b');
            if (this.shakeHoldTime >= 1.5) {
              this.sound.playShake?.() || this.sound.playIceShatter();
              this.particles.spawnSparks(rackCenter.x, rackCenter.y, 35, '#ffaa00');
              const shakenRack = this.shakingRack;
              const existingBug = shakenRack.error?.bugEntity;
              shakenRack.resolveError();
              shakenRack.uptime = 100;
              this.shakingRack = null;
              this.shakeHoldTime = 0;

              // Expel the small bug right beside the rack for squishing
              const bug = existingBug || new SmallBug(rackCenter.x + 35, rackCenter.y + 35, shakenRack);
              bug.isInsideRack = false;
              bug.currentRack = null;
              bug.isAlive = true;
              bug.x = rackCenter.x + (Math.random() < 0.5 ? 40 : -40);
              bug.y = rackCenter.y + (Math.random() < 0.5 ? 40 : -40);
              bug.pickNextTarget(this);
              if (!this.smallBugs.includes(bug)) {
                this.smallBugs.push(bug);
              }
              const targetStr = bug.targetRack ? `➔ TARGET: ${bug.targetRack.id}` : '';
              this.showTemporaryToast(`🐛 BUG TAKEN OUT OF ${shakenRack.id}! RUN OVER IT TO SQUISH IT BEFORE IT ENTERS ANOTHER SERVER! ${targetStr}`, '🥾');
              this.updateObjectiveUI();
            }
          } else {
            this.shakingRack = null;
            this.shakeHoldTime = 0;
          }
        }

        // Server Small Virus Disinfect (2.5s hold)
        if (this.disinfectingRack) {
          const rackCenter = { x: this.disinfectingRack.x + this.disinfectingRack.width / 2, y: this.disinfectingRack.y + this.disinfectingRack.height / 2 };
          const dist = this.getDistanceToRack(this.disinfectingRack);
          if (dist <= 120 && !this.disinfectingRack.isDestroyed && this.disinfectingRack.isFailing) {
            this.disinfectHoldTime = (this.disinfectHoldTime || 0) + dt;
            if (Math.random() < 0.4) this.particles.spawnSparks(rackCenter.x, rackCenter.y, 3, '#10b981');
            if (this.disinfectHoldTime >= 2.5) {
              this.sound.playDisinfect?.() || this.sound.playIceShatter();
              this.sound.playPlugSuccess();
              this.particles.spawnSparks(rackCenter.x, rackCenter.y, 40, '#00ff9d');
              this.disinfectingRack.resolveError();
              const bonus = (this.activeSynergies.netops >= 1) ? 30 : 0;
              this.addCredits(85 + bonus, `+${85 + bonus} ⚡ VIRUS CLEANSED & DISINFECTED`);
              this.disinfectingRack = null;
              this.disinfectHoldTime = 0;
              this.updateObjectiveUI();
            }
          } else {
            this.disinfectingRack = null;
            this.disinfectHoldTime = 0;
          }
        }

        // Coolant Leak Valve Sealing
        if (this.coolingRack) {
          const rackCenter = { x: this.coolingRack.x + this.coolingRack.width / 2, y: this.coolingRack.y + this.coolingRack.height / 2 };
          const dist = this.getDistanceToRack(this.coolingRack);
          if (dist <= 120 && !this.coolingRack.isDestroyed && this.coolingRack.isFailing) {
            this.coolantHoldTime = (this.coolantHoldTime || 0) + dt;
            if (Math.random() < 0.35) this.particles.spawnSparks(rackCenter.x, rackCenter.y, 2, '#00f3ff');
            if (this.coolantHoldTime >= 3.5) {
              this.sound.playIceShatter();
              this.sound.playPlugSuccess();
              this.particles.spawnSparks(rackCenter.x, rackCenter.y, 40, '#00ff9d');
              this.coolingRack.resolveError();
              const bonus = (this.activeSynergies.netops >= 1) ? 30 : 0;
              this.addCredits(80 + bonus, `+${80 + bonus} ⚡ CRYO VALVE SEALED`);
              this.coolingRack = null;
              this.coolantHoldTime = 0;
              this.updateObjectiveUI();
            }
          } else {
            this.coolingRack = null;
            this.coolantHoldTime = 0;
          }
        }

        // Network Worm Purge Hold
        if (this.wormRack) {
          const rackCenter = { x: this.wormRack.x + this.wormRack.width / 2, y: this.wormRack.y + this.wormRack.height / 2 };
          const dist = this.getDistanceToRack(this.wormRack);
          if (dist <= 120 && !this.wormRack.isDestroyed && this.wormRack.isFailing) {
            this.wormHoldTime = (this.wormHoldTime || 0) + dt;
            if (Math.random() < 0.35) this.particles.spawnSparks(rackCenter.x, rackCenter.y, 2, '#ff0055');
            if (this.wormHoldTime >= 2.5) {
              this.sound.playGlitchStatic();
              this.sound.playPlugSuccess();
              this.particles.spawnSparks(rackCenter.x, rackCenter.y, 45, '#00ff9d');
              this.wormRack.resolveError();
              const bonus = (this.activeSynergies.netops >= 1) ? 30 : 0;
              this.addCredits(85 + bonus, `+${85 + bonus} ⚡ NETWORK WORM PURGED`);
              this.wormRack = null;
              this.wormHoldTime = 0;
              this.updateObjectiveUI();
            }
          } else {
            this.wormRack = null;
            this.wormHoldTime = 0;
          }
        }
        // Fire Extinguishing with Fire Extinguisher (2.0s hold)
        if (this.extinguishingRack) {
          const rackCenter = { x: this.extinguishingRack.x + this.extinguishingRack.width / 2, y: this.extinguishingRack.y + this.extinguishingRack.height / 2 };
          const dist = this.getDistanceToRack(this.extinguishingRack);
          if (dist <= 120 && !this.extinguishingRack.isDestroyed && this.extinguishingRack.isFailing && (this.hasFireExtinguisher || this.hasCryoCanister)) {
            this.extinguishHoldTime = (this.extinguishHoldTime || 0) + dt;

            // Spray fire extinguisher chemical foam stream from player to burning rack
            const toRack = Math.atan2(rackCenter.y - this.player.y, rackCenter.x - this.player.x);
            const sprayX = this.player.x + Math.cos(toRack) * 20;
            const sprayY = this.player.y + Math.sin(toRack) * 20;
            this.particles.spawnSparks(sprayX, sprayY, 3, '#ffffff');
            this.particles.spawnSparks(rackCenter.x + (Math.random() - 0.5) * 40, rackCenter.y + (Math.random() - 0.5) * 40, 3, '#ffffff');
            this.particles.spawnSparks(rackCenter.x + (Math.random() - 0.5) * 40, rackCenter.y + (Math.random() - 0.5) * 40, 2, '#cbd5e1');

            if (Math.random() < 0.35) {
              this.sound.playCryoSpray();
              this.camera.shake(3, 0.1);
            }

            if (this.extinguishHoldTime >= 2.0) {
              this.sound.playIceShatter();
              this.sound.playPlugSuccess();
              this.particles.spawnSparks(rackCenter.x, rackCenter.y, 45, '#38bdf8');
              this.particles.spawnSparks(rackCenter.x, rackCenter.y, 45, '#ffffff');
              this.extinguishingRack.resolveError();
              const bonus = (this.activeSynergies.netops >= 1) ? 30 : 0;
              this.addCredits(80 + bonus, `+${80 + bonus} ⚡ FIRE EXTINGUISHED`);
              this.showTemporaryToast(`🧯 FLAMES EXTINGUISHED AT ${this.extinguishingRack.id}! SERVER SAVED!`, '🧯');
              this.extinguishingRack = null;
              this.extinguishHoldTime = 0;
              this.updateObjectiveUI();
            }
          } else {
            this.extinguishingRack = null;
            this.extinguishHoldTime = 0;
          }
        }
      } else {
        if (this.rebootingRack) {
          if (this.rebootHoldTime > 0.3) this.sound.playRebootCancel();
          this.sound.stopRebootCharge();
          this.rebootHoldTime = 0;
          this.rebootingRack = null;
          this.updateObjectiveUI();
        }
        if (this.shakingRack) {
          this.shakingRack = null;
          this.shakeHoldTime = 0;
        }
        if (this.disinfectingRack) {
          this.disinfectingRack = null;
          this.disinfectHoldTime = 0;
        }
        if (this.coolingRack) {
          this.coolingRack = null;
          this.coolantHoldTime = 0;
        }
        if (this.wormRack) {
          this.wormRack = null;
          this.wormHoldTime = 0;
        }
        if (this.extinguishingRack) {
          this.extinguishingRack = null;
          this.extinguishHoldTime = 0;
        }
      }

      // 15-Second Continuous Hold on a Healthy Server Rack (without stopping) to Upgrade It
      const holdingUpgradeInput = Boolean(this.keys['KeyE'] || this.isMouseDown);
      const isBusyWithOtherHold = Boolean(
        this.activeCable ||
        this.terminalHoldMode ||
        this.terminalPowerTargetRack ||
        this.rebootingRack ||
        this.shakingRack ||
        this.disinfectingRack ||
        this.coolingRack ||
        this.wormRack ||
        this.extinguishingRack
      );
      if (holdingUpgradeInput && !isBusyWithOtherHold) {
        if (!this.upgradingRack) {
          const near = this.getNearestRack(105);
          const distToRack = near ? this.getDistanceToRack(near) : Infinity;
          const nearStation = (this.isAtAnyTerminal() || this.isNearSuppliesCloset() || this.isNearShopKiosk()) && distToRack >= 65;
          const isHostRack = near && (near.isBossHost || near === this.bossHostRack) && (this.activeBoss?.isAlive || this.bugBoss?.isAlive);
          const upgCost = CONFIG.RACKS.UPGRADE_COST ?? 50;
          if (near && !nearStation && !isHostRack && !near.isFailing && !near.isDestroyed && !near.isUpgraded && !near.isDecoy && this.credits >= upgCost) {
            this.upgradingRack = near;
            this.upgradeHoldTime = 0;
          }
        }
        if (this.upgradingRack) {
          const dist = this.getDistanceToRack(this.upgradingRack);
          const upgCost = CONFIG.RACKS.UPGRADE_COST ?? 50;
          if (
            dist <= 115 &&
            !this.upgradingRack.isFailing &&
            !this.upgradingRack.isDestroyed &&
            !this.upgradingRack.isUpgraded &&
            !this.upgradingRack.isDecoy &&
            this.credits >= upgCost
          ) {
            const reqTime = CONFIG.RACKS.UPGRADE_HOLD_TIME ?? 15.0;
            this.upgradeHoldTime += dt;
            const progress = Math.min(1.0, this.upgradeHoldTime / reqTime);
            this.sound.playRebootCharge(progress);

            const rackCenter = {
              x: this.upgradingRack.x + this.upgradingRack.width / 2,
              y: this.upgradingRack.y + this.upgradingRack.height / 2,
            };
            if (Math.random() < 0.4) {
              this.particles.spawnSparks(rackCenter.x, rackCenter.y, 2, Math.random() < 0.5 ? '#fbbf24' : '#00f3ff');
            }

            if (this.upgradeHoldTime >= reqTime) {
              const target = this.upgradingRack;
              this.sound.stopRebootCharge();
              this.sound.playUpgrade();
              this.sound.playPlugSuccess();
              this.addCredits(-upgCost);
              target.isUpgraded = true;
              this.particles.spawnSparks(rackCenter.x, rackCenter.y, 45, '#fbbf24');
              this.particles.spawnSparks(rackCenter.x, rackCenter.y, 35, '#00f3ff');
              this.showTemporaryToast(`⬆️ ${target.id} UPGRADED (-${upgCost} ⚡)! LOWER ERROR CHANCE & +5s FAULT BUFFER!`, '★');
              this.upgradingRack = null;
              this.upgradeHoldTime = 0;
              this.updateObjectiveUI();
            }
          } else {
            this.cancelRackUpgradeHold(true);
          }
        }
      } else if (this.upgradingRack) {
        this.cancelRackUpgradeHold(true);
      }

      // Automatic Step-on Quantum Teleportation Check (All linked pairs)
      if (this.teleportCooldown <= 0) {
        const actRadius = CONFIG.TELEPORTER?.ACTIVATION_RADIUS ?? 30;
        for (let i = 0; i < this.teleporterNodes.length; i += 2) {
          const nodeA = this.teleporterNodes[i];
          const nodeB = this.teleporterNodes[i + 1];
          if (!nodeA || !nodeB) continue;
          const distA = Math.hypot(this.player.x - nodeA.x, this.player.y - nodeA.y);
          const distB = Math.hypot(this.player.x - nodeB.x, this.player.y - nodeB.y);

          if (distA <= actRadius) {
            this.teleportPlayer(nodeA, nodeB);
            break;
          } else if (distB <= actRadius) {
            this.teleportPlayer(nodeB, nodeA);
            break;
          }
        }
      }
    } else {
      this.player.vx = 0;
      this.player.vy = 0;
    }

    // Update Patch Drone companion
    if (this.patchDrone) {
      this.patchDrone.update(dt, this);
    }

    // High-Yield Infrastructure Dividends: +35⚡ every 30s when uptime > 80%
    if (this.hasYieldBonds && this.gameState === 'PLAYING') {
      this.yieldDividendTimer = (this.yieldDividendTimer || 0) + dt;
      if (this.yieldDividendTimer >= 30.0) {
        this.yieldDividendTimer = 0;
        const totalUptime = this.racks.reduce((acc, r) => acc + r.uptime, 0);
        const avg = totalUptime / this.racks.length;
        if (avg >= 80) {
          const divBonus = (this.activeSynergies.netops >= 3) ? 70 : 35;
          this.addCredits(divBonus, `📈 +${divBonus} ⚡ INFRASTRUCTURE DIVIDENDS (UPTIME: ${avg.toFixed(1)}%)`);
        }
      }
    }

    // Update Quantum Teleporter Nodes & Cooldown
    if (this.teleportCooldown > 0) {
      this.teleportCooldown = Math.max(0, this.teleportCooldown - dt);
      if (this.teleportCooldown === 0) {
        this.updateBuffDisplay();
      }
    }

    // Update Kinetic Cannon Cooldown
    if (this.cannonCooldown > 0) {
      this.cannonCooldown = Math.max(0, this.cannonCooldown - dt);
      if (this.cannonCooldown === 0) {
        this.updateBuffDisplay();
      }
    }

    // Repressurize Fire Extinguisher when not actively spraying
    if (!this.isExtinguisherSpraying) {
      this.extinguisherPressure = Math.min(this.maxExtinguisherPressure ?? 100, (this.extinguisherPressure ?? 100) + 28 * dt);
    }
    this.isExtinguisherSpraying = false;

    // Update Emergency Cannon Charge Dispenser Cooldown (1 charge per 30s)
    if (this.emergencyCannonCooldown > 0) {
      const prevSecs = Math.ceil(this.emergencyCannonCooldown);
      this.emergencyCannonCooldown = Math.max(0, this.emergencyCannonCooldown - dt);
      const currSecs = Math.ceil(this.emergencyCannonCooldown);
      if (this.isSuppliesModalOpen && prevSecs !== currSecs) {
        this.updateSuppliesModalUI();
      }
    }

    // Update Tactical Firewall Dispenser Cooldown (8s)
    if (this.firewallCooldown > 0) {
      const prevSecs = Math.ceil(this.firewallCooldown);
      this.firewallCooldown = Math.max(0, this.firewallCooldown - dt);
      const currSecs = Math.ceil(this.firewallCooldown);
      if (this.isSuppliesModalOpen && prevSecs !== currSecs) {
        this.updateSuppliesModalUI();
      }
      if (this.firewallCooldown === 0) {
        this.updateBuffDisplay();
      }
    }

    // Update Active Deployed Firewalls (ignites touching server racks, expires over time)
    if (Array.isArray(this.activeFirewalls) && this.activeFirewalls.length > 0) {
      for (let i = this.activeFirewalls.length - 1; i >= 0; i--) {
        const fw = this.activeFirewalls[i];
        fw.update(dt, this);
        if (!fw.isActive) {
          this.activeFirewalls.splice(i, 1);
        }
      }
    }
    for (const node of this.teleporterNodes) {
      node.update(dt);
    }

    this.camera.update(this.player, dt);
    this.particles.update(dt);

    // Update Supplies Closet Station
    if (this.suppliesCloset) {
      this.suppliesCloset.update(dt);
    }

    // Update Active Boss & Boss-to-Server-Rack Collisions
    const curBoss = this.activeBoss || this.bugBoss;
    if (curBoss && curBoss.isAlive) {
      // Kinetic Cannon Ram: Stuns ALL bosses EXCEPT Wave 3 (GlitchedSpriteBoss) for 5.0 seconds!
      if (!(curBoss instanceof GlitchedSpriteBoss) && isCannonPuck) {
        const bRadius = curBoss.radius || 52;
        const distToBoss = Math.hypot(this.player.x - curBoss.x, this.player.y - curBoss.y);
        if (distToBoss <= bRadius + this.player.radius + 18 && (curBoss.cannonStunTimer || 0) <= 4.5) {
          curBoss.cannonStunTimer = 5.0;
          curBoss.flinchTimer = 0.6;
          const pushAng = Math.atan2(curBoss.y - this.player.y, curBoss.x - this.player.x);
          curBoss.vx = Math.cos(pushAng) * 180;
          curBoss.vy = Math.sin(pushAng) * 180;
          if (curBoss instanceof TrojanHorseBoss) {
            curBoss.state = 'STUNNED';
            curBoss.stateTimer = 5.0;
          }
          // Safely bounce player off boss with brief invulnerability so cannon ram never hurts player
          this.player.invulnerableTimer = Math.max(this.player.invulnerableTimer || 0, 0.85);
          this.player.vx = -Math.cos(pushAng) * 520;
          this.player.vy = -Math.sin(pushAng) * 520;
          this.cannonPuckTimer = 0;

          this.sound.playFirewallBlock?.() || this.sound.playIceShatter?.();
          this.camera.shake(22, 0.45);
          this.particles.spawnSparks(curBoss.x, curBoss.y, 60, '#00f3ff');
          this.particles.spawnSparks(curBoss.x, curBoss.y, 40, '#fbbf24');
          this.showTemporaryToast(`🎯 KINETIC CANNON IMPACT! ${curBoss.name} STUNNED FOR 5.0 SECONDS!`, '⚡');
        }
      }

      if ((curBoss.cannonStunTimer || 0) > 0) {
        curBoss.cannonStunTimer = Math.max(0, curBoss.cannonStunTimer - dt);
        curBoss.flinchTimer = Math.max(0, (curBoss.flinchTimer || 0) - dt);
        curBoss.vx = (curBoss.vx || 0) * Math.pow(0.84, dt * 60);
        curBoss.vy = (curBoss.vy || 0) * Math.pow(0.84, dt * 60);
        curBoss.x = Math.max(100, Math.min(CONFIG.WORLD.WIDTH - 100, curBoss.x + curBoss.vx * dt));
        curBoss.y = Math.max(100, Math.min(CONFIG.WORLD.HEIGHT - 100, curBoss.y + curBoss.vy * dt));
        if (Math.random() < 0.45) {
          this.particles.spawnSparks(curBoss.x + (Math.random() - 0.5) * 60, curBoss.y + (Math.random() - 0.5) * 60, 2, Math.random() < 0.5 ? '#00f3ff' : '#fbbf24');
        }
      } else {
        curBoss.update(this.player, this.activeCable, dt, this);
        this.checkBossRackCollisions(curBoss, dt);
      }
    }

    // Update Small Rogue Bugs
    for (let i = this.smallBugs.length - 1; i >= 0; i--) {
      const bug = this.smallBugs[i];
      bug.update(this.player, dt, this);
      if (!bug.isAlive) {
        this.smallBugs.splice(i, 1);
      }
    }

    // Check Player Health Defeat & Defibrillator Auto-Revive
    if (this.player.hp <= 0) {
      const isBossActive = Boolean((this.activeBoss && this.activeBoss.isAlive) || (this.bugBoss && this.bugBoss.isAlive));
      if (isBossActive) {
        // "if you die from a boss you lose"
        this.triggerGameOver('BOSS_DEFEAT');
        return;
      }
      if (this.player.defibrillatorCharges > 0) {
        this.player.defibrillatorCharges--;
        this.player.hp = 100;
        this.player.invulnerableTimer = 3.0;
        this.sound.playPowerup();
        this.camera.shake(22, 0.5);
        this.particles.spawnSparks(this.player.x, this.player.y, 60, '#00ff9d');
        this.showTemporaryToast('💉 DEFIBRILLATOR AUTO-REVIVED CART TO 100 HP! [3s INVULNERABLE]', '⚡');
        this.updatePlayerHealthUI();
        this.updateBuffDisplay();
      } else {
        this.respawnPlayerAtNOC();
      }
    }

    // Active Carried Cables (supports up to 3 simultaneous Tri-Link cables + Heavy Rope)
    const activeCablesList = this.getAllActiveCables();
    if (activeCablesList.length > 0) {
      for (const cable of activeCablesList) {
        cable.update(this.player, dt, this);
      }
      this.updateObjectiveUI();
      if (this.activeCable instanceof ContainmentWire && curBoss?.isAlive) {
        this.updateBossHUD();
      }
    }

    for (const cable of this.connectedCables) {
      cable.update(this.player, dt);
    }

    // Incident Timer with Dynamic Escalation (Halted during Boss Battle & Tutorial)
    const currentBossActive = Boolean((this.activeBoss && this.activeBoss.isAlive) || (this.bugBoss && this.bugBoss.isAlive));
    const isTutorialControlled = Boolean(this.interactiveTutorial?.isActive && !this.interactiveTutorial?.hasDefeatedBoss);
    if (!currentBossActive && !isTutorialControlled) {
      this.incidentTimer += dt;
      if (this.incidentTimer >= currentSpawnInterval) {
        this.incidentTimer = 0;
        const currentFailing = this.racks.filter(r => r.isFailing && !r.isDestroyed).length;
        if (currentFailing < maxActiveErrors) {
          this.triggerRandomIncident();
        }
      }
    }

    // High Uptime Dividend (every 12s if uptime > 90%)
    this.dividendTimer += dt;
    if (this.dividendTimer >= 12.0) {
      this.dividendTimer = 0;
      const totalUptime = this.racks.reduce((acc, r) => acc + r.uptime, 0);
      const avg = totalUptime / this.racks.length;
      if (avg >= 90) {
        this.addCredits(10, '+10 ⚡ HIGH UPTIME DIVIDEND');
      }
    }

    // Update Server Racks & Check Overheat Timers
    let failingCount = 0;
    let destroyedCount = 0;
    let totalUptime = 0;

    for (const rack of this.racks) {
      rack.update(dt, this);
      if (rack.isDestroyed) destroyedCount++;
      else if (rack.isFailing) failingCount++;
      totalUptime += rack.uptime;
    }

    // Loss condition: Server racks destroyed reaches limit (10 in 50-server map, 20 in main map)
    const maxAllowedLoss = this.getMaxAllowedServerLoss();
    if (this.racks.length > 0 && destroyedCount >= maxAllowedLoss && !this.isGameOver && this.gameState === 'PLAYING') {
      this.triggerGameOver('SERVER_LOSS_LIMIT');
      return;
    }

    const statsDestroyedEl = document.getElementById('stats-destroyed-val');
    if (statsDestroyedEl) {
      statsDestroyedEl.textContent = `${destroyedCount} / ${maxAllowedLoss}`;
      statsDestroyedEl.style.color = destroyedCount >= (maxAllowedLoss - 3) ? '#ff2a55' : (destroyedCount > 0 ? '#ffb800' : '#00ff9d');
    }

    // Global Warehouse Uptime Integrity (destroyed racks permanently drag down uptime to 0%!)
    const avgUptime = (totalUptime / this.racks.length).toFixed(1);
    if (this.uptimeVal) this.uptimeVal.textContent = `${avgUptime}%`;
    if (this.uptimeFill) this.uptimeFill.style.width = `${avgUptime}%`;
    if (this.statsUptimeVal) this.statsUptimeVal.textContent = `${avgUptime}%`;
    if (this.statsUptimeFill) this.statsUptimeFill.style.width = `${avgUptime}%`;

    const speed = (this.player.getSpeed() / 30).toFixed(1);
    if (this.speedReadout) this.speedReadout.textContent = `${speed} m/s`;
    if (this.statsSpeedVal) this.statsSpeedVal.textContent = `${speed} m/s`;

    if (this.alertCountReadout) {
      const faultLabel = failingCount === 1 ? '1 FAULT' : `${failingCount} FAULTS`;
      this.alertCountReadout.textContent = faultLabel;
      this.alertCountReadout.style.color = failingCount > 0 ? CONFIG.COLORS.RACK_LED_RED : CONFIG.COLORS.RACK_LED_GREEN;
    }
    if (this.statsFaultsVal) {
      this.statsFaultsVal.textContent = failingCount === 1 ? '1 FAULT' : `${failingCount} FAULTS`;
      this.statsFaultsVal.style.color = failingCount > 0 ? '#ffb800' : '#00ff9d';
    }

    if (this.isStatsOpen) {
      this.updateStatsUI();
    }

    // Live terminal keypad countdowns
    if (this.isTerminalOpen) {
      this.updateTerminalLiveCountdowns();
    }
  }

  updateTerminalLiveCountdowns() {
    if (!this.isTerminalOpen) return;

    const selectedRackId = this.terminalSelect?.value;
    const targetRack = this.racks.find(r => r.id === selectedRackId);

    // Sync options if active errors changed (e.g. rack exploded or new incident spawned)
    const actionableRacks = this.racks.filter(r => r.isFailing && (
      r.error?.type === CONFIG.ERRORS.ACCESS_DENIED ||
      r.error?.type === CONFIG.ERRORS.AUTH_LOCKOUT ||
      r.error?.type === CONFIG.ERRORS.PHANTOM_GLITCH ||
      r.error?.type === CONFIG.ERRORS.RESTART_REQUIRED ||
      r.error?.type === CONFIG.ERRORS.SERVER_BUG ||
      r.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT ||
      r.error?.type === CONFIG.ERRORS.SERVER_SMALL_VIRUS
    ));
    const currentOptionValues = Array.from(this.terminalSelect?.options || []).map(o => o.value);
    const activeIds = actionableRacks.map(r => r.id);
    const optionsNeedSync = activeIds.length !== currentOptionValues.filter(v => v && v !== 'NO ACTIVE TERMINAL FAULTS').length ||
      !activeIds.every(id => currentOptionValues.includes(id));

    if (optionsNeedSync && this.terminalSelect) {
      const prevVal = this.terminalSelect.value;
      this.terminalSelect.innerHTML = '';
      if (actionableRacks.length === 0) {
        const opt = document.createElement('option');
        opt.textContent = 'NO ACTIVE TERMINAL FAULTS';
        opt.disabled = true;
        this.terminalSelect.appendChild(opt);
        if (this.terminalFeedback && !this.terminalFeedback.textContent.includes('ACCEPTED')) {
          this.terminalFeedback.textContent = 'ALL SERVER NODES OPERATING NORMALLY';
          this.terminalFeedback.style.color = CONFIG.COLORS.CONSOLE_CYAN;
        }
        if (this.terminalKeypad) this.terminalKeypad.classList.remove('hidden');
        if (this.terminalShutdownPanel) this.terminalShutdownPanel.classList.add('hidden');
      } else {
        actionableRacks.forEach(r => {
          const opt = document.createElement('option');
          opt.value = r.id;
          const t = r.error?.type;
          let tag = 'SEC-AUTH';
          if (t === CONFIG.ERRORS.RESTART_REQUIRED) tag = r.rebootAllowed ? 'ARMED // READY FOR REBOOT' : (r.isShutdown ? 'OFFLINE // READY FOR REBOOT' : 'REQ-REBOOT');
          else if (t === CONFIG.ERRORS.SERVER_BUG) tag = r.isShutdown ? 'OFFLINE // SHAKE BUG OUT' : 'BUG INFESTATION';
          else if (t === CONFIG.ERRORS.SERVER_OVERHEAT) tag = r.isShutdown ? 'OFFLINE // COOLING' : 'FIRE OVERHEAT';
          else if (t === CONFIG.ERRORS.SERVER_SMALL_VIRUS) tag = r.isShutdown ? 'OFFLINE // DISINFECT' : 'VIRUS SLIME';
          else if (t === CONFIG.ERRORS.PHANTOM_GLITCH) tag = 'HOLO-GLITCH';

          if (!r.isShutdown) {
            if (t === CONFIG.ERRORS.SERVER_OVERHEAT) {
              opt.textContent = `${r.id} // ${tag} [ON FIRE - USE FIRE EXTINGUISHER]`;
            } else if (t === CONFIG.ERRORS.RESTART_REQUIRED) {
              opt.textContent = r.rebootAllowed
                ? `${r.id} // ${tag} [BREAKER ARMED]`
                : (r.error?.hasBeenInspected
                  ? `${r.id} // ${tag} [PIN: ${r.code}]`
                  : `${r.id} // ${tag} [PIN UNKNOWN - SCAN RACK]`);
            } else {
              opt.textContent = r.error?.hasBeenInspected ? `${r.id} // ${tag} [PIN: ${r.code}]` : `${r.id} // ${tag} [PIN UNKNOWN - SCAN RACK]`;
            }
          } else {
            opt.textContent = `${r.id} // ${tag}`;
          }
          this.terminalSelect.appendChild(opt);
        });
        if (activeIds.includes(prevVal)) {
          this.terminalSelect.value = prevVal;
        } else {
          this.updateTerminalSelectionFeedback();
        }
      }
    }

    // Live Countdown Readout for Target Node
    if (targetRack && targetRack.isDestroyed) {
      if (this.terminalCountdownVal) {
        this.terminalCountdownVal.textContent = '💥 EXPLODED [0.0s] - NODE LOST';
        this.terminalCountdownVal.style.color = '#ff2a55';
      }
      if (this.terminalCountdownFill) {
        this.terminalCountdownFill.style.width = '0%';
        this.terminalCountdownFill.style.backgroundColor = '#ff2a55';
      }
      if (this.terminalFeedback && !this.terminalFeedback.textContent.includes('EXPLODED')) {
        this.terminalFeedback.textContent = `CRITICAL OVERHEAT: ${targetRack.id} EXPLODED! NODE COMPROMISED`;
        this.terminalFeedback.style.color = '#ff2a55';
      }
    } else if (targetRack && targetRack.isFailing) {
      if (targetRack.isShutdown) {
        if (this.terminalCountdownVal) {
          const isRebootType = (targetRack.error?.type === CONFIG.ERRORS.RESTART_REQUIRED || targetRack.error?.type === CONFIG.ERRORS.HARD_REBOOT);
          this.terminalCountdownVal.textContent = isRebootType && targetRack.rebootAllowed
            ? '⚡ BREAKER ARMED [TIMER PAUSED] - READY FOR REBOOT'
            : '🛑 BREAKER OFF [TIMER PAUSED]';
          this.terminalCountdownVal.style.color = '#00f3ff';
        }
        if (this.terminalCountdownFill) {
          this.terminalCountdownFill.style.width = '100%';
          this.terminalCountdownFill.style.backgroundColor = '#00f3ff';
        }
      } else {
        const maxTime = (targetRack.error?.type === CONFIG.ERRORS.CHAIN_WIRES) ? (CONFIG.ERRORS.CHAIN_WIRES_TIME ?? 90.0) :
          (targetRack.error?.type === CONFIG.ERRORS.SERVER_BUG) ? (CONFIG.ERRORS.BUG_RACK_EXPLODE_TIME ?? 30.0) :
            (targetRack.error?.type === CONFIG.ERRORS.SERVER_SMALL_VIRUS ? 60.0 : (CONFIG.ERRORS.CRITICAL_FAIL_TIME ?? 45.0));
        const timeLeft = (targetRack.error?.type === CONFIG.ERRORS.SERVER_BUG && typeof targetRack.error?.bugTimer === 'number') ?
          Math.max(0, targetRack.error.bugTimer) :
          Math.max(0, maxTime - targetRack.failDuration);
        const pct = Math.max(0, Math.min(100, (timeLeft / maxTime) * 100));

        if (this.terminalCountdownVal) {
          let statusTag = 'OVERHEATING';
          let color = '#00f3ff';
          if (timeLeft <= 8.0) {
            statusTag = 'CASCADE IMMINENT!';
            color = '#ff2a55';
          } else if (timeLeft <= 16.0) {
            statusTag = 'WARNING';
            color = '#ffaa00';
          }
          this.terminalCountdownVal.textContent = `${timeLeft.toFixed(1)}s [${statusTag}]`;
          this.terminalCountdownVal.style.color = color;
        }

        if (this.terminalCountdownFill) {
          this.terminalCountdownFill.style.width = `${pct}%`;
          this.terminalCountdownFill.style.backgroundColor = (timeLeft <= 8.0) ? '#ff2a55' : (timeLeft <= 16.0 ? '#ffaa00' : '#00f3ff');
        }
      }
    } else {
      if (this.terminalCountdownVal) {
        this.terminalCountdownVal.textContent = 'NO ACTIVE LOCKOUT';
        this.terminalCountdownVal.style.color = '#00ff9d';
      }
      if (this.terminalCountdownFill) {
        this.terminalCountdownFill.style.width = '100%';
        this.terminalCountdownFill.style.backgroundColor = '#00ff9d';
      }
    }
  }

  // ==========================================================================
  // Render Pipeline
  // ==========================================================================
  render() {
    const ctx = this.ctx;
    const cam = this.camera;

    ctx.fillStyle = '#06080e';
    ctx.fillRect(0, 0, this.viewportWidth, this.viewportHeight);

    // 1. Raised Floor Grid
    this.renderFloorGrid(ctx, cam);

    // 2. Connected Patch Cables
    for (const cable of this.connectedCables) {
      cable.render(ctx, cam);
    }

    // 2.5 Quantum Teleporter Connecting Link & Floor Pads
    this.renderTeleporterLink(ctx, cam);
    const cooldownRatio = this.teleportCooldown / (CONFIG.TELEPORTER?.COOLDOWN ?? 1.2);
    for (let i = 0; i < this.teleporterNodes.length; i++) {
      const node = this.teleporterNodes[i];
      const partner = (i % 2 === 0) ? this.teleporterNodes[i + 1] : this.teleporterNodes[i - 1];
      const isLinked = Boolean(partner);
      if (cam.isBoundingBoxVisible(node.x - 50, node.y - 50, 100, 100)) {
        node.render(ctx, cam, isLinked, cooldownRatio);
      }
    }

    // 2.6 Defcon Mission Floor Conduits & Navigational Beacons
    this.renderDefconMissionGuides(ctx, cam);

    // 3. Active Dragged Cable(s) (supports up to 3 simultaneous Tri-Link cables)
    for (const cable of this.getAllActiveCables()) {
      cable.render(ctx, cam);
    }

    // 4. Server Racks (Frustum Culled)
    const offscreenAlerts = [];
    const nearRack = this.getNearestRack();

    for (const rack of this.racks) {
      const isVisible = cam.isBoundingBoxVisible(rack.x, rack.y, rack.width, rack.height);

      if (isVisible) {
        this.renderRack(ctx, cam, rack, rack === nearRack);
      } else if (rack.isFailing && !rack.isDestroyed) {
        offscreenAlerts.push(rack);
      }
    }

    // 4.5 Deployed Tactical Firewalls (Walls of Fire)
    if (Array.isArray(this.activeFirewalls) && this.activeFirewalls.length > 0) {
      for (const fw of this.activeFirewalls) {
        fw.render(ctx, cam);
      }
    }

    // 5. Bottom Stations
    if (cam.isBoundingBoxVisible(this.nocDesk.x, this.nocDesk.y, this.nocDesk.width, this.nocDesk.height)) {
      this.nocDesk.render(ctx, cam);
    }
    if (cam.isBoundingBoxVisible(this.shopKiosk.x, this.shopKiosk.y, this.shopKiosk.width, this.shopKiosk.height)) {
      this.shopKiosk.render(ctx, cam);
    }
    if (this.suppliesCloset && cam.isBoundingBoxVisible(this.suppliesCloset.x, this.suppliesCloset.y, this.suppliesCloset.width, this.suppliesCloset.height)) {
      this.suppliesCloset.render(ctx, cam);
    }
    const renderTerminals = (this.portableTerminals && this.portableTerminals.length > 0)
      ? this.portableTerminals
      : (this.portableTerminal ? [this.portableTerminal] : []);
    for (const term of renderTerminals) {
      if (cam.isBoundingBoxVisible(term.x, term.y, term.width, term.height)) {
        term.render(ctx, cam);
      }
    }

    // 6. Particle Sparks & Explosions
    this.particles.render(ctx, cam, this.isOptimizedMode);

    // Active Boss (Corrupted Bug, Thermal Golem, Spectral Daemon, Corrupted File, Trojan Horse)
    const activeBoss = this.activeBoss || this.bugBoss;
    if (activeBoss && activeBoss.isAlive) {
      activeBoss.render(ctx, cam);
      if ((activeBoss.cannonStunTimer || 0) > 0) {
        const bsp = cam.toScreen(activeBoss.x, activeBoss.y);
        const br = (activeBoss.radius || 52) + 16;
        const t = performance.now() * 0.008;
        ctx.save();
        ctx.strokeStyle = '#00f3ff';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -t * 30;
        ctx.shadowColor = '#00f3ff';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(bsp.x, bsp.y, br, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = 'bold 12px "Orbitron", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fbbf24';
        ctx.fillText(`⚡ STUNNED: ${activeBoss.cannonStunTimer.toFixed(1)}s`, bsp.x, bsp.y - br - 12);
        ctx.restore();
      }
    }

    // Small Rogue Bugs
    for (const bug of this.smallBugs) {
      if (cam.isBoundingBoxVisible(bug.x - 30, bug.y - 30, 60, 60)) {
        bug.render(ctx, cam);
      }
    }

    // Autonomous Patch Drone
    if (this.patchDrone) {
      this.patchDrone.render(ctx, cam);
    }

    if (this.gameState === 'MENU') {
      this.renderWorldBounds(ctx, cam);
      return;
    }

    // 7. Player & Motion Trail
    this.renderPlayer(ctx, cam);

    // 8. World Perimeter Walls
    this.renderWorldBounds(ctx, cam);

    // 9. Directional Alerts (Alarms, Cable Target Beacon, South NOC Desk Beacon, Destroyed Beacons)
    this.renderOffscreenAlerts(ctx, cam, offscreenAlerts);

    // 10. In-World Interactive Prompts
    const nearTeleNode = this.getNearTeleporterNode();
    const isNearHost = this.bossHostRack && activeBoss && activeBoss.isAlive && this.getDistanceToRack(this.bossHostRack) <= 120;
    const nearPortable = this.getNearestPortableTerminal();
    const isNearPortableTerminal = Boolean(nearPortable && nearPortable.isNear(this.player.x, this.player.y, 110));
    const dNOCPrompt = this.isNearNOCDesk(130) ? this.getDistanceToNOCDesk() : Infinity;
    const dClosetPrompt = this.isNearSuppliesCloset() ? this.getDistanceToSuppliesCloset() : Infinity;
    const dShopPrompt = this.isNearShopKiosk() ? this.getDistanceToShopKiosk() : Infinity;
    const minSouthPromptDist = Math.min(dNOCPrompt, dClosetPrompt, dShopPrompt);
    const distToNearRack = nearRack ? this.getDistanceToRack(nearRack) : Infinity;

    if (isNearPortableTerminal && distToNearRack >= 65) {
      this.renderPortableTerminalPrompt(ctx, cam, nearPortable);
    } else if (minSouthPromptDist < Infinity && (minSouthPromptDist < distToNearRack || distToNearRack >= 65)) {
      if (minSouthPromptDist === dNOCPrompt) {
        this.renderNOCDeskPrompt(ctx, cam);
      } else if (minSouthPromptDist === dShopPrompt) {
        this.renderShopKioskPrompt(ctx, cam);
      } else {
        this.renderSuppliesClosetPrompt(ctx, cam);
      }
    } else if (isNearHost) {
      this.renderRackInteractionPrompt(ctx, cam, this.bossHostRack);
    } else if (nearRack) {
      this.renderRackInteractionPrompt(ctx, cam, nearRack);
    } else if (nearTeleNode) {
      this.renderTeleporterPrompt(ctx, cam, nearTeleNode);
    }

    // 10.2 On-Floor Terminal Hold Progress Bar (Boss 4 10s Hold / Sentry Batch Reboot Hold)
    if (this.terminalHoldMode && this.terminalHoldStation) {
      this.renderTerminalHoldProgressBar(ctx, cam);
    }

    // 10.5 Defcon HUD Waypoint Compass Ribbon
    this.renderDefconHUDNavigator(ctx, cam);

    // 11. Kinetic Cannon Slingshot & Tactical Firewall Aiming Overlays (Bullet-Time Freeze)
    if (this.isCannonAiming) {
      this.renderCannonAimingUI(ctx, cam);
    }
    if (this.isFirewallAiming) {
      this.renderFirewallAimingUI(ctx, cam);
    }

    // 12. Interactive Tutorial Glowing Arrows & Mascot Guidance
    if (this.interactiveTutorial?.isActive) {
      this.interactiveTutorial.render(ctx, cam);
    }
  }

  renderTerminalHoldProgressBar(ctx, cam) {
    const st = this.terminalHoldStation;
    if (!st) return;
    const pos = cam.toScreen(st.x + st.width / 2, st.y - 46);
    const req = Math.max(0.1, this.terminalHoldRequired || 10.0);
    const pct = Math.max(0, Math.min(1, (this.terminalHoldTime || 0) / req));
    const isBoss4 = this.terminalHoldMode === 'BOSS4';
    const accent = isBoss4 ? '#22c55e' : '#00f3ff';
    const boxW = 290;
    const boxH = 44;

    ctx.save();
    ctx.fillStyle = 'rgba(6, 12, 20, 0.94)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.roundRect(pos.x - boxW / 2, pos.y - boxH / 2, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.fillStyle = accent;
    ctx.textAlign = 'center';
    const title = isBoss4
      ? `🙂 EXECUTING CORRUPT_SYS.EXE: ${this.terminalHoldTime.toFixed(1)}s / ${req.toFixed(1)}s`
      : `🛸 SENTRY BATCH REBOOT (${(this.terminalBatchRebootRacks || []).length}): ${Math.round(pct * 100)}%`;
    ctx.fillText(title, pos.x, pos.y - 7);

    const barW = boxW - 24;
    const barH = 10;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fillRect(pos.x - barW / 2, pos.y + 4, barW, barH);
    ctx.fillStyle = accent;
    ctx.fillRect(pos.x - barW / 2, pos.y + 4, barW * pct, barH);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.strokeRect(pos.x - barW / 2, pos.y + 4, barW, barH);
    ctx.restore();
  }

  renderDefconMissionGuides(ctx, cam) {
    const activeBoss = this.activeBoss || this.bugBoss;
    const hasCorruptedFileFault = this.racks.some(r => r.isFailing && !r.isDestroyed && r.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE);
    const hasFireFaults = !this.hasFireExtinguisher && this.racks.some(r => r.isFailing && !r.isDestroyed && r.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT);
    if ((!activeBoss || !activeBoss.isAlive) && !hasCorruptedFileFault && !hasFireFaults) return;

    const time = performance.now() * 0.001;
    const playerScreen = cam.toScreen(this.player.x, this.player.y);

    // 0. RackRestraintRope Guide Line to targeted Corrupted File Server Rack
    if (this.activeCable instanceof RackRestraintRope && this.activeCable.rackTarget) {
      const r = this.activeCable.rackTarget;
      const rScreen = cam.toScreen(r.x + r.width / 2, r.y + r.height / 2);
      ctx.save();
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 8]);
      ctx.lineDashOffset = -time * 50;
      ctx.beginPath();
      ctx.moveTo(playerScreen.x, playerScreen.y);
      ctx.lineTo(rScreen.x, rScreen.y);
      ctx.stroke();

      const haloR = 54 + Math.sin(time * 5) * 6;
      ctx.strokeStyle = '#22c55e';
      ctx.setLineDash([]);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(rScreen.x, rScreen.y, haloR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = 'bold 11px "Orbitron", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#22c55e';
      ctx.fillText(`🪢 CIRCLE ${r.id} 360° TO EXECUTE`, rScreen.x, rScreen.y - haloR - 8);
      ctx.restore();
    }

    // 1. Boss 4 Phase 1: Guide line to nearest Terminal (NOC Desk or Portable Terminal)
    if (activeBoss?.isAlive && activeBoss instanceof CorruptedFileBoss && activeBoss.phase === 'TERMINAL_HOLD') {
      const nearestTerm = this.getNearestPortableTerminal() || this.nocDesk;
      let targetSt = this.nocDesk;
      if (nearestTerm && this.nocDesk) {
        const dPort = Math.hypot(this.player.x - (nearestTerm.x + nearestTerm.width / 2), this.player.y - (nearestTerm.y + nearestTerm.height / 2));
        const dNoc = this.getDistanceToNOCDesk();
        targetSt = dPort < dNoc ? nearestTerm : this.nocDesk;
      }
      if (targetSt) {
        const tScreen = cam.toScreen(targetSt.x + targetSt.width / 2, targetSt.y + targetSt.height / 2);
        ctx.save();
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([14, 10]);
        ctx.lineDashOffset = -time * 55;
        ctx.shadowColor = '#22c55e';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(playerScreen.x, playerScreen.y);
        ctx.lineTo(tScreen.x, tScreen.y);
        ctx.stroke();
        ctx.font = 'bold 11px "Orbitron", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#22c55e';
        ctx.fillText(`⌨️ HOLD [E] 10s HERE TO EXECUTE CORRUPT_SYS.EXE`, tScreen.x, tScreen.y - 68);
        ctx.restore();
      }
    }

    // 1b. If player has the Boss Restraint Rope in hand, draw animated guide line to Boss!
    if (activeBoss?.isAlive && this.activeCable instanceof RestraintRope && !(this.activeCable instanceof RackRestraintRope)) {
      const bossScreen = cam.toScreen(activeBoss.x, activeBoss.y);
      ctx.save();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.setLineDash([14, 10]);
      ctx.lineDashOffset = -time * 50;
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(playerScreen.x, playerScreen.y);
      ctx.lineTo(bossScreen.x, bossScreen.y);
      ctx.stroke();

      // Pulsing floor halo around boss
      const haloRadius = activeBoss.radius + 20 + Math.sin(time * 5) * 8;
      ctx.fillStyle = 'rgba(245, 158, 11, 0.15)';
      ctx.beginPath();
      ctx.arc(bossScreen.x, bossScreen.y, haloRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([]);
      ctx.stroke();

      ctx.font = 'bold 11px "Orbitron", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f59e0b';
      ctx.shadowBlur = 8;
      ctx.fillText(`🪢 CIRCLE ${activeBoss.name} TO COIL ROPE [${activeBoss.completedWraps}/${activeBoss.maxWraps}]`, bossScreen.x, bossScreen.y - haloRadius - 6);
      ctx.restore();
    }

    // 2. Mission Guide Line & Pulsing Floor Pad to South Supplies Closet (Only source for rope, firewall & extinguisher!)
    if (this.suppliesCloset) {
      const closetCenterX = this.suppliesCloset.x + this.suppliesCloset.width / 2;
      const closetCenterY = this.suppliesCloset.y + this.suppliesCloset.height / 2;
      const closetScreen = cam.toScreen(closetCenterX, closetCenterY);

      let needsGear = false;
      let gearName = 'DEFCON SUPPLIES';
      let gearColor = '#38bdf8';
      if (activeBoss?.isAlive && activeBoss instanceof BugBoss && !(this.activeCable instanceof RestraintRope)) {
        needsGear = true;
        gearName = 'HEAVY ROPE';
        gearColor = '#f59e0b';
      } else if (activeBoss?.isAlive && activeBoss instanceof CorruptedFileBoss && activeBoss.phase === 'ROPE_WRAP' && (!(this.activeCable instanceof RestraintRope) || this.activeCable instanceof RackRestraintRope)) {
        needsGear = true;
        gearName = 'HEAVY ROPE';
        gearColor = '#22c55e';
      } else if (activeBoss?.isAlive && activeBoss instanceof TrojanHorseBoss && (this.firewallCharges || 0) <= 0) {
        needsGear = true;
        gearName = 'FIREWALL EMITTER';
        gearColor = '#ef4444';
      } else if (activeBoss?.isAlive && activeBoss instanceof ThermalGolemBoss && !this.hasFireExtinguisher) {
        needsGear = true;
        gearName = 'FIRE EXTINGUISHER';
        gearColor = '#ff5500';
      } else if (hasFireFaults) {
        needsGear = true;
        gearName = 'FIRE EXTINGUISHER';
        gearColor = '#ff5500';
      } else if (hasCorruptedFileFault && !(this.activeCable instanceof RackRestraintRope) && !activeBoss?.isAlive) {
        needsGear = true;
        gearName = 'HEAVY EXECUTION ROPE';
        gearColor = '#22c55e';
      } else if (activeBoss?.isAlive && !(activeBoss instanceof CorruptedFileBoss) && !(activeBoss instanceof TrojanHorseBoss) && !(activeBoss instanceof GlitchedSpriteBoss) && !(activeBoss instanceof ThermalGolemBoss) && !(this.activeCable instanceof ContainmentWire)) {
        needsGear = true;
        gearName = activeBoss.restraintName || 'GEAR';
        gearColor = activeBoss.restraintColor || '#00ff9d';
      }

      if (needsGear) {
        ctx.save();
        ctx.strokeStyle = gearColor;
        ctx.lineWidth = 3.5;
        ctx.setLineDash([16, 10]);
        ctx.lineDashOffset = -time * 55;
        ctx.shadowColor = gearColor;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(playerScreen.x, playerScreen.y);
        ctx.lineTo(closetScreen.x, closetScreen.y);
        ctx.stroke();

        const haloR = 90 + Math.sin(time * 4) * 10;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.beginPath();
        ctx.arc(closetScreen.x, closetScreen.y, haloR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = gearColor;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([]);
        ctx.stroke();

        const grad = ctx.createLinearGradient(closetScreen.x, closetScreen.y - 140, closetScreen.x, closetScreen.y);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0.35)');
        ctx.fillStyle = grad;
        ctx.fillRect(closetScreen.x - 35, closetScreen.y - 140, 70, 140);

        ctx.font = 'bold 12px "Orbitron", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = gearColor;
        ctx.shadowBlur = 8;
        ctx.fillText(`📦 SOUTH SUPPLIES CLOSET [${gearName}]`, closetScreen.x, closetScreen.y - 148);
        ctx.restore();
      }
    }
  }

  renderDefconHUDNavigator(ctx, cam) {
    const activeBoss = this.activeBoss || this.bugBoss;
    const hasFireFaults = !this.hasFireExtinguisher && this.racks.some(r => r.isFailing && !r.isDestroyed && r.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT);
    const hasCorruptedFileFault = this.racks.some(r => r.isFailing && !r.isDestroyed && r.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE);
    if (!activeBoss?.isAlive && !hasFireFaults && !hasCorruptedFileFault) return;

    const dirArrow = (tx, ty) => {
      const dy = ty - this.player.y;
      const dx = tx - this.player.x;
      return Math.abs(dy) > Math.abs(dx) ? (dy > 0 ? '▼' : '▲') : (dx > 0 ? '▶' : '◀');
    };

    const items = [];
    if (activeBoss?.isAlive && activeBoss instanceof CorruptedFileBoss) {
      if (activeBoss.phase === 'TERMINAL_HOLD') {
        const d = this.getDistanceToNOCDesk();
        const arr = dirArrow(this.nocDesk.x + this.nocDesk.width / 2, this.nocDesk.y + this.nocDesk.height / 2);
        items.push({ text: `🙂 PHASE 1: HOLD [E] 10s AT TERMINAL [${arr} ${Math.round(d / 32)}m]`, color: '#22c55e' });
      } else if (activeBoss.phase === 'ADMIN_PIN_SCAN') {
        items.push({ text: `🔑 PHASE 2: SCAN HIGHLIGHTED ADMIN SERVERS (${activeBoss.scannedAdminRackIds.size}/${activeBoss.adminTargetRackIds.size || 5})`, color: '#00f3ff' });
      } else if (this.activeCable instanceof RestraintRope && !(this.activeCable instanceof RackRestraintRope)) {
        const d = Math.hypot(this.player.x - activeBoss.x, this.player.y - activeBoss.y);
        items.push({ text: `🪢 PHASE 3: CIRCLE CORRUPTED FILE [${dirArrow(activeBoss.x, activeBoss.y)} ${Math.round(d / 32)}m] (${activeBoss.completedWraps}/${activeBoss.maxWraps})`, color: '#22c55e' });
      } else if (this.suppliesCloset) {
        const cx = this.suppliesCloset.x + this.suppliesCloset.width / 2;
        const cy = this.suppliesCloset.y + this.suppliesCloset.height / 2;
        const d = Math.hypot(this.player.x - cx, this.player.y - cy);
        items.push({ text: `🪢 PHASE 3: GET HEAVY ROPE AT SUPPLIES CLOSET [${dirArrow(cx, cy)} ${Math.round(d / 32)}m]`, color: '#22c55e' });
      }
    } else if (activeBoss?.isAlive && activeBoss instanceof TrojanHorseBoss) {
      if ((this.firewallCharges || 0) > 0) {
        items.push({ text: `🔥 PRESS [R] TO DEPLOY FIREWALL BEFORE TROJAN CHARGE (${this.firewallCharges} READY | ${activeBoss.hitsTaken}/${activeBoss.hitsRequired} BLOCKS)`, color: '#ef4444' });
      } else if (this.suppliesCloset) {
        const cx = this.suppliesCloset.x + this.suppliesCloset.width / 2;
        const cy = this.suppliesCloset.y + this.suppliesCloset.height / 2;
        const d = Math.hypot(this.player.x - cx, this.player.y - cy);
        const cdStr = this.firewallCooldown > 0 ? ` (${Math.ceil(this.firewallCooldown)}s CD)` : '';
        items.push({ text: `🔥 GET FIREWALL AT SUPPLIES CLOSET [${dirArrow(cx, cy)} ${Math.round(d / 32)}m]${cdStr}`, color: '#ef4444' });
      }
    } else if (this.activeCable instanceof RackRestraintRope && this.activeCable.rackTarget) {
      const r = this.activeCable.rackTarget;
      const d = Math.hypot(this.player.x - (r.x + r.width / 2), this.player.y - (r.y + r.height / 2));
      items.push({ text: `🪢 CIRCLE ${r.id} 360° TO EXECUTE CORRUPTED FILE [${dirArrow(r.x + r.width / 2, r.y + r.height / 2)} ${Math.round(d / 32)}m]`, color: '#22c55e' });
    } else if (activeBoss?.isAlive && this.activeCable instanceof RestraintRope) {
      const d = Math.hypot(this.player.x - activeBoss.x, this.player.y - activeBoss.y);
      items.push({ text: `👾 ${activeBoss.name} [${dirArrow(activeBoss.x, activeBoss.y)} ${Math.round(d / 32)}m] (WRAP COILS)`, color: '#f59e0b' });
    } else if (this.suppliesCloset) {
      let needsGear = (activeBoss?.isAlive && activeBoss instanceof BugBoss && !(this.activeCable instanceof RestraintRope)) ||
        (activeBoss?.isAlive && activeBoss instanceof ThermalGolemBoss && !this.hasFireExtinguisher) ||
        hasFireFaults ||
        (hasCorruptedFileFault && !(this.activeCable instanceof RackRestraintRope)) ||
        (activeBoss?.isAlive && !(activeBoss instanceof GlitchedSpriteBoss) && !(this.activeCable instanceof ContainmentWire));
      if (needsGear) {
        const closetCenterX = this.suppliesCloset.x + this.suppliesCloset.width / 2;
        const closetCenterY = this.suppliesCloset.y + this.suppliesCloset.height / 2;
        const d = Math.hypot(this.player.x - closetCenterX, this.player.y - closetCenterY);
        const gearText = (hasFireFaults || (activeBoss instanceof ThermalGolemBoss)) ? 'FIRE EXTINGUISHER' : (hasCorruptedFileFault ? 'HEAVY EXECUTION ROPE' : (activeBoss instanceof BugBoss ? 'HEAVY ROPE' : 'DEFCON GEAR'));
        const gearColor = (hasFireFaults || (activeBoss instanceof ThermalGolemBoss)) ? '#ff5500' : (hasCorruptedFileFault ? '#22c55e' : '#38bdf8');
        items.push({ text: `📦 SOUTH SUPPLIES CLOSET [${dirArrow(closetCenterX, closetCenterY)} ${Math.round(d / 32)}m] (${gearText})`, color: gearColor });
      }
    }

    if (items.length === 0) return;

    ctx.save();
    const hudY = this.viewportHeight - 50;
    const centerX = this.viewportWidth / 2;
    const bannerText = items.map(i => i.text).join('   |   ');

    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    const textWidth = ctx.measureText(bannerText).width;
    const boxW = textWidth + 36;
    const boxH = 26;

    ctx.fillStyle = 'rgba(6, 8, 14, 0.88)';
    ctx.strokeStyle = items[0].color || '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.shadowColor = items[0].color || 'rgba(56, 189, 248, 0.5)';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.roundRect(centerX - boxW / 2, hudY - boxH / 2, boxW, boxH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(bannerText, centerX, hudY);
    ctx.restore();
  }

  renderFloorGrid(ctx, cam) {
    if (!this.floorPattern) {
      this.floorPattern = this.createFloorPattern();
    }

    if (this.floorPattern) {
      const patternSize = CONFIG.WORLD.TILE_SIZE * 2; // 128
      const left = cam.x - cam.viewportWidth / 2;
      const top = cam.y - cam.viewportHeight / 2;
      const offsetX = -((left % patternSize) + patternSize) % patternSize;
      const offsetY = -((top % patternSize) + patternSize) % patternSize;

      const topLeft = cam.toScreen(0, 0);
      ctx.save();
      // Clip floor tiles strictly to the facility world boundary
      ctx.beginPath();
      ctx.rect(topLeft.x, topLeft.y, CONFIG.WORLD.WIDTH, CONFIG.WORLD.HEIGHT);
      ctx.clip();

      ctx.translate(offsetX, offsetY);
      ctx.fillStyle = this.floorPattern;
      ctx.fillRect(-patternSize, -patternSize, this.viewportWidth + patternSize * 2, this.viewportHeight + patternSize * 2);
      ctx.restore();
    } else {
      const tileSize = CONFIG.WORLD.TILE_SIZE;
      const startCol = Math.max(0, Math.floor((cam.x - cam.viewportWidth / 2) / tileSize));
      const endCol = Math.min(CONFIG.WORLD.WIDTH / tileSize, Math.ceil((cam.x + cam.viewportWidth / 2) / tileSize));
      const startRow = Math.max(0, Math.floor((cam.y - cam.viewportHeight / 2) / tileSize));
      const endRow = Math.min(CONFIG.WORLD.HEIGHT / tileSize, Math.ceil((cam.y + cam.viewportHeight / 2) / tileSize));

      for (let c = startCol; c < endCol; c++) {
        for (let r = startRow; r < endRow; r++) {
          const worldX = c * tileSize;
          const worldY = r * tileSize;
          const screenPos = cam.toScreen(worldX, worldY);

          ctx.fillStyle = (c + r) % 2 === 0 ? CONFIG.COLORS.BG_TILE_LIGHT : CONFIG.COLORS.BG_TILE_DARK;
          ctx.fillRect(screenPos.x, screenPos.y, tileSize, tileSize);

          ctx.strokeStyle = CONFIG.COLORS.GRID_LINE;
          ctx.lineWidth = 1;
          ctx.strokeRect(screenPos.x, screenPos.y, tileSize, tileSize);
        }
      }
    }
  }

  renderRack(ctx, cam, rack, isNearest) {
    const pos = cam.toScreen(rack.x, rack.y);
    let isTarget = false;
    for (const cable of this.getAllActiveCables()) {
      if (cable instanceof MultiHopCable) {
        if (cable.getCurrentTargetRack()?.id === rack.id) {
          isTarget = true;
          break;
        }
      } else if (!(cable instanceof ContainmentWire) && cable.targetRack?.id === rack.id) {
        isTarget = true;
        break;
      }
    }

    const isAuthError = rack.isFailing && rack.error?.type === CONFIG.ERRORS.AUTH_LOCKOUT;
    const isChainError = rack.isFailing && rack.error?.type === CONFIG.ERRORS.MULTI_CABLE_CHAIN;
    const isRebootError = rack.isFailing && rack.error?.type === CONFIG.ERRORS.HARD_REBOOT;
    const isCoolantError = rack.isFailing && rack.error?.type === CONFIG.ERRORS.COOLANT_LEAK;
    const isGlitchError = rack.isFailing && rack.error?.type === CONFIG.ERRORS.PHANTOM_GLITCH;
    const isWormError = rack.isFailing && rack.error?.type === CONFIG.ERRORS.NETWORK_WORM;
    const isCorruptedFileError = rack.isFailing && rack.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE;
    const isDecoy = Boolean(rack.isDecoy);

    const activeBossForAdmin = this.activeBoss || this.bugBoss;
    const isAdminPinTarget = Boolean(
      activeBossForAdmin &&
      activeBossForAdmin.isAlive &&
      activeBossForAdmin instanceof CorruptedFileBoss &&
      activeBossForAdmin.phase === 'ADMIN_PIN_SCAN' &&
      activeBossForAdmin.adminTargetRackIds.has(rack.id) &&
      !activeBossForAdmin.scannedAdminRackIds.has(rack.id)
    );

    // Exploded / Destroyed Server Rack Visuals
    if (rack.isDestroyed) {
      // Scorched Shadow & Charred Body
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(pos.x + 4, pos.y + 4, rack.width, rack.height);

      ctx.fillStyle = '#160808';
      ctx.fillRect(pos.x, pos.y, rack.width, rack.height);
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 2;
      ctx.strokeRect(pos.x, pos.y, rack.width, rack.height);

      // Cracked charred interior units
      const unitHeight = 14;
      for (let uY = pos.y + 6; uY < pos.y + rack.height - 6; uY += unitHeight) {
        ctx.fillStyle = '#0a0303';
        ctx.fillRect(pos.x + 4, uY, rack.width - 8, unitHeight - 2);

        // Dead red socket
        ctx.fillStyle = '#260404';
        ctx.fillRect(pos.x + 8, uY + 4, 4, 4);
      }

      // Crossed hazard indicator
      ctx.strokeStyle = '#ff2a55';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pos.x + 8, pos.y + 8);
      ctx.lineTo(pos.x + rack.width - 8, pos.y + rack.height - 8);
      ctx.moveTo(pos.x + rack.width - 8, pos.y + 8);
      ctx.lineTo(pos.x + 8, pos.y + rack.height - 8);
      ctx.stroke();

      // Label
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.fillStyle = '#ff2a55';
      ctx.textAlign = 'center';
      ctx.fillText(`${rack.id} 💥`, pos.x + rack.width / 2, pos.y - 4);
      return;
    }

    // Normal or Failing Server Rack Visuals (Targets only glow green when holding active cable)
    const activeBoss = this.activeBoss || this.bugBoss;
    const isBossHost = (rack.isBossHost || rack === this.bossHostRack) && activeBoss?.isAlive;
    if (isBossHost) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(pos.x + rack.width / 2, pos.y + rack.height / 2, rack.height * 0.8, 0, Math.PI * 2);
      ctx.strokeStyle = activeBoss.restraintColor || 'rgba(0, 255, 157, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.restore();
    } else if (isAdminPinTarget) {
      const pulseR = rack.height * 0.78 + Math.sin(performance.now() * 0.008) * 5;
      ctx.save();
      ctx.beginPath();
      ctx.arc(pos.x + rack.width / 2, pos.y + rack.height / 2, pulseR, 0, Math.PI * 2);
      ctx.strokeStyle = '#00f3ff';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.restore();
    } else if (isCorruptedFileError) {
      const pulseR = rack.height * 0.76 + Math.sin(performance.now() * 0.01) * 4;
      ctx.save();
      ctx.beginPath();
      ctx.arc(pos.x + rack.width / 2, pos.y + rack.height / 2, pulseR, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.restore();
    } else if (isTarget) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(pos.x + rack.width / 2, pos.y + rack.height / 2, rack.height * 0.75, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 255, 157, 0.7)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.restore();
    }

    // Ice Slick Puddle under Coolant Leak Racks
    if (isCoolantError) {
      ctx.fillStyle = 'rgba(0, 243, 255, 0.22)';
      ctx.fillRect(pos.x - 6, pos.y + rack.height - 4, rack.width + 12, 14);
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(pos.x + 4, pos.y + 4, rack.width, rack.height);

    ctx.fillStyle = isDecoy ? '#180e29' : (isCorruptedFileError ? '#061f12' : (rack.isUpgraded ? '#111c33' : CONFIG.COLORS.RACK_OK));
    ctx.fillRect(pos.x, pos.y, rack.width, rack.height);

    if (isBossHost) {
      ctx.strokeStyle = activeBoss.restraintColor || '#00ff9d';
      ctx.lineWidth = 2.5;
    } else if (isAdminPinTarget) {
      ctx.strokeStyle = '#00f3ff';
      ctx.lineWidth = 3;
    } else if (isTarget) {
      ctx.strokeStyle = CONFIG.COLORS.TARGET_BEACON;
      ctx.lineWidth = 2.5;
    } else if (isCorruptedFileError) {
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2.5;
    } else if (isAuthError) {
      ctx.strokeStyle = CONFIG.COLORS.CONSOLE_AMBER;
      ctx.lineWidth = 2;
    } else if (isChainError) {
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 2;
    } else if (isRebootError || isCoolantError) {
      ctx.strokeStyle = '#00f3ff';
      ctx.lineWidth = 2;
    } else if (isGlitchError || isDecoy) {
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
    } else if (isWormError) {
      ctx.strokeStyle = '#ff0055';
      ctx.lineWidth = 2;
    } else if (rack.isFailing) {
      ctx.strokeStyle = CONFIG.COLORS.RACK_LED_RED;
      ctx.lineWidth = 2;
    } else if (rack.isUpgraded) {
      ctx.strokeStyle = isNearest ? '#fde047' : '#fbbf24';
      ctx.lineWidth = 1.8;
    } else {
      ctx.strokeStyle = isNearest ? CONFIG.COLORS.PLAYER : CONFIG.COLORS.RACK_OK_BORDER;
      ctx.lineWidth = 1;
    }
    ctx.strokeRect(pos.x, pos.y, rack.width, rack.height);

    const unitHeight = 14;
    let bladeIdx = 0;
    for (let uY = pos.y + 6; uY < pos.y + rack.height - 6; uY += unitHeight) {
      ctx.fillStyle = isDecoy ? '#261238' : (rack.isUpgraded ? '#172542' : '#0f172a');
      ctx.fillRect(pos.x + 4, uY, rack.width - 8, unitHeight - 2);

      let ledColor = CONFIG.COLORS.RACK_LED_GREEN;
      if (rack.isFailing) {
        if (isCorruptedFileError) {
          ledColor = (Math.floor(rack.alertTimer * 8) % 2 === 0) ? '#22c55e' : '#052e16';
        } else if (isAuthError) {
          ledColor = (Math.floor(rack.alertTimer * 5) % 2 === 0) ? CONFIG.COLORS.CONSOLE_AMBER : '#523803';
        } else if (isChainError) {
          ledColor = (Math.floor(rack.alertTimer * 5) % 2 === 0) ? '#e879f9' : '#4a044e';
        } else if (isRebootError || isCoolantError) {
          ledColor = (Math.floor(rack.alertTimer * 6) % 2 === 0) ? '#00f3ff' : '#083344';
        } else if (isGlitchError) {
          ledColor = (Math.floor(rack.alertTimer * 6) % 2 === 0) ? '#c084fc' : '#3b0764';
        } else if (isWormError) {
          ledColor = (Math.floor(rack.alertTimer * 6) % 2 === 0) ? '#ff0055' : '#4a044e';
        } else {
          ledColor = (Math.floor(rack.alertTimer * 6) % 2 === 0) ? CONFIG.COLORS.RACK_LED_RED : '#550e1d';
        }
      } else if (isAdminPinTarget) {
        ledColor = (Math.floor(performance.now() * 0.008) % 2 === 0) ? '#00f3ff' : '#22c55e';
      } else if (isDecoy) {
        ledColor = (Math.floor(this.incidentTimer * 5) % 2 === 0) ? '#c084fc' : '#2e1065';
      } else if (isTarget) {
        ledColor = (Math.floor(this.incidentTimer * 6) % 2 === 0) ? '#00ff9d' : '#044e2e';
      } else if (rack.isUpgraded) {
        const upgColors = ['#fbbf24', '#00f3ff', '#c084fc'];
        ledColor = upgColors[(bladeIdx + Math.floor(this.gameTime * 2)) % upgColors.length];
      }

      ctx.fillStyle = ledColor;
      ctx.fillRect(pos.x + 8, uY + 4, 4, 4);

      if (rack.isUpgraded && !rack.isFailing && !isTarget && !isDecoy) {
        ctx.fillStyle = (bladeIdx % 2 === 0) ? '#fbbf24' : '#c084fc';
        ctx.fillRect(pos.x + rack.width - 16, uY + 4, 3, 3);
        ctx.fillStyle = (bladeIdx % 2 === 0) ? '#00f3ff' : '#fbbf24';
        ctx.fillRect(pos.x + rack.width - 10, uY + 4, 3, 3);
      } else {
        ctx.fillStyle = isTarget ? '#00ff9d' : (isCorruptedFileError ? '#4ade80' : (isDecoy ? '#c084fc' : '#38bdf8'));
        ctx.fillRect(pos.x + rack.width - 16, uY + 4, 3, 3);
        ctx.fillRect(pos.x + rack.width - 10, uY + 4, 3, 3);
      }
      bladeIdx++;
    }

    // 45s (or 60s Gold NetOps / 60s Corrupted File / 90s Chain / 30s Bug + 5s Upgraded) Overheat Countdown Bar (if failing)
    if (rack.isFailing) {
      const maxTime = rack.getMaxErrorTime ? rack.getMaxErrorTime(this) : (CONFIG.ERRORS.CRITICAL_FAIL_TIME ?? 45.0);
      const progress = (rack.error?.type === CONFIG.ERRORS.SERVER_BUG && typeof rack.error?.bugTimer === 'number')
        ? Math.min(1.0, Math.max(0, 1 - rack.error.bugTimer / maxTime))
        : Math.min(1.0, rack.failDuration / maxTime);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.fillRect(pos.x + 4, pos.y + rack.height - 8, rack.width - 8, 4);
      let barColor = '#ffaa00';
      if (progress > 0.7) barColor = '#ff2a55';
      else if (isCorruptedFileError) barColor = '#22c55e';
      else if (isChainError) barColor = '#e879f9';
      else if (isRebootError || isCoolantError) barColor = '#00f3ff';
      else if (isGlitchError) barColor = '#c084fc';
      else if (isWormError) barColor = '#ff0055';
      ctx.fillStyle = barColor;
      ctx.fillRect(pos.x + 4, pos.y + rack.height - 8, (rack.width - 8) * (1 - progress), 4);
    }

    // Hold-to-Reboot Live Recharge Meter
    if (this.rebootingRack === rack && this.rebootHoldTime > 0) {
      const req = (this.activeSynergies?.netops >= 2) ? 3.0 : (CONFIG.ERRORS.REBOOT_HOLD_TIME ?? 5.0);
      const p = Math.min(1.0, this.rebootHoldTime / req);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
      ctx.fillRect(pos.x - 4, pos.y - 18, rack.width + 8, 8);
      ctx.fillStyle = '#00f3ff';
      ctx.fillRect(pos.x - 4, pos.y - 18, (rack.width + 8) * p, 8);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(pos.x - 4, pos.y - 18, rack.width + 8, 8);
    }

    // Coolant Valve Sealing Live Meter
    if (this.coolingRack === rack && (this.coolantHoldTime || 0) > 0) {
      const p = Math.min(1.0, this.coolantHoldTime / 3.5);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
      ctx.fillRect(pos.x - 4, pos.y - 18, rack.width + 8, 8);
      ctx.fillStyle = '#00f3ff';
      ctx.fillRect(pos.x - 4, pos.y - 18, (rack.width + 8) * p, 8);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(pos.x - 4, pos.y - 18, rack.width + 8, 8);
    }

    // Network Worm Purging Live Meter
    if (this.wormRack === rack && (this.wormHoldTime || 0) > 0) {
      const p = Math.min(1.0, this.wormHoldTime / 2.5);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
      ctx.fillRect(pos.x - 4, pos.y - 18, rack.width + 8, 8);
      ctx.fillStyle = '#ff0055';
      ctx.fillRect(pos.x - 4, pos.y - 18, (rack.width + 8) * p, 8);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(pos.x - 4, pos.y - 18, rack.width + 8, 8);
    }

    // Bug Shake Out Live Meter
    if (this.shakingRack === rack && (this.shakeHoldTime || 0) > 0) {
      const p = Math.min(1.0, this.shakeHoldTime / 1.5);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
      ctx.fillRect(pos.x - 4, pos.y - 18, rack.width + 8, 8);
      ctx.fillStyle = '#ffaa00';
      ctx.fillRect(pos.x - 4, pos.y - 18, (rack.width + 8) * p, 8);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(pos.x - 4, pos.y - 18, rack.width + 8, 8);
    }

    // Virus Disinfect Live Meter
    if (this.disinfectingRack === rack && (this.disinfectHoldTime || 0) > 0) {
      const p = Math.min(1.0, this.disinfectHoldTime / 2.5);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
      ctx.fillRect(pos.x - 4, pos.y - 18, rack.width + 8, 8);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(pos.x - 4, pos.y - 18, (rack.width + 8) * p, 8);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(pos.x - 4, pos.y - 18, rack.width + 8, 8);
    }

    // Fire Extinguishing Live Meter
    if (this.extinguishingRack === rack && (this.extinguishHoldTime || 0) > 0) {
      const p = Math.min(1.0, this.extinguishHoldTime / 2.0);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
      ctx.fillRect(pos.x - 4, pos.y - 18, rack.width + 8, 8);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(pos.x - 4, pos.y - 18, (rack.width + 8) * p, 8);
      ctx.strokeStyle = '#ff5500';
      ctx.lineWidth = 1;
      ctx.strokeRect(pos.x - 4, pos.y - 18, rack.width + 8, 8);
    }

    // 15-Second Continuous Server Upgrade Live Meter
    if (this.upgradingRack === rack && (this.upgradeHoldTime || 0) > 0) {
      const req = CONFIG.RACKS.UPGRADE_HOLD_TIME ?? 15.0;
      const p = Math.min(1.0, this.upgradeHoldTime / req);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.fillRect(pos.x - 6, pos.y - 20, rack.width + 12, 9);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(pos.x - 6, pos.y - 20, (rack.width + 12) * p, 9);
      ctx.strokeStyle = '#00f3ff';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(pos.x - 6, pos.y - 20, rack.width + 12, 9);
    }

    // Rack ID & Countdown Timer label
    ctx.font = '600 9px "JetBrains Mono", monospace';
    if (rack.isFailing) {
      let lblColor = isTarget ? CONFIG.COLORS.TARGET_BEACON : '#ff2a55';
      if (rack.isShutdown) {
        lblColor = '#00f3ff';
        ctx.fillStyle = lblColor;
        ctx.textAlign = 'center';
        let actTag = 'OFFLINE';
        if (rack.error?.type === CONFIG.ERRORS.RESTART_REQUIRED) actTag = 'REBOOT [E]';
        else if (rack.error?.type === CONFIG.ERRORS.SERVER_BUG) actTag = 'SHAKE [E]';
        else if (rack.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT) actTag = 'EXTINGUISH [E]';
        else if (rack.error?.type === CONFIG.ERRORS.SERVER_SMALL_VIRUS) actTag = 'DISINFECT [E]';
        ctx.fillText(`${rack.id} [${actTag}]`, pos.x + rack.width / 2, pos.y - 4);
      } else {
        const maxFailTime = rack.getMaxErrorTime ? rack.getMaxErrorTime(this) : (CONFIG.ERRORS.CRITICAL_FAIL_TIME ?? 45.0);
        const timeLeft = (rack.error?.type === CONFIG.ERRORS.SERVER_BUG && typeof rack.error?.bugTimer === 'number')
          ? Math.max(0, Math.ceil(rack.error.bugTimer))
          : (rack.error?.type === CONFIG.ERRORS.SERVER_SMALL_VIRUS && typeof rack.error?.virusTimer === 'number')
            ? Math.max(0, Math.ceil(rack.error.virusTimer))
            : Math.max(0, Math.ceil(maxFailTime - rack.failDuration));
        let tag = '';
        if (isTarget) {
          tag = ' TARGET';
          lblColor = CONFIG.COLORS.TARGET_BEACON;
        } else if (isCorruptedFileError) { lblColor = '#22c55e'; tag = ' FILE'; }
        else if (rack.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT) { lblColor = '#ff5500'; tag = ' FIRE'; }
        else if (isChainError) { lblColor = '#e879f9'; tag = ' BUS'; }
        else if (isRebootError) { lblColor = '#00f3ff'; tag = ' REBOOT'; }
        else if (isCoolantError) { lblColor = '#00f3ff'; tag = ' CRYO'; }
        else if (isGlitchError) { lblColor = '#c084fc'; tag = ' GLITCH'; }
        else if (isWormError) { lblColor = '#ff0055'; tag = ' WORM'; }
        else if (rack.error?.type === CONFIG.ERRORS.SERVER_BUG) { lblColor = '#ffaa00'; tag = ' BUG'; }
        else if (rack.error?.type === CONFIG.ERRORS.SERVER_SMALL_VIRUS) { lblColor = '#10b981'; tag = ' VIRUS'; }
        ctx.fillStyle = lblColor;
        ctx.textAlign = 'center';
        ctx.fillText(`${rack.id}${rack.isUpgraded ? '★' : ''} [${timeLeft}s!${tag}]`, pos.x + rack.width / 2, pos.y - 4);
      }

      // Smaller on-screen directional alert arrow pointing down at this failing rack
      const bob = Math.sin(performance.now() * 0.008 + rack.id.charCodeAt(0)) * 3;
      const arrowX = pos.x + rack.width / 2;
      const arrowY = pos.y - 24 + bob;

      ctx.save();
      ctx.translate(arrowX, arrowY);
      ctx.rotate(Math.PI / 2); // Point straight DOWN at the rack!
      ctx.scale(0.55, 0.55); // Smaller than the offscreen indicator arrow

      ctx.fillStyle = lblColor;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(-8, -10);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-8, 10);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.strokeStyle = lblColor;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.restore();
    } else if (isAdminPinTarget) {
      ctx.fillStyle = '#00f3ff';
      ctx.textAlign = 'center';
      ctx.fillText(`🔑 ${rack.id} [ADMIN PIN]`, pos.x + rack.width / 2, pos.y - 4);
      const bob = Math.sin(performance.now() * 0.01) * 3;
      ctx.save();
      ctx.translate(pos.x + rack.width / 2, pos.y - 24 + bob);
      ctx.rotate(Math.PI / 2);
      ctx.scale(0.55, 0.55);
      ctx.fillStyle = '#00f3ff';
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(-8, -10);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-8, 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (isDecoy) {
      ctx.fillStyle = '#c084fc';
      ctx.textAlign = 'center';
      ctx.fillText(`${rack.id} [DECOY]`, pos.x + rack.width / 2, pos.y - 4);
    } else if (rack.isUpgraded) {
      ctx.fillStyle = isTarget ? '#00ff9d' : '#fbbf24';
      ctx.textAlign = 'center';
      ctx.fillText(`${rack.id} ★`, pos.x + rack.width / 2, pos.y - 4);
    } else {
      ctx.fillStyle = isTarget ? '#00ff9d' : '#64748b';
      ctx.textAlign = 'center';
      ctx.fillText(rack.id, pos.x + rack.width / 2, pos.y - 4);
    }
  }

  renderRackInteractionPrompt(ctx, cam, rack) {
    let label = null;
    let badgeColor = CONFIG.COLORS.PLAYER;

    // Boss host rack containment wire prompt
    const activeBoss = this.activeBoss || this.bugBoss;
    const isAdminPinTarget = Boolean(
      activeBoss && activeBoss.isAlive && activeBoss instanceof CorruptedFileBoss &&
      activeBoss.phase === 'ADMIN_PIN_SCAN' &&
      activeBoss.adminTargetRackIds.has(rack.id) &&
      !activeBoss.scannedAdminRackIds.has(rack.id)
    );
    const carriedCables = this.getAllActiveCables();

    if (activeBoss && activeBoss.isAlive && (rack.isBossHost || rack === this.bossHostRack) && carriedCables.length === 0) {
      if (activeBoss instanceof BugBoss) {
        label = `⚠️ EMERGENCE POINT ➔ GET ROPE AT SUPPLIES CLOSET`;
        badgeColor = '#f59e0b';
      } else if (activeBoss instanceof CorruptedFileBoss) {
        if (activeBoss.phase === 'TERMINAL_HOLD') {
          label = `🙂 PHASE 1: HOLD [E] 10s AT TERMINAL`;
        } else if (activeBoss.phase === 'ADMIN_PIN_SCAN') {
          label = `🔑 PHASE 2: SCAN 5 HIGHLIGHTED SERVERS (${activeBoss.scannedAdminRackIds.size}/5)`;
        } else {
          label = `🪢 PHASE 3: GET HEAVY ROPE AT SUPPLIES CLOSET & WRAP 3x`;
        }
        badgeColor = '#22c55e';
      } else if (activeBoss instanceof TrojanHorseBoss) {
        label = `🐴 TROJAN BREACH ➔ GET FIREWALL AT SUPPLIES CLOSET & PRESS [R]`;
        badgeColor = '#ef4444';
      } else if (activeBoss instanceof ThermalGolemBoss) {
        label = `⚠️ EMERGENCE POINT ➔ GET EXTINGUISHER AT SUPPLIES CLOSET`;
        badgeColor = '#ff5500';
      } else {
        label = `[E] GRAB ${activeBoss.restraintName?.toUpperCase() || 'CONTAINMENT WIRE'}`;
        badgeColor = activeBoss.restraintColor || '#00ff9d';
      }
    } else if (rack.isDestroyed) {
      const cost = CONFIG.ERRORS.REPLACEMENT_COST ?? 1000;
      if (this.credits >= cost) {
        label = `[E] INSTALL REPLACEMENT CHASSIS (${cost} ⚡)`;
        badgeColor = '#00ff9d';
      } else {
        label = `💥 DESTROYED (NEED ${cost} ⚡ TO REPLACE)`;
        badgeColor = '#ff2a55';
      }
    } else if (carriedCables.length > 0) {
      let matchedTargetLabel = null;
      for (const cable of carriedCables) {
        if (cable instanceof MultiHopCable) {
          const target = cable.getCurrentTargetRack();
          if (target && target.id === rack.id) {
            matchedTargetLabel = `[E] PLUG IN HOP (${cable.currentHopIndex}/${cable.hops.length - 1})`;
            badgeColor = '#00ff9d';
            break;
          }
        } else if (cable instanceof PatchCable) {
          if (cable.targetRack?.id === rack.id) {
            matchedTargetLabel = `[E] PLUG IN CABLE`;
            badgeColor = '#00ff9d';
            break;
          }
        }
      }

      if (matchedTargetLabel) {
        label = matchedTargetLabel;
      } else if (this.activeCable instanceof RackRestraintRope) {
        if (rack.isFailing && rack.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE) {
          label = `🪢 CIRCLE ${rack.id} 360° TO EXECUTE CORRUPTED FILE!`;
          badgeColor = '#22c55e';
        } else {
          label = `🪢 CARRYING HEAVY ROPE (-30% SPD) | [Q] DROP`;
          badgeColor = '#f59e0b';
        }
      } else if (activeBoss?.isAlive && (this.activeCable instanceof ContainmentWire)) {
        if (rack.id === this.activeCable.sourceRack?.id) {
          label = `[E] DROP / REEL IN ${activeBoss.restraintName?.toUpperCase() || 'ROPE'}`;
          badgeColor = '#8899ac';
        } else {
          label = `WRAP ${activeBoss.restraintName?.toUpperCase() || 'ROPE'} AROUND ${activeBoss.name?.toUpperCase() || 'BOSS'}!`;
          badgeColor = activeBoss.restraintColor || '#f59e0b';
        }
      } else {
        const isWireFault = rack.isFailing && (
          rack.error?.type === CONFIG.ERRORS.RUN_WIRE ||
          rack.error?.type === CONFIG.ERRORS.CABLE_DISCONNECT ||
          rack.error?.type === CONFIG.ERRORS.CHAIN_WIRES ||
          rack.error?.type === CONFIG.ERRORS.MULTI_CABLE_CHAIN
        );
        const alreadyFromHere = carriedCables.some(c => c.sourceRack?.id === rack.id);
        if (isWireFault && !alreadyFromHere && this.player?.hasTriLink && carriedCables.length < 3) {
          label = `🔱 [E] GRAB ADDITIONAL WIRE (${carriedCables.length}/3)`;
          badgeColor = '#a855f7';
        } else if (alreadyFromHere) {
          label = `[E] CANCEL / REEL IN`;
          badgeColor = '#8899ac';
        } else if (isAdminPinTarget) {
          label = `🔑 [E] SCAN ADMIN PERMISSION PIN [${rack.code}]`;
          badgeColor = '#00f3ff';
        } else if (rack.isFailing && !isWireFault) {
          const errType = rack.error?.type;
          if (errType === CONFIG.ERRORS.ACCESS_DENIED || errType === CONFIG.ERRORS.AUTH_LOCKOUT || errType === CONFIG.ERRORS.PHANTOM_GLITCH) {
            label = `[E] SCAN PIN [${rack.code}] (KEEPING WIRE)`;
            badgeColor = '#ffaa00';
          } else if (errType === CONFIG.ERRORS.RESTART_REQUIRED || errType === CONFIG.ERRORS.HARD_REBOOT) {
            label = `[E] SCAN POWER ERROR (KEEPING WIRE)`;
            badgeColor = '#00f3ff';
          } else if (errType === CONFIG.ERRORS.SERVER_BUG) {
            label = `[E] SCAN BUG FAULT (KEEPING WIRE)`;
            badgeColor = '#ff2a55';
          } else if (errType === CONFIG.ERRORS.SERVER_SMALL_VIRUS) {
            label = `[E] SCAN VIRUS FAULT (KEEPING WIRE)`;
            badgeColor = '#10b981';
          }
        }
      }
    } else if (isAdminPinTarget) {
      label = `🔑 [E] SCAN ADMIN PERMISSION PIN [${rack.code}]`;
      badgeColor = '#00f3ff';
    } else if (rack.isFailing) {
      const maxFailTime = rack.getMaxErrorTime ? rack.getMaxErrorTime(this) : (CONFIG.ERRORS.CRITICAL_FAIL_TIME ?? 45.0);
      const timeLeft = (rack.error?.type === CONFIG.ERRORS.SERVER_BUG && typeof rack.error?.bugTimer === 'number')
        ? Math.max(0, Math.ceil(rack.error.bugTimer))
        : (rack.error?.type === CONFIG.ERRORS.SERVER_SMALL_VIRUS && typeof rack.error?.virusTimer === 'number')
          ? Math.max(0, Math.ceil(rack.error.virusTimer))
          : Math.max(0, Math.ceil(maxFailTime - rack.failDuration));
      const errType = rack.error?.type;

      if (errType === CONFIG.ERRORS.RUN_WIRE || errType === CONFIG.ERRORS.CABLE_DISCONNECT) {
        const partner = rack.error?.partnerRack || rack.error?.targetRack;
        label = this.player?.hasTriLink
          ? `🔱 [E] GRAB WIRE(S) [${timeLeft}s!] ➔ ${partner?.id || 'PARTNER NODE'}`
          : `[E] GRAB CABLE [${timeLeft}s!] ➔ ${partner?.id || 'PARTNER NODE'}`;
        badgeColor = '#ff8800';
      } else if (errType === CONFIG.ERRORS.CHAIN_WIRES || errType === CONFIG.ERRORS.MULTI_CABLE_CHAIN) {
        const chainCount = rack.error?.hops ? rack.error.hops.length : 3;
        label = `[E] GRAB CHAIN CABLE [${timeLeft}s!] ➔ ${chainCount} SERVERS`;
        badgeColor = '#e879f9';
      } else if (errType === CONFIG.ERRORS.SERVER_CORRUPTED_FILE) {
        label = `🙂 CORRUPTED FILE ➔ GET HEAVY ROPE AT SUPPLIES CLOSET & WRAP 1x (${timeLeft}s!)`;
        badgeColor = '#22c55e';
      } else if (errType === CONFIG.ERRORS.RESTART_REQUIRED || errType === CONFIG.ERRORS.HARD_REBOOT) {
        const req = CONFIG.ERRORS.TERMINAL_POWER_HOLD_TIME ?? 3.0;
        if (rack.isShutdown && rack.rebootAllowed) {
          if (this.rebootingRack === rack && this.rebootHoldTime > 0) {
            const prog = Math.min(req, this.rebootHoldTime).toFixed(1);
            label = `⚡ REBOOTING: ${prog}s / ${req.toFixed(1)}s (HOLD [E])`;
            badgeColor = '#00f3ff';
          } else {
            label = `⚡ HOLD [E] TO REBOOT (${req.toFixed(1)}s)`;
            badgeColor = '#00ff9d';
          }
        } else {
          if (!rack.error?.hasBeenInspected) {
            label = `[E] SCAN POWER ERROR ➔ HOLD 3s AT TERMINAL [${timeLeft}s!]`;
            badgeColor = '#00f3ff';
          } else {
            label = `⚡ POWER ERROR ➔ HOLD 3s AT NOC TERMINAL [${timeLeft}s!]`;
            badgeColor = '#00ff9d';
          }
        }
      } else if (errType === CONFIG.ERRORS.SERVER_BUG) {
        if (rack.isShutdown) {
          if (this.shakingRack === rack && (this.shakeHoldTime || 0) > 0) {
            const prog = Math.min(1.5, this.shakeHoldTime).toFixed(1);
            label = `🐛 EXTRACTING BUG: ${prog}s / 1.5s (HOLD [E])`;
            badgeColor = '#ffaa00';
          } else {
            label = `🐛 HOLD [E] TO TAKE BUG OUT (1.5s)`;
            badgeColor = '#ffaa00';
          }
        } else {
          const bugSecs = Math.max(0, Math.ceil(rack.error?.bugTimer ?? (CONFIG.ERRORS.BUG_RACK_EXPLODE_TIME ?? 30.0)));
          if (!rack.error?.hasBeenInspected) {
            label = `[E] SCAN BUG FAULT ➔ CLICK AT TERMINAL [${bugSecs}s!]`;
            badgeColor = '#ff2a55';
          } else {
            label = `🐛 SCANNED ➔ CLICK AT NOC TERMINAL TO TRAP BUG [${bugSecs}s!]`;
            badgeColor = '#ffaa00';
          }
        }
      } else if (errType === CONFIG.ERRORS.SERVER_OVERHEAT) {
        if (this.extinguishingRack === rack && (this.extinguishHoldTime || 0) > 0) {
          const prog = Math.min(2.0, this.extinguishHoldTime).toFixed(1);
          label = `🧯 EXTINGUISHING FLAMES: ${prog}s / 2.0s (HOLD [E])`;
          badgeColor = '#38bdf8';
        } else if (this.hasFireExtinguisher || this.hasCryoCanister) {
          label = `🧯 HOLD [E] TO SPRAY FIRE EXTINGUISHER (${timeLeft}s!)`;
          badgeColor = '#ff5500';
        } else {
          label = `🔥 ${rack.id} ON FIRE ➔ RETRIEVE EXTINGUISHER FROM SUPPLIES CLOSET (${timeLeft}s!)`;
          badgeColor = '#ff3b30';
        }
      } else if (errType === CONFIG.ERRORS.SERVER_SMALL_VIRUS) {
        if (rack.isShutdown) {
          if (this.disinfectingRack === rack && (this.disinfectHoldTime || 0) > 0) {
            const prog = Math.min(2.5, this.disinfectHoldTime).toFixed(1);
            label = `🧪 DISINFECTING: ${prog}s / 2.5s (HOLD [E])`;
            badgeColor = '#10b981';
          } else {
            label = `🧪 HOLD [E] TO DISINFECT NODE (2.5s)`;
            badgeColor = '#10b981';
          }
        } else {
          if (!rack.error?.hasBeenInspected) {
            label = `[E] SCAN VIRUS FAULT ➔ CLICK AT TERMINAL [${timeLeft}s!]`;
            badgeColor = '#ff2a55';
          } else {
            label = `🦠 SCANNED ➔ CLICK AT TERMINAL TO SHUT DOWN [${timeLeft}s!]`;
            badgeColor = '#10b981';
          }
        }
      } else if (errType === CONFIG.ERRORS.ACCESS_DENIED || errType === CONFIG.ERRORS.AUTH_LOCKOUT || errType === CONFIG.ERRORS.PHANTOM_GLITCH) {
        if (!rack.error?.hasBeenInspected) {
          label = `[E] SCAN PIN ERROR (${timeLeft}s!)`;
          badgeColor = '#ffb800';
        } else {
          label = `🔑 SCANNED ➔ CLICK / [E] AT NOC TERMINAL (${timeLeft}s!)`;
          badgeColor = '#00ff9d';
        }
      }
    } else if (rack.isDecoy) {
      label = `⚠️ HOLOGRAM DECOY`;
      badgeColor = '#c084fc';
    } else if (this.upgradingRack === rack && (this.upgradeHoldTime || 0) > 0) {
      const req = CONFIG.RACKS.UPGRADE_HOLD_TIME ?? 15.0;
      const prog = Math.min(req, this.upgradeHoldTime).toFixed(1);
      label = `⬆️ UPGRADING ${rack.id}: ${prog}s / ${req.toFixed(0)}s (HOLD - DO NOT STOP!)`;
      badgeColor = '#fbbf24';
    } else if (rack.isUpgraded) {
      label = `★ ${rack.id} UPGRADED (-40% FAULT CHANCE | +5s BUFFER)`;
      badgeColor = '#fbbf24';
    } else {
      const cost = CONFIG.RACKS.UPGRADE_COST ?? 50;
      const req = CONFIG.RACKS.UPGRADE_HOLD_TIME ?? 15.0;
      if (this.credits >= cost) {
        label = `⬆️ HOLD [E] OR CLICK (${req.toFixed(0)}s) TO UPGRADE SERVER (${cost} ⚡)`;
        badgeColor = '#00f3ff';
      } else {
        label = `🔒 UPGRADE SERVER (NEED ${cost} ⚡)`;
        badgeColor = '#94a3b8';
      }
    }

    if (!label) return;

    const pos = cam.toScreen(rack.x + rack.width / 2, rack.y - 14);

    ctx.save();
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    const textWidth = ctx.measureText(label).width;
    const pad = 8;

    ctx.fillStyle = 'rgba(7, 10, 18, 0.92)';
    ctx.strokeStyle = badgeColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(pos.x - textWidth / 2 - pad, pos.y - 14, textWidth + pad * 2, 20, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = badgeColor;
    ctx.textAlign = 'center';
    ctx.fillText(label, pos.x, pos.y);
    ctx.restore();
  }

  getTerminalPromptStatus() {
    const activeBoss = this.activeBoss || this.bugBoss;
    if (activeBoss?.isAlive && activeBoss instanceof CorruptedFileBoss && activeBoss.phase === 'TERMINAL_HOLD') {
      const reqB4 = activeBoss.terminalHoldRequired || 10.0;
      const progB4 = Math.min(1.0, (activeBoss.terminalHoldProgress || 0) / reqB4);
      return {
        label: `🙂 HOLD [E] 10s TO EXECUTE CORRUPT_SYS.EXE`,
        color: '#22c55e',
        progress: progB4,
        pinRack: null,
        powerRack: null,
      };
    }

    if (this.player?.hasPatchDrone && Array.isArray(this.scannedPins) && this.scannedPins.length > 0) {
      this.pruneScannedPins();
      if (this.scannedPins.length > 0) {
        return {
          label: `🛸 CLICK OR [E] SENTRY BATCH FIX (${this.scannedPins.length} SCANNED)`,
          color: '#00ff9d',
          progress: this.terminalHoldMode === 'SENTRY_REBOOT' ? Math.min(1.0, (this.terminalHoldTime || 0) / Math.max(0.1, this.terminalHoldRequired || 2.5)) : 0,
          pinRack: null,
          powerRack: null,
        };
      }
    }

    const scannedPowerCount = this.racks.filter(r =>
      r && r.isFailing && !r.isDestroyed &&
      (r.error?.type === CONFIG.ERRORS.RESTART_REQUIRED || r.error?.type === CONFIG.ERRORS.HARD_REBOOT) &&
      (r.error?.hasBeenInspected || r.isRevealed)
    ).length;

    const req = CONFIG.ERRORS.TERMINAL_POWER_HOLD_TIME ?? 3.0;
    if (this.terminalPowerTargetRack && this.terminalPowerHoldTime > 0) {
      const prog = Math.min(req, this.terminalPowerHoldTime).toFixed(1);
      const targetTag = scannedPowerCount > 1 ? `${scannedPowerCount} SERVERS` : this.terminalPowerTargetRack.id;
      return {
        label: `⚡ FIXING POWER (${targetTag}): ${prog}s / ${req.toFixed(1)}s (HOLD)`,
        color: '#00f3ff',
        progress: Math.min(1.0, this.terminalPowerHoldTime / req),
        pinRack: null,
        powerRack: this.terminalPowerTargetRack,
      };
    }
    const memoRack = this.activeCodeMemo?.rackId
      ? this.racks.find(r => r.id === this.activeCodeMemo.rackId && r.isFailing && !r.isDestroyed)
      : null;
    const isMemoPower = memoRack && (
      memoRack.error?.type === CONFIG.ERRORS.RESTART_REQUIRED ||
      memoRack.error?.type === CONFIG.ERRORS.HARD_REBOOT
    );
    const pinRack = !isMemoPower ? this.getActiveTerminalPinRack() : null;
    const powerRack = this.getActiveTerminalPowerRack();

    if (pinRack) {
      return {
        label: `🔑 CLICK OR [E] TO FIX PIN ERROR (${pinRack.id})`,
        color: '#ffb800',
        progress: 0,
        pinRack,
        powerRack,
      };
    }
    if (powerRack) {
      return {
        label: `⚡ HOLD CLICK OR [E] (3.0s) TO FIX POWER (${powerRack.id})`,
        color: '#00f3ff',
        progress: 0,
        pinRack: null,
        powerRack,
      };
    }
    return {
      label: `💻 NOC TERMINAL // ALL SYSTEMS NOMINAL`,
      color: CONFIG.COLORS.CONSOLE_CYAN,
      progress: 0,
      pinRack: null,
      powerRack: null,
    };
  }

  renderNOCDeskPrompt(ctx, cam) {
    const pos = cam.toScreen(this.nocDesk.x + this.nocDesk.width / 2, this.nocDesk.y - 14);
    const status = this.getTerminalPromptStatus();
    const label = status.label;

    ctx.save();
    if (status.progress > 0) {
      const barW = this.nocDesk.width;
      const barX = pos.x - barW / 2;
      const barY = pos.y - 28;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.fillRect(barX, barY, barW, 10);
      ctx.fillStyle = status.color || '#00f3ff';
      ctx.fillRect(barX, barY, barW * status.progress, 10);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(barX, barY, barW, 10);
    }

    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    const textWidth = ctx.measureText(label).width;
    const pad = 8;

    ctx.fillStyle = 'rgba(7, 10, 18, 0.9)';
    ctx.strokeStyle = status.color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(pos.x - textWidth / 2 - pad, pos.y - 14, textWidth + pad * 2, 20, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = status.color;
    ctx.textAlign = 'center';
    ctx.fillText(label, pos.x, pos.y);
    ctx.restore();
  }

  renderPortableTerminalPrompt(ctx, cam, targetTerm = null) {
    const term = targetTerm || this.getNearestPortableTerminal() || this.portableTerminal;
    if (!term) return;
    const pos = cam.toScreen(term.x + term.width / 2, term.y - 14);
    const status = this.getTerminalPromptStatus();
    const label = `${status.label}  |  [P] RELOCATE`;

    ctx.save();
    if (status.progress > 0) {
      const barW = term.width + 30;
      const barX = pos.x - barW / 2;
      const barY = pos.y - 28;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.fillRect(barX, barY, barW, 8);
      ctx.fillStyle = status.color || '#00ff9d';
      ctx.fillRect(barX, barY, barW * status.progress, 8);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, barY, barW, 8);
    }

    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    const textWidth = ctx.measureText(label).width;
    const pad = 8;

    ctx.fillStyle = 'rgba(6, 11, 19, 0.92)';
    ctx.strokeStyle = status.color;
    ctx.lineWidth = 1.5;
    ctx.shadowColor = 'rgba(0, 255, 157, 0.5)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.roundRect(pos.x - textWidth / 2 - pad, pos.y - 14, textWidth + pad * 2, 20, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = status.color;
    ctx.textAlign = 'center';
    ctx.fillText(label, pos.x, pos.y);
    ctx.restore();
  }

  renderShopKioskPrompt(ctx, cam) {
    const pos = cam.toScreen(this.shopKiosk.x + this.shopKiosk.width / 2, this.shopKiosk.y - 14);
    const label = `[E] OPEN HARDWARE SHOP`;

    ctx.save();
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    const textWidth = ctx.measureText(label).width;
    const pad = 8;

    ctx.fillStyle = 'rgba(7, 10, 18, 0.9)';
    ctx.strokeStyle = '#ffaa00';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(pos.x - textWidth / 2 - pad, pos.y - 14, textWidth + pad * 2, 20, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffaa00';
    ctx.textAlign = 'center';
    ctx.fillText(label, pos.x, pos.y);
    ctx.restore();
  }

  renderSuppliesClosetPrompt(ctx, cam) {
    if (!this.suppliesCloset) return;
    const pos = cam.toScreen(this.suppliesCloset.x + this.suppliesCloset.width / 2, this.suppliesCloset.y - 14);
    const boss = this.activeBoss || this.bugBoss;
    let label = '[E] OPEN SUPPLIES CLOSET (MEDKIT 300⚡ / GEAR)';
    let badgeColor = '#38bdf8';

    if (boss && boss.isAlive) {
      if (boss instanceof BugBoss || (boss instanceof CorruptedFileBoss && boss.phase === 'ROPE_WRAP')) {
        if (this.activeCable instanceof RestraintRope && !(this.activeCable instanceof RackRestraintRope)) {
          label = '[E] OPEN SUPPLIES CLOSET (ROPE EQUIPPED)';
          badgeColor = '#f59e0b';
        } else {
          label = '[E] RETRIEVE HEAVY ROPE (-30% SPD)';
          badgeColor = '#f59e0b';
        }
      } else if (boss instanceof CorruptedFileBoss) {
        label = '[E] OPEN SUPPLIES CLOSET (MEDKIT / GEAR)';
        badgeColor = '#22c55e';
      } else if (boss instanceof TrojanHorseBoss) {
        if (this.firewallCooldown > 0) {
          label = `[E] SUPPLIES CLOSET (FIREWALL CD: ${Math.ceil(this.firewallCooldown)}s)`;
          badgeColor = '#f59e0b';
        } else {
          label = `[E] GET FIREWALL CHARGE (${this.firewallCharges || 0} READY — PRESS [R])`;
          badgeColor = '#ef4444';
        }
      } else if (boss instanceof ThermalGolemBoss) {
        label = (this.hasFireExtinguisher || this.hasCryoCanister) ? '[E] OPEN SUPPLIES CLOSET' : '[E] RETRIEVE FIRE EXTINGUISHER (-30% SPD)';
        badgeColor = '#ff5500';
      } else if (boss instanceof GlitchedSpriteBoss) {
        if (this.emergencyCannonCooldown > 0) {
          const secs = Math.ceil(this.emergencyCannonCooldown);
          label = `[E] SUPPLIES CLOSET (AMMO CD: ${secs}s)`;
          badgeColor = '#f59e0b';
        } else {
          label = `[E] GET EMERGENCY CANNON CHARGE (${this.cannonCharges || 0} ARMED)`;
          badgeColor = '#00f3ff';
        }
      } else {
        label = `[E] RETRIEVE ${boss.restraintName?.toUpperCase() || 'DEFCON GEAR'}`;
        badgeColor = '#00ff9d';
      }
    } else if (!this.hasFireExtinguisher && this.racks.some(r => r.isFailing && !r.isDestroyed && r.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT)) {
      label = '[E] RETRIEVE FIRE EXTINGUISHER (-30% SPD)';
      badgeColor = '#ff5500';
    } else if (!(this.activeCable instanceof RackRestraintRope) && this.racks.some(r => r.isFailing && !r.isDestroyed && r.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE)) {
      label = '[E] RETRIEVE HEAVY EXECUTION ROPE (-30% SPD)';
      badgeColor = '#22c55e';
    }

    ctx.save();
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    const textWidth = ctx.measureText(label).width;
    const pad = 8;

    ctx.fillStyle = 'rgba(7, 10, 18, 0.9)';
    ctx.strokeStyle = badgeColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(pos.x - textWidth / 2 - pad, pos.y - 14, textWidth + pad * 2, 20, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = badgeColor;
    ctx.textAlign = 'center';
    ctx.fillText(label, pos.x, pos.y);
    ctx.restore();
  }

  renderPlayer(ctx, cam) {
    const p = this.player;
    const isPuck = this.cannonPuckTimer > 0;
    const isLowHealth = p.hp <= 25 && p.hp > 0;
    const pulseWarn = 0.65 + 0.35 * Math.sin(performance.now() * 0.016);

    for (let i = 0; i < p.trail.length; i++) {
      const pt = p.trail[i];
      const alpha = (i + 1) / p.trail.length;
      const screenPt = cam.toScreen(pt.x, pt.y);

      ctx.beginPath();
      ctx.arc(screenPt.x, screenPt.y, p.radius * (0.4 + alpha * (pt.isPuck ? 0.7 : 0.5)), 0, Math.PI * 2);
      let trailColor = isLowHealth
        ? `rgba(255, 42, 85, ${alpha * 0.45})`
        : `rgba(0, 243, 255, ${alpha * (pt.isPuck ? 0.65 : 0.25)})`;
      ctx.fillStyle = trailColor;
      ctx.fill();
    }

    const pos = cam.toScreen(p.x, p.y);

    ctx.save();
    ctx.translate(pos.x, pos.y);

    // Invulnerability flashing effect when damaged
    if (p.invulnerableTimer > 0) {
      if (Math.floor(performance.now() / 90) % 2 === 0) {
        ctx.globalAlpha = 0.35;
      }
    }

    let playerAccent;
    let ringColor;

    if (isLowHealth) {
      playerAccent = `rgb(255, ${Math.floor(40 * pulseWarn)}, ${Math.floor(80 * pulseWarn)})`;
      ringColor = `rgba(255, 42, 85, ${pulseWarn * 0.95})`;
    } else if (isPuck) {
      playerAccent = '#ffffff';
      ringColor = '#00f3ff';
    } else if (this.activeCable) {
      playerAccent = '#ff8800';
      ringColor = '#ff8800';
    } else {
      playerAccent = CONFIG.COLORS.PLAYER;
      ringColor = 'rgba(0, 243, 255, 0.4)';
    }

    // Air-hockey puck cushion rings when in cannon puck mode
    if (isPuck) {
      const puckPulse = 1.0 + 0.12 * Math.sin(performance.now() * 0.02);
      ctx.beginPath();
      ctx.arc(0, 0, (p.radius + 10) * puckPulse, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 243, 255, 0.7)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, p.radius + 15, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.beginPath();
    ctx.arc(0, 0, p.radius + 4, 0, Math.PI * 2);
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = isLowHealth ? 2.8 : 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = isLowHealth ? `rgba(65, 8, 18, ${0.85 + 0.15 * pulseWarn})` : (isPuck ? '#08172c' : '#0f172a');
    ctx.fill();
    ctx.strokeStyle = playerAccent;
    ctx.lineWidth = isLowHealth ? 3.5 : 2.5;
    ctx.stroke();

    ctx.rotate(p.angle);
    ctx.fillStyle = playerAccent;
    ctx.beginPath();
    ctx.moveTo(p.radius - 2, 0);
    ctx.lineTo(-4, -5);
    ctx.lineTo(-4, 5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  renderWorldBounds(ctx, cam) {
    const topLeft = cam.toScreen(0, 0);
    const w = CONFIG.WORLD.WIDTH;
    const h = CONFIG.WORLD.HEIGHT;

    ctx.save();
    // Glowing cushioned outer barrier - bright neon electric cyan/blue
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(0, 243, 255, 0.75)';
    ctx.shadowBlur = 12;
    ctx.strokeRect(topLeft.x, topLeft.y, w, h);
    ctx.shadowBlur = 0;

    // Inner energetic cushion rail - vibrant bright sky blue
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(topLeft.x + 3, topLeft.y + 3, w - 6, h - 6);

    // Wall bounce visual feedback pulse
    if (this.player && this.player.lastWallBounceTime) {
      const elapsed = performance.now() - this.player.lastWallBounceTime;
      if (elapsed < 350) {
        const progress = elapsed / 350;
        const ringRadius = 14 + progress * 40;
        const alpha = Math.max(0, 1.0 - progress);
        const hitScreen = cam.toScreen(this.player.lastWallBounceX, this.player.lastWallBounceY);

        ctx.beginPath();
        ctx.arc(hitScreen.x, hitScreen.y, ringRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 243, 255, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 3 * (1 - progress);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(hitScreen.x, hitScreen.y, ringRadius * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.7).toFixed(2)})`;
        ctx.fill();
      }
    }

    ctx.restore();
  }

  renderOffscreenAlerts(ctx, cam, alertRacks) {
    const centerX = this.viewportWidth / 2;
    const centerY = this.viewportHeight / 2;
    const margin = 50;

    const drawIndicator = (targetX, targetY, color, labelText) => {
      const dx = targetX - cam.x;
      const dy = targetY - cam.y;
      const distance = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);

      const minX = margin;
      const maxX = this.viewportWidth - margin;
      const minY = margin + 60;
      const maxY = this.viewportHeight - margin - 40;

      let edgeX = centerX;
      let edgeY = centerY;
      const slope = dy / (dx || 0.0001);

      if (dx > 0) {
        edgeX = maxX;
        edgeY = centerY + (maxX - centerX) * slope;
      } else {
        edgeX = minX;
        edgeY = centerY + (minX - centerX) * slope;
      }

      if (edgeY > maxY) {
        edgeY = maxY;
        edgeX = centerX + (maxY - centerY) / slope;
      } else if (edgeY < minY) {
        edgeY = minY;
        edgeX = centerX + (minY - centerY) / slope;
      }

      ctx.save();
      ctx.translate(edgeX, edgeY);

      ctx.rotate(angle);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(-8, -10);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-8, 10);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.fillText(`${labelText} (${Math.round(distance / 10)}m)`, edgeX, edgeY + 28);
    };

    // Identify current cable destination targets (supports up to 3 Tri-Link cables)
    const cableTargetIds = new Set();
    for (const cable of this.getAllActiveCables()) {
      if (cable instanceof MultiHopCable) {
        const t = cable.getCurrentTargetRack();
        if (t) cableTargetIds.add(t.id);
      } else if (!(cable instanceof ContainmentWire) && cable.targetRack) {
        cableTargetIds.add(cable.targetRack.id);
      }
    }

    // 1. Active Failing Racks (Destroyed racks are omitted to eliminate HUD radar clutter)
    for (const rack of alertRacks) {
      if (rack.isFailing && !rack.isDestroyed) {
        if (cableTargetIds.has(rack.id)) {
          continue;
        }
        const isGoldNetOps = Boolean(this.activeSynergies?.netops >= 3);
        const maxFailTime = (rack.error?.type === CONFIG.ERRORS.CHAIN_WIRES ? (CONFIG.ERRORS.CHAIN_WIRES_TIME ?? 90.0) :
          (rack.error?.type === CONFIG.ERRORS.SERVER_BUG ? (CONFIG.ERRORS.BUG_RACK_EXPLODE_TIME ?? 30.0) :
            (rack.error?.type === CONFIG.ERRORS.SERVER_SMALL_VIRUS ? (CONFIG.ERRORS.SMALL_VIRUS_TIME ?? 60.0) :
              (rack.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE ? ((CONFIG.ERRORS.CORRUPTED_FILE_TIME ?? 60.0) + (isGoldNetOps ? 15 : 0)) :
                ((CONFIG.ERRORS.CRITICAL_FAIL_TIME ?? 45.0) + (isGoldNetOps ? 15 : 0))))));
        const timeLeft = (rack.error?.type === CONFIG.ERRORS.SERVER_BUG && typeof rack.error?.bugTimer === 'number')
          ? Math.max(0, Math.ceil(rack.error.bugTimer))
          : Math.max(0, Math.ceil(maxFailTime - rack.failDuration));
        let indicatorColor = CONFIG.COLORS.RACK_LED_RED;
        let suffix = 'CABLE';
        if (rack.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE) {
          indicatorColor = '#22c55e';
          suffix = 'FILE';
        } else if (rack.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT) {
          indicatorColor = '#ff5500';
          suffix = 'FIRE';
        } else if (rack.error?.type === CONFIG.ERRORS.AUTH_LOCKOUT || rack.error?.type === CONFIG.ERRORS.ACCESS_DENIED) {
          indicatorColor = CONFIG.COLORS.CONSOLE_AMBER;
          suffix = 'PIN';
        } else if (rack.error?.type === CONFIG.ERRORS.MULTI_CABLE_CHAIN || rack.error?.type === CONFIG.ERRORS.CHAIN_WIRES) {
          indicatorColor = '#e879f9';
          suffix = 'CHAIN';
        } else if (rack.error?.type === CONFIG.ERRORS.HARD_REBOOT || rack.error?.type === CONFIG.ERRORS.RESTART_REQUIRED) {
          indicatorColor = '#00f3ff';
          suffix = 'REBOOT';
        } else if (rack.error?.type === CONFIG.ERRORS.COOLANT_LEAK) {
          indicatorColor = '#00f3ff';
          suffix = 'CRYO';
        } else if (rack.error?.type === CONFIG.ERRORS.PHANTOM_GLITCH) {
          indicatorColor = '#c084fc';
          suffix = 'GLITCH';
        } else if (rack.error?.type === CONFIG.ERRORS.NETWORK_WORM) {
          indicatorColor = '#ff0055';
          suffix = 'WORM';
        } else if (rack.error?.type === CONFIG.ERRORS.SERVER_BUG) {
          indicatorColor = '#ffaa00';
          suffix = 'BUG';
        } else if (rack.error?.type === CONFIG.ERRORS.SERVER_SMALL_VIRUS) {
          indicatorColor = '#10b981';
          suffix = 'VIRUS';
        }

        drawIndicator(
          rack.x + rack.width / 2,
          rack.y + rack.height / 2,
          indicatorColor,
          `${rack.id} [${timeLeft}s!] ${suffix}`
        );
      }
    }

    // 2. Active Cable Destination Beacons (supports all carried Tri-Link cables)
    for (const cable of this.getAllActiveCables()) {
      let target = null;
      let beaconColor = CONFIG.COLORS.TARGET_BEACON;
      let label = 'TARGET';

      if (cable instanceof ContainmentWire) {
        // Boss rope & RackRestraintRope handled by boss / failing rack beacons
        continue;
      } else if (cable instanceof MultiHopCable) {
        target = cable.getCurrentTargetRack();
        beaconColor = CONFIG.COLORS.TARGET_BEACON;
        label = `CHAIN HOP (${cable.currentHopIndex}/${cable.hops.length - 1}): ${target?.id}`;
      } else {
        target = cable.targetRack;
        label = `TARGET: ${target?.id}`;
      }

      if (target && !cam.isBoundingBoxVisible(target.x, target.y, target.width, target.height)) {
        drawIndicator(
          target.x + target.width / 2,
          target.y + target.height / 2,
          beaconColor,
          label
        );
      }
    }

    // 3. South NOC Desk Beacon (shows when PIN acquired, Sentry has scanned PINs, or Boss 4 Phase 1!)
    const activeBoss = this.activeBoss || this.bugBoss;
    const boss4NeedsTerminal = Boolean(activeBoss?.isAlive && activeBoss instanceof CorruptedFileBoss && activeBoss.phase === 'TERMINAL_HOLD');
    const sentryHasPins = Boolean(this.player?.hasPatchDrone && Array.isArray(this.scannedPins) && this.scannedPins.length > 0);
    if ((this.activeCodeMemo || boss4NeedsTerminal || sentryHasPins) && !cam.isBoundingBoxVisible(this.nocDesk.x, this.nocDesk.y, this.nocDesk.width, this.nocDesk.height)) {
      drawIndicator(
        this.nocDesk.x + this.nocDesk.width / 2,
        this.nocDesk.y + this.nocDesk.height / 2,
        boss4NeedsTerminal ? '#22c55e' : CONFIG.COLORS.CONSOLE_CYAN,
        boss4NeedsTerminal ? '⌨️ HOLD [E] 10s @ NOC DESK' : (sentryHasPins ? `🛸 SENTRY BATCH (${this.scannedPins.length})` : 'NOC DESK')
      );
    }

    // 3.5 Boss 4 Phase 2: Offscreen Admin PIN Target Rack Beacons
    if (activeBoss?.isAlive && activeBoss instanceof CorruptedFileBoss && activeBoss.phase === 'ADMIN_PIN_SCAN') {
      for (const rackId of activeBoss.adminTargetRackIds) {
        if (activeBoss.scannedAdminRackIds.has(rackId)) continue;
        const r = this.racks.find(x => x.id === rackId);
        if (r && !r.isDestroyed && !cam.isBoundingBoxVisible(r.x, r.y, r.width, r.height)) {
          drawIndicator(
            r.x + r.width / 2,
            r.y + r.height / 2,
            '#00f3ff',
            `🔑 ADMIN PIN: ${r.id}`
          );
        }
      }
    }

    // 4. Offscreen Active Boss Radar Beacon
    if (activeBoss && activeBoss.isAlive && !cam.isBoundingBoxVisible(activeBoss.x - 60, activeBoss.y - 60, 120, 120)) {
      let bossTag = `👾 ${activeBoss.name || 'BOSS'}`;
      if (activeBoss instanceof CorruptedFileBoss) {
        if (activeBoss.phase === 'TERMINAL_HOLD') bossTag = `🙂 ${activeBoss.name} [P1: TERMINAL]`;
        else if (activeBoss.phase === 'ADMIN_PIN_SCAN') bossTag = `🙂 ${activeBoss.name} [P2: ${activeBoss.scannedAdminRackIds.size}/5 PINS]`;
        else bossTag = `🙂 ${activeBoss.name} [P3: ${activeBoss.completedWraps}/${activeBoss.maxWraps} WRAPS]`;
      } else if (activeBoss instanceof TrojanHorseBoss) {
        bossTag = `🐴 ${activeBoss.name} [${activeBoss.hitsTaken}/${activeBoss.hitsRequired} FIREWALLS]`;
      } else if (typeof activeBoss.completedWraps === 'number' && typeof activeBoss.maxWraps === 'number') {
        bossTag = `👾 ${activeBoss.name || 'BOSS'} [${activeBoss.completedWraps}/${activeBoss.maxWraps}]`;
      }
      drawIndicator(
        activeBoss.x,
        activeBoss.y,
        activeBoss.restraintColor || '#ff003c',
        bossTag
      );
    }

    // 5b. Offscreen Supplies Closet Beacon (when boss is alive and gear is needed, or active fire/corrupted-file errors require gear)
    const hasFireFaults = !this.hasFireExtinguisher && this.racks.some(r => r.isFailing && !r.isDestroyed && r.error?.type === CONFIG.ERRORS.SERVER_OVERHEAT);
    const hasCorruptedFileFault = !(this.activeCable instanceof RackRestraintRope) && this.racks.some(r => r.isFailing && !r.isDestroyed && r.error?.type === CONFIG.ERRORS.SERVER_CORRUPTED_FILE);
    if (this.suppliesCloset && (activeBoss?.isAlive || hasFireFaults || hasCorruptedFileFault) && !cam.isBoundingBoxVisible(this.suppliesCloset.x, this.suppliesCloset.y, this.suppliesCloset.width, this.suppliesCloset.height)) {
      let needsGear = false;
      let closetLabel = 'SUPPLIES CLOSET';
      let beaconColor = '#f59e0b';
      if (activeBoss?.isAlive && activeBoss instanceof BugBoss && !(this.activeCable instanceof RestraintRope)) {
        needsGear = true;
        closetLabel = '🪢 SUPPLIES CLOSET (ROPE)';
      } else if (activeBoss?.isAlive && activeBoss instanceof CorruptedFileBoss && activeBoss.phase === 'ROPE_WRAP' && (!(this.activeCable instanceof RestraintRope) || this.activeCable instanceof RackRestraintRope)) {
        needsGear = true;
        closetLabel = '🪢 SUPPLIES CLOSET (HEAVY ROPE)';
        beaconColor = '#22c55e';
      } else if (activeBoss?.isAlive && activeBoss instanceof TrojanHorseBoss && (this.firewallCharges || 0) <= 0) {
        needsGear = true;
        closetLabel = '🔥 SUPPLIES CLOSET (FIREWALL)';
        beaconColor = '#ef4444';
      } else if (activeBoss?.isAlive && activeBoss instanceof ThermalGolemBoss && !this.hasFireExtinguisher) {
        needsGear = true;
        closetLabel = '🧯 SUPPLIES CLOSET (EXTINGUISHER)';
        beaconColor = '#ff5500';
      } else if (hasFireFaults) {
        needsGear = true;
        closetLabel = '🧯 SUPPLIES CLOSET (EXTINGUISHER)';
        beaconColor = '#ff5500';
      } else if (hasCorruptedFileFault && !activeBoss?.isAlive) {
        needsGear = true;
        closetLabel = '🪢 SUPPLIES CLOSET (EXECUTION ROPE)';
        beaconColor = '#22c55e';
      } else if (activeBoss?.isAlive && !(activeBoss instanceof CorruptedFileBoss) && !(activeBoss instanceof TrojanHorseBoss) && !(activeBoss instanceof GlitchedSpriteBoss) && !(this.activeCable instanceof ContainmentWire)) {
        needsGear = true;
        closetLabel = `👑 SUPPLIES CLOSET (${activeBoss.restraintName?.toUpperCase() || 'GEAR'})`;
      }

      if (needsGear) {
        drawIndicator(
          this.suppliesCloset.x + this.suppliesCloset.width / 2,
          this.suppliesCloset.y + this.suppliesCloset.height / 2,
          beaconColor,
          closetLabel
        );
      }
    }

    // 6. Offscreen Rogue Small Bugs Radar Beacon
    for (const bug of this.smallBugs) {
      if (bug.isAlive && !cam.isBoundingBoxVisible(bug.x - 30, bug.y - 30, 60, 60)) {
        const targetLabel = bug.targetRack ? ` ➔ ${bug.targetRack.id}` : '';
        drawIndicator(
          bug.x,
          bug.y,
          '#ff0055',
          `🐛 SQUISH BUG${targetLabel}`
        );
      }
    }

    // End of offscreen alerts
  }

  // ==========================================================================
  // Boss Collision with Server Racks: Deflect, Spark, and Trigger System Errors
  // ==========================================================================
  checkBossRackCollisions(boss, dt) {
    if (!boss || !boss.isAlive || !this.racks) return;

    // Tick down collision cooldowns on all racks
    for (const r of this.racks) {
      if (r.bossCrashCooldown > 0) {
        r.bossCrashCooldown -= dt;
      }
    }

    const bossRadius = boss.radius || 52;

    for (const rack of this.racks) {
      // Circle vs AABB collision detection
      const cx = Math.max(rack.x, Math.min(boss.x, rack.x + rack.width));
      const cy = Math.max(rack.y, Math.min(boss.y, rack.y + rack.height));
      const dx = boss.x - cx;
      const dy = boss.y - cy;
      const distSq = dx * dx + dy * dy;

      if (distSq < bossRadius * bossRadius) {
        const dist = Math.sqrt(distSq) || 0.001;
        const overlap = bossRadius - dist;
        const nx = dx / dist;
        const ny = dy / dist;

        // Trojan Horse plows through racks while CHARGING so its charge trajectory reaches Firewalls cleanly!
        const isTrojanCharging = (boss instanceof TrojanHorseBoss && boss.state === 'CHARGING');
        if (!isTrojanCharging) {
          // Push boss outside rack perimeter
          boss.x += nx * overlap;
          boss.y += ny * overlap;

          // Bounce / deflect velocity
          if (boss.vx !== undefined && boss.vy !== undefined) {
            const dot = boss.vx * nx + boss.vy * ny;
            if (dot < 0) {
              boss.vx -= 1.5 * dot * nx;
              boss.vy -= 1.5 * dot * ny;
            }
          }
        }

        // Trigger rack crash error if not on cooldown and not already failing/destroyed
        if (!rack.bossCrashCooldown || rack.bossCrashCooldown <= 0) {
          rack.bossCrashCooldown = 1.6; // Per-rack cooldown so consecutive hits aren't spammy

          // Impact visual & sound feedback
          this.camera.shake(16, 0.4);
          this.sound.playExplosion();
          this.particles.spawnSparks(cx, cy, 35, '#ff2a55');
          this.particles.spawnSparks(cx, cy, 25, '#f59e0b');
          this.particles.spawnSparks(boss.x, boss.y, 20, '#ffffff');

          if (!rack.isFailing && !rack.isDestroyed) {
            // Pick incident based on boss archetype
            if (boss instanceof ThermalGolemBoss || boss instanceof TrojanHorseBoss) {
              rack.triggerServerOverheatError();
            } else if (boss instanceof CorruptedFileBoss) {
              rack.triggerCorruptedFileError();
            } else if (boss instanceof MajorVirusBoss) {
              rack.triggerServerSmallVirusError();
            } else {
              // BugBoss
              const roll = Math.random();
              if (roll < 0.5) {
                const candidateTargets = this.racks.filter(r => r.id !== rack.id && !r.isFailing && !r.isDestroyed && !r.isTargetDestination);
                if (candidateTargets.length > 0) {
                  const target = candidateTargets[Math.floor(Math.random() * candidateTargets.length)];
                  rack.triggerCableError(target);
                } else {
                  rack.triggerHardRebootError();
                }
              } else if (roll < 0.8) {
                rack.triggerHardRebootError();
              } else {
                rack.triggerAuthError();
              }
            }
            rack.uptime = 80;
            this.showTemporaryToast(`💥 ${boss.name?.toUpperCase() || 'BOSS'} RAMMED ${rack.id}! HARDWARE FAULT TRIGGERED!`, '💥');
          }
        }
      }
    }
  }

  // ==========================================================================
  // Main Animation Loop
  // ==========================================================================
  loop(currentTime) {
    this.fpsFrames++;
    if (currentTime - this.fpsLastTime >= 500) {
      this.currentFps = Math.round((this.fpsFrames * 1000) / (currentTime - this.fpsLastTime));
      this.fpsFrames = 0;
      this.fpsLastTime = currentTime;
      if (this.fpsVal) {
        this.fpsVal.textContent = `${this.currentFps} FPS`;
        if (this.currentFps >= 50) this.fpsVal.style.color = '#00ff9d';
        else if (this.currentFps >= 30) this.fpsVal.style.color = '#ffb800';
        else this.fpsVal.style.color = '#ff2a55';
      }
      if (this.statsFpsVal) {
        this.statsFpsVal.textContent = `${this.currentFps} FPS`;
        if (this.currentFps >= 50) this.statsFpsVal.style.color = '#00ff9d';
        else if (this.currentFps >= 30) this.statsFpsVal.style.color = '#ffb800';
        else this.statsFpsVal.style.color = '#ff2a55';
      }

      // Auto-suggest Turbo Smooth Mode in Settings if persistent low FPS detected
      if (!this.isOptimizedMode && !this.hasWarnedLowFps && this.currentFps < 35 && this.gameState === 'PLAYING') {
        this.lowFpsStreak++;
        if (this.lowFpsStreak >= 4) {
          this.hasWarnedLowFps = true;
          this.showTemporaryToast('⚡ Low FPS detected! Enable Turbo Smooth Mode in Settings ⚙️ for 60 FPS.', '💡');
        }
      } else if (this.currentFps >= 45) {
        this.lowFpsStreak = 0;
      }
    }

    const dt = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    this.lastTime = currentTime;

    try {
      // Fixed sub-stepping: split larger frame delays to avoid collision tunnels or drift jerkiness
      const maxSubStep = 1 / 60;
      let remaining = dt;
      while (remaining > 0) {
        const step = Math.min(remaining, maxSubStep);
        this.update(step);
        remaining -= step;
      }
      this.render();
    } catch (err) {
      console.error('Game loop error:', err);
    }

    requestAnimationFrame(this.loop.bind(this));
  }
}

// Start game instance on load
window.addEventListener('DOMContentLoaded', () => {
  window.game = new Game();
});
