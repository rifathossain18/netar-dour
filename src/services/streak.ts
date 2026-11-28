import type {DailyRewardStatus, DailyRewardTier, DailyStreakState} from '../types/game';
import {addBonusCoins} from './missions';

const STREAK_STORAGE_KEY = 'khulna_rush_daily_streak_v1';

export const DAILY_REWARD_SCHEDULE = [50, 75, 110, 150, 210, 285, 400] as const;

const DEFAULT_STREAK: DailyStreakState = {
  currentStreak: 0,
  longestStreak: 0,
  lastPlayedDateKey: null,
  lastRewardCoins: 0,
  totalStreakBonus: 0,
};

export function getLocalDateKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function getYesterdayDateKey(date = new Date()): string {
  const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getLocalDateKey(prev);
}

export function computeStreakBonus(streakDay: number): number {
  const day = Math.max(1, Math.floor(streakDay));
  if (day <= DAILY_REWARD_SCHEDULE.length) {
    return DAILY_REWARD_SCHEDULE[day - 1];
  }
  return Math.min(550, 400 + (day - 7) * 25);
}

function saveStreakState(state: DailyStreakState) {
  try {
    localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadStreakState(): DailyStreakState {
  const today = getLocalDateKey();
  const yesterday = getYesterdayDateKey();

  try {
    const raw = localStorage.getItem(STREAK_STORAGE_KEY);
    if (!raw) return {...DEFAULT_STREAK};
    const parsed = JSON.parse(raw) as Partial<DailyStreakState>;
    const lastKey = typeof parsed.lastPlayedDateKey === 'string' ? parsed.lastPlayedDateKey : null;
    const storedStreak = Math.max(0, Number(parsed.currentStreak) || 0);
    const longestStreak = Math.max(storedStreak, Number(parsed.longestStreak) || 0);

    // If the player missed yesterday and hasn't claimed/played today, active streak resets to 0
    const isActive = lastKey === today || lastKey === yesterday;
    return {
      currentStreak: isActive ? storedStreak : 0,
      longestStreak,
      lastPlayedDateKey: lastKey,
      lastRewardCoins: Math.max(0, Number(parsed.lastRewardCoins) || 0),
      totalStreakBonus: Math.max(0, Number(parsed.totalStreakBonus) || 0),
    };
  } catch {
    return {...DEFAULT_STREAK};
  }
}

export function isDailyStreakClaimedToday(state = loadStreakState()): boolean {
  return state.lastPlayedDateKey === getLocalDateKey();
}

export function getUpcomingStreakBonus(state = loadStreakState()): number {
  const nextDay = isDailyStreakClaimedToday(state)
    ? Math.max(1, state.currentStreak)
    : state.currentStreak + 1;
  return computeStreakBonus(nextDay);
}

export function getDailyRewardStatus(): DailyRewardStatus {
  const state = loadStreakState();
  const claimedToday = isDailyStreakClaimedToday(state);
  const activeDayNumber = claimedToday
    ? Math.max(1, state.currentStreak)
    : state.currentStreak + 1;
  const maxShownDay = Math.max(7, activeDayNumber);
  const startDay = maxShownDay - 6;

  const tiers: DailyRewardTier[] = [];
  for (let d = startDay; d <= maxShownDay; d++) {
    let status: DailyRewardTier['status'];
    if (claimedToday) {
      status = d <= activeDayNumber ? 'claimed' : 'locked';
    } else if (d < activeDayNumber) {
      status = 'claimed';
    } else if (d === activeDayNumber) {
      status = 'claimable';
    } else {
      status = 'locked';
    }
    tiers.push({
      day: d,
      labelBn: `দিন ${d}`,
      coins: computeStreakBonus(d),
      status,
    });
  }

  return {
    state,
    claimedToday,
    activeDayNumber,
    todayRewardCoins: computeStreakBonus(activeDayNumber),
    nextDayRewardCoins: computeStreakBonus(activeDayNumber + 1),
    tiers,
  };
}

export function recordDailyStreakPlay(): {
  state: DailyStreakState;
  awardedCoins: number;
  isNewDay: boolean;
} {
  const today = getLocalDateKey();
  const yesterday = getYesterdayDateKey();
  const current = loadStreakState();

  if (current.lastPlayedDateKey === today) {
    return {state: current, awardedCoins: 0, isNewDay: false};
  }

  const nextStreak =
    current.lastPlayedDateKey === yesterday ? current.currentStreak + 1 : 1;
  const awardedCoins = computeStreakBonus(nextStreak);

  addBonusCoins(awardedCoins);

  const nextState: DailyStreakState = {
    currentStreak: nextStreak,
    longestStreak: Math.max(current.longestStreak, nextStreak),
    lastPlayedDateKey: today,
    lastRewardCoins: awardedCoins,
    totalStreakBonus: current.totalStreakBonus + awardedCoins,
  };
  saveStreakState(nextState);

  return {state: nextState, awardedCoins, isNewDay: true};
}

export function claimDailyStreakReward(): {
  status: DailyRewardStatus;
  awardedCoins: number;
  claimedNow: boolean;
} {
  const res = recordDailyStreakPlay();
  return {
    status: getDailyRewardStatus(),
    awardedCoins: res.awardedCoins,
    claimedNow: res.isNewDay && res.awardedCoins > 0,
  };
}
