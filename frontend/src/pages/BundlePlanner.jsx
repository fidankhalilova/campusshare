import { Link } from "react-router-dom";
import BundlePeriodForm from "../components/bundle/BundlePeriodForm";
import BundleTable from "../components/bundle/BundleTable";
import EmptyState from "../components/common/EmptyState";
import { useBundle } from "../hooks/useBundle";
import { useBundleListings } from "../hooks/useBundleListings";
import { useUser } from "../hooks/useUser";

export default function BundlePlanner() {
  const { isConsumer } = useUser();
  const { items, startDate, endDate, removeItem, setQuantity, setPeriod, clear } = useBundle();
  const { byId } = useBundleListings(items.map((i) => i.listingId));

  if (!isConsumer)
    return <EmptyState title="Bundles are for consumers" message="Switch to a user who can rent resources." />;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Resource bundle</h1>
        {items.length > 0 && (
          <button type="button" onClick={clear} className="text-sm text-blue-700 underline">
            Remove all
          </button>
        )}
      </div>
      <p className="text-sm text-gray-600">
        Select several resources, choose one rental period for all of them and request them in one go. Each
        resource becomes its own ordinary request, and each provider confirms it separately.
      </p>

      {items.length === 0 ? (
        <EmptyState
          title="Your bundle is empty"
          message="Use “Add to bundle” on a listing in Discover."
          action={
            <Link to="/" className="rounded bg-blue-700 px-4 py-2 text-white hover:bg-blue-800">
              Browse listings
            </Link>
          }
        />
      ) : (
        <>
          <BundleTable
            items={items}
            listingsById={byId}
            onQuantityChange={setQuantity}
            onRemove={removeItem}
          />
          <BundlePeriodForm startDate={startDate} endDate={endDate} onChange={setPeriod} />
        </>
      )}
    </section>
  );
}