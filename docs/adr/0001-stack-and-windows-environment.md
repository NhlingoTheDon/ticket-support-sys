# ADR 0001: Stack, Database, and Windows Environment

- Status: Accepted
- Date: 2026-12-30
- Deciders: Project owner (learner), reviewed with the guide
- Related: `docs/01-requirements.md`, `docs/03-erd.md`

## Context

This project rebuilds QuickTicket as a learning project on Windows 11. The reference app uses Next.js 15.3.1, React 19, Prisma 6.6, PostgreSQL, bcryptjs, jose, and Sentry. The reference README has wrong version and environment-variable names. The reference ticket detail lookup does not check the session or the owner.

We need a stack that is simple to run on Windows, keeps security checks on the server, and supports tests and CI.

## Decisions

### 1. App shape and framework

Use a web app with Next.js App Router, React, and strict TypeScript.

Baseline versions are Next.js 15.x, React 19.x, and Prisma 6.x. In Sprint 1, record the exact installed versions in `package.json` and update this ADR. Do not copy generated Prisma client files or foreign binaries into the new repo.

Why this choice:

- The original is a web app. Keeping the same shape lets us compare behavior and fix the original security gap.
- Next.js Server Components and Server Actions keep the database, password hash, and secret on the server.
- One codebase serves the UI and the server logic. No separate API server is needed for this MVP.
- Strict TypeScript catches data-shape mistakes at compile time.

### 2. Database and data access

Use PostgreSQL 16 in Docker Desktop with the WSL2 backend for local development. Use Prisma as the ORM and migration tool.

Why this choice:

- The data has clear relations: one user has many tickets. PostgreSQL enforces the unique email and the foreign key.
- Prisma migrations are committed and repeatable. Prisma queries are typed and parameterized, which reduces SQL injection risk.
- Docker gives the same database on any Windows machine and avoids a native PostgreSQL install step.
- SQLite is simpler, but PostgreSQL is closer to the original and to a hosted production database. It also handles concurrent writes better.

Use database enums for `priority` and `status` with values `LOW`, `MEDIUM`, `HIGH`, `OPEN`, and `CLOSED`. The UI maps them to title case. The database rejects invalid values.

Add an index on `TICKET(userId, createdAt)` for the My Tickets list.

### 3. Authentication and sessions

Use email and password. Hash passwords with bcryptjs at cost 12. Limit passwords to 8 to 72 characters. bcrypt ignores bytes after 72, so the limit protects the hash.

Use a signed JWT session with `jose`. Store it in a cookie named `qt_session`.

Cookie settings:

- `HttpOnly`
- `SameSite=Lax`
- `Secure` in production
- `Path=/`
- `Max-Age` of 7 days

The signing secret is read from `AUTH_SECRET`. Use this one name in code, `.env.example`, and docs. Do not use `NEXTAUTH_SECRET`.

Why this choice:

- bcryptjs is pure JavaScript. It avoids native build tools on Windows, which are a common setup failure.
- A signed cookie session needs no session table for the MVP. `jose` works in Next.js middleware, where the runtime may be the Edge runtime.
- `HttpOnly` stops browser scripts from reading the token. `SameSite=Lax` reduces cross-site request risk. `Secure` protects the cookie in production.

Trade-off: a JWT cannot be revoked before it expires. Logout clears the cookie, but a copied token stays valid until expiry. That is acceptable for the MVP. If we add account security features later, add a server-side session table or a token version field.

### 4. Authorization

Every ticket query and action scopes by the session user ID.

- List: filter by `userId`.
- Detail: filter by ticket ID and `userId`. If no row is found, return not-found or redirect.
- Close: check session, owner, and `OPEN` status in one server action. A second close is rejected.
- Never trust a hidden field, client state, or the URL for the owner ID.

This fixes the reference defect where any visitor with a ticket ID can read the ticket. It prevents an insecure direct object reference (IDOR), which means using another person's record ID to read or change their data.

### 5. Validation and errors

Use zod schemas on the server for all auth and ticket input. Keep the rules in one shared module. Forms may reuse the same rules for fast feedback, but the server is the authority.

Write zod error messages for users. Return a small, safe message from server actions. Do not return stack traces or database details.

Use one generic error for a wrong email or a wrong password. This prevents account enumeration.

### 6. Error monitoring

Use a free Sentry account in Sprint 5. Send server errors and important auth and ticket events. Do not send passwords, tokens, cookies, or full ticket text. Configure a scrubber before enabling events.

If a Sentry account is not available, write ADR 0002 to remove FR-12 and the Sentry part of NFR-08 from the MVP.

### 7. Windows development environment

Use Windows 11, Git Bash, VS Code, Node.js LTS, and Docker Desktop with WSL2.

- Run local development on `127.0.0.1`.
- Keep secrets in `.env`. Commit `.env.example` only.
- Run CI on `windows-latest` so a clean Windows setup is tested.
- Avoid native modules where a pure JavaScript option exists.

### 8. Issue tracking and process

Use a GitHub Project with `Status`, `Iteration`, `Priority`, `Epic`, and `Size`. Use labels for work type and area only. Keep priority and size out of labels.

Use one-week sprints. Use the Sprint Board, Sprint Swimlanes (a grouped table), Backlog, and Roadmap views. Record the rules in `docs/process.md`.

## Alternatives considered

| Alternative | Why it was not chosen |
| --- | --- |
| ASP.NET Core, EF Core, and SQL Server | Strong Windows-native option and good for .NET learning, but it is a full rewrite and moves away from the reference app used for comparison. |
| Desktop app | Changes the code shape, packaging, and session model. The requirements and reference app are web-based. |
| SQLite | Easy local file database, but weaker fit for concurrent writes and not the same as the PostgreSQL baseline. |
| NextAuth or Auth.js | Good library, but extra configuration and abstraction for a credentials-only learning app. A small signed session is easier to inspect. |
| argon2 for password hashing | Stronger memory-hard hash, but it needs a native build on some setups. bcryptjs avoids that Windows risk. |

## Consequences

Positive:

- The stack is close to the reference, so differences in behavior are easy to see.
- The database enforces ownership and value rules.
- Local setup is repeatable on Windows.
- The access-control bug is fixed by design, not by UI hiding.

Negative:

- A JWT session cannot be revoked before expiry.
- Prisma and Next.js add abstractions to learn.
- Docker Desktop uses extra memory.
- Sentry is an external dependency for FR-12.

## Follow-ups

- In Sprint 1, record the exact installed versions of Next.js, React, Prisma, bcryptjs, jose, and zod in this ADR.
  - Recorded 2026-12-30 (issue #10): Next.js 16.5.3, React 19.3.1, TypeScript 5.x, Tailwind CSS 4.3.3, ESLint 10.x. Note: Next.js 16.x was installed instead of the 15.x baseline; the App Router APIs used here are compatible.
  - Recorded 2026-12-31 (issue #12): Prisma CLI and Client 6.19.3 (latest 6.x baseline; newer 8.x/7.x CLI uses a different contract workflow, so we stayed on 6.x).
  - Recorded 2026-12-31 (issue #13): bcryptjs 3.0.3 (cost 12 for seed users) and tsx 4.23.18 (runs prisma/seed.ts).
  - Recorded 2027-01-01 (issue #16): zod 4.6.7.
  - jose will be recorded when it is added in issues #18/#19.
- In Sprint 5, configure Sentry scrubbing and inspect one test event.
- If Sentry is not used, write ADR 0002 to change the requirements.
- After Sprint 5, decide whether to deploy. Deployment is not part of the MVP.
