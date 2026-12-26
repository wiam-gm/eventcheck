import { apiClient } from './client';
import { mockApi } from './mock/mockApi';
import { ENV } from '../utils/constants';

/**
 * Expected real backend contract:
 * POST /events/:eventId/reserve  -> { categoryId } -> Ticket (atomic quota + 1/user/event check)
 * GET  /tickets/me               -> Ticket[]
 * GET  /tickets/:id              -> Ticket (with signed qrToken)
 * POST /tickets/scan             -> { qrToken, eventId? } -> { status, ticket, scannedAt, message }
 *   - First valid scan: VALIDE -> UTILISE (records scan timestamp)
 *   - Second scan: 409 or status ALREADY_USED with previous scan timestamp ("HH:MM")
 *   - Invalid/tampered token: 400/404 or status INVALID
 */
export const ticketsApi = {
  async reserve(eventId, categoryId) {
    if (ENV.USE_MOCK_API) return mockApi.reserveTicket(eventId, categoryId);
    const { data } = await apiClient.post(`/events/${eventId}/reserve`, {
      categoryId,
      category_id: categoryId,
    });
    return data;
  },

  async listMine() {
    if (ENV.USE_MOCK_API) return mockApi.listMyTickets();
    const { data } = await apiClient.get('/tickets/me');
    return Array.isArray(data) ? data : data.items || [];
  },

  async getById(id) {
    if (ENV.USE_MOCK_API) return mockApi.getTicketById(id);
    const { data } = await apiClient.get(`/tickets/${id}`);
    return data;
  },

  async scan(qrToken, eventId = null) {
    if (ENV.USE_MOCK_API) return mockApi.scanTicket(qrToken, eventId);
    const { data } = await apiClient.post('/tickets/scan', {
      qrToken,
      qr_token: qrToken,
      eventId,
      event_id: eventId,
    });
    return data;
  },
};
