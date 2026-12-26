# Architecture Decision Records (ADR)

## ADR-01: Concurrency & Anti-Overbooking Strategy
- **Context:** Multiple students may attempt to reserve the last remaining ticket simultaneously or double-click submit.
- **Decision:** Enforce atomic conditional SQL updates (`UPDATE ticket_categories SET sold = sold + 1 WHERE id = :id AND sold < quota`) paired with a database-level `UNIQUE(event_id, user_id)` constraint on `tickets`.
- **Rationale:** Guarantees zero overbooking and one-ticket-per-student-per-event on both PostgreSQL (production) and SQLite (local/tests) without distributed locks.

## ADR-02: Cryptographic QR Integrity & Anti-Replay Scanning
- **Context:** Screenshot sharing and forged QR payloads threaten student event access control.
- **Decision:** Sign tokens server-side with `HMAC-SHA256` (`EC1.<base64url-payload>.<sig>`) verified in constant time (`hmac.compare_digest`). First scan executes an atomic conditional update (`VALIDE -> UTILISE`) recording UTC `scanned_at`; any subsequent scan yields `ALREADY_USED` with **`Déjà scanné à HH:MM`**.
- **Rationale:** Forged tokens cannot pass signature verification and simultaneous duplicate scans cannot both succeed.

## ADR-03: External API Resilience & Security
- **Context:** Outdoor events within 7 days display Open-Meteo forecasts; free-tier Render services cold-start after inactivity.
- **Decision:** Wrap Open-Meteo requests with a strict 6-second timeout and 15-minute in-memory TTL cache; expose `GET /health` and display a frontend wake-up banner when initial requests take >3.5s.
- **Rationale:** Prevents API slowdowns from breaking event pages and keeps UX transparent during cold starts.
