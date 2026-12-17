import { test } from "node:test";
import assert from "node:assert/strict";
import { setPropertiesForTesting } from "@/lib/propertiesCache";
import { getRelatedPage } from "@/lib/relatedProperties";

const make = (id, city, micromarket) => ({ id: String(id), name: `P${id}`, city, micromarket });

test("related properties come in pages until every other property is shown", async () => {
  const current = make(1, "Pune", "Baner");
  const others = [
    make(2, "Mumbai", "BKC"),
    make(3, "Pune", "Hinjewadi"),
    make(4, "Pune", "Baner"),
    make(5, "Delhi", "CP"),
    make(6, "Pune", "Kharadi"),
  ];
  setPropertiesForTesting([current, ...others]);

  const first = await getRelatedPage(current, { offset: 0, limit: 2 });
  assert.deepEqual(first.items.map((item) => item.id), ["4", "3"]);
  assert.equal(first.hasMore, true);
  assert.equal(first.total, 5);

  const second = await getRelatedPage(current, { offset: 2, limit: 2 });
  assert.deepEqual(second.items.map((item) => item.id), ["6", "2"]);

  const last = await getRelatedPage(current, { offset: 4, limit: 2 });
  assert.deepEqual(last.items.map((item) => item.id), ["5"]);
  assert.equal(last.hasMore, false);
});
