export type DistrictId =
  | 'khulna'
  | 'dhaka'
  | 'sylhet'
  | 'rajshahi'
  | 'jashore'
  | 'natore'
  | 'satkhira'
  | 'bagerhat';

export type KhulnaLandmarkId =
  | 'Shibbari'
  | 'ময়লাপোতা'
  | 'গল্লামারী ব্রিজ'
  | 'খুলনা বিশ্ববিদ্যালয়'
  | 'সোনাডাঙ্গা'
  | 'জেলখানা ফেরিঘাট'
  | 'খালিশপুর শিপইয়ার্ড'
  | 'Kuet campus'
  | 'ষাট গম্বুজ মসজিদ'
  | 'সুন্দরবন';

export type DhakaLandmarkId =
  | 'সদরঘাট'
  | 'গুলিস্তান'
  | 'মতিঝিল'
  | 'ঢাকা বিশ্ববিদ্যালয়'
  | 'ফার্মগেট'
  | 'সংসদ ভবন'
  | 'হাতিরঝিল'
  | 'মিরপুর ১০'
  | 'উত্তরা দিয়াবাড়ি'
  | 'জাতীয় স্মৃতিসৌধ';

export type SylhetLandmarkId =
  | 'ক্বীন ব্রিজ'
  | 'আলী আমজাদের ঘড়িঘর'
  | 'দরগাহ গেট'
  | 'চৌহাট্টা'
  | 'মালনীছড়া চা বাগান'
  | 'লাক্কাতুরা'
  | 'শাহজালাল বিশ্ববিদ্যালয়'
  | 'রাতারগুল জলারবন'
  | 'ভোলাগঞ্জ সাদা পাথর'
  | 'জাফলং';

export type RajshahiLandmarkId =
  | 'সাহেব বাজার'
  | 'তালাইমারী'
  | 'রাজশাহী বিশ্ববিদ্যালয়'
  | 'বরেন্দ্র জাদুঘর'
  | 'টি বাঁধ'
  | 'রেশম পল্লী'
  | 'কামারুজ্জামান চত্বর'
  | 'পুঠিয়া রাজবাড়ী'
  | 'বাঘা মসজিদ'
  | 'চারঘাট আমবাগান';

export type JashoreLandmarkId =
  | 'দড়াটানা মোড়'
  | 'কালেক্টরেট পার্ক'
  | 'মাইকেল মধুসূদন কলেজ'
  | 'যশোর রোড'
  | 'চাঁচড়া শিবমন্দির'
  | 'খাজুরা খেজুর বন'
  | 'ভবদহ বিল'
  | 'গদখালী ফুলের বাজার'
  | 'সাগরদাঁড়ি'
  | 'বেনাপোল স্থলবন্দর';

export type NatoreLandmarkId =
  | 'মাদ্রাসা মোড়'
  | 'কানাইখালী'
  | 'রানী ভবানী রাজবাড়ী'
  | 'উত্তরা গণভবন'
  | 'নারদ নদ'
  | 'বনপাড়া মোড়'
  | 'লালপুর গ্রিন ভ্যালি'
  | 'হালতি বিল'
  | 'গুরুদাসপুর'
  | 'চলনবিল';

export type SatkhiraLandmarkId =
  | 'পলাশপোল'
  | 'সাতক্ষীরা সরকারি কলেজ'
  | 'প্রাণসায়র খাল'
  | 'তালা আমবাগান'
  | 'মোজাফফর গার্ডেন'
  | 'দেবহাটা চিংড়ি ঘের'
  | 'কালীগঞ্জ'
  | 'শ্যামনগর জমিদার বাড়ি'
  | 'বুড়িগোয়ালিনী'
  | 'মুন্সীগঞ্জ সুন্দরবন';

export type BagerhatLandmarkId =
  | 'বাগেরহাট সদর'
  | 'ভৈরব নদ ঘাট'
  | 'খান জাহান আলী মাজার'
  | 'ষাট গম্বুজ বাগেরহাট'
  | 'সিঙ্গাইর ও বিবি বেগনী মসজিদ'
  | 'রামপাল ও দড়াটানা সেতু'
  | 'মোংলা বন্দর'
  | 'বাগেরহাট চিংড়ি পল্লী'
  | 'পশুর নদী ও কটকা'
  | 'শরণখোলা সুন্দরবন';

export type LandmarkId =
  | KhulnaLandmarkId
  | DhakaLandmarkId
  | SylhetLandmarkId
  | RajshahiLandmarkId
  | JashoreLandmarkId
  | NatoreLandmarkId
  | SatkhiraLandmarkId
  | BagerhatLandmarkId;

export type RoadHazardKind = 'pothole' | 'waterlogging' | 'bridge_slip' | 'road_work';

export interface RoadHazardAlert {
  id: string;
  kind: RoadHazardKind;
  headlineBn: string;
  detailBn: string;
  severity: 'caution' | 'danger';
  landmark: LandmarkId;
  distance: number;
}

export type GameMode = 'endless' | 'map_complete' | 'challenge';

export type GlobalChallengeEffectId =
  | 'crosswind_right'
  | 'icy_slick'
  | 'crosswind_left'
  | 'gale_headwind'
  | 'monsoon_surge';

export interface ChallengeModifierState {
  id: GlobalChallengeEffectId;
  titleBn: string;
  instructionBn: string;
  windForceX: number;
  icySlickActive: boolean;
  speedScale: number;
  remainingSec: number;
  cycleIndex: number;
}

export interface CrashDetails {
  obstacleKind: ObstacleKind;
  obstacleNameBn: string;
  causeSummaryBn: string;
  tipBn: string;
  speedKmh: number;
  weatherLabelBn: string;
}

export type RunnerCharacterId =
  | 'khulna_sprinter'
  | 'rickshaw_puller'
  | 'sundarbans_ranger'
  | 'local_student';

export type RunnerOutfitId =
  | 'classic'
  | 'emerald_desh'
  | 'gold_jubilee'
  | 'crimson_march'
  | 'royal_indigo';

export type RunnerAccessoryId =
  | 'sunglasses'
  | 'gamcha_scarf'
  | 'golden_watch'
  | 'victory_headband'
  | 'ranger_hat';

export interface RunnerCustomizationState {
  outfitId: RunnerOutfitId;
  enabledAccessories: RunnerAccessoryId[];
}

export interface ObstacleHitSummary {
  kind: ObstacleKind;
  nameBn: string;
  count: number;
}

export type TimeOfDayPhase = 'day' | 'golden_hour' | 'night';

export interface LandmarkLoreInfo {
  id: LandmarkId;
  districtId: DistrictId;
  order: number;
  unlockDistance: number;
  bengaliName: string;
  subtitle: string;
  snippet: string;
  highlights: string[];
}

export type WeatherKind = 'clear' | 'rain' | 'fog' | 'storm';

export type ClimateAuraKind =
  | 'monsoon_drizzle'
  | 'bazaar_humid'
  | 'river_mist'
  | 'campus_breeze'
  | 'industrial_haze'
  | 'heritage_warmth'
  | 'tropical_heat_wave';

export type ObstacleKind =
  | 'rickshaw'
  | 'auto_rickshaw'
  | 'easybike'
  | 'bus'
  | 'truck'
  | 'car'
  | 'barricade'
  | 'gate'
  | 'branch'
  | 'tide_surge'
  | 'monkey';

export interface DailyStreakState {
  currentStreak: number;
  longestStreak: number;
  lastPlayedDateKey: string | null;
  lastRewardCoins: number;
  totalStreakBonus: number;
}

export interface DailyRewardTier {
  day: number;
  labelBn: string;
  coins: number;
  status: 'claimed' | 'claimable' | 'locked';
}

export interface DailyRewardStatus {
  state: DailyStreakState;
  claimedToday: boolean;
  activeDayNumber: number;
  todayRewardCoins: number;
  nextDayRewardCoins: number;
  tiers: DailyRewardTier[];
}

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type ChorTypeId = 'pocketmar' | 'bazaar_chor' | 'chintakari' | 'ghatkhor';

export interface ChorCaptureEntry {
  id: ChorTypeId;
  nameBn: string;
  roleBn: string;
  accentColor: string;
  caughtHand: number;
  caughtLathi: number;
  totalCaught: number;
  pointsEarned: number;
}

export interface GameHudState {
  phase: GamePhase;
  districtId: DistrictId;
  gameMode: GameMode;
  characterId: RunnerCharacterId;
  score: number;
  distance: number;
  mapTargetDistance: number;
  mapCompleted: boolean;
  coins: number;
  chorsCaught: number;
  chorLog: ChorCaptureEntry[];
  multiplier: number;
  speedKmh: number;
  landmark: LandmarkId;
  landmarkProgress: number; // 0..1 within current zone
  weather: WeatherKind;
  weatherSpeedFactor: number;
  weatherIntensityPct: number;
  climateAura: ClimateAuraKind;
  climateLabelBn: string;
  challengeModifier: ChallengeModifierState | null;
  roadHazard: RoadHazardAlert | null;
  timeOfDay: TimeOfDayPhase;
  lathiRemaining: number; // seconds
  magnetRemaining: number; // seconds
  slowMoRemaining: number; // seconds
  hasShield: boolean;
  speedBoostActive: boolean;
  speedBoostIntensity: number; // 0..1
  trafficDensityPct: number; // 0..100 live landmark traffic density
  trafficDensityLabelBn: string;
  trafficWarningActive: boolean;
  trafficWarningLevel: number; // 0 (safe) .. 1 (imminent high-density vehicle danger)
  nearMissCombo: number;
  chorCombo: number;
  chorComboHeat: number; // 0..1 cooling down meter
  chorComboMultiplier: number;
  calloutText: string | null;
  collisionSummary: ObstacleHitSummary[];
  crashBanter: {bangla: string; romanized: string; obstacle: string} | null;
  crashDetails: CrashDetails | null;
  minimalistHud: boolean;
  hideGameplayText: boolean;
  cleanGameplay: boolean;
  graphicsTier: ResolvedGraphicsTier;
  graphicsProfile: GraphicsProfile;
}

export interface RunProgressTick {
  landmark: LandmarkId;
  deltaDistance: number;
  deltaCoins: number;
  weather: WeatherKind;
  timeOfDay: TimeOfDayPhase;
}

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  kind:
    | 'coins_in_zone'
    | 'distance_in_zone'
    | 'sundari_boost'
    | 'weather_distance'
    | 'night_sundarbans';
  targetZone?: LandmarkId;
  target: number;
  progress: number;
  rewardCoins: number;
  claimed: boolean;
}

export interface DailyMissionsState {
  dateKey: string;
  missions: DailyMission[];
}

export interface AchievementDef {
  id: string;
  title: string;
  bengaliTitle: string;
  description: string;
  target: number;
  rewardCoins: number;
  accentColor: string;
}

export interface AchievementView extends AchievementDef {
  progress: number;
  unlocked: boolean;
  unlockedAt?: number;
}

export type GraphicsQualityMode = 'auto' | 'low' | 'medium' | 'high';
export type ResolvedGraphicsTier = 'low' | 'medium' | 'high';
export type GraphicsProfile = 'performance' | 'balanced' | 'fidelity';

export interface PlayerSettings {
  nightMode: boolean;
  darkUi: boolean;
  highContrast: boolean;
  reducedShake: boolean;
  lowEndMode: boolean;
  graphicsQuality: GraphicsQualityMode;
  graphicsProfile: GraphicsProfile;
  muted: boolean;
  musicEnabled: boolean;
  dailyReminderEnabled: boolean;
  reminderHour: number;
  showTutorial: boolean;
  hapticsEnabled: boolean;
  minimalistHud: boolean;
  hideGameplayText: boolean;
  cleanGameplay: boolean;
}

export interface HighScoreEntry {
  id: string;
  districtId: DistrictId;
  gameMode: GameMode;
  characterId: RunnerCharacterId;
  score: number;
  distance: number;
  coins: number;
  chorsCaught: number;
  maxLandmark: LandmarkId;
  mapCompleted: boolean;
  timestamp: number;
}

