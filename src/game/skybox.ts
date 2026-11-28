import * as THREE from 'three';
import type {LandmarkId} from '../types/game';
import {
  BAGERHAT_ORDERED_LANDMARKS,
  DHAKA_ORDERED_LANDMARKS,
  JASHORE_ORDERED_LANDMARKS,
  NATORE_ORDERED_LANDMARKS,
  ORDERED_LANDMARKS,
  RAJSHAHI_ORDERED_LANDMARKS,
  SATKHIRA_ORDERED_LANDMARKS,
  SYLHET_ORDERED_LANDMARKS,
} from '../services/landmarkLore';

const _zenithTarget = new THREE.Color();
const _horizonTarget = new THREE.Color();
const _vibeHorizonTarget = new THREE.Color();
const _vibeZenithTarget = new THREE.Color();
const _dayZenith = new THREE.Color(0x1d4ed8);
const _goldenZenith = new THREE.Color(0x581c87);
const _nightZenith = new THREE.Color(0x0f223d);
const _stormZenith = new THREE.Color(0x223247);
const _fogZenith = new THREE.Color(0x64748b);

export interface LandmarkSkyVibe {
  horizonHex: number;
  zenithHex: number;
  horizonWeight: number;
  zenithWeight: number;
  goldenBoost: number;
}

const HERITAGE_TERRACOTTA_VIBE: LandmarkSkyVibe = {
  horizonHex: 0xf59e0b,
  zenithHex: 0x7c2d12,
  horizonWeight: 0.36,
  zenithWeight: 0.42,
  goldenBoost: 0.34,
};

const CITY_COBALT_VIBE: LandmarkSkyVibe = {
  horizonHex: 0x3b82f6,
  zenithHex: 0x172554,
  horizonWeight: 0.28,
  zenithWeight: 0.48,
  goldenBoost: 0,
};

const RIVER_CERULEAN_VIBE: LandmarkSkyVibe = {
  horizonHex: 0x38bdf8,
  zenithHex: 0x0c4a6e,
  horizonWeight: 0.34,
  zenithWeight: 0.42,
  goldenBoost: 0.14,
};

const EMERALD_CANOPY_VIBE: LandmarkSkyVibe = {
  horizonHex: 0x34d399,
  zenithHex: 0x064e3b,
  horizonWeight: 0.3,
  zenithWeight: 0.4,
  goldenBoost: 0.16,
};

const SHIPYARD_COPPER_VIBE: LandmarkSkyVibe = {
  horizonHex: 0xfb923c,
  zenithHex: 0x334155,
  horizonWeight: 0.3,
  zenithWeight: 0.44,
  goldenBoost: 0.2,
};

const HERITAGE_LANDMARKS = new Set<LandmarkId>([
  'খান জাহান আলী মাজার',
  'ষাট গম্বুজ বাগেরহাট',
  'সিঙ্গাইর ও বিবি বেগনী মসজিদ',
  'ষাট গম্বুজ মসজিদ',
  'পুঠিয়া রাজবাড়ী',
  'বাঘা মসজিদ',
  'রানী ভবানী রাজবাড়ী',
  'উত্তরা গণভবন',
  'চাঁচড়া শিবমন্দির',
  'সাগরদাঁড়ি',
  'শ্যামনগর জমিদার বাড়ি',
  'বরেন্দ্র জাদুঘর',
  'দরগাহ গেট',
  'জাতীয় স্মৃতিসৌধ',
  'সংসদ ভবন',
]);

const CITY_LANDMARKS = new Set<LandmarkId>([
  'Shibbari',
  'ময়লাপোতা',
  'সোনাডাঙ্গা',
  'গুলিস্তান',
  'মতিঝিল',
  'ফার্মগেট',
  'মিরপুর ১০',
  'উত্তরা দিয়াবাড়ি',
  'সাহেব বাজার',
  'তালাইমারী',
  'কামারুজ্জামান চত্বর',
  'দড়াটানা মোড়',
  'চৌহাট্টা',
  'আলী আমজাদের ঘড়িঘর',
  'বাগেরহাট সদর',
  'পলাশপোল',
  'মাদ্রাসা মোড়',
  'কানাইখালী',
  'বনপাড়া মোড়',
  'বেনাপোল স্থলবন্দর',
  'কালীগঞ্জ',
  'যশোর রোড',
]);

const RIVER_LANDMARKS = new Set<LandmarkId>([
  'গল্লামারী ব্রিজ',
  'জেলখানা ফেরিঘাট',
  'সদরঘাট',
  'হাতিরঝিল',
  'ক্বীন ব্রিজ',
  'টি বাঁধ',
  'ভৈরব নদ ঘাট',
  'রামপাল ও দড়াটানা সেতু',
  'মোংলা বন্দর',
  'বাগেরহাট চিংড়ি পল্লী',
  'পশুর নদী ও কটকা',
  'বুড়িগোয়ালিনী',
  'দেবহাটা চিংড়ি ঘের',
  'প্রাণসায়র খাল',
  'ভবদহ বিল',
  'নারদ নদ',
  'হালতি বিল',
  'গুরুদাসপুর',
  'চলনবিল',
  'ভোলাগঞ্জ সাদা পাথর',
  'জাফলং',
]);

const SHIPYARD_LANDMARKS = new Set<LandmarkId>([
  'খালিশপুর শিপইয়ার্ড',
  'রেশম পল্লী',
]);

export function getLandmarkSkyVibe(landmark: LandmarkId): LandmarkSkyVibe {
  if (HERITAGE_LANDMARKS.has(landmark)) return HERITAGE_TERRACOTTA_VIBE;
  if (SHIPYARD_LANDMARKS.has(landmark)) return SHIPYARD_COPPER_VIBE;
  if (RIVER_LANDMARKS.has(landmark)) return RIVER_CERULEAN_VIBE;
  if (CITY_LANDMARKS.has(landmark)) return CITY_COBALT_VIBE;
  return EMERALD_CANOPY_VIBE;
}

function paintPanoramaBase(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);
}

function paintClouds(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  density: number,
  wispy: boolean,
) {
  const horizonY = h * 0.5;
  ctx.save();
  for (let i = 0; i < density; i++) {
    const cx = ((i * 173 + 41) % w);
    const cy = h * (0.14 + ((i * 59) % 100) / 340);
    const rx = (wispy ? 52 : 34) + ((i * 29) % 46);
    const ry = (wispy ? 9 : 14) + ((i * 13) % 12);
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    grad.addColorStop(0, 'rgba(0, 0, 210, 0.55)');
    grad.addColorStop(0.55, 'rgba(0, 0, 150, 0.24)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Subtle horizon mist band in blue channel
  const mist = ctx.createLinearGradient(0, horizonY - h * 0.14, 0, horizonY + 4);
  mist.addColorStop(0, 'rgba(0,0, 0, 0)');
  mist.addColorStop(1, 'rgba(0, 0, 180, 0.45)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, horizonY - h * 0.14, w, h * 0.14 + 4);
  ctx.restore();
}

function fillSilhouettesGround(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = 'rgb(255, 0, 0)';
  ctx.fillRect(0, h * 0.5, w, h * 0.5);
}

function buildLandmarkTexture(landmark: LandmarkId, isSoftwareGl: boolean): THREE.CanvasTexture {
  const w = isSoftwareGl ? 512 : 1024;
  const h = isSoftwareGl ? 128 : 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const horizonY = h * 0.5;

  if (ctx) {
    paintPanoramaBase(ctx, w, h);

    if (landmark === 'Shibbari') {
      paintClouds(ctx, w, h, 14, false);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      for (let x = 0; x < w; x += Math.round(w / 34)) {
        const seed = (x * 37) % 100;
        const bw = Math.round(w / 38) + (seed % 14);
        const bh = h * (0.06 + (seed % 58) / 380);
        ctx.fillRect(x, horizonY - bh, bw, bh + 2);
        if (seed > 62) {
          ctx.fillRect(x + bw * 0.35, horizonY - bh - h * 0.035, 3, h * 0.04);
        }
      }
      const mx = w * 0.75;
      ctx.beginPath();
      ctx.moveTo(mx - w * 0.018, horizonY);
      ctx.lineTo(mx - w * 0.005, horizonY - h * 0.21);
      ctx.lineTo(mx + w * 0.005, horizonY - h * 0.21);
      ctx.lineTo(mx + w * 0.018, horizonY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgb(255, 220, 0)';
      for (let x = 8; x < w - 8; x += Math.round(w / 34)) {
        const seed = (x * 43) % 100;
        const bh = h * (0.05 + (seed % 48) / 390);
        for (let wy = horizonY - bh + 5; wy < horizonY - 4; wy += 6) {
          for (let wx = x + 3; wx < x + Math.round(w / 42); wx += 5) {
            if (((wx + wy) * 17) % 5 < 2) {
              ctx.fillRect(wx, wy, 2, 2);
            }
          }
        }
      }
      ctx.fillRect(mx - 2, horizonY - h * 0.22, 4, 4);
    } else if (landmark === 'ময়লাপোতা' || landmark === 'সোনাডাঙ্গা') {
      paintClouds(ctx, w, h, 16, true);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      for (let x = 0; x < w; x += Math.round(w / 40)) {
        const seed = (x * 53) % 100;
        const bw = Math.round(w / 42) + (seed % 10);
        const bh = h * (0.045 + (seed % 42) / 420);
        ctx.fillRect(x, horizonY - bh, bw, bh + 2);
        if (seed % 4 === 0) {
          ctx.beginPath();
          ctx.arc(x + bw * 0.5, horizonY - bh, bw * 0.42, Math.PI, 0);
          ctx.fill();
        }
      }
      const minX = w * 0.72;
      ctx.fillRect(minX - 4, horizonY - h * 0.17, 8, h * 0.17);
      ctx.beginPath();
      ctx.arc(minX, horizonY - h * 0.17, 6, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(minX - 1, horizonY - h * 0.21, 2, h * 0.04);

      ctx.fillStyle = 'rgb(255, 240, 0)';
      for (let x = 6; x < w - 6; x += 14) {
        if ((x * 13) % 3 === 0) {
          ctx.fillRect(x, horizonY - h * 0.04 - ((x * 7) % 10), 6, 2);
        }
      }
    } else if (landmark === 'গল্লামারী ব্রিজ' || landmark === 'জেলখানা ফেরিঘাট') {
      paintClouds(ctx, w, h, 18, true);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      ctx.fillRect(0, horizonY - h * 0.018, w, h * 0.02);
      for (const offset of [-0.08, 0.08]) {
        const px = w * (0.75 + offset);
        ctx.fillRect(px - 4, horizonY - h * 0.23, 8, h * 0.23);
        ctx.fillRect(px - 7, horizonY - h * 0.15, 14, 4);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgb(255, 0, 0)';
        for (let c = 1; c <= 4; c++) {
          ctx.beginPath();
          ctx.moveTo(px, horizonY - h * 0.22 + c * 4);
          ctx.lineTo(px - c * 14, horizonY - h * 0.02);
          ctx.moveTo(px, horizonY - h * 0.22 + c * 4);
          ctx.lineTo(px + c * 14, horizonY - h * 0.02);
          ctx.stroke();
        }
      }
      for (const bx of [0.32, 0.56, 0.91]) {
        const x = w * bx;
        ctx.fillRect(x - 16, horizonY - h * 0.035, 32, h * 0.035);
        ctx.fillRect(x - 6, horizonY - h * 0.06, 12, h * 0.025);
      }
      ctx.fillStyle = 'rgb(255, 255, 0)';
      ctx.fillRect(w * 0.67 - 2, horizonY - h * 0.235, 4, 4);
      ctx.fillRect(w * 0.83 - 2, horizonY - h * 0.235, 4, 4);
      ctx.fillRect(w * 0.56 - 2, horizonY - h * 0.068, 4, 3);
    } else if (landmark === 'খালিশপুর শিপইয়ার্ড') {
      paintClouds(ctx, w, h, 20, true);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      for (let x = 0; x < w; x += 28) {
        const mh = h * (0.05 + ((x * 19) % 24) / 500);
        ctx.beginPath();
        ctx.moveTo(x, horizonY);
        ctx.lineTo(x, horizonY - mh);
        ctx.lineTo(x + 28, horizonY - mh * 0.55);
        ctx.lineTo(x + 28, horizonY);
        ctx.closePath();
        ctx.fill();
      }
      for (const sx of [0.18, 0.42, 0.68, 0.84]) {
        const x = w * sx;
        ctx.fillRect(x - 4, horizonY - h * 0.21, 8, h * 0.21);
        ctx.fillStyle = 'rgba(0, 0, 210, 0.42)';
        ctx.beginPath();
        ctx.ellipse(x + 14, horizonY - h * 0.24, 24, 9, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgb(255, 0, 0)';
      }
      const cx = w * 0.77;
      ctx.fillRect(cx - 3, horizonY - h * 0.19, 6, h * 0.19);
      ctx.fillRect(cx - 26, horizonY - h * 0.19, 44, 4);

      ctx.fillStyle = 'rgb(255, 220, 0)';
      for (const lx of [0.22, 0.46, 0.68, 0.78, 0.9]) {
        ctx.fillRect(w * lx - 2, horizonY - h * 0.08, 4, 3);
      }
    } else if (landmark === 'খুলনা বিশ্ববিদ্যালয়' || landmark === 'Kuet campus') {
      paintClouds(ctx, w, h, 12, false);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      for (let x = 0; x < w; x += 24) {
        const seed = (x * 29) % 100;
        if (seed < 45) {
          const bh = h * (0.055 + (seed % 25) / 380);
          ctx.fillRect(x, horizonY - bh, 22, bh + 2);
        } else {
          const r = h * (0.045 + (seed % 32) / 420);
          ctx.beginPath();
          ctx.arc(x + 11, horizonY - r * 0.65, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const tx = w * 0.74;
      ctx.fillRect(tx - 6, horizonY - h * 0.17, 12, h * 0.17);
      ctx.beginPath();
      ctx.moveTo(tx - 8, horizonY - h * 0.17);
      ctx.lineTo(tx, horizonY - h * 0.22);
      ctx.lineTo(tx + 8, horizonY - h * 0.17);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgb(255, 225, 0)';
      ctx.fillRect(tx - 2, horizonY - h * 0.145, 4, 4);
      for (let x = 10; x < w - 10; x += 28) {
        ctx.fillRect(x, horizonY - h * 0.035, 3, 2);
      }
    } else if (landmark === 'ষাট গম্বুজ মসজিদ') {
      paintClouds(ctx, w, h, 13, false);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      const mx = w * 0.75;
      const mWidth = w * 0.18;
      ctx.fillRect(mx - mWidth * 0.5, horizonY - h * 0.09, mWidth, h * 0.09);
      ctx.fillRect(mx - mWidth * 0.5 - 4, horizonY - h * 0.14, 7, h * 0.14);
      ctx.fillRect(mx + mWidth * 0.5 - 3, horizonY - h * 0.14, 7, h * 0.14);
      for (let d = -3; d <= 3; d++) {
        const dx = mx + d * (mWidth / 7.5);
        const dr = d === 0 ? h * 0.048 : h * 0.033;
        ctx.beginPath();
        ctx.arc(dx, horizonY - h * 0.09, dr, Math.PI, 0);
        ctx.fill();
      }
      for (let x = 12; x < w; x += 36) {
        if (Math.abs(x - mx) < mWidth * 0.6) continue;
        const ph = h * (0.09 + ((x * 17) % 35) / 420);
        ctx.fillRect(x - 1.5, horizonY - ph, 3, ph);
        ctx.beginPath();
        ctx.ellipse(x, horizonY - ph, 12, 5, 0.25, 0, Math.PI * 2);
        ctx.ellipse(x, horizonY - ph, 12, 5, -0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgb(255, 210, 0)';
      for (let d = -2; d <= 2; d++) {
        ctx.fillRect(mx + d * (mWidth / 6) - 1, horizonY - h * 0.045, 3, 4);
      }
    } else if (landmark === 'সুন্দরবন') {
      // সুন্দরবন — ঘন ম্যানগ্রোভ অরণ্য ও জোনাকির আলো
      paintClouds(ctx, w, h, 22, true);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      for (let x = 0; x < w; x += 14) {
        const seed = (x * 41) % 100;
        const th = h * (0.11 + (seed % 52) / 360);
        const rad = h * (0.048 + (seed % 30) / 440);
        ctx.fillRect(x + 4, horizonY - th, 5, th);
        ctx.beginPath();
        ctx.arc(x + 6, horizonY - th, rad, 0, Math.PI * 2);
        ctx.arc(x + 12, horizonY - th * 0.78, rad * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgb(255, 255, 0)';
      for (let x = 14; x < w - 10; x += 19) {
        const seed = (x * 67) % 100;
        if (seed < 58) {
          ctx.fillRect(x, horizonY - h * (0.03 + (seed % 40) / 420), 2, 2);
        }
      }
    } else if (landmark === 'সদরঘাট') {
      // বুড়িগঙ্গার দোতলা লঞ্চ, পন্টুন ও পুরান ঢাকার দিগন্ত
      paintClouds(ctx, w, h, 17, true);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      for (const lx of [0.22, 0.48, 0.76, 0.9]) {
        const cx = w * lx;
        ctx.fillRect(cx - 24, horizonY - h * 0.065, 48, h * 0.065);
        ctx.fillRect(cx - 18, horizonY - h * 0.115, 36, h * 0.05);
        ctx.fillRect(cx - 5, horizonY - h * 0.145, 10, h * 0.03);
        ctx.fillRect(cx + 8, horizonY - h * 0.16, 3, h * 0.045);
      }
      ctx.fillStyle = 'rgb(255, 230, 0)';
      for (const lx of [0.22, 0.48, 0.76]) {
        const cx = w * lx;
        for (let wx = cx - 16; wx <= cx + 14; wx += 7) {
          ctx.fillRect(wx, horizonY - h * 0.095, 3, 3);
          ctx.fillRect(wx, horizonY - h * 0.045, 3, 3);
        }
      }
    } else if (landmark === 'মতিঝিল' || landmark === 'গুলিস্তান') {
      // মতিঝিলের গগনচুম্বী কাঁচের টাওয়ার ও শাপলা চত্বর সিলুয়েট
      paintClouds(ctx, w, h, 14, false);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      for (let x = 0; x < w; x += Math.round(w / 28)) {
        const seed = (x * 47) % 100;
        const bw = Math.round(w / 32) + (seed % 10);
        const bh = h * (0.09 + (seed % 68) / 300);
        ctx.fillRect(x, horizonY - bh, bw, bh + 2);
        if (seed > 65) {
          ctx.fillRect(x + bw * 0.45, horizonY - bh - h * 0.05, 2, h * 0.05);
        }
      }
      ctx.fillStyle = 'rgb(255, 225, 0)';
      for (let x = 6; x < w - 8; x += Math.round(w / 28)) {
        const seed = (x * 47) % 100;
        const bh = h * (0.08 + (seed % 64) / 310);
        for (let wy = horizonY - bh + 6; wy < horizonY - 4; wy += 5) {
          for (let wx = x + 3; wx < x + Math.round(w / 34); wx += 4) {
            if (((wx * 3 + wy) % 5) < 2) ctx.fillRect(wx, wy, 2, 2);
          }
        }
      }
    } else if (landmark === 'ঢাকা বিশ্ববিদ্যালয়') {
      // কার্জন হলের লাল মুঘল-গথিক গম্বুজ ও প্রশস্ত বৃক্ষসারি
      paintClouds(ctx, w, h, 13, false);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      const cx = w * 0.74;
      const bw = w * 0.22;
      ctx.fillRect(cx - bw * 0.5, horizonY - h * 0.11, bw, h * 0.11);
      for (const offset of [-0.36, -0.14, 0, 0.14, 0.36]) {
        const dx = cx + bw * offset;
        const dr = offset === 0 ? h * 0.052 : h * 0.032;
        ctx.beginPath();
        ctx.arc(dx, horizonY - h * 0.11, dr, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(dx - 1, horizonY - h * 0.11 - dr - 7, 2, 8);
      }
      for (let x = 10; x < w; x += 28) {
        if (Math.abs(x - cx) < bw * 0.55) continue;
        const r = h * (0.045 + ((x * 13) % 25) / 420);
        ctx.beginPath();
        ctx.arc(x, horizonY - r * 0.7, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgb(255, 220, 0)';
      for (let a = -3; a <= 3; a++) {
        ctx.fillRect(cx + a * (bw / 8) - 1, horizonY - h * 0.06, 3, 5);
      }
    } else if (landmark === 'ফার্মগেট' || landmark === 'উত্তরা দিয়াবাড়ি') {
      // মেট্রোরেল এলিভেটেড ভায়াডাক্ট ও ছুটে চলা ট্রেন সিলুয়েট
      paintClouds(ctx, w, h, 15, true);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      ctx.fillRect(0, horizonY - h * 0.135, w, h * 0.025);
      for (let px = 22; px < w; px += 52) {
        ctx.fillRect(px - 3, horizonY - h * 0.11, 6, h * 0.11);
      }
      // Metro train silhouettes on viaduct
      for (const tx of [w * 0.28, w * 0.74]) {
        ctx.fillRect(tx - 46, horizonY - h * 0.165, 92, h * 0.032);
      }
      ctx.fillStyle = 'rgb(255, 240, 0)';
      for (const tx of [w * 0.28, w * 0.74]) {
        for (let wx = tx - 38; wx <= tx + 34; wx += 9) {
          ctx.fillRect(wx, horizonY - h * 0.155, 5, 3);
        }
      }
    } else if (landmark === 'সংসদ ভবন') {
      // জাতীয় সংসদ ভবনের জ্যামিতিক কংক্রিট স্থাপত্য
      paintClouds(ctx, w, h, 13, false);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      const sx = w * 0.74;
      ctx.fillRect(sx - w * 0.08, horizonY - h * 0.13, w * 0.16, h * 0.13);
      ctx.fillRect(sx - w * 0.045, horizonY - h * 0.19, w * 0.09, h * 0.06);
      ctx.fillRect(sx - w * 0.11, horizonY - h * 0.095, w * 0.03, h * 0.095);
      ctx.fillRect(sx + w * 0.08, horizonY - h * 0.095, w * 0.03, h * 0.095);
      ctx.fillStyle = 'rgb(255, 235, 0)';
      ctx.beginPath();
      ctx.arc(sx, horizonY - h * 0.085, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(sx - 18, horizonY - h * 0.05, 6, 8);
      ctx.fillRect(sx + 12, horizonY - h * 0.05, 6, 8);
    } else if (landmark === 'হাতিরঝিল') {
      // হাতিরঝিলের জোড়া আর্চ সেতু ও লেকের দিগন্ত
      paintClouds(ctx, w, h, 16, true);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      ctx.fillRect(0, horizonY - h * 0.02, w, h * 0.02);
      const ax = w * 0.74;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgb(255, 0, 0)';
      ctx.beginPath();
      ctx.arc(ax, horizonY - h * 0.02, h * 0.16, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = 'rgb(255, 235, 0)';
      for (let a = 0.2; a <= Math.PI - 0.2; a += 0.32) {
        const lx = ax + Math.cos(Math.PI + a) * (h * 0.16);
        const ly = horizonY - h * 0.02 + Math.sin(Math.PI + a) * (h * 0.16);
        ctx.fillRect(lx - 2, ly - 2, 4, 4);
      }
    } else if (landmark === 'মিরপুর ১০') {
      // শেরেবাংলা স্টেডিয়াম ও চারপাশের সুউচ্চ ফ্লাডলাইট
      paintClouds(ctx, w, h, 15, false);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      const stx = w * 0.74;
      ctx.fillRect(stx - w * 0.09, horizonY - h * 0.075, w * 0.18, h * 0.075);
      for (const fl of [-0.1, -0.05, 0.05, 0.1]) {
        const fx = stx + w * fl;
        ctx.fillRect(fx - 2, horizonY - h * 0.21, 4, h * 0.21);
        ctx.fillRect(fx - 8, horizonY - h * 0.22, 16, 6);
      }
      ctx.fillStyle = 'rgb(255, 250, 0)';
      for (const fl of [-0.1, -0.05, 0.05, 0.1]) {
        ctx.fillRect(stx + w * fl - 7, horizonY - h * 0.218, 14, 5);
      }
    } else if (
      landmark === 'জাতীয় স্মৃতিসৌধ'
    ) {
      // জাতীয় স্মৃতিসৌধ (সাভার) — ৭ স্তরের ত্রিভুজাকৃতি মিনার ও বিজয় উদ্যান
      paintClouds(ctx, w, h, 14, true);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      const mx = w * 0.75;
      for (let tier = 0; tier < 7; tier++) {
        const halfBase = w * (0.088 - tier * 0.01);
        const peakY = horizonY - h * (0.11 + tier * 0.022);
        ctx.beginPath();
        ctx.moveTo(mx - halfBase, horizonY);
        ctx.lineTo(mx, peakY);
        ctx.lineTo(mx + halfBase, horizonY);
        ctx.closePath();
        ctx.fill();
      }
      for (let x = 14; x < w; x += 32) {
        if (Math.abs(x - mx) < w * 0.12) continue;
        ctx.beginPath();
        ctx.arc(x, horizonY - h * 0.03, h * 0.035, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgb(255, 230, 0)';
      ctx.fillRect(mx - 2, horizonY - h * 0.245, 4, 6);
    } else if (
      SYLHET_ORDERED_LANDMARKS.includes(landmark)
    ) {
      // সিলেট — মেঘালয় পাহাড়, চা বাগানের টিলা, ক্বীন ব্রিজ ও ঘড়িঘর সিলুয়েট
      paintClouds(ctx, w, h, 20, true);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      for (let x = 0; x < w; x += 64) {
        const peakH = h * (0.12 + ((x * 23) % 40) / 360);
        ctx.beginPath();
        ctx.moveTo(x - 18, horizonY);
        ctx.quadraticCurveTo(x + 32, horizonY - peakH, x + 82, horizonY);
        ctx.closePath();
        ctx.fill();
      }
      if (landmark === 'ক্বীন ব্রিজ' || landmark === 'আলী আমজাদের ঘড়িঘর') {
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgb(255, 0, 0)';
        ctx.beginPath();
        ctx.arc(w * 0.72, horizonY, h * 0.14, Math.PI, 0);
        ctx.stroke();
        ctx.fillRect(w * 0.56 - 4, horizonY - h * 0.18, 8, h * 0.18);
      }
      ctx.fillStyle = 'rgb(255, 235, 0)';
      ctx.fillRect(w * 0.56 - 2, horizonY - h * 0.16, 4, 4);
    } else if (
      RAJSHAHI_ORDERED_LANDMARKS.includes(landmark)
    ) {
      // রাজশাহী — বাঘা মসজিদ / পুঠিয়া গম্বুজ, পদ্মার পাড় ও আমবাগান সিলুয়েট
      paintClouds(ctx, w, h, 12, false);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      const cx = w * 0.72;
      ctx.fillRect(cx - w * 0.08, horizonY - h * 0.11, w * 0.16, h * 0.11);
      for (const d of [-0.04, 0, 0.04]) {
        ctx.beginPath();
        ctx.arc(cx + w * d, horizonY - h * 0.11, h * (d === 0 ? 0.05 : 0.032), Math.PI, 0);
        ctx.fill();
      }
      for (let x = 16; x < w; x += 38) {
        if (Math.abs(x - cx) < w * 0.1) continue;
        ctx.beginPath();
        ctx.arc(x, horizonY - h * 0.05, h * 0.052, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgb(255, 220, 0)';
      ctx.fillRect(cx - 2, horizonY - h * 0.17, 4, 4);
    } else if (
      JASHORE_ORDERED_LANDMARKS.includes(landmark)
    ) {
      // যশোর — শতবর্ষী রেইনট্রি ক্যানোপি, খেজুর গাছ, আটচালা মন্দির ও বেনাপোল গেট
      paintClouds(ctx, w, h, 14, true);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      for (let x = 16; x < w; x += 48) {
        const ph = h * (0.1 + ((x * 19) % 28) / 400);
        ctx.fillRect(x - 2, horizonY - ph, 4, ph);
        ctx.beginPath();
        ctx.arc(x, horizonY - ph, 14, 0, Math.PI * 2);
        ctx.fill();
      }
      const tx = w * 0.75;
      ctx.beginPath();
      ctx.moveTo(tx - 24, horizonY);
      ctx.lineTo(tx, horizonY - h * 0.19);
      ctx.lineTo(tx + 24, horizonY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgb(255, 225, 0)';
      ctx.fillRect(tx - 2, horizonY - h * 0.15, 4, 4);
    } else if (
      NATORE_ORDERED_LANDMARKS.includes(landmark)
    ) {
      // নাটোর — উত্তরা গণভবন প্রাসাদ সিলুয়েট ও চলনবিল খোলা জলদিগন্ত
      paintClouds(ctx, w, h, 15, true);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      const px = w * 0.74;
      ctx.fillRect(px - w * 0.09, horizonY - h * 0.1, w * 0.18, h * 0.1);
      ctx.beginPath();
      ctx.arc(px, horizonY - h * 0.1, h * 0.055, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(px - 2, horizonY - h * 0.18, 4, h * 0.08);
      ctx.fillStyle = 'rgb(255, 220, 0)';
      ctx.fillRect(px - 3, horizonY - h * 0.07, 6, 6);
    } else if (BAGERHAT_ORDERED_LANDMARKS.includes(landmark)) {
      // বাগেরহাট — ষাট গম্বুজ ও খান জাহান আলী মাজার, মোংলা বন্দর ক্রেন ও শরণখোলা সুন্দরবন
      paintClouds(ctx, w, h, 16, true);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      if (landmark === 'মোংলা বন্দর' || landmark === 'রামপাল ও দড়াটানা সেতু') {
        for (const cx of [0.28, 0.56, 0.78]) {
          const px = w * cx;
          ctx.fillRect(px - 3, horizonY - h * 0.21, 6, h * 0.21);
          ctx.fillRect(px - 22, horizonY - h * 0.21, 44, 4);
        }
        ctx.fillStyle = 'rgb(255, 240, 0)';
        for (const cx of [0.28, 0.56, 0.78]) {
          ctx.fillRect(w * cx - 2, horizonY - h * 0.22, 4, 3);
        }
      } else if (landmark === 'পশুর নদী ও কটকা' || landmark === 'শরণখোলা সুন্দরবন') {
        for (let x = 0; x < w; x += 16) {
          const th = h * (0.1 + ((x * 37) % 46) / 380);
          ctx.fillRect(x + 3, horizonY - th, 4, th);
          ctx.beginPath();
          ctx.arc(x + 5, horizonY - th, h * 0.046, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = 'rgb(255, 250, 0)';
        for (let x = 16; x < w - 10; x += 22) {
          ctx.fillRect(x, horizonY - h * 0.04, 2, 2);
        }
      } else {
        const mx = w * 0.74;
        const mW = w * 0.2;
        ctx.fillRect(mx - mW * 0.5, horizonY - h * 0.1, mW, h * 0.1);
        for (let d = -3; d <= 3; d++) {
          const dx = mx + d * (mW / 7.5);
          ctx.beginPath();
          ctx.arc(dx, horizonY - h * 0.1, d === 0 ? h * 0.048 : h * 0.032, Math.PI, 0);
          ctx.fill();
        }
        for (let x = 14; x < w; x += 36) {
          if (Math.abs(x - mx) < mW * 0.6) continue;
          const ph = h * (0.095 + ((x * 19) % 30) / 420);
          ctx.fillRect(x - 1.5, horizonY - ph, 3, ph);
          ctx.beginPath();
          ctx.ellipse(x, horizonY - ph, 12, 4.5, 0.25, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = 'rgb(255, 220, 0)';
        for (let d = -2; d <= 2; d++) {
          ctx.fillRect(mx + d * (mW / 6) - 1, horizonY - h * 0.05, 3, 4);
        }
      }
    } else {
      // সাতক্ষীরা — চিংড়ি ঘের, আমবাগান ও পশ্চিম সুন্দরবন ম্যানগ্রোভ দিগন্ত
      paintClouds(ctx, w, h, 18, true);
      ctx.fillStyle = 'rgb(255, 0, 0)';
      for (let x = 0; x < w; x += 20) {
        const th = h * (0.075 + ((x * 31) % 38) / 420);
        ctx.fillRect(x + 2, horizonY - th, 4, th);
        ctx.beginPath();
        ctx.arc(x + 4, horizonY - th, h * 0.042, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgb(255, 240, 0)';
      for (let x = 18; x < w - 12; x += 26) {
        ctx.fillRect(x, horizonY - h * 0.04, 2, 2);
      }
    }

    fillSilhouettesGround(ctx, w, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface LandmarkSkyDome {
  mesh: THREE.Mesh;
  update: (
    landmark: LandmarkId,
    horizonColor: THREE.Color,
    goldenMix: number,
    nightMix: number,
    stormMix: number,
    fogMix: number,
    lightningFlash: number,
    elapsed: number,
    cameraPos: THREE.Vector3,
    dt: number,
  ) => void;
  dispose: () => void;
}

export function createLandmarkSkyDome(isSoftwareGl: boolean): LandmarkSkyDome {
  const textures = new Map<LandmarkId, THREE.CanvasTexture>();
  const allLandmarks = [
    ...ORDERED_LANDMARKS,
    ...DHAKA_ORDERED_LANDMARKS,
    ...SYLHET_ORDERED_LANDMARKS,
    ...RAJSHAHI_ORDERED_LANDMARKS,
    ...JASHORE_ORDERED_LANDMARKS,
    ...NATORE_ORDERED_LANDMARKS,
    ...SATKHIRA_ORDERED_LANDMARKS,
    ...BAGERHAT_ORDERED_LANDMARKS,
  ];
  for (const id of allLandmarks) {
    textures.set(id, buildLandmarkTexture(id, isSoftwareGl));
  }

  let currentLandmark: LandmarkId = 'Shibbari';
  let prevTexture = textures.get(currentLandmark)!;
  let nextTexture = prevTexture;
  let texMix = 1;

  const initVibe = getLandmarkSkyVibe(currentLandmark);
  const smoothedVibeHorizon = new THREE.Color(initVibe.horizonHex);
  const smoothedVibeZenith = new THREE.Color(initVibe.zenithHex);
  let smoothedHorizonWeight = initVibe.horizonWeight;
  let smoothedZenithWeight = initVibe.zenithWeight;
  let smoothedGoldenBoost = initVibe.goldenBoost;

  const uniforms = {
    uTexA: {value: prevTexture},
    uTexB: {value: nextTexture},
    uTexMix: {value: 1},
    uHorizonColor: {value: new THREE.Color(0x7dd3fc)},
    uZenithColor: {value: new THREE.Color(0x1d4ed8)},
    uGoldenMix: {value: 0},
    uNightMix: {value: 0},
    uStormMix: {value: 0},
    uFogMix: {value: 0},
    uLightning: {value: 0},
    uTime: {value: 0},
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vDir;
      void main() {
        vUv = uv;
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTexA;
      uniform sampler2D uTexB;
      uniform float uTexMix;
      uniform vec3 uHorizonColor;
      uniform vec3 uZenithColor;
      uniform float uGoldenMix;
      uniform float uNightMix;
      uniform float uStormMix;
      uniform float uFogMix;
      uniform float uLightning;
      uniform float uTime;

      varying vec2 vUv;
      varying vec3 vDir;

      float starHash(vec3 p) {
        p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      void main() {
        vec3 dir = normalize(vDir);
        float elev = clamp((dir.y + 0.03) / 0.72, 0.0, 1.0);
        vec3 sky = mix(uHorizonColor, uZenithColor, pow(elev, 0.72));

        // Sunset & moon glow along forward horizon
        vec3 sunDir = normalize(vec3(-0.24, mix(0.28, 0.11, uGoldenMix), -0.94));
        float sunDot = max(dot(dir, sunDir), 0.0);
        float sunDisc = smoothstep(0.9965, 0.9992, sunDot);
        float sunHalo = pow(sunDot, mix(14.0, 6.0, uGoldenMix));
        vec3 sunGlowColor = mix(vec3(1.0, 0.94, 0.8), vec3(1.0, 0.45, 0.14), uGoldenMix);
        float clearSkyFactor = (1.0 - uStormMix * 0.85) * (1.0 - uFogMix * 0.65);
        sky += sunGlowColor * (sunHalo * (0.14 + uGoldenMix * 0.32) + sunDisc * 0.36) * (1.0 - uNightMix) * clearSkyFactor;

        // Night moon disc & twinkling stars
        vec3 moonDir = normalize(vec3(0.28, 0.34, -0.89));
        float moonDot = max(dot(dir, moonDir), 0.0);
        float moonDisc = smoothstep(0.9978, 0.9994, moonDot);
        float moonHalo = pow(moonDot, 18.0);
        sky += vec3(0.75, 0.9, 1.0) * (moonHalo * 0.22 + moonDisc * 0.75) * uNightMix * (1.0 - uStormMix * 0.85);

        if (uNightMix > 0.05 && dir.y > 0.06) {
          vec3 grid = floor(dir * 165.0);
          float h = starHash(grid);
          if (h > 0.992) {
            float twinkle = 0.65 + 0.35 * sin(uTime * 3.2 + h * 120.0);
            float starMask = smoothstep(0.06, 0.35, dir.y) * uNightMix * (1.0 - uStormMix * 0.9) * (1.0 - uFogMix * 0.8);
            sky += vec3(0.85, 0.93, 1.0) * twinkle * starMask * 0.85;
          }
        }

        // Crossfaded landmark panoramic skyline & cloud layer
        vec2 cloudUv = vec2(vUv.x + uTime * 0.0028, vUv.y);
        vec3 mapA = texture2D(uTexA, vUv).rgb;
        vec3 mapB = texture2D(uTexB, vUv).rgb;
        vec3 cloudA = texture2D(uTexA, cloudUv).rgb;
        vec3 cloudB = texture2D(uTexB, cloudUv).rgb;

        float skylineMask = mix(mapA.r, mapB.r, uTexMix);
        float cityLights = mix(mapA.g, mapB.g, uTexMix);
        float cloudMask = mix(cloudA.b, cloudB.b, uTexMix);

        vec3 cloudColor = mix(uHorizonColor * 1.08, vec3(1.0, 0.72, 0.48), uGoldenMix * 0.55);
        cloudColor = mix(cloudColor, vec3(0.15, 0.24, 0.36), uNightMix * 0.80);
        cloudColor = mix(cloudColor, vec3(0.55, 0.68, 0.84), uLightning * 0.32);
        sky = mix(sky, cloudColor, clamp(cloudMask * 0.58, 0.0, 0.58));

        // Lightning illumination pulse (gentle, non-blinding)
        sky += vec3(0.55, 0.68, 0.85) * uLightning * (0.10 + 0.09 * elev);

        // Distant landmark skyline silhouette tinted by atmospheric perspective
        vec3 silhouetteCol = mix(uZenithColor * 0.26, uHorizonColor * 0.42, 0.55);
        silhouetteCol = mix(silhouetteCol, uHorizonColor * 0.78, uFogMix * 0.68);
        sky = mix(sky, silhouetteCol, clamp(skylineMask * 0.92, 0.0, 1.0));

        // Lit windows, beacons & Sundarbans firefly spores
        float glowPower = clamp(uNightMix * 1.05 + uGoldenMix * 0.48, 0.0, 1.0);
        vec3 lightColor = mix(vec3(1.0, 0.78, 0.34), vec3(0.35, 0.95, 0.78), 0.22 * uNightMix);
        sky += lightColor * cityLights * glowPower * 0.9;

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });

  const geometry = new THREE.SphereGeometry(210, isSoftwareGl ? 18 : 32, isSoftwareGl ? 12 : 20);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;

  return {
    mesh,
    update(
      landmark,
      horizonColor,
      goldenMix,
      nightMix,
      stormMix,
      fogMix,
      lightningFlash,
      elapsed,
      cameraPos,
      dt,
    ) {
      mesh.position.copy(cameraPos);

      if (landmark !== currentLandmark) {
        prevTexture = texMix > 0.5 ? nextTexture : prevTexture;
        nextTexture = textures.get(landmark) ?? prevTexture;
        currentLandmark = landmark;
        texMix = 0;
        uniforms.uTexA.value = prevTexture;
        uniforms.uTexB.value = nextTexture;
      }

      if (texMix < 1) {
        texMix = Math.min(1, texMix + dt * 0.85);
      }

      const vibe = getLandmarkSkyVibe(landmark);
      _vibeHorizonTarget.setHex(vibe.horizonHex);
      _vibeZenithTarget.setHex(vibe.zenithHex);
      const dampAlpha = 1 - Math.exp(-Math.max(0.001, dt) * 1.45);
      smoothedVibeHorizon.lerp(_vibeHorizonTarget, dampAlpha);
      smoothedVibeZenith.lerp(_vibeZenithTarget, dampAlpha);
      smoothedHorizonWeight = THREE.MathUtils.damp(smoothedHorizonWeight, vibe.horizonWeight, 1.45, dt);
      smoothedZenithWeight = THREE.MathUtils.damp(smoothedZenithWeight, vibe.zenithWeight, 1.45, dt);
      smoothedGoldenBoost = THREE.MathUtils.damp(smoothedGoldenBoost, vibe.goldenBoost, 1.45, dt);

      const atmosphereAttenuation =
        (1 - nightMix * 0.55) * (1 - stormMix * 0.45) * (1 - fogMix * 0.3);

      uniforms.uTexMix.value = texMix;
      _horizonTarget
        .copy(horizonColor)
        .lerp(smoothedVibeHorizon, smoothedHorizonWeight * atmosphereAttenuation);
      uniforms.uHorizonColor.value.copy(_horizonTarget);

      _zenithTarget
        .copy(_dayZenith)
        .lerp(_goldenZenith, goldenMix)
        .lerp(smoothedVibeZenith, smoothedZenithWeight * (1 - nightMix * 0.42))
        .lerp(_nightZenith, nightMix);
      if (fogMix > 0.01) {
        _zenithTarget.lerp(_fogZenith, fogMix * 0.65);
      }
      if (stormMix > 0.01) {
        _zenithTarget.lerp(_stormZenith, stormMix * 0.85);
      }
      uniforms.uZenithColor.value.copy(_zenithTarget);

      const effectiveGoldenMix = THREE.MathUtils.clamp(
        goldenMix + smoothedGoldenBoost * (1 - nightMix * 0.85) * (1 - stormMix * 0.7),
        0,
        1,
      );
      uniforms.uGoldenMix.value = effectiveGoldenMix;
      uniforms.uNightMix.value = nightMix;
      uniforms.uStormMix.value = stormMix;
      uniforms.uFogMix.value = fogMix;
      uniforms.uLightning.value = lightningFlash;
      uniforms.uTime.value = elapsed;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      for (const tex of textures.values()) {
        tex.dispose();
      }
      textures.clear();
    },
  };
}
