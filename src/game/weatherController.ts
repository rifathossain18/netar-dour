import * as THREE from 'three';
import {
  getOrderedLandmarksForDistrict,
  LANDMARK_LORE,
  ZONE_LEN,
} from '../services/landmarkLore';
import type {
  ChallengeModifierState,
  ClimateAuraKind,
  DistrictId,
  GameMode,
  GlobalChallengeEffectId,
  LandmarkId,
  ObstacleKind,
  RoadHazardAlert,
  RoadHazardKind,
  WeatherKind,
} from '../types/game';

export interface LandmarkTrafficProfile {
  trafficDoubleChance: number;
  trafficTripleChance: number;
  waveSpacingMin: number;
  waveSpacingMax: number;
  obstacleWeights: Record<ObstacleKind, number>;
}

export interface LandmarkClimateSpec {
  aura: ClimateAuraKind;
  auraLabelBn: string;
  signatureWeather: WeatherKind;
  weatherIntensityScale: number;
  weatherCalloutBn: string;
  weights: Record<WeatherKind, number>;
  skyTintHex: number;
  skyTintStrength: number;
  dirLightTintHex: number;
  hemiSkyTintHex: number;
  fogExtra: number;
  permanentMistMix: number;
  heatWaveIntensity: number;
  foliageOverlayMix: number;
  riverBloomMix: number;
  dustMix: number;
  sunScale: number;
  traffic: LandmarkTrafficProfile;
}

export const LANDMARK_CLIMATE_SPECS: Record<LandmarkId, LandmarkClimateSpec> = {
  Shibbari: {
    aura: 'monsoon_drizzle',
    auraLabelBn: 'মৌসুমি বর্ষণ',
    signatureWeather: 'rain',
    weatherIntensityScale: 1.4,
    weatherCalloutBn: 'শিববাড়িতে ভারী বর্ষণ ও রিকশা-বাসের ব্যস্ত মোড়!',
    weights: {clear: 0.22, rain: 0.58, fog: 0.08, storm: 0.12},
    skyTintHex: 0xfde68a,
    skyTintStrength: 0.06,
    dirLightTintHex: 0xfff3d6,
    hemiSkyTintHex: 0xbae6fd,
    fogExtra: 0.0002,
    permanentMistMix: 0,
    heatWaveIntensity: 0.06,
    foliageOverlayMix: 0,
    riverBloomMix: 0.05,
    dustMix: 1.0,
    sunScale: 1.03,
    traffic: {
      trafficDoubleChance: 0.68,
      trafficTripleChance: 0.18,
      waveSpacingMin: 18,
      waveSpacingMax: 23,
      obstacleWeights: {
        rickshaw: 0.25,
        auto_rickshaw: 0.24,
        easybike: 0.16,
        car: 0.13,
        bus: 0.11,
        truck: 0.03,
        barricade: 0.04,
        gate: 0.04,
        branch: 0,
        tide_surge: 0,
        monkey: 0,
      },
    },
  },
  ময়লাপোতা: {
    aura: 'bazaar_humid',
    auraLabelBn: 'নগর আর্দ্র বাতাস',
    signatureWeather: 'rain',
    weatherIntensityScale: 1.22,
    weatherCalloutBn: 'ময়লাপোতা মোড়ে ঝুম বৃষ্টি ও জমজমাট ট্রাফিক!',
    weights: {clear: 0.32, rain: 0.48, fog: 0.08, storm: 0.12},
    skyTintHex: 0xfdba74,
    skyTintStrength: 0.08,
    dirLightTintHex: 0xffe4b5,
    hemiSkyTintHex: 0xfde68a,
    fogExtra: 0.0008,
    permanentMistMix: 0.08,
    heatWaveIntensity: 0.12,
    foliageOverlayMix: 0,
    riverBloomMix: 0.05,
    dustMix: 0.9,
    sunScale: 1.0,
    traffic: {
      trafficDoubleChance: 0.66,
      trafficTripleChance: 0.16,
      waveSpacingMin: 18,
      waveSpacingMax: 23.5,
      obstacleWeights: {
        rickshaw: 0.28,
        auto_rickshaw: 0.22,
        easybike: 0.15,
        car: 0.09,
        bus: 0.08,
        truck: 0.03,
        barricade: 0.06,
        gate: 0.09,
        branch: 0,
        tide_surge: 0,
        monkey: 0,
      },
    },
  },
  'গল্লামারী ব্রিজ': {
    aura: 'river_mist',
    auraLabelBn: 'নদীর স্থায়ী কুয়াশা',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.5,
    weatherCalloutBn: 'গল্লামারী ব্রিজ ও রূপসার স্থায়ী নদীর কুয়াশা নেমেছে!',
    weights: {clear: 0.16, rain: 0.2, fog: 0.52, storm: 0.12},
    skyTintHex: 0x38bdf8,
    skyTintStrength: 0.18,
    dirLightTintHex: 0xcbeafe,
    hemiSkyTintHex: 0x7dd3fc,
    fogExtra: 0.0034,
    permanentMistMix: 0.62,
    heatWaveIntensity: 0,
    foliageOverlayMix: 0,
    riverBloomMix: 1.0,
    dustMix: 0.08,
    sunScale: 0.96,
    traffic: {
      trafficDoubleChance: 0.42,
      trafficTripleChance: 0.04,
      waveSpacingMin: 22,
      waveSpacingMax: 28,
      obstacleWeights: {
        rickshaw: 0.1,
        auto_rickshaw: 0.16,
        easybike: 0.12,
        car: 0.18,
        bus: 0.14,
        truck: 0.1,
        barricade: 0.05,
        gate: 0,
        branch: 0,
        tide_surge: 0.15,
        monkey: 0,
      },
    },
  },
  'খুলনা বিশ্ববিদ্যালয়': {
    aura: 'campus_breeze',
    auraLabelBn: 'ক্যাম্পাস নির্মল হাওয়া',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.0,
    weatherCalloutBn: 'বিশ্ববিদ্যালয় রোডে সবুজ নির্মল বাতাস!',
    weights: {clear: 0.48, rain: 0.34, fog: 0.1, storm: 0.08},
    skyTintHex: 0x86efac,
    skyTintStrength: 0.1,
    dirLightTintHex: 0xf0fdf4,
    hemiSkyTintHex: 0xa7f3d0,
    fogExtra: 0.0005,
    permanentMistMix: 0.05,
    heatWaveIntensity: 0.05,
    foliageOverlayMix: 0.25,
    riverBloomMix: 0.08,
    dustMix: 0.22,
    sunScale: 1.04,
    traffic: {
      trafficDoubleChance: 0.36,
      trafficTripleChance: 0,
      waveSpacingMin: 22.5,
      waveSpacingMax: 28.5,
      obstacleWeights: {
        rickshaw: 0.22,
        auto_rickshaw: 0.16,
        easybike: 0.12,
        car: 0.18,
        bus: 0.14,
        truck: 0,
        barricade: 0.1,
        gate: 0.08,
        branch: 0,
        tide_surge: 0,
        monkey: 0,
      },
    },
  },
  সোনাডাঙ্গা: {
    aura: 'bazaar_humid',
    auraLabelBn: 'টার্মিনাল ঝোড়ো হাওয়া',
    signatureWeather: 'storm',
    weatherIntensityScale: 1.32,
    weatherCalloutBn: 'সোনাডাঙ্গা বাস টার্মিনালে ঝোড়ো হাওয়া ও যানজট!',
    weights: {clear: 0.24, rain: 0.34, fog: 0.1, storm: 0.32},
    skyTintHex: 0xfbbf24,
    skyTintStrength: 0.1,
    dirLightTintHex: 0xfef3c7,
    hemiSkyTintHex: 0xfcd34d,
    fogExtra: 0.0011,
    permanentMistMix: 0.1,
    heatWaveIntensity: 0.18,
    foliageOverlayMix: 0,
    riverBloomMix: 0.06,
    dustMix: 0.85,
    sunScale: 1.01,
    traffic: {
      trafficDoubleChance: 0.72,
      trafficTripleChance: 0.22,
      waveSpacingMin: 17.5,
      waveSpacingMax: 22.5,
      obstacleWeights: {
        rickshaw: 0.14,
        auto_rickshaw: 0.24,
        easybike: 0.16,
        car: 0.12,
        bus: 0.24,
        truck: 0.05,
        barricade: 0.03,
        gate: 0.02,
        branch: 0,
        tide_surge: 0,
        monkey: 0,
      },
    },
  },
  'জেলখানা ফেরিঘাট': {
    aura: 'river_mist',
    auraLabelBn: 'ভৈরব নদীর কুয়াশা',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.56,
    weatherCalloutBn: 'জেলখানা ফেরিঘাটে ভৈরব নদীর স্থায়ী কুয়াশা ও জোয়ার!',
    weights: {clear: 0.14, rain: 0.18, fog: 0.56, storm: 0.12},
    skyTintHex: 0x0ea5e9,
    skyTintStrength: 0.2,
    dirLightTintHex: 0xbae6fd,
    hemiSkyTintHex: 0x38bdf8,
    fogExtra: 0.0038,
    permanentMistMix: 0.68,
    heatWaveIntensity: 0,
    foliageOverlayMix: 0,
    riverBloomMix: 0.96,
    dustMix: 0.05,
    sunScale: 0.94,
    traffic: {
      trafficDoubleChance: 0.38,
      trafficTripleChance: 0,
      waveSpacingMin: 23,
      waveSpacingMax: 29,
      obstacleWeights: {
        rickshaw: 0.06,
        auto_rickshaw: 0.14,
        easybike: 0.08,
        car: 0.16,
        bus: 0.14,
        truck: 0.12,
        barricade: 0.06,
        gate: 0,
        branch: 0,
        tide_surge: 0.24,
        monkey: 0,
      },
    },
  },
  'খালিশপুর শিপইয়ার্ড': {
    aura: 'industrial_haze',
    auraLabelBn: 'শিপইয়ার্ড ধোঁয়াশা',
    signatureWeather: 'storm',
    weatherIntensityScale: 1.34,
    weatherCalloutBn: 'খালিশপুর শিপইয়ার্ডে শিল্পাঞ্চল ধোঁয়াশা ও ঝড়!',
    weights: {clear: 0.2, rain: 0.24, fog: 0.24, storm: 0.32},
    skyTintHex: 0x94a3b8,
    skyTintStrength: 0.18,
    dirLightTintHex: 0xfde68a,
    hemiSkyTintHex: 0x94a3b8,
    fogExtra: 0.0029,
    permanentMistMix: 0.32,
    heatWaveIntensity: 0.2,
    foliageOverlayMix: 0,
    riverBloomMix: 0.32,
    dustMix: 0.95,
    sunScale: 0.91,
    traffic: {
      trafficDoubleChance: 0.48,
      trafficTripleChance: 0.08,
      waveSpacingMin: 21.5,
      waveSpacingMax: 27,
      obstacleWeights: {
        rickshaw: 0.06,
        auto_rickshaw: 0.12,
        easybike: 0.08,
        car: 0.1,
        bus: 0.12,
        truck: 0.28,
        barricade: 0.14,
        gate: 0.1,
        branch: 0,
        tide_surge: 0,
        monkey: 0,
      },
    },
  },
  'Kuet campus': {
    aura: 'campus_breeze',
    auraLabelBn: 'সবুজ ক্যাম্পাস বাতাস',
    signatureWeather: 'rain',
    weatherIntensityScale: 1.08,
    weatherCalloutBn: 'কুয়েট ক্যাম্পাসে কৃষ্ণচূড়া ও বৃষ্টির পরশ!',
    weights: {clear: 0.42, rain: 0.4, fog: 0.1, storm: 0.08},
    skyTintHex: 0x6ee7b7,
    skyTintStrength: 0.09,
    dirLightTintHex: 0xecfdf5,
    hemiSkyTintHex: 0x6ee7b7,
    fogExtra: 0.0006,
    permanentMistMix: 0.06,
    heatWaveIntensity: 0.05,
    foliageOverlayMix: 0.28,
    riverBloomMix: 0.08,
    dustMix: 0.2,
    sunScale: 1.03,
    traffic: {
      trafficDoubleChance: 0.34,
      trafficTripleChance: 0,
      waveSpacingMin: 23,
      waveSpacingMax: 29,
      obstacleWeights: {
        rickshaw: 0.2,
        auto_rickshaw: 0.16,
        easybike: 0.1,
        car: 0.22,
        bus: 0.16,
        truck: 0,
        barricade: 0.1,
        gate: 0.06,
        branch: 0,
        tide_surge: 0,
        monkey: 0,
      },
    },
  },
  'ষাট গম্বুজ মসজিদ': {
    aura: 'heritage_warmth',
    auraLabelBn: 'ঐতিহ্যবাহী সোনালি আভা',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.15,
    weatherCalloutBn: 'ষাট গম্বুজ প্রাঙ্গণে প্রশান্ত ঐতিহ্যবাহী আবহাওয়া!',
    weights: {clear: 0.38, rain: 0.18, fog: 0.36, storm: 0.08},
    skyTintHex: 0xf59e0b,
    skyTintStrength: 0.13,
    dirLightTintHex: 0xfde68a,
    hemiSkyTintHex: 0xfcd34d,
    fogExtra: 0.0014,
    permanentMistMix: 0.2,
    heatWaveIntensity: 0.28,
    foliageOverlayMix: 0.32,
    riverBloomMix: 0.22,
    dustMix: 0.35,
    sunScale: 1.0,
    traffic: {
      trafficDoubleChance: 0.22,
      trafficTripleChance: 0,
      waveSpacingMin: 25.5,
      waveSpacingMax: 32,
      obstacleWeights: {
        rickshaw: 0.16,
        auto_rickshaw: 0.12,
        easybike: 0.06,
        car: 0.12,
        bus: 0.1,
        truck: 0,
        barricade: 0.28,
        gate: 0.16,
        branch: 0,
        tide_surge: 0,
        monkey: 0,
      },
    },
  },
  সুন্দরবন: {
    aura: 'tropical_heat_wave',
    auraLabelBn: 'ক্রান্তীয় তাপপ্রবাহ ও অরণ্য',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.48,
    weatherCalloutBn: 'সুন্দরবনে ক্রান্তীয় তাপপ্রবাহ — খোলা অরণ্য পথ ও নদী নৌকা!',
    weights: {clear: 0.34, rain: 0.22, fog: 0.24, storm: 0.2},
    skyTintHex: 0x0f766e,
    skyTintStrength: 0.22,
    dirLightTintHex: 0xfef08a,
    hemiSkyTintHex: 0x34d399,
    fogExtra: 0.0036,
    permanentMistMix: 0.22,
    heatWaveIntensity: 0.85,
    foliageOverlayMix: 1.0,
    riverBloomMix: 0.28,
    dustMix: 0,
    sunScale: 1.12,
    traffic: {
      trafficDoubleChance: 0.2,
      trafficTripleChance: 0,
      waveSpacingMin: 26,
      waveSpacingMax: 34,
      // সুন্দরবনের ভেতরে শহরের যানবাহন নেই — খোলা পথ, গাছের ডাল, বানর ও জোয়ার!
      obstacleWeights: {
        rickshaw: 0,
        auto_rickshaw: 0,
        easybike: 0,
        car: 0,
        bus: 0,
        truck: 0,
        barricade: 0.18,
        gate: 0.06,
        branch: 0.34,
        tide_surge: 0.12,
        monkey: 0.3,
      },
    },
  },

  // ঢাকা জেলা — ১০টি আলাদা স্থানের আবহাওয়া ও ট্রাফিক প্রোফাইল
  সদরঘাট: {
    aura: 'river_mist',
    auraLabelBn: 'বুড়িগঙ্গার জলীয় বাষ্প ও কুয়াশা',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.38,
    weatherCalloutBn: 'সদরঘাটে বুড়িগঙ্গার ঘন কুয়াশা ও লঞ্চ ঘাটের ব্যস্ততা!',
    weights: {clear: 0.2, rain: 0.26, fog: 0.44, storm: 0.1},
    skyTintHex: 0x38bdf8,
    skyTintStrength: 0.16,
    dirLightTintHex: 0xe0f2fe,
    hemiSkyTintHex: 0x7dd3fc,
    fogExtra: 0.0028,
    permanentMistMix: 0.5,
    heatWaveIntensity: 0.05,
    foliageOverlayMix: 0,
    riverBloomMix: 0.92,
    dustMix: 0.2,
    sunScale: 0.96,
    traffic: {
      trafficDoubleChance: 0.62,
      trafficTripleChance: 0.14,
      waveSpacingMin: 18.5,
      waveSpacingMax: 24,
      obstacleWeights: {
        rickshaw: 0.3,
        auto_rickshaw: 0.2,
        easybike: 0.08,
        car: 0.1,
        bus: 0.1,
        truck: 0.08,
        barricade: 0.06,
        gate: 0,
        branch: 0,
        tide_surge: 0.08,
        monkey: 0,
      },
    },
  },
  গুলিস্তান: {
    aura: 'bazaar_humid',
    auraLabelBn: 'নগরীর উষ্ণ ও ধূলিময় বাতাস',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.24,
    weatherCalloutBn: 'গুলিস্তান জিরো পয়েন্টে শহরের ঘন যানজট ও হর্ন!',
    weights: {clear: 0.38, rain: 0.34, fog: 0.1, storm: 0.18},
    skyTintHex: 0xfb923c,
    skyTintStrength: 0.12,
    dirLightTintHex: 0xffedd5,
    hemiSkyTintHex: 0xfdba74,
    fogExtra: 0.0011,
    permanentMistMix: 0.08,
    heatWaveIntensity: 0.28,
    foliageOverlayMix: 0,
    riverBloomMix: 0.04,
    dustMix: 1.0,
    sunScale: 1.04,
    traffic: {
      trafficDoubleChance: 0.74,
      trafficTripleChance: 0.24,
      waveSpacingMin: 17,
      waveSpacingMax: 22,
      obstacleWeights: {
        rickshaw: 0.24,
        auto_rickshaw: 0.24,
        easybike: 0.08,
        car: 0.14,
        bus: 0.2,
        truck: 0.04,
        barricade: 0.04,
        gate: 0.02,
        branch: 0,
        tide_surge: 0,
        monkey: 0,
      },
    },
  },
  মতিঝিল: {
    aura: 'industrial_haze',
    auraLabelBn: 'বাণিজ্যিক নগরী ও বর্ষা আভাস',
    signatureWeather: 'rain',
    weatherIntensityScale: 1.32,
    weatherCalloutBn: 'মতিঝিল শাপলা চত্বরে অফিস-বেলার বর্ষণ ও গাড়ি!',
    weights: {clear: 0.26, rain: 0.46, fog: 0.12, storm: 0.16},
    skyTintHex: 0x60a5fa,
    skyTintStrength: 0.12,
    dirLightTintHex: 0xeff6ff,
    hemiSkyTintHex: 0x93c5fd,
    fogExtra: 0.0009,
    permanentMistMix: 0.12,
    heatWaveIntensity: 0.12,
    foliageOverlayMix: 0,
    riverBloomMix: 0.1,
    dustMix: 0.55,
    sunScale: 0.99,
    traffic: {
      trafficDoubleChance: 0.68,
      trafficTripleChance: 0.18,
      waveSpacingMin: 18,
      waveSpacingMax: 23,
      obstacleWeights: {
        rickshaw: 0.12,
        auto_rickshaw: 0.18,
        easybike: 0.05,
        car: 0.34,
        bus: 0.22,
        truck: 0.03,
        barricade: 0.04,
        gate: 0.02,
        branch: 0,
        tide_surge: 0,
        monkey: 0,
      },
    },
  },
  'ঢাকা বিশ্ববিদ্যালয়': {
    aura: 'campus_breeze',
    auraLabelBn: 'কার্জন হল সবুজ শীতল হাওয়া',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.02,
    weatherCalloutBn: 'ঢাবি কার্জন হল ও টিএসসি প্রাঙ্গণে মিষ্টি বাতাস!',
    weights: {clear: 0.48, rain: 0.34, fog: 0.1, storm: 0.08},
    skyTintHex: 0xfca5a5,
    skyTintStrength: 0.08,
    dirLightTintHex: 0xfef2f2,
    hemiSkyTintHex: 0x86efac,
    fogExtra: 0.0005,
    permanentMistMix: 0.06,
    heatWaveIntensity: 0.05,
    foliageOverlayMix: 0.34,
    riverBloomMix: 0.06,
    dustMix: 0.18,
    sunScale: 1.04,
    traffic: {
      trafficDoubleChance: 0.36,
      trafficTripleChance: 0,
      waveSpacingMin: 22.5,
      waveSpacingMax: 28.5,
      obstacleWeights: {
        rickshaw: 0.32,
        auto_rickshaw: 0.16,
        easybike: 0.06,
        car: 0.2,
        bus: 0.1,
        truck: 0,
        barricade: 0.1,
        gate: 0.06,
        branch: 0,
        tide_surge: 0,
        monkey: 0,
      },
    },
  },
  ফার্মগেট: {
    aura: 'monsoon_drizzle',
    auraLabelBn: 'মেট্রোরেল উড়াল-বাতাস ও ঘন বর্ষণ',
    signatureWeather: 'storm',
    weatherIntensityScale: 1.45,
    weatherCalloutBn: 'ফার্মগেট মেট্রো পিলারের নিচে কালবৈশাখী ও যানজট!',
    weights: {clear: 0.2, rain: 0.38, fog: 0.1, storm: 0.32},
    skyTintHex: 0x2dd4bf,
    skyTintStrength: 0.13,
    dirLightTintHex: 0xe2e8f0,
    hemiSkyTintHex: 0x5eead4,
    fogExtra: 0.0014,
    permanentMistMix: 0.14,
    heatWaveIntensity: 0.14,
    foliageOverlayMix: 0,
    riverBloomMix: 0.12,
    dustMix: 0.72,
    sunScale: 0.95,
    traffic: {
      trafficDoubleChance: 0.72,
      trafficTripleChance: 0.2,
      waveSpacingMin: 17.5,
      waveSpacingMax: 22.5,
      obstacleWeights: {
        rickshaw: 0.14,
        auto_rickshaw: 0.22,
        easybike: 0.08,
        car: 0.2,
        bus: 0.26,
        truck: 0.04,
        barricade: 0.04,
        gate: 0.02,
        branch: 0,
        tide_surge: 0,
        monkey: 0,
      },
    },
  },
  'সংসদ ভবন': {
    aura: 'heritage_warmth',
    auraLabelBn: 'শেরেবাংলা নগর প্রশান্ত রোদ ও লেক',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.1,
    weatherCalloutBn: 'মানিক মিয়া এভিনিউতে প্রশস্ত পথ ও ক্রিসেন্ট লেকের হাওয়া!',
    weights: {clear: 0.46, rain: 0.24, fog: 0.2, storm: 0.1},
    skyTintHex: 0xfde68a,
    skyTintStrength: 0.11,
    dirLightTintHex: 0xfef3c7,
    hemiSkyTintHex: 0xbae6fd,
    fogExtra: 0.0007,
    permanentMistMix: 0.14,
    heatWaveIntensity: 0.16,
    foliageOverlayMix: 0.18,
    riverBloomMix: 0.45,
    dustMix: 0.12,
    sunScale: 1.08,
    traffic: {
      trafficDoubleChance: 0.44,
      trafficTripleChance: 0.06,
      waveSpacingMin: 21.5,
      waveSpacingMax: 27,
      obstacleWeights: {
        rickshaw: 0.06,
        auto_rickshaw: 0.14,
        easybike: 0.04,
        car: 0.4,
        bus: 0.16,
        truck: 0.02,
        barricade: 0.12,
        gate: 0.06,
        branch: 0,
        tide_surge: 0,
        monkey: 0,
      },
    },
  },
  হাতিরঝিল: {
    aura: 'river_mist',
    auraLabelBn: 'হাতিরঝিল লেক মিস্ট ও জল-প্রতিফলন',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.48,
    weatherCalloutBn: 'হাতিরঝিল আর্চ সেতুতে ঝিলের কুয়াশা ও ঝলমলে আলো!',
    weights: {clear: 0.18, rain: 0.26, fog: 0.44, storm: 0.12},
    skyTintHex: 0x38bdf8,
    skyTintStrength: 0.19,
    dirLightTintHex: 0xdbeafe,
    hemiSkyTintHex: 0x67e8f9,
    fogExtra: 0.0031,
    permanentMistMix: 0.56,
    heatWaveIntensity: 0,
    foliageOverlayMix: 0.1,
    riverBloomMix: 1.0,
    dustMix: 0.06,
    sunScale: 0.97,
    traffic: {
      trafficDoubleChance: 0.5,
      trafficTripleChance: 0.08,
      waveSpacingMin: 20.5,
      waveSpacingMax: 26,
      obstacleWeights: {
        rickshaw: 0.08,
        auto_rickshaw: 0.2,
        easybike: 0.06,
        car: 0.34,
        bus: 0.12,
        truck: 0.02,
        barricade: 0.08,
        gate: 0,
        branch: 0,
        tide_surge: 0.1,
        monkey: 0,
      },
    },
  },
  'মিরপুর ১০': {
    aura: 'monsoon_drizzle',
    auraLabelBn: 'স্টেডিয়াম চত্বর ও ঝোড়ো বৃষ্টি',
    signatureWeather: 'rain',
    weatherIntensityScale: 1.38,
    weatherCalloutBn: 'মিরপুর-১০ ও স্টেডিয়াম মোড়ে ঝুম বৃষ্টি ও ট্রাফিক!',
    weights: {clear: 0.24, rain: 0.46, fog: 0.1, storm: 0.2},
    skyTintHex: 0x34d399,
    skyTintStrength: 0.1,
    dirLightTintHex: 0xecfdf5,
    hemiSkyTintHex: 0x6ee7b7,
    fogExtra: 0.0012,
    permanentMistMix: 0.12,
    heatWaveIntensity: 0.12,
    foliageOverlayMix: 0,
    riverBloomMix: 0.1,
    dustMix: 0.78,
    sunScale: 0.99,
    traffic: {
      trafficDoubleChance: 0.66,
      trafficTripleChance: 0.16,
      waveSpacingMin: 18,
      waveSpacingMax: 23.5,
      obstacleWeights: {
        rickshaw: 0.24,
        auto_rickshaw: 0.22,
        easybike: 0.1,
        car: 0.16,
        bus: 0.18,
        truck: 0.04,
        barricade: 0.04,
        gate: 0.02,
        branch: 0,
        tide_surge: 0,
        monkey: 0,
      },
    },
  },
  'উত্তরা দিয়াবাড়ি': {
    aura: 'campus_breeze',
    auraLabelBn: 'দিয়াবাড়ি কাশবন ও তুরাগ হাওয়া',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.24,
    weatherCalloutBn: 'উত্তরা দিয়াবাড়িতে কাশবনের ঠাণ্ডা বাতাস ও হালকা কুয়াশা!',
    weights: {clear: 0.36, rain: 0.22, fog: 0.34, storm: 0.08},
    skyTintHex: 0xa7f3d0,
    skyTintStrength: 0.12,
    dirLightTintHex: 0xf0fdfa,
    hemiSkyTintHex: 0x99f6e4,
    fogExtra: 0.0018,
    permanentMistMix: 0.28,
    heatWaveIntensity: 0.06,
    foliageOverlayMix: 0.25,
    riverBloomMix: 0.24,
    dustMix: 0.15,
    sunScale: 1.05,
    traffic: {
      trafficDoubleChance: 0.36,
      trafficTripleChance: 0,
      waveSpacingMin: 23,
      waveSpacingMax: 29,
      obstacleWeights: {
        rickshaw: 0.12,
        auto_rickshaw: 0.16,
        easybike: 0.08,
        car: 0.28,
        bus: 0.14,
        truck: 0.08,
        barricade: 0.1,
        gate: 0.04,
        branch: 0,
        tide_surge: 0,
        monkey: 0,
      },
    },
  },
  'জাতীয় স্মৃতিসৌধ': {
    aura: 'heritage_warmth',
    auraLabelBn: 'সাভার বিজয় উদ্যান ও স্বর্ণালী আভা',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.18,
    weatherCalloutBn: 'সাভার জাতীয় স্মৃতিসৌধে গর্বের শেষ প্রান্তর — বিজয় সন্নিকটে!',
    weights: {clear: 0.52, rain: 0.18, fog: 0.22, storm: 0.08},
    skyTintHex: 0xfbbf24,
    skyTintStrength: 0.16,
    dirLightTintHex: 0xfef3c7,
    hemiSkyTintHex: 0x86efac,
    fogExtra: 0.0012,
    permanentMistMix: 0.16,
    heatWaveIntensity: 0.18,
    foliageOverlayMix: 0.45,
    riverBloomMix: 0.32,
    dustMix: 0.08,
    sunScale: 1.1,
    traffic: {
      trafficDoubleChance: 0.22,
      trafficTripleChance: 0,
      waveSpacingMin: 25.5,
      waveSpacingMax: 33,
      obstacleWeights: {
        rickshaw: 0.06,
        auto_rickshaw: 0.08,
        easybike: 0,
        car: 0.14,
        bus: 0.08,
        truck: 0,
        barricade: 0.32,
        gate: 0.18,
        branch: 0.14,
        tide_surge: 0,
        monkey: 0,
      },
    },
  },

  // =========================================================================
  // সিলেট জেলা — বৃষ্টি-পাহাড়-চা বাগান ও পাথুরে নদীর জলবায়ু
  // =========================================================================
  'ক্বীন ব্রিজ': {
    aura: 'river_mist',
    auraLabelBn: 'সুরমা নদীর বাতাস ও হালকা কুয়াশা',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.42,
    weatherCalloutBn: 'ক্বীন ব্রিজে সুরমা নদীর শীতল কুয়াশা ও রিকশার স্রোত!',
    weights: {clear: 0.2, rain: 0.34, fog: 0.38, storm: 0.08},
    skyTintHex: 0x38bdf8,
    skyTintStrength: 0.17,
    dirLightTintHex: 0xe0f2fe,
    hemiSkyTintHex: 0x7dd3fc,
    fogExtra: 0.0028,
    permanentMistMix: 0.52,
    heatWaveIntensity: 0,
    foliageOverlayMix: 0,
    riverBloomMix: 0.94,
    dustMix: 0.14,
    sunScale: 0.96,
    traffic: {
      trafficDoubleChance: 0.6,
      trafficTripleChance: 0.12,
      waveSpacingMin: 18.5,
      waveSpacingMax: 24,
      obstacleWeights: {rickshaw: 0.32, auto_rickshaw: 0.24, easybike: 0.1, car: 0.12, bus: 0.08, truck: 0.04, barricade: 0.04, gate: 0, branch: 0, tide_surge: 0.06, monkey: 0},
    },
  },
  'আলী আমজাদের ঘড়িঘর': {
    aura: 'heritage_warmth',
    auraLabelBn: 'চাঁদনী ঘাট ঐতিহ্যবাহী বর্ষা আভা',
    signatureWeather: 'rain',
    weatherIntensityScale: 1.28,
    weatherCalloutBn: 'আলী আমজাদের ঘড়িঘরে ঝিরিঝিরি বৃষ্টি ও ঘাট রোড!',
    weights: {clear: 0.28, rain: 0.48, fog: 0.16, storm: 0.08},
    skyTintHex: 0xfca5a5,
    skyTintStrength: 0.1,
    dirLightTintHex: 0xfef3c7,
    hemiSkyTintHex: 0xbae6fd,
    fogExtra: 0.0011,
    permanentMistMix: 0.16,
    heatWaveIntensity: 0.08,
    foliageOverlayMix: 0,
    riverBloomMix: 0.42,
    dustMix: 0.45,
    sunScale: 1.0,
    traffic: {
      trafficDoubleChance: 0.64,
      trafficTripleChance: 0.14,
      waveSpacingMin: 18,
      waveSpacingMax: 23.5,
      obstacleWeights: {rickshaw: 0.3, auto_rickshaw: 0.24, easybike: 0.12, car: 0.12, bus: 0.1, truck: 0.02, barricade: 0.06, gate: 0.04, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'দরগাহ গেট': {
    aura: 'heritage_warmth',
    auraLabelBn: 'পূণ্যভূমির শান্ত পবিত্র হাওয়া',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.06,
    weatherCalloutBn: 'হযরত শাহজালাল (রহ.) দরগাহ গেটে প্রশান্ত সকাল!',
    weights: {clear: 0.44, rain: 0.34, fog: 0.16, storm: 0.06},
    skyTintHex: 0xfde68a,
    skyTintStrength: 0.1,
    dirLightTintHex: 0xfffbeb,
    hemiSkyTintHex: 0xd9f99d,
    fogExtra: 0.0007,
    permanentMistMix: 0.12,
    heatWaveIntensity: 0.05,
    foliageOverlayMix: 0.12,
    riverBloomMix: 0.08,
    dustMix: 0.2,
    sunScale: 1.05,
    traffic: {
      trafficDoubleChance: 0.5,
      trafficTripleChance: 0.08,
      waveSpacingMin: 20,
      waveSpacingMax: 25.5,
      obstacleWeights: {rickshaw: 0.28, auto_rickshaw: 0.24, easybike: 0.1, car: 0.14, bus: 0.08, truck: 0, barricade: 0.08, gate: 0.08, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  চৌহাট্টা: {
    aura: 'monsoon_drizzle',
    auraLabelBn: 'সিলেটি ঝুম বৃষ্টি ও ব্যস্ত মোড়',
    signatureWeather: 'rain',
    weatherIntensityScale: 1.44,
    weatherCalloutBn: 'চৌহাট্টা মোড়ে সিলেটি ঝুম বৃষ্টি ও সিএনজির ভিড়!',
    weights: {clear: 0.18, rain: 0.58, fog: 0.1, storm: 0.14},
    skyTintHex: 0x60a5fa,
    skyTintStrength: 0.12,
    dirLightTintHex: 0xe2e8f0,
    hemiSkyTintHex: 0x93c5fd,
    fogExtra: 0.0012,
    permanentMistMix: 0.14,
    heatWaveIntensity: 0.04,
    foliageOverlayMix: 0,
    riverBloomMix: 0.08,
    dustMix: 0.42,
    sunScale: 0.96,
    traffic: {
      trafficDoubleChance: 0.7,
      trafficTripleChance: 0.18,
      waveSpacingMin: 17.5,
      waveSpacingMax: 22.5,
      obstacleWeights: {rickshaw: 0.22, auto_rickshaw: 0.34, easybike: 0.08, car: 0.16, bus: 0.1, truck: 0.02, barricade: 0.04, gate: 0.04, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'মালনীছড়া চা বাগান': {
    aura: 'campus_breeze',
    auraLabelBn: 'সবুজ চা বাগানের বর্ষণ ও কুয়াশা',
    signatureWeather: 'rain',
    weatherIntensityScale: 1.38,
    weatherCalloutBn: 'মালনীছড়া চা বাগানে সতেজ বৃষ্টি ও টিলার কুয়াশা!',
    weights: {clear: 0.26, rain: 0.46, fog: 0.22, storm: 0.06},
    skyTintHex: 0x34d399,
    skyTintStrength: 0.18,
    dirLightTintHex: 0xecfdf5,
    hemiSkyTintHex: 0x6ee7b7,
    fogExtra: 0.0018,
    permanentMistMix: 0.3,
    heatWaveIntensity: 0,
    foliageOverlayMix: 0.72,
    riverBloomMix: 0.06,
    dustMix: 0,
    sunScale: 1.02,
    traffic: {
      trafficDoubleChance: 0.3,
      trafficTripleChance: 0,
      waveSpacingMin: 24,
      waveSpacingMax: 30,
      obstacleWeights: {rickshaw: 0.14, auto_rickshaw: 0.2, easybike: 0.06, car: 0.22, bus: 0.06, truck: 0, barricade: 0.12, gate: 0.06, branch: 0.14, tide_surge: 0, monkey: 0},
    },
  },
  লাক্কাতুরা: {
    aura: 'monsoon_drizzle',
    auraLabelBn: 'টিলা ও স্টেডিয়াম বর্ষণ',
    signatureWeather: 'rain',
    weatherIntensityScale: 1.42,
    weatherCalloutBn: 'লাক্কাতুরা চা বাগান ও স্টেডিয়াম রোডে ঝুম বৃষ্টি!',
    weights: {clear: 0.24, rain: 0.5, fog: 0.18, storm: 0.08},
    skyTintHex: 0x2dd4bf,
    skyTintStrength: 0.16,
    dirLightTintHex: 0xf0fdfa,
    hemiSkyTintHex: 0x5eead4,
    fogExtra: 0.0016,
    permanentMistMix: 0.25,
    heatWaveIntensity: 0,
    foliageOverlayMix: 0.58,
    riverBloomMix: 0.08,
    dustMix: 0.06,
    sunScale: 1.0,
    traffic: {
      trafficDoubleChance: 0.34,
      trafficTripleChance: 0,
      waveSpacingMin: 23,
      waveSpacingMax: 29,
      obstacleWeights: {rickshaw: 0.12, auto_rickshaw: 0.22, easybike: 0.08, car: 0.24, bus: 0.12, truck: 0.02, barricade: 0.1, gate: 0.04, branch: 0.06, tide_surge: 0, monkey: 0},
    },
  },
  'শাহজালাল বিশ্ববিদ্যালয়': {
    aura: 'campus_breeze',
    auraLabelBn: 'এক কিলো রোড পাহাড়ি হাওয়া',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.08,
    weatherCalloutBn: 'শাবিপ্রবির এক কিলো রোডে সবুজ টিলার সতেজ বাতাস!',
    weights: {clear: 0.45, rain: 0.35, fog: 0.12, storm: 0.08},
    skyTintHex: 0x86efac,
    skyTintStrength: 0.12,
    dirLightTintHex: 0xf0fdf4,
    hemiSkyTintHex: 0xa7f3d0,
    fogExtra: 0.0008,
    permanentMistMix: 0.1,
    heatWaveIntensity: 0.04,
    foliageOverlayMix: 0.35,
    riverBloomMix: 0.06,
    dustMix: 0.12,
    sunScale: 1.05,
    traffic: {
      trafficDoubleChance: 0.36,
      trafficTripleChance: 0,
      waveSpacingMin: 23,
      waveSpacingMax: 29,
      obstacleWeights: {rickshaw: 0.22, auto_rickshaw: 0.22, easybike: 0.06, car: 0.2, bus: 0.14, truck: 0, barricade: 0.1, gate: 0.06, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'রাতারগুল জলারবন': {
    aura: 'river_mist',
    auraLabelBn: 'জলারবন কুয়াশা ও অরণ্য ছায়া',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.54,
    weatherCalloutBn: 'রাতারগুল জলারবনে হিজল-করচের কুয়াশা ও জলের পথ!',
    weights: {clear: 0.16, rain: 0.32, fog: 0.44, storm: 0.08},
    skyTintHex: 0x0ea5e9,
    skyTintStrength: 0.2,
    dirLightTintHex: 0xd1fae5,
    hemiSkyTintHex: 0x34d399,
    fogExtra: 0.0034,
    permanentMistMix: 0.62,
    heatWaveIntensity: 0,
    foliageOverlayMix: 0.92,
    riverBloomMix: 0.68,
    dustMix: 0,
    sunScale: 0.94,
    traffic: {
      trafficDoubleChance: 0.22,
      trafficTripleChance: 0,
      waveSpacingMin: 25.5,
      waveSpacingMax: 33,
      obstacleWeights: {rickshaw: 0, auto_rickshaw: 0, easybike: 0, car: 0, bus: 0, truck: 0, barricade: 0.18, gate: 0.08, branch: 0.36, tide_surge: 0.2, monkey: 0.18},
    },
  },
  'ভোলাগঞ্জ সাদা পাথর': {
    aura: 'river_mist',
    auraLabelBn: 'ধলাই নদীর ঝর্ণার হিমেল বাষ্প',
    signatureWeather: 'rain',
    weatherIntensityScale: 1.38,
    weatherCalloutBn: 'ভোলাগঞ্জ সাদা পাথরে ধলাই নদীর স্বচ্ছ ঝর্ণা ও বাতাস!',
    weights: {clear: 0.34, rain: 0.38, fog: 0.2, storm: 0.08},
    skyTintHex: 0x38bdf8,
    skyTintStrength: 0.18,
    dirLightTintHex: 0xf0f9ff,
    hemiSkyTintHex: 0x7dd3fc,
    fogExtra: 0.0018,
    permanentMistMix: 0.32,
    heatWaveIntensity: 0,
    foliageOverlayMix: 0.16,
    riverBloomMix: 0.95,
    dustMix: 0,
    sunScale: 1.06,
    traffic: {
      trafficDoubleChance: 0.28,
      trafficTripleChance: 0,
      waveSpacingMin: 24.5,
      waveSpacingMax: 31,
      obstacleWeights: {rickshaw: 0.06, auto_rickshaw: 0.1, easybike: 0, car: 0.12, bus: 0.06, truck: 0.22, barricade: 0.22, gate: 0, branch: 0.06, tide_surge: 0.16, monkey: 0},
    },
  },
  জাফলং: {
    aura: 'heritage_warmth',
    auraLabelBn: 'মেঘালয় পাহাড় ও পিয়াইন নদীর রোদ',
    signatureWeather: 'storm',
    weatherIntensityScale: 1.46,
    weatherCalloutBn: 'জাফলং পিয়াইন নদীতীরে পাহাড়ি মেঘ ও ঝোড়ো হাওয়া!',
    weights: {clear: 0.3, rain: 0.32, fog: 0.22, storm: 0.16},
    skyTintHex: 0x10b981,
    skyTintStrength: 0.2,
    dirLightTintHex: 0xecfdf5,
    hemiSkyTintHex: 0x6ee7b7,
    fogExtra: 0.0022,
    permanentMistMix: 0.36,
    heatWaveIntensity: 0.05,
    foliageOverlayMix: 0.65,
    riverBloomMix: 0.85,
    dustMix: 0,
    sunScale: 1.04,
    traffic: {
      trafficDoubleChance: 0.24,
      trafficTripleChance: 0,
      waveSpacingMin: 25,
      waveSpacingMax: 32,
      obstacleWeights: {rickshaw: 0.06, auto_rickshaw: 0.12, easybike: 0, car: 0.14, bus: 0.08, truck: 0.14, barricade: 0.16, gate: 0.06, branch: 0.12, tide_surge: 0.12, monkey: 0},
    },
  },

  // =========================================================================
  // রাজশাহী জেলা — পদ্মা পাড়, বরেন্দ্র ঐতিহ্য ও সোনালী আমবাগান
  // =========================================================================
  'সাহেব বাজার': {
    aura: 'bazaar_humid',
    auraLabelBn: 'রাজশাহী শহরের উজ্জ্বল রোদ ও বাতাস',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.15,
    weatherCalloutBn: 'সাহেব বাজার জিরো পয়েন্টে পরিচ্ছন্ন সড়ক ও ব্যস্ত মোড়!',
    weights: {clear: 0.56, rain: 0.24, fog: 0.1, storm: 0.1},
    skyTintHex: 0xfbbf24,
    skyTintStrength: 0.1,
    dirLightTintHex: 0xfffbeb,
    hemiSkyTintHex: 0xfde68a,
    fogExtra: 0.0004,
    permanentMistMix: 0,
    heatWaveIntensity: 0.34,
    foliageOverlayMix: 0,
    riverBloomMix: 0.04,
    dustMix: 0.55,
    sunScale: 1.08,
    traffic: {
      trafficDoubleChance: 0.64,
      trafficTripleChance: 0.14,
      waveSpacingMin: 18.5,
      waveSpacingMax: 24,
      obstacleWeights: {rickshaw: 0.26, auto_rickshaw: 0.28, easybike: 0.14, car: 0.14, bus: 0.08, truck: 0.02, barricade: 0.04, gate: 0.04, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  তালাইমারী: {
    aura: 'bazaar_humid',
    auraLabelBn: 'পদ্মা পাড়ের শুষ্ক উষ্ণ বাতাস',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.18,
    weatherCalloutBn: 'তালাইমারী ও রুয়েট মোড়ে অটোরিকশার ব্যস্ততা!',
    weights: {clear: 0.54, rain: 0.22, fog: 0.1, storm: 0.14},
    skyTintHex: 0xfb923c,
    skyTintStrength: 0.11,
    dirLightTintHex: 0xffedd5,
    hemiSkyTintHex: 0xfdba74,
    fogExtra: 0.0006,
    permanentMistMix: 0.04,
    heatWaveIntensity: 0.36,
    foliageOverlayMix: 0,
    riverBloomMix: 0.08,
    dustMix: 0.6,
    sunScale: 1.07,
    traffic: {
      trafficDoubleChance: 0.6,
      trafficTripleChance: 0.12,
      waveSpacingMin: 19,
      waveSpacingMax: 24.5,
      obstacleWeights: {rickshaw: 0.22, auto_rickshaw: 0.28, easybike: 0.14, car: 0.14, bus: 0.14, truck: 0.04, barricade: 0.04, gate: 0, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'রাজশাহী বিশ্ববিদ্যালয়': {
    aura: 'campus_breeze',
    auraLabelBn: 'প্যারিস রোডের শীতল বৃক্ষছায়া',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.02,
    weatherCalloutBn: 'প্যারিস রোডে গগনশিরীষ গাছের ছায়া ও নির্মল বাতাস!',
    weights: {clear: 0.52, rain: 0.26, fog: 0.12, storm: 0.1},
    skyTintHex: 0x86efac,
    skyTintStrength: 0.11,
    dirLightTintHex: 0xf0fdf4,
    hemiSkyTintHex: 0xa7f3d0,
    fogExtra: 0.0005,
    permanentMistMix: 0.04,
    heatWaveIntensity: 0.12,
    foliageOverlayMix: 0.42,
    riverBloomMix: 0.04,
    dustMix: 0.15,
    sunScale: 1.04,
    traffic: {
      trafficDoubleChance: 0.34,
      trafficTripleChance: 0,
      waveSpacingMin: 23,
      waveSpacingMax: 29,
      obstacleWeights: {rickshaw: 0.28, auto_rickshaw: 0.18, easybike: 0.08, car: 0.18, bus: 0.1, truck: 0, barricade: 0.1, gate: 0.08, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'বরেন্দ্র জাদুঘর': {
    aura: 'heritage_warmth',
    auraLabelBn: 'পোড়ামাটি ও লাল ইটের ঐতিহ্য আভা',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.08,
    weatherCalloutBn: 'বরেন্দ্র গবেষণা জাদুঘর সড়কে প্রাচীন বাংলার সোনালী আলো!',
    weights: {clear: 0.5, rain: 0.22, fog: 0.18, storm: 0.1},
    skyTintHex: 0xf59e0b,
    skyTintStrength: 0.12,
    dirLightTintHex: 0xfef3c7,
    hemiSkyTintHex: 0xfcd34d,
    fogExtra: 0.0008,
    permanentMistMix: 0.08,
    heatWaveIntensity: 0.24,
    foliageOverlayMix: 0.16,
    riverBloomMix: 0.06,
    dustMix: 0.28,
    sunScale: 1.04,
    traffic: {
      trafficDoubleChance: 0.38,
      trafficTripleChance: 0,
      waveSpacingMin: 22.5,
      waveSpacingMax: 28,
      obstacleWeights: {rickshaw: 0.26, auto_rickshaw: 0.2, easybike: 0.1, car: 0.2, bus: 0.08, truck: 0, barricade: 0.1, gate: 0.06, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'টি বাঁধ': {
    aura: 'river_mist',
    auraLabelBn: 'উত্তাল পদ্মার স্নিগ্ধ বাতাস ও জল-ঝিলিক',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.44,
    weatherCalloutBn: 'পদ্মার টি-বাঁধে নদীর শীতল বাতাস ও হালকা কুয়াশা!',
    weights: {clear: 0.34, rain: 0.2, fog: 0.36, storm: 0.1},
    skyTintHex: 0x38bdf8,
    skyTintStrength: 0.18,
    dirLightTintHex: 0xe0f2fe,
    hemiSkyTintHex: 0x7dd3fc,
    fogExtra: 0.0024,
    permanentMistMix: 0.44,
    heatWaveIntensity: 0.04,
    foliageOverlayMix: 0,
    riverBloomMix: 0.96,
    dustMix: 0.08,
    sunScale: 1.02,
    traffic: {
      trafficDoubleChance: 0.38,
      trafficTripleChance: 0,
      waveSpacingMin: 22.5,
      waveSpacingMax: 29,
      obstacleWeights: {rickshaw: 0.14, auto_rickshaw: 0.18, easybike: 0.1, car: 0.2, bus: 0.08, truck: 0.04, barricade: 0.12, gate: 0, branch: 0, tide_surge: 0.14, monkey: 0},
    },
  },
  'রেশম পল্লী': {
    aura: 'industrial_haze',
    auraLabelBn: 'রেশম নগরীর রঙিন সোনালী হাওয়া',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.18,
    weatherCalloutBn: 'রাজশাহী রেশম পল্লীতে ব্যস্ত তাঁত ও ট্রাক চলাচল!',
    weights: {clear: 0.48, rain: 0.24, fog: 0.14, storm: 0.14},
    skyTintHex: 0xf472b6,
    skyTintStrength: 0.1,
    dirLightTintHex: 0xfdf2f8,
    hemiSkyTintHex: 0xfbcfe8,
    fogExtra: 0.0009,
    permanentMistMix: 0.08,
    heatWaveIntensity: 0.24,
    foliageOverlayMix: 0,
    riverBloomMix: 0.05,
    dustMix: 0.48,
    sunScale: 1.02,
    traffic: {
      trafficDoubleChance: 0.5,
      trafficTripleChance: 0.08,
      waveSpacingMin: 20.5,
      waveSpacingMax: 26,
      obstacleWeights: {rickshaw: 0.18, auto_rickshaw: 0.22, easybike: 0.12, car: 0.16, bus: 0.12, truck: 0.12, barricade: 0.06, gate: 0.02, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'কামারুজ্জামান চত্বর': {
    aura: 'monsoon_drizzle',
    auraLabelBn: 'গ্রিন সিটির প্রশস্ত চত্বর বাতাস',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.2,
    weatherCalloutBn: 'কামারুজ্জামান চত্বরের চারলেন সড়কে তীব্র গতি!',
    weights: {clear: 0.5, rain: 0.24, fog: 0.12, storm: 0.14},
    skyTintHex: 0x34d399,
    skyTintStrength: 0.09,
    dirLightTintHex: 0xf8fafc,
    hemiSkyTintHex: 0xa7f3d0,
    fogExtra: 0.0006,
    permanentMistMix: 0.05,
    heatWaveIntensity: 0.22,
    foliageOverlayMix: 0,
    riverBloomMix: 0.06,
    dustMix: 0.35,
    sunScale: 1.05,
    traffic: {
      trafficDoubleChance: 0.62,
      trafficTripleChance: 0.14,
      waveSpacingMin: 18.5,
      waveSpacingMax: 24,
      obstacleWeights: {rickshaw: 0.16, auto_rickshaw: 0.24, easybike: 0.12, car: 0.24, bus: 0.16, truck: 0.04, barricade: 0.04, gate: 0, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'পুঠিয়া রাজবাড়ী': {
    aura: 'heritage_warmth',
    auraLabelBn: 'রাজপ্রাসাদ ও দিঘির সোনালী রোদ',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.12,
    weatherCalloutBn: 'পুঠিয়া রাজবাড়ী ও পঞ্চরত্ন মন্দিরে রাজকীয় শান্ত পথ!',
    weights: {clear: 0.52, rain: 0.2, fog: 0.2, storm: 0.08},
    skyTintHex: 0xfde68a,
    skyTintStrength: 0.14,
    dirLightTintHex: 0xfef3c7,
    hemiSkyTintHex: 0xfcd34d,
    fogExtra: 0.001,
    permanentMistMix: 0.14,
    heatWaveIntensity: 0.28,
    foliageOverlayMix: 0.22,
    riverBloomMix: 0.26,
    dustMix: 0.18,
    sunScale: 1.06,
    traffic: {
      trafficDoubleChance: 0.26,
      trafficTripleChance: 0,
      waveSpacingMin: 24.5,
      waveSpacingMax: 31,
      obstacleWeights: {rickshaw: 0.18, auto_rickshaw: 0.14, easybike: 0.06, car: 0.14, bus: 0.08, truck: 0, barricade: 0.26, gate: 0.14, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'বাঘা মসজিদ': {
    aura: 'heritage_warmth',
    auraLabelBn: 'সুলতানি টেরাকোটা ও দিঘির পাড়',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.16,
    weatherCalloutBn: 'ঐতিহাসিক বাঘা মসজিদ প্রাঙ্গণে প্রশান্ত ঐতিহ্যবাহী আবহাওয়া!',
    weights: {clear: 0.44, rain: 0.18, fog: 0.3, storm: 0.08},
    skyTintHex: 0xf59e0b,
    skyTintStrength: 0.14,
    dirLightTintHex: 0xfde68a,
    hemiSkyTintHex: 0xfbbf24,
    fogExtra: 0.0014,
    permanentMistMix: 0.2,
    heatWaveIntensity: 0.24,
    foliageOverlayMix: 0.3,
    riverBloomMix: 0.24,
    dustMix: 0.22,
    sunScale: 1.02,
    traffic: {
      trafficDoubleChance: 0.24,
      trafficTripleChance: 0,
      waveSpacingMin: 25,
      waveSpacingMax: 32,
      obstacleWeights: {rickshaw: 0.16, auto_rickshaw: 0.12, easybike: 0.06, car: 0.12, bus: 0.08, truck: 0, barricade: 0.28, gate: 0.18, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'চারঘাট আমবাগান': {
    aura: 'tropical_heat_wave',
    auraLabelBn: 'বৈশাখী আমের সুবাস ও মিষ্টি হাওয়া',
    signatureWeather: 'storm',
    weatherIntensityScale: 1.38,
    weatherCalloutBn: 'চারঘাট আমবাগানে বৈশাখী হাওয়া ও সোনালী ফজলি আম!',
    weights: {clear: 0.42, rain: 0.22, fog: 0.12, storm: 0.24},
    skyTintHex: 0xf59e0b,
    skyTintStrength: 0.18,
    dirLightTintHex: 0xfef08a,
    hemiSkyTintHex: 0x86efac,
    fogExtra: 0.0012,
    permanentMistMix: 0.1,
    heatWaveIntensity: 0.56,
    foliageOverlayMix: 0.78,
    riverBloomMix: 0.12,
    dustMix: 0.15,
    sunScale: 1.1,
    traffic: {
      trafficDoubleChance: 0.22,
      trafficTripleChance: 0,
      waveSpacingMin: 25.5,
      waveSpacingMax: 33,
      obstacleWeights: {rickshaw: 0.08, auto_rickshaw: 0.08, easybike: 0, car: 0.08, bus: 0, truck: 0.1, barricade: 0.22, gate: 0.12, branch: 0.32, tide_surge: 0, monkey: 0},
    },
  },

  // =========================================================================
  // যশোর জেলা — খেজুর বন, গদখালী ফুল, সাগরদাঁড়ি ও বেনাপোল
  // =========================================================================
  'দড়াটানা মোড়': {
    aura: 'bazaar_humid',
    auraLabelBn: 'যশোর শহরের ব্যস্ত বাণিজ্যিক আবহাওয়া',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.2,
    weatherCalloutBn: 'দড়াটানা মোড়ে ইজিবাইক ও রিকশার প্রাণবন্ত ভিড়!',
    weights: {clear: 0.44, rain: 0.3, fog: 0.14, storm: 0.12},
    skyTintHex: 0xfde68a,
    skyTintStrength: 0.08,
    dirLightTintHex: 0xfff3d6,
    hemiSkyTintHex: 0xbae6fd,
    fogExtra: 0.0005,
    permanentMistMix: 0.04,
    heatWaveIntensity: 0.16,
    foliageOverlayMix: 0,
    riverBloomMix: 0.06,
    dustMix: 0.75,
    sunScale: 1.04,
    traffic: {
      trafficDoubleChance: 0.66,
      trafficTripleChance: 0.16,
      waveSpacingMin: 18,
      waveSpacingMax: 23.5,
      obstacleWeights: {rickshaw: 0.28, auto_rickshaw: 0.2, easybike: 0.2, car: 0.12, bus: 0.1, truck: 0.02, barricade: 0.04, gate: 0.04, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'কালেক্টরেট পার্ক': {
    aura: 'campus_breeze',
    auraLabelBn: 'ঐতিহাসিক উদ্যান ও লেকের বাতাস',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.02,
    weatherCalloutBn: 'যশোর কালেক্টরেট পার্ক ও ভৈরব পাড়ে স্নিগ্ধ সকাল!',
    weights: {clear: 0.5, rain: 0.26, fog: 0.16, storm: 0.08},
    skyTintHex: 0x86efac,
    skyTintStrength: 0.1,
    dirLightTintHex: 0xf0fdf4,
    hemiSkyTintHex: 0xa7f3d0,
    fogExtra: 0.0007,
    permanentMistMix: 0.1,
    heatWaveIntensity: 0.08,
    foliageOverlayMix: 0.34,
    riverBloomMix: 0.2,
    dustMix: 0.2,
    sunScale: 1.04,
    traffic: {
      trafficDoubleChance: 0.36,
      trafficTripleChance: 0,
      waveSpacingMin: 22.5,
      waveSpacingMax: 28.5,
      obstacleWeights: {rickshaw: 0.26, auto_rickshaw: 0.16, easybike: 0.16, car: 0.18, bus: 0.08, truck: 0, barricade: 0.1, gate: 0.06, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'মাইকেল মধুসূদন কলেজ': {
    aura: 'campus_breeze',
    auraLabelBn: 'এম এম কলেজ ক্যাম্পাসের নির্মল হাওয়া',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.05,
    weatherCalloutBn: 'মাইকেল মধুসূদন কলেজ চত্বরে শিক্ষার্থীদের প্রাণবন্ত পথ!',
    weights: {clear: 0.48, rain: 0.3, fog: 0.14, storm: 0.08},
    skyTintHex: 0xfca5a5,
    skyTintStrength: 0.08,
    dirLightTintHex: 0xfef2f2,
    hemiSkyTintHex: 0x86efac,
    fogExtra: 0.0005,
    permanentMistMix: 0.05,
    heatWaveIntensity: 0.08,
    foliageOverlayMix: 0.3,
    riverBloomMix: 0.05,
    dustMix: 0.22,
    sunScale: 1.04,
    traffic: {
      trafficDoubleChance: 0.38,
      trafficTripleChance: 0,
      waveSpacingMin: 22.5,
      waveSpacingMax: 28.5,
      obstacleWeights: {rickshaw: 0.26, auto_rickshaw: 0.18, easybike: 0.14, car: 0.16, bus: 0.1, truck: 0, barricade: 0.1, gate: 0.06, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'যশোর রোড': {
    aura: 'heritage_warmth',
    auraLabelBn: 'শতবর্ষী রেইনট্রির শীতল সবুজ সুড়ঙ্গ',
    signatureWeather: 'rain',
    weatherIntensityScale: 1.24,
    weatherCalloutBn: 'ঐতিহাসিক যশোর রোডের শতবর্ষী বৃক্ষছায়ায় বৃষ্টি নেমেছে!',
    weights: {clear: 0.34, rain: 0.38, fog: 0.16, storm: 0.12},
    skyTintHex: 0x4ade80,
    skyTintStrength: 0.14,
    dirLightTintHex: 0xecfdf5,
    hemiSkyTintHex: 0x86efac,
    fogExtra: 0.001,
    permanentMistMix: 0.12,
    heatWaveIntensity: 0.06,
    foliageOverlayMix: 0.68,
    riverBloomMix: 0.05,
    dustMix: 0.12,
    sunScale: 0.98,
    traffic: {
      trafficDoubleChance: 0.44,
      trafficTripleChance: 0.06,
      waveSpacingMin: 21,
      waveSpacingMax: 26.5,
      obstacleWeights: {rickshaw: 0.14, auto_rickshaw: 0.16, easybike: 0.12, car: 0.18, bus: 0.18, truck: 0.06, barricade: 0.06, gate: 0, branch: 0.1, tide_surge: 0, monkey: 0},
    },
  },
  'চাঁচড়া শিবমন্দির': {
    aura: 'heritage_warmth',
    auraLabelBn: 'আটচালা টেরাকোটা ঐতিহ্য',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.1,
    weatherCalloutBn: 'চাঁচড়া শিবমন্দির প্রাঙ্গণে শান্ত ঐতিহাসিক সকাল!',
    weights: {clear: 0.48, rain: 0.22, fog: 0.22, storm: 0.08},
    skyTintHex: 0xf59e0b,
    skyTintStrength: 0.12,
    dirLightTintHex: 0xfde68a,
    hemiSkyTintHex: 0xfcd34d,
    fogExtra: 0.001,
    permanentMistMix: 0.14,
    heatWaveIntensity: 0.2,
    foliageOverlayMix: 0.22,
    riverBloomMix: 0.16,
    dustMix: 0.24,
    sunScale: 1.03,
    traffic: {
      trafficDoubleChance: 0.3,
      trafficTripleChance: 0,
      waveSpacingMin: 24,
      waveSpacingMax: 30,
      obstacleWeights: {rickshaw: 0.22, auto_rickshaw: 0.16, easybike: 0.12, car: 0.14, bus: 0.06, truck: 0, barricade: 0.2, gate: 0.1, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'খাজুরা খেজুর বন': {
    aura: 'river_mist',
    auraLabelBn: 'খেজুর রসের শীতল ভোরের কুয়াশা',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.48,
    weatherCalloutBn: 'খাজুরার খেজুর বনে শীতের ভোরের ঘন কুয়াশা ও রসের হাঁড়ি!',
    weights: {clear: 0.2, rain: 0.16, fog: 0.56, storm: 0.08},
    skyTintHex: 0x94a3b8,
    skyTintStrength: 0.18,
    dirLightTintHex: 0xe0f2fe,
    hemiSkyTintHex: 0xbae6fd,
    fogExtra: 0.0032,
    permanentMistMix: 0.56,
    heatWaveIntensity: 0,
    foliageOverlayMix: 0.45,
    riverBloomMix: 0.18,
    dustMix: 0.06,
    sunScale: 0.94,
    traffic: {
      trafficDoubleChance: 0.26,
      trafficTripleChance: 0,
      waveSpacingMin: 24.5,
      waveSpacingMax: 31,
      obstacleWeights: {rickshaw: 0.18, auto_rickshaw: 0.12, easybike: 0.14, car: 0.1, bus: 0.04, truck: 0, barricade: 0.22, gate: 0.08, branch: 0.12, tide_surge: 0, monkey: 0},
    },
  },
  'ভবদহ বিল': {
    aura: 'river_mist',
    auraLabelBn: 'জলমগ্ন বিলের কুয়াশা ও ঢেউ',
    signatureWeather: 'rain',
    weatherIntensityScale: 1.44,
    weatherCalloutBn: 'ভবদহ বিল ও স্লুইস গেটে বিলের জল এবং জোয়ারের ঢেউ!',
    weights: {clear: 0.18, rain: 0.4, fog: 0.3, storm: 0.12},
    skyTintHex: 0x0ea5e9,
    skyTintStrength: 0.2,
    dirLightTintHex: 0xbae6fd,
    hemiSkyTintHex: 0x38bdf8,
    fogExtra: 0.003,
    permanentMistMix: 0.48,
    heatWaveIntensity: 0,
    foliageOverlayMix: 0.12,
    riverBloomMix: 0.92,
    dustMix: 0,
    sunScale: 0.95,
    traffic: {
      trafficDoubleChance: 0.32,
      trafficTripleChance: 0,
      waveSpacingMin: 23.5,
      waveSpacingMax: 29.5,
      obstacleWeights: {rickshaw: 0.14, auto_rickshaw: 0.14, easybike: 0.12, car: 0.1, bus: 0.06, truck: 0.04, barricade: 0.14, gate: 0, branch: 0, tide_surge: 0.26, monkey: 0},
    },
  },
  'গদখালী ফুলের বাজার': {
    aura: 'campus_breeze',
    auraLabelBn: 'গোলাপ-গাঁদার সুবাসিত রৌদ্রোজ্জ্বল সকাল',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.12,
    weatherCalloutBn: 'গদখালী ফুলের রাজ্যে লাল গোলাপ ও হলুদ গাঁদার সমারোহ!',
    weights: {clear: 0.56, rain: 0.22, fog: 0.14, storm: 0.08},
    skyTintHex: 0xfb7185,
    skyTintStrength: 0.12,
    dirLightTintHex: 0xfff1f2,
    hemiSkyTintHex: 0xfde68a,
    fogExtra: 0.0005,
    permanentMistMix: 0.06,
    heatWaveIntensity: 0.16,
    foliageOverlayMix: 0.44,
    riverBloomMix: 0.08,
    dustMix: 0.14,
    sunScale: 1.08,
    traffic: {
      trafficDoubleChance: 0.42,
      trafficTripleChance: 0.04,
      waveSpacingMin: 22,
      waveSpacingMax: 27.5,
      obstacleWeights: {rickshaw: 0.3, auto_rickshaw: 0.18, easybike: 0.16, car: 0.12, bus: 0.06, truck: 0.06, barricade: 0.08, gate: 0.04, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  সাগরদাঁড়ি: {
    aura: 'heritage_warmth',
    auraLabelBn: 'কপোতাক্ষ নদের তীরে কবিতার মৃদু বাতাস',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.2,
    weatherCalloutBn: 'সাগরদাঁড়ির কপোতাক্ষ নদে স্নিগ্ধ কুয়াশা ও শান্ত ঐতিহ্য!',
    weights: {clear: 0.4, rain: 0.2, fog: 0.32, storm: 0.08},
    skyTintHex: 0xfbbf24,
    skyTintStrength: 0.13,
    dirLightTintHex: 0xfef3c7,
    hemiSkyTintHex: 0x99f6e4,
    fogExtra: 0.0016,
    permanentMistMix: 0.28,
    heatWaveIntensity: 0.1,
    foliageOverlayMix: 0.42,
    riverBloomMix: 0.52,
    dustMix: 0.08,
    sunScale: 1.02,
    traffic: {
      trafficDoubleChance: 0.24,
      trafficTripleChance: 0,
      waveSpacingMin: 25,
      waveSpacingMax: 32,
      obstacleWeights: {rickshaw: 0.18, auto_rickshaw: 0.12, easybike: 0.08, car: 0.1, bus: 0.04, truck: 0, barricade: 0.26, gate: 0.14, branch: 0.08, tide_surge: 0, monkey: 0},
    },
  },
  'বেনাপোল স্থলবন্দর': {
    aura: 'industrial_haze',
    auraLabelBn: 'আন্তর্জাতিক স্থলবন্দরের কার্গো ট্রাক ও ধোঁয়াশা',
    signatureWeather: 'storm',
    weatherIntensityScale: 1.34,
    weatherCalloutBn: 'বেনাপোল স্থলবন্দরে শত শত পণ্যবাহী ট্রাক ও ব্যারিকেড!',
    weights: {clear: 0.3, rain: 0.26, fog: 0.18, storm: 0.26},
    skyTintHex: 0x94a3b8,
    skyTintStrength: 0.16,
    dirLightTintHex: 0xfde68a,
    hemiSkyTintHex: 0x94a3b8,
    fogExtra: 0.002,
    permanentMistMix: 0.2,
    heatWaveIntensity: 0.22,
    foliageOverlayMix: 0,
    riverBloomMix: 0.12,
    dustMix: 0.9,
    sunScale: 0.96,
    traffic: {
      trafficDoubleChance: 0.54,
      trafficTripleChance: 0.12,
      waveSpacingMin: 20.5,
      waveSpacingMax: 26,
      obstacleWeights: {rickshaw: 0.06, auto_rickshaw: 0.1, easybike: 0.08, car: 0.12, bus: 0.12, truck: 0.34, barricade: 0.12, gate: 0.06, branch: 0, tide_surge: 0, monkey: 0},
    },
  },

  // =========================================================================
  // নাটোর জেলা — রাজবাড়ী, উত্তরা গণভবন, লালপুর উষ্ণতা ও চলনবিল
  // =========================================================================
  'মাদ্রাসা মোড়': {
    aura: 'bazaar_humid',
    auraLabelBn: 'নাটোর শহরের প্রাণচঞ্চল সকাল',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.16,
    weatherCalloutBn: 'নাটোর মাদ্রাসা মোড়ে রিকশা ও অটোর জমজমাট ভিড়!',
    weights: {clear: 0.48, rain: 0.28, fog: 0.14, storm: 0.1},
    skyTintHex: 0xfde68a,
    skyTintStrength: 0.09,
    dirLightTintHex: 0xfff3d6,
    hemiSkyTintHex: 0xbae6fd,
    fogExtra: 0.0005,
    permanentMistMix: 0.04,
    heatWaveIntensity: 0.22,
    foliageOverlayMix: 0,
    riverBloomMix: 0.04,
    dustMix: 0.72,
    sunScale: 1.05,
    traffic: {
      trafficDoubleChance: 0.62,
      trafficTripleChance: 0.14,
      waveSpacingMin: 18.5,
      waveSpacingMax: 24,
      obstacleWeights: {rickshaw: 0.28, auto_rickshaw: 0.24, easybike: 0.18, car: 0.12, bus: 0.1, truck: 0.02, barricade: 0.04, gate: 0.02, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  কানাইখালী: {
    aura: 'bazaar_humid',
    auraLabelBn: 'কাঁচাগোল্লা বাজারের মিষ্টি উষ্ণতা',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.18,
    weatherCalloutBn: 'কানাইখালী বাজারে রিকশা ও মিষ্টান্ন দোকানের ভিড়!',
    weights: {clear: 0.46, rain: 0.28, fog: 0.14, storm: 0.12},
    skyTintHex: 0xfdba74,
    skyTintStrength: 0.1,
    dirLightTintHex: 0xffe4b5,
    hemiSkyTintHex: 0xfde68a,
    fogExtra: 0.0007,
    permanentMistMix: 0.06,
    heatWaveIntensity: 0.24,
    foliageOverlayMix: 0,
    riverBloomMix: 0.05,
    dustMix: 0.76,
    sunScale: 1.04,
    traffic: {
      trafficDoubleChance: 0.64,
      trafficTripleChance: 0.14,
      waveSpacingMin: 18.5,
      waveSpacingMax: 23.5,
      obstacleWeights: {rickshaw: 0.3, auto_rickshaw: 0.22, easybike: 0.18, car: 0.1, bus: 0.06, truck: 0.02, barricade: 0.06, gate: 0.06, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'রানী ভবানী রাজবাড়ী': {
    aura: 'heritage_warmth',
    auraLabelBn: 'রানী ভবানী প্রাসাদের সোনালী প্রশান্তি',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.1,
    weatherCalloutBn: 'নাটোর রাজবাড়ীতে রানী ভবানীর ঐতিহ্য ও দিঘির হাওয়া!',
    weights: {clear: 0.5, rain: 0.2, fog: 0.22, storm: 0.08},
    skyTintHex: 0xfde68a,
    skyTintStrength: 0.14,
    dirLightTintHex: 0xfef3c7,
    hemiSkyTintHex: 0xfcd34d,
    fogExtra: 0.001,
    permanentMistMix: 0.16,
    heatWaveIntensity: 0.2,
    foliageOverlayMix: 0.28,
    riverBloomMix: 0.3,
    dustMix: 0.14,
    sunScale: 1.06,
    traffic: {
      trafficDoubleChance: 0.28,
      trafficTripleChance: 0,
      waveSpacingMin: 24,
      waveSpacingMax: 30,
      obstacleWeights: {rickshaw: 0.2, auto_rickshaw: 0.14, easybike: 0.08, car: 0.14, bus: 0.04, truck: 0, barricade: 0.24, gate: 0.16, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'উত্তরা গণভবন': {
    aura: 'heritage_warmth',
    auraLabelBn: 'ইতালীয় গার্ডেন ও রাজপ্রাসাদ আবহাওয়া',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.12,
    weatherCalloutBn: 'উত্তরা গণভবনের পরিখা ও সিংহদ্বারে রাজকীয় গতির স্রোত!',
    weights: {clear: 0.52, rain: 0.2, fog: 0.2, storm: 0.08},
    skyTintHex: 0xfbbf24,
    skyTintStrength: 0.14,
    dirLightTintHex: 0xfef3c7,
    hemiSkyTintHex: 0xa7f3d0,
    fogExtra: 0.0009,
    permanentMistMix: 0.14,
    heatWaveIntensity: 0.18,
    foliageOverlayMix: 0.36,
    riverBloomMix: 0.28,
    dustMix: 0.1,
    sunScale: 1.07,
    traffic: {
      trafficDoubleChance: 0.32,
      trafficTripleChance: 0,
      waveSpacingMin: 23.5,
      waveSpacingMax: 29.5,
      obstacleWeights: {rickshaw: 0.14, auto_rickshaw: 0.14, easybike: 0.08, car: 0.24, bus: 0.1, truck: 0, barricade: 0.2, gate: 0.1, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'নারদ নদ': {
    aura: 'river_mist',
    auraLabelBn: 'বনলতা সেন স্মৃতির সন্ধ্যার নদী-কুয়াশা',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.38,
    weatherCalloutBn: 'নারদ নদের পাড়ে ঝিরঝিরে কুয়াশা ও শান্ত বাতাস!',
    weights: {clear: 0.26, rain: 0.24, fog: 0.42, storm: 0.08},
    skyTintHex: 0x38bdf8,
    skyTintStrength: 0.16,
    dirLightTintHex: 0xe0f2fe,
    hemiSkyTintHex: 0x7dd3fc,
    fogExtra: 0.0024,
    permanentMistMix: 0.44,
    heatWaveIntensity: 0,
    foliageOverlayMix: 0.2,
    riverBloomMix: 0.84,
    dustMix: 0.06,
    sunScale: 0.96,
    traffic: {
      trafficDoubleChance: 0.36,
      trafficTripleChance: 0,
      waveSpacingMin: 22.5,
      waveSpacingMax: 28.5,
      obstacleWeights: {rickshaw: 0.2, auto_rickshaw: 0.16, easybike: 0.1, car: 0.16, bus: 0.08, truck: 0.04, barricade: 0.1, gate: 0, branch: 0, tide_surge: 0.16, monkey: 0},
    },
  },
  'বনপাড়া মোড়': {
    aura: 'monsoon_drizzle',
    auraLabelBn: 'উত্তরবঙ্গ হাইওয়ের দমকা হাওয়া ও যানজট',
    signatureWeather: 'storm',
    weatherIntensityScale: 1.32,
    weatherCalloutBn: 'বনপাড়া হাইওয়েতে দূরপাল্লার বাস ও ট্রাকের তীব্র গতি!',
    weights: {clear: 0.36, rain: 0.26, fog: 0.12, storm: 0.26},
    skyTintHex: 0xfbbf24,
    skyTintStrength: 0.11,
    dirLightTintHex: 0xfef3c7,
    hemiSkyTintHex: 0xfcd34d,
    fogExtra: 0.001,
    permanentMistMix: 0.08,
    heatWaveIntensity: 0.26,
    foliageOverlayMix: 0,
    riverBloomMix: 0.05,
    dustMix: 0.78,
    sunScale: 1.02,
    traffic: {
      trafficDoubleChance: 0.68,
      trafficTripleChance: 0.2,
      waveSpacingMin: 18,
      waveSpacingMax: 23,
      obstacleWeights: {rickshaw: 0.06, auto_rickshaw: 0.16, easybike: 0.08, car: 0.22, bus: 0.28, truck: 0.16, barricade: 0.04, gate: 0, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'লালপুর গ্রিন ভ্যালি': {
    aura: 'tropical_heat_wave',
    auraLabelBn: 'লালপুরের তপ্ত রোদ ও তাপপ্রবাহ',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.36,
    weatherCalloutBn: 'লালপুর গ্রিন ভ্যালিতে উজ্জ্বল রোদ ও ক্রান্তীয় তাপপ্রবাহ!',
    weights: {clear: 0.62, rain: 0.14, fog: 0.08, storm: 0.16},
    skyTintHex: 0xf59e0b,
    skyTintStrength: 0.18,
    dirLightTintHex: 0xfef08a,
    hemiSkyTintHex: 0xfde68a,
    fogExtra: 0.0006,
    permanentMistMix: 0.04,
    heatWaveIntensity: 0.78,
    foliageOverlayMix: 0.45,
    riverBloomMix: 0.16,
    dustMix: 0.42,
    sunScale: 1.14,
    traffic: {
      trafficDoubleChance: 0.3,
      trafficTripleChance: 0,
      waveSpacingMin: 24,
      waveSpacingMax: 30,
      obstacleWeights: {rickshaw: 0.16, auto_rickshaw: 0.14, easybike: 0.12, car: 0.16, bus: 0.08, truck: 0.04, barricade: 0.16, gate: 0.06, branch: 0.08, tide_surge: 0, monkey: 0},
    },
  },
  'হালতি বিল': {
    aura: 'river_mist',
    auraLabelBn: 'হালতি বিল — অথৈ জলের মাঝপথের হাওয়া',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.46,
    weatherCalloutBn: 'হালতি বিলের ‘মিনি কক্সবাজার’ রাস্তায় দুই পাশের ঢেউ ও কুয়াশা!',
    weights: {clear: 0.28, rain: 0.26, fog: 0.36, storm: 0.1},
    skyTintHex: 0x0ea5e9,
    skyTintStrength: 0.2,
    dirLightTintHex: 0xe0f2fe,
    hemiSkyTintHex: 0x38bdf8,
    fogExtra: 0.0028,
    permanentMistMix: 0.5,
    heatWaveIntensity: 0,
    foliageOverlayMix: 0,
    riverBloomMix: 0.98,
    dustMix: 0,
    sunScale: 0.98,
    traffic: {
      trafficDoubleChance: 0.28,
      trafficTripleChance: 0,
      waveSpacingMin: 24.5,
      waveSpacingMax: 31,
      obstacleWeights: {rickshaw: 0.14, auto_rickshaw: 0.14, easybike: 0.12, car: 0.14, bus: 0.04, truck: 0, barricade: 0.16, gate: 0, branch: 0, tide_surge: 0.26, monkey: 0},
    },
  },
  গুরুদাসপুর: {
    aura: 'campus_breeze',
    auraLabelBn: 'গুমানী নদীর মুক্ত ফসলি বাতাস',
    signatureWeather: 'rain',
    weatherIntensityScale: 1.22,
    weatherCalloutBn: 'গুরুদাসপুরে গুমানী নদীর ঘাট ও সোনালী মাঠের বৃষ্টি!',
    weights: {clear: 0.36, rain: 0.36, fog: 0.18, storm: 0.1},
    skyTintHex: 0x34d399,
    skyTintStrength: 0.12,
    dirLightTintHex: 0xecfdf5,
    hemiSkyTintHex: 0x86efac,
    fogExtra: 0.0014,
    permanentMistMix: 0.22,
    heatWaveIntensity: 0.08,
    foliageOverlayMix: 0.28,
    riverBloomMix: 0.45,
    dustMix: 0.15,
    sunScale: 1.0,
    traffic: {
      trafficDoubleChance: 0.34,
      trafficTripleChance: 0,
      waveSpacingMin: 23,
      waveSpacingMax: 29,
      obstacleWeights: {rickshaw: 0.16, auto_rickshaw: 0.16, easybike: 0.12, car: 0.12, bus: 0.08, truck: 0.1, barricade: 0.14, gate: 0.04, branch: 0, tide_surge: 0.08, monkey: 0},
    },
  },
  চলনবিল: {
    aura: 'river_mist',
    auraLabelBn: 'চলনবিলের বিশাল দিগন্ত ও জলতরঙ্গ',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.5,
    weatherCalloutBn: 'দেশের বৃহত্তম চলনবিলে অথৈ জলরাশি ও শাপলার বাতাস!',
    weights: {clear: 0.26, rain: 0.24, fog: 0.36, storm: 0.14},
    skyTintHex: 0x0284c7,
    skyTintStrength: 0.22,
    dirLightTintHex: 0xe0f2fe,
    hemiSkyTintHex: 0x38bdf8,
    fogExtra: 0.0032,
    permanentMistMix: 0.56,
    heatWaveIntensity: 0,
    foliageOverlayMix: 0.22,
    riverBloomMix: 1.0,
    dustMix: 0,
    sunScale: 0.98,
    traffic: {
      trafficDoubleChance: 0.2,
      trafficTripleChance: 0,
      waveSpacingMin: 26,
      waveSpacingMax: 34,
      obstacleWeights: {rickshaw: 0.06, auto_rickshaw: 0.06, easybike: 0.04, car: 0.06, bus: 0, truck: 0, barricade: 0.24, gate: 0.08, branch: 0.12, tide_surge: 0.34, monkey: 0},
    },
  },

  // =========================================================================
  // সাতক্ষীরা জেলা — প্রাণসায়র খাল, হিমসাগর আম, চিংড়ি ঘের ও সুন্দরবন
  // =========================================================================
  পলাশপোল: {
    aura: 'bazaar_humid',
    auraLabelBn: 'সাতক্ষীরা শহরের উষ্ণ ও প্রাণবন্ত সকাল',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.18,
    weatherCalloutBn: 'পলাশপোল মোড়ে ইজিবাইক ও রিকশার চিরচেনা ব্যস্ততা!',
    weights: {clear: 0.44, rain: 0.32, fog: 0.12, storm: 0.12},
    skyTintHex: 0xfde68a,
    skyTintStrength: 0.08,
    dirLightTintHex: 0xfff3d6,
    hemiSkyTintHex: 0xbae6fd,
    fogExtra: 0.0005,
    permanentMistMix: 0.05,
    heatWaveIntensity: 0.18,
    foliageOverlayMix: 0,
    riverBloomMix: 0.05,
    dustMix: 0.7,
    sunScale: 1.05,
    traffic: {
      trafficDoubleChance: 0.62,
      trafficTripleChance: 0.14,
      waveSpacingMin: 18.5,
      waveSpacingMax: 24,
      obstacleWeights: {rickshaw: 0.26, auto_rickshaw: 0.2, easybike: 0.22, car: 0.12, bus: 0.1, truck: 0.02, barricade: 0.04, gate: 0.04, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'সাতক্ষীরা সরকারি কলেজ': {
    aura: 'campus_breeze',
    auraLabelBn: 'কলেজ ও স্টেডিয়ামের সবুজ বাতাস',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.02,
    weatherCalloutBn: 'সাতক্ষীরা সরকারি কলেজ রোডে নির্মল বাতাস ও সবুজ ছায়া!',
    weights: {clear: 0.48, rain: 0.3, fog: 0.12, storm: 0.1},
    skyTintHex: 0x86efac,
    skyTintStrength: 0.1,
    dirLightTintHex: 0xf0fdf4,
    hemiSkyTintHex: 0xa7f3d0,
    fogExtra: 0.0005,
    permanentMistMix: 0.06,
    heatWaveIntensity: 0.1,
    foliageOverlayMix: 0.3,
    riverBloomMix: 0.06,
    dustMix: 0.18,
    sunScale: 1.04,
    traffic: {
      trafficDoubleChance: 0.36,
      trafficTripleChance: 0,
      waveSpacingMin: 22.5,
      waveSpacingMax: 28.5,
      obstacleWeights: {rickshaw: 0.26, auto_rickshaw: 0.16, easybike: 0.16, car: 0.18, bus: 0.08, truck: 0, barricade: 0.1, gate: 0.06, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'প্রাণসায়র খাল': {
    aura: 'river_mist',
    auraLabelBn: 'প্রাণসায়র খালের শীতল জলীয় বাতাস',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.36,
    weatherCalloutBn: 'প্রাণসায়র খালপাড়ে সকালের মৃদু কুয়াশা ও ঝলমলে জল!',
    weights: {clear: 0.28, rain: 0.26, fog: 0.38, storm: 0.08},
    skyTintHex: 0x2dd4bf,
    skyTintStrength: 0.16,
    dirLightTintHex: 0xe0f2fe,
    hemiSkyTintHex: 0x5eead4,
    fogExtra: 0.0022,
    permanentMistMix: 0.42,
    heatWaveIntensity: 0,
    foliageOverlayMix: 0.18,
    riverBloomMix: 0.86,
    dustMix: 0.06,
    sunScale: 0.98,
    traffic: {
      trafficDoubleChance: 0.4,
      trafficTripleChance: 0.04,
      waveSpacingMin: 22,
      waveSpacingMax: 27.5,
      obstacleWeights: {rickshaw: 0.22, auto_rickshaw: 0.16, easybike: 0.18, car: 0.16, bus: 0.06, truck: 0, barricade: 0.1, gate: 0, branch: 0, tide_surge: 0.12, monkey: 0},
    },
  },
  'তালা আমবাগান': {
    aura: 'heritage_warmth',
    auraLabelBn: 'তালা হিমসাগর আমের সোনালী ছায়া',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.16,
    weatherCalloutBn: 'তালা-কলারোয়ার হিমসাগর আমবাগানে বৈশাখী মিষ্টি হাওয়া!',
    weights: {clear: 0.48, rain: 0.24, fog: 0.14, storm: 0.14},
    skyTintHex: 0xf59e0b,
    skyTintStrength: 0.15,
    dirLightTintHex: 0xfef08a,
    hemiSkyTintHex: 0x86efac,
    fogExtra: 0.0009,
    permanentMistMix: 0.08,
    heatWaveIntensity: 0.38,
    foliageOverlayMix: 0.72,
    riverBloomMix: 0.08,
    dustMix: 0.18,
    sunScale: 1.08,
    traffic: {
      trafficDoubleChance: 0.32,
      trafficTripleChance: 0,
      waveSpacingMin: 23.5,
      waveSpacingMax: 29.5,
      obstacleWeights: {rickshaw: 0.2, auto_rickshaw: 0.14, easybike: 0.16, car: 0.1, bus: 0.04, truck: 0.08, barricade: 0.12, gate: 0.04, branch: 0.12, tide_surge: 0, monkey: 0},
    },
  },
  'মোজাফফর গার্ডেন': {
    aura: 'campus_breeze',
    auraLabelBn: 'সবুজ উদ্যান ও দিঘির স্নিগ্ধ বাতাস',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.04,
    weatherCalloutBn: 'মোজাফফর গার্ডেনের সবুজ উদ্যান ও তাল-নারিকেলের ছায়াপথ!',
    weights: {clear: 0.52, rain: 0.22, fog: 0.18, storm: 0.08},
    skyTintHex: 0x34d399,
    skyTintStrength: 0.14,
    dirLightTintHex: 0xecfdf5,
    hemiSkyTintHex: 0x6ee7b7,
    fogExtra: 0.0008,
    permanentMistMix: 0.14,
    heatWaveIntensity: 0.12,
    foliageOverlayMix: 0.54,
    riverBloomMix: 0.32,
    dustMix: 0.08,
    sunScale: 1.05,
    traffic: {
      trafficDoubleChance: 0.26,
      trafficTripleChance: 0,
      waveSpacingMin: 24.5,
      waveSpacingMax: 31,
      obstacleWeights: {rickshaw: 0.18, auto_rickshaw: 0.14, easybike: 0.14, car: 0.14, bus: 0.06, truck: 0, barricade: 0.22, gate: 0.12, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'দেবহাটা চিংড়ি ঘের': {
    aura: 'river_mist',
    auraLabelBn: 'লোনা জলের চিংড়ি ঘের ও উপকূলীয় হাওয়া',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.46,
    weatherCalloutBn: 'দেবহাটা চিংড়ি ঘেরের আইল পথে জোয়ার ও উপকূলীয় কুয়াশা!',
    weights: {clear: 0.24, rain: 0.28, fog: 0.36, storm: 0.12},
    skyTintHex: 0x0ea5e9,
    skyTintStrength: 0.2,
    dirLightTintHex: 0xe0f2fe,
    hemiSkyTintHex: 0x38bdf8,
    fogExtra: 0.0028,
    permanentMistMix: 0.5,
    heatWaveIntensity: 0.08,
    foliageOverlayMix: 0.08,
    riverBloomMix: 0.94,
    dustMix: 0.04,
    sunScale: 0.96,
    traffic: {
      trafficDoubleChance: 0.3,
      trafficTripleChance: 0,
      waveSpacingMin: 24,
      waveSpacingMax: 30,
      obstacleWeights: {rickshaw: 0.1, auto_rickshaw: 0.1, easybike: 0.12, car: 0.08, bus: 0.04, truck: 0.14, barricade: 0.18, gate: 0, branch: 0, tide_surge: 0.24, monkey: 0},
    },
  },
  কালীগঞ্জ: {
    aura: 'monsoon_drizzle',
    auraLabelBn: 'কাকশিয়ালী ঘাট ও বংশীপুর বর্ষণ',
    signatureWeather: 'rain',
    weatherIntensityScale: 1.32,
    weatherCalloutBn: 'কালীগঞ্জ বাজারে ঝিরিঝিরি বৃষ্টি ও ইজিবাইকের ভিড়!',
    weights: {clear: 0.28, rain: 0.44, fog: 0.16, storm: 0.12},
    skyTintHex: 0x38bdf8,
    skyTintStrength: 0.12,
    dirLightTintHex: 0xe2e8f0,
    hemiSkyTintHex: 0x7dd3fc,
    fogExtra: 0.0014,
    permanentMistMix: 0.2,
    heatWaveIntensity: 0.12,
    foliageOverlayMix: 0.12,
    riverBloomMix: 0.35,
    dustMix: 0.42,
    sunScale: 0.98,
    traffic: {
      trafficDoubleChance: 0.54,
      trafficTripleChance: 0.1,
      waveSpacingMin: 20,
      waveSpacingMax: 25.5,
      obstacleWeights: {rickshaw: 0.24, auto_rickshaw: 0.18, easybike: 0.22, car: 0.1, bus: 0.12, truck: 0.08, barricade: 0.04, gate: 0.02, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'শ্যামনগর জমিদার বাড়ি': {
    aura: 'heritage_warmth',
    auraLabelBn: 'নকিপুর প্রাসাদ ও দক্ষিণ বাংলার সোনালী আলো',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.18,
    weatherCalloutBn: 'শ্যামনগর নকিপুর জমিদার বাড়িতে ঐতিহ্যের সোনালী আভা!',
    weights: {clear: 0.44, rain: 0.24, fog: 0.22, storm: 0.1},
    skyTintHex: 0xf59e0b,
    skyTintStrength: 0.15,
    dirLightTintHex: 0xfde68a,
    hemiSkyTintHex: 0xfcd34d,
    fogExtra: 0.0012,
    permanentMistMix: 0.18,
    heatWaveIntensity: 0.24,
    foliageOverlayMix: 0.36,
    riverBloomMix: 0.2,
    dustMix: 0.2,
    sunScale: 1.04,
    traffic: {
      trafficDoubleChance: 0.3,
      trafficTripleChance: 0,
      waveSpacingMin: 24,
      waveSpacingMax: 30,
      obstacleWeights: {rickshaw: 0.18, auto_rickshaw: 0.14, easybike: 0.14, car: 0.12, bus: 0.08, truck: 0, barricade: 0.22, gate: 0.12, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  বুড়িগোয়ালিনী: {
    aura: 'river_mist',
    auraLabelBn: 'খোলপেটুয়া নদীর জোয়ার ও উপকূলীয় কুয়াশা',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.52,
    weatherCalloutBn: 'বুড়িগোয়ালিনী ফরেস্ট ঘাটে নদীর জোয়ার ও সুন্দরবনের বাতাস!',
    weights: {clear: 0.16, rain: 0.28, fog: 0.44, storm: 0.12},
    skyTintHex: 0x0ea5e9,
    skyTintStrength: 0.2,
    dirLightTintHex: 0xbae6fd,
    hemiSkyTintHex: 0x38bdf8,
    fogExtra: 0.0034,
    permanentMistMix: 0.62,
    heatWaveIntensity: 0.05,
    foliageOverlayMix: 0.48,
    riverBloomMix: 0.94,
    dustMix: 0,
    sunScale: 0.94,
    traffic: {
      trafficDoubleChance: 0.26,
      trafficTripleChance: 0,
      waveSpacingMin: 24.5,
      waveSpacingMax: 31.5,
      obstacleWeights: {rickshaw: 0.06, auto_rickshaw: 0.08, easybike: 0.08, car: 0.08, bus: 0.04, truck: 0.04, barricade: 0.2, gate: 0.08, branch: 0.1, tide_surge: 0.24, monkey: 0},
    },
  },
  'মুন্সীগঞ্জ সুন্দরবন': {
    aura: 'tropical_heat_wave',
    auraLabelBn: 'পশ্চিম সুন্দরবন ও আকাশলীনা ম্যানগ্রোভ অরণ্য',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.48,
    weatherCalloutBn: 'মুন্সীগঞ্জ আকাশলীনা সুন্দরবনে ম্যানগ্রোভ অরণ্য ও বিজয় প্রান্তর!',
    weights: {clear: 0.34, rain: 0.24, fog: 0.24, storm: 0.18},
    skyTintHex: 0x0f766e,
    skyTintStrength: 0.22,
    dirLightTintHex: 0xfef08a,
    hemiSkyTintHex: 0x34d399,
    fogExtra: 0.0036,
    permanentMistMix: 0.28,
    heatWaveIntensity: 0.78,
    foliageOverlayMix: 1.0,
    riverBloomMix: 0.42,
    dustMix: 0,
    sunScale: 1.1,
    traffic: {
      trafficDoubleChance: 0.2,
      trafficTripleChance: 0,
      waveSpacingMin: 26,
      waveSpacingMax: 34,
      obstacleWeights: {rickshaw: 0, auto_rickshaw: 0, easybike: 0, car: 0, bus: 0, truck: 0, barricade: 0.18, gate: 0.06, branch: 0.34, tide_surge: 0.14, monkey: 0.28},
    },
  },
  // বাগেরহাট জেলা (Bagerhat) — ১০টি ঐতিহাসিক ও উপকূলীয় অঞ্চল
  'বাগেরহাট সদর': {
    aura: 'bazaar_humid',
    auraLabelBn: 'দশানী–সাধনার মোড় উপকূলীয় শহুরে উষ্ণতা',
    signatureWeather: 'clear',
    weatherIntensityScale: 0.92,
    weatherCalloutBn: 'বাগেরহাট সদর সাধনার মোড়ে রিকশা, ইজিবাইক ও শহরের ভিড়!',
    weights: {clear: 0.56, rain: 0.2, fog: 0.14, storm: 0.1},
    skyTintHex: 0xfbbf24,
    skyTintStrength: 0.14,
    dirLightTintHex: 0xfef3c7,
    hemiSkyTintHex: 0xbae6fd,
    fogExtra: 0.001,
    permanentMistMix: 0.08,
    heatWaveIntensity: 0.22,
    foliageOverlayMix: 0.08,
    riverBloomMix: 0,
    dustMix: 0.54,
    sunScale: 1.08,
    traffic: {
      trafficDoubleChance: 0.56,
      trafficTripleChance: 0.14,
      waveSpacingMin: 18.5,
      waveSpacingMax: 24.5,
      obstacleWeights: {rickshaw: 0.26, auto_rickshaw: 0.2, easybike: 0.22, car: 0.1, bus: 0.08, truck: 0.04, barricade: 0.06, gate: 0.04, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'ভৈরব নদ ঘাট': {
    aura: 'river_mist',
    auraLabelBn: 'ভৈরব নদের ঘাটে স্থায়ী জলীয় কুয়াশা',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.38,
    weatherCalloutBn: 'ভৈরব নদ ঘাটে ট্রলারের সারি ও সকালের কুয়াশা!',
    weights: {clear: 0.22, rain: 0.26, fog: 0.4, storm: 0.12},
    skyTintHex: 0x38bdf8,
    skyTintStrength: 0.18,
    dirLightTintHex: 0xe0f2fe,
    hemiSkyTintHex: 0x7dd3fc,
    fogExtra: 0.0032,
    permanentMistMix: 0.56,
    heatWaveIntensity: 0,
    foliageOverlayMix: 0.12,
    riverBloomMix: 0.88,
    dustMix: 0,
    sunScale: 0.94,
    traffic: {
      trafficDoubleChance: 0.34,
      trafficTripleChance: 0.05,
      waveSpacingMin: 22.5,
      waveSpacingMax: 29.0,
      obstacleWeights: {rickshaw: 0.16, auto_rickshaw: 0.12, easybike: 0.14, car: 0.1, bus: 0.06, truck: 0.08, barricade: 0.14, gate: 0.06, branch: 0.02, tide_surge: 0.12, monkey: 0},
    },
  },
  'খান জাহান আলী মাজার': {
    aura: 'heritage_warmth',
    auraLabelBn: 'ঠাকুর দিঘির পাড়ে সোনালী পোড়ামাটি আভা',
    signatureWeather: 'clear',
    weatherIntensityScale: 0.9,
    weatherCalloutBn: 'খান জাহান আলী মাজার ও ঠাকুর দিঘির পাড়ে সোনালী বাতাস!',
    weights: {clear: 0.58, rain: 0.18, fog: 0.16, storm: 0.08},
    skyTintHex: 0xf59e0b,
    skyTintStrength: 0.16,
    dirLightTintHex: 0xfde68a,
    hemiSkyTintHex: 0xfef3c7,
    fogExtra: 0.0014,
    permanentMistMix: 0.2,
    heatWaveIntensity: 0.18,
    foliageOverlayMix: 0.24,
    riverBloomMix: 0.35,
    dustMix: 0.2,
    sunScale: 1.06,
    traffic: {
      trafficDoubleChance: 0.42,
      trafficTripleChance: 0.08,
      waveSpacingMin: 21.0,
      waveSpacingMax: 27.5,
      obstacleWeights: {rickshaw: 0.22, auto_rickshaw: 0.16, easybike: 0.18, car: 0.14, bus: 0.08, truck: 0.04, barricade: 0.1, gate: 0.06, branch: 0.02, tide_surge: 0, monkey: 0},
    },
  },
  'ষাট গম্বুজ বাগেরহাট': {
    aura: 'heritage_warmth',
    auraLabelBn: 'ষাট গম্বুজ মসজিদ ঐতিহাসিক রোদ ও ছায়া',
    signatureWeather: 'clear',
    weatherIntensityScale: 0.94,
    weatherCalloutBn: 'বিশ্ব ঐতিহ্য ষাট গম্বুজ মসজিদ — খোলা প্রাঙ্গণ ও নারিকেল বাগান!',
    weights: {clear: 0.6, rain: 0.16, fog: 0.16, storm: 0.08},
    skyTintHex: 0xd97706,
    skyTintStrength: 0.16,
    dirLightTintHex: 0xfef08a,
    hemiSkyTintHex: 0xbae6fd,
    fogExtra: 0.0012,
    permanentMistMix: 0.14,
    heatWaveIntensity: 0.22,
    foliageOverlayMix: 0.28,
    riverBloomMix: 0.24,
    dustMix: 0.22,
    sunScale: 1.08,
    traffic: {
      trafficDoubleChance: 0.38,
      trafficTripleChance: 0.06,
      waveSpacingMin: 21.5,
      waveSpacingMax: 28.0,
      obstacleWeights: {rickshaw: 0.2, auto_rickshaw: 0.16, easybike: 0.18, car: 0.16, bus: 0.08, truck: 0.02, barricade: 0.1, gate: 0.08, branch: 0.02, tide_surge: 0, monkey: 0},
    },
  },
  'সিঙ্গাইর ও বিবি বেগনী মসজিদ': {
    aura: 'campus_breeze',
    auraLabelBn: 'সুপারি-নারিকেল ছায়ায় শান্ত সুলতানি বাতাস',
    signatureWeather: 'clear',
    weatherIntensityScale: 0.88,
    weatherCalloutBn: 'সিঙ্গাইর ও বিবি বেগনী মসজিদ সংলগ্ন ছায়াঢাকা সবুজ পথ!',
    weights: {clear: 0.56, rain: 0.22, fog: 0.14, storm: 0.08},
    skyTintHex: 0x10b981,
    skyTintStrength: 0.14,
    dirLightTintHex: 0xfef9c3,
    hemiSkyTintHex: 0xa7f3d0,
    fogExtra: 0.0012,
    permanentMistMix: 0.16,
    heatWaveIntensity: 0.1,
    foliageOverlayMix: 0.5,
    riverBloomMix: 0.12,
    dustMix: 0.1,
    sunScale: 1.04,
    traffic: {
      trafficDoubleChance: 0.32,
      trafficTripleChance: 0.04,
      waveSpacingMin: 22.5,
      waveSpacingMax: 29.0,
      obstacleWeights: {rickshaw: 0.18, auto_rickshaw: 0.14, easybike: 0.16, car: 0.14, bus: 0.04, truck: 0.04, barricade: 0.14, gate: 0.08, branch: 0.08, tide_surge: 0, monkey: 0},
    },
  },
  'রামপাল ও দড়াটানা সেতু': {
    aura: 'river_mist',
    auraLabelBn: 'দড়াটানা সেতুর স্থায়ী কুয়াশা ও নদীর বাতাস',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.4,
    weatherCalloutBn: 'রামপাল ও দড়াটানা সেতুতে নদীর বাতাস ও হালকা কুয়াশা!',
    weights: {clear: 0.24, rain: 0.24, fog: 0.4, storm: 0.12},
    skyTintHex: 0x0ea5e9,
    skyTintStrength: 0.18,
    dirLightTintHex: 0xe0f2fe,
    hemiSkyTintHex: 0x7dd3fc,
    fogExtra: 0.0032,
    permanentMistMix: 0.6,
    heatWaveIntensity: 0,
    foliageOverlayMix: 0.1,
    riverBloomMix: 0.92,
    dustMix: 0,
    sunScale: 0.94,
    traffic: {
      trafficDoubleChance: 0.4,
      trafficTripleChance: 0.08,
      waveSpacingMin: 21.5,
      waveSpacingMax: 27.5,
      obstacleWeights: {rickshaw: 0.12, auto_rickshaw: 0.14, easybike: 0.16, car: 0.14, bus: 0.12, truck: 0.14, barricade: 0.08, gate: 0.04, branch: 0, tide_surge: 0.06, monkey: 0},
    },
  },
  'মোংলা বন্দর': {
    aura: 'industrial_haze',
    auraLabelBn: 'সমুদ্র বন্দর কার্গো ধোঁয়া ও ভারী ট্রাক চাপ',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.32,
    weatherCalloutBn: 'মোংলা সমুদ্র বন্দরে গ্যান্ট্রি ক্রেন ও কন্টেইনার ট্রাকের সারি!',
    weights: {clear: 0.3, rain: 0.26, fog: 0.28, storm: 0.16},
    skyTintHex: 0x64748b,
    skyTintStrength: 0.22,
    dirLightTintHex: 0xfde68a,
    hemiSkyTintHex: 0x94a3b8,
    fogExtra: 0.0028,
    permanentMistMix: 0.44,
    heatWaveIntensity: 0.14,
    foliageOverlayMix: 0,
    riverBloomMix: 0.45,
    dustMix: 0.68,
    sunScale: 0.98,
    traffic: {
      trafficDoubleChance: 0.56,
      trafficTripleChance: 0.16,
      waveSpacingMin: 18.5,
      waveSpacingMax: 24.5,
      obstacleWeights: {rickshaw: 0.06, auto_rickshaw: 0.1, easybike: 0.1, car: 0.12, bus: 0.12, truck: 0.34, barricade: 0.1, gate: 0.06, branch: 0, tide_surge: 0, monkey: 0},
    },
  },
  'বাগেরহাট চিংড়ি পল্লী': {
    aura: 'river_mist',
    auraLabelBn: 'বাগদা চিংড়ি ঘের ও উপকূলীয় লোনা জলবায়ু',
    signatureWeather: 'rain',
    weatherIntensityScale: 1.35,
    weatherCalloutBn: 'বাগেরহাটের বাগদা চিংড়ি পল্লীতে লোনা বাতাস ও জোয়ারের জল!',
    weights: {clear: 0.28, rain: 0.36, fog: 0.24, storm: 0.12},
    skyTintHex: 0x0284c7,
    skyTintStrength: 0.16,
    dirLightTintHex: 0xbae6fd,
    hemiSkyTintHex: 0x7dd3fc,
    fogExtra: 0.0028,
    permanentMistMix: 0.48,
    heatWaveIntensity: 0.08,
    foliageOverlayMix: 0.24,
    riverBloomMix: 0.78,
    dustMix: 0,
    sunScale: 0.96,
    traffic: {
      trafficDoubleChance: 0.28,
      trafficTripleChance: 0,
      waveSpacingMin: 24.0,
      waveSpacingMax: 31.0,
      obstacleWeights: {rickshaw: 0.1, auto_rickshaw: 0.08, easybike: 0.1, car: 0.06, bus: 0.04, truck: 0.08, barricade: 0.2, gate: 0.08, branch: 0.06, tide_surge: 0.2, monkey: 0},
    },
  },
  'পশুর নদী ও কটকা': {
    aura: 'river_mist',
    auraLabelBn: 'পশুর নদীর মোহনা ও কটকা উপকূলীয় কুয়াশা',
    signatureWeather: 'fog',
    weatherIntensityScale: 1.5,
    weatherCalloutBn: 'পশুর নদী ও কটকা পথে ঘন নদীর কুয়াশা ও ট্রলার চলাচল!',
    weights: {clear: 0.18, rain: 0.28, fog: 0.42, storm: 0.12},
    skyTintHex: 0x0ea5e9,
    skyTintStrength: 0.2,
    dirLightTintHex: 0xbae6fd,
    hemiSkyTintHex: 0x38bdf8,
    fogExtra: 0.0034,
    permanentMistMix: 0.64,
    heatWaveIntensity: 0.05,
    foliageOverlayMix: 0.5,
    riverBloomMix: 0.94,
    dustMix: 0,
    sunScale: 0.94,
    traffic: {
      trafficDoubleChance: 0.24,
      trafficTripleChance: 0,
      waveSpacingMin: 25.0,
      waveSpacingMax: 32.0,
      obstacleWeights: {rickshaw: 0.04, auto_rickshaw: 0.04, easybike: 0.06, car: 0.04, bus: 0.02, truck: 0.04, barricade: 0.22, gate: 0.08, branch: 0.18, tide_surge: 0.22, monkey: 0.06},
    },
  },
  'শরণখোলা সুন্দরবন': {
    aura: 'tropical_heat_wave',
    auraLabelBn: 'পূর্ব সুন্দরবন ও শরণখোলা গহীন ম্যানগ্রোভ অরণ্য',
    signatureWeather: 'clear',
    weatherIntensityScale: 1.5,
    weatherCalloutBn: 'শরণখোলা পূর্ব সুন্দরবনে গ্রীষ্মমণ্ডলীয় তাপতরঙ্গ ও বন্য পথ!',
    weights: {clear: 0.34, rain: 0.24, fog: 0.24, storm: 0.18},
    skyTintHex: 0x0f766e,
    skyTintStrength: 0.22,
    dirLightTintHex: 0xfef08a,
    hemiSkyTintHex: 0x34d399,
    fogExtra: 0.0036,
    permanentMistMix: 0.28,
    heatWaveIntensity: 0.82,
    foliageOverlayMix: 1.0,
    riverBloomMix: 0.42,
    dustMix: 0,
    sunScale: 1.1,
    traffic: {
      trafficDoubleChance: 0.2,
      trafficTripleChance: 0,
      waveSpacingMin: 26.5,
      waveSpacingMax: 34.5,
      obstacleWeights: {rickshaw: 0, auto_rickshaw: 0, easybike: 0, car: 0, bus: 0, truck: 0, barricade: 0.18, gate: 0.06, branch: 0.34, tide_surge: 0.14, monkey: 0.28},
    },
  },
};

export interface WeatherLightingOutputs {
  climateSpec: LandmarkClimateSpec;
  rainMix: number;
  fogMix: number;
  stormMix: number;
  mistMix: number;
  heatWaveMix: number;
  foliageOverlayMix: number;
  riverBloomMix: number;
  dustMix: number;
  lightningFlash: number;
  climateTintColor: THREE.Color;
  climateTintMix: number;
  climateDirTintColor: THREE.Color;
  climateHemiTintColor: THREE.Color;
  climateFogExtra: number;
  climateSunScale: number;
  weatherIntensityPct: number;
  windForceX: number;
  icySlickActive: boolean;
  challengeModifier: ChallengeModifierState | null;
}

interface ChallengeEffectBlueprint {
  id: GlobalChallengeEffectId;
  titleBn: string;
  instructionBn: string;
  windForceX: number;
  icySlickActive: boolean;
  speedScale: number;
  forcedWeather: WeatherKind;
}

const CHALLENGE_EFFECTS: ChallengeEffectBlueprint[] = [
  {
    id: 'crosswind_right',
    titleBn: 'প্রবল ডানমুখী ঝোড়ো হাওয়া',
    instructionBn: 'বাতাস ডানে ঠেলছে — বামে চেপে ধরে ব্যালেন্স রাখুন!',
    windForceX: 2.45,
    icySlickActive: false,
    speedScale: 1.02,
    forcedWeather: 'storm',
  },
  {
    id: 'icy_slick',
    titleBn: 'পিচ্ছিল বরফ-জমা সড়ক',
    instructionBn: 'রাস্তায় বরফের স্তর! টার্ন ধীর হবে — আগে লেন বদলান বা লাফ দিন!',
    windForceX: 0,
    icySlickActive: true,
    speedScale: 1.05,
    forcedWeather: 'fog',
  },
  {
    id: 'crosswind_left',
    titleBn: 'প্রবল বামমুখী ঝোড়ো হাওয়া',
    instructionBn: 'দমকা বাতাস বামে টানছে — ডানে স্টিয়ার করে পথ ধরে রাখুন!',
    windForceX: -2.45,
    icySlickActive: false,
    speedScale: 1.02,
    forcedWeather: 'rain',
  },
  {
    id: 'gale_headwind',
    titleBn: 'বিপরীত ঘূর্ণি-ঝড়',
    instructionBn: 'ভারী বাতাসে গতি কমেছে ও বাতাস দুলছে — সময়মতো লাফ দিন!',
    windForceX: 1.35,
    icySlickActive: false,
    speedScale: 0.86,
    forcedWeather: 'storm',
  },
  {
    id: 'monsoon_surge',
    titleBn: 'কালবৈশাখী ও পিচ্ছিল বর্ষণ',
    instructionBn: 'তীব্র ঝড়ের সাথে পিচ্ছিল রাস্তা — সর্বোচ্চ সতর্ক থাকুন!',
    windForceX: -1.55,
    icySlickActive: true,
    speedScale: 1.12,
    forcedWeather: 'storm',
  },
];

export class LandmarkWeatherController {
  public weather: WeatherKind = 'clear';
  public rainMix = 0;
  public fogMix = 0;
  public stormMix = 0;
  public mistMix = 0;
  public heatWaveMix = 0;
  public foliageOverlayMix = 0;
  public riverBloomMix = 0;
  public dustMix = 1;
  public lightningFlash = 0;

  public isChallengeMode = false;
  private challengeTimer = 30;
  private challengeCycle = 1;
  private challengeIndex = 0;

  private weatherTimer = 10;
  private nextLightningTimer = 2.4;
  private activeHazard: RoadHazardAlert | null = null;
  private hazardRemainingSec = 0;
  private hazardCooldownSec = 6.5;
  private hazardCounter = 0;

  private readonly climateTintColor = new THREE.Color(0x38bdf8);
  private readonly climateDirTintColor = new THREE.Color(0xfff1d6);
  private readonly climateHemiTintColor = new THREE.Color(0xbae6fd);
  private readonly targetSkyColor = new THREE.Color();
  private readonly targetDirColor = new THREE.Color();
  private readonly targetHemiColor = new THREE.Color();

  private climateTintMix = 0.06;
  private climateFogExtra = 0;
  private climateSunScale = 1;

  public setChallengeMode(enabled: boolean) {
    this.isChallengeMode = enabled;
    this.challengeTimer = 30;
    this.challengeCycle = 1;
    this.challengeIndex = 0;
    if (enabled) {
      this.weather = CHALLENGE_EFFECTS[0].forcedWeather;
    }
  }

  public getActiveChallengeModifier(): ChallengeModifierState | null {
    if (!this.isChallengeMode) return null;
    const bp = CHALLENGE_EFFECTS[this.challengeIndex % CHALLENGE_EFFECTS.length];
    return {
      id: bp.id,
      titleBn: bp.titleBn,
      instructionBn: bp.instructionBn,
      windForceX: bp.windForceX,
      icySlickActive: bp.icySlickActive,
      speedScale: bp.speedScale,
      remainingSec: Math.max(0, Number(this.challengeTimer.toFixed(1))),
      cycleIndex: this.challengeCycle,
    };
  }

  public getActiveRoadHazard(): RoadHazardAlert | null {
    return this.activeHazard;
  }

  public reset(initialLandmark: LandmarkId = 'Shibbari') {
    const spec = LANDMARK_CLIMATE_SPECS[initialLandmark];
    this.weather = this.isChallengeMode ? CHALLENGE_EFFECTS[0].forcedWeather : 'clear';
    this.rainMix = 0;
    this.fogMix = 0;
    this.stormMix = 0;
    this.mistMix = spec.permanentMistMix;
    this.heatWaveMix = spec.heatWaveIntensity;
    this.foliageOverlayMix = spec.foliageOverlayMix;
    this.riverBloomMix = spec.riverBloomMix;
    this.dustMix = spec.dustMix;
    this.lightningFlash = 0;
    this.weatherTimer = 3.6;
    this.nextLightningTimer = 2.4;
    this.activeHazard = null;
    this.hazardRemainingSec = 0;
    this.hazardCooldownSec = 6.5;
    this.hazardCounter = 0;
    this.challengeTimer = 30;
    this.challengeCycle = 1;
    this.challengeIndex = 0;
    this.climateTintColor.setHex(spec.skyTintHex);
    this.climateDirTintColor.setHex(spec.dirLightTintHex);
    this.climateHemiTintColor.setHex(spec.hemiSkyTintHex);
    this.climateTintMix = spec.skyTintStrength;
    this.climateFogExtra = spec.fogExtra;
    this.climateSunScale = spec.sunScale;
  }

  public getSpeedFactor(): number {
    if (this.weather === 'storm') return 0.88;
    if (this.weather === 'rain') return 0.94;
    if (this.weather === 'fog') return 0.9;
    return 1.0;
  }

  private buildRoadHazardForState(landmark: LandmarkId, distance: number): RoadHazardAlert {
    this.hazardCounter += 1;
    const isBridgeOrFerry =
      landmark === 'গল্লামারী ব্রিজ' ||
      landmark === 'জেলখানা ফেরিঘাট' ||
      landmark === 'সদরঘাট' ||
      landmark === 'হাতিরঝিল' ||
      landmark === 'ক্বীন ব্রিজ' ||
      landmark === 'রাতারগুল জলারবন' ||
      landmark === 'ভোলাগঞ্জ সাদা পাথর' ||
      landmark === 'টি বাঁধ' ||
      landmark === 'ভবদহ বিল' ||
      landmark === 'নারদ নদ' ||
      landmark === 'হালতি বিল' ||
      landmark === 'চলনবিল' ||
      landmark === 'প্রাণসায়র খাল' ||
      landmark === 'দেবহাটা চিংড়ি ঘের' ||
      landmark === 'বুড়িগোয়ালিনী';
    const isMonsoonRain = this.weather === 'rain' || this.weather === 'storm';

    let kind: RoadHazardKind = 'pothole';
    let headlineBn = 'সামনে রাস্তায় গর্ত!';
    let detailBn = `${landmark} সড়কে ভাঙা পিচ — পাশ কাটিয়ে বা লাফ দিয়ে এগোন`;
    let severity: 'caution' | 'danger' = 'caution';

    if (isMonsoonRain && (!isBridgeOrFerry || this.hazardCounter % 2 === 0)) {
      kind = 'waterlogging';
      headlineBn = 'সড়কে জলাবদ্ধতা!';
      detailBn = `${landmark} অংশে বৃষ্টির পানি জমেছে — গতি নিয়ন্ত্রণে রাখুন`;
      severity = this.weather === 'storm' ? 'danger' : 'caution';
    } else if (isBridgeOrFerry) {
      kind = 'bridge_slip';
      headlineBn = 'নদীর ঘাট, বিল ও সেতু পিচ্ছিল!';
      detailBn = `${landmark} তীরে স্যাঁতসেঁতে পাটাতন — হঠাৎ লেন বদলে সতর্ক হোন`;
      severity = this.weather === 'fog' || isMonsoonRain ? 'danger' : 'caution';
    } else if (
      landmark === 'খালিশপুর শিপইয়ার্ড' ||
      landmark === 'ফার্মগেট' ||
      landmark === 'মিরপুর ১০' ||
      landmark === 'চৌহাট্টা' ||
      landmark === 'বনপাড়া মোড়' ||
      landmark === 'বেনাপোল স্থলবন্দর'
    ) {
      kind = this.hazardCounter % 2 === 0 ? 'road_work' : 'pothole';
      headlineBn = kind === 'road_work' ? 'সড়ক মেরামত চলছে!' : 'সামনে রাস্তায় গর্ত!';
      detailBn =
        kind === 'road_work'
          ? `${landmark} এলাকায় নির্মাণ কাজ ও ব্যারিকেড সামনে`
          : `${landmark} সড়কে গভীর গর্ত — সময়মতো লাফ দিন`;
      severity = 'danger';
    }

    return {
      id: `hazard-${this.hazardCounter}-${Math.round(distance)}`,
      kind,
      headlineBn,
      detailBn,
      severity,
      landmark,
      distance: Math.round(distance),
    };
  }

  public applyLandmarkEntry(
    landmark: LandmarkId,
    distance: number,
    announce: boolean,
  ): {
    weatherChanged: boolean;
    lightningStrike: boolean;
    newHazard: RoadHazardAlert | null;
    calloutText: string | null;
    calloutDuration: number;
  } {
    const spec = LANDMARK_CLIMATE_SPECS[landmark];
    let targetWeather: WeatherKind = spec.signatureWeather;
    if (targetWeather === 'storm' && distance < 100) {
      targetWeather = 'rain';
    }
    const weatherChanged = this.weather !== targetWeather;
    this.weather = targetWeather;
    this.weatherTimer = 13 + Math.random() * 6;

    let lightningStrike = false;
    if (targetWeather === 'storm') {
      this.lightningFlash = 0.9;
      this.nextLightningTimer = 1.6 + Math.random() * 2.2;
      lightningStrike = true;
    }

    let newHazard: RoadHazardAlert | null = null;
    if (
      announce &&
      (targetWeather === 'rain' ||
        targetWeather === 'storm' ||
        targetWeather === 'fog' ||
        landmark === 'গল্লামারী ব্রিজ' ||
        landmark === 'জেলখানা ফেরিঘাট' ||
        landmark === 'সদরঘাট' ||
        landmark === 'হাতিরঝিল' ||
        landmark === 'ফার্মগেট')
    ) {
      newHazard = this.buildRoadHazardForState(landmark, distance);
      this.activeHazard = newHazard;
      this.hazardRemainingSec = 4.8;
      this.hazardCooldownSec = 8.5;
    }

    return {
      weatherChanged,
      lightningStrike,
      newHazard,
      calloutText: announce ? `${landmark} — ${spec.weatherCalloutBn}` : null,
      calloutDuration: 2.6,
    };
  }

  private pickWeightedWeather(landmark: LandmarkId, distance: number): WeatherKind {
    const spec = LANDMARK_CLIMATE_SPECS[landmark];
    const entries = (Object.entries(spec.weights) as Array<[WeatherKind, number]>).filter(
      ([w]) => w !== this.weather && (w !== 'storm' || distance > 120),
    );
    const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
    if (total <= 0) return 'clear';
    let roll = Math.random() * total;
    for (const [kind, weight] of entries) {
      roll -= weight;
      if (roll <= 0) return kind;
    }
    return entries[entries.length - 1][0];
  }

  public update(
    dt: number,
    params: {
      landmark: LandmarkId;
      distance: number;
      currentSpeed: number;
      isPlaying: boolean;
      nightMix: number;
    },
  ): {
    outputs: WeatherLightingOutputs;
    speedNorm: number;
    weatherTransitionedTo: WeatherKind | null;
    lightningStrike: boolean;
    thunderIntensity: number | null;
    newHazard: RoadHazardAlert | null;
    calloutText: string | null;
    calloutDuration: number;
  } {
    const {landmark, distance, currentSpeed, isPlaying, nightMix} = params;
    const spec = LANDMARK_CLIMATE_SPECS[landmark];

    let weatherTransitionedTo: WeatherKind | null = null;
    let lightningStrike = false;
    let thunderIntensity: number | null = null;
    let newHazard: RoadHazardAlert | null = null;
    let calloutText: string | null = null;
    let calloutDuration = 2.0;

    if (isPlaying) {
      if (this.hazardRemainingSec > 0) {
        this.hazardRemainingSec -= dt;
        if (this.hazardRemainingSec <= 0) {
          this.activeHazard = null;
        }
      }
      this.hazardCooldownSec -= dt;
      if (this.hazardCooldownSec <= 0) {
        this.hazardCooldownSec = 9.5 + Math.random() * 4.5;
        newHazard = this.buildRoadHazardForState(landmark, distance);
        this.activeHazard = newHazard;
        this.hazardRemainingSec = 4.6;
      }

      if (this.isChallengeMode) {
        this.challengeTimer -= dt;
        if (this.challengeTimer <= 0) {
          this.challengeTimer = 30.0;
          this.challengeCycle += 1;
          this.challengeIndex = (this.challengeIndex + 1) % CHALLENGE_EFFECTS.length;
          const nextEffect = CHALLENGE_EFFECTS[this.challengeIndex];
          if (this.weather !== nextEffect.forcedWeather) {
            this.weather = nextEffect.forcedWeather;
            weatherTransitionedTo = nextEffect.forcedWeather;
          }
          if (nextEffect.forcedWeather === 'storm') {
            this.lightningFlash = 0.95;
            this.nextLightningTimer = 1.6 + Math.random() * 2.0;
            lightningStrike = true;
            thunderIntensity = 0.9;
          }
          calloutText = `চ্যালেঞ্জ #${this.challengeCycle}: ${nextEffect.titleBn} — ${nextEffect.instructionBn}`;
          calloutDuration = 3.2;
        }
      } else {
        this.weatherTimer -= dt;
        if (this.weatherTimer <= 0) {
          const next = this.pickWeightedWeather(landmark, distance);
          this.weather = next;
          weatherTransitionedTo = next;
          this.weatherTimer =
            next === 'clear'
              ? 10 + Math.random() * 6
              : next === 'storm'
                ? 12 + Math.random() * 5
                : 13 + Math.random() * 7;

          if (next === 'storm') {
            this.lightningFlash = 0.95;
            this.nextLightningTimer = 1.6 + Math.random() * 2.2;
            lightningStrike = true;
            calloutText = `কালবৈশাখী ঝড় (${landmark}) — ভাঙা ডাল থেকে সাবধান!`;
            calloutDuration = 2.4;
          } else if (next === 'rain') {
            calloutText = `${spec.weatherIntensityScale > 1.25 ? 'ভারী বৃষ্টি' : 'বৃষ্টি'} (${landmark}) — ভেজা রাস্তায় সতর্ক থাকুন!`;
            calloutDuration = 2.0;
            if (!this.activeHazard) {
              newHazard = this.buildRoadHazardForState(landmark, distance);
              this.activeHazard = newHazard;
              this.hazardRemainingSec = 4.6;
              this.hazardCooldownSec = 8.5;
            }
          } else if (next === 'fog') {
            calloutText = `${spec.weatherIntensityScale > 1.3 ? 'অতি ঘন কুয়াশা' : 'ঘন কুয়াশা'} (${landmark}) — সামনে পথ ঝাপসা!`;
            calloutDuration = 2.0;
          } else if (spec.aura === 'tropical_heat_wave') {
            calloutText = `${landmark} — ক্রান্তীয় রোদ ও তাপপ্রবাহ!`;
            calloutDuration = 2.1;
          } else {
            calloutText = 'আকাশ পরিষ্কার! পূর্ণ গতিতে দৌড়ান!';
            calloutDuration = 1.5;
          }
        }
      }

      if (this.weather === 'storm') {
        this.nextLightningTimer -= dt;
        if (this.nextLightningTimer <= 0) {
          this.lightningFlash = 0.85 + Math.random() * 0.45;
          this.nextLightningTimer = 2.4 + Math.random() * 3.6;
          lightningStrike = true;
          thunderIntensity = 0.75 + Math.random() * 0.35;
        }
      }
    }

    this.lightningFlash = Math.max(0, this.lightningFlash - dt * 4.2);

    const speedNorm = isPlaying
      ? THREE.MathUtils.clamp((currentSpeed - 18.5) / 18.0, 0, 1.35)
      : 0;
    const speedWeatherBoost = 1 + speedNorm * 0.65;
    const wScale = spec.weatherIntensityScale * speedWeatherBoost;
    const activeChallenge = this.getActiveChallengeModifier();

    const targetRain =
      this.weather === 'rain' || this.weather === 'storm' ? Math.min(1.85, wScale) : 0;
    const targetFog =
      this.weather === 'fog' ? Math.min(2.0, wScale) : spec.permanentMistMix * 0.55;
    const targetStorm = this.weather === 'storm' ? Math.min(1.85, wScale) : 0;
    const targetHeatWave =
      this.weather === 'rain' || this.weather === 'storm'
        ? spec.heatWaveIntensity * 0.2
        : spec.heatWaveIntensity * (1 - nightMix * 0.65);

    const targetDust =
      this.weather === 'rain' || this.weather === 'storm' ? spec.dustMix * 0.15 : spec.dustMix;

    this.rainMix = THREE.MathUtils.damp(this.rainMix, targetRain, 2.2, dt);
    this.fogMix = THREE.MathUtils.damp(this.fogMix, targetFog, 1.8, dt);
    this.stormMix = THREE.MathUtils.damp(this.stormMix, targetStorm, 2.0, dt);
    this.mistMix = THREE.MathUtils.damp(this.mistMix, spec.permanentMistMix, 1.6, dt);
    this.heatWaveMix = THREE.MathUtils.damp(this.heatWaveMix, targetHeatWave, 1.5, dt);
    this.foliageOverlayMix = THREE.MathUtils.damp(
      this.foliageOverlayMix,
      spec.foliageOverlayMix,
      1.5,
      dt,
    );
    this.riverBloomMix = THREE.MathUtils.damp(
      this.riverBloomMix,
      spec.riverBloomMix,
      1.6,
      dt,
    );
    this.dustMix = THREE.MathUtils.damp(this.dustMix, targetDust, 1.7, dt);

    this.targetSkyColor.setHex(spec.skyTintHex);
    this.targetDirColor.setHex(spec.dirLightTintHex);
    this.targetHemiColor.setHex(spec.hemiSkyTintHex);
    this.climateTintColor.lerp(this.targetSkyColor, Math.min(1, dt * 1.4));
    this.climateDirTintColor.lerp(this.targetDirColor, Math.min(1, dt * 1.4));
    this.climateHemiTintColor.lerp(this.targetHemiColor, Math.min(1, dt * 1.4));

    this.climateTintMix = THREE.MathUtils.damp(this.climateTintMix, spec.skyTintStrength, 1.4, dt);
    this.climateFogExtra = THREE.MathUtils.damp(this.climateFogExtra, spec.fogExtra, 1.4, dt);
    this.climateSunScale = THREE.MathUtils.damp(this.climateSunScale, spec.sunScale, 1.4, dt);

    const weatherIntensityPct =
      this.weather === 'clear'
        ? Math.round(Math.max(this.mistMix, this.heatWaveMix) * 85)
        : Math.min(200, Math.round(Math.max(this.rainMix, this.fogMix, this.stormMix) * 100));

    return {
      outputs: {
        climateSpec: spec,
        rainMix: this.rainMix,
        fogMix: this.fogMix,
        stormMix: this.stormMix,
        mistMix: this.mistMix,
        heatWaveMix: this.heatWaveMix,
        foliageOverlayMix: this.foliageOverlayMix,
        riverBloomMix: this.riverBloomMix,
        dustMix: this.dustMix,
        lightningFlash: this.lightningFlash,
        climateTintColor: this.climateTintColor,
        climateTintMix: this.climateTintMix,
        climateDirTintColor: this.climateDirTintColor,
        climateHemiTintColor: this.climateHemiTintColor,
        climateFogExtra: this.climateFogExtra,
        climateSunScale: this.climateSunScale,
        weatherIntensityPct,
        windForceX: activeChallenge ? activeChallenge.windForceX : 0,
        icySlickActive: activeChallenge ? activeChallenge.icySlickActive : false,
        challengeModifier: activeChallenge,
      },
      speedNorm,
      weatherTransitionedTo,
      lightningStrike,
      thunderIntensity,
      newHazard,
      calloutText,
      calloutDuration,
    };
  }
}

export interface UpcomingClimateForecast {
  landmark: LandmarkId;
  nameBn: string;
  remainingMeters: number;
  signatureWeather: WeatherKind;
  aura: ClimateAuraKind;
  auraLabelBn: string;
}

export function getUpcomingLandmarkForecast(
  distance: number,
  gameMode: GameMode,
  count = 2,
  districtId: DistrictId = 'khulna',
): UpcomingClimateForecast[] {
  const ordered = getOrderedLandmarksForDistrict(districtId);
  const safeDist = Math.max(0, distance);
  const currentStepIdx = Math.floor(safeDist / ZONE_LEN);
  const items: UpcomingClimateForecast[] = [];

  for (let stepOffset = 1; stepOffset <= count; stepOffset++) {
    const nextStepIdx = currentStepIdx + stepOffset;
    if (gameMode === 'map_complete' && nextStepIdx >= ordered.length) {
      break;
    }
    const nextZone = ordered[nextStepIdx % ordered.length];
    const spec = LANDMARK_CLIMATE_SPECS[nextZone];
    const lore = LANDMARK_LORE[nextZone];
    const remainingMeters = Math.max(1, Math.round(nextStepIdx * ZONE_LEN - safeDist));
    items.push({
      landmark: nextZone,
      nameBn: lore?.bengaliName ?? nextZone,
      remainingMeters,
      signatureWeather: spec.signatureWeather,
      aura: spec.aura,
      auraLabelBn: spec.auraLabelBn,
    });
  }

  return items;
}

export interface WeatherIntensityPoint {
  offsetMeters: number;
  intensityPct: number;
  landmark: LandmarkId;
  weather: WeatherKind;
}

export function getWeatherIntensitySeries1000m(
  distance: number,
  currentIntensityPct: number,
  gameMode: GameMode,
  districtId: DistrictId = 'khulna',
): WeatherIntensityPoint[] {
  const ordered = getOrderedLandmarksForDistrict(districtId);
  const safeDist = Math.max(0, distance);
  const points: WeatherIntensityPoint[] = [];

  for (let offset = 0; offset <= 1000; offset += 100) {
    const sampleDist = safeDist + offset;
    const rawIdx = Math.floor(sampleDist / ZONE_LEN);
    const zone =
      gameMode === 'map_complete'
        ? ordered[Math.min(ordered.length - 1, Math.max(0, rawIdx))]
        : ordered[Math.max(0, rawIdx) % ordered.length];

    const spec = LANDMARK_CLIMATE_SPECS[zone];
    if (offset === 0) {
      points.push({
        offsetMeters: 0,
        intensityPct: Math.max(18, Math.min(180, currentIntensityPct)),
        landmark: zone,
        weather: spec.signatureWeather,
      });
      continue;
    }

    const basePct =
      spec.signatureWeather === 'clear'
        ? Math.max(25, Math.round(Math.max(spec.heatWaveIntensity, spec.permanentMistMix) * 85))
        : Math.min(180, Math.round(spec.weatherIntensityScale * 88));
    const speedFactor = 1 + (offset / 1000) * 0.14;
    const predicted = Math.min(180, Math.round(basePct * speedFactor));

    points.push({
      offsetMeters: offset,
      intensityPct: predicted,
      landmark: zone,
      weather: spec.signatureWeather,
    });
  }

  return points;
}

export type TrafficAlertKind =
  | 'urban_high'
  | 'bridge_boat'
  | 'campus_moderate'
  | 'industrial_heavy'
  | 'forest_boat';

export interface LandmarkTrafficAlert {
  landmark: LandmarkId;
  headlineBn: string;
  detailBn: string;
  kind: TrafficAlertKind;
}

export function getLandmarkTrafficAlert(landmark: LandmarkId): LandmarkTrafficAlert {
  switch (landmark) {
    case 'Shibbari':
      return {
        landmark,
        headlineBn: 'রিকশা ও অটোর ঘনত্ব বেশি',
        detailBn: 'ইজিবাইক, সিএনজি ও বাসের ব্যস্ত মোড়',
        kind: 'urban_high',
      };
    case 'ময়লাপোতা':
      return {
        landmark,
        headlineBn: 'বাজার ও রিকশার চাপ বেশি',
        detailBn: 'রিকশা, অটো ও বাজারের তোরণ বাধা',
        kind: 'urban_high',
      };
    case 'সোনাডাঙ্গা':
      return {
        landmark,
        headlineBn: 'বাস ও সিএনজি ট্রাফিক অত্যন্ত বেশি',
        detailBn: 'আন্তঃজেলা বাস ও অটোরিকশা সারি',
        kind: 'urban_high',
      };
    case 'গল্লামারী ব্রিজ':
      return {
        landmark,
        headlineBn: 'নদীতে নৌকা চলাচল শনাক্ত',
        detailBn: 'সেতুর ট্রাফিক ও নিচে নদীতে নৌকা',
        kind: 'bridge_boat',
      };
    case 'জেলখানা ফেরিঘাট':
      return {
        landmark,
        headlineBn: 'ফেরিঘাট ও নৌকা চলাচল শনাক্ত',
        detailBn: 'নদীর জোয়ার-ভাটার ঢেউ ও নৌকা',
        kind: 'bridge_boat',
      };
    case 'খালিশপুর শিপইয়ার্ড':
      return {
        landmark,
        headlineBn: 'ভারী ট্রাক ও কার্গো চলাচল বেশি',
        detailBn: 'পণ্যবাহী ট্রাক ও শিল্পাঞ্চল ব্যারিকেড',
        kind: 'industrial_heavy',
      };
    case 'খুলনা বিশ্ববিদ্যালয়':
    case 'Kuet campus':
      return {
        landmark,
        headlineBn: 'মাঝারি ক্যাম্পাস ট্রাফিক',
        detailBn: 'রিকশা, প্রাইভেট কার ও ক্যাম্পাস বাস',
        kind: 'campus_moderate',
      };
    case 'ষাট গম্বুজ মসজিদ':
      return {
        landmark,
        headlineBn: 'হালকা যানবাহন · পথ প্রশস্ত হচ্ছে',
        detailBn: 'অরণ্যের দিকে কমে আসছে গাড়ির চাপ',
        kind: 'campus_moderate',
      };
    case 'সুন্দরবন':
      return {
        landmark,
        headlineBn: 'অরণ্য পথ · পাশে নৌকা চলাচল শনাক্ত',
        detailBn: 'গাড়ি নেই — শুধু গাছের ডাল ও বানর',
        kind: 'forest_boat',
      };

    // ঢাকা জেলার ট্রাফিক অ্যালার্টসমূহ
    case 'সদরঘাট':
      return {
        landmark,
        headlineBn: 'বুড়িগঙ্গায় লঞ্চ ও রিকশার চাপ বেশি',
        detailBn: 'দোতলা লঞ্চ, পন্টুন ও সদরঘাটের রিকশা জট',
        kind: 'bridge_boat',
      };
    case 'গুলিস্তান':
      return {
        landmark,
        headlineBn: 'জিরো পয়েন্টে তীব্র যানজট',
        detailBn: 'নগরীর বাস, সিএনজি ও রিকশার ঘন সারি',
        kind: 'urban_high',
      };
    case 'মতিঝিল':
      return {
        landmark,
        headlineBn: 'অফিসপাড়ায় গাড়ি ও বাসের ঘনত্ব বেশি',
        detailBn: 'শাপলা চত্বরে প্রাইভেট কার ও সিটি বাস',
        kind: 'urban_high',
      };
    case 'ঢাকা বিশ্ববিদ্যালয়':
      return {
        landmark,
        headlineBn: 'টিএসসি ও কার্জন হলে রিকশার ছন্দ',
        detailBn: 'মাঝারি ক্যাম্পাস ট্রাফিক ও প্রশস্ত বৃক্ষপথ',
        kind: 'campus_moderate',
      };
    case 'ফার্মগেট':
      return {
        landmark,
        headlineBn: 'মেট্রোরেলের নিচে ভারী যানবাহন',
        detailBn: 'মেট্রো পিলারের পাশে বাস ও সিএনজি জট',
        kind: 'urban_high',
      };
    case 'সংসদ ভবন':
      return {
        landmark,
        headlineBn: 'মানিক মিয়া এভিনিউতে দ্রুতগতির কার',
        detailBn: 'প্রশস্ত সড়ক ও নিয়মিত প্রাইভেট কার সারি',
        kind: 'campus_moderate',
      };
    case 'হাতিরঝিল':
      return {
        landmark,
        headlineBn: 'লেক ও আর্চ সেতুতে গতিশীল গাড়ি',
        detailBn: 'ওয়াটার ট্যাক্সি ও লেকসাইড স্পিড কার',
        kind: 'bridge_boat',
      };
    case 'মিরপুর ১০':
      return {
        landmark,
        headlineBn: 'মিরপুর গোলচত্বরে বাস-অটো চাপ বেশি',
        detailBn: 'স্টেডিয়াম সংলগ্ন ব্যস্ত ক্রসিং ও রিকশা',
        kind: 'urban_high',
      };
    case 'উত্তরা দিয়াবাড়ি':
      return {
        landmark,
        headlineBn: 'হালকা ও প্রশস্ত এভিনিউ ট্রাফিক',
        detailBn: 'মেট্রো ডিপো ও কাশবন ঘেঁষে মুক্ত পথ',
        kind: 'campus_moderate',
      };
    case 'জাতীয় স্মৃতিসৌধ':
      return {
        landmark,
        headlineBn: 'বিজয় উদ্যান — শান্ত ও নিরাপদ পথ',
        detailBn: 'কম গাড়ি · শুধু ব্যারিকেড ও উদ্যান গেট',
        kind: 'forest_boat',
      };

    // সিলেট জেলা ট্রাফিক অ্যালার্ট
    case 'ক্বীন ব্রিজ':
      return {landmark, headlineBn: 'সুরমা পাড় ও রিকশার স্রোত', detailBn: 'ক্বীন ব্রিজে রিকশা, সিএনজি ও নদীতে নৌকা', kind: 'bridge_boat'};
    case 'আলী আমজাদের ঘড়িঘর':
    case 'চৌহাট্টা':
      return {landmark, headlineBn: 'চৌহাট্টা-চাঁদনী ঘাটে সিএনজি চাপ বেশি', detailBn: 'ব্যস্ত সিএনজি অটোরিকশা ও রিকশার সারি', kind: 'urban_high'};
    case 'দরগাহ গেট':
    case 'শাহজালাল বিশ্ববিদ্যালয়':
      return {landmark, headlineBn: 'মাঝারি নগর ও ক্যাম্পাস ট্রাফিক', detailBn: 'রিকশা ও সিএনজির সুশৃঙ্খল চলাচল', kind: 'campus_moderate'};
    case 'মালনীছড়া চা বাগান':
    case 'লাক্কাতুরা':
      return {landmark, headlineBn: 'চা বাগানের খোলা পাহাড়ি সড়ক', detailBn: 'কম যানবাহন · শুধু গাছের ডাল ও বাঁক', kind: 'campus_moderate'};
    case 'রাতারগুল জলারবন':
    case 'ভোলাগঞ্জ সাদা পাথর':
    case 'জাফলং':
      return {landmark, headlineBn: 'জলারবন ও নদীর নৌকা পথ শনাক্ত', detailBn: 'পাথর ও পানির পথে নৌকা ও গাছের ডাল', kind: 'forest_boat'};

    // রাজশাহী জেলা ট্রাফিক অ্যালার্ট
    case 'সাহেব বাজার':
    case 'তালাইমারী':
    case 'কামারুজ্জামান চত্বর':
      return {landmark, headlineBn: 'সাহেব বাজার-তালাইমারী অটো ঘনত্ব বেশি', detailBn: 'সিএনজি, ইজিবাইক ও সিটি বাসের সারি', kind: 'urban_high'};
    case 'রাজশাহী বিশ্ববিদ্যালয়':
    case 'বরেন্দ্র জাদুঘর':
    case 'পুঠিয়া রাজবাড়ী':
    case 'বাঘা মসজিদ':
      return {landmark, headlineBn: 'সবুজ ক্যাম্পাস ও ঐতিহ্যবাহী পথ', detailBn: 'মাঝারি রিকশা-কার ও প্রাসাদ তোরণ', kind: 'campus_moderate'};
    case 'টি বাঁধ':
      return {landmark, headlineBn: 'পদ্মা পাড় ও নদীর পালতোলা নৌকা', detailBn: 'টি-বাঁধের ধারে নৌকা ও জোয়ারের ঢেউ', kind: 'bridge_boat'};
    case 'রেশম পল্লী':
      return {landmark, headlineBn: 'রেশম শিল্পাঞ্চল — ট্রাক ও ভ্যান চাপ', detailBn: 'সিল্ক কারখানা ও মালবাহী যান', kind: 'industrial_heavy'};
    case 'চারঘাট আমবাগান':
      return {landmark, headlineBn: 'শান্ত আমবাগান · কম যানবাহন', detailBn: 'গাছের ডাল ও আমের ঝুড়ি ব্যারিকেড', kind: 'forest_boat'};

    // যশোর জেলা ট্রাফিক অ্যালার্ট
    case 'দড়াটানা মোড়':
      return {landmark, headlineBn: 'দড়াটানায় ইজিবাইক ও রিকশা জট বেশি', detailBn: 'শহরের ব্যস্ত কেন্দ্রীয় ক্রসিং', kind: 'urban_high'};
    case 'কালেক্টরেট পার্ক':
    case 'মাইকেল মধুসূদন কলেজ':
    case 'চাঁচড়া শিবমন্দির':
    case 'গদখালী ফুলের বাজার':
      return {landmark, headlineBn: 'মাঝারি রিকশা ও ফুল-পরিবহন ট্রাফিক', detailBn: 'ভ্যান, রিকশা ও প্রাইভেট কারের সারি', kind: 'campus_moderate'};
    case 'যশোর রোড':
    case 'খাজুরা খেজুর বন':
    case 'সাগরদাঁড়ি':
      return {landmark, headlineBn: 'বৃক্ষছায়া ও খোলা গ্রামীণ পথ', detailBn: 'কম গাড়ি · ভাঙা ডাল ও ব্যারিকেড', kind: 'forest_boat'};
    case 'ভবদহ বিল':
      return {landmark, headlineBn: 'বিলের স্লুইস গেট ও নৌকা শনাক্ত', detailBn: 'বিলের জল ও ডিঙি নৌকা চলাচল', kind: 'bridge_boat'};
    case 'বেনাপোল স্থলবন্দর':
      return {landmark, headlineBn: 'স্থলবন্দরে ভারী কার্গো ট্রাকের সারি', detailBn: 'বন্দর প্রবেশমুখে বিশাল ট্রাক ও ব্যারিকেড', kind: 'industrial_heavy'};

    // নাটোর জেলা ট্রাফিক অ্যালার্ট
    case 'মাদ্রাসা মোড়':
    case 'কানাইখালী':
      return {landmark, headlineBn: 'নাটোর শহরে রিকশা ও ইজিবাইকের ভিড়', detailBn: 'কাঁচাগোল্লা বাজার ও মাদ্রাসা মোড় ট্রাফিক', kind: 'urban_high'};
    case 'বনপাড়া মোড়':
      return {landmark, headlineBn: 'উত্তরবঙ্গ হাইওয়ে — বাস ও ট্রাক বেশি', detailBn: 'দ্রুতগতির দূরপাল্লার বাস ও কার্গো', kind: 'industrial_heavy'};
    case 'রানী ভবানী রাজবাড়ী':
    case 'উত্তরা গণভবন':
    case 'লালপুর গ্রিন ভ্যালি':
    case 'গুরুদাসপুর':
      return {landmark, headlineBn: 'রাজপ্রাসাদ ও উদ্যানের শান্ত পথ', detailBn: 'হালকা রিকশা, কার ও তোরণ গেট', kind: 'campus_moderate'};
    case 'নারদ নদ':
    case 'হালতি বিল':
    case 'চলনবিল':
      return {landmark, headlineBn: 'বিল ও নদীর মাঝপথে নৌকা শনাক্ত', detailBn: 'দুপাশে অথৈ জল ও জোয়ারের ঢেউ', kind: 'bridge_boat'};

    // সাতক্ষীরা জেলা ট্রাফিক অ্যালার্ট
    case 'পলাশপোল':
    case 'কালীগঞ্জ':
      return {landmark, headlineBn: 'পলাশপোল-কালীগঞ্জে ইজিবাইক ঘনত্ব বেশি', detailBn: 'ব্যস্ত বাজার ও অটোরিকশার সারি', kind: 'urban_high'};
    case 'সাতক্ষীরা সরকারি কলেজ':
    case 'তালা আমবাগান':
    case 'মোজাফফর গার্ডেন':
    case 'শ্যামনগর জমিদার বাড়ি':
      return {landmark, headlineBn: 'কলেজ ও আমবাগানে মাঝারি ট্রাফিক', detailBn: 'ইজিবাইক, রিকশা ও প্রাইভেট কার', kind: 'campus_moderate'};
    case 'প্রাণসায়র খাল':
    case 'দেবহাটা চিংড়ি ঘের':
    case 'বুড়িগোয়ালিনী':
      return {landmark, headlineBn: 'খাল-চিংড়ি ঘের ও ঘাট নৌকা শনাক্ত', detailBn: 'জোয়ার-ভাটার ঢেউ ও ট্রলার ঘাট', kind: 'bridge_boat'};
    case 'মুন্সীগঞ্জ সুন্দরবন':
      return {landmark, headlineBn: 'আকাশলীনা সুন্দরবন — অরণ্য ও নৌকা', detailBn: 'গাড়ি নেই · ম্যানগ্রোভ ডাল ও বানর', kind: 'forest_boat'};

    // বাগেরহাট জেলা ট্রাফিক অ্যালার্ট
    case 'বাগেরহাট সদর':
      return {landmark, headlineBn: 'বাগেরহাট সদরে রিকশা ও ইজিবাইক ঘনত্ব বেশি', detailBn: 'দশানী ও সাধনার মোড়ে শহুরে যানজট', kind: 'urban_high'};
    case 'ভৈরব নদ ঘাট':
    case 'রামপাল ও দড়াটানা সেতু':
    case 'বাগেরহাট চিংড়ি পল্লী':
      return {landmark, headlineBn: 'ঘাট, সেতু ও চিংড়ি ঘেরে নৌকা শনাক্ত', detailBn: 'জোয়ারের জল ও মাঝারি সেতু ট্রাফিক', kind: 'bridge_boat'};
    case 'খান জাহান আলী মাজার':
    case 'ষাট গম্বুজ বাগেরহাট':
    case 'সিঙ্গাইর ও বিবি বেগনী মসজিদ':
      return {landmark, headlineBn: 'মাজার ও ষাট গম্বুজে মাঝারি যানবাহন', detailBn: 'পর্যটক গাড়ি, ইজিবাইক ও রিকশা সারি', kind: 'campus_moderate'};
    case 'মোংলা বন্দর':
      return {landmark, headlineBn: 'মোংলা সমুদ্র বন্দরে ভারী ট্রাক ও কার্গো', detailBn: 'কন্টেইনার ট্রাক ও বন্দর ক্রেন এলাকা', kind: 'industrial_heavy'};
    case 'পশুর নদী ও কটকা':
    case 'শরণখোলা সুন্দরবন':
      return {landmark, headlineBn: 'পূর্ব সুন্দরবন ও কটকা — বন্য পথ ও নৌকা', detailBn: 'গাড়ি নেই · ম্যানগ্রোভ ডাল, বানর ও ট্রলার', kind: 'forest_boat'};
  }
}

export function getTrafficProximityWarningBn(landmark: LandmarkId): string | null {
  switch (landmark) {
    case 'Shibbari':
      return 'সতর্কতা: সামনে শিববাড়ি মোড়ে রিকশা ও অটোর ঘন জট!';
    case 'ময়লাপোতা':
      return 'সতর্কতা: সামনে ময়লাপোতা বাজারে রিকশার সারি!';
    case 'সোনাডাঙ্গা':
      return 'সতর্কতা: সামনে সোনাডাঙ্গা বাস ও সিএনজির যানজট!';
    case 'খালিশপুর শিপইয়ার্ড':
      return 'সতর্কতা: সামনে শিপইয়ার্ডের ভারী ট্রাক ও কার্গো!';
    case 'গল্লামারী ব্রিজ':
    case 'জেলখানা ফেরিঘাট':
      return 'সতর্কতা: সেতু ও ঘাট পথে যানবাহন এবং জোয়ার!';
    case 'সদরঘাট':
      return 'সতর্কতা: সদরঘাট লঞ্চ টার্মিনাল সড়কে রিকশা-কার্গো জট!';
    case 'গুলিস্তান':
      return 'সতর্কতা: গুলিস্তান জিরো পয়েন্টে প্রবল বাস-রিকশা যানজট!';
    case 'মতিঝিল':
      return 'সতর্কতা: মতিঝিল শাপলা চত্বরে অফিস-বেলার গাড়ির সারি!';
    case 'ফার্মগেট':
      return 'সতর্কতা: ফার্মগেট মেট্রো পিলারের নিচে ঘন বাস ও সিএনজি!';
    case 'হাতিরঝিল':
      return 'সতর্কতা: হাতিরঝিল আর্চ সেতুতে দ্রুতগতির গাড়ি ও বাঁক!';
    case 'মিরপুর ১০':
      return 'সতর্কতা: মিরপুর-১০ স্টেডিয়াম মোড়ে ব্যস্ত ক্রসিং!';
    case 'ক্বীন ব্রিজ':
    case 'আলী আমজাদের ঘড়িঘর':
    case 'চৌহাট্টা':
      return 'সতর্কতা: সিলেটের সুরমা ও চৌহাট্টা মোড়ে সিএনজির ঘন সারি!';
    case 'সাহেব বাজার':
    case 'তালাইমারী':
    case 'কামারুজ্জামান চত্বর':
      return 'সতর্কতা: রাজশাহী শহরের অটো ও বাস ক্রসিং সামনে!';
    case 'দড়াটানা মোড়':
    case 'বেনাপোল স্থলবন্দর':
      return 'সতর্কতা: যশোর-বেনাপোল রুটে ভারী ট্রাক ও ইজিবাইকের ভিড়!';
    case 'মাদ্রাসা মোড়':
    case 'কানাইখালী':
    case 'বনপাড়া মোড়':
      return 'সতর্কতা: নাটোর-বনপাড়া মহাসড়কে বাস ও ট্রাক আসছে!';
    case 'পলাশপোল':
    case 'কালীগঞ্জ':
      return 'সতর্কতা: সাতক্ষীরা পলাশপোল-কালীগঞ্জ সড়কে ইজিবাইকের জট!';
    case 'বাগেরহাট সদর':
      return 'সতর্কতা: বাগেরহাট সদর সাধনার মোড়ে রিকশা ও ইজিবাইকের ভিড়!';
    case 'রামপাল ও দড়াটানা সেতু':
    case 'মোংলা বন্দর':
      return 'সতর্কতা: মোংলা বন্দর ও দড়াটানা সেতুতে ভারী ট্রাক আসছে!';
    default:
      return null;
  }
}

