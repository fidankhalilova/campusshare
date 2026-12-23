import test from "node:test";
import assert from "node:assert/strict";
import { favouritesKey, toggleId } from "./favourites.js";

test("each user has a separate key", () => {
  assert.equal(favouritesKey("usr-001"), "favourites:usr-001");
  assert.notEqual(favouritesKey("usr-001"), favouritesKey("usr-002"));
});

test("toggle adds, then removes", () => {
  assert.deepEqual(toggleId([], "lst-001"), ["lst-001"]);
  assert.deepEqual(toggleId(["lst-001"], "lst-001"), []);
});

test("toggle does not change the original list", () => {
  const ids = ["lst-001"];
  toggleId(ids, "lst-002");
  assert.deepEqual(ids, ["lst-001"]);
});
