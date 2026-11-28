import React, {useState} from 'react';
import type {DistrictId} from '../types/game';

const GENERATED_DISTRICT_IMAGES: Partial<Record<DistrictId, {src: string; alt: string}>> = {
  khulna: {
    src: '/src/assets/images/district_khulna_1795809903756.jpg',
    alt: 'গোধূলিতে রূপসা সেতু ও খুলনা নদীপাড়ের দৃশ্য',
  },
  bagerhat: {
    src: '/src/assets/images/district_bagerhat_1795809904768.jpg',
    alt: 'সোনালী আলোয় ঐতিহাসিক ষাট গম্বুজ মসজিদ ও ঠাকুর দিঘি, বাগেরহাট',
  },
  dhaka: {
    src: '/src/assets/images/district_dhaka_1795809904532.jpg',
    alt: 'সন্ধ্যায় ঢাকার মেট্রোরেল ও আলোকিত হাতিরঝিল সেতু',
  },
  sylhet: {
    src: '/src/assets/images/district_sylhet_1795809904916.jpg',
    alt: 'সিলেটের সবুজ চা বাগান ও কুয়াশাচ্ছন্ন পাহাড়ের পাদদেশে ক্বীন ব্রিজ',
  },
  rajshahi: {
    src: '/src/assets/images/district_rajshahi_1795809905184.jpg',
    alt: 'পদ্মা নদীর টি বাঁধ ও রাজশাহীর আমবাগানের সূর্যাস্ত',
  },
  satkhira: {
    src: '/src/assets/images/district_satkhira_1795809905944.jpg',
    alt: 'সাতক্ষীরার চিংড়ি ঘের ও পশ্চিম সুন্দরবনের নদীপাড়',
  },
};

function renderFallbackScene(districtId: DistrictId) {
  switch (districtId) {
    case 'jashore':
      // Bespoke 16:9 scenic SVG: Khajura palm silhouettes, Jessore heritage arch & Bhobodoho dusk water
      return (
        <svg
          viewBox="0 0 320 180"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="jashSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="52%" stopColor="#be185d" />
              <stop offset="100%" stopColor="#fb923c" />
            </linearGradient>
            <linearGradient id="jashWater" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f97316" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#jashSky)" />
          <circle cx="160" cy="86" r="24" fill="#fde68a" opacity="0.88" />
          <path d="M0 112 Q80 100 160 110 T320 106 L320 180 L0 180 Z" fill="#1e293b" opacity="0.65" />
          <rect x="0" y="120" width="320" height="60" fill="url(#jashWater)" />
          {/* Iconic Jessore Road ancient rain-tree & date-palm silhouettes */}
          <path d="M44 125 L48 56 M48 64 L30 52 M48 62 L66 50 M48 56 L38 42 M48 56 L58 43" stroke="#090d16" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M272 124 L268 48 M268 56 L248 44 M268 54 L288 42 M268 48 L258 34 M268 48 L279 34" stroke="#090d16" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          {/* Heritage Chachra temple spire silhouette */}
          <path d="M128 122 L128 96 L142 74 L156 96 L156 122 Z" fill="#0f172a" opacity="0.9" />
          <ellipse cx="160" cy="142" rx="46" ry="3.5" fill="#fed7aa" opacity="0.4" />
        </svg>
      );
    case 'natore':
      // Bespoke 16:9 scenic SVG: Uttara Ganabhaban palace dome, Chalan Beel horizon & golden water shimmer
      return (
        <svg
          viewBox="0 0 320 180"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="natSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#082f49" />
              <stop offset="56%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
            <linearGradient id="natWater" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#082f49" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#natSky)" />
          <circle cx="225" cy="72" r="20" fill="#fef08a" opacity="0.92" />
          <rect x="0" y="118" width="320" height="62" fill="url(#natWater)" />
          {/* Uttara Ganabhaban palace facade & domes */}
          <rect x="64" y="88" width="116" height="32" rx="2" fill="#0c1c2c" opacity="0.9" />
          <path d="M98 88 Q122 52 146 88 Z" fill="#0c1c2c" />
          <rect x="120" y="54" width="4" height="12" fill="#fde047" opacity="0.7" />
          <circle cx="80" cy="84" r="9" fill="#0c1c2c" />
          <circle cx="164" cy="84" r="9" fill="#0c1c2c" />
          {/* Chalan Beel wooden boat */}
          <path d="M210 138 Q242 150 274 138 L266 132 L218 132 Z" fill="#081420" />
          <path d="M242 132 L242 104 L262 126 Z" fill="#fef3c7" opacity="0.75" />
          <ellipse cx="225" cy="150" rx="52" ry="3" fill="#fef08a" opacity="0.4" />
        </svg>
      );
    default:
      return (
        <div
          aria-hidden="true"
          className="h-full w-full bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-950"
        />
      );
  }
}

interface DistrictThumbnailBgProps {
  districtId: DistrictId;
  className?: string;
}

export const DistrictThumbnailBg: React.FC<DistrictThumbnailBgProps> = ({
  districtId,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const generated = GENERATED_DISTRICT_IMAGES[districtId];

  return (
    <div className={`relative h-full w-full overflow-hidden bg-slate-950 ${className}`}>
      {generated && !imgFailed ? (
        <img
          src={generated.src}
          alt={generated.alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full scale-[1.06] object-cover object-center transition-transform duration-500 group-hover:scale-110"
        />
      ) : (
        renderFallbackScene(districtId)
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/92 via-black/45 to-black/15"
      />
    </div>
  );
};
