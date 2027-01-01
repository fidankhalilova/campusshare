import { useBundle } from "../../hooks/useBundle";
import { useUser } from "../../hooks/useUser";

export default function BundleButton({ listing }) {
  const { has, addItem, removeItem } = useBundle();
  const { currentUser, isConsumer } = useUser();

  if (!isConsumer || listing.providerId === currentUser.id) return null;

  const inBundle = has(listing.id);
  return (
    <button
      type="button"
      onClick={() => (inBundle ? removeItem(listing.id) : addItem(listing.id))}
      aria-pressed={inBundle}
      disabled={!listing.requestable && !inBundle}
      className={`rounded border px-2 py-1 text-xs disabled:opacity-50 ${
        inBundle
          ? "border-blue-700 bg-blue-50 text-blue-800"
          : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
      }`}
    >
      {inBundle ? "In bundle ✓" : "Add to bundle"}
    </button>
  );
}