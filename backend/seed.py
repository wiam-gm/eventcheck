"""Idempotent database seed script for EventCheck.

Usage:
    python seed.py
"""

from datetime import UTC, datetime, timedelta

from sqlalchemy import select

from app.core.database import Base, SessionLocal, engine
from app.core.security import hash_password, sign_qr_token
from app.models import Event, Ticket, TicketCategory, TicketStatus, User, UserRole


def _days_from_now(days: int, hour: int = 10, minute: int = 0) -> datetime:
    base = datetime.now(UTC) + timedelta(days=days)
    return base.replace(hour=hour, minute=minute, second=0, microsecond=0)


def seed_database() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.scalar(select(User.id).where(User.email == "organizer@eventcheck.dz")):
            print("Database already seeded — skipping duplicate inserts.")
            return

        organizer = User(
            id="usr-org-1",
            full_name="Lina Khelifi",
            email="organizer@eventcheck.dz",
            password_hash=hash_password("EventCheck2026!"),
            role=UserRole.ORGANIZER.value,
            club_name="Micro Club USTHB",
        )
        participant = User(
            id="usr-part-1",
            full_name="Amine Benali",
            email="participant@eventcheck.dz",
            password_hash=hash_password("EventCheck2026!"),
            role=UserRole.PARTICIPANT.value,
        )
        sarah = User(
            id="usr-part-2",
            full_name="Sarah Mansouri",
            email="sarah@campus.dz",
            password_hash=hash_password("EventCheck2026!"),
            role=UserRole.PARTICIPANT.value,
        )
        meriem = User(
            id="usr-part-3",
            full_name="Meriem Boudiaf",
            email="meriem@campus.dz",
            password_hash=hash_password("EventCheck2026!"),
            role=UserRole.PARTICIPANT.value,
        )
        db.add_all([organizer, participant, sarah, meriem])
        db.flush()

        events_data = [
            {
                "id": "evt-1",
                "title": "Algiers Open-Air DevFest & AI Expo",
                "club_name": "Micro Club USTHB",
                "category": "Conference",
                "description": (
                    "A full-day open-air campus festival bringing together student engineers, "
                    "AI researchers, and founders for lightning talks, live product showcases, "
                    "and mentor roundtables under the Algiers sky."
                ),
                "date": _days_from_now(2, 9, 30),
                "end_date": _days_from_now(2, 17, 30),
                "location": "USTHB Central Esplanade, Bab Ezzouar",
                "is_outdoor": True,
                "latitude": 36.7118,
                "longitude": 3.1828,
                "cover_image": (
                    "https://images.unsplash.com/photo-1540575467063-178a50c2df87"
                    "?auto=format&fit=crop&w=1200&q=80"
                ),
                "featured": True,
                "tags_csv": "AI,Open Air,Keynotes,Web Dev",
                "categories": [
                    ("cat-1-stu", "Student", 0, 120, 84, "Free with valid university ID."),
                    ("cat-1-std", "Standard", 800, 60, 41, "General entry + lunch pack."),
                    ("cat-1-stf", "Staff", 0, 25, 18, "Organizing committee badge."),
                ],
            },
            {
                "id": "evt-2",
                "title": "Velvet Code 36h Women-in-Tech Hackathon",
                "club_name": "ByteCraft ESI",
                "category": "Hackathon",
                "description": (
                    "Build creative civic-tech and campus tools in 36 inspiring hours. Includes "
                    "design mentorship, midnight espresso bar, cloud credits, and a live pitch "
                    "finale with jury prizes."
                ),
                "date": _days_from_now(5, 18, 0),
                "end_date": _days_from_now(7, 10, 0),
                "location": "ESI Innovation Hall, Oued Smar",
                "is_outdoor": False,
                "latitude": 36.705,
                "longitude": 3.1739,
                "cover_image": (
                    "https://images.unsplash.com/photo-1504384308090-c894fdcc538d"
                    "?auto=format&fit=crop&w=1200&q=80"
                ),
                "featured": True,
                "tags_csv": "Hackathon,UI/UX,Teams,Prizes",
                "categories": [
                    ("cat-2-stu", "Student", 0, 80, 72, "All meals & hardware kit included."),
                    ("cat-2-std", "Standard", 1200, 20, 12, "External guest & alumni pass."),
                    ("cat-2-stf", "Staff", 0, 15, 10, "Mentors, jury & crew."),
                ],
            },
            {
                "id": "evt-3",
                "title": "Golden Hour Acoustic & Art Terrace",
                "club_name": "Atelier Créatif Blida",
                "category": "Cultural",
                "description": (
                    "An enchanting sunset evening celebrating student photographers, digital "
                    "illustrators, and acoustic indie bands on an open garden terrace."
                ),
                "date": _days_from_now(4, 17, 0),
                "end_date": _days_from_now(4, 21, 30),
                "location": "Soumaa Garden Terrace, Blida 1",
                "is_outdoor": True,
                "latitude": 36.5048,
                "longitude": 2.8788,
                "cover_image": (
                    "https://images.unsplash.com/photo-1459749411175-04bf5292ceea"
                    "?auto=format&fit=crop&w=1200&q=80"
                ),
                "featured": True,
                "tags_csv": "Music,Art,Outdoor,Sunset",
                "categories": [
                    ("cat-3-stu", "Student", 300, 100, 56, "Campus entry + print catalog."),
                    ("cat-3-std", "Standard", 600, 40, 22, "Reserved terrace seating."),
                    ("cat-3-stf", "Staff", 0, 15, 15, "Production crew (sold out)."),
                ],
            },
            {
                "id": "evt-4",
                "title": "Applied Cryptography & HMAC CTF Lab",
                "club_name": "ShellMates Club",
                "category": "Workshop",
                "description": (
                    "Hands-on workshop exploring HMAC-SHA256 signatures, JWT hardening, and "
                    "anti-replay protection — followed by a fast-paced 90-minute mini CTF."
                ),
                "date": _days_from_now(10, 13, 30),
                "end_date": _days_from_now(10, 17, 0),
                "location": "Auditorium B3, Cyber Lab Wing",
                "is_outdoor": False,
                "latitude": 36.705,
                "longitude": 3.1739,
                "cover_image": (
                    "https://images.unsplash.com/photo-1550751827-4bd374c3f58b"
                    "?auto=format&fit=crop&w=1200&q=80"
                ),
                "featured": False,
                "tags_csv": "Security,HMAC,CTF",
                "categories": [
                    ("cat-4-stu", "Student", 0, 50, 29, "Bring your laptop."),
                    ("cat-4-std", "Standard", 500, 20, 7, "Guest lab seat & handbook."),
                ],
            },
            {
                "id": "evt-5",
                "title": "Creative Founders Brunch & Networking",
                "club_name": "Amizour Startup Hub",
                "category": "Networking",
                "description": (
                    "Meet startup founders, product designers, and engineering leads over "
                    "specialty coffee in the sunlit campus courtyard."
                ),
                "date": _days_from_now(3, 10, 0),
                "end_date": _days_from_now(3, 13, 0),
                "location": "Campus Courtyard, Amizour Béjaïa",
                "is_outdoor": True,
                "latitude": 36.6406,
                "longitude": 4.9016,
                "cover_image": (
                    "https://images.unsplash.com/photo-1515187029135-18ee286d815b"
                    "?auto=format&fit=crop&w=1200&q=80"
                ),
                "featured": False,
                "tags_csv": "Careers,Startups,Outdoor",
                "categories": [
                    ("cat-5-stu", "Student", 0, 60, 38, "Includes espresso bar."),
                    ("cat-5-std", "Standard", 400, 25, 14, "External founders pass."),
                ],
            },
            {
                "id": "evt-6",
                "title": "National Robotics Arena Finals",
                "club_name": "MechaDZ Society",
                "category": "Competition",
                "description": (
                    "24 university teams compete in autonomous navigation and sumo robotics "
                    "finals with live commentary and engineering design awards."
                ),
                "date": _days_from_now(14, 9, 0),
                "end_date": _days_from_now(14, 18, 0),
                "location": "Grand Sports Hall, Oran 1",
                "is_outdoor": False,
                "latitude": 35.6366,
                "longitude": -0.6022,
                "cover_image": (
                    "https://images.unsplash.com/photo-1485827404703-89b55fcc595e"
                    "?auto=format&fit=crop&w=1200&q=80"
                ),
                "featured": False,
                "tags_csv": "Robotics,Hardware,Finals",
                "categories": [
                    ("cat-6-stu", "Student", 200, 150, 93, "Upper deck seating."),
                    ("cat-6-std", "Standard", 500, 80, 45, "Trackside + pit pass."),
                    ("cat-6-stf", "Staff", 0, 30, 22, "Referees & crew."),
                ],
            },
        ]

        for data in events_data:
            cats = data.pop("categories")
            event = Event(organizer_id=organizer.id, **data)
            for cid, cname, price, quota, sold, desc in cats:
                event.ticket_categories.append(
                    TicketCategory(
                        id=cid,
                        name=cname,
                        price=price,
                        quota=quota,
                        sold=sold,
                        description=desc,
                    )
                )
            db.add(event)
        db.flush()

        seed_tickets = [
            (
                "tkt-101",
                "EC-8F4A2B",
                "evt-1",
                participant.id,
                "cat-1-stu",
                "Student",
                0,
                TicketStatus.VALIDE.value,
                None,
            ),
            (
                "tkt-102",
                "EC-9B7C1D",
                "evt-3",
                participant.id,
                "cat-3-stu",
                "Student",
                300,
                TicketStatus.UTILISE.value,
                _days_from_now(-1, 17, 14),
            ),
            (
                "tkt-103",
                "EC-2D1E5F",
                "evt-1",
                sarah.id,
                "cat-1-std",
                "Standard",
                800,
                TicketStatus.VALIDE.value,
                None,
            ),
            (
                "tkt-104",
                "EC-6C9A4E",
                "evt-1",
                meriem.id,
                "cat-1-stu",
                "Student",
                0,
                TicketStatus.UTILISE.value,
                _days_from_now(0, 9, 12),
            ),
        ]

        for tid, code, eid, uid, cid, cname, price, st, scanned in seed_tickets:
            db.add(
                Ticket(
                    id=tid,
                    code=code,
                    event_id=eid,
                    user_id=uid,
                    category_id=cid,
                    category_name=cname,
                    price=price,
                    status=st,
                    qr_token=sign_qr_token(tid, eid, uid, code),
                    reserved_at=_days_from_now(-2, 14, 0),
                    scanned_at=scanned,
                )
            )

        db.commit()
        print("EventCheck seed completed successfully!")
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
