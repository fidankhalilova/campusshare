import test from "node:test";
import assert from "node:assert/strict";
import { dashboardStats } from "./dashboardStats.js";

const TODAY = "2026-12-30";

function transaction(status, providerId, consumerId, endDate, totalPrice = 1000) {
  return { status, providerId, consumerId, totalPrice, requestDetails: { startDate: "2026-12-01", endDate } };
}

test("a user without transactions has only zeros", () => {
  assert.deepEqual(dashboardStats([], "me", TODAY), {
    borrowed: 0, lent: 0, overdue: 0, upcomingReturns: 0, earnings: 0,
  });
});

test("counts borrowed and lent items separately", () => {
  const stats = dashboardStats([
    transaction("completed", "me", "other", "2026-12-02"),
    transaction("in_progress", "me", "other", "2027-01-02"),
    transaction("completed", "other", "me", "2026-12-02"),
    transaction("pending", "me", "other", "2027-01-02"),
    transaction("cancelled", "other", "me", "2027-01-02"),
  ], "me", TODAY);
  assert.equal(stats.lent, 2);
  assert.equal(stats.borrowed, 1);
});

test("an unreturned item is overdue or an upcoming return, never both", () => {
  const stats = dashboardStats([
    transaction("in_progress", "me", "other", "2026-12-29"),
    transaction("in_progress", "other", "me", TODAY),
  ], "me", TODAY);
  assert.equal(stats.overdue, 1);
  assert.equal(stats.upcomingReturns, 1);
});

test("earnings come only from my returned rentals", () => {
  const stats = dashboardStats([
    transaction("completed", "me", "other", "2026-12-02", 3000),
    transaction("completed", "me", "other", "2026-12-02", 1500),
    transaction("in_progress", "me", "other", "2027-01-02", 9000),
    transaction("completed", "other", "me", "2026-12-02", 7000),
  ], "me", TODAY);
  assert.equal(stats.earnings, 4500);
});
