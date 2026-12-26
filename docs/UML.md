# EventCheck — UML Technical Documentation

All 6 targeted UML diagrams specified for Project 7 (`EventCheck`).

## 1. Use Case Diagram

```mermaid
flowchart LR
  Visitor([Visitor])
  Participant([Participant])
  Organizer([Organizer])
  OpenMeteo[(Open-Meteo API)]

  subgraph EventCheck
    UC1(Browse & Filter Events)
    UC2(View Event Details & Weather)
    UC3(Register / Login JWT)
    UC4(Reserve Ticket Atomically)
    UC5(View Digital QR Pass)
    UC6(Create / Edit / Delete Event)
    UC7(Manage Attendees & Export CSV)
    UC8(Scan & Verify Signed QR Pass)
  end

  Visitor --> UC1
  Visitor --> UC2
  Visitor --> UC3
  Participant --> UC1
  Participant --> UC2
  Participant --> UC4
  Participant --> UC5
  Organizer --> UC6
  Organizer --> UC7
  Organizer --> UC8
  UC2 -.-> OpenMeteo
```

## 2. Class Diagram (Data Model)

```mermaid
classDiagram
  class User {
    +String id
    +String full_name
    +String email
    +String password_hash
    +UserRole role
    +String club_name
    +DateTime created_at
  }

  class Event {
    +String id
    +String organizer_id
    +String title
    +String club_name
    +String category
    +DateTime date
    +String location
    +Boolean is_outdoor
    +Float latitude
    +Float longitude
  }

  class TicketCategory {
    +String id
    +String event_id
    +String name
    +Integer price
    +Integer quota
    +Integer sold
  }

  class Ticket {
    +String id
    +String code
    +String event_id
    +String user_id
    +String category_id
    +TicketStatus status
    +String qr_token
    +DateTime reserved_at
    +DateTime scanned_at
  }

  User "1" --> "0..*" Event : organizes
  User "1" --> "0..*" Ticket : owns
  Event "1" *-- "1..*" TicketCategory : defines
  Event "1" --> "0..*" Ticket : issues
  TicketCategory "1" --> "0..*" Ticket : classifies
```

## 3. Sequence Diagram (QR Scan & Atomic Check-In)

```mermaid
sequenceDiagram
  actor Organizer
  participant Scanner as Frontend QR Scanner
  participant API as FastAPI /tickets/scan
  participant Sec as HMAC-SHA256 Verifier
  participant DB as PostgreSQL / SQLite

  Organizer->>Scanner: Scans attendee QR pass
  Scanner->>API: POST /api/v1/tickets/scan (Bearer JWT, qrToken)
  API->>Sec: verify_qr_token(qrToken)
  alt Invalid or tampered signature
    Sec-->>API: None
    API-->>Scanner: 200 { result: "INVALID" }
    Scanner-->>Organizer: Red error banner
  else Valid signature
    Sec-->>API: { ticket_id, event_id, user_id, code }
    API->>DB: UPDATE tickets SET status='UTILISE', scanned_at=NOW WHERE id=? AND status='VALIDE'
    alt rowcount == 1 (First valid scan)
      DB-->>API: Updated 1 row
      API-->>Scanner: 200 { result: "SUCCESS", ticket }
      Scanner-->>Organizer: Green Access Granted + timestamp
    else rowcount == 0 (Already scanned)
      DB-->>API: Updated 0 rows
      API->>DB: SELECT scanned_at FROM tickets WHERE id=?
      DB-->>API: previous scanned_at
      API-->>Scanner: 200 { result: "ALREADY_USED", message: "Déjà scanné à HH:MM" }
      Scanner-->>Organizer: Red duplicate fraud alert
    end
  end
```

## 4. State Machine Diagram (Ticket Lifecycle)

```mermaid
stateDiagram-v2
  [*] --> VALIDE : atomic reservation succeeds\n[sold < quota && unique(event, user)]
  VALIDE --> UTILISE : organizer scans valid HMAC token\n[first scan -> set scanned_at]
  UTILISE --> UTILISE : repeated scan rejected\n[alert: Déjà scanné à HH:MM]
```

## 5. Activity Diagram (Atomic Anti-Overbooking Reservation + QR Signing)

```mermaid
flowchart TD
  Start([Participant clicks Reserve]) --> Auth{Authenticated?}
  Auth -- No --> Login[Redirect to /login]
  Auth -- Yes --> CheckDup{Existing ticket for event?}
  CheckDup -- Yes --> ErrDup[Return 409 Conflict]
  CheckDup -- No --> AtomicUpd[Atomic SQL: UPDATE sold = sold + 1 WHERE sold < quota]
  AtomicUpd --> Updated{rowcount == 1?}
  Updated -- No --> ErrFull[Rollback + Return 409 Sold Out]
  Updated -- Yes --> Sign[Compute HMAC-SHA256 QR token]
  Sign --> Insert[Insert Ticket row with UNIQUE constraint]
  Insert --> Commit[Commit transaction]
  Commit --> Pass([Return 201 + Digital QR Pass])
```

## 6. Deployment Diagram

```mermaid
flowchart LR
  Browser["Client Browser (Desktop / Mobile Camera)"]
  Frontend["Frontend React + Vite\n(Vercel / Cloudflare Pages)"]
  Backend["Backend FastAPI + Gunicorn/Uvicorn\n(Render Free Web Service)"]
  Database[("PostgreSQL\n(Neon / Supabase)")]
  OpenMeteo["Open-Meteo Weather API\n(api.open-meteo.com)"]

  Browser -- "HTTPS" --> Frontend
  Frontend -- "HTTPS / REST + Bearer JWT" --> Backend
  Backend -- "TLS / SQLAlchemy ORM" --> Database
  Backend -- "HTTPS GET (6s timeout, 15m cache)" --> OpenMeteo
```
