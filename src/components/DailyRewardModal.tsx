import React, {useEffect, useState} from 'react';
import {CheckCircle2, Flame, Gift, Lock, Sparkles, X} from 'lucide-react';
import {folkAudio} from '../audio/folkAudio';
import {haptics} from '../services/haptics';
import {claimDailyStreakReward, getDailyRewardStatus} from '../services/streak';
import type {DailyRewardStatus, PlayerSettings} from '../types/game';

interface DailyRewardModalProps {
  open: boolean;
  onClose: () => void;
  settings: PlayerSettings;
  onRewardClaimed: (awardedCoins: number, nextStatus: DailyRewardStatus) => void;
}

export const DailyRewardModal: React.FC<DailyRewardModalProps> = ({
  open,
  onClose,
  settings,
  onRewardClaimed,
}) => {
  const [status, setStatus] = useState<DailyRewardStatus>(() => getDailyRewardStatus());
  const [justClaimedAmount, setJustClaimedAmount] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    setStatus(getDailyRewardStatus());
    setJustClaimedAmount(null);
  }, [open]);

  if (!open) return null;

  const surfaceClass = settings.highContrast
    ? 'bg-black text-white border-2 border-yellow-400'
    : settings.darkUi
      ? 'bg-[#071015] text-slate-100 border border-white/12'
      : 'bg-white text-slate-900 border border-slate-900/12';

  const mutedText = settings.darkUi ? 'text-slate-400' : 'text-slate-600';

  const handleClaim = () => {
    folkAudio.unlock();
    const res = claimDailyStreakReward();
    setStatus(res.status);
    if (res.claimedNow && res.awardedCoins > 0) {
      setJustClaimedAmount(res.awardedCoins);
      folkAudio.playSundariBoost();
      haptics.powerUp();
      onRewardClaimed(res.awardedCoins, res.status);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-reward-title"
    >
      <div className={`max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl p-6 shadow-2xl sm:p-8 ${surfaceClass}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400">
              <Gift className="h-4 w-4" />
              <span>ধারাবাহিক লগইন পুরস্কার</span>
            </div>
            <h2 id="daily-reward-title" className="font-display-bn text-2xl font-black">
              দৈনিক পুরস্কার
            </h2>
            <p className={`text-xs leading-relaxed ${mutedText}`}>
              টানা প্রতিদিন গেম খুললে নেতার খাজানায় বাড়তি পয়েন্ট (৳) যুক্ত হবে।
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="দৈনিক পুরস্কার বন্ধ করুন"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl opacity-75 transition hover:bg-white/10 hover:opacity-100 touch-manipulation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Streak Summary Strip */}
        <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-black/25 p-4 text-center">
          <div>
            <div className="flex items-center justify-center gap-1 text-base font-black text-orange-400 tabular-nums">
              <Flame className="h-4 w-4" />
              {status.state.currentStreak} দিন
            </div>
            <div className={`mt-0.5 text-[11px] ${mutedText}`}>বর্তমান ধারা</div>
          </div>
          <div className="border-x border-white/10">
            <div className="text-base font-black text-emerald-400 tabular-nums">
              {status.state.longestStreak} দিন
            </div>
            <div className={`mt-0.5 text-[11px] ${mutedText}`}>সর্বোচ্চ রেকর্ড</div>
          </div>
          <div>
            <div className="text-base font-black text-amber-400 tabular-nums">
              ৳{status.state.totalStreakBonus.toLocaleString()}
            </div>
            <div className={`mt-0.5 text-[11px] ${mutedText}`}>মোট বোনাস</div>
          </div>
        </div>

        {/* 7-Day Escalating Tier Grid */}
        <div className="mt-6 grid grid-cols-4 gap-2.5 sm:grid-cols-7">
          {status.tiers.map((tier) => {
            const isClaimable = tier.status === 'claimable';
            const isClaimed = tier.status === 'claimed';
            return (
              <div
                key={tier.day}
                className={`flex flex-col items-center justify-between rounded-2xl border px-2 py-3 text-center transition ${
                  isClaimable
                    ? 'border-amber-400 bg-amber-500/18 text-white shadow-[0_0_18px_rgba(245,158,11,0.22)]'
                    : isClaimed
                      ? 'border-emerald-500/45 bg-emerald-500/12 text-emerald-200'
                      : 'border-white/10 bg-black/20 opacity-65'
                }`}
              >
                <span className="text-[10px] font-bold tracking-wide opacity-80">
                  {tier.labelBn}
                </span>
                <div className="my-2 flex h-6 w-6 items-center justify-center">
                  {isClaimed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : isClaimable ? (
                    <Sparkles className="h-4 w-4 text-amber-300" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 opacity-60" />
                  )}
                </div>
                <span
                  className={`text-xs font-black tabular-nums ${
                    isClaimable ? 'text-amber-300' : isClaimed ? 'text-emerald-300' : ''
                  }`}
                >
                  ৳{tier.coins}
                </span>
              </div>
            );
          })}
        </div>

        {justClaimedAmount !== null && (
          <div className="mt-5 rounded-2xl border border-emerald-400/50 bg-emerald-500/15 px-4 py-3 text-center text-xs font-bold text-emerald-300">
            অভিনন্দন! আজকের +৳{justClaimedAmount} আপনার খাজানায় যুক্ত হয়েছে!
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className={`text-xs ${mutedText}`}>
            {status.claimedToday ? (
              <span>
                আগামীকালের পুরস্কার:{' '}
                <strong className="text-amber-400 tabular-nums">
                  ৳{status.nextDayRewardCoins}
                </strong>
              </span>
            ) : (
              <span>
                আজকের বোনাস:{' '}
                <strong className="text-amber-400 tabular-nums">
                  ৳{status.todayRewardCoins}
                </strong>{' '}
                (ধারাবাহিকতা: দিন {status.activeDayNumber})
              </span>
            )}
          </div>

          {!status.claimedToday ? (
            <button
              type="button"
              onClick={handleClaim}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-black text-slate-950 shadow-lg transition hover:bg-amber-300 active:scale-[0.98]"
            >
              <Gift className="h-4 w-4" />
              ৳{status.todayRewardCoins} সংগ্রহ করুন
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-black text-slate-950 transition hover:bg-emerald-400"
            >
              ঠিক আছে
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
