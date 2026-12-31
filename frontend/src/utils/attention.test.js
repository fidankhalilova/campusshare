import test from "node:test";
import assert from "node:assert/strict";
import { attentionReason } from "./attention.js";

const TODAY = "2026-12-30";

function transaction(status, startDate, endDate, expired = false) {
  return { status, expired, providerId: "owner", consumerId: "renter", requestDetails: { startDate, endDate } };
}

test("only the provider must answer a new request", () => {
  const request = transaction("pending", "2027-01-02", "2027-01-03");
  assert.match(attentionReason(request, "owner", TODAY), /Approve or reject/);
  assert.equal(attentionReason(request, "renter", TODAY), null);
});

test("a request with a past start date can only be rejected", () => {
  const request = transaction("pending", "2026-12-28", "2027-01-03", true);
  assert.match(attentionReason(request, "owner", TODAY), /Reject this request/);
});

test("collection starts on the start date", () => {
  assert.match(attentionReason(transaction("confirmed", TODAY, "2027-01-02"), "owner", TODAY), /Hand over/);
  assert.match(attentionReason(transaction("confirmed", TODAY, "2027-01-02"), "renter", TODAY), /Pick up/);
  assert.equal(attentionReason(transaction("confirmed", "2026-12-31", "2027-01-02"), "owner", TODAY), null);
});

test("an approved rental that was never collected", () => {
  const rental = transaction("confirmed", "2026-12-20", "2026-12-22", true);
  assert.match(attentionReason(rental, "owner", TODAY), /Cancel this rental/);
});

test("overdue starts one day after the end date", () => {
  assert.match(attentionReason(transaction("in_progress", "2026-12-20", "2026-12-29"), "renter", TODAY), /Overdue/);
  assert.match(attentionReason(transaction("in_progress", "2026-12-20", TODAY), "renter", TODAY), /returned today/);
  assert.equal(attentionReason(transaction("in_progress", "2026-12-20", "2027-01-05"), "renter", TODAY), null);
});

test("finished transactions need nothing", () => {
  assert.equal(attentionReason(transaction("completed", "2026-12-01", "2026-12-02"), "owner", TODAY), null);
});
