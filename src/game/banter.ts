import type {CrashDetails, ObstacleKind, WeatherKind} from '../types/game';

export interface KhulnaBanter {
  bangla: string;
  romanized: string;
  obstacle: string;
}

const BANTER_BY_OBSTACLE: Record<ObstacleKind | 'shield', KhulnaBanter[]> = {
  rickshaw: [
    {
      bangla: 'আরে ধুর! রিকশাওয়ালা কনে থেইকা আইলো রে!',
      romanized: 'সামনে রিকশা দেইখাও ব্রেক মারতে পারলেন না নেতা!',
      obstacle: 'সাইকেল রিকশা',
    },
    {
      bangla: 'মামা, ব্রেক নাই নাকি? সোজা আইসা মাইরা দিলি!',
      romanized: 'খুলনার রিকশা তো রাস্তাই নিজের মনে করে!',
      obstacle: 'সাইকেল রিকশা',
    },
    {
      bangla: 'শিববাড়ি মোড়ের জ্যাম কি আমার ঘাড়েই ভাঙবি রে ভাই?',
      romanized: 'আর একটু বাঁয়ে চাপলেই বাইচা যাইতেন!',
      obstacle: 'সাইকেল রিকশা',
    },
  ],
  auto_rickshaw: [
    {
      bangla: 'আরে ওস্তাদ! সিএনজি-অটো কি ব্রেক ফেল মারছে নাকি রে?',
      romanized: 'চারপাশে গাড়ির চাপ, সামনে সিএনজি — একেবারে জ্যাম!',
      obstacle: 'সিএনজি অটো-রিকশা',
    },
    {
      bangla: 'খুলনার অটোওয়ালা তো রাস্তাই নিজের ভাবছে রে ভাই!',
      romanized: 'সিএনজি-র হর্ন শুইনাও সাইড দিতে দেরি হইলো!',
      obstacle: 'সিএনজি অটো-রিকশা',
    },
  ],
  easybike: [
    {
      bangla: 'কী কপাল রে ভাই! ইজিবাইকের সামনেই পড়লাম!',
      romanized: 'খুলনার ইজিবাইকের সামনে পড়লে রক্ষা নাই!',
      obstacle: 'খুলনার ইজিবাইক',
    },
    {
      bangla: 'ওরে বাপ রে! হর্ন না দিয়া ক্যামনে ছুইটা আইছে রে!',
      romanized: 'ইজিবাইকের ধাক্কায় গতিরোধ হইয়া গেল!',
      obstacle: 'খুলনার ইজিবাইক',
    },
  ],
  bus: [
    {
      bangla: 'ওরে বাপ রে! খুলনা-সাতক্ষীরা বাসের সাথেই ধাক্কা খাইলাম রে!',
      romanized: 'এত বড় বাসের সামনে আর লাফ দেওয়া গেল না!',
      obstacle: 'যাত্রীবাহী বাস',
    },
    {
      bangla: 'মামা, বাস এত স্পিডে টানলে দৌড়ামু ক্যামনে!',
      romanized: 'সোনাডাঙ্গা বাসের গতির কাছে হার মানতে হইলো!',
      obstacle: 'যাত্রীবাহী বাস',
    },
  ],
  truck: [
    {
      bangla: 'আরে ধুর! খালিশপুর ঘাটের মালবাহী ট্রাকের সামনেই পড়লাম!',
      romanized: 'ট্রাকটা তো রাস্তা জুইড়া দাঁড়াইয়া ছিল!',
      obstacle: 'মালবাহী ট্রাক',
    },
    {
      bangla: 'এত বড় ট্রাক দেইখাও সাইড চাপতে পারলি না রে!',
      romanized: 'শিপইয়ার্ড রোডের ট্রাকের ধাক্কায় থামতে হইলো!',
      obstacle: 'মালবাহী ট্রাক',
    },
  ],
  car: [
    {
      bangla: 'হায় হায়! প্রাইভেট কারের বনেটেই উঠা পড়লাম তো!',
      romanized: 'গাড়ির হেডলাইট দেইখাও লেন বদলাইতে দেরি হইলো!',
      obstacle: 'প্রাইভেট কার',
    },
    {
      bangla: 'হর্ন মারতে মারতে তো এক্কেরে গায়ে আইসা পড়লো রে ভাই!',
      romanized: 'দ্রুতগামী প্রাইভেট কারে ধাক্কা লাগলো!',
      obstacle: 'প্রাইভেট কার',
    },
  ],
  barricade: [
    {
      bangla: 'ধুর ছাই! বাঁশের ব্যারিকেডে গুঁতা খাইলাম রে!',
      romanized: 'উপর দিয়া লাফ দিলেই পার হইয়া যাইতেন!',
      obstacle: 'বাঁশের ব্যারিকেড',
    },
    {
      bangla: 'চোখ কি গল্লামারী ব্রিজে থুইয়া দৌড়াইতেছিস নাকি?',
      romanized: 'ব্যারিকেড দেইখাও লাফ দিতে দেরি হইলো!',
      obstacle: 'বাঁশের ব্যারিকেড',
    },
  ],
  gate: [
    {
      bangla: 'আরে মিয়া, মাথা নিচু কর! তোরণ-গেটে বাড়ি খাইলি তো!',
      romanized: 'নিচে স্লাইড দিলে আরামসে পার হওয়া যাইতো!',
      obstacle: 'বাজারের তোরণ গেট',
    },
    {
      bangla: 'উঁচা হইয়া দৌড়াইলে বাজারের গেটেই তো লাগবো রে!',
      romanized: 'তোরণের নিচে স্লাইড করা দরকার ছিল!',
      obstacle: 'বাজারের তোরণ গেট',
    },
  ],
  branch: [
    {
      bangla: 'আরে ধুর! কালবৈশাখীর ভাঙা ডাল রাস্তার মাঝে পড়ছে রে!',
      romanized: 'ঝড়ে পড়া গাছের ডাল দেইখা লাফ দিতে হইতো!',
      obstacle: 'ঝড়ে ভাঙা ডাল',
    },
    {
      bangla: 'ঝড়ের মধ্যে গাছের ডাল দেইখা লাফ দিতে ভুইলা গেলি নাকি?',
      romanized: 'ভাঙা ডালে পা আটকাইয়া গেল!',
      obstacle: 'ঝড়ে ভাঙা ডাল',
    },
  ],
  tide_surge: [
    {
      bangla: 'ওরে বাপ রে! নদীর জোয়ারের পানিতে ভাইসা গেলাম রে!',
      romanized: 'জোয়ারের ঢেউ দেইখা উঁচু লাফ দেওয়া দরকার ছিল!',
      obstacle: 'জোয়ারের ঢেউ',
    },
    {
      bangla: 'জোয়ারের ঢেউ দেইখা লাফ দিবি না? ভিজ্যা একাকার হইলি তো!',
      romanized: 'ফেরিঘাটের জোয়ারের পানিতে থামতে হইলো!',
      obstacle: 'জোয়ারের ঢেউ',
    },
  ],
  monkey: [
    {
      bangla: 'আরে ধুর! সুন্দরবনের বানর তো মাথায় লাফ মারলো রে!',
      romanized: 'বানর লতায় ঝুলছিল — স্লাইড দিলে বাঁচা যাইতো!',
      obstacle: 'সুন্দরবনের বানর',
    },
    {
      bangla: 'বানর লতায় ঝুলতাছে, মাথা নিচু কইরা স্লাইড দে রে ভাই!',
      romanized: 'মাথা নিচু না করায় বানরের সাথে ধাক্কা!',
      obstacle: 'সুন্দরবনের বানর',
    },
  ],
  shield: [
    {
      bangla: 'হাতের লাঠি দিয়া বাধাটা উড়াইয়া দিছি!',
      romanized: 'লাঠির জোরে সামনে আগাইয়া যান নেতা!',
      obstacle: 'লাঠি বর্ম',
    },
    {
      bangla: 'বাঁচাইয়া দিলি রে হাতের লাঠি! আরেকটু হইলে ধাক্কা লাগতো!',
      romanized: 'বাধা চুরমার কইরা দৌড় চালু!',
      obstacle: 'লাঠি বর্ম',
    },
  ],
};

export function pickKhulnaBanter(kind: ObstacleKind | 'shield'): KhulnaBanter {
  const list = BANTER_BY_OBSTACLE[kind];
  return list[Math.floor(Math.random() * list.length)];
}

const OBSTACLE_DETAIL_META: Record<
  ObstacleKind,
  {nameBn: string; actionBn: string; tipBn: string}
> = {
  rickshaw: {
    nameBn: 'সাইকেল রিকশা',
    actionBn: 'একটি চলন্ত সাইকেল রিকশার সাথে মুখোমুখি ধাক্কা লাগে',
    tipBn: 'রিকশা দেখলে দ্রুত ডান বা বাম লেনে সরে যান।',
  },
  auto_rickshaw: {
    nameBn: 'সিএনজি অটো-রিকশা',
    actionBn: 'দ্রুতগতির একটি সিএনজি অটো-রিকশার সামনে এসে ধাক্কা লাগে',
    tipBn: 'মোড়ে সিএনজি-র সারি দেখলে আগেই ফাঁকা লেন বেছে নিন।',
  },
  easybike: {
    nameBn: 'খুলনার ইজিবাইক',
    actionBn: 'ব্যস্ত রাস্তায় একটি চলন্ত ইজিবাইকের সাথে ধাক্কা লাগে',
    tipBn: 'ইজিবাইকের বেল শুনলেই পাশের লেনে সরে দাঁড়ান।',
  },
  bus: {
    nameBn: 'যাত্রীবাহী বাস',
    actionBn: 'উচ্চগতির একটি যাত্রীবাহী বাসের সাথে সরাসরি সংঘর্ষ হয়',
    tipBn: 'বাস অনেক উঁচু ও লম্বা — লাফ না দিয়ে পাশের লেনে সরে যান।',
  },
  truck: {
    nameBn: 'মালবাহী ট্রাক',
    actionBn: 'রাস্তায় চলাচলরত ভারী মালবাহী ট্রাকের সাথে ধাক্কা লাগে',
    tipBn: 'ভারী ট্রাকের লেন এড়িয়ে নিরাপদ পাশের লেন ধরে দৌড়ান।',
  },
  car: {
    nameBn: 'প্রাইভেট কার',
    actionBn: 'সড়কে দ্রুত ছুটে আসা একটি প্রাইভেট কারের সাথে ধাক্কা লাগে',
    tipBn: 'কারের হেডলাইট দেখেই আগেভাগে লেন পরিবর্তন করুন।',
  },
  barricade: {
    nameBn: 'বাঁশের ব্যারিকেড',
    actionBn: 'রাস্তার মাঝে বসানো বাঁশের ব্যারিকেডে পা আটকে পড়ে যান',
    tipBn: 'বাঁশের ব্যারিকেড দেখলেই উপর দিয়ে লাফ (Space / ▲) দিন।',
  },
  gate: {
    nameBn: 'বাজারের তোরণ গেট',
    actionBn: 'মাথার উপরের তোরণ গেটের কাঠামোয় প্রবল ধাক্কা লাগে',
    tipBn: 'তোরণ গেটের নিচ দিয়ে পার হতে দ্রুত স্লাইড (S / ▼) করুন।',
  },
  branch: {
    nameBn: 'ঝড়ে ভাঙা গাছের ডাল',
    actionBn: 'সড়কে পড়ে থাকা ঝড়ের ভাঙা গাছে ধাক্কা খেয়ে থেমে যান',
    tipBn: 'ভাঙা ডালের উপর দিয়ে সঠিক সময়ে লাফ দিন।',
  },
  tide_surge: {
    nameBn: 'নদীর জোয়ারের ঢেউ',
    actionBn: 'রাস্তায় উঠে আসা হঠাৎ নদীর জোয়ারের ঢেউয়ে আটকে পড়েন',
    tipBn: 'জোয়ারের ঢেউ দেখলে সাথে সাথে উঁচু লাফ দিয়ে পেরিয়ে যান।',
  },
  monkey: {
    nameBn: 'সুন্দরবনের ঝুলন্ত বানর',
    actionBn: 'গাছের লতায় ঝুলতে থাকা বানরের সাথে মাথায় ধাক্কা লাগে',
    tipBn: 'সুন্দরবনের বানর দেখলে মাথা নিচু করে স্লাইড দিন।',
  },
};

function weatherLabelBn(weather: WeatherKind): string {
  if (weather === 'storm') return 'কালবৈশাখী ঝড়';
  if (weather === 'rain') return 'বর্ষণমুখর আবহাওয়া';
  if (weather === 'fog') return 'ঘন কুয়াশা';
  return 'পরিষ্কার আবহাওয়া';
}

export function getObstacleNameBn(kind: ObstacleKind): string {
  return OBSTACLE_DETAIL_META[kind]?.nameBn ?? kind;
}

export function buildCrashDetails(
  kind: ObstacleKind,
  placeBn: string,
  speedKmh: number,
  weather: WeatherKind,
): CrashDetails {
  const meta = OBSTACLE_DETAIL_META[kind];
  const wLabel = weatherLabelBn(weather);
  return {
    obstacleKind: kind,
    obstacleNameBn: meta.nameBn,
    causeSummaryBn: `${placeBn} এলাকায় ${wLabel}র মধ্যে ${speedKmh} কিমি/ঘণ্টা গতিতে দৌড়ানোর সময় ${meta.actionBn}।`,
    tipBn: meta.tipBn,
    speedKmh,
    weatherLabelBn: wLabel,
  };
}
