import React, {useState} from 'react';
import {Download, Smartphone} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{darkUi?: boolean}> = ({darkUi = true}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return (
      <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/75 px-3 py-1.5 text-xs font-semibold text-emerald-300 whitespace-nowrap">
        <Smartphone className="h-3.5 w-3.5" />
        অফলাইন অ্যাপ ইনস্টল আছে
      </div>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500 whitespace-nowrap"
      >
        <Download className="h-3.5 w-3.5" />
        অ্যাপ ইনস্টল করুন
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
            darkUi
              ? 'border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700'
              : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5" />
          আইফোনে ইনস্টল করুন
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
            <div className="w-full max-w-sm rounded-2xl border border-emerald-700/50 bg-slate-900 p-5 text-slate-100 shadow-2xl">
              <h3 className="text-base font-bold">আইফোন বা আইপ্যাডে নেতার দৌড় ইনস্টল</h3>
              <p className="mt-2 text-sm text-slate-300">
                ১. সাফারি ব্রাউজারের নিচে <strong>Share</strong> আইকনে চাপ দিন।
                <br />
                ২. নিচে স্ক্রল করে <strong>Add to Home Screen</strong> নির্বাচন করুন।
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-xl bg-emerald-600 py-2 text-sm font-bold text-white hover:bg-emerald-500"
              >
                বুঝেছি
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
