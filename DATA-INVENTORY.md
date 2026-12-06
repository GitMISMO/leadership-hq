# Leadership HQ: Personal Data Inventory

Written Dec 6, 2026 (CN-235, elect-inventory), following GitMISMO/mismo-connections `DATA-RETENTION.md` (5 years
without activity; 2 years for email-only contacts). Writing this changed no data and cleared nothing. Counts only:
no names are kept in this repository (it is public).

## Where the Personal Data Is

All of it is in the private repository **GitMISMO/elections-hq-data**, folder `data/`. This repository (the page)
holds none; the public ballot files in GitMISMO/elections-hq `slates/` hold only confirmed nominees' names,
companies, titles and statements.

| File | Whose details | What is kept | Records (Dec 6, 2026) | Under the rule? |
| --- | --- | --- | --- | --- |
| `leaders.json` | Leaders: Board, Governance Committee, Business Domain and Area of Focus chairs, task forces | Name, company, title, position, term dates, notes; a few emails | 186 (179 serving, 7 former; 6 with an email) | Board entries: no (Board records). Workgroup leaders: yes |
| `appointments.json` | People named to a role between elections | Name, company, email, role | 6 | Yes |
| `nominations.json` | Nominees staff are working with | Name, company, title, email, statement, nominator | 25 (7 with an email) | No (election records) |
| `nomsubs.json` | Entries from the public nomination form (written by the form's flow) | Nominee name, company, title, email, statement; the nominator's details when it isn't a self-nomination | 38 (22 with a nominator) | No (election records) |
| `votes.json` | Ballots, exactly as cast (written by the form's flow) | Voter name, company, title, email, choices | 11 | No (election records) |
| `voters.json` | MISMO Voting Representatives and Alternates, from Aptify every Monday | Name, company, email, role, ballot code | 451 | Yes |
| `voterpull.json`, `voter-pull/*.csv` | The same Aptify voter list as it arrived | Company, first and last name, email, role | 1 latest pull; 4 weekly files of 454 rows | Yes |
| `slate.json` | Board slate: who stays, joins or leaves | Name, company, seat, term, notes | 27 | No (Board records) |
| `outbox.json`, `outsent.json` | Emails Leadership HQ drafts and sends (nominee, voter and MBA Legal emails) | Addresses, and names in the email text | 11 drafted, 5 send records | Yes |
| `records.json` and its file parts (`rf*.json`) | Board audit request and reply, Board list, signed minutes | Names, emails and the attached documents | 2 records, 5 documents | No (Board and legal records) |
| `mt.json` | Meeting Trackers snapshot for each workgroup | Facilitator and leaders' names, meeting counts | 48 groups | Yes (copy of Meeting Trackers' data) |
| `groups.json`, `cycles.json`, `tasks.json` | Staff and facilitators | Staff names (facilitator, task owner, who asked); group list addresses, not people | 55 groups, 5 elections, 31 tasks | Staff only |
| `settings.json` | Staff who receive or send emails; MBA Legal's contact | Names and emails | 5 staff, 1 MBA Legal contact | Staff only |
| `trash.json` | Anything set aside (Archive, never delete) | A full copy of the set-aside record | 5 | As the record it came from |
| `comms`, `onboard`, `responses`, `mailin`, `nomreviews`, `voteflags` | Nominee answers, replies to elections@mismo.org, onboarding | Names and emails when used | 0 to 1 each today | Responses and replies: no (election records); onboarding: yes |

About 580 different people appear across these files (about 480 different email addresses); most of them are the 451
Voting Representatives and Alternates.

## What Counts as Activity Here

Any of these starts the 5 years over: being on the Aptify voter list (a Voting Representative or Alternate of a member
company, refreshed every Monday), sending a nomination or being nominated, confirming a nomination, voting, serving in a
leadership role (until the term ends), being named to a role, being emailed about an election, and being added or updated
by staff. Meeting attendance is Meeting Trackers' activity, not Leadership HQ's.

## How Long It Keeps It Today

Forever. Nothing is cleared: removing something sets it aside in `trash.json`, elections finished more than two years ago
move into their own archive files each January 15 (nothing is deleted), and every Monday's Aptify voter list is kept as
its own file in `voter-pull/`. GitHub also keeps every earlier version of each file.

## How Many People the Rule Would Clear Now

**0.** Leadership HQ's records start on Oct 29, 2026 (the earliest date in any file); every person in it was added or
updated by staff, or arrived from Aptify or a form, between Oct 29 and Dec 4, 2026. Even going by term dates instead, the
earliest term started in 2022 and the earliest former leader's term ended Oct 1, 2025, both within 5 years. No one is an
email-only contact: everyone is a member company's representative, a nominee, a voter, a leader or staff.

Most of what Leadership HQ holds is Board and election records (nominations, ballots, slates, results, Board lists and
minutes), which `DATA-RETENTION.md` keeps outside the rule. A clean-up job, if Jonna OKs one after seeing the first list,
would apply to the voter lists, the weekly voter-pull files, workgroup leaders and appointments, the Meeting Trackers
snapshot and the email copies.
