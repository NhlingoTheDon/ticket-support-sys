# Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ TICKET : creates

    USER {
        string id PK
        string email UK
        string name
        string passwordHash
        datetime createdAt
        datetime updatedAt
    }

    TICKET {
        int id PK
        string userId FK
        string subject
        string description
        string priority
        string status
        datetime createdAt
        datetime updatedAt
    }
```

## Data dictionary

| Entity | Attribute | Type | Rules |
| --- | --- | --- | --- |
| USER | id | string (CUID) | Primary key. |
| USER | email | string | Unique. Trim and lowercase before the unique check. |
| USER | name | string | 1 to 80 characters. |
| USER | passwordHash | string | bcrypt hash. Never returned to the UI. |
| USER | createdAt | datetime | UTC. Set at creation. |
| USER | updatedAt | datetime | UTC. Updated on change. |
| TICKET | id | integer | Primary key. Auto-increment. |
| TICKET | userId | string | Foreign key to USER.id. Required. Delete is restricted. |
| TICKET | subject | string | 1 to 120 characters. |
| TICKET | description | string | 1 to 2,000 characters. |
| TICKET | priority | enum | `LOW`, `MEDIUM`, or `HIGH`. Required. |
| TICKET | status | enum | `OPEN` or `CLOSED`. Default `OPEN`. |
| TICKET | createdAt | datetime | UTC. Set at creation. |
| TICKET | updatedAt | datetime | UTC. Updated on change. |

## Rules and constraints

- One USER creates zero or many TICKET rows. One TICKET belongs to exactly one USER.
- Add an index on `TICKET(userId, createdAt)` for the list page.
- `TICKET.priority` is `LOW`, `MEDIUM`, or `HIGH`. The UI maps these to Low, Medium, High.
- `TICKET.status` is `OPEN` or `CLOSED`. A new ticket starts as `OPEN`.
- No user deletion in the MVP. Use a restrictive delete rule on `TICKET.userId`.
- Ownership checks use both the ticket row and the current session user ID.
- Never send `USER.passwordHash` to the browser.
