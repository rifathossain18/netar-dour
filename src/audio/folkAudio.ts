import type {LandmarkId, WeatherKind} from '../types/game';

export type SurfaceKind = 'asphalt' | 'gravel' | 'bridge_metal' | 'forest';

// Procedural Bengali Bhatiali & Folk Music Synthesizer + Dynamic Weather, Surface Footsteps & Urban/Nature Soundscapes (Web Audio API)

class KhulnaFolkAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  // Dynamic environmental, urban & landmark ambience nodes
  private noiseBuffer: AudioBuffer | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;
  private windGain: GainNode | null = null;
  private windLfo: OscillatorNode | null = null;
  private riverSource: AudioBufferSourceNode | null = null;
  private riverGain: GainNode | null = null;
  private riverLfo: OscillatorNode | null = null;
  private cityHumSource: AudioBufferSourceNode | null = null;
  private cityHumGain: GainNode | null = null;
  private chatterSource: AudioBufferSourceNode | null = null;
  private chatterGain: GainNode | null = null;
  private chatterLfo1: OscillatorNode | null = null;
  private chatterLfo2: OscillatorNode | null = null;
  private fogOsc1: OscillatorNode | null = null;
  private fogOsc2: OscillatorNode | null = null;
  private fogGain: GainNode | null = null;
  private fogRustleSource: AudioBufferSourceNode | null = null;
  private fogRustleGain: GainNode | null = null;
  private fogRustleLfo: OscillatorNode | null = null;
  private jungleSource: AudioBufferSourceNode | null = null;
  private jungleGain: GainNode | null = null;
  private jungleLfo: OscillatorNode | null = null;

  private muted = false;
  private musicEnabled = true;
  private musicTimer: number | null = null;
  private ambienceTimer: number | null = null;
  private step = 0;
  private isNight = false;
  private weather: WeatherKind = 'clear';
  private landmark: LandmarkId = 'Shibbari';
  private gameplayActive = false;
  private slowMoActive = false;
  private lastZoneClipMs = 0;

  // Classic riverine Bhatiali pentatonic scale (D4, E4, F#4, A4, B4, D5, E5, F#5)
  private readonly dayScale = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99];
  // Night Sundarbans Bhairavi-tinged mystic scale (D4, Eb4, G4, A4, Bb4, D5)
  private readonly nightScale = [293.66, 311.13, 392.0, 440.0, 466.16, 587.33, 622.25, 783.99];

  // 16-step folk motif indices for Dotara & Bansuri
  private readonly dotaraPattern = [0, 3, 2, 4, 3, 5, 4, 2, 0, 3, 4, 5, 6, 5, 3, 2];
  private readonly bansuriPhrase = [5, -1, 4, 3, -1, 2, 3, 4, 5, -1, 6, 5, 4, -1, 3, -1];

  private ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterFilter = this.ctx.createBiquadFilter();
      this.masterFilter.type = 'lowpass';
      this.masterFilter.frequency.value = 18000;
      this.masterFilter.Q.value = 0.7;

      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterFilter);
      this.sfxGain.connect(this.masterFilter);
      this.masterFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.initNoiseAndAmbience();
      this.syncVolumes();
      this.syncAtmosphere();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private initNoiseAndAmbience() {
    if (!this.ctx || !this.sfxGain || !this.masterGain) return;

    // 2-second reusable pink-ish noise buffer for rain & puddle splashes
    const sampleRate = this.ctx.sampleRate;
    const len = sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, len, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.18) * 0.65;
    }
    this.noiseBuffer = buffer;

    // Continuous looping rain bed
    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = buffer;
    rainSrc.loop = true;

    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1250;
    rainFilter.Q.value = 0.75;

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0;

    rainSrc.connect(rainFilter);
    rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.sfxGain);
    rainSrc.start();
    this.rainSource = rainSrc;

    // Continuous howling storm-gale bed with slow gust LFO
    const windSrc = this.ctx.createBufferSource();
    windSrc.buffer = buffer;
    windSrc.loop = true;

    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 460;
    windFilter.Q.value = 1.9;

    const windLfo = this.ctx.createOscillator();
    windLfo.type = 'sine';
    windLfo.frequency.value = 0.34;
    const windLfoGain = this.ctx.createGain();
    windLfoGain.gain.value = 155;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);

    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0;

    windSrc.connect(windFilter);
    windFilter.connect(this.windGain);
    this.windGain.connect(this.sfxGain);
    windSrc.start();
    windLfo.start();
    this.windSource = windSrc;
    this.windLfo = windLfo;

    // Continuous lapping Rupsha river water bed
    const riverSrc = this.ctx.createBufferSource();
    riverSrc.buffer = buffer;
    riverSrc.loop = true;

    const riverFilter = this.ctx.createBiquadFilter();
    riverFilter.type = 'bandpass';
    riverFilter.frequency.value = 360;
    riverFilter.Q.value = 1.2;

    const riverLfo = this.ctx.createOscillator();
    riverLfo.type = 'sine';
    riverLfo.frequency.value = 0.22;
    const riverLfoGain = this.ctx.createGain();
    riverLfoGain.gain.value = 110;
    riverLfo.connect(riverLfoGain);
    riverLfoGain.connect(riverFilter.frequency);

    this.riverGain = this.ctx.createGain();
    this.riverGain.gain.value = 0;

    riverSrc.connect(riverFilter);
    riverFilter.connect(this.riverGain);
    this.riverGain.connect(this.sfxGain);
    riverSrc.start();
    riverLfo.start();
    this.riverSource = riverSrc;
    this.riverLfo = riverLfo;

    // Continuous urban city traffic & street hum bed (active in urban Khulna landmarks)
    const cityHumSrc = this.ctx.createBufferSource();
    cityHumSrc.buffer = buffer;
    cityHumSrc.loop = true;

    const cityHumFilter = this.ctx.createBiquadFilter();
    cityHumFilter.type = 'lowpass';
    cityHumFilter.frequency.value = 280;
    cityHumFilter.Q.value = 0.85;

    this.cityHumGain = this.ctx.createGain();
    this.cityHumGain.gain.value = 0;

    cityHumSrc.connect(cityHumFilter);
    cityHumFilter.connect(this.cityHumGain);
    this.cityHumGain.connect(this.sfxGain);
    cityHumSrc.start();
    this.cityHumSource = cityHumSrc;

    // Continuous localized market chatter bed (dual-formant modulated murmur for Shibbari & Dakbangla)
    const chatterSrc = this.ctx.createBufferSource();
    chatterSrc.buffer = buffer;
    chatterSrc.loop = true;

    const chatterFormantLow = this.ctx.createBiquadFilter();
    chatterFormantLow.type = 'bandpass';
    chatterFormantLow.frequency.value = 520;
    chatterFormantLow.Q.value = 2.6;

    const chatterFormantHigh = this.ctx.createBiquadFilter();
    chatterFormantHigh.type = 'bandpass';
    chatterFormantHigh.frequency.value = 1180;
    chatterFormantHigh.Q.value = 2.8;

    const chatterModGain = this.ctx.createGain();
    chatterModGain.gain.value = 0.65;

    const chatterLfo1 = this.ctx.createOscillator();
    chatterLfo1.type = 'sine';
    chatterLfo1.frequency.value = 2.3;
    const chatterLfo1Gain = this.ctx.createGain();
    chatterLfo1Gain.gain.value = 0.25;
    chatterLfo1.connect(chatterLfo1Gain);
    chatterLfo1Gain.connect(chatterModGain.gain);

    const chatterLfo2 = this.ctx.createOscillator();
    chatterLfo2.type = 'triangle';
    chatterLfo2.frequency.value = 0.75;
    const chatterLfo2Gain = this.ctx.createGain();
    chatterLfo2Gain.gain.value = 130;
    chatterLfo2.connect(chatterLfo2Gain);
    chatterLfo2Gain.connect(chatterFormantLow.frequency);

    this.chatterGain = this.ctx.createGain();
    this.chatterGain.gain.value = 0;

    chatterSrc.connect(chatterFormantLow);
    chatterSrc.connect(chatterFormantHigh);
    chatterFormantLow.connect(chatterModGain);
    chatterFormantHigh.connect(chatterModGain);
    chatterModGain.connect(this.chatterGain);
    this.chatterGain.connect(this.sfxGain);

    chatterSrc.start(0, 0.37);
    chatterLfo1.start();
    chatterLfo2.start();
    this.chatterSource = chatterSrc;
    this.chatterLfo1 = chatterLfo1;
    this.chatterLfo2 = chatterLfo2;

    // Continuous atmospheric river-fog low drone
    const fogFilter = this.ctx.createBiquadFilter();
    fogFilter.type = 'lowpass';
    fogFilter.frequency.value = 220;

    this.fogGain = this.ctx.createGain();
    this.fogGain.gain.value = 0;

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 73.42; // D2 mist hum

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 110.0; // A2 subtle fifth harmonic

    osc1.connect(fogFilter);
    osc2.connect(fogFilter);
    fogFilter.connect(this.fogGain);
    this.fogGain.connect(this.masterGain);

    osc1.start();
    osc2.start();
    this.fogOsc1 = osc1;
    this.fogOsc2 = osc2;

    // Continuous leafy wind-rustling bed for foggy weather
    const fogRustleSrc = this.ctx.createBufferSource();
    fogRustleSrc.buffer = buffer;
    fogRustleSrc.loop = true;

    const fogRustleFilter = this.ctx.createBiquadFilter();
    fogRustleFilter.type = 'bandpass';
    fogRustleFilter.frequency.value = 920;
    fogRustleFilter.Q.value = 1.65;

    const fogRustleLfo = this.ctx.createOscillator();
    fogRustleLfo.type = 'sine';
    fogRustleLfo.frequency.value = 0.28;
    const fogRustleLfoGain = this.ctx.createGain();
    fogRustleLfoGain.gain.value = 340;
    fogRustleLfo.connect(fogRustleLfoGain);
    fogRustleLfoGain.connect(fogRustleFilter.frequency);

    this.fogRustleGain = this.ctx.createGain();
    this.fogRustleGain.gain.value = 0;

    fogRustleSrc.connect(fogRustleFilter);
    fogRustleFilter.connect(this.fogRustleGain);
    this.fogRustleGain.connect(this.sfxGain);
    fogRustleSrc.start(0, 0.71);
    fogRustleLfo.start();
    this.fogRustleSource = fogRustleSrc;
    this.fogRustleLfo = fogRustleLfo;

    // Continuous Sundarbans & campus leafy jungle canopy + cicada air shimmer
    const jungleSrc = this.ctx.createBufferSource();
    jungleSrc.buffer = buffer;
    jungleSrc.loop = true;

    const jungleFilter = this.ctx.createBiquadFilter();
    jungleFilter.type = 'bandpass';
    jungleFilter.frequency.value = 1650;
    jungleFilter.Q.value = 1.15;

    const jungleLfo = this.ctx.createOscillator();
    jungleLfo.type = 'sine';
    jungleLfo.frequency.value = 0.21;
    const jungleLfoGain = this.ctx.createGain();
    jungleLfoGain.gain.value = 380;
    jungleLfo.connect(jungleLfoGain);
    jungleLfoGain.connect(jungleFilter.frequency);

    this.jungleGain = this.ctx.createGain();
    this.jungleGain.gain.value = 0;

    jungleSrc.connect(jungleFilter);
    jungleFilter.connect(this.jungleGain);
    this.jungleGain.connect(this.sfxGain);
    jungleSrc.start(0, 1.13);
    jungleLfo.start();
    this.jungleSource = jungleSrc;
    this.jungleLfo = jungleLfo;
  }

  private syncVolumes() {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.85, now, 0.03);
    this.musicGain.gain.setTargetAtTime(this.musicEnabled ? 0.34 : 0, now, 0.05);
    this.sfxGain.gain.setTargetAtTime(0.75, now, 0.03);
  }

  private syncAtmosphere() {
    if (
      !this.ctx ||
      !this.masterFilter ||
      !this.rainGain ||
      !this.fogGain ||
      !this.fogRustleGain ||
      !this.windGain ||
      !this.riverGain ||
      !this.cityHumGain ||
      !this.chatterGain ||
      !this.jungleGain
    ) {
      return;
    }
    const now = this.ctx.currentTime;

    const targetRainVol = this.weather === 'storm' ? 0.44 : this.weather === 'rain' ? 0.3 : 0;
    const targetFogVol = this.weather === 'fog' ? 0.095 : 0;
    const targetFogRustleVol = this.weather === 'fog' ? 0.145 : this.weather === 'storm' ? 0.08 : 0;
    const targetWindVol = this.weather === 'storm' ? 0.26 : this.weather === 'fog' ? 0.09 : 0;
    const targetRiverVol = !this.gameplayActive
      ? 0
      : this.landmark === 'জেলখানা ফেরিঘাট' ||
          this.landmark === 'সদরঘাট' ||
          this.landmark === 'ভোলাগঞ্জ সাদা পাথর' ||
          this.landmark === 'হালতি বিল' ||
          this.landmark === 'চলনবিল' ||
          this.landmark === 'বুড়িগোয়ালিনী' ||
          this.landmark === 'ভৈরব নদ ঘাট' ||
          this.landmark === 'পশুর নদী ও কটকা'
        ? 0.28
        : this.landmark === 'গল্লামারী ব্রিজ' ||
            this.landmark === 'হাতিরঝিল' ||
            this.landmark === 'ক্বীন ব্রিজ' ||
            this.landmark === 'রাতারগুল জলারবন' ||
            this.landmark === 'জাফলং' ||
            this.landmark === 'টি বাঁধ' ||
            this.landmark === 'ভবদহ বিল' ||
            this.landmark === 'নারদ নদ' ||
            this.landmark === 'প্রাণসায়র খাল' ||
            this.landmark === 'দেবহাটা চিংড়ি ঘের' ||
            this.landmark === 'রামপাল ও দড়াটানা সেতু' ||
            this.landmark === 'বাগেরহাট চিংড়ি পল্লী'
          ? 0.24
          : this.landmark === 'সংসদ ভবন' ||
              this.landmark === 'উত্তরা দিয়াবাড়ি' ||
              this.landmark === 'সাগরদাঁড়ি' ||
              this.landmark === 'গুরুদাসপুর' ||
              this.landmark === 'খান জাহান আলী মাজার'
            ? 0.11
            : this.landmark === 'সুন্দরবন' ||
                this.landmark === 'মুন্সীগঞ্জ সুন্দরবন' ||
                this.landmark === 'শরণখোলা সুন্দরবন'
              ? 0.14
              : this.landmark === 'খালিশপুর শিপইয়ার্ড' || this.landmark === 'মোংলা বন্দর'
                ? 0.15
                : 0;

    // Location-aware urban city hum, market chatter, and mangrove/garden contrast
    const nightQuietFactor = this.isNight ? 0.48 : 1.0;
    let targetCityHumVol = 0;
    let targetChatterVol = 0;
    let targetJungleVol = 0;
    if (this.gameplayActive) {
      if (
        this.landmark === 'Shibbari' ||
        this.landmark === 'মিরপুর ১০' ||
        this.landmark === 'সাহেব বাজার' ||
        this.landmark === 'দড়াটানা মোড়' ||
        this.landmark === 'মাদ্রাসা মোড়' ||
        this.landmark === 'পলাশপোল' ||
        this.landmark === 'বাগেরহাট সদর'
      ) {
        targetCityHumVol = 0.16 * nightQuietFactor;
        targetChatterVol = 0.18 * nightQuietFactor;
      } else if (
        this.landmark === 'ময়লাপোতা' ||
        this.landmark === 'সোনাডাঙ্গা' ||
        this.landmark === 'গুলিস্তান' ||
        this.landmark === 'ফার্মগেট' ||
        this.landmark === 'চৌহাট্টা' ||
        this.landmark === 'আলী আমজাদের ঘড়িঘর' ||
        this.landmark === 'তালাইমারী' ||
        this.landmark === 'কামারুজ্জামান চত্বর' ||
        this.landmark === 'কানাইখালী' ||
        this.landmark === 'কালীগঞ্জ'
      ) {
        targetCityHumVol = 0.18 * nightQuietFactor;
        targetChatterVol = 0.22 * nightQuietFactor;
      } else if (
        this.landmark === 'মতিঝিল' ||
        this.landmark === 'বনপাড়া মোড়' ||
        this.landmark === 'বেনাপোল স্থলবন্দর' ||
        this.landmark === 'মোংলা বন্দর'
      ) {
        targetCityHumVol = 0.2 * nightQuietFactor;
        targetChatterVol = 0.14 * nightQuietFactor;
      } else if (
        this.landmark === 'খালিশপুর শিপইয়ার্ড' ||
        this.landmark === 'সদরঘাট' ||
        this.landmark === 'রেশম পল্লী' ||
        this.landmark === 'ভৈরব নদ ঘাট'
      ) {
        targetCityHumVol = 0.12 * nightQuietFactor;
        targetChatterVol = 0.09 * nightQuietFactor;
      } else if (
        this.landmark === 'খুলনা বিশ্ববিদ্যালয়' ||
        this.landmark === 'Kuet campus' ||
        this.landmark === 'ঢাকা বিশ্ববিদ্যালয়' ||
        this.landmark === 'শাহজালাল বিশ্ববিদ্যালয়' ||
        this.landmark === 'রাজশাহী বিশ্ববিদ্যালয়' ||
        this.landmark === 'মাইকেল মধুসূদন কলেজ' ||
        this.landmark === 'সাতক্ষীরা সরকারি কলেজ' ||
        this.landmark === 'দরগাহ গেট' ||
        this.landmark === 'কালেক্টরেট পার্ক' ||
        this.landmark === 'গদখালী ফুলের বাজার' ||
        this.landmark === 'মোজাফফর গার্ডেন'
      ) {
        targetCityHumVol = 0.045 * nightQuietFactor;
        targetChatterVol = 0.075 * nightQuietFactor;
        targetJungleVol = 0.11;
      } else if (
        this.landmark === 'ষাট গম্বুজ মসজিদ' ||
        this.landmark === 'সংসদ ভবন' ||
        this.landmark === 'জাতীয় স্মৃতিসৌধ' ||
        this.landmark === 'উত্তরা দিয়াবাড়ি' ||
        this.landmark === 'বরেন্দ্র জাদুঘর' ||
        this.landmark === 'পুঠিয়া রাজবাড়ী' ||
        this.landmark === 'বাঘা মসজিদ' ||
        this.landmark === 'চাঁচড়া শিবমন্দির' ||
        this.landmark === 'সাগরদাঁড়ি' ||
        this.landmark === 'রানী ভবানী রাজবাড়ী' ||
        this.landmark === 'উত্তরা গণভবন' ||
        this.landmark === 'লালপুর গ্রিন ভ্যালি' ||
        this.landmark === 'শ্যামনগর জমিদার বাড়ি' ||
        this.landmark === 'খান জাহান আলী মাজার' ||
        this.landmark === 'ষাট গম্বুজ বাগেরহাট' ||
        this.landmark === 'সিঙ্গাইর ও বিবি বেগনী মসজিদ'
      ) {
        targetCityHumVol = 0.02;
        targetChatterVol = 0.025 * nightQuietFactor;
        targetJungleVol = 0.13;
      } else if (
        this.landmark === 'গল্লামারী ব্রিজ' ||
        this.landmark === 'জেলখানা ফেরিঘাট' ||
        this.landmark === 'হাতিরঝিল' ||
        this.landmark === 'ক্বীন ব্রিজ' ||
        this.landmark === 'টি বাঁধ' ||
        this.landmark === 'ভবদহ বিল' ||
        this.landmark === 'নারদ নদ' ||
        this.landmark === 'হালতি বিল' ||
        this.landmark === 'গুরুদাসপুর' ||
        this.landmark === 'চলনবিল' ||
        this.landmark === 'প্রাণসায়র খাল' ||
        this.landmark === 'দেবহাটা চিংড়ি ঘের' ||
        this.landmark === 'বুড়িগোয়ালিনী' ||
        this.landmark === 'রামপাল ও দড়াটানা সেতু' ||
        this.landmark === 'বাগেরহাট চিংড়ি পল্লী' ||
        this.landmark === 'পশুর নদী ও কটকা'
      ) {
        targetCityHumVol = 0.035;
        targetChatterVol = 0.03 * nightQuietFactor;
        targetJungleVol = 0.08;
      } else {
        // সুন্দরবন, মুন্সীগঞ্জ সুন্দরবন, চা বাগান, রাতারগুল, সাদা পাথর, আমবাগান, খেজুর বন
        targetCityHumVol = 0;
        targetChatterVol = 0;
        targetJungleVol = 0.24;
      }
    }

    let targetCutoff = 18000;
    if (this.weather === 'fog') {
      targetCutoff = 1350; // Muffled river-fog atmosphere
    } else if (this.weather === 'storm') {
      targetCutoff = 4200; // Turbulent dark storm tone
    } else if (this.weather === 'rain') {
      targetCutoff = 6800; // Softly dampened wet-air brightness
    }
    if (this.slowMoActive) {
      targetCutoff = Math.min(targetCutoff, 1650); // Time-dilated warm lowpass
    }

    // Smooth 0.7s-0.85s crossfade curves between urban, river, and jungle zones
    this.rainGain.gain.setTargetAtTime(targetRainVol, now, 0.45);
    this.windGain.gain.setTargetAtTime(targetWindVol, now, 0.45);
    this.riverGain.gain.setTargetAtTime(targetRiverVol, now, 0.78);
    this.cityHumGain.gain.setTargetAtTime(targetCityHumVol, now, 0.72);
    this.chatterGain.gain.setTargetAtTime(targetChatterVol, now, 0.72);
    this.jungleGain.gain.setTargetAtTime(targetJungleVol, now, 0.85);
    this.fogGain.gain.setTargetAtTime(targetFogVol, now, 0.55);
    this.fogRustleGain.gain.setTargetAtTime(targetFogRustleVol, now, 0.45);
    this.masterFilter.frequency.setTargetAtTime(targetCutoff, now, 0.35);
  }

  public unlock() {
    this.ensureContext();
    this.startFolkLoop();
    this.startLandmarkAmbience();
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    this.syncVolumes();
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    this.syncVolumes();
  }

  public setNightMode(night: boolean) {
    if (this.isNight === night) return;
    this.isNight = night;
    this.syncAtmosphere();
  }

  public setLandmark(landmark: LandmarkId) {
    if (this.landmark === landmark) return;
    this.landmark = landmark;
    this.syncAtmosphere();
  }

  public triggerLandmarkZoneClip(landmark: LandmarkId) {
    this.ensureContext();
    if (!this.ctx || !this.sfxGain || this.muted || !this.gameplayActive) return;

    const nowMs = Date.now();
    if (nowMs - this.lastZoneClipMs < 900) return;
    this.lastZoneClipMs = nowMs;

    if (
      landmark === 'সুন্দরবন' ||
      landmark === 'মুন্সীগঞ্জ সুন্দরবন' ||
      landmark === 'শরণখোলা সুন্দরবন' ||
      landmark === 'রাতারগুল জলারবন' ||
      landmark === 'মালনীছড়া চা বাগান' ||
      landmark === 'লাক্কাতুরা' ||
      landmark === 'চারঘাট আমবাগান' ||
      landmark === 'খাজুরা খেজুর বন' ||
      landmark === 'তালা আমবাগান' ||
      landmark === 'লালপুর গ্রিন ভ্যালি' ||
      landmark === 'মোজাফফর গার্ডেন'
    ) {
      // Forest / tea garden / orchard zone: multi-bird chorus + soft canopy breeze
      this.playJungleBirdCall();
      window.setTimeout(() => {
        if (this.gameplayActive && !this.muted) this.playSongbirdChirp();
      }, 240);
      window.setTimeout(() => {
        if (this.gameplayActive && !this.muted) this.playFogWindRustle(0.45);
      }, 420);
    } else if (
      landmark === 'খান জাহান আলী মাজার' ||
      landmark === 'ষাট গম্বুজ বাগেরহাট' ||
      landmark === 'সিঙ্গাইর ও বিবি বেগনী মসজিদ' ||
      landmark === 'ষাট গম্বুজ মসজিদ' ||
      landmark === 'পুঠিয়া রাজবাড়ী' ||
      landmark === 'বাঘা মসজিদ' ||
      landmark === 'রানী ভবানী রাজবাড়ী' ||
      landmark === 'উত্তরা গণভবন' ||
      landmark === 'চাঁচড়া শিবমন্দির' ||
      landmark === 'সাগরদাঁড়ি' ||
      landmark === 'শ্যামনগর জমিদার বাড়ি' ||
      landmark === 'বরেন্দ্র জাদুঘর' ||
      landmark === 'দরগাহ গেট' ||
      landmark === 'জাতীয় স্মৃতিসৌধ' ||
      landmark === 'সংসদ ভবন'
    ) {
      // Heritage & historic zone: courtyard doves + warm resonant acoustic chime
      this.playDoveCoo();
      window.setTimeout(() => {
        if (this.gameplayActive && !this.muted) this.playHeritageChime();
      }, 260);
    } else if (landmark === 'সদরঘাট' || landmark === 'মোংলা বন্দর' || landmark === 'জেলখানা ফেরিঘাট' || landmark === 'ভৈরব নদ ঘাট') {
      // Port & ferry ghat: deep ferry horn + river gull call
      this.playFerryHorn(true);
      window.setTimeout(() => {
        if (this.gameplayActive && !this.muted) this.playRiverGullCall();
      }, 340);
    } else if (
      landmark === 'গল্লামারী ব্রিজ' ||
      landmark === 'হাতিরঝিল' ||
      landmark === 'ক্বীন ব্রিজ' ||
      landmark === 'টি বাঁধ' ||
      landmark === 'চলনবিল' ||
      landmark === 'হালতি বিল' ||
      landmark === 'বুড়িগোয়ালিনী' ||
      landmark === 'ভবদহ বিল' ||
      landmark === 'নারদ নদ' ||
      landmark === 'গুরুদাসপুর' ||
      landmark === 'প্রাণসায়র খাল' ||
      landmark === 'দেবহাটা চিংড়ি ঘের' ||
      landmark === 'বাগেরহাট চিংড়ি পল্লী' ||
      landmark === 'রামপাল ও দড়াটানা সেতু' ||
      landmark === 'পশুর নদী ও কটকা' ||
      landmark === 'ভোলাগঞ্জ সাদা পাথর' ||
      landmark === 'জাফলং'
    ) {
      // Bridges, rivers, beels & estuaries: gulls + breezy river gust
      this.playRiverGullCall();
      window.setTimeout(() => {
        if (this.gameplayActive && !this.muted) this.playFogWindRustle(0.38);
      }, 280);
    } else if (landmark === 'ফার্মগেট' || landmark === 'উত্তরা দিয়াবাড়ি') {
      // Metro & elevated transit hub
      this.playMetroPassWhoosh();
    } else if (landmark === 'খালিশপুর শিপইয়ার্ড' || landmark === 'রেশম পল্লী') {
      // Shipyard & craft hub: metallic hull/loom resonance + breeze
      this.playShipyardClang();
      window.setTimeout(() => {
        if (this.gameplayActive && !this.muted) this.playDistantCityHorn();
      }, 340);
    } else if (
      landmark === 'খুলনা বিশ্ববিদ্যালয়' ||
      landmark === 'Kuet campus' ||
      landmark === 'ঢাকা বিশ্ববিদ্যালয়' ||
      landmark === 'শাহজালাল বিশ্ববিদ্যালয়' ||
      landmark === 'রাজশাহী বিশ্ববিদ্যালয়' ||
      landmark === 'মাইকেল মধুসূদন কলেজ' ||
      landmark === 'কালেক্টরেট পার্ক' ||
      landmark === 'সাতক্ষীরা সরকারি কলেজ' ||
      landmark === 'গদখালী ফুলের বাজার'
    ) {
      // University campuses, parks & flower gardens: songbirds + soft cycle bell
      this.playSongbirdChirp();
      window.setTimeout(() => {
        if (this.gameplayActive && !this.muted) this.playDistantRickshawBell(true);
      }, 350);
    } else {
      // Busy commercial hubs (Shibbari, Moylapota, Gulistan, Shaheb Bazar, etc.): market bustle + rickshaw bells
      this.playMarketChatterSnippet(1.25);
      window.setTimeout(() => {
        if (this.gameplayActive && !this.muted) this.playDistantRickshawBell(false);
      }, 190);
      window.setTimeout(() => {
        if (this.gameplayActive && !this.muted) this.playMarketChatterSnippet(0.95);
      }, 420);
      window.setTimeout(() => {
        if (this.gameplayActive && !this.muted) this.playDistantCityHorn();
      }, 680);
    }
  }

  public setGameplayActive(active: boolean) {
    if (this.gameplayActive === active) return;
    this.gameplayActive = active;
    this.syncAtmosphere();
  }

  public setWeather(nextWeather: WeatherKind) {
    if (this.weather === nextWeather) return;
    this.weather = nextWeather;
    this.syncAtmosphere();

    if (!this.ctx || !this.sfxGain || this.muted) return;
    if (nextWeather === 'rain') {
      this.playRainTransitionSplash();
    } else if (nextWeather === 'fog') {
      this.playFogTransitionSwell();
      this.playFogWindRustle(1.0);
    } else if (nextWeather === 'storm') {
      this.playRainTransitionSplash();
      this.playThunder(0.95);
    }
  }

  public setSlowMo(active: boolean) {
    if (this.slowMoActive === active) return;
    this.slowMoActive = active;
    this.syncAtmosphere();
  }

  private playRainTransitionSplash() {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.35);
    filter.Q.value = 1.1;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.68);
  }

  private playFogTransitionSwell() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(146.83, now);
    osc.frequency.exponentialRampToValueAtTime(98.0, now + 0.7);

    filter.type = 'lowpass';
    filter.frequency.value = 340;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.8);
  }

  public playFogWindRustle(intensity = 1) {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(1450, now + 0.42);
    filter.frequency.exponentialRampToValueAtTime(640, now + 0.95);
    filter.Q.value = 1.8;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14 * intensity, now + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.98);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now, Math.random() * 0.8, 1.0);
    src.stop(now + 1.02);
  }

  public playThunder(intensity = 1) {
    this.ensureContext();
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;

    // Sharp crackle -> rolling lowpass thunder tail
    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(110, now + 1.55);

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.01, now);
    nGain.gain.linearRampToValueAtTime(0.38 * intensity, now + 0.04);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 1.65);

    noiseSrc.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.sfxGain);
    noiseSrc.start(now);
    noiseSrc.stop(now + 1.7);

    // Sub-bass thunder boom
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(62, now);
    subOsc.frequency.exponentialRampToValueAtTime(30, now + 1.15);
    subGain.gain.setValueAtTime(0.28 * intensity, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

    subOsc.connect(subGain);
    subGain.connect(this.sfxGain);
    subOsc.start(now);
    subOsc.stop(now + 1.25);
  }

  public playPuddleSplash(intensity = 1) {
    this.ensureContext();
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(750, now + 0.16);
    filter.Q.value = 1.4;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now, Math.random() * 0.5, 0.2);
    src.stop(now + 0.2);
  }

  public startFolkLoop() {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    this.ensureContext();
    const stepMs = 195;
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.muted || !this.musicEnabled) return;
      // During slow-mo, skip every other beat so folk rhythm feels half-time
      if (this.slowMoActive && this.step % 2 === 1) {
        this.step = (this.step + 1) % 64;
        return;
      }
      const scale = this.isNight ? this.nightScale : this.dayScale;
      const idx = this.step % 16;

      const noteIdx = this.dotaraPattern[idx];
      this.playDotaraPluck(
        scale[noteIdx] * (idx % 4 === 0 ? 0.5 : 1),
        idx % 4 === 0 ? 0.22 : 0.14,
      );

      if (idx === 0 || idx === 6 || idx === 8 || idx === 12) {
        this.playDholBaya(idx === 0 || idx === 8 ? 0.28 : 0.18);
      }
      if (idx === 2 || idx === 4 || idx === 10 || idx === 14) {
        this.playTablaDaya(0.11);
      }

      const fluteIdx = this.bansuriPhrase[idx];
      if (fluteIdx >= 0 && Math.floor(this.step / 16) % 2 === 0) {
        this.playBansuriNote(scale[fluteIdx], 0.34);
      }

      this.step = (this.step + 1) % 64;
    }, stepMs);
  }

  public stopFolkLoop() {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public startLandmarkAmbience() {
    if (this.ambienceTimer !== null || typeof window === 'undefined') return;
    this.ambienceTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.muted || !this.gameplayActive) return;

      const r = Math.random();
      if (
        this.landmark === 'সুন্দরবন' ||
        this.landmark === 'মুন্সীগঞ্জ সুন্দরবন' ||
        this.landmark === 'শরণখোলা সুন্দরবন' ||
        this.landmark === 'রাতারগুল জলারবন' ||
        this.landmark === 'মালনীছড়া চা বাগান' ||
        this.landmark === 'লাক্কাতুরা' ||
        this.landmark === 'চারঘাট আমবাগান' ||
        this.landmark === 'খাজুরা খেজুর বন' ||
        this.landmark === 'তালা আমবাগান' ||
        this.landmark === 'যশোর রোড' ||
        this.landmark === 'সিঙ্গাইর ও বিবি বেগনী মসজিদ'
      ) {
        if (this.isNight && r < 0.55) {
          this.playCricketChirp();
        } else if (r < 0.65) {
          this.playJungleBirdCall();
        } else if (r < 0.92) {
          this.playSongbirdChirp();
        }
      } else if (
        this.landmark === 'গল্লামারী ব্রিজ' ||
        this.landmark === 'জেলখানা ফেরিঘাট' ||
        this.landmark === 'ক্বীন ব্রিজ' ||
        this.landmark === 'টি বাঁধ' ||
        this.landmark === 'ভোলাগঞ্জ সাদা পাথর' ||
        this.landmark === 'জাফলং' ||
        this.landmark === 'ভবদহ বিল' ||
        this.landmark === 'নারদ নদ' ||
        this.landmark === 'হালতি বিল' ||
        this.landmark === 'চলনবিল' ||
        this.landmark === 'প্রাণসায়র খাল' ||
        this.landmark === 'দেবহাটা চিংড়ি ঘের' ||
        this.landmark === 'বুড়িগোয়ালিনী' ||
        this.landmark === 'ভৈরব নদ ঘাট' ||
        this.landmark === 'রামপাল ও দড়াটানা সেতু' ||
        this.landmark === 'মোংলা বন্দর' ||
        this.landmark === 'বাগেরহাট চিংড়ি পল্লী' ||
        this.landmark === 'পশুর নদী ও কটকা'
      ) {
        if (r < 0.32) {
          this.playFerryHorn(
            this.landmark === 'জেলখানা ফেরিঘাট' ||
              this.landmark === 'বুড়িগোয়ালিনী' ||
              this.landmark === 'ভৈরব নদ ঘাট' ||
              this.landmark === 'মোংলা বন্দর' ||
              this.landmark === 'পশুর নদী ও কটকা',
          );
        } else if (r < 0.82) {
          this.playRiverGullCall();
        }
      } else if (this.landmark === 'খালিশপুর শিপইয়ার্ড' || this.landmark === 'বেনাপোল স্থলবন্দর') {
        if (r < 0.28) {
          this.playFerryHorn(true);
        } else if (r < 0.56) {
          this.playShipyardClang();
        } else if (r < 0.8) {
          this.playRiverGullCall();
        }
      } else if (
        this.landmark === 'খুলনা বিশ্ববিদ্যালয়' ||
        this.landmark === 'Kuet campus' ||
        this.landmark === 'শাহজালাল বিশ্ববিদ্যালয়' ||
        this.landmark === 'রাজশাহী বিশ্ববিদ্যালয়' ||
        this.landmark === 'মাইকেল মধুসূদন কলেজ' ||
        this.landmark === 'সাতক্ষীরা সরকারি কলেজ' ||
        this.landmark === 'গদখালী ফুলের বাজার' ||
        this.landmark === 'মোজাফফর গার্ডেন'
      ) {
        if (r < 0.56) {
          this.playSongbirdChirp();
        } else if (!this.isNight && r < 0.8) {
          this.playDistantRickshawBell(true);
        }
      } else if (
        this.landmark === 'ষাট গম্বুজ মসজিদ' ||
        this.landmark === 'দরগাহ গেট' ||
        this.landmark === 'পুঠিয়া রাজবাড়ী' ||
        this.landmark === 'বাঘা মসজিদ' ||
        this.landmark === 'বরেন্দ্র জাদুঘর' ||
        this.landmark === 'চাঁচড়া শিবমন্দির' ||
        this.landmark === 'সাগরদাঁড়ি' ||
        this.landmark === 'রানী ভবানী রাজবাড়ী' ||
        this.landmark === 'উত্তরা গণভবন' ||
        this.landmark === 'শ্যামনগর জমিদার বাড়ি'
      ) {
        if (r < 0.55) {
          this.playDoveCoo();
        } else if (r < 0.85) {
          this.playSongbirdChirp();
        }
      } else if (this.landmark === 'সদরঘাট') {
        if (r < 0.42) {
          this.playFerryHorn(true);
        } else if (r < 0.72) {
          this.playRiverGullCall();
        } else if (r < 0.9) {
          this.playDistantRickshawBell(false);
        }
      } else if (this.landmark === 'ফার্মগেট' || this.landmark === 'উত্তরা দিয়াবাড়ি') {
        if (r < 0.36) {
          this.playMetroPassWhoosh();
        } else if (this.landmark === 'ফার্মগেট' && r < 0.72) {
          this.playDistantCityHorn();
        } else if (r < 0.9) {
          this.playSongbirdChirp();
        }
      } else if (this.landmark === 'ঢাকা বিশ্ববিদ্যালয়' || this.landmark === 'সংসদ ভবন' || this.landmark === 'জাতীয় স্মৃতিসৌধ') {
        if (r < 0.5) {
          this.playSongbirdChirp();
        } else if (r < 0.8) {
          this.playDoveCoo();
        }
      } else if (this.landmark === 'হাতিরঝিল') {
        if (r < 0.45) {
          this.playRiverGullCall();
        } else if (r < 0.8) {
          this.playDistantCityHorn();
        }
      } else {
        // Shibbari, সাহেব বাজার, দড়াটানা, মাদ্রাসা মোড়, পলাশপোল, চৌহাট্টা ও ব্যস্ত বাজার
        const nightQuiet = this.isNight ? 0.5 : 1;
        if (r < 0.38 * nightQuiet) {
          this.playMarketChatterSnippet(1.05);
        } else if (r < 0.68 * nightQuiet) {
          this.playDistantRickshawBell(false);
        } else if (r < 0.84 * nightQuiet) {
          this.playDistantCityHorn();
        } else if (!this.isNight && r < 0.96) {
          this.playSongbirdChirp();
        }
      }
      if (this.weather === 'fog' && Math.random() < 0.45) {
        this.playFogWindRustle(0.68);
      } else if (this.weather === 'storm' && Math.random() < 0.32) {
        this.playThunder(0.55);
      } else if (this.weather === 'rain' && Math.random() < 0.35) {
        this.playPuddleSplash(0.42);
      }
    }, 1480);
  }

  private playMetroPassWhoosh() {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(320, now);
    bp.frequency.exponentialRampToValueAtTime(1180, now + 0.35);
    bp.frequency.exponentialRampToValueAtTime(280, now + 0.85);
    bp.Q.value = 1.6;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.32);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now, Math.random() * 0.4, 0.92);
    src.stop(now + 0.95);

    const chime = this.ctx.createOscillator();
    const chimeGain = this.ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(660, now + 0.12);
    chime.frequency.setValueAtTime(880, now + 0.25);
    chimeGain.gain.setValueAtTime(0.001, now + 0.12);
    chimeGain.gain.linearRampToValueAtTime(0.055, now + 0.15);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    chime.connect(chimeGain);
    chimeGain.connect(this.sfxGain);
    chime.start(now + 0.12);
    chime.stop(now + 0.52);
  }

  private playDistantRickshawBell(soft = false) {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const baseFreq = 1920 + Math.random() * 520;
    const vol = soft ? 0.032 : 0.048;
    const rings = Math.random() < 0.65 ? [0, 0.095] : [0, 0.09, 0.21];
    rings.forEach((offset) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now + offset);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(vol, now + offset + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.11);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.12);
    });
  }

  private playMarketChatterSnippet(intensity = 1) {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    // 2-3 overlapping vowel-formant bursts simulating distant bazaar banter
    const syllables = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < syllables; i++) {
      const t = now + i * (0.11 + Math.random() * 0.05);
      const dur = 0.12 + Math.random() * 0.08;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const formant = this.ctx.createBiquadFilter();
      formant.type = 'bandpass';
      const startF = 440 + Math.random() * 480;
      formant.frequency.setValueAtTime(startF, t);
      formant.frequency.linearRampToValueAtTime(startF * (0.82 + Math.random() * 0.36), t + dur);
      formant.Q.value = 3.8;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.085 * intensity, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

      src.connect(formant);
      formant.connect(gain);
      gain.connect(this.sfxGain);
      src.start(t, Math.random() * 1.2, dur + 0.02);
      src.stop(t + dur + 0.03);
    }
  }

  private playDistantCityHorn() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const isAuto = Math.random() < 0.6;
    const base = isAuto ? 460 + Math.random() * 70 : 310 + Math.random() * 45;
    const pulses = isAuto ? [0, 0.12] : [0];
    pulses.forEach((off) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + off;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(base, t);
      filter.type = 'lowpass';
      filter.frequency.value = 820;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.042, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.11);
    });
  }

  private playBazaarClink() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2850 + Math.random() * 420, now);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.085);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  private playShipyardClang() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [290, 468].forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.048 / (idx + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.34);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.36);
    });
  }

  private playJungleBirdCall() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    // Two-tone Asian Koel / Sundarbans forest bird call
    const base = 1320 + Math.random() * 340;
    [0, 0.24].forEach((offset, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const startF = base * (idx === 0 ? 1 : 1.18);
      osc.frequency.setValueAtTime(startF, now + offset);
      osc.frequency.exponentialRampToValueAtTime(startF * 1.32, now + offset + 0.08);
      osc.frequency.exponentialRampToValueAtTime(startF * 0.92, now + offset + 0.17);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.11, now + offset + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.19);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.21);
    });
  }

  private playCricketChirp() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.065;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(4150 + (i % 2) * 140, t);
      gain.gain.setValueAtTime(0.04, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.042);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.048);
    }
  }

  private playRiverGullCall() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1650, now);
    osc.frequency.exponentialRampToValueAtTime(1080, now + 0.24);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  private playFerryHorn(deep = false) {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(deep ? 105 : 148, now);
    osc.frequency.linearRampToValueAtTime(deep ? 98 : 142, now + 0.85);
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.095, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.95);
  }

  private playSongbirdChirp() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const notes = [2100, 2650, 2380];
    notes.forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.085;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.18, t + 0.055);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.075);
    });
  }

  private playDoveCoo() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [0, 0.22, 0.4].forEach((off, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 1 ? 520 : 460, now + off);
      osc.frequency.exponentialRampToValueAtTime(410, now + off + 0.14);
      gain.gain.setValueAtTime(0.001, now + off);
      gain.gain.linearRampToValueAtTime(0.075, now + off + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + off + 0.16);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + off);
      osc.stop(now + off + 0.17);
    });
  }

  private playHeritageChime() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [392.0, 587.33, 783.99].forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + idx * 0.14;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.065 / (idx * 0.35 + 1), t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.95);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 1.0);
    });
  }

  private playDotaraPluck(freq: number, vol: number) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.992, now + 0.16);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.18);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  private playBansuriNote(freq: number, dur: number) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.96, now);
    osc.frequency.linearRampToValueAtTime(freq, now + 0.05);

    lfo.frequency.value = 5.5;
    lfoGain.gain.value = 4.2;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.02);
    lfo.stop(now + dur + 0.02);
  }

  private playDholBaya(vol: number) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(54, now + 0.12);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  private playTablaDaya(vol: number) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(270, now + 0.05);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playLaneSwitch() {
    this.ensureContext();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(410, now + 0.07);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playJump() {
    this.ensureContext();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(560, now + 0.14);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playNearMiss(combo = 1) {
    this.ensureContext();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const pitchBoost = Math.min(260, (combo - 1) * 28);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420 + pitchBoost, now);
    osc.frequency.exponentialRampToValueAtTime(920 + pitchBoost, now + 0.11);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playSlide() {
    this.ensureContext();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 600;
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playCoin() {
    this.ensureContext();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    [880, 1174.66].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.045);
      gain.gain.setValueAtTime(0.14, now + i * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.14);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.15);
    });
  }

  public playSundariBoost() {
    this.ensureContext();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    [293.66, 440, 587.33, 880].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.05);
      gain.gain.setValueAtTime(0.18, now + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.35);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.36);
    });
  }

  public playSlowMo() {
    this.ensureContext();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(784, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.42);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  public playRickshawBell() {
    this.ensureContext();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.08].forEach((offset) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2200, now + offset);
      gain.gain.setValueAtTime(0.09, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.07);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.08);
    });
  }

  public playCrash(shieldSaved = false) {
    this.ensureContext();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = shieldSaved ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(shieldSaved ? 340 : 160, now);
    osc.frequency.exponentialRampToValueAtTime(shieldSaved ? 120 : 42, now + 0.28);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.31);
  }

  // হাত দিয়ে চোর মারার সাউন্ড
  public playHandPunch() {
    this.ensureContext();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.085);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  // লাঠি দিয়ে চোর পেটানোর সাউন্ড
  public playLathiWhack() {
    this.ensureContext();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.11);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 820;
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  // মানচিত্র সম্পূর্ণ মোড বিজয় ফ্যানফেয়ার
  public playVictoryFanfare() {
    this.ensureContext();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.1;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.46);
    });
  }

  public playFootstep(
    surface: SurfaceKind,
    wet = false,
    intensity = 1,
    isLeftFoot = true,
  ) {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.muted || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const footPitch = isLeftFoot ? 0.96 : 1.04;

    if (surface === 'gravel') {
      // Loose construction gravel: staggered crisp granular crunches + low stone thud
      const grains = 3;
      for (let i = 0; i < grains; i++) {
        const t = now + i * (0.014 + Math.random() * 0.01);
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime((1650 + i * 520 + Math.random() * 450) * footPitch, t);
        bp.Q.value = 1.9;

        const g = this.ctx.createGain();
        const peak = (0.14 - i * 0.025) * intensity;
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(peak, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.036);

        src.connect(bp);
        bp.connect(g);
        g.connect(this.sfxGain);
        src.start(t, Math.random() * 1.4, 0.045);
        src.stop(t + 0.05);
      }

      const thump = this.ctx.createOscillator();
      const thumpGain = this.ctx.createGain();
      thump.type = 'triangle';
      thump.frequency.setValueAtTime(125 * footPitch, now);
      thump.frequency.exponentialRampToValueAtTime(58, now + 0.045);
      thumpGain.gain.setValueAtTime(0.09 * intensity, now);
      thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      thump.connect(thumpGain);
      thumpGain.connect(this.sfxGain);
      thump.start(now);
      thump.stop(now + 0.055);
    } else if (surface === 'bridge_metal') {
      // Rupsha Bridge: hollow metallic plate clink + structural deck resonance
      const clinkA = this.ctx.createOscillator();
      const clinkB = this.ctx.createOscillator();
      const clinkGain = this.ctx.createGain();
      clinkA.type = 'triangle';
      clinkB.type = 'sine';
      clinkA.frequency.setValueAtTime(415 * footPitch, now);
      clinkA.frequency.exponentialRampToValueAtTime(360 * footPitch, now + 0.11);
      clinkB.frequency.setValueAtTime(945 * footPitch, now);
      clinkB.frequency.exponentialRampToValueAtTime(860 * footPitch, now + 0.08);
      clinkGain.gain.setValueAtTime(0.001, now);
      clinkGain.gain.linearRampToValueAtTime(0.115 * intensity, now + 0.003);
      clinkGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.13);
      clinkA.connect(clinkGain);
      clinkB.connect(clinkGain);
      clinkGain.connect(this.sfxGain);
      clinkA.start(now);
      clinkB.start(now);
      clinkA.stop(now + 0.14);
      clinkB.stop(now + 0.14);

      // Hollow underside deck thud
      const hollow = this.ctx.createOscillator();
      const hollowGain = this.ctx.createGain();
      hollow.type = 'sine';
      hollow.frequency.setValueAtTime(152 * footPitch, now);
      hollow.frequency.exponentialRampToValueAtTime(84, now + 0.09);
      hollowGain.gain.setValueAtTime(0.11 * intensity, now);
      hollowGain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      hollow.connect(hollowGain);
      hollowGain.connect(this.sfxGain);
      hollow.start(now);
      hollow.stop(now + 0.1);
    } else if (surface === 'forest') {
      // Sundarbans forest floor: soft leafy rustle + damp earth cushion
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const rustleFilter = this.ctx.createBiquadFilter();
      rustleFilter.type = 'bandpass';
      rustleFilter.frequency.setValueAtTime(2550 * footPitch, now);
      rustleFilter.frequency.exponentialRampToValueAtTime(1350, now + 0.11);
      rustleFilter.Q.value = 0.95;

      const rustleGain = this.ctx.createGain();
      rustleGain.gain.setValueAtTime(0.001, now);
      rustleGain.gain.linearRampToValueAtTime(0.125 * intensity, now + 0.018);
      rustleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.125);

      src.connect(rustleFilter);
      rustleFilter.connect(rustleGain);
      rustleGain.connect(this.sfxGain);
      src.start(now, Math.random() * 1.4, 0.14);
      src.stop(now + 0.145);

      const earth = this.ctx.createOscillator();
      const earthGain = this.ctx.createGain();
      earth.type = 'sine';
      earth.frequency.setValueAtTime(84 * footPitch, now);
      earth.frequency.exponentialRampToValueAtTime(48, now + 0.055);
      earthGain.gain.setValueAtTime(0.065 * intensity, now);
      earthGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      earth.connect(earthGain);
      earthGain.connect(this.sfxGain);
      earth.start(now);
      earth.stop(now + 0.065);
    } else {
      // Standard paved asphalt road: clean sneaker sole tap
      const tap = this.ctx.createOscillator();
      const tapGain = this.ctx.createGain();
      tap.type = 'sine';
      tap.frequency.setValueAtTime(118 * footPitch, now);
      tap.frequency.exponentialRampToValueAtTime(54, now + 0.042);
      tapGain.gain.setValueAtTime(0.085 * intensity, now);
      tapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
      tap.connect(tapGain);
      tapGain.connect(this.sfxGain);
      tap.start(now);
      tap.stop(now + 0.052);

      const scuff = this.ctx.createBufferSource();
      scuff.buffer = this.noiseBuffer;
      const scuffFilter = this.ctx.createBiquadFilter();
      scuffFilter.type = 'bandpass';
      scuffFilter.frequency.value = 1150 * footPitch;
      scuffFilter.Q.value = 1.2;
      const scuffGain = this.ctx.createGain();
      scuffGain.gain.setValueAtTime(0.042 * intensity, now);
      scuffGain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
      scuff.connect(scuffFilter);
      scuffFilter.connect(scuffGain);
      scuffGain.connect(this.sfxGain);
      scuff.start(now, Math.random() * 1.4, 0.035);
      scuff.stop(now + 0.04);
    }

    if (wet) {
      const splashSrc = this.ctx.createBufferSource();
      splashSrc.buffer = this.noiseBuffer;
      const splashFilter = this.ctx.createBiquadFilter();
      splashFilter.type = 'bandpass';
      splashFilter.frequency.setValueAtTime(1950, now);
      splashFilter.frequency.exponentialRampToValueAtTime(980, now + 0.065);
      splashFilter.Q.value = 1.4;
      const splashGain = this.ctx.createGain();
      splashGain.gain.setValueAtTime(0.055 * intensity, now);
      splashGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      splashSrc.connect(splashFilter);
      splashFilter.connect(splashGain);
      splashGain.connect(this.sfxGain);
      splashSrc.start(now, Math.random() * 1.4, 0.08);
      splashSrc.stop(now + 0.085);
    }
  }

  public dispose() {
    this.stopFolkLoop();
    if (this.ambienceTimer !== null) {
      clearInterval(this.ambienceTimer);
      this.ambienceTimer = null;
    }
    try {
      this.rainSource?.stop();
      this.windSource?.stop();
      this.windLfo?.stop();
      this.riverSource?.stop();
      this.riverLfo?.stop();
      this.cityHumSource?.stop();
      this.chatterSource?.stop();
      this.chatterLfo1?.stop();
      this.chatterLfo2?.stop();
      this.fogOsc1?.stop();
      this.fogOsc2?.stop();
      this.fogRustleSource?.stop();
      this.fogRustleLfo?.stop();
      this.jungleSource?.stop();
      this.jungleLfo?.stop();
    } catch {
      // Ignore already stopped sources
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const folkAudio = new KhulnaFolkAudio();
