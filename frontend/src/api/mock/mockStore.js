import { ROLES, STORAGE_KEYS, TICKET_STATUS } from '../../utils/constants';

function addDaysIso(daysFromNow, hours = 10, minutes = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

function createDemoSignature(payloadStr) {
  // Deterministic preview signature strictly for mock mode.
  // Real cryptographic HMAC-SHA256 / JWT signing ALWAYS happens on the backend.
  let hash = 2166136261;
  const input = `${payloadStr}::EVENTCHECK_MOCK_ONLY`;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36).toUpperCase().padStart(8, '0');
}

export function buildDemoQrToken({ ticketId, eventId, userId, code }) {
  const payload = `${ticketId}.${eventId}.${userId}.${code}`;
  const encoded = btoa(payload).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const sig = createDemoSignature(payload);
  return `EC1.${encoded}.${sig}`;
}

export function verifyDemoQrToken(token) {
  if (!token || typeof token !== 'string' || !token.startsWith('EC1.')) return null;
  const parts = token.trim().split('.');
  if (parts.length !== 3) return null;
  try {
    const padded = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const decoded = atob(padded);
    const expectedSig = createDemoSignature(decoded);
    if (parts[2] !== expectedSig) return null;
    const [ticketId, eventId, userId, code] = decoded.split('.');
    return { ticketId, eventId, userId, code };
  } catch {
    return null;
  }
}

export function createSeedDb() {
  const users = [
    {
      id: 'usr-part-1',
      fullName: 'Amine Benali',
      email: 'participant@eventcheck.dz',
      // Mock-only credential check label; real backend uses bcrypt/argon2
      demoPass: 'EventCheck2026!',
      role: ROLES.PARTICIPANT,
      clubName: '',
      createdAt: addDaysIso(-28, 9, 15),
    },
    {
      id: 'usr-org-1',
      fullName: 'Lina Khelifi',
      email: 'organizer@eventcheck.dz',
      demoPass: 'EventCheck2026!',
      role: ROLES.ORGANIZER,
      clubName: 'Micro Club USTHB',
      createdAt: addDaysIso(-45, 11, 0),
    },
    {
      id: 'usr-part-2',
      fullName: 'Yacine Mansouri',
      email: 'yacine@campus.dz',
      demoPass: 'EventCheck2026!',
      role: ROLES.PARTICIPANT,
      clubName: '',
      createdAt: addDaysIso(-12, 14, 30),
    },
    {
      id: 'usr-part-3',
      fullName: 'Meriem Boudiaf',
      email: 'meriem@campus.dz',
      demoPass: 'EventCheck2026!',
      role: ROLES.PARTICIPANT,
      clubName: '',
      createdAt: addDaysIso(-9, 16, 40),
    },
    {
      id: 'usr-part-4',
      fullName: 'Rami Touati',
      email: 'rami@campus.dz',
      demoPass: 'EventCheck2026!',
      role: ROLES.PARTICIPANT,
      clubName: '',
      createdAt: addDaysIso(-5, 10, 20),
    },
  ];

  const events = [
    {
      id: 'evt-1',
      organizerId: 'usr-org-1',
      title: 'Algiers Open-Air DevFest & AI Expo',
      clubName: 'Micro Club USTHB',
      category: 'Conference',
      description:
        'A full-day outdoor campus festival bringing together student engineers, AI researchers, and local startups for lightning talks, live product demos, and mentor roundtables under the Algiers sky.',
      date: addDaysIso(2, 9, 30),
      endDate: addDaysIso(2, 17, 30),
      location: 'USTHB Central Esplanade, Bab Ezzouar',
      isOutdoor: true,
      latitude: 36.7118,
      longitude: 3.1828,
      coverImage:
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      featured: true,
      tags: ['AI', 'Web Dev', 'Open Air', 'Keynotes'],
      ticketCategories: [
        {
          id: 'cat-1-stu',
          name: 'Student',
          price: 0,
          quota: 120,
          sold: 84,
          description: 'Free admission with valid university ID.',
        },
        {
          id: 'cat-1-std',
          name: 'Standard',
          price: 800,
          quota: 60,
          sold: 41,
          description: 'General access including lunch pack & swag.',
        },
        {
          id: 'cat-1-stf',
          name: 'Staff',
          price: 0,
          quota: 25,
          sold: 18,
          description: 'Volunteer & organizing committee badge.',
        },
      ],
    },
    {
      id: 'evt-2',
      organizerId: 'usr-org-1',
      title: 'NightShift 36h Campus Hackathon',
      clubName: 'ByteCraft ESI',
      category: 'Hackathon',
      description:
        'Build an impactful civic-tech or campus solution in 36 nonstop hours. Mentorship from senior engineers, midnight coffee bars, cloud credits, and a jury pitch finale.',
      date: addDaysIso(5, 18, 0),
      endDate: addDaysIso(7, 10, 0),
      location: 'ESI Innovation Hall, Oued Smar',
      isOutdoor: false,
      latitude: 36.705,
      longitude: 3.1739,
      coverImage:
        'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
      featured: true,
      tags: ['Coding', 'Teams', 'Prizes'],
      ticketCategories: [
        {
          id: 'cat-2-stu',
          name: 'Student',
          price: 0,
          quota: 80,
          sold: 76,
          description: 'Full participant pass with meals & hardware kits.',
        },
        {
          id: 'cat-2-std',
          name: 'Standard',
          price: 1200,
          quota: 20,
          sold: 12,
          description: 'External guest & alumni competitor entry.',
        },
        {
          id: 'cat-2-stf',
          name: 'Staff',
          price: 0,
          quota: 15,
          sold: 10,
          description: 'Mentors, jury, and operations crew.',
        },
      ],
    },
    {
      id: 'evt-3',
      organizerId: 'usr-org-1',
      title: 'Sunset Acoustic & Design Showcase',
      clubName: 'Atelier Créatif Blida',
      category: 'Cultural',
      description:
        'An open-air evening celebrating student photographers, UI/UX designers, and indie campus musicians. Bring friends, explore print galleries, and vote for the audience award.',
      date: addDaysIso(4, 17, 0),
      endDate: addDaysIso(4, 21, 30),
      location: 'Soumaa Garden Terrace, Blida 1',
      isOutdoor: true,
      latitude: 36.5048,
      longitude: 2.8788,
      coverImage:
        'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1200&q=80',
      featured: true,
      tags: ['Music', 'Design', 'Outdoor'],
      ticketCategories: [
        {
          id: 'cat-3-stu',
          name: 'Student',
          price: 300,
          quota: 100,
          sold: 52,
          description: 'Campus entry + gallery catalog.',
        },
        {
          id: 'cat-3-std',
          name: 'Standard',
          price: 600,
          quota: 40,
          sold: 18,
          description: 'Includes reserved terrace seating.',
        },
        {
          id: 'cat-3-stf',
          name: 'Staff',
          price: 0,
          quota: 15,
          sold: 15,
          description: 'Production & sound crew (full).',
        },
      ],
    },
    {
      id: 'evt-4',
      organizerId: 'usr-org-1',
      title: 'Applied Cryptography & CTF Lab',
      clubName: 'ShellMates Club',
      category: 'Workshop',
      description:
        'Hands-on security workshop covering HMAC-SHA256 signatures, JWT verification pitfalls, and anti-replay defenses — followed by a fast-paced 90-minute mini CTF.',
      date: addDaysIso(10, 13, 30),
      endDate: addDaysIso(10, 17, 0),
      location: 'Auditorium B3, Cyber Lab Wing',
      isOutdoor: false,
      latitude: 36.705,
      longitude: 3.1739,
      coverImage:
        'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80',
      featured: false,
      tags: ['Cybersecurity', 'HMAC', 'Hands-on'],
      ticketCategories: [
        {
          id: 'cat-4-stu',
          name: 'Student',
          price: 0,
          quota: 50,
          sold: 29,
          description: 'Bring your own laptop with Docker installed.',
        },
        {
          id: 'cat-4-std',
          name: 'Standard',
          price: 500,
          quota: 20,
          sold: 7,
          description: 'Guest lab seat and printed cheat-sheet.',
        },
      ],
    },
    {
      id: 'evt-5',
      organizerId: 'usr-org-1',
      title: 'Founders & Students Coffee Meetup',
      clubName: 'Amizour Startup Hub',
      category: 'Networking',
      description:
        'Intimate morning networking connecting final-year engineering students with startup founders, product leads, and tech recruiters in an informal outdoor courtyard.',
      date: addDaysIso(3, 10, 0),
      endDate: addDaysIso(3, 13, 0),
      location: 'Campus Courtyard, Amizour Béjaïa',
      isOutdoor: true,
      latitude: 36.6406,
      longitude: 4.9016,
      coverImage:
        'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
      featured: false,
      tags: ['Careers', 'Startups', 'Outdoor'],
      ticketCategories: [
        {
          id: 'cat-5-stu',
          name: 'Student',
          price: 0,
          quota: 60,
          sold: 38,
          description: 'Includes espresso bar access.',
        },
        {
          id: 'cat-5-std',
          name: 'Standard',
          price: 400,
          quota: 25,
          sold: 14,
          description: 'External founders and mentors.',
        },
      ],
    },
    {
      id: 'evt-6',
      organizerId: 'usr-org-1',
      title: 'National Robotics Arena Finals',
      clubName: 'MechaDZ Society',
      category: 'Competition',
      description:
        'Watch 24 student robotics teams battle in autonomous line-following and sumo rounds. Live commentary, pit-lane walkthroughs, and engineering design awards.',
      date: addDaysIso(14, 9, 0),
      endDate: addDaysIso(14, 18, 0),
      location: 'Grand Sports Hall, Oran 1',
      isOutdoor: false,
      latitude: 35.6366,
      longitude: -0.6022,
      coverImage:
        'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80',
      featured: false,
      tags: ['Robotics', 'Hardware', 'Finals'],
      ticketCategories: [
        {
          id: 'cat-6-stu',
          name: 'Student',
          price: 200,
          quota: 150,
          sold: 93,
          description: 'Upper deck spectator seating.',
        },
        {
          id: 'cat-6-std',
          name: 'Standard',
          price: 500,
          quota: 80,
          sold: 45,
          description: 'Trackside seating + pit pass.',
        },
        {
          id: 'cat-6-stf',
          name: 'Staff',
          price: 0,
          quota: 30,
          sold: 22,
          description: 'Referees & track engineers.',
        },
      ],
    },
  ];

  const ticketRecords = [
    {
      id: 'tkt-101',
      code: 'EC-8F4A2',
      eventId: 'evt-1',
      userId: 'usr-part-1',
      categoryId: 'cat-1-stu',
      categoryName: 'Student',
      price: 0,
      status: TICKET_STATUS.VALIDE,
      reservedAt: addDaysIso(-2, 14, 22),
      scannedAt: null,
    },
    {
      id: 'tkt-102',
      code: 'EC-9B7C1',
      eventId: 'evt-3',
      userId: 'usr-part-1',
      categoryId: 'cat-3-stu',
      categoryName: 'Student',
      price: 300,
      status: TICKET_STATUS.UTILISE,
      reservedAt: addDaysIso(-6, 11, 5),
      scannedAt: addDaysIso(-1, 17, 14),
    },
    {
      id: 'tkt-103',
      code: 'EC-2D1E5',
      eventId: 'evt-1',
      userId: 'usr-part-2',
      categoryId: 'cat-1-std',
      categoryName: 'Standard',
      price: 800,
      status: TICKET_STATUS.VALIDE,
      reservedAt: addDaysIso(-3, 9, 40),
      scannedAt: null,
    },
    {
      id: 'tkt-104',
      code: 'EC-6C9K4',
      eventId: 'evt-1',
      userId: 'usr-part-3',
      categoryId: 'cat-1-stu',
      categoryName: 'Student',
      price: 0,
      status: TICKET_STATUS.UTILISE,
      reservedAt: addDaysIso(-4, 15, 18),
      scannedAt: addDaysIso(0, 9, 12),
    },
    {
      id: 'tkt-105',
      code: 'EC-4H7M8',
      eventId: 'evt-2',
      userId: 'usr-part-4',
      categoryId: 'cat-2-stu',
      categoryName: 'Student',
      price: 0,
      status: TICKET_STATUS.VALIDE,
      reservedAt: addDaysIso(-1, 20, 45),
      scannedAt: null,
    },
  ];

  const tickets = ticketRecords.map((t) => ({
    ...t,
    qrToken: buildDemoQrToken({
      ticketId: t.id,
      eventId: t.eventId,
      userId: t.userId,
      code: t.code,
    }),
  }));

  return { users, events, tickets };
}

export function loadMockDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MOCK_DB);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.users && parsed?.events && parsed?.tickets) {
        return parsed;
      }
    }
  } catch {
    // fallback to seed
  }
  const seed = createSeedDb();
  saveMockDb(seed);
  return seed;
}

export function saveMockDb(db) {
  try {
    localStorage.setItem(STORAGE_KEYS.MOCK_DB, JSON.stringify(db));
  } catch {
    // ignore quota issues
  }
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { demoPass: _ignored, ...safe } = user;
  return safe;
}
