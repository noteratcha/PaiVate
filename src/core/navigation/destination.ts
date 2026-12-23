/**
 * Destination of a Google Maps page (pure, no imports so the Node tests can load it).
 * The `@lat,lng` part of a Maps address is only the centre of the map, so it is
 * never used as a destination.
 */
export interface NavigationDestination {
  lat: number;
  lng: number;
  title: string;
}

const NUMBER = '(-?\\d{1,3}(?:\\.\\d+)?)';
const PLACE_PIN = new RegExp(`!3d${NUMBER}!4d${NUMBER}`, 'g');
const COORDINATES = new RegExp(`^\\s*${NUMBER}\\s*,\\s*${NUMBER}\\s*$`);

export function toDestination(
  lat: number,
  lng: number,
  title: string
): NavigationDestination | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat, lng, title: title.trim() || `${lat.toFixed(5)}, ${lng.toFixed(5)}` };
}

/** "13.7563, 100.5018" typed by the user or found in an address. */
export function parseCoordinates(text: string): NavigationDestination | null {
  const match = COORDINATES.exec(text);
  return match ? toDestination(Number(match[1]), Number(match[2]), '') : null;
}

function decode(text: string): string {
  try {
    return decodeURIComponent(text.replace(/\+/g, ' '));
  } catch {
    return text;
  }
}

function queryValue(url: string, name: string): string | null {
  const match = new RegExp(`[?&]${name}=([^&#]*)`).exec(url);
  return match ? decode(match[1] ?? '') : null;
}

export function parseMapsDestination(url: string): NavigationDestination | null {
  const name = decode(/\/maps\/place\/([^/@?]+)/.exec(url)?.[1] ?? '');

  // The last pin is the place that was opened, or the end of the route.
  const pins = [...url.matchAll(PLACE_PIN)];
  const pin = pins[pins.length - 1];
  if (pin) return toDestination(Number(pin[1]), Number(pin[2]), name);

  for (const key of ['destination', 'daddr', 'query', 'q', 'll']) {
    const found = parseCoordinates(queryValue(url, key) ?? '');
    if (found) return found;
  }
  return parseCoordinates(name);
}
