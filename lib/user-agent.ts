/** Navegador e sistema de um user agent, para mostrar sessões de um jeito legível. */

const BROWSERS: ReadonlyArray<[RegExp, string]> = [
  [/Edg(e|A|iOS)?\//, "Edge"],
  [/OPR\/|Opera/, "Opera"],
  [/SamsungBrowser\//, "Samsung Internet"],
  [/Firefox\/|FxiOS\//, "Firefox"],
  [/CriOS\/|Chrome\//, "Chrome"],
  [/Version\/[\d.]+.*Safari\//, "Safari"],
];

const SYSTEMS: ReadonlyArray<[RegExp, string]> = [
  [/iPhone/, "iPhone"],
  [/iPad/, "iPad"],
  [/Android/, "Android"],
  [/Windows/, "Windows"],
  [/CrOS/, "ChromeOS"],
  [/Macintosh|Mac OS X/, "macOS"],
  [/Linux/, "Linux"],
];

const MOBILE_SYSTEMS = new Set(["iPhone", "iPad", "Android"]);

const match = (userAgent: string, rules: ReadonlyArray<[RegExp, string]>) =>
  rules.find(([pattern]) => pattern.test(userAgent))?.[1] ?? null;

export type DeviceInfo = { label: string; mobile: boolean };

/** "Mozilla/5.0 (Linux; Android 16; Pixel 10) … Chrome/…" → "Chrome on Android". */
export function describeDevice(userAgent: string): DeviceInfo {
  const value = userAgent.trim();
  // Já vem legível (ex.: "Chrome on Linux"): mantém
  if (value && !/Mozilla\/|AppleWebKit|Gecko\//.test(value)) {
    return { label: value, mobile: /iphone|ipad|android|mobile/i.test(value) };
  }

  const browser = match(value, BROWSERS);
  const system = match(value, SYSTEMS);
  const mobile = system !== null && MOBILE_SYSTEMS.has(system);

  if (browser && system) return { label: `${browser} on ${system}`, mobile };
  if (browser || system) return { label: (browser ?? system)!, mobile };
  return { label: "Unknown device", mobile: false };
}
