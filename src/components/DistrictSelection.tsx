import React, {useMemo} from 'react';
import {
  ArrowLeft,
  Check,
  Compass,
  FastForward,
  Flag,
  Infinity as InfinityIcon,
  Lock,
  MapPin,
  Play,
  Sparkles,
  Zap,
} from 'lucide-react';
import {FAST_TRAVEL_COST, FAST_TRAVEL_DISTANCE} from '../services/characters';
import {
  DISTRICT_ROUTE_META,
  getLandmarkRouteMap,
  getOrderedLandmarksForDistrict,
  LANDMARK_LORE,
  ZONE_LEN,
} from '../services/landmarkLore';
import {getDistrictLastLandmark, loadLocalStats} from '../services/offlineSync';
import type {DistrictId, GameMode} from '../types/game';
import {DistrictThumbnailBg} from './DistrictThumbnailBg';
import {LandmarkUniqueIcon} from './LandmarkIcons';

const PLAYABLE_DISTRICTS: DistrictId[] = [
  'khulna',
  'dhaka',
  'sylhet',
  'rajshahi',
  'jashore',
  'natore',
  'satkhira',
  'bagerhat',
];

interface DistrictSelectionProps {
  open: boolean;
  selectedDistrict: DistrictId;
  selectedMode: GameMode;
  walletCoins: number;
  darkUi: boolean;
  highContrast: boolean;
  onSelectDistrict: (district: DistrictId) => void;
  onSelectMode: (mode: GameMode) => void;
  onPlay: (mode: GameMode, district: DistrictId, startDistance?: number) => void;
  onClose: () => void;
}

export const DistrictSelection: React.FC<DistrictSelectionProps> = ({
  open,
  selectedDistrict,
  selectedMode,
  walletCoins,
  darkUi,
  highContrast,
  onSelectDistrict,
  onSelectMode,
  onPlay,
  onClose,
}) => {
  const activeMeta = DISTRICT_ROUTE_META[selectedDistrict];
  const routeNodes = useMemo(
    () => getLandmarkRouteMap(selectedDistrict),
    [selectedDistrict, open],
  );
  const lastReachedLandmark = useMemo(
    () => getDistrictLastLandmark(selectedDistrict),
    [selectedDistrict, open],
  );
  const localStats = useMemo(() => loadLocalStats(), [open]);

  const orderedLandmarks = getOrderedLandmarksForDistrict(selectedDistrict);
  const lastReachedIdx = Math.max(0, orderedLandmarks.indexOf(lastReachedLandmark));
  const discoveredCount = routeNodes.filter((n) => n.discovered).length;
  const routeProgressPct = Math.round(((lastReachedIdx + 1) / orderedLandmarks.length) * 100);

  const fastTravelIdx = Math.min(
    orderedLandmarks.length - 1,
    Math.floor(FAST_TRAVEL_DISTANCE / ZONE_LEN),
  );
  const fastTravelLandmarkId = orderedLandmarks[fastTravelIdx];
  const fastTravelLandmarkBn =
    LANDMARK_LORE[fastTravelLandmarkId]?.bengaliName ?? fastTravelLandmarkId;
  const canFastTravel = walletCoins >= FAST_TRAVEL_COST;

  const backdropClass = highContrast
    ? 'bg-black text-white'
    : darkUi
      ? 'bg-[#050d12]/96 text-slate-100'
      : 'bg-slate-950/94 text-white';

  const cardSurface = highContrast
    ? 'bg-zinc-900 border border-yellow-400/70'
    : 'bg-[#0a1720] border border-white/10';

  return (
    <section
      aria-label="জেলা ও রুট নির্বাচন"
      aria-hidden={!open}
      className={`fixed inset-0 z-30 flex flex-col overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${backdropClass} ${
        open
          ? 'pointer-events-auto translate-x-0 opacity-100'
          : 'pointer-events-none translate-x-8 opacity-0'
      }`}
    >
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-8 sm:py-5">
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-slate-100 transition hover:bg-white/12 whitespace-nowrap shrink-0 touch-manipulation"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>ফিরে যান</span>
          </button>
          <div className="min-w-0">
            <h2 className="font-display-bn truncate text-lg font-black tracking-tight sm:text-2xl">
              জেলা ও রুট নির্বাচন
            </h2>
            <p className="hidden text-xs text-slate-400 sm:block">
              আপনার পছন্দের জেলার ১০-স্থানের রুট ও গেম মোড নির্বাচন করুন
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-bold tabular-nums shrink-0">
          <span className="hidden text-slate-300 sm:inline">
            সর্বোচ্চ: {localStats.bestDistance.toLocaleString()} মি.
          </span>
          <span className="text-amber-400">৳{walletCoins.toLocaleString()}</span>
        </div>
      </header>

      {/* Main Content Split */}
      <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-8 sm:py-7">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
          {/* Left Column: 8 District Route Cards */}
          <div className="space-y-4 lg:col-span-6">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
              <span>বাংলাদেশের উন্মুক্ত রুটসমূহ (৮টি জেলা)</span>
              <span className="text-emerald-400 tabular-nums">খুলনা ডিফল্ট রুট</span>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {PLAYABLE_DISTRICTS.map((distId) => {
                const meta = DISTRICT_ROUTE_META[distId];
                const isSelected = selectedDistrict === distId;
                const distNodes = getLandmarkRouteMap(distId);
                const distDiscovered = distNodes.filter((n) => n.discovered).length;
                const distLast = getDistrictLastLandmark(distId);
                const distLastName = LANDMARK_LORE[distLast]?.bengaliName ?? distLast;

                return (
                  <button
                    key={distId}
                    type="button"
                    onClick={() => onSelectDistrict(distId)}
                    aria-pressed={isSelected}
                    className={`group relative aspect-video w-full overflow-hidden rounded-2xl text-left shadow-xl transition-all duration-200 touch-manipulation focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                      isSelected
                        ? 'ring-2 ring-emerald-400 shadow-[0_14px_30px_rgba(16,185,129,0.28)]'
                        : 'ring-1 ring-white/15 opacity-90 hover:opacity-100 hover:ring-white/40'
                    }`}
                  >
                    <DistrictThumbnailBg districtId={distId} />
                    <div className="absolute inset-0 flex flex-col justify-between p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-200 drop-shadow tabular-nums">
                          {distDiscovered} / {distNodes.length} স্থান
                        </span>
                        {isSelected && (
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400 text-slate-950 shadow">
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5 text-base font-black text-white drop-shadow">
                          <MapPin
                            className={`h-4 w-4 shrink-0 ${
                              isSelected ? 'text-emerald-300' : 'text-amber-300'
                            }`}
                          />
                          <span className="truncate">{meta.fullNameBn}</span>
                        </div>
                        <div className="truncate text-[11px] font-medium text-slate-200/90 drop-shadow">
                          {meta.shortTagBn} · সর্বশেষ: {distLastName}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Detailed Map, Visual Route Progress & Mode Actions */}
          <div className={`rounded-3xl p-5 shadow-2xl sm:p-6 lg:col-span-6 ${cardSurface}`}>
            {/* District Visual Hero */}
            <div className="relative h-36 w-full overflow-hidden rounded-2xl sm:h-40">
              <DistrictThumbnailBg districtId={selectedDistrict} />
              <div className="absolute inset-0 flex flex-col justify-end p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                  <Compass className="h-3.5 w-3.5 shrink-0" />
                  <span>{activeMeta.routeSpanBn}</span>
                </div>
                <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display-bn text-2xl font-black text-white">
                    {activeMeta.fullNameBn} মানচিত্র
                  </h3>
                  <span className="text-xs font-bold text-amber-300 tabular-nums">
                    {discoveredCount} / {routeNodes.length} স্থান উন্মুক্ত · ২,২০০ মি.
                  </span>
                </div>
              </div>
            </div>

            {/* Visual 10-Stop Route Track with Glow on Last Reached Landmark */}
            <div className="mt-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-200">রুট অগ্রগতি ও সর্বশেষ পৌঁছানো স্থান</span>
                <span className="text-amber-300 tabular-nums">{routeProgressPct}%</span>
              </div>

              <div className="relative flex items-center justify-between gap-1 rounded-2xl border border-white/10 bg-black/35 px-3 py-3">
                {routeNodes.map((node, idx) => {
                  const isLast = node.info.id === lastReachedLandmark;
                  const isPassed = idx < lastReachedIdx || node.discovered;
                  return (
                    <div
                      key={node.info.id}
                      title={`${node.info.order}. ${node.info.bengaliName} (${node.info.unlockDistance} মি.)`}
                      className="relative flex flex-col items-center"
                    >
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full border transition sm:h-8 sm:w-8 ${
                          isLast
                            ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-[0_0_18px_rgba(251,191,36,0.78)] ring-2 ring-amber-300/60'
                            : isPassed
                              ? 'border-emerald-400/70 bg-emerald-500/25 text-emerald-300'
                              : 'border-slate-700 bg-slate-900/90 text-slate-500'
                        }`}
                      >
                        <LandmarkUniqueIcon landmark={node.info.id} className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Compact 10-Landmark Visual Route List */}
            <div className="mt-4 max-h-56 space-y-2 overflow-y-auto pr-1">
              {routeNodes.map((node) => {
                const {info, discovered} = node;
                const isLastReached = info.id === lastReachedLandmark;
                return (
                  <div
                    key={info.id}
                    className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 transition ${
                      isLastReached
                        ? 'border border-amber-400/80 bg-amber-500/12 shadow-[0_0_20px_rgba(251,191,36,0.22)]'
                        : discovered
                          ? 'border border-emerald-500/30 bg-white/[0.03]'
                          : 'border border-white/5 bg-black/20 opacity-65'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                          isLastReached
                            ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-[0_0_14px_rgba(251,191,36,0.7)]'
                            : discovered
                              ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-300'
                              : 'border-slate-700 bg-slate-900 text-slate-500'
                        }`}
                      >
                        {discovered || isLastReached ? (
                          <LandmarkUniqueIcon landmark={info.id} className="h-4 w-4" />
                        ) : (
                          <Lock className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-xs font-bold text-white sm:text-sm">
                            {info.order}. {info.bengaliName}
                          </span>
                          {isLastReached && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-300 whitespace-nowrap">
                              <Sparkles className="h-3 w-3" />
                              সর্বশেষ অবস্থান
                            </span>
                          )}
                        </div>
                        <div className="truncate text-[11px] text-slate-400">
                          {info.highlights.join(' · ')}
                        </div>
                      </div>
                    </div>

                    <span className="shrink-0 font-mono text-xs font-bold text-amber-400 tabular-nums">
                      {info.unlockDistance} মি.
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Game Mode Selector */}
            <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
              <div className="text-xs font-bold text-slate-300">খেলার ধরন (গেম মোড)</div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    {id: 'endless', label: 'অবিরাম দৌড়', icon: InfinityIcon},
                    {id: 'map_complete', label: 'মানচিত্র সম্পূর্ণ', icon: Flag},
                    {id: 'challenge', label: 'চ্যালেঞ্জ মোড', icon: Zap},
                  ] as const
                ).map((modeOpt) => {
                  const Icon = modeOpt.icon;
                  const active = selectedMode === modeOpt.id;
                  return (
                    <button
                      key={modeOpt.id}
                      type="button"
                      onClick={() => onSelectMode(modeOpt.id)}
                      className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-xs font-bold whitespace-nowrap transition touch-manipulation ${
                        active
                          ? 'bg-emerald-500 text-slate-950 shadow-lg'
                          : 'border border-white/12 bg-white/5 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{modeOpt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Actions */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onPlay(selectedMode, selectedDistrict, 0)}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3.5 text-sm font-black text-slate-950 shadow-xl transition hover:bg-emerald-400 whitespace-nowrap touch-manipulation"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{activeMeta.nameBn}য় খেলুন</span>
              </button>

              <button
                type="button"
                disabled={!canFastTravel}
                onClick={() => onPlay(selectedMode, selectedDistrict, FAST_TRAVEL_DISTANCE)}
                title={`৳${FAST_TRAVEL_COST} খরচ করে সরাসরি ${fastTravelLandmarkBn} (${FAST_TRAVEL_DISTANCE} মি.) থেকে শুরু করুন`}
                className={`inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3.5 text-xs font-extrabold whitespace-nowrap transition touch-manipulation ${
                  canFastTravel
                    ? 'border-amber-400/70 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                    : 'cursor-not-allowed border-white/10 bg-white/5 text-slate-500 opacity-70'
                }`}
              >
                <FastForward className="h-4 w-4 text-amber-400" />
                <span>ফাস্ট ট্রাভেল · ৳{FAST_TRAVEL_COST}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
