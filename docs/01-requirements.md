# QuickTicket Windows: Requirements

## 1. Vision

QuickTicket lets a signed-in user create support tickets, see only their own tickets, and close a ticket. This rebuild fixes the original access-control gap and proves a repeatable setup on Windows 11.

## 2. Scope

### In scope for the first release (MVP)

- Register, log in, and log out.
- Create a ticket with subject, description, and priority.
- List only the current user's tickets, newest first.
- View one own ticket.
- Close one own open ticket.
- Server-side validation and ownership checks.
- Responsive interface at 360 px and 1280 px widths.
- Automated tests, CI on `windows-latest`, and error monitoring.

### Out of scope

Admin and agent roles, comments, attachments, email alerts, password reset, ticket reopening, search and filters, SLA tracking, reports, payments, user deletion, and deployment. Add them only after the MVP works.

## 3. Users

- Visitor: a person who is not signed in. A visitor can register or log in.
- User: a signed-in person who owns tickets. A user sees and changes only their own tickets.

## 4. Business rules

| Rule | Value |
|---|---|
| Email | Trim and lowercase before the unique check. |
| Password | 8 to 72 characters. Store only the hash. Never store or log the plain password. |
| Name | 1 to 80 characters. |
| Ticket subject | 1 to 120 characters. |
| Ticket description | 1 to 2,000 characters. |
| Ticket priority | `LOW`, `MEDIUM`, or `HIGH` in the database. Show Low, Medium, High in the UI. |
| Ticket status | `OPEN` or `CLOSED` in the database. New tickets start as `OPEN`. Show Open or Closed in the UI. |
| Time | Store all times in UTC. Show local time in the UI. |
| Ownership | A user can have many tickets. A ticket belongs to exactly one user. |
| Access | Every ticket read and write checks the session user on the server. |
| Deletion | No user deletion in the MVP. Use a restrictive delete rule on the ticket owner relation. |
| Login errors | A wrong email and a wrong password show the same generic error. |
| Other users' tickets | Return "not found" or redirect. Do not reveal that the ticket exists. |

## 5. Functional requirements

| ID | Requirement | Acceptance criteria |
|---|---|---|
| FR-01 | Register | A valid name, email, and password create an account. The password is hashed. A duplicate email shows a clear error. Success signs the user in and opens `/tickets`. |
| FR-02 | Log in | Valid credentials create a 7-day session and open `/tickets`. A wrong email or password shows the same generic error. |
| FR-03 | Log out | Logout clears the session. Protected pages then redirect to `/login`. |
| FR-04 | Protect routes | Anonymous visits to `/tickets`, `/tickets/new`, and `/tickets/:id` redirect to `/login`. |
| FR-05 | Create ticket | A signed-in user saves a ticket with subject, description, and priority. The ticket gets the current user ID and status `OPEN`. |
| FR-06 | List tickets | `/tickets` shows only the current user's tickets, newest first. Each card shows subject, priority, and status. Show an empty state when there are no tickets. |
| FR-07 | View ticket | An owner can open `/tickets/:id` and see subject, description, priority, status, created time, and a Close button only when the ticket is `OPEN`. |
| FR-08 | Enforce ownership | A request for another user's ticket returns "not found" or redirects, with no ticket data. The same rule applies to actions, not only pages. |
| FR-09 | Close ticket | The owner can close an `OPEN` ticket. It becomes `CLOSED`. A second close is rejected. Closed tickets show no Close button. Reopening is out of scope. |
| FR-10 | Validate and report errors | The server rejects missing or invalid input. Forms show clear errors. Buttons disable while work is pending. |
| FR-11 | Navigation and layout | The home page links to the main actions. The navbar reflects the signed-in state. The main pages work at 360 px and 1280 px widths. |
| FR-12 | Monitor errors | Server errors and important auth and ticket events go to Sentry. No passwords, tokens, cookies, or full ticket text are sent. |

## 6. Non-functional requirements

| ID | Requirement | How to verify it |
|---|---|---|
| NFR-01 | Every ticket read and write checks the owner on the server. | Integration tests with two users, direct URLs, and forged action calls. |
| NFR-02 | Passwords use a strong hash. The session cookie is `HttpOnly` and `SameSite=Lax`. It is `Secure` in production and expires after 7 days. Secrets stay in env files. | Code review, cookie inspection, and a check that `.env` is not tracked. |
| NFR-03 | Input is validated on the server with one shared schema. Queries use the ORM safely. | Invalid-input tests and code review. |
| NFR-04 | A fresh setup on Windows 11 follows the README without code edits. No generated files or foreign binaries are committed. | Clean clone test and CI on `windows-latest`. |
| NFR-05 | Lint, typecheck, tests, and build pass before each merge. CI runs these checks on every pull request. | A green GitHub Actions run on `windows-latest`. |
| NFR-06 | My Tickets renders in under 2 seconds on your dev machine with 100 seeded tickets for one user. | Run the seeded case and record the result. |
| NFR-07 | Inputs have labels. All actions work by keyboard. Color contrast meets WCAG AA basics. Lighthouse accessibility is at least 90 on the four main pages. | Keyboard pass and Lighthouse report. |
| NFR-08 | A database failure shows a friendly message, not a stack trace. Logs and Sentry events contain no secrets or full ticket text. | Fault test and inspect a Sentry event. |
| NFR-09 | Use strict TypeScript. Keep modules small. Document setup in the README and `.env.example`. Record major decisions in ADRs. Commit migrations. | Pull request checklist and repo review. |

## 7. Assumptions and risks

- The app is a web app built and run on Windows 11.
- One learner builds the project. Work stays small and visible on the board.
- Scope creep is the main risk. New ideas go to the backlog, not the current sprint.
- Native dependencies can break Windows setup. Use pure JavaScript packages where possible and test in CI on `windows-latest`.
- Sentry needs an account. If no account is available, record the change in a new ADR.

## 8. Definition of success

- Every FR and NFR is checked in Sprint 5.
- A fresh clone follows the README on Windows 11.
- The production build passes.
- The six planning issues are closed and the board is up to date.
