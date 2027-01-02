# Testing report: CampusShare (Group 10)

Tester for the sections below: Nuran. Backend: `SCENARIO=campus-share`, reset with `npm run reset` before each full pass.
Result column: ✅ pass · ❌ fail (link the bug) · ⏳ not run. Fill in **Date**, **Result** and **Notes** as you test.

## 1. Week 1: M01–M03 (Day 6)

| ID | Workflow | Steps | Expected | Date | Result | Notes |
|---|---|---|---|---|---|---|
| M01.02 | Selection survives refresh | Pick a user in the header, press F5 | Same user still selected | | ⏳ | |
| M01.04 | Edit profile | `/profile`, change bio, Save | "Profile saved."; F5 shows new bio | | ⏳ | |
| M01.04 | Profile validation | Clear Name, Save | "Name is required", no request sent | | ⏳ | |
| M01.04 | Profile bad avatar | Type `bad value` in avatar, Save | Avatar link error shown | | ⏳ | |
| M01.05 | Switch user on profile | Switch user while on `/profile` | Form shows the other user's data | | ⏳ | |
| M02.02–06 | Filters combine | Search + category + price + condition + dates + sort + page 2 | Server-side result; page resets to 1 when a filter changes | | ⏳ | |
| M02.06 | Reset | Press Reset filters | All controls empty, full list | | ⏳ | |
| M02.07 | Empty result | Search `zzzzz` | Empty state (not a blank page) | | ⏳ | |
| M03.01 | Details route | Open `/listings/lst-001` | Correct record | | ⏳ | |
| M03.05 | Invalid ID | Open `/listings/does-not-exist` | "Listing not found" with link back | | ⏳ | |
| M03.05 | Refresh on details | F5 on `/listings/lst-001` | Page reloads with same data | | ⏳ | |
| M03.05 | Archived / inactive | Open an archived listing by URL | Warning notice, no Request button | | ⏳ | |
| M03.02 / CS09 | Scenario attributes | Look at a listing | Images, description, provider link, price, condition, collection location, availability periods | | ⏳ | |
| M03.04 | Request button rules | Check as consumer, as owner, with no user | Button only for eligible non-owner consumer | | ⏳ | |

## 2. Week 2: M05–M08 integration (Day 13)

| ID | Workflow | Steps | Expected | Date | Result | Notes |
|---|---|---|---|---|---|---|
| M05.01 | My listings | Provider opens `/my-listings` | Own listings with status and availability | | ⏳ | |
| M05.05 | Owner-only | Other user opens `/my-listings/<id>/edit` | "Not your listing" | | ⏳ | |
| M05.02/04 | Create listing | `/my-listings/new`, empty submit, then valid submit | Field errors, then listing appears (flash message) | | ⏳ | |
| M05.04 | Backend error mapping | Edit: set quantity below an availability capacity | Message under Units available | | ⏳ | |
| M05.02 | Deactivate / activate | Manage → Deactivate, then Activate | Status badge and tab counts update | | ⏳ | |
| M05.02 | Archive refusal | Archive a listing that has a pending request | "Cannot archive…" message, listing stays | | ⏳ | |
| M05.02 | Archive success | Archive a listing with no live requests | Moves to Archived tab, controls disappear | | ⏳ | |
| M05.03 | Add period | Manage → add period | Listed, listing becomes requestable | | ⏳ | |
| M05.03 | Overlapping period | Add an overlapping active period | Overlap message | | ⏳ | |
| M05.03 | Period locked | Edit capacity of a period with a live request | Lock message from backend | | ⏳ | |
| M05.03 | Remove period | Remove a period with no requests | Disappears | | ⏳ | |
| M06.01 | Request validation | Reverse dates, past date, qty 0, too many days | Specific message each; Review disabled | | ⏳ | |
| M06.02/CS04 | Live price | 10 AZN × 3 days × 2 units | 60.00 AZN shown | | ⏳ | |
| M06.02/CS05 | Availability check | Dates with insufficient units | Message from backend check; Review disabled | | ⏳ | |
| M06.03 | Summary step | Review request | Summary matches inputs | | ⏳ | |
| M06.04 | Duplicate submit | Double-click Confirm | One transaction only | | ⏳ | |
| M06.05 | Success | Confirm | "Request sent" and locked price | | ⏳ | |
| M06.05 | Owner guard | Provider opens own request URL | "This is your own listing" | | ⏳ | |
| M08.04 | Conflict at submit | Open summary, let another user's request be confirmed, then Confirm | Warning, back to form, availability refreshed | | ⏳ | |

## 3. Bonus 2 demo checklist: Item Passport (only if approved)

| Step | Expected | Result |
|---|---|---|
| Provider collects a confirmed rental and records the handover check (condition + parts) | Check saved, shown as awaiting confirmation | ⏳ |
| Consumer confirms the handover check | Entry shows confirmed; provider can no longer edit it | ⏳ |
| Provider records the return check with one part missing | Flag is "major change" for both people | ⏳ |
| Consumer disputes a check | Entry shows disputed; public history hides the note | ⏳ |
| Complete a rental without a return check | Rental still completes; passport says "return check not recorded" | ⏳ |
| Open the listing page | Passport section: verified rentals, unchanged rate (or "Not enough history yet"), list | ⏳ |
| Wrong person / wrong status / invalid input | Clear refusal each time | ⏳ |

## 4. Bugs found

| # | Found in | Description | Branch fixing it | Status |
|---|---|---|---|---|
| 1 | | | | |

## 5. Known limitations

- (Write after testing. Be honest: unverified claims cost marks.)