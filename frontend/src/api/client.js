import axios from 'axios';
import { ENV, STORAGE_KEYS } from '../utils/constants';

let onUnauthorized = null;
let onColdStartChange = null;
let slowRequestTimers = new Map();
let requestCounter = 0;

export function registerAuthUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export function registerColdStartHandler(handler) {
  onColdStartChange = handler;
}

function startColdStartTimer(id) {
  if (ENV.USE_MOCK_API || !onColdStartChange) return;
  const timer = setTimeout(() => {
    onColdStartChange(true);
  }, 3500);
  slowRequestTimers.set(id, timer);
}

function clearColdStartTimer(id) {
  const timer = slowRequestTimers.get(id);
  if (timer) {
    clearTimeout(timer);
    slowRequestTimers.delete(id);
  }
  if (slowRequestTimers.size === 0 && onColdStartChange) {
    onColdStartChange(false);
  }
}

export function getStoredToken() {
  if (ENV.AUTH_USE_COOKIES) return null;
  try {
    return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  if (ENV.AUTH_USE_COOKIES) return;
  try {
    if (token) {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    }
  } catch {
    // ignore storage errors
  }
}

export const apiClient = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: 45000, // Accommodates Render free tier ~30s cold start
  withCredentials: ENV.AUTH_USE_COOKIES,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const reqId = ++requestCounter;
    config._reqId = reqId;
    startColdStartTimer(reqId);

    const token = getStoredToken();
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => {
    if (response.config?._reqId) {
      clearColdStartTimer(response.config._reqId);
    }
    return response;
  },
  (error) => {
    if (error.config?._reqId) {
      clearColdStartTimer(error.config._reqId);
    }
    const status = error.response?.status;
    const isAuthRoute =
      error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');

    if (status === 401 && !isAuthRoute && onUnauthorized) {
      onUnauthorized();
    }
    return Promise.reject(error);
  }
);

export async function pingServerHealth() {
  if (ENV.USE_MOCK_API) {
    return { status: 'ok', mode: 'mock' };
  }
  const response = await axios.get(ENV.API_HEALTH_URL, {
    timeout: 40000,
    withCredentials: ENV.AUTH_USE_COOKIES,
  });
  return response.data;
}
