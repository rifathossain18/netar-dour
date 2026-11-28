import React from 'react';
import type {LandmarkId} from '../types/game';

interface LandmarkIconProps {
  landmark: LandmarkId;
  className?: string;
}

/**
 * খুলনার ১০টি ঐতিহ্যবাহী স্থানের প্রতিটির জন্য আলাদা ও স্পষ্ট ভেক্টর আইকন:
 * ১. Shibbari - শিববাড়ি গোলচত্বর স্মৃতিস্তম্ভ (Spire monument)
 * ২. ময়লাপোতা - ময়লাপোতা বাজার ও তোরণ (Bazaar awning & stalls)
 * ৩. গল্লামারী ব্রিজ - আর্চ সেতু ও নদী (Arch bridge over river)
 * ৪. খুলনা বিশ্ববিদ্যালয় - উন্মুক্ত জ্ঞানগ্রন্থ (Academic open book)
 * ৫. সোনাডাঙ্গা - বাস টার্মিনাল (Coach bus front)
 * ৬. জেলখানা ফেরিঘাট - নোঙর ও ঢেউ (River anchor & ferry wave)
 * ৭. খালিশপুর শিপইয়ার্ড - শিপইয়ার্ড গ্যান্ট্রি ক্রেন (Shipyard crane & hull)
 * ৮. Kuet campus - প্রকৌশল গেট ও গিয়ার (Engineering gear)
 * ৯. ষাট গম্বুজ মসজিদ - তিন গম্বুজ ঐতিহ্য (Three-dome heritage mosque)
 * ১০. সুন্দরবন - ম্যানগ্রোভ অরণ্য ও স্রোত (Sundarbans mangrove tree & water)
 */
export const LandmarkUniqueIcon: React.FC<LandmarkIconProps> = ({
  landmark,
  className = 'h-4 w-4 shrink-0',
}) => {
  switch (landmark) {
    case 'Shibbari':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2.5L9.2 14h5.6L12 2.5z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M12 2.5v11.5" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M5.5 17.5c2 1.8 11 1.8 13 0M4 20.5h16"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'ময়লাপোতা':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M3.5 9.5L5.5 4.5h13l2 5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M3.5 9.5a2.2 2.2 0 004.2 0 2.2 2.2 0 004.3 0 2.2 2.2 0 004.3 0 2.2 2.2 0 004.2 0"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M5.5 11.5V20h13v-8.5M9.5 20v-4.5h5V20"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'গল্লামারী ব্রিজ':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M3 15.5h18M4.5 15.5a7.5 7.5 0 0115 0"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M8.5 15.5v-5.2M12 15.5V8m3.5 7.5v-5.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M3 19c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'খুলনা বিশ্ববিদ্যালয়':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 6.5c-2.3-1.6-5.4-1.8-8-1v12c2.6-.8 5.7-.6 8 1 2.3-1.6 5.4-1.8 8-1v-12c-2.6-.8-5.7-.6-8 1z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M12 6.5v12" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );

    case 'সোনাডাঙ্গা':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect
            x="4.5"
            y="4"
            width="15"
            height="13.5"
            rx="2.6"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path d="M4.5 11.5h15M7 17.5V20M17 17.5V20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="8" cy="14.5" r="1.1" fill="currentColor" />
          <circle cx="16" cy="14.5" r="1.1" fill="currentColor" />
        </svg>
      );

    case 'জেলখানা ফেরিঘাট':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="5.5" r="2.2" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M12 7.7v11.8M8.5 11h7M5.5 14a6.5 6.5 0 0013 0"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'খালিশপুর শিপইয়ার্ড':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M6 20V5.5l13-1.5v5.5M6 10h10"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16 9.5v4.5m-2.5 2.5h5l-1 3.5h-3l-1-3.5z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'Kuet campus':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="3.4" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M12 3.2v2.4M12 18.4v2.4M3.2 12h2.4M18.4 12h2.4M5.8 5.8l1.7 1.7M16.5 16.5l1.7 1.7M18.2 5.8l-1.7 1.7M7.5 16.5l-1.7 1.7"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'ষাট গম্বুজ মসজিদ':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 12.5c0-2 1.8-3.5 3.5-3.5S11 10.5 11 12.5M13 12.5c0-2 1.8-3.5 3.5-3.5S20 10.5 20 12.5M8.5 10.5c0-2.6 1.6-4.5 3.5-5 1.9.5 3.5 2.4 3.5 5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M3.5 12.5h17V20h-17v-7.5zM10 20v-4a2 2 0 014 0v4"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'সুন্দরবন':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3.5c-3 0-5.2 2-5.2 4.5 0 .7.2 1.4.5 2-1.7.6-2.8 2.1-2.8 3.8 0 2.3 2 3.7 4.5 3.7h6c2.5 0 4.5-1.4 4.5-3.7 0-1.7-1.1-3.2-2.8-3.8.3-.6.5-1.3.5-2 0-2.5-2.2-4.5-5.2-4.5z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M12 11v9.5M12 15l-2.8-2.2M12 14l2.8-2"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );

    // ঢাকা জেলার ১০টি স্থানের ভেক্টর আইকন
    case 'সদরঘাট':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 12V7.5h14V12M7.5 7.5V5h9v2.5M3.5 14l1.8 3.2h13.4L20.5 14H3.5z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M3 19.5c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'গুলিস্তান':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" />
        </svg>
      );

    case 'মতিঝিল':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4.5 20V8.5l4.5-2V20M9 20V4l6 2v14M15 20v-9.5l4.5 1.5V20M3 20h18"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M11.5 9h1M11.5 12h1M11.5 15h1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'ঢাকা বিশ্ববিদ্যালয়':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 20V11h16v9M6.5 11V8.5l5.5-4 5.5 4V11"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 20v-4.5a2.5 2.5 0 015 0V20M12 2.5v2"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'ফার্মগেট':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4.5" width="16" height="7" rx="2.2" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M7.5 8h3M13.5 8h3M3 13.5h18M7 13.5V20M17 13.5V20"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'সংসদ ভবন':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4.5 19V7.5L9 5v14M9 5h6v14M15 5l4.5 2.5V19M3 19h18"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="11" r="1.8" stroke="currentColor" strokeWidth="1.6" />
          <path d="M10.5 16h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'হাতিরঝিল':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M3 14.5h18M4 14.5c2-6.5 14-6.5 16 0"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M8.5 14.5v-4M12 14.5V9.2M15.5 14.5v-4M3 18.5c2 1 4 1 6 0s4-1 6 0 4 1 6 0"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'মিরপুর ১০':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <ellipse cx="12" cy="15.5" rx="8.5" ry="4" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M6.5 12V5.5M5 5.5h3M17.5 12V5.5M16 5.5h3"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M12 13v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'উত্তরা দিয়াবাড়ি':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 18l4-8h6l4 8M9.5 10l2.5-6 2.5 6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M4 20h16M8 14h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'জাতীয় স্মৃতিসৌধ':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2.8L7.5 19h9L12 2.8zM12 2.8L4.5 19h15L12 2.8zM4 19.5h16"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      );

    // সিলেট জেলার ১০টি স্থানের আইকন
    case 'ক্বীন ব্রিজ':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M2.5 15h19M4.5 15c2.2-6.5 12.8-6.5 15 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M8.5 15l3.5-4.8L15.5 15M3 19c2 1 4 1 6 0s4-1 6 0 4 1 6 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'আলী আমজাদের ঘড়িঘর':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M8 20V10l4-6 4 6v10H8zM6 20h12" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="12" cy="11.5" r="2.3" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 10.3v1.3l.9.7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'দরগাহ গেট':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4.5 20V8.5L12 4l7.5 4.5V20M9 20v-6a3 3 0 016 0v6" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M12 2v2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'চৌহাট্টা':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M7 20V8.5M12 20V5M17 20V8.5M4 20h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2.2" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );

    case 'মালনীছড়া চা বাগান':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 20V11M12 14c-3.5 0-6-2-6-5 3 0 5.2 1.2 6 5zm0-2c3.2 0 5.8-2 5.8-5-3 0-5 1.2-5.8 5z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M3 20c3-2 6-2 9 0s6 2 9 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'লাক্কাতুরা':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M3 16c4-5 8-5 12 0 2-2.5 4-2.5 6 0M3 20h18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M8 9.5L8 4.5M6.5 4.5h3M16 9.5V4.5M14.5 4.5h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'শাহজালাল বিশ্ববিদ্যালয়':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5 19l5.5-11L12 10.5 13.5 8 19 19H5zM12 3.5V8" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      );

    case 'রাতারগুল জলারবন':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M7 15c0-4 2.2-8 5-9.5 2.8 1.5 5 5.5 5 9.5H7zM12 15v-5" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M3 18.5c2 1 4 1 6 0s4-1 6 0 4 1 6 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'ভোলাগঞ্জ সাদা পাথর':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 16.5l3.5-4.5 3 2.5 4-5.5L20 16.5H4z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M3.5 19.5c2 .8 4 .8 6 0s4-.8 6 0 4 .8 5 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'জাফলং':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M2.5 15l5.5-7 4 4.5 4.5-6 5 8.5M3 19.5h18" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx="7" cy="19" r="1.2" fill="currentColor" />
          <circle cx="12" cy="18.5" r="1.4" fill="currentColor" />
          <circle cx="17" cy="19" r="1.2" fill="currentColor" />
        </svg>
      );

    // রাজশাহী জেলার ১০টি স্থানের আইকন
    case 'সাহেব বাজার':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="6" width="16" height="13" rx="2" stroke="currentColor" strokeWidth="1.7" />
          <path d="M4 10.5h16M9 19v-4.5h6V19" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );

    case 'তালাইমারী':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3v17M7 9l5-5 5 5M4 20h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'রাজশাহী বিশ্ববিদ্যালয়':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M6 20V8M18 20V8M6 8c0-2.5 2-4 4-4M18 8c0-2.5-2-4-4-4M12 20V6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'বরেন্দ্র জাদুঘর':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M3.5 9L12 4l8.5 5M5.5 9v10M10 9v10M14 9v10M18.5 9v10M3.5 19h17" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'টি বাঁধ':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 7h16M12 7v9M3 19c2 1 4 1 6 0s4-1 6 0 4 1 6 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'রেশম পল্লী':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <ellipse cx="12" cy="12" rx="7" ry="4.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="M5 12c3-2 11 2 14 0M7.5 9.5c2 2.5 7 2.5 9 0" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );

    case 'কামারুজ্জামান চত্বর':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
          <path d="M12 4.5v4.5M12 15v4.5M4.5 12H9M15 12h4.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );

    case 'পুঠিয়া রাজবাড়ী':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 20v-8h16v8M7 12V7.5L9.5 5 12 7.5M12 12V6l2.5-2.5L17 6v6M3 20h18" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );

    case 'বাঘা মসজিদ':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4.5 12a3.5 3.5 0 017 0 3.5 3.5 0 017 0M4 12h16v8H4v-8zM10 20v-4a2 2 0 014 0v4" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );

    case 'চারঘাট আমবাগান':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M13 5c3.5 0 6 2.7 6 6.2 0 4.3-3.2 8.3-6.8 8.3-2.5 0-4.7-1.7-4.7-4.5 0-2.2 1.4-3.7 1.7-5.8C9.6 6.6 11 5 13 5z" stroke="currentColor" strokeWidth="1.7" />
          <path d="M12.5 5c0-1.5 1-2.5 2.5-2.5M12.5 5c-1.8-.4-3-.2-4 .7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    // যশোর জেলার ১০টি স্থানের আইকন
    case 'দড়াটানা মোড়':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 12h16M12 4v16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );

    case 'কালেক্টরেট পার্ক':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 19h16M6 19v-7l6-4 6 4v7" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M10 19v-4h4v4" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );

    case 'মাইকেল মধুসূদন কলেজ':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5 19V7l7-3 7 3v12H5zM9 11h6M9 14.5h6" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      );

    case 'যশোর রোড':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M6 19V9a6 6 0 0112 0v10M4 19h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M9.5 19l1.5-6M14.5 19l-1.5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'চাঁচড়া শিবমন্দির':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3.5l5.5 5.5H6.5L12 3.5zM5.5 9h13v10.5h-13V9zM10 19.5v-4.5h4v4.5" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );

    case 'খাজুরা খেজুর বন':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 20V8M12 8c-3-2-6-1.5-8 1M12 8c3-2 6-1.5 8 1M12 8c-2-3-4-4-6-4M12 8c2-3 4-4 6-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="10.2" cy="11.2" r="1.3" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );

    case 'ভবদহ বিল':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M3 12h18M6.5 7.5v9M12 7.5v9M17.5 7.5v9M3 18.5c2 1 4 1 6 0s4-1 6 0 4 1 6 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'গদখালী ফুলের বাজার':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 4.5a2.2 2.2 0 012.2 2.2c0 .6-.2 1.1-.6 1.5M17.5 10a2.2 2.2 0 01-2.2 2.2M6.5 10A2.2 2.2 0 018.7 7.8M12 12.2V20M12 16l3-1.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'সাগরদাঁড়ি':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5 17.5V9l7-4 7 4v8.5M3 20c2.2 1 4.2 1 6.5 0s4.3-1 6.5 0 3.2 1 5 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'বেনাপোল স্থলবন্দর':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 20V8h16v12M8 8V5h8v3M9 20v-6h6v6" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );

    // নাটোর জেলার ১০টি স্থানের আইকন
    case 'মাদ্রাসা মোড়':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5 19v-7l7-4 7 4v7H5z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="12" cy="13.5" r="2" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );

    case 'কানাইখালী':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="9" cy="14" r="3" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="15" cy="14" r="3" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="12" cy="9" r="3" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );

    case 'রানী ভবানী রাজবাড়ী':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M3.5 19.5V10h17v9.5M7 10V7.5L12 4.5l5 3V10M9.5 19.5v-4.5a2.5 2.5 0 015 0v4.5" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );

    case 'উত্তরা গণভবন':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 20v-9h16v9M9 11V7l3-3 3 3v4M3 20h18" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="12" cy="8.5" r="1.4" fill="currentColor" />
        </svg>
      );

    case 'নারদ নদ':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M3 9c2.5 2 5.5 2 8 0s5.5-2 8 0M3 15c2.5 2 5.5 2 8 0s5.5-2 8 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'বনপাড়া মোড়':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M6 20L10 4M18 20L14 4M12 7v3M12 14v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'লালপুর গ্রিন ভ্যালি':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="7.5" r="3" stroke="currentColor" strokeWidth="1.7" />
          <path d="M3 18.5c3.5-4.5 7-4.5 10.5 0 2-2.5 4.5-2.5 7.5 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'হালতি বিল':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 13h16M3 17c2.5 1 4.5 1 7 0s4.5-1 7 0 2.5 1 4 0M8 13l4-6 4 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'গুরুদাসপুর':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 14l4 3h8l4-3H4zM12 14V5.5l4.5 5H12M3 19.5c2 .8 4 .8 6 0s4-.8 6 0 4 .8 6 0" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      );

    case 'চলনবিল':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 14.5c-2.5-1.5-3.5-4.5-2-7.5 1.5 1.5 2 3 2 5 0-2 .5-3.5 2-5 1.5 3 .5 6-2 7.5z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M3 18c2.2 1 4.2 1 6.5 0s4.3-1 6.5 0 3.2 1 5 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    // সাতক্ষীরা জেলার ১০টি স্থানের আইকন
    case 'পলাশপোল':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 20V9l8-4.5L20 9v11M9 20v-5h6v5" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );

    case 'সাতক্ষীরা সরকারি কলেজ':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 10l8-5 8 5-8 5-8-5zM7 12.5V17c0 1.5 2.2 2.8 5 2.8s5-1.3 5-2.8v-4.5" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );

    case 'প্রাণসায়র খাল':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 12.5c3-2.5 5 2.5 8 0s5-2.5 8 0M4 17c3-2 5 2 8 0s5-2 8 0M6 8h12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'তালা আমবাগান':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 5.5c3.5 0 5.5 2.8 5.5 6 0 4.2-3 7.5-6 7.5-2.2 0-4-1.6-4-4 0-3 2-9.5 4.5-9.5z" stroke="currentColor" strokeWidth="1.7" />
          <path d="M12 5.5V3M12 5.5l-3-1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'মোজাফফর গার্ডেন':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5 19V10a7 7 0 0114 0v9M3 19h18M9 19v-4h6v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'দেবহাটা চিংড়ি ঘের':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="6" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="1.7" />
          <path d="M4 12h16M12 6v12" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );

    case 'কালীগঞ্জ':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M3.5 14h17l-2.5 4H6l-2.5-4zM10 14V6l5.5 4H10" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );

    case 'শ্যামনগর জমিদার বাড়ি':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M3.5 20V9.5h17V20M7 9.5V6h10v3.5M10 20v-4.5a2 2 0 014 0V20" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );

    case 'বুড়িগোয়ালিনী':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 13l3 3.5h10l3-3.5H4zM8 13V8.5h8V13M3 19.5c2 .8 4 .8 6 0s4-.8 6 0 4 .8 6 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'মুন্সীগঞ্জ সুন্দরবন':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 4c-3.5 0-5.8 2.2-5.8 5 0 2.5 2.5 4.2 5.8 4.2s5.8-1.7 5.8-4.2c0-2.8-2.3-5-5.8-5zM12 13v7M6.5 20h11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'বাগেরহাট সদর':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="M12 3v4.5M12 16.5V21M3 12h4.5M16.5 12H21" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'ভৈরব নদ ঘাট':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 13l3.5 3.5h9L20 13H4zM9 13V8.5h6V13M3 19.5c2 .8 4 .8 6 0s4-.8 6 0 4 .8 6 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'খান জাহান আলী মাজার':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5 19.5V12a7 7 0 0114 0v7.5M12 3v2M3.5 19.5h17M9.5 19.5v-4a2.5 2.5 0 015 0v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'ষাট গম্বুজ বাগেরহাট':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 20v-7.5h16V20M7 12.5a2 2 0 014 0M11 12.5a2 2 0 014 0M15 12.5a2 2 0 014 0M4 12.5V8M20 12.5V8M3 20h18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'সিঙ্গাইর ও বিবি বেগনী মসজিদ':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M6 20v-8a6 6 0 0112 0v8M12 4.5V6M9.5 20v-4.5a2.5 2.5 0 015 0V20M4 20h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'রামপাল ও দড়াটানা সেতু':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M2.5 16h19M5.5 16V9l3 7M18.5 16V9l-3 7M8.5 10.5Q12 7 15.5 10.5M3.5 19.5c2 .8 4 .8 6 0s4-.8 6 0 4 .8 6 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'মোংলা বন্দর':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5 20V5h10M15 5l4 3M11 5v6M8 14h8v6H8zM3 20h18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'বাগেরহাট চিংড়ি পল্লী':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3.5" y="6" width="17" height="12" rx="2" stroke="currentColor" strokeWidth="1.7" />
          <path d="M3.5 12h17M12 6v12" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );

    case 'পশুর নদী ও কটকা':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M3.5 14c2.5-2.2 4.5-2.2 7 0s4.5 2.2 7 0l3-2.5M3.5 18.5c2 .8 4 .8 6 0s4-.8 6 0 4 .8 6 0M12 4v6M9.5 6.5L12 4l2.5 2.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'শরণখোলা সুন্দরবন':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3.5c-3.8 0-6.2 2.3-6.2 5.2 0 2.6 2.7 4.4 6.2 4.4s6.2-1.8 6.2-4.4c0-2.9-2.4-5.2-6.2-5.2zM12 13.1V20M6 20h12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
  }
};

export const VictoryMilestoneIcon: React.FC<{className?: string}> = ({
  className = 'h-4 w-4 shrink-0',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M5 20.5V4m0 0h12l-2.4 4L17 12H5"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
