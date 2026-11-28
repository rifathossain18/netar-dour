import React, {useEffect, useState} from 'react';
import {
  Award,
  Bell,
  CheckCircle2,
  Clock,
  Compass,
  Contrast,
  Cpu,
  Eye,
  EyeOff,
  Flag,
  Gift,
  Globe,
  HelpCircle,
  Infinity as InfinityIcon,
  Lock,
  Map as MapIcon,
  MapPin,
  Moon,
  Music,
  Shirt,
  Smartphone,
  Sparkles,
  Sun,
  Target,
  Trophy,
  Unlock,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {evaluateAchievements} from '../services/achievements';
import {
  BANGLADESH_64_DISTRICTS,
  BANGLADESH_DIVISIONS,
  type BangladeshDivisionId,
} from '../services/bangladeshDistricts';
import {RUNNER_CHARACTERS} from '../services/characters';
import {
  DISTRICT_ROUTE_META,
  getLandmarkRouteMap,
  LANDMARK_LORE,
  type LandmarkMapNode,
} from '../services/landmarkLore';
import {
  claimMissionReward,
  getBonusCoins,
  loadDailyMissions,
} from '../services/missions';
import {
  getNotificationPermission,
  isNotificationSupported,
  requestNotificationPermission,
  showKhulnaNotification,
} from '../services/notifications';
import {
  detectDeviceGraphicsTier,
  getGraphicsProfileFromTier,
  getGraphicsProfileLabelBn,
  getGraphicsProfileParams,
  getTierFromGraphicsProfile,
} from '../services/graphicsQuality';
import {
  getDistrictLastLandmark,
  getHighScoresFor,
  loadLocalStats,
} from '../services/offlineSync';
import type {
  AchievementView,
  DailyMissionsState,
  DistrictId,
  GameMode,
  GraphicsProfile,
  HighScoreEntry,
  PlayerSettings,
  ResolvedGraphicsTier,
  RunnerCharacterId,
  RunnerCustomizationState,
} from '../types/game';
import {CharacterSelection} from './CharacterSelection';
import {LandmarkUniqueIcon} from './LandmarkIcons';
import {PWAInstallButton} from './PWAInstallButton';

export type ModalTab =
  | 'map'
  | 'characters'
  | 'missions'
  | 'achievements'
  | 'highscores'
  | 'settings'
  | null;

interface GameModalsProps {
  activeTab: ModalTab;
  onSelectTab: (tab: ModalTab) => void;
  onClose: () => void;
  settings: PlayerSettings;
  onUpdateSettings: (next: PlayerSettings) => void;
  selectedDistrict: DistrictId;
  onSelectDistrict: (district: DistrictId) => void;
  initialGameMode?: GameMode;
  liveGraphicsTier?: ResolvedGraphicsTier;
  onMissionsChanged?: () => void;
  onCharacterChanged?: (id: RunnerCharacterId) => void;
  onCustomizationChanged?: (customization: RunnerCustomizationState) => void;
}

const UNLOCKED_DISTRICTS: DistrictId[] = [
  'khulna',
  'dhaka',
  'sylhet',
  'rajshahi',
  'jashore',
  'natore',
  'satkhira',
  'bagerhat',
];

const MODE_LABELS_BN: Record<GameMode, string> = {
  endless: 'অবিরাম দৌড়',
  map_complete: 'মানচিত্র সম্পূর্ণ',
  challenge: 'চ্যালেঞ্জ মোড',
};

export const GameModals: React.FC<GameModalsProps> = ({
  activeTab,
  onSelectTab,
  onClose,
  settings,
  onUpdateSettings,
  selectedDistrict,
  onSelectDistrict,
  initialGameMode = 'endless',
  liveGraphicsTier,
  onMissionsChanged,
  onCharacterChanged,
  onCustomizationChanged,
}) => {
  const [missionsState, setMissionsState] = useState<DailyMissionsState>(() => loadDailyMissions());
  const [bonusCoins, setBonusCoins] = useState(() => getBonusCoins());
  const [routeNodes, setRouteNodes] = useState<LandmarkMapNode[]>(() =>
    getLandmarkRouteMap(selectedDistrict),
  );
  const [mapView, setMapView] = useState<DistrictId | 'bd_64'>(() => selectedDistrict);
  const [selectedDivision, setSelectedDivision] = useState<BangladeshDivisionId | 'all'>('all');
  const [scoreDistrict, setScoreDistrict] = useState<DistrictId>(() => selectedDistrict);
  const [scoreMode, setScoreMode] = useState<GameMode>(() => initialGameMode);
  const [highScoreEntries, setHighScoreEntries] = useState<HighScoreEntry[]>(() =>
    getHighScoresFor(selectedDistrict, initialGameMode),
  );
  const [achievements, setAchievements] = useState<AchievementView[]>(() => evaluateAchievements().achievements);
  const [notifPerm, setNotifPerm] = useState(() => getNotificationPermission());
  const [notifMsg, setNotifMsg] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const localStats = loadLocalStats();
  const autoDetectedTier = detectDeviceGraphicsTier();

  useEffect(() => {
    if (!activeTab) return;
    setMissionsState(loadDailyMissions());
    setBonusCoins(getBonusCoins());
    if (activeTab === 'map') {
      setMapView(selectedDistrict);
      setRouteNodes(getLandmarkRouteMap(selectedDistrict));
    }
    if (activeTab === 'highscores') {
      setScoreDistrict(selectedDistrict);
      setScoreMode(initialGameMode);
      setHighScoreEntries(getHighScoresFor(selectedDistrict, initialGameMode));
    }
    setAchievements(evaluateAchievements().achievements);
  }, [activeTab, selectedDistrict, initialGameMode]);

  useEffect(() => {
    if (activeTab === 'highscores') {
      setHighScoreEntries(getHighScoresFor(scoreDistrict, scoreMode));
    }
  }, [activeTab, scoreDistrict, scoreMode]);

  useEffect(() => {
    if (activeTab !== 'missions') return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      const nextNow = Date.now();
      setNowMs(nextNow);
      const d = new Date(nextNow);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      setMissionsState((prev) => {
        if (prev.dateKey !== key) {
          onMissionsChanged?.();
          return loadDailyMissions();
        }
        return prev;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [activeTab, onMissionsChanged]);

  useEffect(() => {
    if (mapView !== 'bd_64') {
      setRouteNodes(getLandmarkRouteMap(mapView));
    }
  }, [mapView]);

  if (!activeTab) return null;

  const nowDate = new Date(nowMs);
  const nextMidnight = new Date(
    nowDate.getFullYear(),
    nowDate.getMonth(),
    nowDate.getDate() + 1,
    0,
    0,
    0,
    0,
  );
  const remainingSec = Math.max(0, Math.floor((nextMidnight.getTime() - nowMs) / 1000));
  const remH = Math.floor(remainingSec / 3600);
  const remM = Math.floor((remainingSec % 3600) / 60);
  const remS = remainingSec % 60;
  const countdownText = `${String(remH).padStart(2, '0')}:${String(remM).padStart(2, '0')}:${String(remS).padStart(2, '0')}`;
  const remainingDayPct = Math.max(2, Math.min(100, Math.round((remainingSec / 86400) * 100)));

  const surfaceClass = settings.highContrast
    ? 'bg-black text-white border-2 border-yellow-400'
    : settings.darkUi
      ? 'bg-[#071015] text-slate-100 border border-white/12'
      : 'bg-white text-slate-900 border border-slate-900/12';

  const mutedText = settings.darkUi ? 'text-slate-400' : 'text-slate-600';
  const cardBg = settings.highContrast
    ? 'bg-zinc-900 border border-yellow-400/60'
    : settings.darkUi
      ? 'bg-[#0c1820] border border-white/10'
      : 'bg-slate-50 border border-slate-200';

  const handleClaimMission = (missionId: string) => {
    const res = claimMissionReward(missionId);
    setMissionsState(res.state);
    setBonusCoins(res.totalBonusCoins);
    onMissionsChanged?.();
  };

  const handleEnableNotifications = async () => {
    const perm = await requestNotificationPermission();
    setNotifPerm(perm);
    if (perm === 'granted') {
      onUpdateSettings({...settings, dailyReminderEnabled: true});
      await showKhulnaNotification(
        'দৈনিক নোটিফিকেশন চালু হয়েছে!',
        'নেতার দৌড় খেলতে প্রতিদিন আপনাকে মনে করিয়ে দেওয়া হবে।',
      );
      setNotifMsg('দৈনিক রিমাইন্ডার সক্রিয় করা হয়েছে!');
    } else {
      setNotifMsg('ব্রাউজার নোটিফিকেশন অনুমতি দেওয়া হয়নি বা সমর্থিত নয়।');
    }
  };

  const activeRouteDistrict: DistrictId = mapView === 'bd_64' ? selectedDistrict : mapView;
  const activeRouteMeta = DISTRICT_ROUTE_META[activeRouteDistrict];
  const activeRouteDiscoveredCount = routeNodes.filter((n) => n.discovered).length;
  const unlockedBadgesCount = achievements.filter((a) => a.unlocked).length;
  const filteredDistricts =
    selectedDivision === 'all'
      ? BANGLADESH_64_DISTRICTS
      : BANGLADESH_64_DISTRICTS.filter((d) => d.division === selectedDivision);
  const unlockedDistrictCount = BANGLADESH_64_DISTRICTS.filter((d) => d.unlocked).length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3.5 sm:p-7"
      role="dialog"
      aria-modal="true"
    >
      <div className={`relative flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl shadow-2xl ${surfaceClass}`}>
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-7 sm:py-5">
          <div className="flex items-center gap-3">
            {activeTab === 'map' && <MapIcon className="h-5 w-5 text-emerald-400" />}
            {activeTab === 'characters' && <Shirt className="h-5 w-5 text-amber-400" />}
            {activeTab === 'missions' && <Target className="h-5 w-5 text-emerald-400" />}
            {activeTab === 'achievements' && <Award className="h-5 w-5 text-amber-400" />}
            {activeTab === 'highscores' && <Trophy className="h-5 w-5 text-amber-400" />}
            {activeTab === 'settings' && <Cpu className="h-5 w-5 text-emerald-400" />}
            <h2 className="font-display-bn text-lg font-bold tracking-tight sm:text-xl">
              {activeTab === 'map' && 'বাংলাদেশ (৬৪ জেলা) ও রুট মানচিত্র'}
              {activeTab === 'characters' && 'দৌড়বিদ চরিত্রসমূহ'}
              {activeTab === 'missions' && 'দৈনিক রান মিশন'}
              {activeTab === 'achievements' && 'অর্জন ও সম্মাননা পদক'}
              {activeTab === 'highscores' && 'সেরা স্কোর (শীর্ষ ১০)'}
              {activeTab === 'settings' && 'সেটিংস, অডিও ও হ্যাপটিক'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="flex h-10 w-10 items-center justify-center rounded-xl opacity-75 transition hover:bg-white/10 hover:opacity-100 touch-manipulation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Single-Player Static Navigation Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-white/10 px-5 py-3 sm:px-7 sm:py-3.5">
          {(
            [
              {id: 'map', label: 'মানচিত্র (৬৪ জেলা)'},
              {id: 'characters', label: 'চরিত্র'},
              {id: 'missions', label: 'মিশন'},
              {id: 'achievements', label: 'অর্জন'},
              {id: 'highscores', label: 'সেরা স্কোর'},
              {id: 'settings', label: 'সেটিংস'},
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`min-h-[38px] shrink-0 rounded-xl px-4 py-1.5 text-xs font-bold whitespace-nowrap transition touch-manipulation ${
                activeTab === tab.id
                  ? 'bg-emerald-500 text-slate-950'
                  : `${mutedText} hover:bg-white/10`
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 sm:p-7">
          {/* MAP: 8 PLAYABLE DISTRICT ROUTES + BANGLADESH 64 DISTRICTS */}
          {activeTab === 'map' && (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                {UNLOCKED_DISTRICTS.map((distId) => {
                  const meta = DISTRICT_ROUTE_META[distId];
                  const isActive = mapView === distId;
                  return (
                    <button
                      key={distId}
                      type="button"
                      onClick={() => setMapView(distId)}
                      className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                        isActive
                          ? 'bg-emerald-500 text-slate-950'
                          : `${cardBg} hover:border-emerald-400`
                      }`}
                    >
                      <MapPin className="h-3 w-3" />
                      {meta.nameBn}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setMapView('bd_64')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                    mapView === 'bd_64'
                      ? 'bg-amber-400 text-slate-950'
                      : `${cardBg} hover:border-amber-400`
                  }`}
                >
                  <Globe className="h-3.5 w-3.5" />
                  ৬৪ জেলা ({unlockedDistrictCount}/৬৪ খোলা)
                </button>
              </div>

              {mapView !== 'bd_64' ? (
                <>
                  <div className={`flex flex-wrap items-center justify-between gap-3 rounded-xl p-4 ${cardBg}`}>
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                        <Compass className="h-3.5 w-3.5" />
                        {activeRouteMeta.fullNameBn} ভ্রমণ অগ্রগতি ({activeRouteMeta.routeSpanBn} · ২,২০০ মি.)
                      </div>
                      <div className={`mt-1 text-xs ${mutedText}`}>
                        সর্বোচ্চ দূরত্ব: <strong className="tabular-nums">{localStats.bestDistance.toLocaleString()} মি.</strong> · মোট দৌড়:{' '}
                        <strong className="tabular-nums">{(localStats.totalDistance / 1000).toFixed(2)} কিমি</strong> · মানচিত্র জয়:{' '}
                        <strong className="tabular-nums text-amber-400">{localStats.totalMapCompletions} বার</strong>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-black text-emerald-400 tabular-nums">
                        {activeRouteDiscoveredCount} / {routeNodes.length} স্থান খোলা
                      </div>
                      {selectedDistrict === activeRouteDistrict ? (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-black text-slate-950">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          নির্বাচিত জেলা
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectDistrict(activeRouteDistrict)}
                          className="rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-black text-slate-950 transition hover:bg-amber-300 whitespace-nowrap"
                        >
                          এই জেলায় খেলুন
                        </button>
                      )}
                    </div>
                  </div>

                  {(() => {
                    const lastReachedId = getDistrictLastLandmark(activeRouteDistrict);
                    const lastReachedIdx = Math.max(
                      0,
                      routeNodes.findIndex((n) => n.info.id === lastReachedId),
                    );
                    return (
                      <>
                        {/* Visual Route Progress Strip (Unique Glow on Last Reached Landmark) */}
                        <div className={`rounded-2xl p-4 ${cardBg}`}>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                            <span className="flex items-center gap-1.5 text-amber-300">
                              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                              সর্বশেষ পৌঁছানো স্থান:{' '}
                              {routeNodes[lastReachedIdx]?.info.bengaliName ?? lastReachedId}
                            </span>
                            <span className="text-emerald-400 tabular-nums">
                              অগ্রগতি {lastReachedIdx + 1} / {routeNodes.length}
                            </span>
                          </div>
                          <div className="mt-3 flex items-center justify-between gap-1 overflow-x-auto py-1.5">
                            {routeNodes.map((node, idx) => {
                              const isLast = node.info.id === lastReachedId;
                              const isPassed = idx < lastReachedIdx || node.discovered;
                              return (
                                <div
                                  key={node.info.id}
                                  title={`${node.info.order}. ${node.info.bengaliName} (${node.info.unlockDistance} মি.)`}
                                  className="flex shrink-0 flex-col items-center gap-1"
                                >
                                  <span
                                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition ${
                                      isLast
                                        ? 'border-amber-200 bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.85)] ring-2 ring-amber-300/60'
                                        : isPassed
                                          ? 'border-emerald-400 bg-emerald-500/25 text-emerald-300'
                                          : 'border-slate-600 bg-slate-800/80 text-slate-500'
                                    }`}
                                  >
                                    <LandmarkUniqueIcon landmark={node.info.id} className="h-3.5 w-3.5" />
                                  </span>
                                  <span className="text-[10px] font-mono opacity-75 tabular-nums">
                                    {node.info.order}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="relative space-y-3 pl-6">
                          <div className="absolute top-5 bottom-5 left-2.5 w-0.5 bg-emerald-500/35" />

                          {routeNodes.map((node) => {
                            const {info, discovered} = node;
                            const isLastReached = info.id === lastReachedId;
                            return (
                              <div
                                key={info.id}
                                className={`relative rounded-xl p-4 transition ${cardBg} ${
                                  isLastReached
                                    ? 'border-amber-400/90 ring-2 ring-amber-400/65 shadow-[0_0_26px_rgba(251,191,36,0.28)]'
                                    : discovered
                                      ? 'border-emerald-500/45'
                                      : 'opacity-70'
                                }`}
                              >
                                <span
                                  className={`absolute -left-6 top-5 flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                                    isLastReached
                                      ? 'border-amber-200 bg-amber-400 text-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.9)]'
                                      : discovered
                                        ? 'border-emerald-300 bg-emerald-500 text-slate-950'
                                        : 'border-slate-500 bg-slate-800 text-slate-400'
                                  }`}
                                >
                                  <LandmarkUniqueIcon landmark={info.id} className="h-3.5 w-3.5" />
                                </span>

                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="text-sm font-black">
                                        {info.order}. {info.bengaliName}
                                      </span>
                                      <span
                                        className={`text-[11px] font-bold ${
                                          isLastReached
                                            ? 'text-amber-300'
                                            : discovered
                                              ? 'text-emerald-400'
                                              : mutedText
                                        }`}
                                      >
                                        {isLastReached
                                          ? '· সর্বশেষ পৌঁছানো স্থান'
                                          : discovered
                                            ? '· অতিক্রান্ত'
                                            : '· তালাবদ্ধ'}
                                      </span>
                                    </div>
                                    <div className={`mt-1 text-xs ${mutedText}`}>
                                      {info.highlights.join(' · ')}
                                    </div>
                                  </div>
                                  <span className="font-mono text-xs font-bold text-amber-400 tabular-nums">
                                    {info.unlockDistance} মি.
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    );
                  })()}
                </>
              ) : (
                <>
                  <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5 ${cardBg}`}>
                    <div>
                      <div className="text-xs font-bold text-amber-400">
                        বাংলাদেশের ৬৪ জেলা মানচিত্র
                      </div>
                      <div className={`mt-1 text-xs leading-relaxed ${mutedText}`}>
                        বর্তমানে <strong>খুলনা, ঢাকা, সিলেট, রাজশাহী, যশোর, নাটোর, সাতক্ষীরা ও বাগেরহাট</strong> — এই ৮টি জেলা সম্পূর্ণ নিজস্ব ১০-স্থানের রুটসহ উন্মুক্ত!
                      </div>
                    </div>
                    <div className="rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-black text-emerald-300 tabular-nums">
                      {unlockedDistrictCount} / ৬৪ খোলা
                    </div>
                  </div>

                  {/* Division Filters */}
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedDivision('all')}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition whitespace-nowrap ${
                        selectedDivision === 'all'
                          ? 'bg-emerald-500 text-slate-950'
                          : `${cardBg} hover:border-emerald-400`
                      }`}
                    >
                      সকল বিভাগ (৬৪)
                    </button>
                    {BANGLADESH_DIVISIONS.map((div) => (
                      <button
                        key={div.id}
                        type="button"
                        onClick={() => setSelectedDivision(div.id)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition whitespace-nowrap ${
                          selectedDivision === div.id
                            ? 'bg-emerald-500 text-slate-950'
                            : `${cardBg} hover:border-emerald-400`
                        }`}
                      >
                        {div.nameBn}
                      </button>
                    ))}
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {filteredDistricts.map((dist) => {
                      const isPlayable =
                        dist.unlocked && UNLOCKED_DISTRICTS.includes(dist.id as DistrictId);
                      const isSelected = isPlayable && selectedDistrict === dist.id;
                      return (
                        <div
                          key={dist.id}
                          onClick={
                            isPlayable
                              ? () => {
                                  onSelectDistrict(dist.id as DistrictId);
                                  setMapView(dist.id as DistrictId);
                                }
                              : undefined
                          }
                          role={isPlayable ? 'button' : undefined}
                          tabIndex={isPlayable ? 0 : undefined}
                          onKeyDown={
                            isPlayable
                              ? (e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    onSelectDistrict(dist.id as DistrictId);
                                    setMapView(dist.id as DistrictId);
                                  }
                                }
                              : undefined
                          }
                          className={`rounded-xl p-3.5 transition ${cardBg} ${
                            isSelected
                              ? 'ring-2 ring-amber-400 bg-emerald-950/45 cursor-pointer'
                              : dist.unlocked
                                ? 'ring-2 ring-emerald-400/75 bg-emerald-950/25 cursor-pointer hover:ring-amber-300'
                                : 'opacity-70'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-black">{dist.nameBn} জেলা</span>
                                <span className="rounded bg-black/25 px-1.5 py-0.5 text-[10px] font-semibold opacity-80">
                                  {dist.divisionBn} বিভাগ
                                </span>
                              </div>
                              <p className={`mt-1 text-xs leading-snug ${mutedText}`}>{dist.taglineBn}</p>
                            </div>

                            <span
                              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold whitespace-nowrap ${
                                isSelected
                                  ? 'bg-amber-400 text-slate-950'
                                  : dist.unlocked
                                    ? 'bg-emerald-500 text-slate-950'
                                    : 'bg-slate-700/80 text-slate-300'
                              }`}
                            >
                              {isSelected ? (
                                <>
                                  <CheckCircle2 className="h-3 w-3" />
                                  নির্বাচিত
                                </>
                              ) : dist.unlocked ? (
                                <>
                                  <Unlock className="h-3 w-3" />
                                  খোলা · খেলুন
                                </>
                              ) : (
                                <>
                                  <Lock className="h-3 w-3" />
                                  তালাবদ্ধ
                                </>
                              )}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </>
          )}

          {/* CHARACTERS & CUSTOMIZATION */}
          {activeTab === 'characters' && (
            <CharacterSelection
              cardBg={cardBg}
              mutedText={mutedText}
              onCharacterChanged={(id) => {
                setAchievements(evaluateAchievements().achievements);
                onCharacterChanged?.(id);
              }}
              onCustomizationChanged={(next) => onCustomizationChanged?.(next)}
              onWalletUpdated={() => onMissionsChanged?.()}
            />
          )}

          {/* DAILY MISSIONS */}
          {activeTab === 'missions' && (
            <>
              <div className={`space-y-3 rounded-xl p-4 ${cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-emerald-400">
                      আজকের লক্ষ্য · {missionsState.dateKey}
                    </div>
                    <div className={`mt-0.5 text-xs ${mutedText}`}>
                      দৈনিক মিশনগুলো সম্পন্ন করে বোনাস পয়েন্ট সংগ্রহ করুন
                    </div>
                  </div>
                  <div className="rounded-xl bg-amber-500/15 px-3 py-1.5 text-sm font-black text-amber-400 tabular-nums">
                    মিশন তহবিল: ৳{bonusCoins.toLocaleString()}
                  </div>
                </div>

                {/* Daily Mission Reset Countdown Timer */}
                <div className="rounded-xl border border-amber-400/25 bg-black/25 px-3.5 py-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                      <Clock className="h-4 w-4 shrink-0 text-amber-400" />
                      <span>নতুন মিশন রিসেট হতে বাকি</span>
                    </div>
                    <span className="font-mono text-sm font-black text-white tabular-nums">
                      {countdownText}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        remH < 3 ? 'bg-rose-400' : 'bg-amber-400'
                      }`}
                      style={{width: `${remainingDayPct}%`}}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {missionsState.missions.map((m) => {
                  const pct = Math.min(100, Math.round((m.progress / m.target) * 100));
                  const done = m.progress >= m.target;
                  return (
                    <div key={m.id} className={`rounded-xl p-4 ${cardBg}`}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 text-sm font-bold">
                            <span>{m.title}</span>
                            {m.claimed && (
                              <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400">
                                <CheckCircle2 className="h-3 w-3" />
                                সংগৃহীত
                              </span>
                            )}
                          </div>
                          <div className={`mt-0.5 text-xs ${mutedText}`}>{m.description}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-amber-400 tabular-nums">
                            +৳{m.rewardCoins}
                          </span>
                          {done && !m.claimed && (
                            <button
                              type="button"
                              onClick={() => handleClaimMission(m.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-black text-slate-950 transition hover:bg-emerald-400 whitespace-nowrap"
                            >
                              <Gift className="h-3.5 w-3.5" />
                              পুরস্কার নিন
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="mt-3 space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold tabular-nums">
                          <span className={done ? 'text-emerald-400' : mutedText}>
                            {done ? 'সম্পন্ন হয়েছে!' : 'চলমান'}
                          </span>
                          <span className="font-mono">
                            {m.progress} / {m.target}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-black/25">
                          <div
                            className={`h-full rounded-full transition-all ${
                              done ? 'bg-emerald-400' : 'bg-amber-400'
                            }`}
                            style={{width: `${pct}%`}}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ACHIEVEMENTS & BADGES */}
          {activeTab === 'achievements' && (
            <>
              <div className={`flex flex-wrap items-center justify-between gap-2 rounded-xl p-4 ${cardBg}`}>
                <div>
                  <div className="text-xs font-bold text-amber-400">
                    দীর্ঘমেয়াদী রেকর্ড ও মাইলফলক
                  </div>
                  <div className={`mt-0.5 text-xs ${mutedText}`}>
                    মোট দৌড়: <strong className="tabular-nums">{localStats.totalRuns} বার</strong> · দূরত্ব:{' '}
                    <strong className="tabular-nums">{(localStats.totalDistance / 1000).toFixed(2)} কিমি</strong> · চোর ধরা:{' '}
                    <strong className="tabular-nums">{localStats.totalChorsCaught} জন</strong>
                  </div>
                </div>
                <div className="rounded-xl bg-amber-500/15 px-3.5 py-1.5 text-sm font-black text-amber-400 tabular-nums">
                  {unlockedBadgesCount} / {achievements.length} পদক
                </div>
              </div>

              <div className="space-y-3">
                {achievements.map((ach) => {
                  const pct = Math.min(100, Math.round((ach.progress / ach.target) * 100));
                  return (
                    <div
                      key={ach.id}
                      className={`rounded-xl p-4 ${cardBg} ${
                        ach.unlocked ? 'ring-1 ring-amber-400/50' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                              ach.unlocked
                                ? 'border-amber-300/60 bg-amber-500/20 text-amber-300'
                                : 'border-slate-600/50 bg-black/25 text-slate-500'
                            }`}
                            style={
                              ach.unlocked
                                ? {borderColor: ach.accentColor, color: ach.accentColor}
                                : undefined
                            }
                          >
                            {ach.unlocked ? <Award className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold">{ach.title}</span>
                              <span className="text-[11px] font-semibold text-emerald-400">
                                {ach.bengaliTitle}
                              </span>
                            </div>
                            <div className={`mt-0.5 text-xs ${mutedText}`}>{ach.description}</div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span
                            className={`inline-block rounded-lg px-2 py-0.5 text-[11px] font-black tabular-nums ${
                              ach.unlocked
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-amber-500/15 text-amber-300'
                            }`}
                          >
                            {ach.unlocked ? 'অর্জিত' : `+৳${ach.rewardCoins}`}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold tabular-nums">
                          <span className={ach.unlocked ? 'text-emerald-400' : mutedText}>
                            {ach.unlocked ? 'পদক আনলক হয়েছে' : `${pct}% সম্পন্ন`}
                          </span>
                          <span className="font-mono">
                            {ach.progress.toLocaleString()} / {ach.target.toLocaleString()}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-black/25">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: ach.unlocked ? ach.accentColor : '#f59e0b',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* HIGH SCORES (LOCAL TOP 10 PER DISTRICT & MODE) */}
          {activeTab === 'highscores' && (
            <>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {UNLOCKED_DISTRICTS.map((distId) => {
                    const meta = DISTRICT_ROUTE_META[distId];
                    const isActive = scoreDistrict === distId;
                    return (
                      <button
                        key={distId}
                        type="button"
                        onClick={() => setScoreDistrict(distId)}
                        className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                          isActive
                            ? 'bg-emerald-500 text-slate-950'
                            : `${cardBg} hover:border-emerald-400`
                        }`}
                      >
                        <MapPin className="h-3 w-3" />
                        {meta.nameBn}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      {id: 'endless', label: 'অবিরাম দৌড়', icon: InfinityIcon},
                      {id: 'map_complete', label: 'মানচিত্র সম্পূর্ণ', icon: Flag},
                      {id: 'challenge', label: 'চ্যালেঞ্জ মোড', icon: Zap},
                    ] as const
                  ).map((modeOpt) => {
                    const ModeIcon = modeOpt.icon;
                    const active = scoreMode === modeOpt.id;
                    return (
                      <button
                        key={modeOpt.id}
                        type="button"
                        onClick={() => setScoreMode(modeOpt.id)}
                        className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold whitespace-nowrap transition ${
                          active
                            ? 'bg-amber-400 text-slate-950 shadow'
                            : `${cardBg} hover:border-amber-400/50`
                        }`}
                      >
                        <ModeIcon className="h-3.5 w-3.5 shrink-0" />
                        <span>{modeOpt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {(() => {
                const topEntry = highScoreEntries[0];
                const hasMapVictory = highScoreEntries.some((e) => e.mapCompleted);
                const distMeta = DISTRICT_ROUTE_META[scoreDistrict];
                return (
                  <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 ${cardBg}`}>
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
                        <Trophy className="h-3.5 w-3.5" />
                        <span>
                          {distMeta.fullNameBn} · {MODE_LABELS_BN[scoreMode]}
                        </span>
                      </div>
                      <div className={`mt-1 text-xs ${mutedText}`}>
                        সর্বোচ্চ স্কোর:{' '}
                        <strong className="text-emerald-400 tabular-nums">
                          {topEntry ? topEntry.score.toLocaleString() : '—'}
                        </strong>
                        {hasMapVictory && (
                          <span className="ml-2 font-semibold text-amber-300">
                            · মানচিত্র বিজয়ী রেকর্ড আছে
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="rounded-xl bg-amber-500/15 px-3 py-1.5 text-xs font-black text-amber-300 tabular-nums">
                      {highScoreEntries.length} / ১০ রেকর্ড
                    </div>
                  </div>
                );
              })()}

              {highScoreEntries.length > 0 ? (
                <div className="space-y-2.5">
                  {highScoreEntries.map((entry, idx) => {
                    const rank = idx + 1;
                    const charDef = RUNNER_CHARACTERS.find((c) => c.id === entry.characterId);
                    const landmarkBn =
                      LANDMARK_LORE[entry.maxLandmark]?.bengaliName ?? entry.maxLandmark;
                    const formattedDate = new Date(entry.timestamp).toLocaleDateString('bn-BD', {
                      day: 'numeric',
                      month: 'short',
                    });
                    const rankBadgeClass =
                      rank === 1
                        ? 'bg-amber-400 text-slate-950'
                        : rank === 2
                          ? 'bg-slate-200 text-slate-950'
                          : rank === 3
                            ? 'bg-amber-700 text-amber-100'
                            : 'bg-black/30 text-slate-300';
                    return (
                      <div
                        key={entry.id}
                        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5 transition ${cardBg} ${
                          rank === 1 ? 'ring-1 ring-amber-400/55' : ''
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black tabular-nums ${rankBadgeClass}`}
                          >
                            #{rank}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-base font-black text-emerald-400 tabular-nums">
                                {entry.score.toLocaleString()}
                              </span>
                              {entry.mapCompleted && (
                                <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                                  মানচিত্র জয়
                                </span>
                              )}
                            </div>
                            <div className={`mt-0.5 truncate text-xs ${mutedText}`}>
                              {charDef?.name ?? 'জনপ্রিয় নেতা'} · {landmarkBn}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3.5 text-right text-xs tabular-nums">
                          <div>
                            <div className="font-bold">{entry.distance.toLocaleString()} মি.</div>
                            <div className={`text-[11px] ${mutedText}`}>চোর {entry.chorsCaught}</div>
                          </div>
                          <div>
                            <div className="font-bold text-amber-400">৳{entry.coins}</div>
                            <div className={`text-[11px] ${mutedText}`}>{formattedDate}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className={`rounded-2xl p-8 text-center ${cardBg}`}>
                  <Trophy className="mx-auto h-8 w-8 text-amber-400/70" />
                  <div className="mt-3 text-sm font-bold">
                    এই জেলা ও মোডে এখনো কোনো স্কোর সংরক্ষিত নেই
                  </div>
                  <p className={`mt-1 text-xs ${mutedText}`}>
                    একটি দৌড় সম্পন্ন করলেই আপনার সেরা ১০টি স্কোর স্বয়ংক্রিয়ভাবে এখানে সংরক্ষিত হবে।
                  </p>
                </div>
              )}
            </>
          )}

          {/* SETTINGS & ACCESSIBILITY */}
          {activeTab === 'settings' && (
            <div className="space-y-3">
              <div className={`flex items-center justify-between rounded-xl p-3.5 ${cardBg}`}>
                <div className="flex items-center gap-3">
                  {settings.nightMode ? <Moon className="h-5 w-5 text-cyan-400" /> : <Sun className="h-5 w-5 text-amber-400" />}
                  <div>
                    <div className="text-sm font-semibold">সর্বদা রাতের আলো চালু রাখুন</div>
                    <div className={`text-xs ${mutedText}`}>
                      বন্ধ থাকলে দৌড়ের সময় দিন → গোধূলি → রাত স্বয়ংক্রিয়ভাবে বদলাবে
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({...settings, nightMode: !settings.nightMode})}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                    settings.nightMode ? 'bg-cyan-500 text-slate-950' : 'bg-slate-600 text-white'
                  }`}
                >
                  {settings.nightMode ? 'রাত লক করা' : 'স্বয়ংক্রিয়'}
                </button>
              </div>

              <div className={`flex items-center justify-between rounded-xl p-3.5 ${cardBg}`}>
                <div className="flex items-center gap-3">
                  <Smartphone className="h-5 w-5 text-emerald-400" />
                  <div>
                    <div className="text-sm font-semibold">হ্যাপটিক ভাইব্রেশন ফিডব্যাক</div>
                    <div className={`text-xs ${mutedText}`}>
                      চোর পেটানো, লাঠি সংগ্রহ ও বাধার ধাক্কায় মোবাইলে ভাইব্রেশন
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({...settings, hapticsEnabled: !settings.hapticsEnabled})}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                    settings.hapticsEnabled ? 'bg-emerald-500 text-slate-950' : 'bg-slate-600 text-white'
                  }`}
                >
                  {settings.hapticsEnabled ? 'চালু' : 'বন্ধ'}
                </button>
              </div>

              <div className={`flex items-center justify-between rounded-xl p-3.5 ${cardBg} ring-1 ring-emerald-400/25`}>
                <div className="flex items-center gap-3">
                  <EyeOff className="h-5 w-5 text-emerald-400" />
                  <div>
                    <div className="text-sm font-semibold">ক্লিন গেমপ্লে মোড (Clean Gameplay)</div>
                    <div className={`text-xs ${mutedText}`}>
                      সব ভাসমান লেখা, ব্যানার ও নোটিফিকেশন বন্ধ রেখে শুধু স্কোর ও দূরত্ব দেখান
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({...settings, cleanGameplay: !settings.cleanGameplay})}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                    settings.cleanGameplay ? 'bg-emerald-500 text-slate-950' : 'bg-slate-600 text-white'
                  }`}
                >
                  {settings.cleanGameplay ? 'চালু' : 'বন্ধ'}
                </button>
              </div>

              <div className={`flex items-center justify-between rounded-xl p-3.5 ${cardBg}`}>
                <div className="flex items-center gap-3">
                  <Eye className="h-5 w-5 text-cyan-400" />
                  <div>
                    <div className="text-sm font-semibold">মিনিমালিস্ট HUD</div>
                    <div className={`text-xs ${mutedText}`}>
                      দৌড়ের সময় শুধু স্কোর ও দূরত্ব রেখে বাকি সব চিহ্ন লুকিয়ে রাখুন
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({...settings, minimalistHud: !settings.minimalistHud})}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                    settings.minimalistHud ? 'bg-emerald-500 text-slate-950' : 'bg-slate-600 text-white'
                  }`}
                >
                  {settings.minimalistHud ? 'চালু' : 'বন্ধ'}
                </button>
              </div>

              <div className={`flex items-center justify-between rounded-xl p-3.5 ${cardBg}`}>
                <div className="flex items-center gap-3">
                  <EyeOff className="h-5 w-5 text-amber-400" />
                  <div>
                    <div className="text-sm font-semibold">অতিরিক্ত গেমপ্লে টেক্সট লুকান</div>
                    <div className={`text-xs ${mutedText}`}>
                      উচ্চ গতি ও দৌড়ের মাঝে অপ্রয়োজনীয় কলআউট ও বার্তা সম্পূর্ণ বন্ধ রাখুন
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({...settings, hideGameplayText: !settings.hideGameplayText})
                  }
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                    settings.hideGameplayText ? 'bg-emerald-500 text-slate-950' : 'bg-slate-600 text-white'
                  }`}
                >
                  {settings.hideGameplayText ? 'চালু' : 'বন্ধ'}
                </button>
              </div>

              {(() => {
                const activeProfile = getGraphicsProfileFromTier(
                  liveGraphicsTier ?? autoDetectedTier,
                );
                const activeParams = getGraphicsProfileParams(activeProfile);
                const isAuto = settings.graphicsQuality === 'auto';
                return (
                  <div className={`space-y-2.5 rounded-xl p-3.5 ${cardBg}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <Cpu className="h-5 w-5 shrink-0 text-emerald-400" />
                        <div>
                          <div className="text-sm font-semibold">গ্রাফিক্স প্রোফাইল (Graphics Profile)</div>
                          <div className={`text-xs ${mutedText}`}>
                            সক্রিয়:{' '}
                            <span className="font-semibold text-emerald-400">
                              {getGraphicsProfileLabelBn(activeProfile)}
                              {isAuto ? ' (অটো)' : ''}
                            </span>
                            {' · '}
                            <span>{activeParams.detailSummaryBn}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSettings({
                            ...settings,
                            graphicsQuality: isAuto
                              ? getTierFromGraphicsProfile(settings.graphicsProfile)
                              : 'auto',
                            lowEndMode: !isAuto && settings.graphicsProfile === 'performance',
                          })
                        }
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold whitespace-nowrap transition ${
                          isAuto
                            ? 'bg-cyan-500 text-slate-950'
                            : 'bg-slate-700 text-slate-200 hover:bg-slate-600'
                        }`}
                      >
                        {isAuto ? 'অটো চালু' : 'অটো'}
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          {id: 'performance', label: 'পারফরম্যান্স', sub: 'Performance'},
                          {id: 'balanced', label: 'ব্যালেন্সড', sub: 'Balanced'},
                          {id: 'fidelity', label: 'ফিডেলিটি', sub: 'Fidelity'},
                        ] as Array<{id: GraphicsProfile; label: string; sub: string}>
                      ).map((opt) => {
                        const active = !isAuto && settings.graphicsProfile === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              onUpdateSettings({
                                ...settings,
                                graphicsProfile: opt.id,
                                graphicsQuality: getTierFromGraphicsProfile(opt.id),
                                lowEndMode: opt.id === 'performance',
                              })
                            }
                            className={`flex flex-col items-center rounded-lg px-2 py-2 text-center transition touch-manipulation ${
                              active
                                ? 'bg-emerald-500 text-slate-950 shadow'
                                : 'bg-slate-700/80 text-slate-200 hover:bg-slate-600'
                            }`}
                          >
                            <span className="text-xs font-bold whitespace-nowrap">{opt.label}</span>
                            <span className="text-[10px] opacity-80 whitespace-nowrap">{opt.sub}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              <div className={`flex items-center justify-between rounded-xl p-3.5 ${cardBg}`}>
                <div className="flex items-center gap-3">
                  <Music className="h-5 w-5 text-amber-400" />
                  <div>
                    <div className="text-sm font-semibold">লোকসংগীত (দোতারা ও বাঁশি)</div>
                    <div className={`text-xs ${mutedText}`}>ভাটিয়ালি সুরের ব্যাকগ্রাউন্ড মিউজিক</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({...settings, musicEnabled: !settings.musicEnabled})}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                    settings.musicEnabled ? 'bg-emerald-500 text-slate-950' : 'bg-slate-600 text-white'
                  }`}
                >
                  {settings.musicEnabled ? 'চালু' : 'বন্ধ'}
                </button>
              </div>

              <div className={`flex items-center justify-between rounded-xl p-3.5 ${cardBg}`}>
                <div className="flex items-center gap-3">
                  {settings.muted ? <VolumeX className="h-5 w-5 text-rose-400" /> : <Volume2 className="h-5 w-5 text-emerald-400" />}
                  <div>
                    <div className="text-sm font-semibold">মাস্টার অডিও</div>
                    <div className={`text-xs ${mutedText}`}>সব সাউন্ড ও মিউজিক চালু বা মিউট করুন</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({...settings, muted: !settings.muted})}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                    !settings.muted ? 'bg-emerald-500 text-slate-950' : 'bg-rose-600 text-white'
                  }`}
                >
                  {settings.muted ? 'মিউট' : 'সক্রিয়'}
                </button>
              </div>

              <div className={`flex flex-wrap items-center justify-between gap-2 rounded-xl p-3.5 ${cardBg}`}>
                <div className="flex items-center gap-3">
                  <Contrast className="h-5 w-5 text-yellow-400" />
                  <div>
                    <div className="text-sm font-semibold">থিম ও স্ক্রিন শেক</div>
                    <div className={`text-xs ${mutedText}`}>ডার্ক/লাইট মোড, হাই কনট্রাস্ট ও শেক নিয়ন্ত্রণ</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({...settings, darkUi: !settings.darkUi})}
                    className="rounded-lg bg-slate-700 px-2.5 py-1 text-xs font-semibold text-white whitespace-nowrap"
                  >
                    {settings.darkUi ? 'ডার্ক থিম' : 'লাইট থিম'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({...settings, highContrast: !settings.highContrast})}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                      settings.highContrast ? 'bg-yellow-400 text-black' : 'bg-slate-700 text-white'
                    }`}
                  >
                    হাই কনট্রাস্ট
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({...settings, reducedShake: !settings.reducedShake})}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                      settings.reducedShake ? 'bg-emerald-500 text-black' : 'bg-slate-700 text-white'
                    }`}
                  >
                    কম শেক
                  </button>
                </div>
              </div>

              <div className={`flex items-center justify-between rounded-xl p-3.5 ${cardBg}`}>
                <div className="flex items-center gap-3">
                  <HelpCircle className="h-5 w-5 text-emerald-400" />
                  <div>
                    <div className="text-sm font-semibold">কন্ট্রোল নির্দেশিকা (প্রথম ১০ সেকেন্ড)</div>
                    <div className={`text-xs ${mutedText}`}>
                      দৌড় শুরুতে স্ক্রিনের একদম উপরে সোয়াইপ ও কী-বোর্ড গাইড দেখান
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({...settings, showTutorial: !settings.showTutorial})}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                    settings.showTutorial ? 'bg-emerald-500 text-slate-950' : 'bg-slate-600 text-white'
                  }`}
                >
                  {settings.showTutorial ? 'চালু' : 'বন্ধ'}
                </button>
              </div>

              <div className={`flex flex-wrap items-center justify-between gap-2 rounded-xl p-3.5 ${cardBg}`}>
                <div className="flex items-center gap-3">
                  <Bell className="h-5 w-5 text-amber-400" />
                  <div>
                    <div className="text-sm font-semibold">দৈনিক রিমাইন্ডার</div>
                    <div className={`text-xs ${mutedText}`}>
                      অবস্থা: {notifPerm === 'granted' ? 'অনুমতি চালু' : 'নিষ্ক্রিয়'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {isNotificationSupported() && (
                    <button
                      type="button"
                      onClick={handleEnableNotifications}
                      className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 whitespace-nowrap"
                    >
                      {settings.dailyReminderEnabled && notifPerm === 'granted' ? 'টেস্ট পাঠান' : 'চালু করুন'}
                    </button>
                  )}
                </div>
                {notifMsg && <p className="w-full text-xs text-emerald-400">{notifMsg}</p>}
              </div>

              <div className={`flex flex-wrap items-center justify-between gap-2 rounded-xl p-3.5 ${cardBg}`}>
                <div>
                  <div className="text-sm font-semibold">অফলাইন সিঙ্গেল-প্লেয়ার</div>
                  <div className={`text-xs ${mutedText}`}>সব স্কোর ও অগ্রগতি শুধু আপনার ডিভাইসেই সংরক্ষিত থাকে</div>
                </div>
                <PWAInstallButton darkUi={settings.darkUi} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
