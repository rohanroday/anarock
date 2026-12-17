import { test } from "node:test";
import assert from "node:assert/strict";
import { hasMarkup } from "../src/lib/leadCommon.js";

test("hasMarkup rejects HTML in names and allows ordinary names", () => {
  assert.equal(hasMarkup("<b>x</b>"), true);
  assert.equal(hasMarkup("＜script＞"), true);
  assert.equal(hasMarkup("Asha O'Brien", "Smith & Co.", undefined), false);
});
