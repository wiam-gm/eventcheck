import { apiClient } from './client';
import { mockApi } from './mock/mockApi';
import { ENV } from '../utils/constants';

/**
 * Expected real backend contract:
 * GET    /events                         -> Event[] (query: search, category, outdoor, status)
 * GET    /events/:id                     -> Event with ticketCategories
 * GET    /organizer/events               -> Event[] owned by current organizer
 * POST   /events                         -> Created Event
 * PUT    /events/:id                     -> Updated Event
 * DELETE /events/:id                     -> 204
 * GET    /events/:id/attendees           -> Attendee[]
 * GET    /organizer/dashboard            -> OrganizerStats
 */
export const eventsApi = {
  async list(params = {}) {
    if (ENV.USE_MOCK_API) return mockApi.listEvents(params);
    const { data } = await apiClient.get('/events', { params });
    return Array.isArray(data) ? data : data.items || [];
  },

  async getById(id) {
    if (ENV.USE_MOCK_API) return mockApi.getEventById(id);
    const { data } = await apiClient.get(`/events/${id}`);
    return data;
  },

  async listOrganizerEvents() {
    if (ENV.USE_MOCK_API) return mockApi.listOrganizerEvents();
    const { data } = await apiClient.get('/organizer/events');
    return Array.isArray(data) ? data : data.items || [];
  },

  async getOrganizerDashboard() {
    if (ENV.USE_MOCK_API) return mockApi.getOrganizerDashboard();
    const { data } = await apiClient.get('/organizer/dashboard');
    return data;
  },

  async create(payload) {
    if (ENV.USE_MOCK_API) return mockApi.createEvent(payload);
    const { data } = await apiClient.post('/events', payload);
    return data;
  },

  async update(id, payload) {
    if (ENV.USE_MOCK_API) return mockApi.updateEvent(id, payload);
    const { data } = await apiClient.put(`/events/${id}`, payload);
    return data;
  },

  async remove(id) {
    if (ENV.USE_MOCK_API) return mockApi.deleteEvent(id);
    await apiClient.delete(`/events/${id}`);
    return true;
  },

  async getAttendees(eventId) {
    if (ENV.USE_MOCK_API) return mockApi.getEventAttendees(eventId);
    const { data } = await apiClient.get(`/events/${eventId}/attendees`);
    return Array.isArray(data) ? data : data.items || [];
  },
};
