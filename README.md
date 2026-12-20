# leadership-hq

Leadership HQ (formerly Elections HQ): where MISMO keeps track of its leaders, the Board and its records, and runs the yearly elections. Moved here from GitMISMO/elections-hq on Nov 22, 2026. Behind the scenes it keeps the name elections-hq so nothing that connects to it breaks: the save relay project key, the private data repository elections-hq-data, and slates/ (still in GitMISMO/elections-hq, served at /elections-hq/slates/, where the public forms read it). The old address /elections-hq/ forwards here. Business Domain and Area of
Focus leaders, the Governance Committee and the Board of Directors slate,
with seats, nominations, ballots, the one-company-one-vote check, the count, the timeline
and tasks, the emails and posts, onboarding new leaders, and the leadership roster.
Live at https://resources.mismo.org/leadership-hq/ (sign-in required).

Set up the same way as Marketing HQ. The records live in the private `elections-hq-data`
repository and are read and saved through the resources.mismo.org relay under the project
key `elections-hq`. No token, secret, nominee contact or ballot is ever kept in this repo.

The one thing the old public repository GitMISMO/elections-hq still holds is `slates/`: what voters see on the public
ballot (confirmed nominees' names, companies, titles and statements) and the seat list for
the nomination form. Leadership HQ publishes those through a second relay project,
`elections-hq-public`, whose only writable folder is `slates/`.

Switched on from the start (`PREVIEW` is `false`). The relay entries for `elections-hq` and
`elections-hq-public` are in `GitMISMO.github.io/_internal/projects.json`, the save relay's GitHub key covers
`elections-hq-data` and `elections-hq`, and Leadership HQ is in `assets/tools.json` (Planning).

Who can do what (set per person in People & Access):
- **Admin** and **Staff**: change anything.
- **View**: read-only.

The public forms go in the organization site, `GitMISMO.github.io/forms/elections/`
(`nominate/`, `ballot/` and `confirm/`; live). Each posts to the Power Automate flow "Leadership HQ - Forms", which fires the GitHub job
Leadership HQ form entries in elections-hq-data to file the entry: nominations in `data/nomsubs.json`, nominee answers in `data/responses.json`,
ballots in `data/votes.json`, shaped
`{"docs": {"nomsubs/<id>": {...}}}`. Leadership HQ never writes those files; staff decisions
go in `nomreviews` and `voteflags` beside them, so a ballot is never changed after it's cast.

Before uploading a new copy of index.html, download the current one from GitHub first and make
changes to that copy, so nothing that changed since is undone.

Meeting Trackers is the source of truth for which groups are active and for attendance. Leadership HQ
reads its summary (feeds/elections in meeting-trackers-data, read only) each time it opens on resources.mismo.org.
Meeting Trackers also reads Leadership HQ's roster (read only) to keep each linked group's chairs and vice-chairs in step.

When results are applied for a Business Domain or Area of Focus, Leadership HQ writes the new Chair,
Vice Chair or Co-Chairs into Meeting Trackers' Workgroup Leadership (file `leaders`, document
`leaders/all`, one item per group) through the relay, marked `src: "Leadership HQ"`. Whoever applies
the results needs Meeting Trackers access too; anything that couldn't be sent waits in `mtpush`
and can be re-sent from the results panel.

Emails are drafted into `data/outbox.json` by the page and sent by the GitHub job Leadership HQ Outbox through the flow "Leadership HQ - Send Email" from
elections@mismo.org, which records each send in `data/outsent.json`. Nominee answers arrive in
`data/responses.json`. Every email rule is set to I'll Send It, so nothing goes until Jonna presses Send. The weekly
Aptify voter list is off since Dec 16, 2026 (CN-605): it is no longer applied and the GitHub job Aptify voting reps no longer processes new lists (`data/voterpull.json` is kept). The voter list is Member 360's Current Members list.

Health (CN-180, Dec 5, 2026): Leadership HQ never emails Jonna about its own health. The GitHub job Leadership HQ Health Check
(elections-hq-data `.github/workflows/health.yml`, `.github/health-check.mjs`) runs every 3 hours, works out System Health's checks
from the records and writes `data/health-report.json` (only what isn't fine) for the Failure Watcher in GitMISMO/mismo-connections,
which decides what reaches her. A failing GitHub job just fails; the watcher finds it. Storage watch (CN-286, Dec 6, 2026): the Health Check
lists any file in elections-hq-data over 716,800 bytes (70% of the relay's 1 MB) and fails, and System Health's Storage line checks every
records file the same way. Emails, their send log, ballots and set-aside records don't grow forever in one file: Archive past elections
moves each election's out two years on. Page errors (CN-482, elect-errs, Dec 12, 2026): an error on someone's screen is saved quietly in `data/pageerrs.json` (what, where, how often, when; nothing personal; 5 new kinds a visit, 40 kept) and the Health Check lists any seen in the last 7 days as an amber "Errors on people’s screens" line. Accessibility (elect-a11y): the browser checks scan every page with axe-core (`tests/a11y.mjs`) and fail on any problem, so Checks and Publish won't publish one. Tests run on a set clock (TEST_NOW=2026-12-31T23:30:00-05:00 node tests/election.mjs to try
another); every GitHub job here and in elections-hq-data uses its own repository's built-in key.

How a change goes live (CN-235, elect-gate, Dec 6, 2026): commit to `main`. The GitHub job **Checks and Publish**
(`.github/workflows/checks.yml`) runs every check first (scripts parse, no secrets, valid slates, made-up elections, the
Back button, the hourly limit and System Health) and publishes to resources.mismo.org/leadership-hq/ only if they all pass,
the same way as the Assessor Portal. Once GitHub Pages' source is GitHub Actions, a change that fails a check is not put
live: the page stays as it was until a later change passes. Until a repository admin switches Settings → Pages → Source
to GitHub Actions (the automatic key can't), GitHub still publishes `main` by itself and the job just notes that. To publish again by hand: Actions → Checks and Publish →
Run workflow. To roll back, revert the commit on `main`.

Personal data: `DATA-INVENTORY.md` lists what personal data Leadership HQ holds, where, what counts as activity, how long
it is kept and how many people MISMO's retention rule would clear (CN-235, elect-inventory).
