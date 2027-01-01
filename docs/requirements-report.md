# Requirements completion report

Status values: Complete, Partial, Incomplete. Last updated: Fri 1 Jan 2027 (Fidan's rows). Empty rows are filled in by their owners.

## Mandatory requirements

| ID | Requirement | Owner | Status | Notes |
|---|---|---|---|---|
| M01.01 | Retrieve predefined users from the API | Fidan | Complete | `UserProvider` loads all 25 users with `fetchAllPages` (the endpoint is paginated). |
| M01.02 | Select and switch accounts, persist across refresh | Fidan | Complete | Switcher in the header (tablet, desktop) and in the mobile menu (phone); selection stored in localStorage (`campusshare:currentUserId`). A saved id that no longer exists falls back to the first user. |
| M01.03 | Display identity and roles, role-appropriate actions | Fidan | Complete | Name and role badges next to the switcher. Nav links are filtered by role (My listings for providers, Favourites for consumers). Links are hidden, not blocked: a direct URL still opens the page. |
| M01.04 | Editable personal profile, public profiles | Nuran, Arturan | | |
| M01.05 | User-specific data updates on switch | Fidan | Complete | `X-User-Id` changes on switch, and the current page remounts (`Outlet key`) so its data is refetched. Favourites are also keyed by user. |
| M02.01 | Retrieve listings from the API | Fidan | Complete | `usePaginatedListings` calls `GET /listings`. |
| M02.02 | Search and filter by category, price, availability | Fidan | Complete | Search (title and description), category, min and max price (entered in AZN, sent as qəpik) and availability. All handled by the backend. |
| M02.03 | Two scenario-specific filters | Fidan | Complete | Condition, rental dates (start and end), and maximum rental days. |
| M02.04 | At least three sort criteria | Fidan | Complete | Five: newest, price low to high, price high to low, title A to Z, recently updated. |
| M02.05 | Server-side pagination, combined filters | Fidan | Complete | Filters, sort and page are sent to the backend together and kept in the URL, so refresh and shared links give the same results. |
| M02.06 | Reset filters, page resets on change | Fidan | Complete | Reset button; any filter or sort change removes `page` from the URL. An emptied filter field is removed from the URL. Out-of-range pages move to the last page. |
| M02.07 | Loading, error and empty states | Fidan | Complete | Spinner on first load, dimmed results while the next page loads, error with retry, empty state with reset button. |
| M03.01 | Dynamic listing route, correct record | Nuran | | |
| M03.02 | Images, description, provider, price, availability, attributes | Nuran | | |
| M03.03 | Reviews and average rating | Fidan | Partial | `ListingReviews` (average, distribution, review list) is built and tested on its own. It becomes Complete when it is mounted on the listing details page (Nuran's page). |
| M03.04 | Eligible consumers can start a request | Nuran | | |
| M03.05 | Invalid, unavailable, archived listings; direct URL and refresh | Nuran | | |
| M04.01 | Add and remove favourites, no duplicates | Arturan | | |
| M04.02 | Consistent favourite state, dedicated view | Arturan | | |
| M04.03 | Per-user favourites in localStorage | Arturan | | |
| M04.04 | Unavailable or archived favourites | Arturan | | |
| M08.01 | Meaningful availability information; invalid quantities, periods or slots | Nuran, Fidan | Partial | `AvailabilityGrid` shows free units for each of the next 14 days, with "Not offered", "Past", "Fully booked" and partly booked days. Validation of quantity and period in the request form is Nuran's. |
| M08.03 | Refresh availability after relevant operations | Nuran, Fidan | Partial | The grid reloads when its `refreshKey` changes. The request and transaction pages still have to pass it. |
| M10.01 | Display reviews, average rating, rating distribution | Fidan | Partial | Same as M03.03: built, waiting to be mounted on the details page. |
| M10.02 | Eligible consumers submit and edit their own reviews | Fidan | Partial | `ReviewForm` creates (POST) and edits (PATCH); the form is only offered for the user's own completed rentals. Same dependency on the details page. |
| M10.03 | No reviews for incomplete transactions; duplicates, validation | Fidan | Partial | Form is limited to completed rentals without a review, the rating (1 to 5) and comment length are validated, double submits are blocked, and backend errors (such as a duplicate) are shown. Same dependency on the details page. |

## CampusShare requirements

| ID | Requirement | Owner | Status | Notes |
|---|---|---|---|---|
| CS05 | Date-based availability and capacity conflicts | Fidan, Nuran | Partial | The grid shows the date-by-date picture (tested with a partly booked day and a day with all 3 units booked). Capacity conflicts when submitting a request are Nuran's part. |

## Bonuses (planned)

| ID | Requirement | Owner | Status | Notes |
|---|---|---|---|---|
| B1-CS01 | Select and remove multiple resources | Fidan | Complete | "Add to bundle" on cards, table with remove and quantity; saved per user in localStorage. |
| B1-CS02 | Specify a common rental period | Fidan | Complete | One start and end date for all items, with validation (end on or after start, not in the past). |
| B1-CS03 | Check availability of all selected resources | Fidan | Complete | One availability check per item, independent of the others. |
| B1-CS04 | Identify unavailable resources | Fidan | Complete | Each row says why it is unavailable (booked, outside period, too long, own listing, error). |
| B1-CS05 | Calculate individual and combined costs | Fidan | Complete | Price × days × quantity; tested with the project example (54 AZN). Costs are estimates. |
| B1-CS06 | Submit separate ordinary requests in one frontend workflow | Fidan | Complete | One request per available item; transaction ids listed in the result. |
| B1-CS07 | Handle complete and partial submission failures | Fidan | Complete | Summary and per-item reasons; failed items stay in the bundle. |
| Bonus 2 | Item Passport (approved extension) | Nuran, Arturan, Fidan | Incomplete | Proposal submitted. Implementation starts only after explicit instructor approval. |
| B3.01 to B3.10 | Provider-consumer messaging | Arturan (backend), Fidan (interface) | Incomplete | Planned. Waiting for the messaging backend. |


## Technical requirements: evidence from Fidan's code

Status for these is decided by the whole team at the end. The column shows where each one is demonstrated in Fidan's part.

| ID | Requirement | Status | Fidan's evidence |
|---|---|---|---|
| T01 | Functional components, meaningful decomposition | Complete | Discovery is split into FilterBar, SortSelect, ListingCard and Pagination. Reviews are split into ListingReviews, RatingSummary, ReviewList and ReviewForm. The layout has a header, a mobile sidebar and a user switcher. |
| T02 | Reusable components receiving props | Complete | `ListingCard` (with an `action` slot), `RatingSummary`, `ReviewList`, `ReviewForm` (create or edit), `AvailabilityGrid`, `UserSwitcher` (`stacked` option). |
| T03 | Dynamic lists with stable keys | Complete | Keys are `listing.id`, `review.id`, the user id, role names and the date in the availability grid. |
| T04 | Appropriate useState | Complete | `UserProvider`, `ReviewForm` fields, `AvailabilityGrid` start date, mobile menu open state. |
| T05 | Lifting state | Complete | `ListingReviews` owns which review form is open. Discovery holds the filters (from the URL) and passes them to its children. |
| T06 | Child-to-parent callbacks | Complete | `FilterBar` `onChange`, `SortSelect` `onChange`, `ReviewForm` `onSaved` and `onCancel`, `AvailabilityGrid` `onSelectDate`. |
| T07 | Controlled forms | Complete | `ReviewForm` (radio rating and textarea), the filter inputs, the date input in the grid. |
| T08 | Field and business-rule validation | Complete | Rating 1 to 5 and comment length in `ReviewForm`; price and date range rules in `listingFilters.js`; completed-rental rule for reviews. |
| T09 | useEffect for fetching and synchronization | Complete | `useFetch`, `useListingReviews`, `useDailyAvailability`, loading users in `UserProvider`, page correction in Discovery, scroll lock and key handling in the mobile menu. |
| T10 | REST API integration | Complete | GET users, listings, categories, reviews, transactions and availability checks; POST and PATCH reviews. |
| T11 | Asynchronous request and response handling | Complete | Abort of outdated requests, `ApiError` with status and message, network error message, cancelled updates in the hooks. |
| T12 | React Router for multi-page navigation | Complete | `Layout` with `Outlet` and `NavLink`, route table in `App.jsx`, URL search params for filters. |
| T13 | Dynamic routing with entity IDs | Partial | Route table has `:id` routes; the pages are built by Nuran and Arturan. |
| T14 | Context API for shared state | Complete | `UserContext` (users, current user, switch, roles). |
| T15 | At least two meaningful reusable custom Hooks | Complete | `useFetch`, `usePaginatedListings`, `useListingFilters`, `useListingReviews`, `useDailyAvailability`. |
| T16 | User-specific localStorage persistence | Partial | Selected user is persisted. Per-user favourites are Arturan's part. |
| T17 | Derived data without duplicate state | Complete | `currentUser` derived from users and id, rating summary derived from reviews, filters read from the URL, eligible rentals derived from transactions and reviews, `loading` derived in the hooks. |
| T18 | Modular separation of pages, components, hooks, API logic | Complete | `api/`, `context/`, `hooks/`, `utils/`, `components/` and `pages/` folders. |
| T19 | Responsive, readable and accessible interface | Partial | Done for the layout and Discovery: a mobile sidebar menu below 640 px (focus kept inside, Esc closes), collapsible filters on phones, larger tap targets, a skip-to-content link, labelled controls and `role="alert"` messages. Checked at 375, 700 and 1024 px. The other pages are checked by their owners. |
| T20 | Loading, empty, validation and error states | Complete | Discovery, `ListingReviews`, `ReviewForm`, `AvailabilityGrid` and `UserProvider` all have them. |

**Automated tests:** `npm test` in `frontend/` runs unit tests (Node's built-in runner) for the rating summary, the money helpers and the listing query builder. Components and pages are tested manually; see the testing report.