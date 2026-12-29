# Bonus 2 Proposal: Item Passport (CampusShare)

**Team:** Group 10 (Fidan, Nuran, Arturan) · INFT 2302 Project 2 · Scenario A

**Status:** Submitted for approval. P01–P05: Nuran, P06–P08: Arturan, P09–P11: Fidan. **No implementation starts before explicit instructor approval.**

---

## P01. Extension title

**Item Passport**: a condition check when an item is collected and again when it is returned, confirmed by both people, with a public history for every item.

## P02. Problem, motivation and intended beneficiaries

**Problem.** CampusShare shows a listing's condition as one label typed by the provider (`new`, `good`, …). It never changes, and nothing records what state the item was in when it left or came back. When a camera returns without its charger, or a tripod comes back scratched, there is no shared record, so it is one person's word against the other's. Borrowers also cannot see how an item has been treated before.

**Motivation.**
- The course lifecycle already has the two moments that matter: **collected** (`in_progress`) and **returned** (`completed`). Nothing is recorded at either moment.
- Providers hesitate to lend valuable items without proof of their condition.
- Borrowers hesitate to take items that may already be damaged and then be blamed.
- This is a practical form of the "damage management" idea, extended with a public, trustworthy history per item.

**Beneficiaries.**
- **Providers**: evidence that an item left in a given condition, and a clear flag when it came back worse.
- **Consumers**: protection against being blamed for existing damage, and a visible record of how well an item is looked after.
- **The community**: items with a verified history are easier to trust, and careless borrowing becomes visible.

## P03. Detailed functional description

The Item Passport adds records next to the normal request lifecycle. It never blocks, delays or changes a status transition.

- **Collection check.** For a confirmed or collected rental (`confirmed` or `in_progress`), the provider records four yes/no checks (works, clean, all parts included, no visible damage) and an optional note of up to 500 characters.
- **Consumer answers.** The consumer sees the check and agrees, or disputes it with a short reason. An unanswered check stays "waiting for answer". Nothing is confirmed automatically.
- **Return check.** After the item is returned (`in_progress` or `completed`), the provider records the same four checks and the consumer answers in the same way.
- **Comparison.** The rental page shows both checks side by side. A check that was yes at collection and no at return is marked "New problem".
- **Public passport.** Each listing shows three numbers: checked returns, returns with no new problems, and disputed returns. It shows no names, notes or dispute reasons.
- **Missing steps.** The rental page shows what is still missing, for example "Return check not recorded".

## P04. Successful and unsuccessful user scenarios

**Successful**

- *S1: clean rental.* Aylin lends a DSLR camera. All four checks are yes at both stages, and Murad agrees to both. No new problem. The camera's Passport now shows 1 checked return and 1 return with no new problems.
- *S2: missing part is caught.* The camera comes back without the charger. "All parts included" goes from yes to no. It is marked "New problem", both people see it, and the provider has a record.
- *S3: protection for the borrower.* The camera already has a scratch. "No visible damage" is no at collection and still no at return. It is not a new problem, so the borrower is protected.

**Unsuccessful**

- *F1: wrong person.* Anyone who is not the provider or consumer of that rental tries to record or answer a check. Rejected.
- *F2: wrong time.* A collection check is recorded outside `confirmed` or `in_progress`, a return check is recorded outside `in_progress` or `completed`, or a return check is recorded with no collection check. Rejected with a clear message.
- *F3: invalid input.* A check field that is not yes or no, a note over 500 characters, or a dispute without a reason. Each is rejected with a field message.
- *F4: provider answers own check.* The provider tries to answer a check as the consumer. Rejected: only the other person can agree or dispute.
- *F5: edit after answering.* An attempt to recreate a check for the same stage or change an answer after it has been given is rejected.
- *F6: dispute.* The consumer disputes the return check ("the charger was never in the bag"). The transaction is counted as disputed in the public numbers, never as damage. The system does not decide who is right.
- *F7: steps skipped.* The provider completes the rental without a return check. The rental still completes normally (mandatory workflow is unaffected) and the rental details page shows "Return check not recorded".

## P05. Business rules, constraints and calculations

**Rules**

- Only the rental's provider records checks. Only its consumer agrees or disputes. Anyone else is rejected.
- A collection check is allowed while the rental is `confirmed` or `in_progress`. A return check is allowed while it is `in_progress` or `completed`, and only after a collection check exists. Checks cannot be created for pending, rejected, withdrawn or cancelled rentals.
- At most one check per stage per rental. Saved checks cannot be amended.
- A dispute needs a reason. An answer cannot be changed afterwards. Nothing is confirmed automatically, so no timers or background jobs are needed.
- The existing lifecycle, pricing and API fields do not change. Providers still cannot rent their own items.
- The public passport shows numbers only, with no names, notes or reasons.

**Calculations**

- New problem: a field that is true at collection and false at return.
- Checked returns: rentals where the consumer agreed to both checks.
- Returns with no new problems: checked returns that have no new problem.
- Disputed: rentals where at least one check was disputed. They are counted separately and never as damage.

Example: "All parts included" yes at collection and no at return is a new problem. No at both stages is not.

## P06. Frontend plan

**Pages and components**

| File | Where it appears | What it does |
|---|---|---|
| `components/passport/ConditionForm.jsx` | Transaction details | Provider fills in a check |
| `components/passport/ConditionReport.jsx` | Transaction details | Shows a check. The consumer sees Agree and Dispute buttons |
| `components/passport/ConditionCompare.jsx` | Transaction details | Shows collection and return side by side and marks new problems |
| `components/passport/ItemPassport.jsx` | Listing details | Shows the public history of the item |

No new page is needed. Everything is added to pages that already exist.

**Form:** a controlled form with four checkboxes and an optional note (at most 500 characters).

- Works
- Clean
- All parts included
- No visible damage

**State and data**

- `useFetch` loads the checks and the passport.
- The form values are the only new local state.
- New problems are calculated from the two checks and are not stored in state.
- After every save the data is fetched again.

**Interactions**

1. The provider opens the transaction, fills in the collection check and saves it.
2. The consumer opens the same transaction and presses Agree, or Dispute with a short reason.
3. After the return, the provider fills in the return check and the consumer answers again.
4. The page shows both checks side by side. A line that was good before and bad now is marked "New problem".
5. Loading, empty and error states use the existing `Spinner`, `EmptyState` and `ErrorMessage`.

**Wireframe (transaction details)**

```
Item condition
                      Collection     Return
Works                  Yes            Yes
Clean                  Yes            Yes
All parts included     Yes            No  <- New problem
No visible damage      Yes            Yes
Consumer               Agreed         Waiting for answer
                                     [Agree] [Dispute]
```

**Wireframe (listing details)**

```
Item Passport
8 checked returns, 7 with no new problems, 1 disputed
```

## P07. Backend plan

**New entity: `conditionReports`** (stored in the backend JSON file)

| Field | Meaning |
|---|---|
| `id` | `cnd-...` |
| `transactionId`, `listingId` | What the check belongs to |
| `stage` | `collection` or `return` |
| `works`, `clean`, `complete`, `undamaged` | `true` or `false` |
| `note` | Optional text from the provider |
| `answer` | `pending`, `agreed` or `disputed` |
| `disputeReason` | Text from the consumer, only when disputed |
| `createdAt`, `answeredAt` | Set by the server |

**Endpoints**

| Method and path | Who | What it does |
|---|---|---|
| `POST /transactions/:id/condition-reports` | Provider of the transaction | Creates a check |
| `GET /transactions/:id/condition-reports` | Both participants | Returns the checks |
| `PATCH /condition-reports/:id/answer` | Consumer of the transaction | Agrees or disputes |
| `GET /listings/:id/passport` | Everyone | Returns the counts for the item |

**Validation**

| Rule | Error |
|---|---|
| The four condition fields must be `true` or `false` | 422 |
| `stage` must be `collection` or `return` | 422 |
| Optional note must be at most 500 characters | 422 |
| Answer must be `agreed` or `disputed`; a dispute must have a reason | 422 |
| Only the provider creates, both participants can view, and only the consumer answers | 403 |
| Unknown transaction, check or listing | 404 |
| Only one check for each stage of a transaction | 409 |
| A collection check needs status `confirmed` or `in_progress` | 409 |
| A return check needs status `in_progress` or `completed`, and an existing collection check | 409 |
| An answer cannot be changed after it is given | 409 |

**Calculations**

- New problem: a field is `true` at collection and `false` at return.
- Checked returns: transactions where the consumer agreed to both checks.
- No new problems: checked returns without any new problem.
- Disputed: transactions where at least one check was disputed. They are counted separately and never as damage.

**Storage:** older data files do not have `conditionReports`. The backend treats a missing collection as an empty list, so existing data still loads. The new paths are added to `docs/openapi.js`, and backend tests cover the rules above.

## P08. Integration and compatibility

- **Transactions (M07):** the lifecycle does not change. The checks are optional and never block collecting or returning an item.
- **Collection and return (CS07):** the checks add a condition record next to the existing status change.
- **Listing details (M03, CS09):** the listing's own `condition` field stays. The passport is a separate section.
- **Reviews (M10):** ratings do not change. A review is an opinion, and a condition check is a record confirmed by both users.
- **Bonus 1 (bundles):** every bundle item is an ordinary transaction, so each one can have its own checks.
- **Bonus 3 (messaging):** a dispute has one short reason and is not a conversation, so the features do not overlap.
- **Existing API:** no current field or endpoint is changed or removed.
- **Privacy:** the public passport shows only numbers, without names, notes or dispute reasons.

## P09. Acceptance criteria

1. The provider of a transaction with status `confirmed` or `in_progress` can save a collection check (four true/false fields and an optional note of at most 500 characters). Both participants see it on the transaction details page.
2. Only the provider can create a check. A consumer attempt shows a permission error. A second check for the same stage, and a return check without a collection check, are rejected with a clear message.
3. The consumer can Agree, or Dispute with a reason. A dispute without a reason is rejected and the form shows the error. An answer cannot be changed afterwards.
4. After both checks exist, the comparison marks every field that was true at collection and false at return as "New problem". For example, "All parts included" going from Yes to No is marked.
5. Listing details show the passport numbers (checked returns, returns with no new problems, disputed). They match `GET /listings/:id/passport` and contain no names, notes or dispute reasons.
6. A disputed transaction is counted as disputed and never as damage.
7. Mandatory behaviour is unchanged. Collecting and returning work with no checks at all, the existing 64 backend tests still pass, new tests cover each validation rule in P07, and an older data file without `conditionReports` still loads.
8. Every new component shows loading, empty, validation and error states, as applicable.

## P10. Individual work distribution

| Member | Responsibility |
|---|---|
| Nuran (lead) | Backend: `conditionReports` entity, four endpoints, validation, OpenAPI and tests. Frontend API client `api/conditionReports.js` |
| Arturan | `ConditionForm` and `ConditionReport` on the transaction details page (provider check, consumer Agree and Dispute) |
| Fidan | `ConditionCompare` (side by side, "New problem" marking), `ItemPassport` on listing details, demo steps and testing notes |

Each member reviews and merges at least one of the others' pull requests, as for all features.

## P11. Implementation and testing timeline

| Date | Work |
|---|---|
| Until approval | No implementation. Proposal revisions only. |
| Thu 31 Dec | Backend: entity, endpoints, validation, tests, OpenAPI (Nuran) |
| Fri 1 Jan | API client; `ConditionForm` started (Arturan); backend finished |
| Sat 2 Jan | `ConditionReport`, `ConditionCompare`, `ItemPassport` merged. Feature freeze at the end of the day |
| Sun 3 Jan | Bug fixes and cross-testing against every P09 criterion |
| Mon 4 Jan | Demo instructions and testing report entries |
| Tue 5 Jan | Final run on a clean clone |

If approval arrives after 30 December, the same order applies and the dates shift by the same number of days. The `ItemPassport` section on listing details is built last and would be the first proposed scope reduction if necessary; any such change requires renewed instructor approval, because the transaction-level checks are the core of the extension.