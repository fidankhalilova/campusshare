import test from "node:test";
import assert from "node:assert/strict";
import { filterHistory, groupTransactions } from "./activity.js";

function transaction(id, status, startDate, endDate, other = {}) {
  return { id, status, providerId: "me", consumerId: "other", totalPrice: 1000, requestDetails: { startDate, endDate }, ...other };
}

const ids = (list) => list.map((t) => t.id);

test("every status goes to exactly one group", () => {
  const statuses = ["pending", "confirmed", "in_progress", "completed", "rejected", "withdrawn", "cancelled"];
  const groups = groupTransactions(statuses.map((s) => transaction(s, s, "2027-01-01", "2027-01-02")));
  assert.deepEqual(ids(groups.active), ["in_progress"]);
  assert.deepEqual(ids(groups.upcoming), ["pending", "confirmed"]);
  assert.deepEqual(ids(groups.history), ["completed", "rejected", "withdrawn", "cancelled"]);
});

test("active is sorted by return date, upcoming by start date", () => {
  const groups = groupTransactions([
    transaction("late", "in_progress", "2027-01-01", "2027-01-09"),
    transaction("soon", "in_progress", "2027-01-02", "2027-01-03"),
    transaction("second", "confirmed", "2027-01-08", "2027-01-09"),
    transaction("first", "pending", "2027-01-05", "2027-01-09"),
  ]);
  assert.deepEqual(ids(groups.active), ["soon", "late"]);
  assert.deepEqual(ids(groups.upcoming), ["first", "second"]);
});

const history = [
  transaction("lent", "completed", "2026-12-01", "2026-12-02", { totalPrice: 500 }),
  transaction("borrowed", "completed", "2026-12-05", "2026-12-06", { providerId: "other", consumerId: "me", totalPrice: 900 }),
  transaction("rejected", "rejected", "2026-12-03", "2026-12-04", { totalPrice: 700 }),
];
const all = { role: "", status: "", sort: "newest" };

test("history can be filtered by role and status together", () => {
  assert.deepEqual(ids(filterHistory(history, { ...all, role: "consumer" }, "me")), ["borrowed"]);
  assert.deepEqual(ids(filterHistory(history, { ...all, role: "provider" }, "me")), ["rejected", "lent"]);
  assert.deepEqual(ids(filterHistory(history, { ...all, role: "provider", status: "completed" }, "me")), ["lent"]);
});

test("history can be sorted without changing the original list", () => {
  assert.deepEqual(ids(filterHistory(history, all, "me")), ["borrowed", "rejected", "lent"]);
  assert.deepEqual(ids(filterHistory(history, { ...all, sort: "oldest" }, "me")), ["lent", "rejected", "borrowed"]);
  assert.deepEqual(ids(filterHistory(history, { ...all, sort: "price" }, "me")), ["borrowed", "rejected", "lent"]);
  assert.deepEqual(ids(history), ["lent", "borrowed", "rejected"]);
});
