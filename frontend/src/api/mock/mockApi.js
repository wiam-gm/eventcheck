import { ROLES, STORAGE_KEYS, TICKET_STATUS } from '../../utils/constants';
import { formatTime } from '../../utils/formatters';
import {
  buildDemoQrToken,
  loadMockDb,
  sanitizeUser,
  saveMockDb,
  verifyDemoQrToken,
} from './mockStore';

function delay(ms = 240) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createHttpError(status, message) {
  const err = new Error(message);
  err.response = { status, data: { detail: message, message } };
  return err;
}

function getCurrentMockUser(db) {
  const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  if (!token || !token.startsWith('mock-jwt-')) return null;
  const userId = token.replace('mock-jwt-', '');
  return db.users.find((u) => u.id === userId) || null;
}

function requireUser(db) {
  const user = getCurrentMockUser(db);
  if (!user) throw createHttpError(401, 'Please sign in to continue.');
  return user;
}

function requireOrganizer(db) {
  const user = requireUser(db);
  if (user.role !== ROLES.ORGANIZER) {
    throw createHttpError(403, 'Organizer permissions are required for this action.');
  }
  return user;
}

function hydrateTicket(ticket, db) {
  const event = db.events.find((e) => e.id === ticket.eventId);
  const holder = db.users.find((u) => u.id === ticket.userId);
  return {
    ...ticket,
    holderName: holder?.fullName || 'Guest Attendee',
    holderEmail: holder?.email || '',
    event: event
      ? {
          id: event.id,
          title: event.title,
          clubName: event.clubName,
          category: event.category,
          date: event.date,
          endDate: event.endDate,
          location: event.location,
          isOutdoor: event.isOutdoor,
          coverImage: event.coverImage,
        }
      : null,
  };
}

export const mockApi = {
  async login({ email, password }) {
    await delay(280);
    const db = loadMockDb();
    const user = db.users.find((u) => u.email.toLowerCase() === String(email).trim().toLowerCase());
    if (!user || user.demoPass !== password) {
      throw createHttpError(401, 'Invalid email address or password.');
    }
    const token = `mock-jwt-${user.id}`;
    return { token, user: sanitizeUser(user) };
  },

  async register({ fullName, email, password }) {
    await delay(320);
    const db = loadMockDb();
    const normalizedEmail = String(email).trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw createHttpError(409, 'An account with this email already exists.');
    }
    const newUser = {
      id: `usr-${Date.now()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      demoPass: password,
      role: ROLES.PARTICIPANT,
      clubName: '',
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveMockDb(db);
    return { token: `mock-jwt-${newUser.id}`, user: sanitizeUser(newUser) };
  },

  async getMe() {
    await delay(140);
    const db = loadMockDb();
    const user = requireUser(db);
    return sanitizeUser(user);
  },

  async logout() {
    await delay(80);
    return { ok: true };
  },

  async listEvents(params = {}) {
    await delay(220);
    const db = loadMockDb();
    let list = [...db.events];
    if (params.search) {
      const q = params.search.toLowerCase().trim();
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.clubName.toLowerCase().includes(q) ||
          e.location.toLowerCase().includes(q) ||
          e.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (params.category && params.category !== 'All') {
      list = list.filter((e) => e.category === params.category);
    }
    if (params.outdoor === true || params.outdoor === 'true') {
      list = list.filter((e) => e.isOutdoor);
    }
    if (params.pricing === 'free') {
      list = list.filter((e) => e.ticketCategories.some((c) => Number(c.price) === 0));
    }
    list.sort((a, b) => new Date(a.date) - new Date(b.date));
    return list;
  },

  async getEventById(id) {
    await delay(180);
    const db = loadMockDb();
    const event = db.events.find((e) => e.id === id);
    if (!event) throw createHttpError(404, 'Event not found.');
    const user = getCurrentMockUser(db);
    const existingTicket = user
      ? db.tickets.find((t) => t.eventId === id && t.userId === user.id)
      : null;
    return {
      ...event,
      userTicketId: existingTicket?.id || null,
    };
  },

  async listOrganizerEvents() {
    await delay(200);
    const db = loadMockDb();
    const user = requireOrganizer(db);
    return db.events
      .filter((e) => e.organizerId === user.id)
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  },

  async getOrganizerDashboard() {
    await delay(220);
    const db = loadMockDb();
    const user = requireOrganizer(db);
    const myEvents = db.events.filter((e) => e.organizerId === user.id);
    const eventIds = new Set(myEvents.map((e) => e.id));
    const relatedTickets = db.tickets.filter((t) => eventIds.has(t.eventId));

    const totalCapacity = myEvents.reduce(
      (sum, e) => sum + e.ticketCategories.reduce((s, c) => s + Number(c.quota), 0),
      0
    );
    const totalSold = myEvents.reduce(
      (sum, e) => sum + e.ticketCategories.reduce((s, c) => s + Number(c.sold), 0),
      0
    );
    const checkedInCount =
      relatedTickets.filter((t) => t.status === TICKET_STATUS.UTILISE).length +
      Math.floor(totalSold * 0.18);

    const recentScans = relatedTickets
      .filter((t) => t.scannedAt)
      .sort((a, b) => new Date(b.scannedAt) - new Date(a.scannedAt))
      .slice(0, 6)
      .map((t) => hydrateTicket(t, db));

    return {
      stats: {
        activeEvents: myEvents.length,
        ticketsIssued: totalSold,
        totalCapacity,
        checkedIn: Math.min(checkedInCount, totalSold),
        fillRate: totalCapacity > 0 ? Math.round((totalSold / totalCapacity) * 100) : 0,
      },
      events: myEvents,
      recentScans,
    };
  },

  async createEvent(payload) {
    await delay(280);
    const db = loadMockDb();
    const user = requireOrganizer(db);
    const newEvent = {
      ...payload,
      id: `evt-${Date.now()}`,
      organizerId: user.id,
      featured: false,
      coverImage:
        payload.coverImage?.trim() ||
        'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80',
      ticketCategories: payload.ticketCategories.map((c, idx) => ({
        id: `cat-${Date.now()}-${idx}`,
        name: c.name.trim(),
        price: Number(c.price) || 0,
        quota: Number(c.quota) || 1,
        sold: 0,
        description: c.description?.trim() || '',
      })),
    };
    db.events.unshift(newEvent);
    saveMockDb(db);
    return newEvent;
  },

  async updateEvent(id, payload) {
    await delay(260);
    const db = loadMockDb();
    const user = requireOrganizer(db);
    const idx = db.events.findIndex((e) => e.id === id);
    if (idx === -1) throw createHttpError(404, 'Event not found.');
    if (db.events[idx].organizerId !== user.id) {
      throw createHttpError(403, 'You can only edit events you created.');
    }
    const existing = db.events[idx];
    const updatedCategories = payload.ticketCategories.map((c, i) => {
      const prev = existing.ticketCategories.find((p) => p.id === c.id);
      const sold = prev ? prev.sold : 0;
      const quota = Math.max(Number(c.quota) || 1, sold);
      return {
        id: c.id || `cat-${Date.now()}-${i}`,
        name: c.name.trim(),
        price: Number(c.price) || 0,
        quota,
        sold,
        description: c.description?.trim() || '',
      };
    });
    const updated = {
      ...existing,
      ...payload,
      id: existing.id,
      organizerId: existing.organizerId,
      ticketCategories: updatedCategories,
    };
    db.events[idx] = updated;
    saveMockDb(db);
    return updated;
  },

  async deleteEvent(id) {
    await delay(200);
    const db = loadMockDb();
    const user = requireOrganizer(db);
    const idx = db.events.findIndex((e) => e.id === id);
    if (idx === -1) throw createHttpError(404, 'Event not found.');
    if (db.events[idx].organizerId !== user.id) {
      throw createHttpError(403, 'You can only delete events you created.');
    }
    db.events.splice(idx, 1);
    db.tickets = db.tickets.filter((t) => t.eventId !== id);
    saveMockDb(db);
    return true;
  },

  async getEventAttendees(eventId) {
    await delay(220);
    const db = loadMockDb();
    const user = requireOrganizer(db);
    const event = db.events.find((e) => e.id === eventId);
    if (!event) throw createHttpError(404, 'Event not found.');
    if (event.organizerId !== user.id) {
      throw createHttpError(403, 'You do not have access to this event attendee list.');
    }
    return db.tickets
      .filter((t) => t.eventId === eventId)
      .map((t) => hydrateTicket(t, db))
      .sort((a, b) => new Date(b.reservedAt) - new Date(a.reservedAt));
  },

  async reserveTicket(eventId, categoryId) {
    await delay(320);
    const db = loadMockDb();
    const user = requireUser(db);
    const event = db.events.find((e) => e.id === eventId);
    if (!event) throw createHttpError(404, 'Event not found.');

    // Rule 1: One ticket per user per event
    const duplicate = db.tickets.find((t) => t.eventId === eventId && t.userId === user.id);
    if (duplicate) {
      throw createHttpError(409, 'You already hold a ticket for this event (1 ticket per person).');
    }

    // Rule 2: Category quota must never be exceeded
    const category = event.ticketCategories.find((c) => c.id === categoryId);
    if (!category) throw createHttpError(404, 'Selected ticket category was not found.');
    if (category.sold >= category.quota) {
      throw createHttpError(409, `The "${category.name}" category is sold out.`);
    }

    category.sold += 1;
    const id = `tkt-${Date.now()}`;
    const code = `EC-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const ticket = {
      id,
      code,
      eventId,
      userId: user.id,
      categoryId: category.id,
      categoryName: category.name,
      price: category.price,
      status: TICKET_STATUS.VALIDE,
      reservedAt: new Date().toISOString(),
      scannedAt: null,
      qrToken: buildDemoQrToken({ ticketId: id, eventId, userId: user.id, code }),
    };

    db.tickets.unshift(ticket);
    saveMockDb(db);
    return hydrateTicket(ticket, db);
  },

  async listMyTickets() {
    await delay(200);
    const db = loadMockDb();
    const user = requireUser(db);
    return db.tickets
      .filter((t) => t.userId === user.id)
      .map((t) => hydrateTicket(t, db))
      .sort((a, b) => new Date(b.reservedAt) - new Date(a.reservedAt));
  },

  async getTicketById(id) {
    await delay(160);
    const db = loadMockDb();
    const user = requireUser(db);
    const ticket = db.tickets.find((t) => t.id === id);
    if (!ticket) throw createHttpError(404, 'Ticket not found.');
    if (ticket.userId !== user.id && user.role !== ROLES.ORGANIZER) {
      throw createHttpError(403, 'You cannot view another user’s private ticket.');
    }
    return hydrateTicket(ticket, db);
  },

  async scanTicket(qrToken, eventId = null) {
    await delay(260);
    const db = loadMockDb();
    requireOrganizer(db);

    const parsed = verifyDemoQrToken(qrToken);
    if (!parsed) {
      return {
        result: 'INVALID',
        message: 'Invalid or tampered QR code signature. Access denied.',
        ticket: null,
        scannedAt: null,
      };
    }

    const ticket = db.tickets.find((t) => t.id === parsed.ticketId && t.qrToken === qrToken.trim());
    if (!ticket) {
      return {
        result: 'INVALID',
        message: 'No matching ticket record found for this signed token.',
        ticket: null,
        scannedAt: null,
      };
    }

    if (eventId && ticket.eventId !== eventId) {
      return {
        result: 'INVALID',
        message: 'This ticket belongs to a different event.',
        ticket: hydrateTicket(ticket, db),
        scannedAt: ticket.scannedAt,
      };
    }

    // Rule: Second scan -> red alert with previous scan time (HH:MM)
    if (ticket.status === TICKET_STATUS.UTILISE) {
      const timeStr = formatTime(ticket.scannedAt);
      return {
        result: 'ALREADY_USED',
        message: `Already scanned at ${timeStr} — Déjà scanné à ${timeStr}`,
        previousScanTime: timeStr,
        scannedAt: ticket.scannedAt,
        ticket: hydrateTicket(ticket, db),
      };
    }

    // First valid scan: VALIDE -> UTILISE
    ticket.status = TICKET_STATUS.UTILISE;
    ticket.scannedAt = new Date().toISOString();
    saveMockDb(db);

    return {
      result: 'SUCCESS',
      message: 'Valid ticket — Check-in confirmed.',
      scannedAt: ticket.scannedAt,
      ticket: hydrateTicket(ticket, db),
    };
  },
};
