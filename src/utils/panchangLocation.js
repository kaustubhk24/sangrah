export const PANCHANG_LOCATION_STORAGE_KEY = 'panchang-location';

export const DEFAULT_PANCHANG_LOCATION = {
  label: 'पुणे, महाराष्ट्र',
  lat: 18.5204,
  lon: 73.8567,
  elevation: 10,
  timezone: 'Asia/Kolkata',
  timezoneOffset: 330,
};

const cityNames = {
  pune: 'पुणे',
  mumbai: 'मुंबई',
  nagpur: 'नागपूर',
  delhi: 'दिल्ली',
  bangalore: 'बेंगळुरू',
  chennai: 'चेन्नई',
  hyderabad: 'हैदराबाद',
  kolkata: 'कोलकाता',
  ahmedabad: 'अहमदाबाद',
  jaipur: 'जयपूर',
  lucknow: 'लखनऊ',
  kanpur: 'कानपूर',
  varanasi: 'वाराणसी',
  bhopal: 'भोपाळ',
  indore: 'इंदूर',
  raipur: 'रायपूर',
  patna: 'पाटणा',
  ranchi: 'रांची',
  guwahati: 'गुवाहाटी',
  dispur: 'दिसपूर',
  imphal: 'इंफाळ',
  shillong: 'शिलाँग',
  aizawl: 'आयझॉल',
  kohima: 'कोहिमा',
  itanagar: 'ईटानगर',
  gangtok: 'गंगटोक',
  panaji: 'पणजी',
  thiruvananthapuram: 'तिरुवनंतपुरम',
  kochi: 'कोची',
  bhubaneswar: 'भुवनेश्वर',
  visakhapatnam: 'विशाखापट्टणम',
  amaravati: 'अमरावती',
  gurgaon: 'गुरुग्राम',
  agartala: 'आगरतळा',
  chandigarh: 'चंदीगड',
  shimla: 'शिमला',
  dehradun: 'डेहराडून',
  srinagar: 'श्रीनगर',
  leh: 'लेह',
  portblair: 'पोर्ट ब्लेअर',
  puducherry: 'पुदुच्चेरी',
  daman: 'दमण',
  kavaratti: 'कवरत्ती',
};

export const PANCHANG_CITIES = [
  { id: 'pune', lat: 18.5204, lon: 73.8567, timezone: 'Asia/Kolkata' },
  { id: 'mumbai', lat: 19.0760, lon: 72.8777, timezone: 'Asia/Kolkata' },
  { id: 'nagpur', lat: 21.1458, lon: 79.0882, timezone: 'Asia/Kolkata' },
  { id: 'delhi', lat: 28.6139, lon: 77.2090, timezone: 'Asia/Kolkata' },
  { id: 'bangalore', lat: 12.9716, lon: 77.5946, timezone: 'Asia/Kolkata' },
  { id: 'chennai', lat: 13.0827, lon: 80.2707, timezone: 'Asia/Kolkata' },
  { id: 'hyderabad', lat: 17.3850, lon: 78.4867, timezone: 'Asia/Kolkata' },
  { id: 'kolkata', lat: 22.5726, lon: 88.3639, timezone: 'Asia/Kolkata' },
  { id: 'ahmedabad', lat: 23.0225, lon: 72.5714, timezone: 'Asia/Kolkata' },
  { id: 'jaipur', lat: 26.9124, lon: 75.7873, timezone: 'Asia/Kolkata' },
  { id: 'lucknow', lat: 26.8467, lon: 80.9462, timezone: 'Asia/Kolkata' },
  { id: 'kanpur', lat: 26.4499, lon: 80.3319, timezone: 'Asia/Kolkata' },
  { id: 'varanasi', lat: 25.3176, lon: 82.9739, timezone: 'Asia/Kolkata' },
  { id: 'bhopal', lat: 23.2599, lon: 77.4126, timezone: 'Asia/Kolkata' },
  { id: 'indore', lat: 22.7196, lon: 75.8577, timezone: 'Asia/Kolkata' },
  { id: 'raipur', lat: 21.2514, lon: 81.6296, timezone: 'Asia/Kolkata' },
  { id: 'patna', lat: 25.5941, lon: 85.1376, timezone: 'Asia/Kolkata' },
  { id: 'ranchi', lat: 23.3441, lon: 85.3096, timezone: 'Asia/Kolkata' },
  { id: 'guwahati', lat: 26.1445, lon: 91.7362, timezone: 'Asia/Kolkata' },
  { id: 'dispur', lat: 26.1445, lon: 91.7362, timezone: 'Asia/Kolkata' },
  { id: 'imphal', lat: 24.8170, lon: 93.9368, timezone: 'Asia/Kolkata' },
  { id: 'shillong', lat: 25.5788, lon: 91.8933, timezone: 'Asia/Kolkata' },
  { id: 'aizawl', lat: 23.7271, lon: 92.7176, timezone: 'Asia/Kolkata' },
  { id: 'kohima', lat: 25.6740, lon: 94.1109, timezone: 'Asia/Kolkata' },
  { id: 'itanagar', lat: 27.0844, lon: 93.6053, timezone: 'Asia/Kolkata' },
  { id: 'gangtok', lat: 27.3389, lon: 88.6065, timezone: 'Asia/Kolkata' },
  { id: 'panaji', lat: 15.4909, lon: 73.8278, timezone: 'Asia/Kolkata' },
  { id: 'thiruvananthapuram', lat: 8.5241, lon: 76.9366, timezone: 'Asia/Kolkata' },
  { id: 'kochi', lat: 9.9312, lon: 76.2673, timezone: 'Asia/Kolkata' },
  { id: 'bhubaneswar', lat: 20.2961, lon: 85.8245, timezone: 'Asia/Kolkata' },
  { id: 'visakhapatnam', lat: 17.6868, lon: 83.2185, timezone: 'Asia/Kolkata' },
  { id: 'amaravati', lat: 16.5072, lon: 80.5151, timezone: 'Asia/Kolkata' },
  { id: 'gurgaon', lat: 28.4595, lon: 77.0266, timezone: 'Asia/Kolkata' },
  { id: 'agartala', lat: 23.8315, lon: 91.2868, timezone: 'Asia/Kolkata' },
  { id: 'chandigarh', lat: 30.7333, lon: 76.7794, timezone: 'Asia/Kolkata' },
  { id: 'shimla', lat: 31.1048, lon: 77.1734, timezone: 'Asia/Kolkata' },
  { id: 'dehradun', lat: 30.3165, lon: 78.0322, timezone: 'Asia/Kolkata' },
  { id: 'srinagar', lat: 34.0837, lon: 74.7973, timezone: 'Asia/Kolkata' },
  { id: 'leh', lat: 34.1526, lon: 77.5771, timezone: 'Asia/Kolkata' },
  { id: 'portblair', lat: 11.6234, lon: 92.7265, timezone: 'Asia/Kolkata' },
  { id: 'puducherry', lat: 11.9416, lon: 79.8083, timezone: 'Asia/Kolkata' },
  { id: 'daman', lat: 20.3974, lon: 72.8328, timezone: 'Asia/Kolkata' },
  { id: 'kavaratti', lat: 10.5667, lon: 72.6167, timezone: 'Asia/Kolkata' },
];

export function getPanchangCityName(cityId) {
  return cityNames[cityId] || cityId;
}

export function getPanchangLocationLabel(preferences) {
  const location = preferences.location || DEFAULT_PANCHANG_LOCATION;

  if (preferences.locationMode === 'preset') {
    return getPanchangCityName(preferences.selectedCity);
  }

  if (preferences.locationMode === 'geo') {
    const numbers = new Intl.NumberFormat('mr-IN', { maximumFractionDigits: 2 });
    return `सध्याचे स्थान (${numbers.format(location.lat)}, ${numbers.format(location.lon)})`;
  }

  if (preferences.locationMode === 'custom') return 'सानुकूल स्थान';
  return 'सानुकूल स्थान';
}

export function getDefaultPanchangLocationPreferences() {
  return {
    location: { ...DEFAULT_PANCHANG_LOCATION },
    locationMode: 'preset',
    selectedCity: 'pune',
    customCoords: { lat: '', lon: '' },
  };
}

export function readPanchangLocationPreferences() {
  if (typeof window === 'undefined') return getDefaultPanchangLocationPreferences();

  try {
    const saved = JSON.parse(window.localStorage.getItem(PANCHANG_LOCATION_STORAGE_KEY) || 'null');
    const defaults = getDefaultPanchangLocationPreferences();
    if (!saved) return defaults;

    const city = saved.locationMode === 'preset'
      ? PANCHANG_CITIES.find((item) => item.id === saved.selectedCity)
      : null;
    const preferences = city
      ? {
        location: {
          ...defaults.location,
          label: getPanchangCityName(city.id),
          lat: city.lat,
          lon: city.lon,
          elevation: 0,
          timezone: city.timezone,
        },
        locationMode: 'preset',
        selectedCity: city.id,
        customCoords: defaults.customCoords,
      }
      : defaults;
    window.localStorage.setItem(PANCHANG_LOCATION_STORAGE_KEY, JSON.stringify({
      locationMode: 'preset',
      selectedCity: preferences.selectedCity,
    }));
    return preferences;
  } catch {
    return getDefaultPanchangLocationPreferences();
  }
}