import { apiClient, pingServerHealth } from './client';
import { mockApi } from './mock/mockApi';
import { ENV } from '../utils/constants';

/**
 * Expected real backend contract (FastAPI / Django REST Framework):
 * POST /auth/login       -> { access_token, user }
 * POST /auth/register    -> { access_token, user }
 * GET  /auth/me          -> { id, fullName, email, role, organization? }
 * POST /auth/logout      -> 204 / { ok: true }
 * GET  /health           -> { status: "ok" }
 */
export const authApi = {
  async login(credentials) {
    if (ENV.USE_MOCK_API) {
      return mockApi.login(credentials);
    }
    const { data } = await apiClient.post('/auth/login', credentials);
    return normalizeAuthPayload(data);
  },

  async register(payload) {
    if (ENV.USE_MOCK_API) {
      return mockApi.register(payload);
    }
    const body = {
      full_name: payload.fullName,
      fullName: payload.fullName,
      email: payload.email,
      password: payload.password,
      role: ENV.ALLOW_ORGANIZER_SIGNUP ? payload.role : undefined,
    };
    const { data } = await apiClient.post('/auth/register', body);
    return normalizeAuthPayload(data);
  },

  async getMe() {
    if (ENV.USE_MOCK_API) {
      return mockApi.getMe();
    }
    const { data } = await apiClient.get('/auth/me');
    return normalizeUser(data);
  },

  async logout() {
    if (ENV.USE_MOCK_API) {
      return mockApi.logout();
    }
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Stateless JWT logout may not require server invalidation
    }
  },

  healthCheck() {
    return pingServerHealth();
  },
};

function normalizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    fullName: user.fullName || user.full_name || user.name || 'User',
    email: user.email,
    role: String(user.role || 'PARTICIPANT').toUpperCase(),
    clubName: user.clubName || user.club_name || user.organization || '',
    createdAt: user.createdAt || user.created_at || null,
  };
}

function normalizeAuthPayload(data) {
  return {
    token: data.access_token || data.token || null,
    user: normalizeUser(data.user || data),
  };
}
