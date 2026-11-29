// The sun over the valley and the five prayers, in the sun's own time at Granada (37.18° N, 3.60° W). Pure
// arithmetic, no clock of the computer's: the game's date and hour go in, the sun's height and the prayers come out.
//
// The prayer times follow the common astronomical rules: Fajr when the sun is 18° below the horizon before dawn,
// Dhuhr just after the sun's height at noon, Asr when a thing's shadow is its own length plus its noon shadow (the
// rule of the Maliki school, followed in al-Andalus), Maghrib at sunset, and Isha when the sun is 17° below the
// horizon after dusk. Times are in local solar time, so noon is always near 12:00; they are a game's, for its clock.

export const LATITUDE = 37.18;
const RAD = Math.PI / 180;

/** The sun's declination, in degrees, on a day of the year (1 to 365). */
export function declination(dayOfYear: number): number {
  return -23.44 * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10));
}

/** The sun's height above the horizon (degrees) and its bearing from north (degrees) at an hour of solar time. */
export function sunAt(dayOfYear: number, hour: number, latitude = LATITUDE): { elevation: number; azimuth: number } {
  const d = declination(dayOfYear) * RAD;
  const lat = latitude * RAD;
  const h = (hour - 12) * 15 * RAD;
  const sinEl = Math.sin(lat) * Math.sin(d) + Math.cos(lat) * Math.cos(d) * Math.cos(h);
  const el = Math.asin(Math.max(-1, Math.min(1, sinEl)));
  const cosAz = (Math.sin(d) - Math.sin(el) * Math.sin(lat)) / (Math.cos(el) * Math.cos(lat));
  let az = Math.acos(Math.max(-1, Math.min(1, cosAz))) / RAD;
  if (hour > 12) az = 360 - az;
  return { elevation: el / RAD, azimuth: az };
}

/** The hour (solar time) at which the sun stands at `angle` degrees, before noon or after it; null if it never does. */
function hourAtAngle(dayOfYear: number, angle: number, afterNoon: boolean, latitude = LATITUDE): number | null {
  const d = declination(dayOfYear) * RAD;
  const lat = latitude * RAD;
  const cosH = (Math.sin(angle * RAD) - Math.sin(lat) * Math.sin(d)) / (Math.cos(lat) * Math.cos(d));
  if (cosH < -1 || cosH > 1) return null;
  const h = Math.acos(cosH) / RAD / 15;
  return afterNoon ? 12 + h : 12 - h;
}

export type Prayer = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";
export const PRAYERS: readonly Prayer[] = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

/** The five prayers of a day, in hours of solar time. */
export function prayerTimes(dayOfYear: number, latitude = LATITUDE): Record<Prayer, number> {
  const d = declination(dayOfYear);
  // Asr: the sun's height at which a shadow is its own length plus the noon shadow.
  const noonShadow = Math.tan(Math.abs(latitude - d) * RAD);
  const asrAngle = Math.atan(1 / (1 + noonShadow)) / RAD;
  return {
    fajr: hourAtAngle(dayOfYear, -18, false, latitude) ?? 4,
    dhuhr: 12 + 4 / 60,
    asr: hourAtAngle(dayOfYear, asrAngle, true, latitude) ?? 16,
    maghrib: hourAtAngle(dayOfYear, -0.833, true, latitude) ?? 19,
    isha: hourAtAngle(dayOfYear, -17, true, latitude) ?? 21,
  };
}

/** Day of the year (1–365) of a date. */
export function dayOfYear(date: Date): number {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  return Math.floor((date.getTime() - start) / 86_400_000) + 1;
}

/**
 * Where the people who go to a prayer are, at an hour: 0 at home, 1 at the mosque. They set off 35 minutes before
 * the prayer, are there by its time, stay 20 minutes, and are home 35 minutes after that. Null outside every prayer.
 */
export function towardMosque(hour: number, times: Record<Prayer, number>): { prayer: Prayer; at: number; going: boolean } | null {
  const GO = 35 / 60;
  const STAY = 20 / 60;
  for (const p of PRAYERS) {
    const t = times[p];
    if (hour >= t - GO && hour < t) return { prayer: p, at: (hour - (t - GO)) / GO, going: true };
    if (hour >= t && hour < t + STAY) return { prayer: p, at: 1, going: true };
    if (hour >= t + STAY && hour < t + STAY + GO) return { prayer: p, at: 1 - (hour - (t + STAY)) / GO, going: false };
  }
  return null;
}
