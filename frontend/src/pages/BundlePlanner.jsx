import { Link } from "react-router-dom";
import BundlePeriodForm from "../components/bundle/BundlePeriodForm";
import BundleTable from "../components/bundle/BundleTable";
import EmptyState from "../components/common/EmptyState";
import { useBundle } from "../hooks/useBundle";
import { useBundleCheck } from "../hooks/useBundleCheck";
import { useBundleListings } from "../hooks/useBundleListings";
import { useUser } from "../hooks/useUser";
import { bundleTotals } from "../utils/bundle";
import { inclusiveDays, validatePeriod } from "../utils/calendar";
import BundleResults from "../components/bundle/BundleResults";
import { useBundleSubmit } from "../hooks/useBundleSubmit";
import { formatAzn } from "../utils/money";

export default function BundlePlanner() {
  const { currentUser, isConsumer } = useUser();
  const { items, startDate, endDate, removeItem, setQuantity, setPeriod, clear } = useBundle();
  const { byId } = useBundleListings(items.map((i) => i.listingId));

  const periodError = validatePeriod(startDate, endDate);
  const days = inclusiveDays(startDate, endDate);
  const { checks, loading: checking, refetch } = useBundleCheck({
    items,
    listingsById: byId,
    startDate,
    endDate,
    currentUserId: currentUser.id,
    enabled: !periodError,
  });
  const totals = bundleTotals(items.map((i) => checks[i.listingId]).filter(Boolean));
  const { submit, submitting, results, reset } = useBundleSubmit();

  const requests = items.flatMap((i) => {
    const check = checks[i.listingId];
    return check?.available ? [{ ...check, title: byId[i.listingId]?.title }] : [];
  });

  async function handleSubmit() {
    const list = await submit(requests, startDate, endDate);
    if (!list) return;
    list.filter((r) => r.ok).forEach((r) => removeItem(r.listingId));
    refetch(); 
  }

  if (!isConsumer)
    return <EmptyState title="Bundles are for consumers" message="Switch to a user who can rent resources." />;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Resource bundle</h1>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clear}
            className="text-sm text-blue-700 underline"
          >
            Remove all
          </button>
        )}
      </div>
      <p className="text-sm text-gray-600">
        Select several resources, choose one rental period for all of them and
        request them in one go. Each resource becomes its own ordinary request,
        and each provider confirms it separately.
      </p>

      {results && <BundleResults results={results} onDismiss={reset} />}

      {items.length === 0 ? (
        <EmptyState
          title="Your bundle is empty"
          message="Use “Add to bundle” on a listing in Discover."
          action={
            <Link
              to="/"
              className="rounded bg-blue-700 px-4 py-2 text-white hover:bg-blue-800"
            >
              Browse listings
            </Link>
          }
        />
      ) : (
        <>
          <BundlePeriodForm
            startDate={startDate}
            endDate={endDate}
            onChange={setPeriod}
          />
          {periodError && (
            <p className="text-sm text-gray-600">
              Choose a valid rental period to see availability and costs.
            </p>
          )}
          <BundleTable
            items={items}
            listingsById={byId}
            checksById={periodError ? undefined : checks}
            checking={checking}
            totals={periodError ? undefined : totals}
            days={days}
            onQuantityChange={setQuantity}
            onRemove={removeItem}
            disabled={submitting}
          />
          {!periodError && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <p className="text-gray-600">
                Costs are estimates. The backend sets the final price when a
                request is created.
              </p>
              <button
                type="button"
                onClick={refetch}
                className="text-blue-700 underline"
              >
                Check availability again
              </button>
            </div>
          )}
          {!periodError && (
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="text-sm">
                {requests.length === 0
                  ? "Nothing in your bundle can be requested for these dates."
                  : `You are about to send ${requests.length} ${requests.length === 1 ? "request" : "requests"} for ${startDate} to ${endDate}, estimated ${formatAzn(totals.available)}.`}
                {totals.unavailableCount > 0 &&
                  " Unavailable resources are not sent."}
              </p>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || checking || requests.length === 0}
                className="mt-3 rounded bg-blue-700 px-4 py-2 text-white hover:bg-blue-800 disabled:opacity-50"
              >
                {submitting
                  ? "Sending…"
                  : `Send ${requests.length} ${requests.length === 1 ? "request" : "requests"}`}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}