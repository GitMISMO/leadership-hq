# Leadership HQ Change Log

One line per change people would notice. Newest first.

## December 21, 2026
- Behind the scenes: the Outbox's few very large messages (ballot mail merges, reminder lists, the Request to Certify) are kept in their own files so the Outbox never nears the save limit (Health Check storage watch, CN-286). Nothing looks different.

## December 20, 2026
- CN-667 Map Check: README no longer says the weekly Aptify voter list is applied (it has been off since Dec 16, CN-605).

## December 16, 2026
- CN-605: the weekly Aptify voter list is no longer applied to Voter Lists (Member 360's list is the voter list since Dec 16). The From Aptify card says it is off and the Apply the Latest List Again button is gone.
- The Count shows the whole race on each Business Domain card: every nominee in every seat with a bar and their votes, the leader first and in green, with Tie and Unopposed marked. Details opens the seat-by-seat panel with Set Winner (Perry Williams, with Jonna's go-ahead for updates while she's away).

## December 14, 2026
- The nominees on a published ballot are listed alphabetically by last name, then first name, so pressing Publish keeps the order voters see (CN-584). The Nominations lists inside Leadership HQ still go by first name.

## December 12, 2026
- Errors on people's screens are now saved quietly (nothing is shown, nothing personal is kept) and the 3-hourly Health Check puts them in the health report for the Failure Watcher (CN-482, elect-errs)
- Every page passes an automatic accessibility scan in the browser checks, and a change that fails it isn't published. Fixed what it found: low-contrast grey and amber text, the hidden side panel's buttons reachable by keyboard, and the task board now reachable by keyboard (CN-482, elect-a11y)

## December 6, 2026
- System Health's Storage line checks every records file against 700 KB (70% of the save relay's 1 MB) instead of only the ballot and nomination files, and the 3-hourly Health Check checks every file in elections-hq-data the same way, failing (so the Failure Watcher sees it) when one is over. The tests now run on a set clock and pass at a month-end and on Dec 31 (CN-286).
- Leadership HQ goes live only after its checks pass: the GitHub job Checks and Publish runs every check first and puts a change on resources.mismo.org/leadership-hq/ only if they all pass; otherwise the page stays as it was. It takes over once GitHub Pages' source is switched to GitHub Actions; until then GitHub still publishes each change itself (CN-235, elect-gate).
- New DATA-INVENTORY.md: what personal data Leadership HQ holds, in which files, what counts as activity, how long it is kept (today: always) and how many people MISMO's retention rule would clear now (none). No data was changed (CN-235, elect-inventory).

## December 5, 2026
- Health alerts now go to the Failure Watcher, which emails Jonna only when she needs to approve something. Leadership HQ's GitHub jobs no longer email her when they fail; a new GitHub job, Leadership HQ Health Check, runs System Health's checks every 3 hours and writes them to data/health-report.json in elections-hq-data for the watcher. System Health in Leadership HQ is unchanged, and so is every email to anyone else (CN-180).

## December 4, 2026
- Nominations: pick a Business Domain to see only its nominations, and switch to By Domain for one row per domain with its Chair, Vice Chair and Either Role nominees and where each one stands (To Review, To Confirm, On the Ballot, or not going ahead). The domain buttons show how many nominations each has. Click a name to open it.

## December 2, 2026
- Nomination cards: the seat tag wraps onto a second line instead of being cut off, so the whole Business Domain and position show. "Not confirmed" is now a "Not Confirmed Yet" tag, and it no longer shows on self-nominations (someone who nominates themselves has agreed to serve, the same rule as the public form). Nominations from the public form marked Either Role show that until a seat is picked.

## November 30, 2026
- Background problems now show on System Health instead of pop-ups. Save messages are only about your own change, in calm words that never name GitHub, the save relay, flows, jobs or feeds ("Your change is kept and will save shortly", "That change didn't save, so it has been taken back"). What went wrong behind the scenes (a save that keeps retrying, GitHub's hourly limit, a refused save, a records file that couldn't be read, new leaders that didn't reach Meeting Trackers, an Aptify voter list that wasn't used, emails stuck in sending) is a Problem or Warning line on System Health with what's wrong, since when and what fixes it. The left menu's Saving line no longer shows technical reasons, the Voter Lists card no longer shows why a list wasn't used, and the System Health count in the menu shows only for Jonna (CN-120).

## November 29, 2026
- Saves wait out GitHub's hourly limit instead of failing: if the save relay's shared GitHub account runs out of calls, Leadership HQ pauses for 5 minutes (or until GitHub's reset time), keeps the change on the page with a quiet line saying it will save shortly, and saves it then. Other people's changes are checked less often: ballots, nominations, answers, reviews and the Outbox every 2 minutes (3 when idle; was every minute), everything else every 15 minutes, nothing in a hidden tab, with one catch-up when you come back. About 80% fewer calls per open tab (CN-117).

## November 26, 2026
- Masthead matches the other MISMO tools: the same bar, logo box, divider and name as Certification Management, so the MISMO logo sits in the same spot in every tool (bar now 68px; the left menu, record panel and Help menu line up under it). The old December hat is gone; the shared /assets/holiday.js handles December for every tool (CN-053).

## November 25, 2026
- The browser's Back button now works: Back goes to the last page you were on and closes an open panel first (asking first if it has unsaved changes); it never undoes a change. Forward goes again. Uses the shared resources.mismo.org/assets/back.js (CN-033).
- Browser tab icon now matches mismo.org (the shared icon at resources.mismo.org/assets/favicon-48x48.png).

## November 22, 2026
- New address: resources.mismo.org/leadership-hq/ (this repository, GitMISMO/leadership-hq). The old address, /elections-hq/, forwards here, keeping any #page and ?options. Records, sign-in, access and the save relay are unchanged; the public forms' slates/ stay in GitMISMO/elections-hq.
- Business Domain results are certified by MBA Legal (Justin Wiseman): a Heads-Up when the Call for Vote goes out and a Request to Certify on the audit date, both drafts until Jonna presses Send. New dates on the domain election: Results to Legal and Certification Back.
- MBA Legal: Justin Wiseman (replaced Michael Briggs) now receives the Heads-Up and the Request to Certify, and is filled in on Certification.
- Leadership HQ everywhere: page text, help, the GitHub jobs, the public forms' notes and the Aptify reports now say Leadership HQ. The address (/elections-hq/), the repositories and the save relay project keep elections-hq, so nothing that connects to it changes. Staff previews saved under the old name are still recognized.
- The two Power Automate flows are now Leadership HQ - Forms and Leadership HQ - Send Email, and the GitHub jobs Leadership HQ form entries and Leadership HQ Outbox (their addresses and secrets didn't change).

## November 21, 2026
- Voter Lists › MVRs and MVAs updates by itself from Aptify every Monday (report ElectionsHQ_VotingReps_Feed, emailed to Jonna (the elections mailbox once she has full access) and sent on by the flow Leadership HQ - Aptify Voting Reps). New people get their own ballot link, everyone keeps theirs, people added by hand stay, and nobody is taken off while a ballot is open. System Health warns if a week is missed.
- Elections HQ is now Leadership HQ: the menu starts with Leadership (Roster, Board of Directors, Structure, Onboarding) and opens on the Leadership Roster; elections are run from the Elections sections. The address stays /elections-hq/.
- Records & Audits: keep each year's audit request and reply, the Board list and the signed minutes. Drop an Outlook email and it becomes a record with its attachments; every file downloads as it went in.
- Board List for a year: drafts the calendar-year Board list (officers, members with title and company, ex officio, Secretary, Treasurer, notes) to check and save.
- Board members have Job Title, Joined the Board and a Note for the Board List.

## November 17, 2026
- Elections can close nominations and voting at a set Eastern time (Business Domains: 5 p.m. Friday). The forms close on time and the emails, ballot and request to MBA Legal say the time.
- Architecture split in two: the workgroup is an Area of Focus under Data & Technology Enablement; the approval body stays in the Governance Process.

## November 12, 2026
- Board Seat Map: drag members onto Leaving December 31 (adds a leaving slate item), back out to keep them (sets it aside, or opens an extension if their term ran out), or to another category to change their seat.

## November 8, 2026 (later)
- Flood guard on the public forms: a third entry from one email address in a day, or 60+ entries in ten minutes, is kept but held for staff (no outside service needed).
- Emailed ballot receipts switched on.
- Voter Lists › Paste a List takes the new Aptify report ElectionsHQ_VotingReps as it comes.
- The Outbox job runs right away when you press Send and once an hour for automatic emails (was every 15 minutes).

## November 8, 2026 (evening)
- Past Elections page: elections finished more than two years ago move into their own archive files each January 15; nothing is deleted, and each opens read-only with results, counts, fingerprint and downloads.
- Audit Trail download on every election's results (and workgroup elections), also attached to the Request to Certify.
- Ballot page shows a receipt number and the choices made, with Print. Emailed receipts (personal links only, to the voter-list address) can be switched on in Public Forms.
- Voter Lists › Paste a List reads the Aptify report's columns and keeps only MISMO Voting Representatives and Alternates; Replace the List keeps links for people still on it.
- Page safety list (Content-Security-Policy): the page only runs its own code and only talks to resources.mismo.org and the save relay.

## November 8, 2026
- System Health page: saving, both flows, emails waiting or failed, last nomination, ballot and answer, Meeting Trackers, ballot file size.
- Nothing is deleted for good: removed records are set aside and can be brought back from System Health.
- An out-of-date copy can't save over someone's newer change; it says who changed it and when.
- The version (build time and fingerprint) shows under Saving.
- Ballots typed in from email are kept apart from form ballots (handvotes), so the form ballot file can be locked.
- Ballot and nomination forms say who sees them; the 4-second spam rule is gone (the hidden field still catches robots).
- Ballot dates show in Eastern time.
- Automatic checks on every change: scripts parse, no secrets, valid ballot files, and made-up elections count correctly.
- Business Domain ballots: personal codes checked as ballots arrive; company taken from the voter list; one ballot per link; MVR over MVA.
- Mark Results Final refuses while ballots are on hold, voting is open, a seat is tied, or a contested seat has no votes; records who and a fingerprint.
- Count This One sets the company's other hand-counted ballots aside; every save records who made it.
- Emails never go twice; failed emails get Try Again or Send to the Rest; Reminder to Vote refreshes who hasn't voted.
- GitHub jobs email Jonna if they fail.
- Ballots that arrive together are no longer dropped; repeated picks count once; staff previews and late or early ballots don't count.
- Workgroup elections show in the Outbox and lock once ballots are in; each ballot position has a Clear link.
- The email flow's address is a GitHub secret, and the flow only sends from elections@mismo.org or Jonna's mailbox.

## November 6, 2026
- Workgroup Elections page: Request an Election, online ballot that closes at a set time, Call for Vote and reminder drafts.
- No Abstain option on ballots: voters leave a position blank.

## November 4, 2026
- Business Domain rules from JK's revised announcement: every member company votes in all eight domains on one ballot cast by its MVR; one Chair and one Vice Chair per company; two-year terms.

## October 30, 2026
- Only Business Domain Chairs and Vice Chairs are elected; Area of Focus, Task Force and Governance Committee roles are appointed.

## October 29, 2026
- Elections HQ moves to resources.mismo.org, with the public nomination, confirmation and ballot forms.
