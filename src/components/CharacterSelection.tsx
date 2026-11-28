import React, {useState} from 'react';
import {CheckCircle2, Lock, Palette, Sparkles, ToggleLeft, ToggleRight} from 'lucide-react';
import {evaluateAchievements} from '../services/achievements';
import {
  equipCharacter,
  getRunnerCustomization,
  getSpendableCoins,
  loadCharacterState,
  RUNNER_ACCESSORIES,
  RUNNER_CHARACTERS,
  RUNNER_OUTFITS,
  unlockCharacter,
  unlockOrEquipOutfit,
  unlockOrToggleAccessory,
} from '../services/characters';
import type {
  RunnerAccessoryId,
  RunnerCharacterId,
  RunnerCustomizationState,
  RunnerOutfitId,
} from '../types/game';

interface CharacterSelectionProps {
  cardBg: string;
  mutedText: string;
  onCharacterChanged?: (id: RunnerCharacterId) => void;
  onCustomizationChanged?: (customization: RunnerCustomizationState) => void;
  onWalletUpdated?: (remainingCoins: number) => void;
}

export const CharacterSelection: React.FC<CharacterSelectionProps> = ({
  cardBg,
  mutedText,
  onCharacterChanged,
  onCustomizationChanged,
  onWalletUpdated,
}) => {
  const [charState, setCharState] = useState(() => loadCharacterState());
  const [spendableCoins, setSpendableCoins] = useState(() => getSpendableCoins());
  const [feedback, setFeedback] = useState<string | null>(null);

  const syncAfterChange = (remainingCoins?: number) => {
    const coins = remainingCoins ?? getSpendableCoins();
    setSpendableCoins(coins);
    onWalletUpdated?.(coins);
    onCustomizationChanged?.(getRunnerCustomization());
  };

  const handleUnlockOrEquipChar = (id: RunnerCharacterId, isUnlocked: boolean) => {
    setFeedback(null);
    if (isUnlocked) {
      const next = equipCharacter(id);
      setCharState(next);
      onCharacterChanged?.(id);
      return;
    }
    const res = unlockCharacter(id);
    setCharState(res.state);
    if (!res.ok && res.error) {
      setFeedback(res.error);
      setSpendableCoins(res.remainingCoins);
      return;
    }
    evaluateAchievements();
    onCharacterChanged?.(id);
    syncAfterChange(res.remainingCoins);
  };

  const handleOutfitAction = (id: RunnerOutfitId) => {
    setFeedback(null);
    const res = unlockOrEquipOutfit(id);
    setCharState(res.state);
    if (!res.ok && res.error) {
      setFeedback(res.error);
      setSpendableCoins(res.remainingCoins);
      return;
    }
    syncAfterChange(res.remainingCoins);
  };

  const handleAccessoryAction = (id: RunnerAccessoryId) => {
    setFeedback(null);
    const res = unlockOrToggleAccessory(id);
    setCharState(res.state);
    if (!res.ok && res.error) {
      setFeedback(res.error);
      setSpendableCoins(res.remainingCoins);
      return;
    }
    syncAfterChange(res.remainingCoins);
  };

  return (
    <div className="space-y-7">
      {/* Spendable Coins Banner */}
      <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5 ${cardBg}`}>
        <div>
          <div className="text-xs font-bold text-emerald-400">
            চোর ধরে অর্জিত পয়েন্টে সাজসজ্জা বদলান
          </div>
          <div className={`mt-1 text-xs ${mutedText}`}>
            চরিত্র আনলক, পোশাকের রঙ পরিবর্তন ও অনুষঙ্গ চালু/বন্ধ করুন
          </div>
        </div>
        <div className="rounded-xl bg-amber-500/15 px-4 py-2 text-sm font-black text-amber-400 tabular-nums">
          সংগ্রহ: ৳{spendableCoins.toLocaleString()}
        </div>
      </div>

      {feedback && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-950/40 px-4 py-3 text-xs font-semibold text-amber-300">
          {feedback}
        </div>
      )}

      {/* 1. Runner Characters */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold tracking-wide text-emerald-400">
            দৌড়বিদ চরিত্রসমূহ
          </h3>
          <span className={`text-[11px] font-semibold ${mutedText}`}>
            {charState.unlocked.length}/{RUNNER_CHARACTERS.length} খোলা
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {RUNNER_CHARACTERS.map((char) => {
            const isUnlocked = charState.unlocked.includes(char.id);
            const isEquipped = charState.equipped === char.id;
            const canAfford = spendableCoins >= char.cost;
            return (
              <div
                key={char.id}
                className={`flex flex-col justify-between rounded-2xl p-5 transition ${cardBg} ${
                  isEquipped ? 'ring-2 ring-emerald-400' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-4 w-4 shrink-0 rounded-md border border-white/20"
                        style={{backgroundColor: char.accentColor}}
                      />
                      <div>
                        <div className="text-sm font-bold">{char.name}</div>
                        <div className={`text-[11px] ${mutedText}`}>{char.bengaliTitle}</div>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-400 whitespace-nowrap">
                      {char.perkLabel}
                    </span>
                  </div>
                  <p className={`mt-3 text-xs leading-relaxed ${mutedText}`}>{char.tagline}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5">
                  <span className="text-xs font-extrabold text-amber-400 tabular-nums">
                    {isUnlocked ? 'আনলক করা আছে' : `৳${char.cost}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleUnlockOrEquipChar(char.id, isUnlocked)}
                    disabled={!isUnlocked && !canAfford}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition whitespace-nowrap shrink-0 ${
                      isEquipped
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : isUnlocked
                          ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                          : canAfford
                            ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                            : 'cursor-not-allowed bg-slate-700/60 text-slate-400'
                    }`}
                  >
                    {isEquipped ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        নির্বাচিত
                      </>
                    ) : isUnlocked ? (
                      'ব্যবহার করুন'
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        আনলক করুন
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Outfit Color-Swap System */}
      <section className="space-y-3.5 border-t border-white/10 pt-5">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-amber-400">
            <Palette className="h-3.5 w-3.5" />
            পোশাকের রঙ পরিবর্তন
          </h3>
          <span className={`text-[11px] font-semibold ${mutedText}`}>
            {charState.unlockedOutfits.length}/{RUNNER_OUTFITS.length} রঙ খোলা
          </span>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          {RUNNER_OUTFITS.map((outfit) => {
            const isUnlocked = charState.unlockedOutfits.includes(outfit.id);
            const isEquipped = charState.equippedOutfit === outfit.id;
            const canAfford = spendableCoins >= outfit.cost;
            return (
              <div
                key={outfit.id}
                className={`flex items-center justify-between gap-3 rounded-xl p-3.5 transition ${cardBg} ${
                  isEquipped ? 'ring-2 ring-amber-400' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex shrink-0 items-center gap-1 rounded-lg bg-black/25 p-1.5">
                    <span
                      className="h-4 w-4 rounded-full border border-white/25"
                      style={{backgroundColor: outfit.primaryHex}}
                    />
                    <span
                      className="h-4 w-4 rounded-full border border-white/25"
                      style={{backgroundColor: outfit.vestHex}}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold">{outfit.nameBn}</div>
                    <div className={`truncate text-[11px] ${mutedText}`}>{outfit.descBn}</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleOutfitAction(outfit.id)}
                  disabled={!isUnlocked && !canAfford}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition whitespace-nowrap shrink-0 tabular-nums ${
                    isEquipped
                      ? 'bg-amber-400 text-slate-950'
                      : isUnlocked
                        ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                        : canAfford
                          ? 'bg-amber-500/90 text-slate-950 hover:bg-amber-400'
                          : 'cursor-not-allowed bg-slate-700/60 text-slate-400'
                  }`}
                >
                  {isEquipped
                    ? 'সক্রিয়'
                    : isUnlocked
                      ? 'বেছে নিন'
                      : `৳${outfit.cost}`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Accessory Toggle System */}
      <section className="space-y-2.5 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            অনুষঙ্গ ও সাজসজ্জা
          </h3>
          <span className={`text-[11px] font-semibold ${mutedText}`}>
            {charState.enabledAccessories.length}টি সক্রিয়
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {RUNNER_ACCESSORIES.map((acc) => {
            const isUnlocked = charState.unlockedAccessories.includes(acc.id);
            const isEnabled = isUnlocked && charState.enabledAccessories.includes(acc.id);
            const canAfford = spendableCoins >= acc.cost;
            return (
              <div
                key={acc.id}
                className={`flex items-center justify-between gap-3 rounded-xl p-3.5 transition ${cardBg} ${
                  isEnabled ? 'ring-1 ring-cyan-400/75' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-sm border border-white/25"
                    style={{backgroundColor: acc.accentHex}}
                  />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold">{acc.nameBn}</div>
                    <div className={`truncate text-[11px] ${mutedText}`}>{acc.descBn}</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleAccessoryAction(acc.id)}
                  disabled={!isUnlocked && !canAfford}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition whitespace-nowrap shrink-0 tabular-nums ${
                    isEnabled
                      ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                      : isUnlocked
                        ? 'bg-slate-700 text-slate-200 hover:bg-slate-600'
                        : canAfford
                          ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                          : 'cursor-not-allowed bg-slate-700/60 text-slate-400'
                  }`}
                >
                  {isUnlocked ? (
                    isEnabled ? (
                      <>
                        <ToggleRight className="h-3.5 w-3.5" />
                        চালু
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="h-3.5 w-3.5" />
                        বন্ধ
                      </>
                    )
                  ) : (
                    <>
                      <Lock className="h-3 w-3" />
                      ৳{acc.cost}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
