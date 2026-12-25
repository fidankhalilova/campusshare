# Bonus 2 Proposal: Item Passport (CampusShare)

The provider checks the item's condition at collection and again at return. The consumer
agrees or disputes. The app compares the two checks, flags new damage, and shows each
listing's history as a public "passport".

## P06 Frontend plan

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
All parts included     Yes            No     <- New problem
No visible damage      Yes            Yes
Consumer               Agreed         Waiting for answer
                                      [Agree] [Dispute]
```

**Wireframe (listing details)**

```
Item Passport
8 checked returns, 7 with no new problems, 1 disputed
```

## P07 Backend plan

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
| A dispute must have a reason | 422 |
| Only the provider creates and only the consumer answers | 403 |
| Unknown transaction or check | 404 |
| Only one check for each stage of a transaction | 409 |
| A collection check needs status `confirmed` or `in_progress` | 409 |
| A return check needs status `in_progress` or `completed`, and an existing collection check | 409 |
| An answer cannot be changed after it is given | 409 |

**Calculations**

- New problem: a field is `true` at collection and `false` at return.
- Checked returns: transactions where the consumer agreed to both checks.
- No new problems: checked returns without any new problem.
- Disputed: transactions where at least one check was disputed. They are counted separately and never as damage.

**Storage:** older data files do not have `conditionReports`. The backend treats a missing
collection as an empty list, so existing data still loads. The new paths are added to
`docs/openapi.js`, and backend tests cover the rules above.

## P08 Integration and compatibility

- **Transactions (M07):** the lifecycle does not change. The checks are optional and never block collecting or returning an item.
- **Collection and return (CS07):** the checks add a condition record next to the existing status change.
- **Listing details (M03, CS09):** the listing's own `condition` field stays. The passport is a separate section.
- **Reviews (M10):** ratings do not change. A review is an opinion, and a condition check is a record confirmed by both users.
- **Bonus 1 (bundles):** every bundle item is an ordinary transaction, so each one can have its own checks.
- **Bonus 3 (messaging):** a dispute has one short reason and is not a conversation, so the features do not overlap.
- **Existing API:** no current field or endpoint is changed or removed.
- **Privacy:** the public passport shows only numbers, without names, notes or dispute reasons.

## P09 Acceptance criteria

1. The provider of a transaction with status `confirmed` or `in_progress` can save a collection check (four true/false fields and an optional note of at most 500 characters). Both participants see it on the transaction details page.
2. Only the provider can create a check. A consumer attempt shows a permission error. A second check for the same stage, and a return check without a collection check, are rejected with a clear message.
3. The consumer can Agree, or Dispute with a reason. A dispute without a reason is rejected and the form shows the error. An answer cannot be changed afterwards.
4. After both checks exist, the comparison marks every field that was true at collection and false at return as "New problem". For example, "All parts included" going from Yes to No is marked.
5. Listing details show the passport numbers (checked returns, returns with no new problems, disputed). They match `GET /listings/:id/passport` and contain no names, notes or dispute reasons.
6. A disputed transaction is counted as disputed and never as damage.
7. Mandatory behaviour is unchanged. Collecting and returning work with no checks at all, the existing 64 backend tests still pass, new tests cover each validation rule in P07, and an older data file without `conditionReports` still loads.
8. Every new component shows loading, empty, validation and error states.

## P10 Individual work distribution

| Member | Responsibility |
|---|---|
| Nuran (lead) | Backend: `conditionReports` entity, four endpoints, validation, OpenAPI and tests. Frontend API client `api/conditionReports.js` |
| Arturan | `ConditionForm` and `ConditionReport` on the transaction details page (provider check, consumer Agree and Dispute) |
| Fidan | `ConditionCompare` (side by side, "New problem" marking), `ItemPassport` on listing details, demo steps and testing notes |

Each member reviews and merges at least one of the others' pull requests, as for all features.

## P11 Implementation and testing timeline

| Date | Work |
|---|---|
| Until approval | No implementation. Proposal revisions only. |
| Thu 31 Dec | Backend: entity, endpoints, validation, tests, OpenAPI (Nuran) |
| Fri 1 Jan | API client; `ConditionForm` started (Arturan); backend finished |
| Sat 2 Jan | `ConditionReport`, `ConditionCompare`, `ItemPassport` merged. Feature freeze at the end of the day |
| Sun 3 Jan | Bug fixes and cross-testing against every P09 criterion |
| Mon 4 Jan | Demo instructions and testing report entries |
| Tue 5 Jan | Final run on a clean clone |

If approval arrives after 30 December, the same order applies and the dates shift by the same number of days. The `ItemPassport` section on listing details is built last and dropped first, because the transaction-level checks are the core of the extension.