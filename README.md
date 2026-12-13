# StudEase

StudEase is a zero-login student support portal for the "Student Wellbeing Crisis" challenge, Track 04: **Self-service support portal**. It helps a student like Ananya, at 11:30 PM on a Sunday, find the right university department without opening twelve websites.

The student describes a concern with a card or a few words. The Spring Boot backend classifies it with Gemini (or a deterministic keyword fallback), applies fixed routing rules to a database-backed catalogue of 12 departments, and shows two focused matches plus one same-day bridge. Each match shows waiting time, cost, confidentiality, contact details and a "first 10 minutes" preview. The student can prepare an editable outreach message and optionally create an anonymous request with a Request ID and a separate tracking code.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, shadcn-style components, Lucide icons, React Router, Axios |
| Backend | Java 21, Spring Boot 3.5, Spring Web, Spring Data JPA, Hibernate, Spring Security, Bean Validation, Maven |
| Database | PostgreSQL 16 with Flyway migrations |
| AI | Google Gemini REST API, called only from the backend, with a validated JSON schema and a keyword fallback |
| Tests | JUnit 5, Mockito, Spring Boot Test, MockMvc, Vitest, React Testing Library |

## Project layout

```
backend/    Spring Boot API, Flyway migrations, tests
frontend/   React application, component tests
docker-compose.yml   Optional production-like stack
```

Backend packages: `config`, `controller`, `service`, `repository`, `entity`, `dto`, `security`, `ai`, `routing`, `exception`.

## Run it locally

Requirements: Java 21 or newer, Maven 3.9+, Node 20+.

### 1. Backend

```bash
cd backend
mvn spring-boot:run
```

The API starts on `http://localhost:8080`. If no `DB_URL` is set, the backend starts a **real embedded PostgreSQL 16** instance on port 55432 with data in `backend/.pgdata`, then runs the Flyway migrations. This is a development convenience only; production uses an external database.

To use your own PostgreSQL instead:

```bash
export DB_URL=jdbc:postgresql://localhost:5432/studease
export DB_USERNAME=studease
export DB_PASSWORD=...
export STUDEASE_DB_MODE=external
mvn spring-boot:run
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://127.0.0.1:5173`. The frontend calls `http://localhost:8080` by default; set `VITE_API_BASE_URL` to change it.

### 3. Gemini (optional but recommended for the demo)

1. Create an API key in Google AI Studio.
2. Set it on the backend only:

```bash
export GEMINI_API_KEY=your-key
export GEMINI_MODEL=gemini-3.8-flash   # optional, this is the default
```

Without a key, or when the call fails, the backend uses the deterministic keyword classifier. The UI states which path was used. The AI never receives department data and never returns a department; it returns only a category, an optional secondary category, a confidence value and up to five tags, all validated against a closed allow-list.

### 4. Presentation controls

The demonstration status trigger is disabled unless a key is configured:

```bash
export DEMO_CONTROL_KEY=choose-a-long-random-value
```

Then open **Presenter key** in the footer, paste the key, and create a request. Requests created while the key is active are marked synthetic. Only those requests can be moved through the five statuses from the Track page, and every change is labelled as a demonstration.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/v1/triage` | Classify a concern and route it |
| GET | `/api/v1/departments` | All 12 active departments |
| GET | `/api/v1/departments/{id}` | One department |
| POST | `/api/v1/requests` | Create an anonymous request |
| POST | `/api/v1/requests/track` | Look up a request with ID + tracking code |
| PATCH | `/api/v1/demo/requests/{requestId}/status` | Presentation-only status change |
| GET | `/api/v1/health` | Health check |

Example triage request:

```json
{
  "primaryConcern": "ACADEMIC_STRESS",
  "concernText": "I am falling behind on two assignments and I am struggling to sleep.",
  "intensity": 4,
  "immediateDanger": false
}
```

The response contains `classification`, `routing.recommendations` (maximum two), `routing.bridge` (zero or one), `routing.otherDepartments`, `urgent` (null unless a safety signal was detected) and `meta`.

## Data and privacy

- The check-in text is processed in memory for classification. It is **not** stored in the database, not written to logs and not put in browser storage.
- A request stores only: department, support category, status, timestamps, a short Request ID and a BCrypt hash of the tracking code.
- The tracking code is shown once, is generated with `SecureRandom` (18 bytes), and is never stored in plain text.
- My plan uses `localStorage` for department choices and next steps only. It never contains concern text or a tracking code.
- Requests are deleted after 180 days by a scheduled retention job (`studease.retention.days`).
- No analytics, advertising or tracking cookies are used.

## Security controls

- Server-side validation with Jakarta Bean Validation and explicit service checks.
- Parameterised JPA access; no string-built SQL.
- Stateless Spring Security, restricted CORS, CSP, frame denial, referrer and permissions policies.
- Rate limiting per client and route (triage, request creation, tracking, demo).
- 32 KB request-size limit and JSON-only writes.
- Constant-time comparison for the presenter key; demo endpoint disabled when no key is set and restricted to synthetic requests.
- Generic tracking errors to prevent enumeration, plus rate limiting against guessing.
- Secrets only in backend environment variables; no key in the frontend bundle.
- Safe exception messages; no student text in logs.

Dependency checks: `npm audit --omit=dev` reports 0 vulnerabilities for the frontend (checked 11 December 2026). Maven dependency scanning is not automated in this build; add the OWASP Dependency-Check plugin to CI before production.

Limitations: this build has not had an independent penetration test. "Anonymous" means no account or name is required, not that a request can never be linked to a person by other means. Rate limiting is in-memory, so a multi-instance deployment needs a shared limiter. Client addresses come from the direct connection; behind a reverse proxy, configure trusted forwarded headers so limits apply per student rather than per proxy. Use a dedicated database role that can only read and write this schema.

## Tests

```bash
cd backend && mvn test      # unit, security and full API integration tests on real PostgreSQL
cd frontend && npm test     # component and interaction tests
cd frontend && npm run build
```

The backend integration tests start the same embedded PostgreSQL instance, run Flyway, and exercise the real HTTP layer with MockMvc. The Gemini client tests use a local stub server that speaks the Gemini response shape; they do not call Google.

## Deployment

1. Provision PostgreSQL and set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `STUDEASE_DB_MODE=external`.
2. Set `GEMINI_API_KEY`, `DEMO_CONTROL_KEY`, `CORS_ALLOWED_ORIGINS` and the urgent-help numbers.
3. Build the API with `mvn -DskipTests package` and run the jar behind an HTTPS reverse proxy.
4. Build the frontend with `VITE_API_BASE_URL=https://api.your-domain` and serve `dist/` with SPA fallback.
5. Update `frontend/nginx.conf` CSP `connect-src` to your API origin.
6. Replace the demonstration catalogue with verified university data (see below).

`docker-compose.yml` provides a production-like stack. It was written for this project but was not run in the development environment (Docker is not installed there).

### Verify the catalogue before real use

Every department row is seeded with `verification_status = 'ILLUSTRATIVE'`, placeholder `.example` email addresses and no phone numbers. Replace waiting times, costs, hours, confidentiality wording and contact details with values confirmed by the university, then set `verification_status = 'VERIFIED'`. The UI shows a "Demonstration data" badge for anything not verified, and the email handoff stays disabled until the address is verified.

## 90-second demonstration

1. Open the landing page. Point out the urgent-help bar and the example route.
2. **Start a calm check-in**. Choose **Academic pressure**, type: "I am falling behind on two assignments and I am struggling to sleep." Set the slider to 4. Continue.
3. The matches appear: Academic Counselling (best match) and Student Wellbeing Services (second match), plus Faculty Mentoring as the same-day bridge. Open "Your first 10 minutes".
4. Scroll to **Help me say it**. Edit one line, then copy the message. The email link is disabled because the address is unverified.
5. Create an anonymous request. Show the Request ID and the one-time tracking code.
6. Open request tracking, paste both values, and show the five-stage timeline.
7. With the presenter key active, press **Received** and then **In progress**. Point out the "demonstration" label in the history.
8. Optional: open **Urgent help** to show the independent safety pathway.

## What is intentionally not included

No accounts, no chat interface, no presenter dashboard, no analytics, no automatic email sending, no diagnosis or therapy, and no invented university contact details.
