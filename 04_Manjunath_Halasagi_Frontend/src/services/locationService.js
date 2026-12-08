/**
 * FraudShield AI - Location & Regional Language Service
 * 
 * Maps user geolocation (via browser GPS, reverse geocoding, or state centroid proximity)
 * to India's official regional languages.
 */

// Official State Centroids & Major Tech/Financial Centers for Indian Language Mapping
const REGION_CENTROIDS = [
  { state: 'Karnataka', city: 'Bengaluru', code: 'kn', label: 'ಕನ್ನಡ', english: 'Kannada', lat: 12.9716, lon: 77.5946, zone: 'South India' },
  { state: 'Maharashtra', city: 'Mumbai', code: 'mr', label: 'मराठी', english: 'Marathi', lat: 19.0760, lon: 72.8777, zone: 'Western India' },
  { state: 'Tamil Nadu', city: 'Chennai', code: 'ta', label: 'தமிழ்', english: 'Tamil', lat: 13.0827, lon: 80.2707, zone: 'South India' },
  { state: 'Telangana', city: 'Hyderabad', code: 'te', label: 'తెలుగు', english: 'Telugu', lat: 17.3850, lon: 78.4867, zone: 'South India' },
  { state: 'Andhra Pradesh', city: 'Visakhapatnam', code: 'te', label: 'తెలుగు', english: 'Telugu', lat: 17.6868, lon: 83.2185, zone: 'South India' },
  { state: 'Kerala', city: 'Kochi', code: 'ml', label: 'മലയാളം', english: 'Malayalam', lat: 9.9312, lon: 76.2673, zone: 'South India' },
  { state: 'Gujarat', city: 'Ahmedabad', code: 'gu', label: 'ગુજરાતી', english: 'Gujarati', lat: 23.0225, lon: 72.5714, zone: 'Western India' },
  { state: 'West Bengal', city: 'Kolkata', code: 'bn', label: 'বাংলা', english: 'Bengali', lat: 22.5726, lon: 88.3639, zone: 'Eastern India' },
  { state: 'Punjab', city: 'Chandigarh', code: 'pa', label: 'ਪੰਜਾਬੀ', english: 'Punjabi', lat: 30.7333, lon: 76.7794, zone: 'Northern India' },
  { state: 'Odisha', city: 'Bhubaneswar', code: 'or', label: 'ଓଡ଼ିଆ', english: 'Odia', lat: 20.2961, lon: 85.8245, zone: 'Eastern India' },
  { state: 'Assam', city: 'Guwahati', code: 'as', label: 'অসমীয়া', english: 'Assamese', lat: 26.1445, lon: 91.7362, zone: 'North-East India' },
  { state: 'Delhi NCR', city: 'New Delhi', code: 'hi', label: 'हिन्दी', english: 'Hindi', lat: 28.6139, lon: 77.2090, zone: 'Northern India' },
  { state: 'Uttar Pradesh', city: 'Lucknow', code: 'hi', label: 'हिन्दी', english: 'Hindi', lat: 26.8467, lon: 80.9462, zone: 'Northern India' },
  { state: 'Rajasthan', city: 'Jaipur', code: 'hi', label: 'हिन्दी', english: 'Hindi', lat: 26.9124, lon: 75.7873, zone: 'Northern India' },
  { state: 'Madhya Pradesh', city: 'Bhopal', code: 'hi', label: 'हिन्दी', english: 'Hindi', lat: 23.2599, lon: 77.4126, zone: 'Central India' },
  { state: 'Bihar', city: 'Patna', code: 'hi', label: 'हिन्दी', english: 'Hindi', lat: 25.5941, lon: 85.1376, zone: 'Eastern India' },
  { state: 'Jammu and Kashmir', city: 'Srinagar', code: 'ur', label: 'اردو', english: 'Urdu', lat: 34.0837, lon: 74.7973, zone: 'Northern India' },
];

export const STATE_NAME_MAP = {
  karnataka: { code: 'kn', label: 'ಕನ್ನಡ', english: 'Kannada', state: 'Karnataka' },
  maharashtra: { code: 'mr', label: 'मराठी', english: 'Marathi', state: 'Maharashtra' },
  'tamil nadu': { code: 'ta', label: 'தமிழ்', english: 'Tamil', state: 'Tamil Nadu' },
  telangana: { code: 'te', label: 'తెలుగు', english: 'Telugu', state: 'Telangana' },
  'andhra pradesh': { code: 'te', label: 'తెలుగు', english: 'Telugu', state: 'Andhra Pradesh' },
  kerala: { code: 'ml', label: 'മലയാളം', english: 'Malayalam', state: 'Kerala' },
  gujarat: { code: 'gu', label: 'ગુજરાતી', english: 'Gujarati', state: 'Gujarat' },
  'west bengal': { code: 'bn', label: 'বাংলা', english: 'Bengali', state: 'West Bengal' },
  punjab: { code: 'pa', label: 'ਪੰਜਾਬੀ', english: 'Punjabi', state: 'Punjab' },
  odisha: { code: 'or', label: 'ଓଡ଼ିଆ', english: 'Odia', state: 'Odisha' },
  assam: { code: 'as', label: 'অসমীয়া', english: 'Assamese', state: 'Assam' },
  delhi: { code: 'hi', label: 'हिन्दी', english: 'Hindi', state: 'Delhi' },
  'uttar pradesh': { code: 'hi', label: 'हिन्दी', english: 'Hindi', state: 'Uttar Pradesh' },
  rajasthan: { code: 'hi', label: 'हिन्दी', english: 'Hindi', state: 'Rajasthan' },
  'madhya pradesh': { code: 'hi', label: 'हिन्दी', english: 'Hindi', state: 'Madhya Pradesh' },
  bihar: { code: 'hi', label: 'हिन्दी', english: 'Hindi', state: 'Bihar' },
  haryana: { code: 'hi', label: 'हिन्दी', english: 'Hindi', state: 'Haryana' },
  'jammu and kashmir': { code: 'ur', label: 'اردو', english: 'Urdu', state: 'Jammu & Kashmir' },
};

/**
 * Calculates distance between two coordinates in kilometers (Haversine formula)
 */
function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Map coordinates to nearest Indian state & language
 */
export function findNearestRegion(lat, lon) {
  let closest = REGION_CENTROIDS[0];
  let minDistance = Infinity;

  for (const reg of REGION_CENTROIDS) {
    const dist = getDistanceKm(lat, lon, reg.lat, reg.lon);
    if (dist < minDistance) {
      minDistance = dist;
      closest = reg;
    }
  }

  return {
    state: closest.state,
    city: closest.city,
    code: closest.code,
    label: closest.label,
    english: closest.english,
    zone: closest.zone,
    distanceKm: Math.round(minDistance),
    source: 'GPS Centroid Proximity',
  };
}

/**
 * Default fallback region (Karnataka - Belagavi / Bengaluru)
 */
export const DEFAULT_REGION = {
  state: 'Karnataka',
  city: 'Bengaluru',
  code: 'kn',
  label: 'ಕನ್ನಡ',
  english: 'Kannada',
  zone: 'South India',
  source: 'Institutional Default (Karnataka)',
};

/**
 * Detect user's location via HTML5 Geolocation API, with state name reverse resolution
 */
export async function detectUserRegionalLanguage() {
  // Check if browser supports geolocation
  if (!navigator.geolocation) {
    return DEFAULT_REGION;
  }

  return new Promise((resolve) => {
    // Timeout of 6 seconds so user UI is never blocked
    const timeoutId = setTimeout(() => {
      resolve(DEFAULT_REGION);
    }, 6000);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        clearTimeout(timeoutId);
        const { latitude, longitude } = position.coords;

        // 1. First attempt fast reverse geocoding via OpenStreetMap Nominatim
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 2500);

          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`,
            { signal: controller.signal }
          );
          clearTimeout(timer);

          if (res.ok) {
            const data = await res.json();
            const stateRaw = (data?.address?.state || data?.address?.province || '').toLowerCase().trim();

            for (const [key, mapping] of Object.entries(STATE_NAME_MAP)) {
              if (stateRaw.includes(key)) {
                return resolve({
                  state: mapping.state,
                  city: data?.address?.city || data?.address?.town || data?.address?.county || 'Local Area',
                  code: mapping.code,
                  label: mapping.label,
                  english: mapping.english,
                  zone: 'India',
                  source: 'GPS Reverse Geocode',
                });
              }
            }
          }
        } catch (_) {
          // Geocode API timeout or blocked; fallback to instant centroid matching
        }

        // 2. Instant geometric centroid proximity matching
        const nearest = findNearestRegion(latitude, longitude);
        resolve(nearest);
      },
      () => {
        // Geolocation denied or failed; return default Karnataka
        clearTimeout(timeoutId);
        resolve(DEFAULT_REGION);
      },
      {
        enableHighAccuracy: false,
        timeout: 5000,
        maximumAge: 600000, // cache for 10 minutes
      }
    );
  });
}

