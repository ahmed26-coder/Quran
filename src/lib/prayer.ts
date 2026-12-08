import {
  CalculationMethod,
  Coordinates,
  PrayerTimes,
  SunnahTimes,
  type CalculationParameters,
} from "adhan";

export type PrayerMethodKey =
  | "UmmAlQura"
  | "MuslimWorldLeague"
  | "Egyptian"
  | "Karachi"
  | "NorthAmerica"
  | "Dubai"
  | "Qatar"
  | "Kuwait";

export interface PrayerMethodInfo {
  key: PrayerMethodKey;
  labelAr: string;
  regionAr: string;
}

export const PRAYER_METHODS: PrayerMethodInfo[] = [
  { key: "UmmAlQura", labelAr: "أم القرى — مكة المكرمة", regionAr: "السعودية والخليج" },
  { key: "Egyptian", labelAr: "الهيئة المصرية العامة للمساحة", regionAr: "مصر وأفريقيا والشام" },
  { key: "MuslimWorldLeague", labelAr: "رابطة العالم الإسلامي", regionAr: "عالمي / أوروبا" },
  { key: "Dubai", labelAr: "دبي — الإمارات", regionAr: "الإمارات" },
  { key: "Qatar", labelAr: "التقويم القطري", regionAr: "قطر" },
  { key: "Kuwait", labelAr: "وزارة الأوقاف الكويتية", regionAr: "الكويت" },
  { key: "Karachi", labelAr: "جامعة العلوم الإسلامية بكراتشي", regionAr: "باكستان وآسيا" },
  { key: "NorthAmerica", labelAr: "الجمعية الإسلامية لأمريكا الشمالية (ISNA)", regionAr: "أمريكا وكندا" },
];

export interface CityPreset {
  id: string;
  cityAr: string;
  countryAr: string;
  lat: number;
  lng: number;
  timezone: string;
  defaultMethod: PrayerMethodKey;
}

export const CITY_PRESETS: CityPreset[] = [
  { id: "makkah", cityAr: "مكة المكرمة", countryAr: "السعودية", lat: 21.4225, lng: 39.8262, timezone: "Asia/Riyadh", defaultMethod: "UmmAlQura" },
  { id: "madinah", cityAr: "المدينة المنورة", countryAr: "السعودية", lat: 24.4672, lng: 39.6112, timezone: "Asia/Riyadh", defaultMethod: "UmmAlQura" },
  { id: "riyadh", cityAr: "الرياض", countryAr: "السعودية", lat: 24.7136, lng: 46.6753, timezone: "Asia/Riyadh", defaultMethod: "UmmAlQura" },
  { id: "cairo", cityAr: "القاهرة", countryAr: "مصر", lat: 30.0444, lng: 31.2357, timezone: "Africa/Cairo", defaultMethod: "Egyptian" },
  { id: "quds", cityAr: "القدس الشريف", countryAr: "فلسطين", lat: 31.7767, lng: 35.2345, timezone: "Asia/Jerusalem", defaultMethod: "Egyptian" },
  { id: "dubai", cityAr: "دبي", countryAr: "الإمارات", lat: 25.2048, lng: 55.2708, timezone: "Asia/Dubai", defaultMethod: "Dubai" },
  { id: "kuwait", cityAr: "مدينة الكويت", countryAr: "الكويت", lat: 29.3759, lng: 47.9774, timezone: "Asia/Kuwait", defaultMethod: "Kuwait" },
  { id: "doha", cityAr: "الدوحة", countryAr: "قطر", lat: 25.2854, lng: 51.531, timezone: "Asia/Qatar", defaultMethod: "Qatar" },
  { id: "amman", cityAr: "عمّان", countryAr: "الأردن", lat: 31.9454, lng: 35.9284, timezone: "Asia/Amman", defaultMethod: "Egyptian" },
  { id: "rabat", cityAr: "الرباط", countryAr: "المغرب", lat: 34.0209, lng: -6.8416, timezone: "Africa/Casablanca", defaultMethod: "MuslimWorldLeague" },
  { id: "tunis", cityAr: "تونس", countryAr: "تونس", lat: 36.8065, lng: 10.1815, timezone: "Africa/Tunis", defaultMethod: "MuslimWorldLeague" },
  { id: "algiers", cityAr: "الجزائر", countryAr: "الجزائر", lat: 36.7538, lng: 3.0588, timezone: "Africa/Algiers", defaultMethod: "MuslimWorldLeague" },
  { id: "baghdad", cityAr: "بغداد", countryAr: "العراق", lat: 33.3152, lng: 44.3661, timezone: "Asia/Baghdad", defaultMethod: "UmmAlQura" },
  { id: "istanbul", cityAr: "إسطنبول", countryAr: "تركيا", lat: 41.0082, lng: 28.9784, timezone: "Europe/Istanbul", defaultMethod: "MuslimWorldLeague" },
  { id: "london", cityAr: "لندن", countryAr: "المملكة المتحدة", lat: 51.5072, lng: -0.1276, timezone: "Europe/London", defaultMethod: "MuslimWorldLeague" },
];

export type PrayerNameKey = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

export interface PrayerTimeItem {
  key: PrayerNameKey;
  labelAr: string;
  timeIso: string;
  timeFormatted: string;
  isMandatory: boolean;
}

export interface CalculatedPrayers {
  cityAr: string;
  countryAr: string;
  lat: number;
  lng: number;
  method: PrayerMethodKey;
  timezone: string;
  prayers: PrayerTimeItem[];
  nextPrayer: {
    key: PrayerNameKey;
    labelAr: string;
    timeIso: string;
    timeFormatted: string;
    isTomorrow: boolean;
  };
  middleOfTheNight: string;
  lastThirdOfTheNight: string;
}

function getMethodParams(method: PrayerMethodKey): CalculationParameters {
  switch (method) {
    case "MuslimWorldLeague":
      return CalculationMethod.MuslimWorldLeague();
    case "Egyptian":
      return CalculationMethod.Egyptian();
    case "Karachi":
      return CalculationMethod.Karachi();
    case "NorthAmerica":
      return CalculationMethod.NorthAmerica();
    case "Dubai":
      return CalculationMethod.Dubai();
    case "Qatar":
      return CalculationMethod.Qatar();
    case "Kuwait":
      return CalculationMethod.Kuwait();
    case "UmmAlQura":
    default:
      return CalculationMethod.UmmAlQura();
  }
}

export function formatTimeAr(date: Date, timezone?: string): string {
  try {
    return new Intl.DateTimeFormat("ar-SA", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      ...(timezone ? { timeZone: timezone } : {}),
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat("ar-EG", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(date);
  }
}

export function calculatePrayerSchedule(options: {
  lat: number;
  lng: number;
  method?: PrayerMethodKey;
  cityAr?: string;
  countryAr?: string;
  timezone?: string;
  now?: Date;
}): CalculatedPrayers {
  const {
    lat,
    lng,
    method = "UmmAlQura",
    cityAr = "مكة المكرمة",
    countryAr = "السعودية",
    timezone,
    now = new Date(),
  } = options;

  const coords = new Coordinates(lat, lng);
  const params = getMethodParams(method);
  const pt = new PrayerTimes(coords, now, params);
  const sunnah = new SunnahTimes(pt);

  const list: PrayerTimeItem[] = [
    { key: "fajr", labelAr: "الفجر", timeIso: pt.fajr.toISOString(), timeFormatted: formatTimeAr(pt.fajr, timezone), isMandatory: true },
    { key: "sunrise", labelAr: "الشروق", timeIso: pt.sunrise.toISOString(), timeFormatted: formatTimeAr(pt.sunrise, timezone), isMandatory: false },
    { key: "dhuhr", labelAr: "الظهر", timeIso: pt.dhuhr.toISOString(), timeFormatted: formatTimeAr(pt.dhuhr, timezone), isMandatory: true },
    { key: "asr", labelAr: "العصر", timeIso: pt.asr.toISOString(), timeFormatted: formatTimeAr(pt.asr, timezone), isMandatory: true },
    { key: "maghrib", labelAr: "المغرب", timeIso: pt.maghrib.toISOString(), timeFormatted: formatTimeAr(pt.maghrib, timezone), isMandatory: true },
    { key: "isha", labelAr: "العشاء", timeIso: pt.isha.toISOString(), timeFormatted: formatTimeAr(pt.isha, timezone), isMandatory: true },
  ];

  const mandatoryUpcoming = list.find(
    (item) => item.isMandatory && new Date(item.timeIso).getTime() > now.getTime()
  );

  let nextPrayer: CalculatedPrayers["nextPrayer"];
  if (mandatoryUpcoming) {
    nextPrayer = {
      key: mandatoryUpcoming.key,
      labelAr: mandatoryUpcoming.labelAr,
      timeIso: mandatoryUpcoming.timeIso,
      timeFormatted: mandatoryUpcoming.timeFormatted,
      isTomorrow: false,
    };
  } else {
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const tomorrowPt = new PrayerTimes(coords, tomorrow, params);
    nextPrayer = {
      key: "fajr",
      labelAr: "الفجر",
      timeIso: tomorrowPt.fajr.toISOString(),
      timeFormatted: formatTimeAr(tomorrowPt.fajr, timezone),
      isTomorrow: true,
    };
  }

  return {
    cityAr,
    countryAr,
    lat,
    lng,
    method,
    timezone: timezone ?? "Asia/Riyadh",
    prayers: list,
    nextPrayer,
    middleOfTheNight: formatTimeAr(sunnah.middleOfTheNight, timezone),
    lastThirdOfTheNight: formatTimeAr(sunnah.lastThirdOfTheNight, timezone),
  };
}

export function findNearestCity(lat: number, lng: number): CityPreset {
  let best = CITY_PRESETS[0];
  let bestDist = Infinity;
  for (const city of CITY_PRESETS) {
    const d = Math.hypot(city.lat - lat, city.lng - lng);
    if (d < bestDist) {
      bestDist = d;
      best = city;
    }
  }
  return best;
}
