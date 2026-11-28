import type {
  RunnerAccessoryId,
  RunnerCharacterId,
  RunnerCustomizationState,
  RunnerOutfitId,
} from '../types/game';
import {getBonusCoins} from './missions';
import {loadLocalStats} from './offlineSync';

export interface RunnerCharacterDef {
  id: RunnerCharacterId;
  name: string;
  bengaliTitle: string;
  tagline: string;
  cost: number;
  perkLabel: string;
  accentColor: string;
}

export interface RunnerOutfitDef {
  id: RunnerOutfitId;
  nameBn: string;
  descBn: string;
  primaryHex: string;
  vestHex: string;
  cost: number;
}

export interface RunnerAccessoryDef {
  id: RunnerAccessoryId;
  nameBn: string;
  descBn: string;
  accentHex: string;
  cost: number;
}

export const RUNNER_OUTFITS: RunnerOutfitDef[] = [
  {
    id: 'classic',
    nameBn: 'ঐতিহ্যবাহী সাদা-কালো',
    descBn: 'চিরচেনা ধবধবে পাঞ্জাবি ও কালো মুজিব কোট।',
    primaryHex: '#f8fafc',
    vestHex: '#18181b',
    cost: 0,
  },
  {
    id: 'emerald_desh',
    nameBn: 'সবুজ বাংলা',
    descBn: 'গাঢ় পান্না-সবুজ পাঞ্জাবি ও বিজয়ের লাল ফিতা।',
    primaryHex: '#047857',
    vestHex: '#064e3b',
    cost: 120,
  },
  {
    id: 'gold_jubilee',
    nameBn: 'সোনালী উৎসব',
    descBn: 'উৎসবমুখর সোনালী পাঞ্জাবি ও রাজকীয় খয়েরি কোট।',
    primaryHex: '#f59e0b',
    vestHex: '#451a03',
    cost: 160,
  },
  {
    id: 'crimson_march',
    nameBn: 'রক্তিম সংগ্রাম',
    descBn: 'প্রদীপ্ত লালচে পাঞ্জাবি ও গভীর গাঢ় কোট।',
    primaryHex: '#dc2626',
    vestHex: '#1f2937',
    cost: 180,
  },
  {
    id: 'royal_indigo',
    nameBn: 'নদী-নীল ধ্রুপদী',
    descBn: 'পদ্মা-সুরমার নীল পাঞ্জাবি ও স্লেট কোট।',
    primaryHex: '#0284c7',
    vestHex: '#0f172a',
    cost: 220,
  },
];

export const RUNNER_ACCESSORIES: RunnerAccessoryDef[] = [
  {
    id: 'sunglasses',
    nameBn: 'রোদচশমা',
    descBn: 'স্টাইলিশ কালো সানগ্লাস — কড়া রোদে স্মার্ট লুক।',
    accentHex: '#38bdf8',
    cost: 0,
  },
  {
    id: 'gamcha_scarf',
    nameBn: 'গামছা / উত্তরীয়',
    descBn: 'বাংলার ঐতিহ্যবাহী লাল-সবুজ উত্তরীয় বা গামছা।',
    accentHex: '#ef4444',
    cost: 0,
  },
  {
    id: 'golden_watch',
    nameBn: 'সোনালী হাতঘড়ি',
    descBn: 'কব্জিতে ঝলমলে সোনালী ঘড়ি — সময়ের হিসাব ঠিক থাকে।',
    accentHex: '#fbbf24',
    cost: 90,
  },
  {
    id: 'victory_headband',
    nameBn: 'বিজয়ী হেডব্যান্ড',
    descBn: 'কপালে লাল-সবুজ দৌড়ের ফিতা — স্প্রিন্ট মুডে দারুণ মানায়।',
    accentHex: '#10b981',
    cost: 110,
  },
  {
    id: 'ranger_hat',
    nameBn: 'অভিযাত্রী হ্যাট',
    descBn: 'বৃষ্টি ও রোদ সামলাতে চওড়া বনের হ্যাট।',
    accentHex: '#a3e635',
    cost: 140,
  },
];

export const RUNNER_CHARACTERS: RunnerCharacterDef[] = [
  {
    id: 'khulna_sprinter',
    name: 'জনপ্রিয় নেতা',
    bengaliTitle: 'নন্দিত জননেতা',
    tagline: 'সাদা পাঞ্জাবি, কালো মুজিব কোট, রোদচশমা ও লাল-সবুজ উত্তরীয় — চোর ধরে রাজপথে দুর্দান্ত দৌড়।',
    cost: 0,
    perkLabel: 'মূল চরিত্র',
    accentColor: '#10b981',
  },
  {
    id: 'rickshaw_puller',
    name: 'রিকশাচালক মামা',
    bengaliTitle: 'রাজপথের সাহসী যোদ্ধা',
    tagline: 'লাল-সাদা গামছা কাঁধে অলিগলির জ্যাম কাটিয়ে দ্রুতগতির স্প্রিন্ট।',
    cost: 150,
    perkLabel: 'সড়ক কিংবদন্তি',
    accentColor: '#f59e0b',
  },
  {
    id: 'local_student',
    name: 'বিশ্ববিদ্যালয়ের শিক্ষার্থী',
    bengaliTitle: 'ক্যাম্পাস রানার',
    tagline: 'ভার্সিটি জ্যাকেট আর ব্যাকপ্যাক নিয়ে ক্যাম্পাস রোডে তীব্র দৌড়।',
    cost: 200,
    perkLabel: 'ক্যাম্পাস তারকা',
    accentColor: '#38bdf8',
  },
  {
    id: 'sundarbans_ranger',
    name: 'সুন্দরবন রেঞ্জার',
    bengaliTitle: 'ম্যানগ্রোভ রক্ষক',
    tagline: 'বনরক্ষীর পোশাক ও হ্যাট পরে কুয়াশা ও ঝড়ের মধ্যে অদম্য গতি।',
    cost: 300,
    perkLabel: 'বন প্রহরী',
    accentColor: '#34d399',
  },
];

export interface CharacterStorageState {
  unlocked: RunnerCharacterId[];
  equipped: RunnerCharacterId;
  unlockedOutfits: RunnerOutfitId[];
  equippedOutfit: RunnerOutfitId;
  unlockedAccessories: RunnerAccessoryId[];
  enabledAccessories: RunnerAccessoryId[];
  spentCoins: number;
}

const CHAR_STORAGE_KEY = 'netar_dour_characters_v2';

export function loadCharacterState(): CharacterStorageState {
  try {
    const raw = localStorage.getItem(CHAR_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CharacterStorageState>;
      const unlocked: RunnerCharacterId[] = Array.isArray(parsed.unlocked)
        ? (parsed.unlocked.filter((id) =>
            RUNNER_CHARACTERS.some((c) => c.id === id),
          ) as RunnerCharacterId[])
        : ['khulna_sprinter'];
      if (!unlocked.includes('khulna_sprinter')) unlocked.unshift('khulna_sprinter');
      const equipped =
        parsed.equipped && unlocked.includes(parsed.equipped)
          ? parsed.equipped
          : 'khulna_sprinter';

      const unlockedOutfits: RunnerOutfitId[] = Array.isArray(parsed.unlockedOutfits)
        ? (parsed.unlockedOutfits.filter((id) =>
            RUNNER_OUTFITS.some((o) => o.id === id),
          ) as RunnerOutfitId[])
        : ['classic'];
      if (!unlockedOutfits.includes('classic')) unlockedOutfits.unshift('classic');
      const equippedOutfit =
        parsed.equippedOutfit && unlockedOutfits.includes(parsed.equippedOutfit)
          ? parsed.equippedOutfit
          : 'classic';

      const unlockedAccessories: RunnerAccessoryId[] = Array.isArray(parsed.unlockedAccessories)
        ? (parsed.unlockedAccessories.filter((id) =>
            RUNNER_ACCESSORIES.some((a) => a.id === id),
          ) as RunnerAccessoryId[])
        : ['sunglasses', 'gamcha_scarf'];
      if (!unlockedAccessories.includes('sunglasses')) unlockedAccessories.push('sunglasses');
      if (!unlockedAccessories.includes('gamcha_scarf')) unlockedAccessories.push('gamcha_scarf');

      const enabledAccessories: RunnerAccessoryId[] = Array.isArray(parsed.enabledAccessories)
        ? (parsed.enabledAccessories.filter((id) =>
            unlockedAccessories.includes(id),
          ) as RunnerAccessoryId[])
        : ['sunglasses', 'gamcha_scarf'];

      const spentCoins = Math.max(0, Number(parsed.spentCoins) || 0);
      return {
        unlocked,
        equipped,
        unlockedOutfits,
        equippedOutfit,
        unlockedAccessories,
        enabledAccessories,
        spentCoins,
      };
    }
  } catch {
    // Fallback to default
  }
  return {
    unlocked: ['khulna_sprinter'],
    equipped: 'khulna_sprinter',
    unlockedOutfits: ['classic'],
    equippedOutfit: 'classic',
    unlockedAccessories: ['sunglasses', 'gamcha_scarf'],
    enabledAccessories: ['sunglasses', 'gamcha_scarf'],
    spentCoins: 0,
  };
}

function saveCharacterState(state: CharacterStorageState) {
  try {
    localStorage.setItem(CHAR_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function getRunnerCustomization(): RunnerCustomizationState {
  const s = loadCharacterState();
  return {
    outfitId: s.equippedOutfit,
    enabledAccessories: s.enabledAccessories,
  };
}

export const FAST_TRAVEL_COST = 150;
export const FAST_TRAVEL_DISTANCE = 500;

export function getSpendableCoins(): number {
  const local = loadLocalStats().totalCoins;
  const missionBonus = getBonusCoins();
  const spent = loadCharacterState().spentCoins;
  return Math.max(0, local + missionBonus - spent);
}

export function spendCoins(amount: number): {
  ok: boolean;
  remainingCoins: number;
  error?: string;
} {
  const cleanAmount = Math.max(0, Math.floor(amount));
  const available = getSpendableCoins();
  if (cleanAmount <= 0) {
    return {ok: true, remainingCoins: available};
  }
  if (available < cleanAmount) {
    return {
      ok: false,
      remainingCoins: available,
      error: `ফাস্ট ট্রাভেলের জন্য আরও ৳${cleanAmount - available} পয়েন্ট প্রয়োজন।`,
    };
  }
  const state = loadCharacterState();
  state.spentCoins += cleanAmount;
  saveCharacterState(state);
  return {ok: true, remainingCoins: getSpendableCoins()};
}

export function unlockCharacter(id: RunnerCharacterId): {
  ok: boolean;
  error?: string;
  state: CharacterStorageState;
  remainingCoins: number;
} {
  const charDef = RUNNER_CHARACTERS.find((c) => c.id === id);
  const state = loadCharacterState();
  if (!charDef) {
    return {ok: false, error: 'চরিত্র খুঁজে পাওয়া যায়নি।', state, remainingCoins: getSpendableCoins()};
  }
  if (state.unlocked.includes(id)) {
    state.equipped = id;
    saveCharacterState(state);
    return {ok: true, state, remainingCoins: getSpendableCoins()};
  }
  const available = getSpendableCoins();
  if (available < charDef.cost) {
    return {
      ok: false,
      error: `${charDef.name} আনলক করতে আরও ৳${charDef.cost - available} পয়েন্ট প্রয়োজন।`,
      state,
      remainingCoins: available,
    };
  }
  state.unlocked = [...state.unlocked, id];
  state.equipped = id;
  state.spentCoins += charDef.cost;
  saveCharacterState(state);
  return {ok: true, state, remainingCoins: getSpendableCoins()};
}

export function equipCharacter(id: RunnerCharacterId): CharacterStorageState {
  const state = loadCharacterState();
  if (state.unlocked.includes(id)) {
    state.equipped = id;
    saveCharacterState(state);
  }
  return state;
}

export function unlockOrEquipOutfit(id: RunnerOutfitId): {
  ok: boolean;
  error?: string;
  state: CharacterStorageState;
  remainingCoins: number;
} {
  const def = RUNNER_OUTFITS.find((o) => o.id === id);
  const state = loadCharacterState();
  if (!def) {
    return {ok: false, error: 'পোশাক খুঁজে পাওয়া যায়নি।', state, remainingCoins: getSpendableCoins()};
  }
  if (state.unlockedOutfits.includes(id)) {
    state.equippedOutfit = id;
    saveCharacterState(state);
    return {ok: true, state, remainingCoins: getSpendableCoins()};
  }
  const available = getSpendableCoins();
  if (available < def.cost) {
    return {
      ok: false,
      error: `${def.nameBn} আনলক করতে আরও ৳${def.cost - available} পয়েন্ট প্রয়োজন।`,
      state,
      remainingCoins: available,
    };
  }
  state.unlockedOutfits = [...state.unlockedOutfits, id];
  state.equippedOutfit = id;
  state.spentCoins += def.cost;
  saveCharacterState(state);
  return {ok: true, state, remainingCoins: getSpendableCoins()};
}

export function unlockOrToggleAccessory(id: RunnerAccessoryId): {
  ok: boolean;
  error?: string;
  state: CharacterStorageState;
  remainingCoins: number;
} {
  const def = RUNNER_ACCESSORIES.find((a) => a.id === id);
  const state = loadCharacterState();
  if (!def) {
    return {ok: false, error: 'অনুষঙ্গ খুঁজে পাওয়া যায়নি।', state, remainingCoins: getSpendableCoins()};
  }
  if (state.unlockedAccessories.includes(id)) {
    const isEnabled = state.enabledAccessories.includes(id);
    state.enabledAccessories = isEnabled
      ? state.enabledAccessories.filter((item) => item !== id)
      : [...state.enabledAccessories, id];
    saveCharacterState(state);
    return {ok: true, state, remainingCoins: getSpendableCoins()};
  }
  const available = getSpendableCoins();
  if (available < def.cost) {
    return {
      ok: false,
      error: `${def.nameBn} আনলক করতে আরও ৳${def.cost - available} পয়েন্ট প্রয়োজন।`,
      state,
      remainingCoins: available,
    };
  }
  state.unlockedAccessories = [...state.unlockedAccessories, id];
  if (!state.enabledAccessories.includes(id)) {
    state.enabledAccessories = [...state.enabledAccessories, id];
  }
  state.spentCoins += def.cost;
  saveCharacterState(state);
  return {ok: true, state, remainingCoins: getSpendableCoins()};
}
