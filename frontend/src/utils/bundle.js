// money is in integer qepik, like the backend: price x days x quantity
export const itemCost = (price, days, quantity) => price * days * quantity;

/** rows: [{ cost, available }] */
export function bundleTotals(rows) {
  return rows.reduce(
    (t, r) => ({
      all: t.all + r.cost,
      available: t.available + (r.available ? r.cost : 0),
      availableCount: t.availableCount + (r.available ? 1 : 0),
      unavailableCount: t.unavailableCount + (r.available ? 0 : 1),
    }),
    { all: 0, available: 0, availableCount: 0, unavailableCount: 0 },
  );
}

const REASONS = {
  LISTING_INACTIVE: "This listing is not active.",
  AVAILABILITY_INACTIVE: "No availability period covers these dates.",
  OUTSIDE_AVAILABILITY: "These dates are outside the availability period.",
  AVAILABILITY_EXPIRED: "These dates are in the past.",
  OWN_LISTING: "You cannot request your own listing.",
};

export function describeReason(reason, { availableQuantity, maxRentalDays, message } = {}) {
  switch (reason) {
    case "INSUFFICIENT_CAPACITY":
      return availableQuantity > 0
        ? `Only ${availableQuantity} free for these dates.`
        : "Fully booked on at least one of these dates.";
    case "MAX_RENTAL_DAYS":
      return maxRentalDays ? `The maximum rental is ${maxRentalDays} days.` : "Longer than the maximum rental.";
    case "ERROR":
      return message ?? "Could not check this resource.";
    default:
      return REASONS[reason] ?? "Not available for these dates.";
  }
}