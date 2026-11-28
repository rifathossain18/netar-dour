import type {
  DistrictId,
  GameMode,
  HighScoreEntry,
  LandmarkId,
  ObstacleHitSummary,
  ObstacleKind,
  PlayerSettings,
  RunnerCharacterId,
} from '../types/game';
import {DISTRICT_ROUTE_META, LANDMARK_LORE} from './landmarkLore';

const SETTINGS_KEY = 'netar_dour_settings_v2';
const LOCAL_STATS_KEY = 'netar_dour_local_stats_v2';
const HIGH_SCORES_KEY = 'netar_dour_high_scores_v1';
const MAX_SCORES_PER_BUCKET = 10;

export const DEFAULT_SETTINGS: PlayerSettings = {
  nightMode: false,
  darkUi: true,
  highContrast: false,
  reducedShake: false,
  lowEndMode: false,
  graphicsQuality: 'auto',
  graphicsProfile: 'balanced',
  muted: false,
  musicEnabled: true,
  dailyReminderEnabled: false,
  reminderHour: 19,
  showTutorial: true,
  hapticsEnabled: true,
  minimalistHud: false,
  hideGameplayText: false,
  cleanGameplay: false,
};

/**
 * Global state flag controlling suppression of non-essential gameplay text,
 * callouts, and banter during runs or high-speed segments.
 */
export let hideGameplayText = false;

export function getGlobalHideGameplayText(): boolean {
  return hideGameplayText;
}

export function setGlobalHideGameplayText(value: boolean): void {
  hideGameplayText = value;
}

export interface LocalStats {
  bestScore: number;
  bestDistance: number;
  totalDistance: number;
  totalCoins: number;
  totalChorsCaught: number;
  totalRuns: number;
  totalLathiBoosts: number;
  totalMapCompletions: number;
  totalNightOrGoldenDistance: number;
  totalWeatherDistance: number;
  maxLandmark: LandmarkId;
  lastLandmarkByDistrict: Partial<Record<DistrictId, LandmarkId>>;
  obstacleHits: Partial<Record<ObstacleKind, number>>;
}

const DEFAULT_LOCAL_STATS: LocalStats = {
  bestScore: 0,
  bestDistance: 0,
  totalDistance: 0,
  totalCoins: 0,
  totalChorsCaught: 0,
  totalRuns: 0,
  totalLathiBoosts: 0,
  totalMapCompletions: 0,
  totalNightOrGoldenDistance: 0,
  totalWeatherDistance: 0,
  maxLandmark: 'Shibbari',
  lastLandmarkByDistrict: {},
  obstacleHits: {},
};

export function loadSettings(): PlayerSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      setGlobalHideGameplayText(false);
      return {...DEFAULT_SETTINGS};
    }
    const parsed = JSON.parse(raw) as Partial<PlayerSettings>;
    const merged: PlayerSettings = {...DEFAULT_SETTINGS, ...parsed};
    const validQuality =
      parsed.graphicsQuality === 'auto' ||
      parsed.graphicsQuality === 'low' ||
      parsed.graphicsQuality === 'medium' ||
      parsed.graphicsQuality === 'high';
    if (!validQuality) {
      merged.graphicsQuality = parsed.lowEndMode ? 'low' : 'auto';
    }
    const validProfile =
      parsed.graphicsProfile === 'performance' ||
      parsed.graphicsProfile === 'balanced' ||
      parsed.graphicsProfile === 'fidelity';
    if (!validProfile) {
      merged.graphicsProfile =
        merged.graphicsQuality === 'low'
          ? 'performance'
          : merged.graphicsQuality === 'high'
            ? 'fidelity'
            : 'balanced';
    }
    setGlobalHideGameplayText(Boolean(merged.hideGameplayText || merged.cleanGameplay));
    return merged;
  } catch {
    setGlobalHideGameplayText(false);
    return {...DEFAULT_SETTINGS};
  }
}

export function saveSettings(settings: PlayerSettings) {
  setGlobalHideGameplayText(Boolean(settings.hideGameplayText || settings.cleanGameplay));
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalStats(): LocalStats {
  try {
    const raw = localStorage.getItem(LOCAL_STATS_KEY);
    if (!raw) return {...DEFAULT_LOCAL_STATS, lastLandmarkByDistrict: {}, obstacleHits: {}};
    const parsed = JSON.parse(raw) as Partial<LocalStats>;
    const merged: LocalStats = {
      ...DEFAULT_LOCAL_STATS,
      ...parsed,
      lastLandmarkByDistrict:
        parsed.lastLandmarkByDistrict && typeof parsed.lastLandmarkByDistrict === 'object'
          ? {...parsed.lastLandmarkByDistrict}
          : {},
      obstacleHits:
        parsed.obstacleHits && typeof parsed.obstacleHits === 'object'
          ? {...parsed.obstacleHits}
          : {},
    };
    if (!(merged.maxLandmark in LANDMARK_LORE)) {
      merged.maxLandmark = 'Shibbari';
    }
    return merged;
  } catch {
    return {...DEFAULT_LOCAL_STATS, lastLandmarkByDistrict: {}, obstacleHits: {}};
  }
}

function writeLocalStats(stats: LocalStats) {
  try {
    localStorage.setItem(LOCAL_STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage errors
  }
}

export function recordDistrictLastLandmark(districtId: DistrictId, landmark: LandmarkId): LocalStats {
  const stats = loadLocalStats();
  stats.lastLandmarkByDistrict = {
    ...stats.lastLandmarkByDistrict,
    [districtId]: landmark,
  };
  writeLocalStats(stats);
  return stats;
}

export function getDistrictLastLandmark(districtId: DistrictId): LandmarkId {
  const stats = loadLocalStats();
  const saved = stats.lastLandmarkByDistrict?.[districtId];
  if (saved && saved in LANDMARK_LORE && LANDMARK_LORE[saved].districtId === districtId) {
    return saved;
  }
  return DISTRICT_ROUTE_META[districtId].startLandmark;
}

export function saveLocalRun(run: {
  districtId?: DistrictId;
  score: number;
  distance: number;
  coins: number;
  chorsCaught: number;
  mapCompleted: boolean;
  maxLandmark: LandmarkId;
  collisionSummary?: ObstacleHitSummary[];
}): LocalStats {
  const stats = loadLocalStats();
  stats.totalRuns += 1;
  stats.totalCoins += run.coins;
  stats.totalChorsCaught += run.chorsCaught;
  stats.totalDistance += run.distance;
  if (run.mapCompleted) {
    stats.totalMapCompletions += 1;
  }
  if (run.score > stats.bestScore) stats.bestScore = run.score;
  if (run.distance > stats.bestDistance) {
    stats.bestDistance = run.distance;
    stats.maxLandmark = run.maxLandmark;
  }
  const targetDistrict = run.districtId ?? LANDMARK_LORE[run.maxLandmark]?.districtId;
  if (targetDistrict) {
    stats.lastLandmarkByDistrict = {
      ...stats.lastLandmarkByDistrict,
      [targetDistrict]: run.maxLandmark,
    };
  }
  if (run.collisionSummary && run.collisionSummary.length > 0) {
    const nextHits = {...stats.obstacleHits};
    for (const item of run.collisionSummary) {
      nextHits[item.kind] = (nextHits[item.kind] ?? 0) + item.count;
    }
    stats.obstacleHits = nextHits;
  }
  writeLocalStats(stats);
  return stats;
}

export function recordLifetimeTick(params: {
  deltaDistance: number;
  isNightOrGolden: boolean;
  isWeatherActive: boolean;
}): LocalStats {
  const stats = loadLocalStats();
  if (params.isNightOrGolden) {
    stats.totalNightOrGoldenDistance += params.deltaDistance;
  }
  if (params.isWeatherActive) {
    stats.totalWeatherDistance += params.deltaDistance;
  }
  writeLocalStats(stats);
  return stats;
}

export function recordLifetimeLathiBoost(): LocalStats {
  const stats = loadLocalStats();
  stats.totalLathiBoosts += 1;
  writeLocalStats(stats);
  return stats;
}

function getHighScoreBucketKey(districtId: DistrictId, gameMode: GameMode): string {
  return `${districtId}::${gameMode}`;
}

export type HighScoreBuckets = Record<string, HighScoreEntry[]>;

function isValidMode(mode: unknown): mode is GameMode {
  return mode === 'endless' || mode === 'map_complete' || mode === 'challenge';
}

function sortHighScores(entries: HighScoreEntry[]): HighScoreEntry[] {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.distance !== a.distance) return b.distance - a.distance;
    return b.timestamp - a.timestamp;
  });
}

export function loadHighScoresMap(): HighScoreBuckets {
  try {
    const raw = localStorage.getItem(HIGH_SCORES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};

    const clean: HighScoreBuckets = {};
    for (const [key, list] of Object.entries(parsed)) {
      if (!Array.isArray(list)) continue;
      const validEntries = list.filter((item): item is HighScoreEntry => {
        if (!item || typeof item !== 'object') return false;
        const e = item as Partial<HighScoreEntry>;
        return (
          typeof e.id === 'string' &&
          typeof e.districtId === 'string' &&
          e.districtId in DISTRICT_ROUTE_META &&
          isValidMode(e.gameMode) &&
          typeof e.score === 'number' &&
          typeof e.distance === 'number' &&
          typeof e.timestamp === 'number'
        );
      });
      if (validEntries.length > 0) {
        clean[key] = sortHighScores(validEntries).slice(0, MAX_SCORES_PER_BUCKET);
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function writeHighScoresMap(buckets: HighScoreBuckets): void {
  try {
    localStorage.setItem(HIGH_SCORES_KEY, JSON.stringify(buckets));
  } catch {
    // Ignore storage quota errors
  }
}

export function getHighScoresFor(districtId: DistrictId, gameMode: GameMode): HighScoreEntry[] {
  const buckets = loadHighScoresMap();
  return buckets[getHighScoreBucketKey(districtId, gameMode)] ?? [];
}

export function recordHighScoreRun(run: {
  districtId: DistrictId;
  gameMode: GameMode;
  characterId: RunnerCharacterId;
  score: number;
  distance: number;
  coins: number;
  chorsCaught: number;
  maxLandmark: LandmarkId;
  mapCompleted: boolean;
}): {entries: HighScoreEntry[]; rank: number | null} {
  const key = getHighScoreBucketKey(run.districtId, run.gameMode);
  const buckets = loadHighScoresMap();
  const existing = buckets[key] ?? [];

  if (run.score <= 0 && run.distance <= 0) {
    return {entries: existing, rank: null};
  }

  const entry: HighScoreEntry = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    districtId: run.districtId,
    gameMode: run.gameMode,
    characterId: run.characterId,
    score: Math.max(0, Math.round(run.score)),
    distance: Math.max(0, Math.round(run.distance)),
    coins: Math.max(0, Math.round(run.coins)),
    chorsCaught: Math.max(0, Math.round(run.chorsCaught)),
    maxLandmark: run.maxLandmark,
    mapCompleted: Boolean(run.mapCompleted),
    timestamp: Date.now(),
  };

  const sorted = sortHighScores([...existing, entry]).slice(0, MAX_SCORES_PER_BUCKET);
  buckets[key] = sorted;
  writeHighScoresMap(buckets);

  const idx = sorted.findIndex((item) => item.id === entry.id);
  return {
    entries: sorted,
    rank: idx >= 0 ? idx + 1 : null,
  };
}

