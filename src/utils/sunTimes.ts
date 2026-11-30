import { SunLocationInfo } from '../types';

export interface ComputedSunTimes {
  sunrise: Date | null;
  sunset: Date | null;
  sunriseFormatted: string;
  sunsetFormatted: string;
  isDarkNow: boolean;
  status: 'daylight' | 'after-sunset' | 'polar-night' | 'midnight-sun';
}

const SUN_COORDS_STORAGE_KEY = 'tensorplay_sun_coords_v1';

const TIMEZONE_COORDS_MAP: Record<string, { lat: number; lng: number; label: string }> = {
  'Asia/Kolkata': { lat: 28.6139, lng: 77.209, label: 'India (IST)' },
  'Asia/Calcutta': { lat: 22.5726, lng: 88.3639, label: 'India (IST)' },
  'Asia/Dubai': { lat: 25.2048, lng: 55.2708, label: 'Dubai (GST)' },
  'Asia/Singapore': { lat: 1.3521, lng: 103.8198, label: 'Singapore (SGT)' },
  'Asia/Tokyo': { lat: 35.6762, lng: 139.6503, label: 'Tokyo (JST)' },
  'Asia/Seoul': { lat: 37.5665, lng: 126.978, label: 'Seoul (KST)' },
  'Asia/Shanghai': { lat: 31.2304, lng: 121.4737, label: 'Shanghai (CST)' },
  'Asia/Karachi': { lat: 24.8607, lng: 67.0011, label: 'Karachi (PKT)' },
  'Asia/Dhaka': { lat: 23.8103, lng: 90.4125, label: 'Dhaka (BST)' },
  'Europe/London': { lat: 51.5072, lng: -0.1276, label: 'London (GMT/BST)' },
  'Europe/Berlin': { lat: 52.52, lng: 13.405, label: 'Berlin (CET)' },
  'Europe/Paris': { lat: 48.8566, lng: 2.3522, label: 'Paris (CET)' },
  'Europe/Amsterdam': { lat: 52.3676, lng: 4.9041, label: 'Amsterdam (CET)' },
  'America/Los_Angeles': { lat: 37.7749, lng: -122.4194, label: 'US Pacific' },
  'America/Denver': { lat: 39.7392, lng: -104.9903, label: 'US Mountain' },
  'America/Chicago': { lat: 41.8781, lng: -87.6298, label: 'US Central' },
  'America/New_York': { lat: 40.7128, lng: -74.006, label: 'US Eastern' },
  'America/Toronto': { lat: 43.6532, lng: -79.3832, label: 'Toronto (EST)' },
  'America/Sao_Paulo': { lat: -23.5505, lng: -46.6333, label: 'Sao Paulo (BRT)' },
  'Australia/Sydney': { lat: -33.8688, lng: 151.2093, label: 'Sydney (AEST)' },
  'Pacific/Auckland': { lat: -36.8509, lng: 174.7645, label: 'Auckland (NZST)' },
};

const degToRad = (deg: number) => (deg * Math.PI) / 180;
const radToDeg = (rad: number) => (rad * 180) / Math.PI;
const normalizeDeg = (deg: number) => ((deg % 360) + 360) % 360;
const normalizeHours = (hours: number) => ((hours % 24) + 24) % 24;

/**
 * Estimates coordinates from the user's browser IANA timezone & UTC offset
 * so local sunset calculation works automatically even before GPS permission.
 */
export function estimateCoordinatesFromTimezone(): SunLocationInfo {
  let tz = 'Local Timezone';
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Timezone';
  } catch {
    tz = 'Local Timezone';
  }

  const mapped = TIMEZONE_COORDS_MAP[tz];
  if (mapped) {
    return {
      latitude: mapped.lat,
      longitude: mapped.lng,
      source: 'timezone',
      label: mapped.label,
      updatedAt: new Date().toISOString(),
    };
  }

  // Mathematical longitude fallback from local timezone offset (getTimezoneOffset is minutes west of UTC)
  const offsetHours = -new Date().getTimezoneOffset() / 60;
  const approxLng = Math.max(-180, Math.min(180, offsetHours * 15));
  const approxLat = 28.0; // Mid-northern hemisphere fallback

  return {
    latitude: approxLat,
    longitude: approxLng,
    source: 'timezone',
    label: tz.replace(/_/g, ' '),
    updatedAt: new Date().toISOString(),
  };
}

export function loadSavedSunLocation(): SunLocationInfo {
  try {
    const raw = localStorage.getItem(SUN_COORDS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SunLocationInfo;
      if (
        typeof parsed.latitude === 'number' &&
        typeof parsed.longitude === 'number' &&
        Number.isFinite(parsed.latitude) &&
        Number.isFinite(parsed.longitude)
      ) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return estimateCoordinatesFromTimezone();
}

export function saveSunLocation(info: SunLocationInfo): void {
  try {
    localStorage.setItem(SUN_COORDS_STORAGE_KEY, JSON.stringify(info));
  } catch {
    // ignore storage errors
  }
}

export function clearSavedSunLocation(): SunLocationInfo {
  try {
    localStorage.removeItem(SUN_COORDS_STORAGE_KEY);
  } catch {
    // ignore
  }
  return estimateCoordinatesFromTimezone();
}

function calcSunEventLocalDate(
  now: Date,
  latitude: number,
  longitude: number,
  isSunrise: boolean
): { date: Date | null; polarState: 'normal' | 'polar-night' | 'midnight-sun' } {
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();

  // Day of year N (1..366)
  const startOfYear = new Date(year, 0, 0);
  const currentLocalDay = new Date(year, month, day);
  const dayOfYear = Math.round((currentLocalDay.getTime() - startOfYear.getTime()) / 86400000);

  const lngHour = longitude / 15;
  const approxTime = dayOfYear + ((isSunrise ? 6 : 18) - lngHour) / 24;

  const meanAnomaly = 0.9856 * approxTime - 3.289;
  const trueLng = normalizeDeg(
    meanAnomaly +
      1.916 * Math.sin(degToRad(meanAnomaly)) +
      0.02 * Math.sin(degToRad(2 * meanAnomaly)) +
      282.634
  );

  let rightAscension = normalizeDeg(radToDeg(Math.atan(0.91764 * Math.tan(degToRad(trueLng)))));
  const lQuadrant = Math.floor(trueLng / 90) * 90;
  const raQuadrant = Math.floor(rightAscension / 90) * 90;
  rightAscension = (rightAscension + (lQuadrant - raQuadrant)) / 15;

  const sinDec = 0.39782 * Math.sin(degToRad(trueLng));
  const cosDec = Math.cos(Math.asin(sinDec));

  // Official sunrise/sunset zenith = 90 deg 50 min (90.83333 deg)
  const cosH =
    (Math.cos(degToRad(90.83333)) - sinDec * Math.sin(degToRad(latitude))) /
    (cosDec * Math.cos(degToRad(latitude)));

  if (cosH > 1) {
    return { date: null, polarState: 'polar-night' };
  }
  if (cosH < -1) {
    return { date: null, polarState: 'midnight-sun' };
  }

  const hourAngleDeg = radToDeg(Math.acos(cosH));
  const hourAngle = (isSunrise ? 360 - hourAngleDeg : hourAngleDeg) / 15;

  const localMeanTime = hourAngle + rightAscension - 0.06571 * approxTime - 6.622;
  const utcHours = normalizeHours(localMeanTime - lngHour);

  // Convert UTC hours into local hours on the user's current calendar date
  const tzOffsetHours = -now.getTimezoneOffset() / 60;
  const localHours = normalizeHours(utcHours + tzOffsetHours);

  const eventDate = new Date(year, month, day, 0, 0, 0, 0);
  eventDate.setMilliseconds(Math.round(localHours * 3600000));

  return { date: eventDate, polarState: 'normal' };
}

export function formatSunTime(date: Date | null): string {
  if (!date) return '--:--';
  try {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  } catch {
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }
}

/**
 * Calculates local sunrise & sunset times and whether dark mode should currently be active.
 */
export function computeSunTimes(
  now: Date,
  latitude: number,
  longitude: number
): ComputedSunTimes {
  const rise = calcSunEventLocalDate(now, latitude, longitude, true);
  const set = calcSunEventLocalDate(now, latitude, longitude, false);

  if (rise.polarState === 'polar-night' || set.polarState === 'polar-night') {
    return {
      sunrise: null,
      sunset: null,
      sunriseFormatted: '--:--',
      sunsetFormatted: '--:--',
      isDarkNow: true,
      status: 'polar-night',
    };
  }

  if (rise.polarState === 'midnight-sun' || set.polarState === 'midnight-sun') {
    return {
      sunrise: null,
      sunset: null,
      sunriseFormatted: '--:--',
      sunsetFormatted: '--:--',
      isDarkNow: false,
      status: 'midnight-sun',
    };
  }

  const sunriseDate = rise.date!;
  const sunsetDate = set.date!;
  const nowMs = now.getTime();
  const isDaylight = nowMs >= sunriseDate.getTime() && nowMs < sunsetDate.getTime();

  return {
    sunrise: sunriseDate,
    sunset: sunsetDate,
    sunriseFormatted: formatSunTime(sunriseDate),
    sunsetFormatted: formatSunTime(sunsetDate),
    isDarkNow: !isDaylight,
    status: isDaylight ? 'daylight' : 'after-sunset',
  };
}

export function requestBrowserSunLocation(): Promise<SunLocationInfo> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation is not supported in this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        const info: SunLocationInfo = {
          latitude: lat,
          longitude: lng,
          source: 'gps',
          label: `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lng).toFixed(2)}°${lng >= 0 ? 'E' : 'W'}`,
          updatedAt: new Date().toISOString(),
        };
        saveSunLocation(info);
        resolve(info);
      },
      (err) => {
        reject(new Error(err.message || 'Location permission was declined.'));
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 6 * 60 * 60 * 1000,
      }
    );
  });
}
