import type {DistrictId, LandmarkId} from '../types/game';

export type AmbientLibraryProfile =
  | 'market_bustle'
  | 'river_waves'
  | 'sundarbans_jungle'
  | 'heritage_courtyard'
  | 'metro_transit'
  | 'tea_highlands'
  | 'campus_breeze'
  | 'industrial_port';

const MARKET_LANDMARKS = new Set<LandmarkId>([
  'Shibbari',
  'ময়লাপোতা',
  'সোনাডাঙ্গা',
  'গুলিস্তান',
  'মতিঝিল',
  'মিরপুর ১০',
  'আলী আমজাদের ঘড়িঘর',
  'চৌহাট্টা',
  'সাহেব বাজার',
  'তালাইমারী',
  'কামারুজ্জামান চত্বর',
  'দড়াটানা মোড়',
  'যশোর রোড',
  'মাদ্রাসা মোড়',
  'কানাইখালী',
  'বনপাড়া মোড়',
  'পলাশপোল',
  'কালীগঞ্জ',
  'বাগেরহাট সদর',
]);

const RIVER_LANDMARKS = new Set<LandmarkId>([
  'গল্লামারী ব্রিজ',
  'জেলখানা ফেরিঘাট',
  'সদরঘাট',
  'হাতিরঝিল',
  'ক্বীন ব্রিজ',
  'ভোলাগঞ্জ সাদা পাথর',
  'টি বাঁধ',
  'ভবদহ বিল',
  'নারদ নদ',
  'হালতি বিল',
  'গুরুদাসপুর',
  'চলনবিল',
  'প্রাণসায়র খাল',
  'দেবহাটা চিংড়ি ঘের',
  'বুড়িগোয়ালিনী',
  'ভৈরব নদ ঘাট',
  'রামপাল ও দড়াটানা সেতু',
  'বাগেরহাট চিংড়ি পল্লী',
  'পশুর নদী ও কটকা',
]);

const JUNGLE_LANDMARKS = new Set<LandmarkId>([
  'সুন্দরবন',
  'রাতারগুল জলারবন',
  'চারঘাট আমবাগান',
  'খাজুরা খেজুর বন',
  'তালা আমবাগান',
  'মোজাফফর গার্ডেন',
  'মুন্সীগঞ্জ সুন্দরবন',
  'লালপুর গ্রিন ভ্যালি',
  'শরণখোলা সুন্দরবন',
]);

const HERITAGE_LANDMARKS = new Set<LandmarkId>([
  'ষাট গম্বুজ মসজিদ',
  'সংসদ ভবন',
  'জাতীয় স্মৃতিসৌধ',
  'দরগাহ গেট',
  'বরেন্দ্র জাদুঘর',
  'পুঠিয়া রাজবাড়ী',
  'বাঘা মসজিদ',
  'চাঁচড়া শিবমন্দির',
  'সাগরদাঁড়ি',
  'রানী ভবানী রাজবাড়ী',
  'উত্তরা গণভবন',
  'শ্যামনগর জমিদার বাড়ি',
  'খান জাহান আলী মাজার',
  'ষাট গম্বুজ বাগেরহাট',
  'সিঙ্গাইর ও বিবি বেগনী মসজিদ',
]);

const METRO_LANDMARKS = new Set<LandmarkId>(['ফার্মগেট', 'উত্তরা দিয়াবাড়ি']);

const HIGHLAND_LANDMARKS = new Set<LandmarkId>([
  'মালনীছড়া চা বাগান',
  'লাক্কাতুরা',
  'জাফলং',
]);

const PORT_INDUSTRIAL_LANDMARKS = new Set<LandmarkId>([
  'খালিশপুর শিপইয়ার্ড',
  'রেশম পল্লী',
  'বেনাপোল স্থলবন্দর',
  'মোংলা বন্দর',
]);

export function resolveAmbientProfile(
  landmark: LandmarkId,
  districtId?: DistrictId,
): AmbientLibraryProfile {
  if (METRO_LANDMARKS.has(landmark)) return 'metro_transit';
  if (HIGHLAND_LANDMARKS.has(landmark)) return 'tea_highlands';
  if (PORT_INDUSTRIAL_LANDMARKS.has(landmark)) return 'industrial_port';
  if (JUNGLE_LANDMARKS.has(landmark)) return 'sundarbans_jungle';
  if (RIVER_LANDMARKS.has(landmark)) return 'river_waves';
  if (HERITAGE_LANDMARKS.has(landmark)) return 'heritage_courtyard';
  if (MARKET_LANDMARKS.has(landmark)) return 'market_bustle';
  if (districtId === 'sylhet') return 'tea_highlands';
  if (districtId === 'bagerhat') return 'heritage_courtyard';
  return 'campus_breeze';
}

/**
 * Procedural Web Audio library for short, smoothly fading landmark ambient clips.
 */
class LandmarkAmbientAudioService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private lastPlayedLandmark: LandmarkId | null = null;
  private lastPlayMs = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createPinkNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * 2.5);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.16) * 0.65;
    }
    return buffer;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.05);
    }
  }

  public playLandmarkClip(landmark: LandmarkId, districtId?: DistrictId): void {
    if (this.muted) return;
    const nowMs = Date.now();
    if (this.lastPlayedLandmark === landmark && nowMs - this.lastPlayMs < 1400) {
      return;
    }
    if (nowMs - this.lastPlayMs < 750) {
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer || ctx.state !== 'running') return;

    this.lastPlayedLandmark = landmark;
    this.lastPlayMs = nowMs;

    const profile = resolveAmbientProfile(landmark, districtId);
    const clipBus = ctx.createGain();
    const now = ctx.currentTime;
    const duration = 2.15;

    // Smooth fade-in and fade-out envelope for seamless non-intrusive immersion
    clipBus.gain.setValueAtTime(0.0001, now);
    clipBus.gain.linearRampToValueAtTime(1.0, now + 0.24);
    clipBus.gain.setValueAtTime(0.95, now + 1.25);
    clipBus.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    clipBus.connect(this.masterGain);

    switch (profile) {
      case 'market_bustle':
        this.synthMarketBustle(ctx, clipBus, now);
        break;
      case 'river_waves':
        this.synthRiverWaves(ctx, clipBus, now);
        break;
      case 'sundarbans_jungle':
        this.synthSundarbansJungle(ctx, clipBus, now);
        break;
      case 'heritage_courtyard':
        this.synthHeritageCourtyard(ctx, clipBus, now);
        break;
      case 'metro_transit':
        this.synthMetroTransit(ctx, clipBus, now);
        break;
      case 'tea_highlands':
        this.synthTeaHighlands(ctx, clipBus, now);
        break;
      case 'industrial_port':
        this.synthIndustrialPort(ctx, clipBus, now);
        break;
      case 'campus_breeze':
      default:
        this.synthCampusBreeze(ctx, clipBus, now);
        break;
    }
  }

  private synthFilteredNoiseBed(
    ctx: AudioContext,
    dest: AudioNode,
    now: number,
    startFreq: number,
    endFreq: number,
    q: number,
    peakGain: number,
    dur = 2.1,
  ): void {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.linearRampToValueAtTime(endFreq, now + dur * 0.65);
    filter.Q.value = q;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.28);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(now, Math.random() * 0.4, dur);
    src.stop(now + dur + 0.05);
  }

  private synthMarketBustle(ctx: AudioContext, dest: AudioNode, now: number): void {
    // Warm bazaar crowd murmur bed
    this.synthFilteredNoiseBed(ctx, dest, now, 620, 920, 1.35, 0.14, 2.0);
    // Double-ring distant rickshaw bell
    [0.14, 0.25, 0.92, 1.03].forEach((off, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(i < 2 ? 2140 : 1980, now + off);
      gain.gain.setValueAtTime(0.001, now + off);
      gain.gain.linearRampToValueAtTime(0.048, now + off + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.14);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now + off);
      osc.stop(now + off + 0.15);
    });
    // Subtle formant chatter swell
    this.synthFilteredNoiseBed(ctx, dest, now + 0.35, 1180, 740, 3.2, 0.075, 0.9);
  }

  private synthRiverWaves(ctx: AudioContext, dest: AudioNode, now: number): void {
    // Two surging Rupsha/Padma river wave swells
    [0, 0.88].forEach((offset, idx) => {
      if (!this.noiseBuffer) return;
      const t = now + offset;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(280, t);
      lp.frequency.exponentialRampToValueAtTime(920, t + 0.45);
      lp.frequency.exponentialRampToValueAtTime(240, t + 1.12);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.18 : 0.14, t + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.15);

      src.connect(lp);
      lp.connect(gain);
      gain.connect(dest);
      src.start(t, Math.random() * 0.4, 1.18);
      src.stop(t + 1.2);
    });

    // Distant river gull cry
    const gull = ctx.createOscillator();
    const gullGain = ctx.createGain();
    gull.type = 'triangle';
    gull.frequency.setValueAtTime(1680, now + 0.48);
    gull.frequency.exponentialRampToValueAtTime(1090, now + 0.82);
    gullGain.gain.setValueAtTime(0.001, now + 0.48);
    gullGain.gain.linearRampToValueAtTime(0.06, now + 0.54);
    gullGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.88);
    gull.connect(gullGain);
    gullGain.connect(dest);
    gull.start(now + 0.48);
    gull.stop(now + 0.9);
  }

  private synthSundarbansJungle(ctx: AudioContext, dest: AudioNode, now: number): void {
    // Mangrove canopy wind rustle
    this.synthFilteredNoiseBed(ctx, dest, now, 1750, 1280, 0.85, 0.1, 2.05);
    // Koel two-note jungle bird call
    [0.12, 0.42].forEach((off, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const base = idx === 0 ? 1280 : 1510;
      osc.frequency.setValueAtTime(base, now + off);
      osc.frequency.exponentialRampToValueAtTime(base * 1.28, now + off + 0.09);
      osc.frequency.exponentialRampToValueAtTime(base * 0.94, now + off + 0.22);
      gain.gain.setValueAtTime(0.001, now + off);
      gain.gain.linearRampToValueAtTime(0.082, now + off + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.25);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now + off);
      osc.stop(now + off + 0.27);
    });
    // High songbird chirp at 1.05s
    [1.05, 1.18].forEach((off, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 2350 : 2720, now + off);
      osc.frequency.exponentialRampToValueAtTime(2950, now + off + 0.07);
      gain.gain.setValueAtTime(0.001, now + off);
      gain.gain.linearRampToValueAtTime(0.055, now + off + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.11);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now + off);
      osc.stop(now + off + 0.12);
    });
  }

  private synthHeritageCourtyard(ctx: AudioContext, dest: AudioNode, now: number): void {
    // Soft open courtyard breeze
    this.synthFilteredNoiseBed(ctx, dest, now, 760, 520, 1.0, 0.075, 2.0);
    // Warm resonant heritage harmonic chime
    [392.0, 587.33, 783.99].forEach((freq, i) => {
      const t = now + 0.14 + i * 0.18;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.065 / (i * 0.35 + 1), t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 1.15);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 1.2);
    });
    // Gentle courtyard dove coo
    [0.82, 1.08].forEach((off, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 470 : 520, now + off);
      osc.frequency.exponentialRampToValueAtTime(405, now + off + 0.18);
      gain.gain.setValueAtTime(0.001, now + off);
      gain.gain.linearRampToValueAtTime(0.052, now + off + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.2);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now + off);
      osc.stop(now + off + 0.22);
    });
  }

  private synthMetroTransit(ctx: AudioContext, dest: AudioNode, now: number): void {
    // Elevated rail whoosh sweep
    this.synthFilteredNoiseBed(ctx, dest, now, 340, 1280, 1.45, 0.16, 1.45);
    // Two-tone metro chime
    [659.25, 880].forEach((freq, i) => {
      const t = now + 0.22 + i * 0.16;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.065, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.52);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 0.55);
    });
  }

  private synthTeaHighlands(ctx: AudioContext, dest: AudioNode, now: number): void {
    // Cool hillside wind over tea gardens
    this.synthFilteredNoiseBed(ctx, dest, now, 980, 1480, 1.15, 0.11, 2.0);
    // Three-note highland songbird trill
    [1950, 2420, 2180, 2680].forEach((freq, i) => {
      const t = now + 0.2 + i * 0.13;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.15, t + 0.08);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.058, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.11);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  private synthIndustrialPort(ctx: AudioContext, dest: AudioNode, now: number): void {
    // Deep cargo vessel horn
    const horn = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    horn.type = 'sawtooth';
    horn.frequency.setValueAtTime(112, now + 0.08);
    horn.frequency.linearRampToValueAtTime(104, now + 1.15);
    lp.type = 'lowpass';
    lp.frequency.value = 340;
    gain.gain.setValueAtTime(0.001, now + 0.08);
    gain.gain.linearRampToValueAtTime(0.095, now + 0.26);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.25);
    horn.connect(lp);
    lp.connect(gain);
    gain.connect(dest);
    horn.start(now + 0.08);
    horn.stop(now + 1.28);

    // Harbor wind + metallic crane resonance
    this.synthFilteredNoiseBed(ctx, dest, now, 420, 680, 0.9, 0.1, 2.0);
    [320, 512].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + 0.65);
      g.gain.setValueAtTime(0.001, now + 0.65);
      g.gain.linearRampToValueAtTime(0.04 / (i + 1), now + 0.67);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 1.25);
      osc.connect(g);
      g.connect(dest);
      osc.start(now + 0.65);
      osc.stop(now + 1.28);
    });
  }

  private synthCampusBreeze(ctx: AudioContext, dest: AudioNode, now: number): void {
    this.synthFilteredNoiseBed(ctx, dest, now, 1320, 960, 0.95, 0.085, 2.0);
    [2080, 2480].forEach((freq, i) => {
      const t = now + 0.22 + i * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.05, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.13);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 0.14);
    });
    // Soft bicycle bell chime
    const bell = ctx.createOscillator();
    const bellGain = ctx.createGain();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(2040, now + 0.85);
    bellGain.gain.setValueAtTime(0.001, now + 0.85);
    bellGain.gain.linearRampToValueAtTime(0.036, now + 0.86);
    bellGain.gain.exponentialRampToValueAtTime(0.0008, now + 1.05);
    bell.connect(bellGain);
    bellGain.connect(dest);
    bell.start(now + 0.85);
    bell.stop(now + 1.08);
  }
}

export const ambientAudio = new LandmarkAmbientAudioService();
