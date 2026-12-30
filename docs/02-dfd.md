# Data Flow Diagrams

## Level 0: context diagram

```mermaid
flowchart LR
  U[User]
  S[Monitoring service]
  P0((0<br/>QuickTicket))

  U -->|Account and ticket data, list and close requests| P0
  P0 -->|Ticket data, status, errors| U
  P0 -.->|Error events without secrets| S
```

The User is the only outside person. The Monitoring service receives error events. Process 0 is the whole app. No outside entity talks directly to a data store.

## Level 1

```mermaid
flowchart LR
  U[User]
  S[Monitoring service]
  P1((1.0<br/>Register account))
  P2((2.0<br/>Log in or log out))
  P3((3.0<br/>Create ticket))
  P4((4.0<br/>View tickets))
  P5((5.0<br/>Close ticket))
  D1[(D1 Users)]
  D2[(D2 Tickets)]

  U -->|Name, email, password| P1
  P1 -->|New user record| D1
  P1 -->|Session cookie| U

  U -->|Email, password| P2
  P2 -->|Credential check| D1
  D1 -->|User record| P2
  P2 -->|Session cookie or logout| U

  U -->|Subject, description, priority| P3
  P3 -->|New ticket with userId| D2
  P3 -->|Ticket saved| U

  U -->|List request or ticket ID| P4
  P4 -->|Query by userId and owner check| D2
  D2 -->|Tickets| P4
  P4 -->|List or ticket details| U

  U -->|Close request and ticket ID| P5
  P5 -->|Owner and status check| D2
  D2 -->|Ticket| P5
  P5 -->|Set status Closed| D2
  P5 -->|Close result| U

  P1 -.->|Errors| S
  P2 -.->|Errors| S
  P3 -.->|Errors| S
  P4 -.->|Errors| S
  P5 -.->|Errors| S
```

## Flow notes

- 1.0 Register checks the normalized email, hashes the password, and stores one user.
- 2.0 Login checks the password hash. Logout clears the session cookie. Both use the generic login error on failure.
- 3.0 Create ticket takes the owner ID from the session, not from the form.
- 4.0 List and detail queries include the session user ID. A detail query for another user's ticket returns no record.
- 5.0 Close ticket checks the session user, the owner, and the current status. Only OPEN becomes CLOSED.
- Error flows to the Monitoring service never contain passwords, tokens, cookies, or full ticket text.

## DFD rules check

- Outside entities: User and Monitoring service.
- Processes: 1.0 to 5.0 in the level 1 diagram.
- Data stores: D1 Users and D2 Tickets.
- An entity talks only to a process. A data store talks only to a process.

C:\SupportTicketingSystem\ticket-support-sys\QuickTicket DFD Level 1.png
