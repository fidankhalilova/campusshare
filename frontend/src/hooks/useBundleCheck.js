import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import { inclusiveDays } from "../utils/calendar";
import { itemCost } from "../utils/bundle";

const NONE = {};

async function checkItem(item, listing, startDate, endDate, days, currentUserId) {
  const base = {
    listingId: item.listingId,
    quantity: item.quantity,
    cost: itemCost(listing.price, days, item.quantity),
    availabilityId: null,
    availableQuantity: 0,
    maxRentalDays: listing.attributes?.maxRentalDays,
  };
  if (listing.providerId === currentUserId) return { ...base, available: false, reason: "OWN_LISTING" };
  try {
    const periods = (await api.get(`/listings/${listing.id}/availability`)).data;
    const period = periods.find((p) => p.status === "active" && p.startDate <= startDate && p.endDate >= endDate);
    if (!period) return { ...base, available: false, reason: "OUTSIDE_AVAILABILITY" };
    const { data } = await api.get(`/listings/${listing.id}/availability/check`, {
      quantity: item.quantity,
      startDate,
      endDate,
    });
    return {
      ...base,
      availabilityId: period.id,
      available: data.available,
      availableQuantity: data.availableQuantity,
      reason: data.reason,
    };
  } catch (err) {
    return { ...base, available: false, reason: "ERROR", message: err.message };
  }
}

// Checks every bundle item for the common period. Each item is checked on its own, so one failure does not hide the others.
export function useBundleCheck({ items, listingsById, startDate, endDate, currentUserId, enabled, refreshKey = 0 }) {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState({ key: null, byId: NONE });

  const ready = useMemo(
    () => items.filter((i) => listingsById[i.listingId] && !listingsById[i.listingId].missing),
    [items, listingsById],
  );
  const requestKey = `${enabled}|${startDate}|${endDate}|${ready
    .map((i) => `${i.listingId}x${i.quantity}`)
    .join(",")}|${refreshKey}|${tick}`;

  useEffect(() => {
    if (!enabled || ready.length === 0) return;
    let cancelled = false;
    const days = inclusiveDays(startDate, endDate);
    Promise.all(
      ready.map((i) => checkItem(i, listingsById[i.listingId], startDate, endDate, days, currentUserId)),
    ).then((rows) => {
      if (!cancelled) setResult({ key: requestKey, byId: Object.fromEntries(rows.map((r) => [r.listingId, r])) });
    });
    return () => {
      cancelled = true;
    };
  }, [requestKey, enabled, ready, listingsById, startDate, endDate, currentUserId]);

  const refetch = useCallback(() => setTick((n) => n + 1), []);
  const loading = enabled && ready.length > 0 && result.key !== requestKey;

  return { checks: enabled ? result.byId : NONE, loading, refetch };
}