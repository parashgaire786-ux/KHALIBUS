export interface NepalHubCoordinate {
  id: string;
  name: string;
  aliases: string[];
  province: string;
  lat: number;
  lng: number;
}

export const NEPAL_CITY_COORDINATES: NepalHubCoordinate[] = [
  { id: 'kathmandu', name: 'Kathmandu', aliases: ['ktm', 'kalanki', 'gongabu', 'koteshwor'], province: 'Bagmati', lat: 27.7172, lng: 85.324 },
  { id: 'lalitpur', name: 'Lalitpur', aliases: ['patan', 'satdobato', 'ekantakuna'], province: 'Bagmati', lat: 27.6644, lng: 85.3188 },
  { id: 'bhaktapur', name: 'Bhaktapur', aliases: ['suryabinayak', 'thimi'], province: 'Bagmati', lat: 27.671, lng: 85.4298 },
  { id: 'dhulikhel', name: 'Dhulikhel', aliases: ['banepa', 'kavre'], province: 'Bagmati', lat: 27.6221, lng: 85.5428 },
  { id: 'malekhu', name: 'Malekhu', aliases: ['dhading', 'galchhi'], province: 'Bagmati', lat: 27.8077, lng: 84.8239 },
  { id: 'mugling', name: 'Mugling', aliases: ['kurintar', 'abukhaireni'], province: 'Bagmati', lat: 27.854, lng: 84.5608 },
  { id: 'narayanghat', name: 'Narayanghat', aliases: ['chitwan', 'bharatpur', 'sauraha'], province: 'Bagmati', lat: 27.7014, lng: 84.4267 },
  { id: 'hetauda', name: 'Hetauda', aliases: ['makwanpur'], province: 'Bagmati', lat: 27.4291, lng: 85.0322 },
  { id: 'sindhuli', name: 'Sindhuli', aliases: ['sindhulimadhi', 'khurkot'], province: 'Bagmati', lat: 27.2569, lng: 85.9713 },
  { id: 'pokhara', name: 'Pokhara', aliases: ['prithvi chowk', 'lakeside', 'lekhnath'], province: 'Gandaki', lat: 28.2096, lng: 83.9856 },
  { id: 'dumre', name: 'Dumre', aliases: ['bandipur', 'damauli'], province: 'Gandaki', lat: 27.9438, lng: 84.4079 },
  { id: 'baglung', name: 'Baglung', aliases: ['kushma', 'parbat', 'beni'], province: 'Gandaki', lat: 28.2719, lng: 83.5898 },
  { id: 'butwal', name: 'Butwal', aliases: ['traffic chowk', 'golpark', 'rupandehi'], province: 'Lumbini', lat: 27.6866, lng: 83.4323 },
  { id: 'bhairahawa', name: 'Bhairahawa', aliases: ['siddharthanagar', 'lumbini', 'belahiya'], province: 'Lumbini', lat: 27.5065, lng: 83.4508 },
  { id: 'tansen', name: 'Tansen', aliases: ['palpa'], province: 'Lumbini', lat: 27.8673, lng: 83.5467 },
  { id: 'bardaghat', name: 'Bardaghat', aliases: ['sunawal', 'parasi', 'kawasoti'], province: 'Lumbini', lat: 27.5567, lng: 83.7889 },
  { id: 'dang', name: 'Ghorahi', aliases: ['dang', 'tulsipur', 'lamahi'], province: 'Lumbini', lat: 28.0488, lng: 82.4878 },
  { id: 'nepalgunj', name: 'Nepalgunj', aliases: ['kohalpur', 'banke'], province: 'Lumbini', lat: 28.05, lng: 81.6167 },
  { id: 'surkhet', name: 'Birendranagar', aliases: ['surkhet'], province: 'Karnali', lat: 28.6, lng: 81.6333 },
  { id: 'dhangadhi', name: 'Dhangadhi', aliases: ['attariya', 'kailali', 'mahendranagar'], province: 'Sudurpashchim', lat: 28.7014, lng: 80.5898 },
  { id: 'birgunj', name: 'Birgunj', aliases: ['pathlaiya', 'simara', 'parsa'], province: 'Madhesh', lat: 27.0104, lng: 84.8774 },
  { id: 'janakpur', name: 'Janakpur', aliases: ['bardibas', 'dhalkebar'], province: 'Madhesh', lat: 26.7271, lng: 85.9407 },
  { id: 'biratnagar', name: 'Biratnagar', aliases: ['morang', 'duhabi'], province: 'Koshi', lat: 26.4525, lng: 87.2718 },
  { id: 'itahari', name: 'Itahari', aliases: ['dharan', 'sunsari'], province: 'Koshi', lat: 26.6646, lng: 87.2718 },
  { id: 'birtamode', name: 'Birtamode', aliases: ['jhapa', 'damak', 'kakarvitta'], province: 'Koshi', lat: 26.6431, lng: 87.9896 },
];

export const NEPAL_TRUNK_LINKS: Array<[string, string]> = [
  ['dhangadhi', 'nepalgunj'],
  ['nepalgunj', 'surkhet'],
  ['nepalgunj', 'dang'],
  ['dang', 'butwal'],
  ['butwal', 'bhairahawa'],
  ['butwal', 'tansen'],
  ['tansen', 'pokhara'],
  ['pokhara', 'baglung'],
  ['butwal', 'bardaghat'],
  ['bardaghat', 'narayanghat'],
  ['narayanghat', 'mugling'],
  ['mugling', 'dumre'],
  ['dumre', 'pokhara'],
  ['mugling', 'malekhu'],
  ['malekhu', 'kathmandu'],
  ['kathmandu', 'lalitpur'],
  ['kathmandu', 'bhaktapur'],
  ['bhaktapur', 'dhulikhel'],
  ['dhulikhel', 'sindhuli'],
  ['sindhuli', 'janakpur'],
  ['narayanghat', 'hetauda'],
  ['hetauda', 'birgunj'],
  ['hetauda', 'janakpur'],
  ['janakpur', 'itahari'],
  ['itahari', 'biratnagar'],
  ['itahari', 'birtamode'],
];

export function findNepalHub(label: string): NepalHubCoordinate | null {
  const clean = label.trim().toLowerCase();
  if (!clean) return null;

  for (const hub of NEPAL_CITY_COORDINATES) {
    if (
      hub.name.toLowerCase() === clean ||
      hub.id === clean ||
      hub.aliases.some((a) => clean.includes(a) || a.includes(clean)) ||
      clean.includes(hub.name.toLowerCase())
    ) {
      return hub;
    }
  }
  return null;
}

export function haversineDistanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export interface EstimatedCorridorRoute {
  originHub: NepalHubCoordinate | null;
  destinationHub: NepalHubCoordinate | null;
  waypointHubs: NepalHubCoordinate[];
  straightLineKm: number | null;
  estimatedHighwayKm: number | null;
  estimatedDurationLabel: string | null;
}

const NEPAL_HIGHWAY_TERRAIN_FACTOR = 1.38;
const AVERAGE_CORRIDOR_SPEED_KMH = 38;

export function estimateNepalCorridorRoute(
  origin: string,
  destination: string,
  waypoints: string[] = [],
): EstimatedCorridorRoute {
  const originHub = findNepalHub(origin);
  const destinationHub = findNepalHub(destination);
  const waypointHubs = waypoints
    .map((w) => findNepalHub(w))
    .filter((h): h is NepalHubCoordinate => Boolean(h));

  if (!originHub || !destinationHub) {
    return {
      originHub,
      destinationHub,
      waypointHubs,
      straightLineKm: null,
      estimatedHighwayKm: null,
      estimatedDurationLabel: null,
    };
  }

  const points: NepalHubCoordinate[] = [originHub, ...waypointHubs, destinationHub];
  let totalStraightKm = 0;
  for (let i = 0; i < points.length - 1; i++) {
    totalStraightKm += haversineDistanceKm(points[i], points[i + 1]);
  }

  const straightLineKm = Math.round(totalStraightKm);
  const estimatedHighwayKm = Math.max(1, Math.round(totalStraightKm * NEPAL_HIGHWAY_TERRAIN_FACTOR));
  const totalMinutes = Math.max(
    15,
    Math.round((estimatedHighwayKm / AVERAGE_CORRIDOR_SPEED_KMH) * 60),
  );
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const estimatedDurationLabel =
    hours > 0 ? `${hours}h ${String(mins).padStart(2, '0')}m` : `${mins}m`;

  return {
    originHub,
    destinationHub,
    waypointHubs,
    straightLineKm,
    estimatedHighwayKm,
    estimatedDurationLabel,
  };
}
