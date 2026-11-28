import type {DailyMission, DailyMissionsState, LandmarkId, RunProgressTick} from '../types/game';
import {LANDMARK_LORE} from './landmarkLore';

const MISSIONS_KEY = 'netar_dour_daily_missions_v2';
const BONUS_COINS_KEY = 'netar_dour_bonus_coins_v2';

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function createDailyMissionsForDate(dateKey: string): DailyMission[] {
  const rotatingPool: DailyMission[] = [
    {
      id: 'lathi_boosts_3',
      title: 'লাঠি চার্জ মাস্টার',
      description: '৩ বার লাঠি বুস্ট সংগ্রহ করে চোর পেটান',
      kind: 'sundari_boost',
      target: 3,
      progress: 0,
      rewardCoins: 150,
      claimed: false,
    },
    {
      id: 'weather_sprint_400',
      title: 'ঝড়-বৃষ্টি ও কুয়াশা জয়ী',
      description: 'বৃষ্টি, ঝড় বা কুয়াশার মধ্যে ৪০০ মিটার দৌড়ান',
      kind: 'weather_distance',
      target: 400,
      progress: 0,
      rewardCoins: 180,
      claimed: false,
    },
    {
      id: 'khalishpur_400',
      title: 'খালিশপুর শিপইয়ার্ড অভিযান',
      description: 'খালিশপুর শিপইয়ার্ড এলাকায় ৪০০ মিটার দৌড়ান',
      kind: 'distance_in_zone',
      targetZone: 'খালিশপুর শিপইয়ার্ড',
      target: 400,
      progress: 0,
      rewardCoins: 200,
      claimed: false,
    },
    {
      id: 'night_sundarbans_1',
      title: 'রাতের সুন্দরবন অভিযাত্রী',
      description: 'রাতের মোডে সুন্দরবন প্রান্তে পৌঁছান',
      kind: 'night_sundarbans',
      targetZone: 'সুন্দরবন',
      target: 1,
      progress: 0,
      rewardCoins: 250,
      claimed: false,
    },
  ];

  const dayNum = Number(dateKey.replace(/-/g, '')) || 1;
  const thirdMission = rotatingPool[dayNum % rotatingPool.length];

  return [
    {
      id: 'shibbari_chors_15',
      title: 'শিববাড়ি চোর ধরো',
      description: 'Shibbari এলাকায় ১৫ জন চোর ধরে পয়েন্ট নিন',
      kind: 'coins_in_zone',
      targetZone: 'Shibbari',
      target: 15,
      progress: 0,
      rewardCoins: 120,
      claimed: false,
    },
    {
      id: 'gollamari_distance_500',
      title: 'গল্লামারী ব্রিজ দৌড়',
      description: 'গল্লামারী ব্রিজ এলাকায় ৫০০ মিটার দৌড়ান',
      kind: 'distance_in_zone',
      targetZone: 'গল্লামারী ব্রিজ',
      target: 500,
      progress: 0,
      rewardCoins: 200,
      claimed: false,
    },
    thirdMission,
  ];
}

export function loadDailyMissions(): DailyMissionsState {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(MISSIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DailyMissionsState;
      const allZonesValid =
        Array.isArray(parsed?.missions) &&
        parsed.missions.every((m) => !m.targetZone || m.targetZone in LANDMARK_LORE);
      if (parsed && parsed.dateKey === today && allZonesValid && parsed.missions.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Reset on parse failure
  }
  const fresh: DailyMissionsState = {
    dateKey: today,
    missions: createDailyMissionsForDate(today),
  };
  saveDailyMissions(fresh);
  return fresh;
}

export function saveDailyMissions(state: DailyMissionsState) {
  try {
    localStorage.setItem(MISSIONS_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function applyRunTickToMissions(tick: RunProgressTick): {
  state: DailyMissionsState;
  newlyCompleted: DailyMission[];
} {
  const state = loadDailyMissions();
  const newlyCompleted: DailyMission[] = [];
  let changed = false;

  for (const m of state.missions) {
    if (m.progress >= m.target) continue;
    const prev = m.progress;

    if (m.kind === 'coins_in_zone' && m.targetZone === tick.landmark && tick.deltaCoins > 0) {
      m.progress = Math.min(m.target, m.progress + tick.deltaCoins);
    } else if (m.kind === 'distance_in_zone' && m.targetZone === tick.landmark && tick.deltaDistance > 0) {
      m.progress = Math.min(m.target, m.progress + tick.deltaDistance);
    } else if (m.kind === 'weather_distance' && tick.weather !== 'clear' && tick.deltaDistance > 0) {
      m.progress = Math.min(m.target, m.progress + tick.deltaDistance);
    } else if (
      m.kind === 'night_sundarbans' &&
      tick.timeOfDay === 'night' &&
      tick.landmark === 'সুন্দরবন'
    ) {
      m.progress = m.target;
    }

    if (m.progress !== prev) {
      changed = true;
      if (prev < m.target && m.progress >= m.target) {
        newlyCompleted.push({...m});
      }
    }
  }

  if (changed) saveDailyMissions(state);
  return {state, newlyCompleted};
}

export function recordLathiBoostMission(): {
  state: DailyMissionsState;
  newlyCompleted: DailyMission[];
} {
  const state = loadDailyMissions();
  const newlyCompleted: DailyMission[] = [];
  let changed = false;

  for (const m of state.missions) {
    if (m.kind === 'sundari_boost' && m.progress < m.target) {
      const prev = m.progress;
      m.progress = Math.min(m.target, m.progress + 1);
      changed = true;
      if (prev < m.target && m.progress >= m.target) {
        newlyCompleted.push({...m});
      }
    }
  }

  if (changed) saveDailyMissions(state);
  return {state, newlyCompleted};
}

export function recordLandmarkMission(landmark: LandmarkId, isNight: boolean): DailyMissionsState {
  const state = loadDailyMissions();
  let changed = false;
  for (const m of state.missions) {
    if (m.kind === 'night_sundarbans' && isNight && landmark === 'সুন্দরবন' && m.progress < m.target) {
      m.progress = m.target;
      changed = true;
    }
  }
  if (changed) saveDailyMissions(state);
  return state;
}

export function claimMissionReward(missionId: string): {
  state: DailyMissionsState;
  reward: number;
  totalBonusCoins: number;
} {
  const state = loadDailyMissions();
  let reward = 0;
  for (const m of state.missions) {
    if (m.id === missionId && m.progress >= m.target && !m.claimed) {
      m.claimed = true;
      reward = m.rewardCoins;
    }
  }
  if (reward > 0) {
    saveDailyMissions(state);
  }
  let totalBonus = getBonusCoins();
  if (reward > 0) {
    totalBonus += reward;
    try {
      localStorage.setItem(BONUS_COINS_KEY, String(totalBonus));
    } catch {
      // Ignore
    }
  }
  return {state, reward, totalBonusCoins: totalBonus};
}

export function getBonusCoins(): number {
  try {
    return Number(localStorage.getItem(BONUS_COINS_KEY) || '0') || 0;
  } catch {
    return 0;
  }
}

export function addBonusCoins(amount: number) {
  if (amount <= 0) return;
  try {
    localStorage.setItem(BONUS_COINS_KEY, String(getBonusCoins() + amount));
  } catch {
    // Ignore
  }
}

export function addAchievementBonusCoins(amount: number) {
  addBonusCoins(amount);
}
