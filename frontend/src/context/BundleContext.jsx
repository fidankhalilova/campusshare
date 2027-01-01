import { useCallback, useEffect, useMemo, useState } from "react";
import { BundleContext } from "./bundleContextValue";

const EMPTY = { items: [], startDate: "", endDate: "" };

function load(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return {
      items: Array.isArray(saved?.items) ? saved.items : [],
      startDate: typeof saved?.startDate === "string" ? saved.startDate : "",
      endDate: typeof saved?.endDate === "string" ? saved.endDate : "",
    };
  } catch {
    return EMPTY;
  }
}

/** The user's bundle plan: selected listings with quantities and one common rental period. Saved per user. */
export function BundleProvider({ userId, children }) {
  const storageKey = `campusshare:bundle:${userId}`;
  const [plan, setPlan] = useState(() => load(storageKey));

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(plan));
    } catch {
      /* storage blocked or full */
    }
  }, [storageKey, plan]);

  const addItem = useCallback(
    (listingId) =>
      setPlan((p) =>
        p.items.some((i) => i.listingId === listingId)
          ? p 
          : { ...p, items: [...p.items, { listingId, quantity: 1 }] },
      ),
    [],
  );
  const removeItem = useCallback(
    (listingId) => setPlan((p) => ({ ...p, items: p.items.filter((i) => i.listingId !== listingId) })),
    [],
  );
  const setQuantity = useCallback(
    (listingId, quantity) =>
      setPlan((p) => ({
        ...p,
        items: p.items.map((i) => (i.listingId === listingId ? { ...i, quantity } : i)),
      })),
    [],
  );
  const setPeriod = useCallback((startDate, endDate) => setPlan((p) => ({ ...p, startDate, endDate })), []);
  const clear = useCallback(() => setPlan((p) => ({ ...p, items: [] })), []);

  const value = useMemo(
    () => ({
      items: plan.items,
      startDate: plan.startDate,
      endDate: plan.endDate,
      count: plan.items.length,
      has: (listingId) => plan.items.some((i) => i.listingId === listingId),
      addItem,
      removeItem,
      setQuantity,
      setPeriod,
      clear,
    }),
    [plan, addItem, removeItem, setQuantity, setPeriod, clear],
  );

  return <BundleContext.Provider value={value}>{children}</BundleContext.Provider>;
}