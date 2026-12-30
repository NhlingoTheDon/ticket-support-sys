# Process

## Roles

One learner owns the product, board, and code. The guide reviews plans and pull requests but does not write application code.

## Sprint map

Use one-week sprints. The schedule below starts today, 30 December 2026.

| Sprint | Goal | Dates |
| --- | --- | --- |
| Sprint 0 | Plan the work | 30 December 2026 to 5 January 2027 |
| Sprint 1 | Build the foundation | 6 to 12 January 2027 |
| Sprint 2 | Add accounts | 13 to 19 January 2027 |
| Sprint 3 | Create and list tickets | 20 to 26 January 2027 |
| Sprint 4 | View and close tickets | 27 January to 2 February 2027 |
| Sprint 5 | Make it release-ready | 3 to 9 February 2027 |

## Definition of Ready

An issue is Ready only when it has:

- one clear outcome;
- testable acceptance criteria;
- known dependencies;
- UI text or user-visible behavior, if the issue changes the interface;
- a size of S, M, or L, where L is at most one day.

If any item is missing, keep the issue in Backlog.

## Definition of Done

An issue is Done only when:

- the change is in a pull request;
- lint, typecheck, tests, and build pass where those scripts exist;
- all acceptance criteria are checked;
- no secrets, `.env` files, generated files, or foreign binaries are added;
- docs and `.env.example` are updated when behavior changes;
- the pull request is merged, the issue is closed, and the project item is Done.

## Sprint rhythm

- Start of sprint, 30 minutes: pick one sprint goal. Move only the chosen issues to Ready. Do not fill every hour.
- Daily, 5 to 10 minutes: update the board. Add one blocker note if work is stuck.
- During the sprint: keep one issue In Progress. Move it to Blocked and write the reason when stuck. Do not add new scope mid-sprint.
- End of sprint: show the working result against the acceptance criteria. Then write a short retrospective: what to start, stop, and continue. Pick one improvement for the next sprint.

## Board flow

`Backlog -> Ready -> In Progress -> Blocked or In Review -> Done`

Move an item to In Review when you open its pull request. Move it to Done only after the merge.

## Branch and pull request rule

- One branch per issue. Use `feat/<issue>-name`, `fix/<issue>-name`, `docs/<issue>-name`, or `chore/<issue>-name`.
- Put `Closes #<issue>` in the pull request body.
- Sprint 0 exception: one `docs/sprint-0` branch and pull request may close the six planning issues.
- From Sprint 1, use one branch and one pull request per issue.
- A pull request needs a self-review before merge.

## Board views

- Sprint Board: Board layout, filter `iteration:@current`, columns by Status.
- Sprint Swimlanes: Table layout, filter `iteration:@current`, group by Priority. GitHub has no native swimlane rows, so a grouped table is the swimlane view.
- Backlog: Table layout, filter `status:Backlog`, group by Epic.
- Roadmap: Roadmap layout, dates from Iteration.
- Do not use Slice by as a swimlane view. Slice by opens a filter panel. It does not create rows.

## Sprint 0 exit checklist

- Repo, labels, templates, project fields, views, and workflows exist.
- `docs/01-requirements.md` has vision, scope, rules, FRs, and NFRs.
- `docs/02-dfd.md` has level 0 and level 1 diagrams.
- `docs/03-erd.md` matches the business rules.
- `docs/adr/0001-stack-and-windows-environment.md` records the stack choice.
- All 33 issues exist. Only Sprint 0 and Sprint 1 have Iteration values.
- The Sprint 0 pull request is ready for review.
