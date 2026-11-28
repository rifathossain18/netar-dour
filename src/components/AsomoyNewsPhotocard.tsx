import {useState} from 'react';
import {Check, Download, MapPin, Newspaper, Trophy} from 'lucide-react';
import {RUNNER_CHARACTERS} from '../services/characters';
import {DISTRICT_ROUTE_META, LANDMARK_LORE} from '../services/landmarkLore';
import type {GameHudState} from '../types/game';

interface AsomoyNewsPhotocardProps {
  hud: GameHudState;
  snapshotUrl: string | null;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function formatBengaliDate(): string {
  try {
    return new Intl.DateTimeFormat('bn-BD', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
  } catch {
    return new Date().toLocaleDateString();
  }
}

export function buildAsomoyHeadline(hud: GameHudState): {
  kicker: string;
  headline: string;
  subline: string;
} {
  const charDef = RUNNER_CHARACTERS.find((c) => c.id === hud.characterId) ?? RUNNER_CHARACTERS[0];
  const landmarkInfo = LANDMARK_LORE[hud.landmark];
  const placeName = landmarkInfo ? landmarkInfo.bengaliName : hud.landmark;
  const distMeta = DISTRICT_ROUTE_META[hud.districtId] ?? DISTRICT_ROUTE_META.khulna;
  const districtName = distMeta.nameBn;
  const routeSpan = distMeta.shortTagBn;

  if (hud.mapCompleted) {
    return {
      kicker: `বিশেষ প্রতিবেদন · ${districtName} জেলা জয়`,
      headline: `${routeSpan} — ${districtName}র ১০ স্থান জয় করলেন ${charDef.name}!`,
      subline: `রাজপথের সব বাধা পেরিয়ে ২,২০০ মিটার ছুটে ${hud.chorsCaught} জন চোর ধরেছেন এবং মোট ৳${hud.coins} পয়েন্ট অর্জন করেছেন।`,
    };
  }

  return {
    kicker:
      hud.gameMode === 'challenge'
        ? `চ্যালেঞ্জ বুলেটিন · ${districtName} ডেস্ক`
        : `ব্রেকিং নিউজ · ${districtName} রাজপথ বুলেটিন`,
    headline: `${districtName}র ${placeName} সড়কে দৌড় সমাপ্ত করলেন ${charDef.name}!`,
    subline:
      hud.crashBanter?.bangla ||
      `দীর্ঘ ${hud.distance} মিটার দৌড়ে ${hud.chorsCaught} জন চোর ধরার পর ${placeName} এলাকায় দৌড়ের সমাপ্তি ঘটে।`,
  };
}

async function renderAsomoyPhotocardCanvas(
  hud: GameHudState,
  snapshotUrl: string | null,
): Promise<string> {
  const W = 1080;
  const H = 1320;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return snapshotUrl || '';

  const {kicker, headline, subline} = buildAsomoyHeadline(hud);
  const dateText = formatBengaliDate();
  const landmarkInfo = LANDMARK_LORE[hud.landmark];
  const placeName = landmarkInfo ? landmarkInfo.bengaliName : hud.landmark;
  const distMeta = DISTRICT_ROUTE_META[hud.districtId] ?? DISTRICT_ROUTE_META.khulna;
  const districtName = distMeta.nameBn;
  const routeSpan = distMeta.routeSpanBn;

  // Deep newsroom obsidian-crimson background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#070b12');
  bgGrad.addColorStop(0.5, '#0f172a');
  bgGrad.addColorStop(1, '#1a080e');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle editorial border frame
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, W - 28, H - 28);

  // Top crimson masthead bar
  const mastGrad = ctx.createLinearGradient(0, 0, W, 0);
  mastGrad.addColorStop(0, '#7f1d1d');
  mastGrad.addColorStop(0.5, '#dc2626');
  mastGrad.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = mastGrad;
  ctx.fillRect(0, 0, W, 128);

  // Double gold editorial rule
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(0, 128, W, 5);
  ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
  ctx.fillRect(0, 136, W, 2);

  // Vector Monogram Seal ("অ")
  ctx.save();
  drawRoundedRect(ctx, 44, 24, 80, 80, 16);
  ctx.fillStyle = '#090d16';
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.font = '900 46px "Noto Sans Bengali", "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('অ', 84, 67);
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 48px "Noto Sans Bengali", "Hind Siliguri", sans-serif';
  ctx.fillText('অসময় নিউজ', 144, 54);

  ctx.fillStyle = '#fde68a';
  ctx.font = '700 21px "Noto Sans Bengali", "Hind Siliguri", sans-serif';
  ctx.fillText(`সত্য ও গতির সংবাদ · ${districtName} সংস্করণ · ${dateText}`, 146, 96);

  // Right bulletin tag
  ctx.fillStyle = '#090d16';
  drawRoundedRect(ctx, W - 278, 34, 234, 60, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.font = '900 23px "Noto Sans Bengali", "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    hud.mapCompleted ? 'বিশেষ বুলেটিন' : hud.gameMode === 'challenge' ? 'চ্যালেঞ্জ রিপোর্ট' : 'ব্রেকিং নিউজ',
    W - 161,
    65,
  );
  ctx.textAlign = 'left';

  // Main scene photograph frame
  const photoX = 44;
  const photoY = 160;
  const photoW = W - 88;
  const photoH = 440;

  ctx.save();
  drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 22);
  ctx.clip();

  const sceneImg = snapshotUrl ? await loadImage(snapshotUrl) : null;
  if (sceneImg) {
    const scale = Math.max(photoW / sceneImg.width, photoH / sceneImg.height);
    const dw = sceneImg.width * scale;
    const dh = sceneImg.height * scale;
    ctx.drawImage(sceneImg, photoX + (photoW - dw) / 2, photoY + (photoH - dh) / 2, dw, dh);
  } else {
    const sceneGrad = ctx.createLinearGradient(0, photoY, 0, photoY + photoH);
    sceneGrad.addColorStop(0, '#0f172a');
    sceneGrad.addColorStop(0.65, '#064e3b');
    sceneGrad.addColorStop(1, '#020617');
    ctx.fillStyle = sceneGrad;
    ctx.fillRect(photoX, photoY, photoW, photoH);

    ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.fillRect(photoX, photoY + 290, photoW, 150);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.2)';
    ctx.beginPath();
    ctx.arc(photoX + photoW * 0.5, photoY + 220, 88, 0, Math.PI * 2);
    ctx.fill();
  }

  // Contrast scrim at bottom of photo
  const scrim = ctx.createLinearGradient(0, photoY + photoH * 0.42, 0, photoY + photoH);
  scrim.addColorStop(0, 'rgba(2, 6, 23, 0)');
  scrim.addColorStop(1, 'rgba(2, 6, 23, 0.94)');
  ctx.fillStyle = scrim;
  ctx.fillRect(photoX, photoY, photoW, photoH);

  // Corner broadcast watermark
  ctx.fillStyle = 'rgba(220, 38, 38, 0.94)';
  drawRoundedRect(ctx, photoX + 24, photoY + 22, 220, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 21px "Noto Sans Bengali", "Hind Siliguri", sans-serif';
  ctx.fillText('অসময় নিউজ · সরাসরি', photoX + 38, photoY + 45);

  // Location strip inside bottom of photo
  ctx.fillStyle = '#fde68a';
  ctx.font = '800 23px "Noto Sans Bengali", "Hind Siliguri", sans-serif';
  ctx.fillText(
    `ঘটনাস্থল: ${placeName}, ${districtName} · অতিক্রান্ত পথ ${hud.distance} মিটার`,
    photoX + 28,
    photoY + photoH - 32,
  );
  ctx.restore();

  ctx.strokeStyle = 'rgba(248, 113, 113, 0.42)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 22);
  ctx.stroke();

  // Kicker + Headline
  ctx.fillStyle = hud.mapCompleted ? '#34d399' : '#f87171';
  ctx.font = '800 24px "Noto Sans Bengali", "Hind Siliguri", sans-serif';
  ctx.fillText(kicker, 48, 640);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px "Noto Sans Bengali", "Hind Siliguri", sans-serif';
  const headlineLines = wrapTextLines(ctx, headline, W - 96, 3);
  headlineLines.forEach((line, idx) => {
    ctx.fillText(line, 48, 692 + idx * 54);
  });

  const subStartY = 692 + headlineLines.length * 54 + 16;
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 24px "Noto Sans Bengali", "Hind Siliguri", sans-serif';
  const subLines = wrapTextLines(ctx, subline, W - 96, 3);
  subLines.forEach((line, idx) => {
    ctx.fillText(line, 48, subStartY + idx * 36);
  });

  // Clean Route Summary Strip (no collision-cause text)
  const routeBoxY = 936;
  const routeBoxH = 104;
  ctx.fillStyle = hud.mapCompleted ? 'rgba(6, 78, 59, 0.36)' : 'rgba(15, 23, 42, 0.86)';
  drawRoundedRect(ctx, 44, routeBoxY, W - 88, routeBoxH, 18);
  ctx.fill();
  ctx.strokeStyle = hud.mapCompleted ? 'rgba(52, 211, 153, 0.45)' : 'rgba(251, 191, 36, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = hud.mapCompleted ? '#6ee7b7' : '#fde68a';
  ctx.font = '800 23px "Noto Sans Bengali", "Hind Siliguri", sans-serif';
  ctx.fillText(
    hud.mapCompleted
      ? `বিজয় প্রতিবেদন: ${districtName}র ১০টি ঐতিহাসিক স্থান অতিক্রম সম্পন্ন`
      : `সর্বশেষ অবস্থান: ${placeName}, ${districtName}`,
    68,
    routeBoxY + 38,
  );
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 21px "Noto Sans Bengali", "Hind Siliguri", sans-serif';
  ctx.fillText(
    hud.mapCompleted
      ? `${routeSpan} পর্যন্ত মোট ${hud.distance} মিটার পথ দৌড়ে নেতা ইতিহাস গড়লেন।`
      : `${districtName} রুটে মোট ${hud.distance} মিটার অতিক্রম · ${hud.chorsCaught} জন চোর আটক`,
    68,
    routeBoxY + 74,
  );

  // 4-Stat Broadcast Strip
  const statsY = 1068;
  const cardW = (W - 88 - 42) / 4;
  const stats = [
    {label: 'মোট স্কোর', value: hud.score.toLocaleString(), color: '#34d399'},
    {label: 'অতিক্রান্ত পথ', value: `${hud.distance} মি.`, color: '#f8fafc'},
    {label: 'চোর আটক', value: `${hud.chorsCaught} জন`, color: '#38bdf8'},
    {label: 'অর্জিত পয়েন্ট', value: `৳${hud.coins}`, color: '#fbbf24'},
  ];

  stats.forEach((item, idx) => {
    const sx = 44 + idx * (cardW + 14);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    drawRoundedRect(ctx, sx, statsY, cardW, 114, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = item.color;
    ctx.font = '900 34px "Noto Sans Bengali", "Hind Siliguri", sans-serif';
    ctx.fillText(item.value, sx + cardW / 2, statsY + 46);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 20px "Noto Sans Bengali", "Hind Siliguri", sans-serif';
    ctx.fillText(item.label, sx + cardW / 2, statsY + 86);
  });
  ctx.textAlign = 'left';

  // Bottom newsroom ticker footer
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(0, H - 96, W, 96);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(0, H - 96, W, 4);

  const chorSummary =
    hud.chorLog.length > 0
      ? `আটককৃত চোর: ${hud.chorLog.map((c) => `${c.nameBn} (${c.totalCaught})`).join(' · ')}`
      : `প্রতিবেদন: নেতার দৌড় ${districtName} ডেস্ক · অফলাইন সংস্করণ`;

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 23px "Noto Sans Bengali", "Hind Siliguri", sans-serif';
  ctx.fillText(chorSummary, 44, H - 56);

  ctx.fillStyle = '#fde68a';
  ctx.font = '800 21px "Noto Sans Bengali", "Hind Siliguri", sans-serif';
  ctx.fillText(`অসময় নিউজ · যেকোনো সময়, ${districtName}র সব খবর`, 44, H - 24);

  return canvas.toDataURL('image/png');
}

export function AsomoyNewsPhotocard({hud, snapshotUrl}: AsomoyNewsPhotocardProps) {
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const {kicker, headline, subline} = buildAsomoyHeadline(hud);
  const landmarkInfo = LANDMARK_LORE[hud.landmark];
  const placeName = landmarkInfo ? landmarkInfo.bengaliName : hud.landmark;
  const distMeta = DISTRICT_ROUTE_META[hud.districtId] ?? DISTRICT_ROUTE_META.khulna;
  const districtName = distMeta.nameBn;
  const routeSpan = distMeta.routeSpanBn;
  const dateText = formatBengaliDate();

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const dataUrl = await renderAsomoyPhotocardCanvas(hud, snapshotUrl);
      if (!dataUrl) return;
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `asomoy-news-netar-dour-${hud.districtId}-${hud.distance}m.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 2600);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section
      aria-label="অসময় নিউজ ফটোকার্ড"
      className="overflow-hidden rounded-2xl border border-amber-400/30 bg-[#080c15] text-left text-white shadow-[0_18px_48px_rgba(0,0,0,0.65)]"
    >
      {/* Masthead */}
      <div className="flex items-center justify-between gap-2 border-b-2 border-amber-400 bg-gradient-to-r from-red-950 via-red-800 to-red-950 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-400/60 bg-[#090d16] text-sm font-black text-amber-300 shadow">
            অ
          </div>
          <div className="min-w-0">
            <div className="font-display-bn truncate text-sm font-black tracking-tight text-white">
              অসময় নিউজ
            </div>
            <div className="truncate text-[11px] font-medium text-amber-200/90">
              {districtName} ডেস্ক · {dateText}
            </div>
          </div>
        </div>
        <span className="shrink-0 rounded-md border border-amber-400/40 bg-[#090d16]/90 px-2.5 py-1 text-[11px] font-bold text-amber-300">
          {hud.mapCompleted
            ? 'বিশেষ প্রতিবেদন'
            : hud.gameMode === 'challenge'
              ? 'চ্যালেঞ্জ বুলেটিন'
              : 'ব্রেকিং নিউজ'}
        </span>
      </div>

      {/* Live 3D Scene Photo or Clean Vector Newsroom Fallback */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-950">
        {snapshotUrl ? (
          <img
            src={snapshotUrl}
            alt={`${placeName} এলাকার দৃশ্য`}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-emerald-950/60 to-rose-950/50 p-6 text-center">
            <Newspaper className="h-10 w-10 text-amber-300/80" />
            <div className="mt-2 text-sm font-bold text-slate-200">
              {placeName}, {districtName}
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080c15] via-[#080c15]/25 to-transparent" />
        <div className="absolute top-3 left-3 rounded-md bg-red-600/95 px-2.5 py-0.5 text-[11px] font-bold text-white shadow">
          অসময় নিউজ · সরাসরি
        </div>
        <div className="absolute right-3.5 bottom-2.5 left-3.5 flex items-center justify-between gap-2 text-xs font-bold text-amber-200">
          <span className="truncate">{placeName}, {districtName}</span>
          <span className="shrink-0 tabular-nums">{hud.distance} মি.</span>
        </div>
      </div>

      {/* Editorial Headline, Route Status & Download Action */}
      <div className="space-y-3 p-4">
        <div className="space-y-1.5">
          <div className="text-[11px] font-extrabold tracking-wide text-rose-400">{kicker}</div>
          <h3 className="font-display-bn text-base leading-snug font-black text-white [text-wrap:balance]">
            {headline}
          </h3>
          <p className="text-xs leading-relaxed text-slate-300">{subline}</p>
        </div>

        {hud.mapCompleted ? (
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-950/35 p-3">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
              <Trophy className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>বিজয় সনদ · ১০/১০ স্থান অতিক্রম</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-200">
              {routeSpan} পর্যন্ত {hud.distance} মিটার পথ সফলভাবে সম্পন্ন করে {districtName} জেলার গৌরব অর্জন করেছেন।
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-slate-900/70 px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2 text-xs font-bold text-amber-200">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span className="truncate">ঘটনাস্থল: {placeName}, {districtName}</span>
            </div>
            <span className="shrink-0 text-[11px] font-semibold text-slate-400 tabular-nums">
              {hud.speedKmh} কিমি/ঘ
            </span>
          </div>
        )}

        {/* Mini Newsroom Stats Bar */}
        <div className="grid grid-cols-4 gap-1.5 rounded-xl border border-white/10 bg-slate-950/70 p-2 text-center tabular-nums">
          <div>
            <div className="text-xs font-black text-emerald-400">{hud.score.toLocaleString()}</div>
            <div className="text-[10px] text-slate-400">স্কোর</div>
          </div>
          <div>
            <div className="text-xs font-black text-white">{hud.distance} মি.</div>
            <div className="text-[10px] text-slate-400">দূরত্ব</div>
          </div>
          <div>
            <div className="text-xs font-black text-sky-300">{hud.chorsCaught} জন</div>
            <div className="text-[10px] text-slate-400">চোর</div>
          </div>
          <div>
            <div className="text-xs font-black text-amber-300">৳{hud.coins}</div>
            <div className="text-[10px] text-slate-400">পয়েন্ট</div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-red-500 active:scale-[0.99] disabled:opacity-60 whitespace-nowrap"
        >
          {downloaded ? (
            <>
              <Check className="h-4 w-4 text-emerald-300" />
              ফটোকার্ড ডাউনলোড হয়েছে!
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              {downloading ? 'ফটোকার্ড তৈরি হচ্ছে...' : 'অসময় নিউজ ফটোকার্ড ডাউনলোড করুন'}
            </>
          )}
        </button>
      </div>
    </section>
  );
}
