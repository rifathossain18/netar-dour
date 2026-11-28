import type {AchievementDef, AchievementView} from '../types/game';
import {loadCharacterState} from './characters';
import {getDiscoveredLandmarks, ORDERED_LANDMARKS} from './landmarkLore';
import {addAchievementBonusCoins} from './missions';
import {loadLocalStats} from './offlineSync';

const ACHIEVEMENTS_KEY = 'netar_dour_achievements_v2';

export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  {
    id: 'khulna_starter_1km',
    title: 'নগর স্প্রিন্টার',
    bengaliTitle: '১ কিমি দৌড়',
    description: 'যেকোনো জেলার রাস্তায় মোট ১ কিমি (১,০০০ মিটার) দৌড় সম্পন্ন করুন।',
    target: 1000,
    rewardCoins: 100,
    accentColor: '#34d399',
  },
  {
    id: 'all_landmarks_10',
    title: 'পথ-পরিক্রমা',
    bengaliTitle: '১০ স্থান ভ্রমণ',
    description: 'মানচিত্রের ১০টি ঐতিহাসিক স্থান ভ্রমণ সম্পন্ন করুন।',
    target: ORDERED_LANDMARKS.length,
    rewardCoins: 500,
    accentColor: '#fbbf24',
  },
  {
    id: 'map_complete_1',
    title: 'জেলা বিজয়ী',
    bengaliTitle: 'মানচিত্র সম্পূর্ণ',
    description: 'মানচিত্র সম্পূর্ণ মোডে ২,২০০ মিটার অতিক্রম করে ১০টি স্থান জয় করুন।',
    target: 1,
    rewardCoins: 600,
    accentColor: '#22c55e',
  },
  {
    id: 'chor_hunter_100',
    title: 'জনতার রক্ষক',
    bengaliTitle: '১০০ চোর দমন',
    description: 'হাত বা লাঠি দিয়ে মোট ১০০ জন চোরকে ধরুন।',
    target: 100,
    rewardCoins: 350,
    accentColor: '#f43f5e',
  },
  {
    id: 'lathi_champion_25',
    title: 'লাঠি চার্জ চ্যাম্পিয়ন',
    bengaliTitle: '২৫ বার লাঠি বুস্ট',
    description: 'মোট ২৫ বার লাঠি বুস্ট সংগ্রহ করুন।',
    target: 25,
    rewardCoins: 350,
    accentColor: '#10b981',
  },
  {
    id: 'road_warrior_50km',
    title: '৫০ কিমি মহা-দৌড়বিদ',
    bengaliTitle: 'মহাসড়ক বীর',
    description: 'সব রান মিলিয়ে মোট ৫০ কিমি (৫০,০০০ মিটার) দৌড়ান।',
    target: 50000,
    rewardCoins: 1000,
    accentColor: '#f97316',
  },
  {
    id: 'coin_tycoon_10k',
    title: 'পয়েন্ট সম্রাট',
    bengaliTitle: '১০,০০০ কয়েন সংগ্রহ',
    description: 'সব দৌড় মিলিয়ে ১০,০০০ পয়েন্ট সংগ্রহ করুন।',
    target: 10000,
    rewardCoins: 800,
    accentColor: '#facc15',
  },
  {
    id: 'twilight_runner_10km',
    title: 'সন্ধ্যা ও রাত্রির দৌড়বিদ',
    bengaliTitle: 'গোধূলি ও রাত্রি স্প্রিন্ট',
    description: 'গোধূলি বেলা বা রাতের মোডে মোট ১০ কিমি দৌড়ান।',
    target: 10000,
    rewardCoins: 450,
    accentColor: '#38bdf8',
  },
  {
    id: 'squad_collector_4',
    title: 'দলপতি',
    bengaliTitle: 'সকল চরিত্র আনলক',
    description: 'খেলার সব ৪টি চরিত্র আনলক করুন।',
    target: 4,
    rewardCoins: 400,
    accentColor: '#c084fc',
  },
];

interface StoredUnlockMap {
  unlocked: Record<string, number>;
}

function loadUnlockMap(): StoredUnlockMap {
  try {
    const raw = localStorage.getItem(ACHIEVEMENTS_KEY);
    if (!raw) return {unlocked: {}};
    const parsed = JSON.parse(raw) as Partial<StoredUnlockMap>;
    return {unlocked: parsed.unlocked && typeof parsed.unlocked === 'object' ? parsed.unlocked : {}};
  } catch {
    return {unlocked: {}};
  }
}

function saveUnlockMap(map: StoredUnlockMap) {
  try {
    localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota errors
  }
}

function getProgressForDef(id: string): number {
  const stats = loadLocalStats();
  switch (id) {
    case 'khulna_starter_1km':
    case 'road_warrior_50km':
      return Math.floor(stats.totalDistance);
    case 'coin_tycoon_10k':
      return Math.floor(stats.totalCoins);
    case 'all_landmarks_10':
      return Math.max(
        getDiscoveredLandmarks('khulna').length,
        getDiscoveredLandmarks('dhaka').length,
        getDiscoveredLandmarks('sylhet').length,
        getDiscoveredLandmarks('rajshahi').length,
        getDiscoveredLandmarks('jashore').length,
        getDiscoveredLandmarks('natore').length,
        getDiscoveredLandmarks('satkhira').length,
        getDiscoveredLandmarks('bagerhat').length,
      );
    case 'map_complete_1':
      return stats.totalMapCompletions;
    case 'chor_hunter_100':
      return stats.totalChorsCaught;
    case 'lathi_champion_25':
      return stats.totalLathiBoosts;
    case 'twilight_runner_10km':
      return Math.floor(stats.totalNightOrGoldenDistance);
    case 'squad_collector_4':
      return loadCharacterState().unlocked.length;
    default:
      return 0;
  }
}

export function evaluateAchievements(): {
  achievements: AchievementView[];
  newlyUnlocked: AchievementView[];
} {
  const stored = loadUnlockMap();
  const newlyUnlocked: AchievementView[] = [];
  let changed = false;

  const achievements: AchievementView[] = ACHIEVEMENT_DEFS.map((def) => {
    const rawProgress = getProgressForDef(def.id);
    const progress = Math.min(def.target, Math.max(0, rawProgress));
    const alreadyUnlockedAt = stored.unlocked[def.id];
    const isNowUnlocked = Boolean(alreadyUnlockedAt) || progress >= def.target;

    let unlockedAt = alreadyUnlockedAt;
    if (isNowUnlocked && !alreadyUnlockedAt) {
      unlockedAt = Date.now();
      stored.unlocked[def.id] = unlockedAt;
      addAchievementBonusCoins(def.rewardCoins);
      changed = true;
      const item: AchievementView = {...def, progress: def.target, unlocked: true, unlockedAt};
      newlyUnlocked.push(item);
      return item;
    }

    return {
      ...def,
      progress: isNowUnlocked ? def.target : progress,
      unlocked: isNowUnlocked,
      unlockedAt,
    };
  });

  if (changed) {
    saveUnlockMap(stored);
  }

  return {achievements, newlyUnlocked};
}
