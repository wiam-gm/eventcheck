export const ROLES = Object.freeze({
  PARTICIPANT: 'PARTICIPANT',
  ORGANIZER: 'ORGANIZER',
});

export const TICKET_STATUS = Object.freeze({
  VALIDE: 'VALIDE',
  UTILISE: 'UTILISE',
  INVALIDE: 'INVALIDE',
});

export const EVENT_CATEGORIES = [
  'All',
  'Conference',
  'Hackathon',
  'Workshop',
  'Cultural',
  'Networking',
  'Competition',
];

export const DEFAULT_TICKET_TIERS = [
  { name: 'Student', price: 0, quota: 100, description: 'Valid university student card required.' },
  { name: 'Standard', price: 500, quota: 50, description: 'Open access for all attendees.' },
  { name: 'Staff', price: 0, quota: 20, description: 'Reserved for club members & volunteers.' },
];

export const ENV = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  API_HEALTH_URL: import.meta.env.VITE_API_HEALTH_URL || 'http://localhost:8000/health',
  USE_MOCK_API: String(import.meta.env.VITE_USE_MOCK_API).toLowerCase() === 'true',
  AUTH_USE_COOKIES: String(import.meta.env.VITE_AUTH_USE_COOKIES).toLowerCase() === 'true',
  ALLOW_ORGANIZER_SIGNUP:
    String(import.meta.env.VITE_ALLOW_ORGANIZER_SIGNUP).toLowerCase() === 'true',
  OPEN_METEO_URL: import.meta.env.VITE_OPEN_METEO_URL || 'https://api.open-meteo.com/v1/forecast',
  APP_NAME: import.meta.env.VITE_APP_NAME || 'EventCheck',
};

export const STORAGE_KEYS = Object.freeze({
  ACCESS_TOKEN: 'eventcheck_access_token',
  USER_PROFILE: 'eventcheck_user_profile',
  MOCK_DB: 'eventcheck_mock_db_v1',
});

export const CAMPUS_COORDINATES = [
  { label: 'USTHB — Bab Ezzouar, Algiers', latitude: 36.7118, longitude: 3.1828 },
  { label: 'ESI — Oued Smar, Algiers', latitude: 36.705, longitude: 3.1739 },
  { label: 'University of Béjaïa — Amizour', latitude: 36.6406, longitude: 4.9016 },
  { label: 'University of Blida 1 — Soumaa', latitude: 36.5048, longitude: 2.8788 },
  { label: 'University of Constantine 2', latitude: 36.2454, longitude: 6.5701 },
  { label: 'University of Oran 1 — Ahmed Ben Bella', latitude: 35.6366, longitude: -0.6022 },
];
