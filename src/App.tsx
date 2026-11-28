import {useCallback, useEffect, useRef, useState} from 'react';
import {
  AlertTriangle,
  Award,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  CloudFog,
  CloudLightning,
  CloudRain,
  Download,
  Eye,
  EyeOff,
  Flame,
  Magnet,
  Map as MapIcon,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Share2,
  Shield,
  Shirt,
  Snowflake,
  Sparkles,
  Sun,
  Sunset,
  Target,
  Trophy,
  Volume2,
  VolumeX,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import {folkAudio} from './audio/folkAudio';
import {AsomoyNewsPhotocard} from './components/AsomoyNewsPhotocard';
import {DistrictSelection} from './components/DistrictSelection';
import {GameModals, type ModalTab} from './components/GameModals';
import {LandmarkUniqueIcon, VictoryMilestoneIcon} from './components/LandmarkIcons';
import {KhulnaRunnerEngine} from './game/engine';
import {evaluateAchievements} from './services/achievements';
import {ambientAudio} from './services/ambientAudio';
import {
  FAST_TRAVEL_COST,
  getRunnerCustomization,
  getSpendableCoins,
  loadCharacterState,
  spendCoins,
} from './services/characters';
import {
  detectDeviceGraphicsTier,
  getGraphicsProfileFromTier,
} from './services/graphicsQuality';
import {haptics} from './services/haptics';
import {
  discoverLandmarkLore,
  DISTRICT_ROUTE_META,
  getOrderedLandmarksForDistrict,
  LANDMARK_LORE,
  MAP_COMPLETE_TARGET_DISTANCE,
  ZONE_LEN,
} from './services/landmarkLore';
import {
  applyRunTickToMissions,
  loadDailyMissions,
  recordLandmarkMission,
  recordLathiBoostMission,
} from './services/missions';
import {checkDailyReminder} from './services/notifications';
import {
  loadLocalStats,
  loadSettings,
  recordDistrictLastLandmark,
  recordHighScoreRun,
  recordLifetimeLathiBoost,
  recordLifetimeTick,
  saveLocalRun,
  saveSettings,
} from './services/offlineSync';
import {recordDailyStreakPlay} from './services/streak';
import type {
  DistrictId,
  GameHudState,
  GameMode,
  LandmarkId,
  PlayerSettings,
} from './types/game';

const DISTRICT_STORAGE_KEY = 'netar_dour_district_v1';

function loadSavedDistrict(): DistrictId {
  try {
    const raw = window.localStorage.getItem(DISTRICT_STORAGE_KEY) as DistrictId | null;
    if (raw && raw in DISTRICT_ROUTE_META) {
      return raw;
    }
    return 'khulna';
  } catch {
    return 'khulna';
  }
}

function getStartingLandmark(districtId: DistrictId): LandmarkId {
  return DISTRICT_ROUTE_META[districtId]?.startLandmark ?? 'Shibbari';
}

const INITIAL_HUD: GameHudState = {
  phase: 'title',
  districtId: 'khulna',
  gameMode: 'endless',
  characterId: 'khulna_sprinter',
  score: 0,
  distance: 0,
  mapTargetDistance: MAP_COMPLETE_TARGET_DISTANCE,
  mapCompleted: false,
  coins: 0,
  chorsCaught: 0,
  chorLog: [],
  collisionSummary: [],
  multiplier: 1,
  speedKmh: 59,
  landmark: 'Shibbari',
  landmarkProgress: 0,
  weather: 'clear',
  weatherSpeedFactor: 1,
  weatherIntensityPct: 0,
  climateAura: 'monsoon_drizzle',
  climateLabelBn: 'মৌসুমি বর্ষণ',
  challengeModifier: null,
  roadHazard: null,
  timeOfDay: 'day',
  lathiRemaining: 0,
  magnetRemaining: 0,
  slowMoRemaining: 0,
  speedBoostActive: false,
  speedBoostIntensity: 0,
  hasShield: false,
  trafficDensityPct: 55,
  trafficDensityLabelBn: 'মাঝারি',
  trafficWarningActive: false,
  trafficWarningLevel: 0,
  nearMissCombo: 0,
  chorCombo: 0,
  chorComboHeat: 0,
  chorComboMultiplier: 1,
  calloutText: null,
  crashBanter: null,
  crashDetails: null,
  minimalistHud: false,
  hideGameplayText: false,
  cleanGameplay: false,
  graphicsTier: detectDeviceGraphicsTier(),
  graphicsProfile: getGraphicsProfileFromTier(detectDeviceGraphicsTier()),
};

function countClaimableMissions(): number {
  const state = loadDailyMissions();
  return state.missions.filter((m) => m.progress >= m.target && !m.claimed).length;
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<KhulnaRunnerEngine | null>(null);

  const [settings, setSettings] = useState<PlayerSettings>(() => loadSettings());
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const [selectedDistrict, setSelectedDistrict] = useState<DistrictId>(() => loadSavedDistrict());
  const selectedDistrictRef = useRef(selectedDistrict);
  selectedDistrictRef.current = selectedDistrict;

  const [selectedMode, setSelectedMode] = useState<GameMode>('endless');
  const selectedModeRef = useRef(selectedMode);
  selectedModeRef.current = selectedMode;

  const [hud, setHud] = useState<GameHudState>(() => {
    const dist = loadSavedDistrict();
    return {
      ...INITIAL_HUD,
      districtId: dist,
      landmark: getStartingLandmark(dist),
    };
  });
  const [activeModal, setActiveModal] = useState<ModalTab>(null);
  const [titleView, setTitleView] = useState<'home' | 'districts'>('home');
  const [localBest, setLocalBest] = useState(() => loadLocalStats().bestScore);
  const [walletCoins, setWalletCoins] = useState(() => getSpendableCoins());
  const [claimableMissions, setClaimableMissions] = useState(() => countClaimableMissions());
  const [photoMode, setPhotoMode] = useState(false);
  const [photoFocus, setPhotoFocus] = useState(9);
  const [photoAperture, setPhotoAperture] = useState(0.0012);
  const [hidePhotoUi, setHidePhotoUi] = useState(false);
  const [capturedPreviewUrl, setCapturedPreviewUrl] = useState<string | null>(null);
  const [shutterFlash, setShutterFlash] = useState(false);
  const shutterTimerRef = useRef<number | null>(null);
  const [newsSnapshotUrl, setNewsSnapshotUrl] = useState<string | null>(null);
  const [nearMissFlashActive, setNearMissFlashActive] = useState(false);
  const [zoneGatePulseActive, setZoneGatePulseActive] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<'idle' | 'shared' | 'copied'>('idle');
  const [lastRunHighScoreRank, setLastRunHighScoreRank] = useState<number | null>(null);
  const prevNearMissRef = useRef(0);
  const nearMissTimerRef = useRef<number | null>(null);
  const zoneGateTimerRef = useRef<number | null>(null);
  const prevLandmarkGateRef = useRef<LandmarkId | null>(null);

  const syncAchievementsCheck = useCallback(() => {
    const res = evaluateAchievements();
    if (res.newlyUnlocked.length > 0) {
      setWalletCoins(getSpendableCoins());
    }
  }, []);

  const handleUpdateSettings = useCallback((next: PlayerSettings) => {
    setSettings(next);
    saveSettings(next);
    haptics.setEnabled(next.hapticsEnabled);
    ambientAudio.setMuted(next.muted);
    engineRef.current?.updateSettings(next);
  }, []);

  const enterPhotoMode = useCallback(() => {
    setActiveModal(null);
    setHidePhotoUi(false);
    setCapturedPreviewUrl(null);
    setPhotoMode(true);
    engineRef.current?.setPhotoMode(true, photoFocus, photoAperture);
  }, [photoAperture, photoFocus]);

  const exitPhotoMode = useCallback(() => {
    setPhotoMode(false);
    setHidePhotoUi(false);
    setCapturedPreviewUrl(null);
    engineRef.current?.setPhotoMode(false);
  }, []);

  const handleCapturePhoto = useCallback(() => {
    const dataUrl = engineRef.current?.captureScreenshot();
    if (!dataUrl) return;
    setCapturedPreviewUrl(dataUrl);
    setShutterFlash(true);
    if (shutterTimerRef.current !== null) clearTimeout(shutterTimerRef.current);
    shutterTimerRef.current = window.setTimeout(() => setShutterFlash(false), 180);

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `netar-dour-${hud.distance}m.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [hud.distance]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    haptics.setEnabled(settingsRef.current.hapticsEnabled);
    const initialChar = loadCharacterState().equipped;
    const engine = new KhulnaRunnerEngine(
      el,
      settingsRef.current,
      {
        onHudUpdate: (nextHud) => {
          setHud(nextHud);
        },
        onLandmarkReached: (landmark: LandmarkId) => {
          const districtForLandmark =
            LANDMARK_LORE[landmark]?.districtId ?? selectedDistrictRef.current;
          recordLandmarkMission(landmark, settingsRef.current.nightMode);
          setClaimableMissions(countClaimableMissions());
          discoverLandmarkLore(landmark);
          recordDistrictLastLandmark(districtForLandmark, landmark);
          ambientAudio.playLandmarkClip(landmark, districtForLandmark);
          if (
            prevLandmarkGateRef.current !== null &&
            prevLandmarkGateRef.current !== landmark
          ) {
            engineRef.current?.triggerZoneTransitionEffect(1);
            setZoneGatePulseActive(true);
            if (zoneGateTimerRef.current !== null) clearTimeout(zoneGateTimerRef.current);
            zoneGateTimerRef.current = window.setTimeout(() => {
              setZoneGatePulseActive(false);
            }, 460);
          }
          prevLandmarkGateRef.current = landmark;
          syncAchievementsCheck();
        },
        onLathiBoost: () => {
          recordLifetimeLathiBoost();
          recordLathiBoostMission();
          setClaimableMissions(countClaimableMissions());
          syncAchievementsCheck();
        },
        onProgressTick: (tick) => {
          recordLifetimeTick({
            deltaDistance: tick.deltaDistance,
            isNightOrGolden: tick.timeOfDay !== 'day',
            isWeatherActive: tick.weather !== 'clear',
          });
          const res = applyRunTickToMissions(tick);
          if (res.newlyCompleted.length > 0) {
            setClaimableMissions(countClaimableMissions());
          }
        },
        onGameOver: (finalState, snapshotUrl) => {
          setHud(finalState);
          setNewsSnapshotUrl(snapshotUrl);
          setClaimableMissions(countClaimableMissions());
          const stats = saveLocalRun({
            score: finalState.score,
            distance: finalState.distance,
            coins: finalState.coins,
            chorsCaught: finalState.chorsCaught,
            mapCompleted: finalState.mapCompleted,
            maxLandmark: finalState.landmark,
            districtId: finalState.districtId,
            collisionSummary: finalState.collisionSummary,
          });
          const hsRes = recordHighScoreRun({
            districtId: finalState.districtId,
            gameMode: finalState.gameMode,
            characterId: finalState.characterId,
            score: finalState.score,
            distance: finalState.distance,
            coins: finalState.coins,
            chorsCaught: finalState.chorsCaught,
            maxLandmark: finalState.landmark,
            mapCompleted: finalState.mapCompleted,
          });
          setLastRunHighScoreRank(hsRes.rank);
          setLocalBest(stats.bestScore);
          syncAchievementsCheck();
          setWalletCoins(getSpendableCoins());
        },
      },
      initialChar,
    );
    engine.setDistrict(selectedDistrictRef.current);
    engine.setCustomization(getRunnerCustomization());
    engineRef.current = engine;
    folkAudio.setMuted(settingsRef.current.muted);
    folkAudio.setMusicEnabled(settingsRef.current.musicEnabled);
    folkAudio.setNightMode(settingsRef.current.nightMode);
    ambientAudio.setMuted(settingsRef.current.muted);
    checkDailyReminder(settingsRef.current.dailyReminderEnabled, settingsRef.current.reminderHour);

    return () => {
      if (shutterTimerRef.current !== null) clearTimeout(shutterTimerRef.current);
      if (nearMissTimerRef.current !== null) clearTimeout(nearMissTimerRef.current);
      if (zoneGateTimerRef.current !== null) clearTimeout(zoneGateTimerRef.current);
      engine.dispose();
      engineRef.current = null;
      folkAudio.dispose();
    };
  }, [syncAchievementsCheck]);

  useEffect(() => {
    if (hud.phase !== 'paused' && photoMode) {
      setPhotoMode(false);
      setHidePhotoUi(false);
      setCapturedPreviewUrl(null);
      engineRef.current?.setPhotoMode(false);
    }
  }, [hud.phase, photoMode]);

  // Sync weather-driven environmental soundscapes directly with hud.weather
  useEffect(() => {
    if (hud.phase === 'playing') {
      folkAudio.setWeather(hud.weather);
    } else if (hud.phase === 'title') {
      folkAudio.setWeather('clear');
    }
  }, [hud.phase, hud.weather]);

  // Trigger crisp screen-edge color-flash animation whenever nearMissCombo increases
  useEffect(() => {
    if (hud.phase === 'playing' && hud.nearMissCombo > prevNearMissRef.current) {
      setNearMissFlashActive(true);
      if (nearMissTimerRef.current !== null) clearTimeout(nearMissTimerRef.current);
      nearMissTimerRef.current = window.setTimeout(() => {
        setNearMissFlashActive(false);
      }, 340);
    }
    prevNearMissRef.current = hud.nearMissCombo;
  }, [hud.phase, hud.nearMissCombo]);

  const handleSelectDistrict = useCallback((district: DistrictId) => {
    setSelectedDistrict(district);
    try {
      window.localStorage.setItem(DISTRICT_STORAGE_KEY, district);
    } catch {
      // Ignore storage failures
    }
    engineRef.current?.setDistrict(district);
  }, []);

  const startGame = useCallback(
    (modeOverride?: GameMode, districtOverride?: DistrictId, startDistance = 0) => {
      if (startDistance > 0) {
        const spendRes = spendCoins(FAST_TRAVEL_COST);
        if (!spendRes.ok) return;
        setWalletCoins(spendRes.remainingCoins);
      }
      const modeToRun = modeOverride ?? selectedModeRef.current;
      const districtToRun = districtOverride ?? selectedDistrictRef.current;
      setSelectedMode(modeToRun);
      if (districtOverride) {
        setSelectedDistrict(districtOverride);
        try {
          window.localStorage.setItem(DISTRICT_STORAGE_KEY, districtOverride);
        } catch {
          // Ignore storage failures
        }
      }
      setActiveModal(null);
      setTitleView('home');
      setNewsSnapshotUrl(null);
      setShareFeedback('idle');
      setLastRunHighScoreRank(null);
      setNearMissFlashActive(false);
      setZoneGatePulseActive(false);
      prevNearMissRef.current = 0;
      prevLandmarkGateRef.current = null;
      exitPhotoMode();
      ambientAudio.unlock();
      const streakRes = recordDailyStreakPlay();
      if (streakRes.isNewDay && streakRes.awardedCoins > 0) {
        setWalletCoins(getSpendableCoins());
      }
      engineRef.current?.startRun(modeToRun, districtToRun, startDistance);
    },
    [exitPhotoMode],
  );

  const handleShareAchievement = useCallback(async () => {
    const ordered = getOrderedLandmarksForDistrict(hud.districtId);
    const districtLabel = DISTRICT_ROUTE_META[hud.districtId].fullNameBn;
    const reachedCount = hud.mapCompleted
      ? ordered.length
      : Math.min(ordered.length, Math.max(1, ordered.indexOf(hud.landmark) + 1));
    const modeLabel =
      hud.gameMode === 'challenge'
        ? 'চ্যালেঞ্জ মোড'
        : hud.gameMode === 'map_complete'
          ? 'মানচিত্র সম্পূর্ণ মোড'
          : 'অবিরাম দৌড়';
    const placeName = LANDMARK_LORE[hud.landmark]?.bengaliName ?? hud.landmark;
    const landmarkStatus = hud.mapCompleted
      ? `${districtLabel}র ১০/১০টি স্থান সম্পূর্ণ করে জেলা জয়!`
      : `পৌঁছেছেন: ${placeName} (${reachedCount}/১০টি স্থান অতিক্রান্ত)`;

    const summaryText = `নেতার দৌড় — ${districtLabel} (${modeLabel})\nমোট স্কোর: ${hud.score.toLocaleString()} | দূরত্ব: ${hud.distance} মি.\nচোর আটক: ${hud.chorsCaught} জন | অর্জিত পয়েন্ট: ৳${hud.coins}\n${landmarkStatus}`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'নেতার দৌড় — আমার সাফল্য',
          text: summaryText,
        });
        setShareFeedback('shared');
        window.setTimeout(() => setShareFeedback('idle'), 2600);
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(summaryText);
        setShareFeedback('copied');
        window.setTimeout(() => setShareFeedback('idle'), 2600);
      } catch {
        // Ignore clipboard denial in restricted frames
      }
    }
  }, [hud]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (activeModal) {
        if (e.code === 'Escape') setActiveModal(null);
        return;
      }
      if (hud.phase === 'title' && titleView === 'districts') {
        if (e.code === 'Escape') setTitleView('home');
        return;
      }
      if (hud.phase === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        startGame();
      } else if (hud.phase === 'playing' && e.code === 'Escape') {
        engineRef.current?.pauseRun();
      } else if (hud.phase === 'paused' && e.code === 'Escape') {
        if (photoMode) {
          exitPhotoMode();
        } else {
          engineRef.current?.resumeRun();
        }
      } else if (e.code === 'KeyN' && !photoMode) {
        handleUpdateSettings({...settingsRef.current, nightMode: !settingsRef.current.nightMode});
      } else if (e.code === 'KeyM' && !photoMode) {
        handleUpdateSettings({...settingsRef.current, muted: !settingsRef.current.muted});
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    activeModal,
    titleView,
    hud.phase,
    photoMode,
    startGame,
    exitPhotoMode,
    handleUpdateSettings,
  ]);

  const surfacePanel = settings.highContrast
    ? 'bg-black/95 border-2 border-yellow-400 text-white'
    : settings.darkUi
      ? 'bg-[#071015]/88 border border-white/12 text-slate-100'
      : 'bg-white/94 border border-slate-900/12 text-slate-900';

  const mapPct =
    hud.gameMode === 'map_complete'
      ? Math.min(100, Math.round((hud.distance / Math.max(1, hud.mapTargetDistance)) * 100))
      : 0;

  const orderedLandmarks = getOrderedLandmarksForDistrict(hud.districtId);
  const currentLandmarkIdx = Math.max(0, orderedLandmarks.indexOf(hud.landmark));
  const nextMilestoneStep = currentLandmarkIdx + 1;
  const isFinalMapStretch =
    hud.gameMode === 'map_complete' && nextMilestoneStep >= orderedLandmarks.length;
  const nextMilestoneId = isFinalMapStretch
    ? null
    : orderedLandmarks[nextMilestoneStep % orderedLandmarks.length];
  const nextMilestoneNameBn = nextMilestoneId
    ? LANDMARK_LORE[nextMilestoneId].bengaliName
    : `${DISTRICT_ROUTE_META[hud.districtId].nameBn} জয়`;
  const remainingToNextMeters = Math.max(
    1,
    Math.round((Math.floor(hud.distance / ZONE_LEN) + 1) * ZONE_LEN - hud.distance),
  );
  const selectedDistrictMeta = DISTRICT_ROUTE_META[selectedDistrict];
  const hudDistrictMeta = DISTRICT_ROUTE_META[hud.districtId];
  const isMinimalHud =
    hud.cleanGameplay || settings.cleanGameplay || hud.minimalistHud || settings.minimalistHud;
  const lifetimeStats = hud.phase === 'gameover' ? loadLocalStats() : null;

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#050c10] select-none">
      {/* Isolated WebGL Mount Container */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full touch-none" />

      {/* TITLE SCREEN OVERLAY (Clean landing with Play, Select District, and Settings) */}
      {hud.phase === 'title' && (
        <>
          <div
            aria-hidden={titleView !== 'home'}
            className={`pointer-events-none absolute inset-0 z-20 flex flex-col justify-between overflow-y-auto px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none sm:p-12 lg:p-16 ${
              titleView === 'home'
                ? 'translate-x-0 opacity-100'
                : '-translate-x-6 opacity-0'
            }`}
          >
            {/* Atmospheric readability scrim keeping the 3D Neta runner open on the right */}
            <div
              aria-hidden="true"
              className={`pointer-events-none fixed inset-0 -z-10 ${
                settings.darkUi
                  ? 'bg-gradient-to-r from-[#04090d]/92 via-[#04090d]/48 to-transparent'
                  : 'bg-gradient-to-r from-slate-950/78 via-slate-950/32 to-transparent'
              }`}
            />

            {/* Minimal Unboxed Top Line */}
            <header className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-slate-300/90 tabular-nums sm:text-sm">
              <span className="font-bold text-emerald-400">
                {selectedDistrictMeta.fullNameBn}
              </span>
              <span className="opacity-35" aria-hidden="true">·</span>
              <span>সেরা স্কোর {localBest.toLocaleString()}</span>
              <span className="opacity-35" aria-hidden="true">·</span>
              <span className="font-bold text-amber-300">৳{walletCoins.toLocaleString()}</span>
            </header>

            {/* Left-Anchored Clean Title & 3 Primary Actions */}
            <div className="my-auto max-w-xl space-y-8 py-10">
              <div className="space-y-4">
                <p className="text-xs font-bold tracking-wide text-emerald-300 drop-shadow sm:text-sm">
                  {selectedDistrictMeta.routeSpanBn} · ১০টি ঐতিহ্যবাহী স্থান
                </p>
                <h1 className="font-display-bn text-5xl leading-[1.06] font-black tracking-tight text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)] [text-wrap:balance] sm:text-7xl">
                  নেতার <span className="text-amber-300">দৌড়</span>
                </h1>
                <p className="max-w-md text-sm leading-relaxed font-medium text-slate-200/90 drop-shadow sm:text-base">
                  চোর ধরুন, হাতে লাঠি তুলে নিন আর যানজট পেরিয়ে ছুটে চলুন {selectedDistrictMeta.nameBn}র পথে।
                </p>
              </div>

              {/* Strictly Play, Select District, Settings */}
              <div
                className={`flex max-w-sm flex-col gap-3.5 ${
                  titleView === 'home' ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <button
                  type="button"
                  onClick={() => startGame(selectedMode)}
                  className="inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-2xl bg-emerald-500 px-8 py-4 text-base font-black text-slate-950 shadow-[0_14px_34px_rgba(16,185,129,0.38)] transition hover:bg-emerald-400 active:scale-[0.98] whitespace-nowrap touch-manipulation"
                >
                  <Play className="h-5 w-5 fill-current" />
                  <span>দৌড় শুরু করুন</span>
                </button>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setTitleView('districts')}
                    className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold shadow-xl transition hover:border-emerald-400/60 whitespace-nowrap touch-manipulation ${surfacePanel}`}
                  >
                    <MapIcon className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>জেলা নির্বাচন</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveModal('settings')}
                    className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold shadow-xl transition hover:border-amber-400/60 whitespace-nowrap touch-manipulation ${surfacePanel}`}
                  >
                    <Settings className="h-4 w-4 shrink-0 text-amber-400" />
                    <span>সেটিংস</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Quiet Bottom Hint */}
            <div className="text-xs font-medium text-slate-300/75">
              A/D বা তীর/সোয়াইপ লেন · Space লাফ · S স্লাইড · Esc বিরতি
            </div>
          </div>

          <DistrictSelection
            open={titleView === 'districts' && !activeModal}
            selectedDistrict={selectedDistrict}
            selectedMode={selectedMode}
            walletCoins={walletCoins}
            darkUi={settings.darkUi}
            highContrast={settings.highContrast}
            onSelectDistrict={handleSelectDistrict}
            onSelectMode={setSelectedMode}
            onPlay={(mode, district, startDist = 0) => startGame(mode, district, startDist)}
            onClose={() => setTitleView('home')}
          />
        </>
      )}

      {/* IN-GAME HUD (All notifications pinned strictly to the VERY TOP edge; hidden during Photo Mode) */}
      {(hud.phase === 'playing' || hud.phase === 'paused') && !(hud.phase === 'paused' && photoMode) && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between px-2.5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.65rem,env(safe-area-inset-bottom))] sm:p-4">
          {/* Speed Boost Edge Motion-Blur Streaks Overlay (Power-Up Collected) */}
          {hud.phase === 'playing' && hud.speedBoostActive && !settings.reducedShake && (
            <div
              aria-hidden="true"
              className="speed-boost-lines pointer-events-none fixed inset-0 z-10 transition-opacity duration-150"
              style={{opacity: Math.min(0.95, 0.35 + hud.speedBoostIntensity * 0.65)}}
            />
          )}

          {/* High-Density Traffic Proximity Pulsing Warning Border */}
          {hud.phase === 'playing' && hud.trafficWarningActive && (
            <div
              aria-hidden="true"
              className="traffic-warn-border pointer-events-none fixed inset-0 z-10 border-[5px] border-rose-500/90 sm:border-[7px]"
            />
          )}

          {/* Subtle Landmark Gate Screen-Fade / Chromatic Pulse */}
          <div
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 z-10 transition-opacity duration-300 motion-reduce:transition-none ${
              zoneGatePulseActive
                ? 'opacity-100 shadow-[inset_0_0_110px_rgba(16,185,129,0.22),inset_4px_0_48px_rgba(244,63,94,0.16),inset_-4px_0_48px_rgba(34,211,238,0.16)]'
                : 'opacity-0'
            }`}
          />

          {/* Near-Miss Screen-Edge Color Flash */}
          <div
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 z-10 border-[6px] transition-opacity duration-200 ${
              nearMissFlashActive
                ? 'border-cyan-300/85 opacity-100 shadow-[inset_0_0_95px_rgba(34,211,238,0.45)]'
                : 'border-transparent opacity-0'
            }`}
          />

          {/* Top Row: Minimal Corner Telemetry Only — Zero Center Obstruction */}
          <div className="relative z-20 flex items-start justify-between gap-2">
            {/* Top-Left Compact Score & Distance (Minimalist hides speed, weather, landmark widgets) */}
            <div
              className={`rounded-2xl px-3 py-2 shadow-xl sm:px-3.5 sm:py-2.5 ${
                isMinimalHud
                  ? 'w-auto min-w-[7.5rem] shrink-0'
                  : 'w-[50vw] max-w-[13.5rem] min-w-0 shrink-0 sm:w-56 sm:max-w-none'
              } ${surfacePanel}`}
            >
              <div className="flex items-baseline justify-between gap-1.5">
                <span className="font-display-bn text-lg font-black tracking-tight tabular-nums sm:text-2xl">
                  {hud.score.toLocaleString()}
                </span>
                {!isMinimalHud && hud.multiplier > 1 && (
                  <span className="text-[11px] font-black text-amber-400 tabular-nums sm:text-xs">
                    ×{hud.multiplier}
                  </span>
                )}
              </div>

              <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] opacity-85 tabular-nums sm:text-xs">
                <span>{hud.distance} মি.</span>
                {!isMinimalHud && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{hud.speedKmh} কিমি/ঘ</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center">
                      {hud.timeOfDay === 'golden_hour' ? (
                        <Sunset className="h-3 w-3 text-amber-300" />
                      ) : hud.timeOfDay === 'night' ? (
                        <Moon className="h-3 w-3 text-cyan-300" />
                      ) : (
                        <Sun className="h-3 w-3 text-amber-300" />
                      )}
                    </span>
                    {hud.weather !== 'clear' && (
                      <span className="inline-flex items-center gap-0.5 text-cyan-300">
                        {hud.weather === 'storm' ? (
                          <CloudLightning className="h-3 w-3 text-amber-300" />
                        ) : hud.weather === 'rain' ? (
                          <CloudRain className="h-3 w-3" />
                        ) : (
                          <CloudFog className="h-3 w-3" />
                        )}
                      </span>
                    )}
                  </>
                )}
              </div>

              {!isMinimalHud && (
                <div className="mt-1.5 border-t border-white/10 pt-1.5">
                  <div className="flex items-center justify-between gap-1.5 text-[10px] font-bold sm:text-[11px]">
                    <span className="flex min-w-0 items-center gap-1 text-emerald-400">
                      <LandmarkUniqueIcon
                        landmark={hud.landmark}
                        className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                      />
                      <span className="truncate">{hud.landmark}</span>
                    </span>
                    {hud.gameMode === 'map_complete' && (
                      <span className="shrink-0 text-[10px] font-black text-amber-300 tabular-nums">
                        {mapPct}%
                      </span>
                    )}
                  </div>

                  <div className="mt-1 flex items-center gap-1.5">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/12">
                      <div
                        className={`h-full rounded-full transition-all duration-150 ${
                          hud.gameMode === 'map_complete' ? 'bg-amber-400' : 'bg-emerald-400'
                        }`}
                        style={{
                          width: `${Math.round(hud.landmarkProgress * 100)}%`,
                        }}
                      />
                    </div>
                    <div className="flex shrink-0 items-center gap-1 text-[10px] font-bold text-amber-300 tabular-nums">
                      {nextMilestoneId ? (
                        <LandmarkUniqueIcon
                          landmark={nextMilestoneId}
                          className="h-3 w-3 text-amber-300"
                        />
                      ) : (
                        <VictoryMilestoneIcon className="h-3 w-3 text-amber-300" />
                      )}
                      <span className="hidden sm:inline max-w-[4.2rem] truncate text-slate-200">
                        {nextMilestoneNameBn}
                      </span>
                      <span>{remainingToNextMeters}মি.</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Top-Right Compact Counters, Controls, Combo Meter & Challenge Chip */}
            <div className="flex min-w-0 shrink-0 flex-col items-end gap-1.5">
              <div className="pointer-events-auto flex items-center gap-1 sm:gap-1.5">
                {!isMinimalHud && (
                  <>
                    <div
                      className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold shadow-xl tabular-nums transition-transform duration-150 sm:gap-2 sm:px-3 sm:text-sm ${
                        nearMissFlashActive
                          ? 'scale-105 border border-cyan-300 bg-cyan-400 text-slate-950'
                          : surfacePanel
                      }`}
                    >
                      {hud.nearMissCombo > 0 && (
                        <>
                          <span className={nearMissFlashActive ? 'text-slate-950' : 'text-cyan-300'}>
                            ×{hud.nearMissCombo}
                          </span>
                          <span className="opacity-30" aria-hidden="true">|</span>
                        </>
                      )}
                      <span className={`hidden sm:inline ${nearMissFlashActive ? 'text-slate-950' : 'text-emerald-300'}`}>
                        চোর {hud.chorsCaught}
                      </span>
                      <span className="hidden opacity-30 sm:inline" aria-hidden="true">|</span>
                      <span className={nearMissFlashActive ? 'text-slate-950' : 'text-amber-400'}>
                        ৳{hud.coins}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUpdateSettings({...settings, nightMode: !settings.nightMode})}
                      aria-label="রাতের আলো"
                      className={`hidden h-10 w-10 items-center justify-center rounded-xl shadow-lg transition hover:scale-105 sm:flex ${surfacePanel}`}
                    >
                      {settings.nightMode ? <Moon className="h-4 w-4 text-cyan-400" /> : <Sun className="h-4 w-4 text-amber-400" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateSettings({...settings, muted: !settings.muted})}
                      aria-label="সাউন্ড"
                      className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-lg transition hover:scale-105 touch-manipulation ${surfacePanel}`}
                    >
                      {settings.muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-emerald-400" />}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => engineRef.current?.pauseRun()}
                  aria-label="বিরতি"
                  className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-lg transition hover:scale-105 touch-manipulation ${surfacePanel}`}
                >
                  <Pause className="h-4 w-4" />
                </button>
              </div>

              {/* Rapid Thief Capture Combo Meter with Heat Cooldown */}
              {!isMinimalHud && hud.phase === 'playing' && hud.chorCombo >= 2 && hud.chorComboHeat > 0 && (
                <div
                  aria-label={`চোর কম্বো ${hud.chorCombo}`}
                  className={`w-40 rounded-xl border px-2.5 py-1.5 shadow-xl sm:w-48 ${
                    hud.chorComboHeat > 0.45
                      ? 'combo-heat-glow border-orange-400/80 bg-[#230e06]/92'
                      : 'border-amber-400/55 bg-[#191206]/90'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5 text-[11px] font-black tabular-nums">
                    <span className="flex items-center gap-1 text-orange-300">
                      <Flame
                        className={`h-3.5 w-3.5 shrink-0 ${
                          hud.chorComboHeat > 0.45 ? 'text-rose-400' : 'text-amber-300'
                        }`}
                      />
                      <span>{hud.chorCombo}× চোর কম্বো</span>
                    </span>
                    <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                      ×{hud.chorComboMultiplier}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/15">
                    <div
                      className={`h-full rounded-full transition-[width] duration-75 ${
                        hud.chorComboHeat > 0.55
                          ? 'bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500'
                          : hud.chorComboHeat > 0.25
                            ? 'bg-gradient-to-r from-amber-300 to-orange-400'
                            : 'bg-amber-300/65'
                      }`}
                      style={{width: `${Math.round(hud.chorComboHeat * 100)}%`}}
                    />
                  </div>
                </div>
              )}

              {/* Compact Challenge Mode Timer Pill (Challenge mode only) */}
              {!isMinimalHud && hud.phase === 'playing' && hud.challengeModifier && (
                <div className="flex items-center gap-1.5 rounded-xl border border-cyan-400/55 bg-[#061824]/92 px-2.5 py-1 text-[11px] font-bold text-cyan-200 shadow-lg">
                  {hud.challengeModifier.icySlickActive ? (
                    <Snowflake className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                  ) : (
                    <Wind className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  )}
                  <span className="max-w-[7.5rem] truncate">{hud.challengeModifier.titleBn}</span>
                  <span className="font-mono text-cyan-300 tabular-nums">
                    {Math.ceil(hud.challengeModifier.remainingSec)}s
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex-1" />

          {/* Bottom Power-ups & Ergonomic Two-Thumb Mobile Touch Controls */}
          <div className="flex flex-col gap-2">
            {!isMinimalHud &&
              (hud.lathiRemaining > 0 ||
                hud.magnetRemaining > 0 ||
                hud.slowMoRemaining > 0 ||
                hud.speedBoostActive ||
                hud.hasShield) && (
              <div className="flex flex-wrap gap-2">
                {hud.speedBoostActive && (
                  <div className="flex items-center gap-1.5 rounded-xl border border-emerald-300/75 bg-emerald-950/92 px-3 py-1.5 text-xs font-black text-emerald-200 shadow-lg">
                    <Zap className="h-3.5 w-3.5 text-amber-300" />
                    গতি বুস্ট সক্রিয়!
                  </div>
                )}
                {hud.lathiRemaining > 0 && (
                  <div className="flex items-center gap-1.5 rounded-xl border border-emerald-400/65 bg-emerald-950/92 px-3 py-1.5 text-xs font-bold text-emerald-200 shadow-lg tabular-nums">
                    <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                    হাতে লাঠি {hud.lathiRemaining.toFixed(1)}s (২×)
                  </div>
                )}
                {hud.magnetRemaining > 0 && (
                  <div className="flex items-center gap-1.5 rounded-xl border border-cyan-400/60 bg-cyan-950/92 px-3 py-1.5 text-xs font-bold text-cyan-200 shadow-lg tabular-nums">
                    <Magnet className="h-3.5 w-3.5 text-cyan-400" />
                    চুম্বক {hud.magnetRemaining.toFixed(1)}s
                  </div>
                )}
                {hud.slowMoRemaining > 0 && (
                  <div className="flex items-center gap-1.5 rounded-xl border border-purple-400/60 bg-purple-950/92 px-3 py-1.5 text-xs font-bold text-purple-200 shadow-lg tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-purple-300" />
                    স্লো-মো {hud.slowMoRemaining.toFixed(1)}s
                  </div>
                )}
                {hud.hasShield && hud.lathiRemaining <= 0 && (
                  <div className="flex items-center gap-1.5 rounded-xl border border-emerald-400/60 bg-emerald-950/92 px-3 py-1.5 text-xs font-bold text-emerald-200 shadow-lg">
                    <Shield className="h-3.5 w-3.5 text-emerald-400" />
                    লাঠি বর্ম সক্রিয়
                  </div>
                )}
              </div>
            )}

            <div className="pointer-events-auto flex items-center justify-between gap-3 sm:hidden">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => engineRef.current?.inputLane(-1)}
                  aria-label="বামে যান"
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl active:scale-95 touch-manipulation ${surfacePanel}`}
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.inputLane(1)}
                  aria-label="ডানে যান"
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl active:scale-95 touch-manipulation ${surfacePanel}`}
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => engineRef.current?.inputSlide()}
                  aria-label="স্লাইড"
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl active:scale-95 touch-manipulation ${surfacePanel}`}
                >
                  <ChevronDown className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.inputJump()}
                  aria-label="লাফ দিন"
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl active:scale-95 touch-manipulation ${surfacePanel}`}
                >
                  <ChevronUp className="h-6 w-6" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PAUSE MODAL */}
      {hud.phase === 'paused' && !activeModal && !photoMode && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-5">
          <div className={`w-full max-w-sm rounded-3xl p-7 shadow-2xl ${surfacePanel}`}>
            <div className="text-xs font-bold text-emerald-400">{hud.landmark}</div>
            <h2 className="font-display-bn mt-1 text-2xl font-black">খেলা বিরতি</h2>
            <p className="mt-1.5 text-xs opacity-75 tabular-nums">
              স্কোর {hud.score.toLocaleString()} · {hud.distance} মিটার · চোর ধরা {hud.chorsCaught} জন
            </p>
            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => engineRef.current?.resumeRun()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-black text-slate-950 transition hover:bg-emerald-400"
              >
                <Play className="h-4 w-4 fill-current" />
                দৌড় চালিয়ে যান
              </button>
              <button
                type="button"
                onClick={enterPhotoMode}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/45 bg-amber-500/15 py-2.5 text-sm font-bold text-amber-300 transition hover:bg-amber-500/25"
              >
                <Camera className="h-4 w-4" />
                ফটো মোড (সিনেমাটিক ছবি তুলুন)
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModal('map')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 py-2.5 text-xs font-semibold hover:bg-emerald-500/15"
                >
                  <MapIcon className="h-3.5 w-3.5 text-emerald-400" />
                  মানচিত্র
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal('characters')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 py-2.5 text-xs font-semibold hover:bg-emerald-500/15"
                >
                  <Shirt className="h-3.5 w-3.5 text-amber-400" />
                  চরিত্র
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal('missions')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 py-2.5 text-xs font-semibold hover:bg-emerald-500/15"
                >
                  <Target className="h-3.5 w-3.5 text-emerald-400" />
                  মিশন
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal('achievements')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 py-2.5 text-xs font-semibold hover:bg-emerald-500/15"
                >
                  <Award className="h-3.5 w-3.5 text-amber-400" />
                  অর্জন
                </button>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal('highscores')}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/35 py-2.5 text-sm font-semibold hover:bg-amber-500/15"
              >
                <Trophy className="h-4 w-4 text-amber-400" />
                সেরা স্কোর (শীর্ষ ১০)
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('settings')}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/30 py-2.5 text-sm font-semibold hover:bg-emerald-500/15"
              >
                <Settings className="h-4 w-4" />
                গ্রাফিক্স, সাউন্ড ও হ্যাপটিক
              </button>
              <button
                type="button"
                onClick={() => {
                  exitPhotoMode();
                  setTitleView('home');
                  setNewsSnapshotUrl(null);
                  setNearMissFlashActive(false);
                  setZoneGatePulseActive(false);
                  setLastRunHighScoreRank(null);
                  prevNearMissRef.current = 0;
                  prevLandmarkGateRef.current = null;
                  engineRef.current?.returnToTitle();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-500/30 py-2.5 text-sm font-semibold hover:bg-slate-500/15"
              >
                মূল পর্দায় ফিরুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PHOTO MODE OVERLAY */}
      {hud.phase === 'paused' && photoMode && !activeModal && (
        <div className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between p-3 sm:p-5">
          {shutterFlash && <div className="pointer-events-none fixed inset-0 z-50 bg-white/80" />}

          <div className="flex items-start justify-end gap-2">
            {hidePhotoUi ? (
              <button
                type="button"
                onClick={() => setHidePhotoUi(false)}
                className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold shadow-lg whitespace-nowrap shrink-0 ${surfacePanel}`}
              >
                <Eye className="h-3.5 w-3.5 text-emerald-400" />
                নিয়ন্ত্রণ দেখান
              </button>
            ) : (
              capturedPreviewUrl && (
                <div className={`pointer-events-auto flex items-center gap-2.5 rounded-2xl p-2 shadow-2xl ${surfacePanel}`}>
                  <img
                    src={capturedPreviewUrl}
                    alt={`${hud.landmark} এলাকার স্ক্রিনশট`}
                    className="h-14 w-24 rounded-lg border border-emerald-400/40 object-cover"
                  />
                  <div className="pr-1 text-xs">
                    <div className="font-bold text-emerald-400">ছবি সংরক্ষিত হয়েছে!</div>
                    <a
                      href={capturedPreviewUrl}
                      download={`netar-dour-${hud.distance}m.png`}
                      className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 hover:underline"
                    >
                      <Download className="h-3 w-3" />
                      আবার ডাউনলোড
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCapturedPreviewUrl(null)}
                    aria-label="প্রিভিউ বন্ধ করুন"
                    className="self-start rounded-md p-0.5 opacity-70 hover:opacity-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )
            )}
          </div>

          <div className="flex-1" />

          {!hidePhotoUi && (
            <div className="flex justify-center">
              <div className={`pointer-events-auto flex w-full max-w-2xl flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 shadow-2xl ${surfacePanel}`}>
                <div className="flex items-center gap-2 text-xs font-extrabold text-amber-300 whitespace-nowrap shrink-0">
                  <Camera className="h-4 w-4 text-amber-400" />
                  <span>{hud.landmark}</span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <label className="flex items-center gap-2">
                    <span className="font-semibold opacity-80 whitespace-nowrap">ফোকাস</span>
                    <input
                      type="range"
                      min={4}
                      max={24}
                      step={0.5}
                      value={photoFocus}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setPhotoFocus(val);
                        engineRef.current?.updatePhotoDof(val, photoAperture);
                      }}
                      className="w-20 accent-emerald-400 sm:w-24"
                    />
                    <span className="w-8 text-right font-mono tabular-nums">{photoFocus.toFixed(1)}</span>
                  </label>

                  <label className="flex items-center gap-2">
                    <span className="font-semibold opacity-80 whitespace-nowrap">ব্লার</span>
                    <input
                      type="range"
                      min={0.0003}
                      max={0.0025}
                      step={0.0001}
                      value={photoAperture}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setPhotoAperture(val);
                        engineRef.current?.updatePhotoDof(photoFocus, val);
                      }}
                      className="w-20 accent-amber-400 sm:w-24"
                    />
                    <span className="w-8 text-right font-mono tabular-nums">
                      {(photoAperture * 1000).toFixed(1)}
                    </span>
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setHidePhotoUi(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-500/40 px-3 py-2 text-xs font-semibold hover:bg-slate-500/20 whitespace-nowrap shrink-0"
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    সব লুকান
                  </button>
                  <button
                    type="button"
                    onClick={handleCapturePhoto}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 whitespace-nowrap shrink-0"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    ছবি তুলুন
                  </button>
                  <button
                    type="button"
                    onClick={exitPhotoMode}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
                  >
                    ফিরে যান
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* GAME OVER / MAP VICTORY SUMMARY MODAL */}
      {hud.phase === 'gameover' && !activeModal && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4 sm:p-6">
          <div className={`max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-3xl p-6 shadow-2xl sm:p-8 ${surfacePanel}`}>
            {hud.mapCompleted ? (
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                  <Trophy className="h-4 w-4 text-amber-400" />
                  <span>{hudDistrictMeta.fullNameBn} মানচিত্র সম্পূর্ণ</span>
                </div>
                <h2 className="font-display-bn mt-1 text-2xl font-black text-amber-300 [text-wrap:balance]">
                  অভিনন্দন নেতা! ১০টি স্থান জয়!
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed opacity-85">
                  {hudDistrictMeta.victoryHeadlineBn} (+১,০০০ বোনাস স্কোর ও +৳১০০ পয়েন্ট)।
                </p>
              </div>
            ) : (
              <div>
                <div className="text-xs font-bold text-amber-400">
                  দৌড় সমাপ্ত · {hudDistrictMeta.nameBn} · {hud.landmark}
                </div>
                <h2 className="font-display-bn mt-1 text-2xl font-black">নেতার দৌড় সারসংক্ষেপ</h2>

                {!isMinimalHud && !hud.hideGameplayText && !settings.hideGameplayText && hud.crashBanter && (
                  <div className="mt-3 rounded-xl border border-rose-500/40 bg-rose-950/35 p-3.5">
                    <div className="text-sm font-bold text-white">
                      &ldquo;{hud.crashBanter.bangla}&rdquo;
                    </div>
                    <div className="mt-0.5 text-xs text-rose-200/80">
                      {hud.crashBanter.romanized}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 4-KPI Summary Strip (hairline separated) */}
            <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 text-center sm:grid-cols-4">
              <div className="bg-[#091319] p-3">
                <div className="text-lg font-black text-emerald-400 tabular-nums">
                  {hud.score.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-300">মোট স্কোর</div>
              </div>
              <div className="bg-[#091319] p-3">
                <div className="text-lg font-black text-white tabular-nums">{hud.distance} মি.</div>
                <div className="text-[11px] text-slate-300">দূরত্ব</div>
              </div>
              <div className="bg-[#091319] p-3">
                <div className="text-lg font-black text-cyan-300 tabular-nums">{hud.chorsCaught} জন</div>
                <div className="text-[11px] text-slate-300">চোর ধরা</div>
              </div>
              <div className="bg-[#091319] p-3">
                <div className="text-lg font-black text-amber-400 tabular-nums">৳{hud.coins}</div>
                <div className="text-[11px] text-slate-300">পয়েন্ট</div>
              </div>
            </div>

            {/* Post-Run "অসময় নিউজ" Downloadable Photocard */}
            <div className="mt-4">
              <AsomoyNewsPhotocard hud={hud} snapshotUrl={newsSnapshotUrl} />
            </div>

            {/* Post-Run Thief Capture Log */}
            <div className="mt-5 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-bold text-amber-300">চোর ধরার লগ</div>
                <div className="text-xs font-bold text-emerald-300 tabular-nums">
                  মোট {hud.chorsCaught} জন · +৳
                  {hud.chorLog.reduce((sum, entry) => sum + entry.pointsEarned, 0)}
                </div>
              </div>
              {hud.chorLog.length > 0 ? (
                <div className="mt-2.5 divide-y divide-white/10 rounded-xl border border-white/10 bg-black/20">
                  {hud.chorLog.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-2 px-3 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="h-3 w-3 shrink-0 rounded-sm border border-white/30"
                          style={{backgroundColor: entry.accentColor}}
                        />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold">{entry.nameBn}</div>
                          <div className="truncate text-[11px] opacity-75">
                            {entry.roleBn} · হাতে {entry.caughtHand}
                            {entry.caughtLathi > 0 ? ` · লাঠিতে ${entry.caughtLathi}` : ''}
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0 text-right tabular-nums">
                        <div className="text-xs font-black text-amber-300">
                          +৳{entry.pointsEarned}
                        </div>
                        <div className="text-[11px] text-cyan-300">{entry.totalCaught} জন</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs opacity-75">
                  এই দৌড়ে কোনো চোর ধরা পড়েনি — পরের দৌড়ে রাস্তার চোর ধরে পয়েন্ট বাড়ান।
                </p>
              )}
            </div>

            {/* Post-Run Collision Summary */}
            <div className="mt-5 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-sm font-bold text-rose-300">
                  <AlertTriangle className="h-4 w-4 text-rose-400" />
                  <span>সংঘর্ষ সারসংক্ষেপ</span>
                </div>
                <div className="text-xs font-bold text-slate-300 tabular-nums">
                  মোট সংঘর্ষ: {hud.collisionSummary.reduce((sum, item) => sum + item.count, 0)} বার
                </div>
              </div>
              {hud.collisionSummary.length > 0 ? (
                <div className="mt-2.5 divide-y divide-white/10 rounded-xl border border-white/10 bg-black/20">
                  {hud.collisionSummary.map((item) => {
                    const totalLifetime = lifetimeStats?.obstacleHits?.[item.kind] ?? item.count;
                    return (
                      <div
                        key={item.kind}
                        className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                      >
                        <span className="font-bold text-slate-100">{item.nameBn}</span>
                        <div className="flex items-center gap-3 tabular-nums">
                          <span className="font-black text-rose-300">{item.count} বার</span>
                          <span className="text-[11px] opacity-70">মোট: {totalLifetime}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-2 text-xs text-emerald-300">
                  কোনো বাধার সাথে ধাক্কা লাগেনি — দারুণ পরিচ্ছন্ন দৌড়!
                </p>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs">
              <span>
                ব্যক্তিগত সেরা: <strong className="tabular-nums">{localBest.toLocaleString()}</strong>
              </span>
              {lastRunHighScoreRank !== null ? (
                <span className="inline-flex items-center gap-1 font-bold text-amber-300 tabular-nums">
                  <Trophy className="h-3.5 w-3.5 text-amber-400" />
                  সেরা ১০ তালিকায় #{lastRunHighScoreRank} স্থান!
                </span>
              ) : (
                <span className="font-semibold text-emerald-400">এই ডিভাইসে সংরক্ষিত</span>
              )}
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => startGame(hud.gameMode, hud.districtId)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3.5 text-sm font-black text-slate-950 shadow-lg transition hover:bg-emerald-400 whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4" />
                  আবার খেলুন
                </button>
                <button
                  type="button"
                  onClick={handleShareAchievement}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-500/15 py-3.5 text-sm font-extrabold text-cyan-200 shadow-lg transition hover:bg-cyan-500/25 whitespace-nowrap"
                >
                  {shareFeedback !== 'idle' ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-300" />
                      {shareFeedback === 'shared' ? 'শেয়ার সম্পন্ন!' : 'ফলাফল কপি হয়েছে!'}
                    </>
                  ) : (
                    <>
                      <Share2 className="h-4 w-4 text-cyan-300" />
                      সাফল্য শেয়ার করুন
                    </>
                  )}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                <button
                  type="button"
                  onClick={() => setActiveModal('map')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-white/12 py-2.5 text-xs font-bold transition hover:bg-white/10 whitespace-nowrap"
                >
                  <MapIcon className="h-3.5 w-3.5 text-emerald-400" />
                  মানচিত্র
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal('characters')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-white/12 py-2.5 text-xs font-bold transition hover:bg-white/10 whitespace-nowrap"
                >
                  <Shirt className="h-3.5 w-3.5 text-amber-400" />
                  চরিত্র
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal('missions')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-white/12 py-2.5 text-xs font-bold transition hover:bg-white/10 whitespace-nowrap"
                >
                  <Target className="h-3.5 w-3.5 text-emerald-400" />
                  মিশন
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal('achievements')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-white/12 py-2.5 text-xs font-bold transition hover:bg-white/10 whitespace-nowrap"
                >
                  <Award className="h-3.5 w-3.5 text-amber-400" />
                  অর্জন
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal('highscores')}
                  className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/30 py-2.5 text-xs font-bold transition hover:bg-amber-500/15 whitespace-nowrap sm:col-span-1"
                >
                  <Trophy className="h-3.5 w-3.5 text-amber-400" />
                  সেরা স্কোর
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTitleView('home');
                  setNewsSnapshotUrl(null);
                  setNearMissFlashActive(false);
                  setZoneGatePulseActive(false);
                  setLastRunHighScoreRank(null);
                  prevNearMissRef.current = 0;
                  prevLandmarkGateRef.current = null;
                  engineRef.current?.returnToTitle();
                }}
                className="w-full py-1.5 text-xs font-semibold opacity-75 transition hover:opacity-100"
              >
                মূল পর্দায় ফিরে যান
              </button>
            </div>
          </div>
        </div>
      )}

      <GameModals
        activeTab={activeModal}
        onSelectTab={setActiveModal}
        onClose={() => {
          setActiveModal(null);
          setWalletCoins(getSpendableCoins());
        }}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        selectedDistrict={hud.phase === 'gameover' || hud.phase === 'paused' ? hud.districtId : selectedDistrict}
        onSelectDistrict={handleSelectDistrict}
        initialGameMode={hud.phase === 'gameover' || hud.phase === 'paused' ? hud.gameMode : selectedMode}
        liveGraphicsTier={hud.graphicsTier}
        onMissionsChanged={() => {
          setClaimableMissions(countClaimableMissions());
          setWalletCoins(getSpendableCoins());
        }}
        onCharacterChanged={(id) => {
          engineRef.current?.setCharacter(id);
          setWalletCoins(getSpendableCoins());
        }}
        onCustomizationChanged={(next) => {
          engineRef.current?.setCustomization(next);
          setWalletCoins(getSpendableCoins());
        }}
      />
    </div>
  );
}
