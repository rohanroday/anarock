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

test("preferences apply in order: city, micro-market, type, price, seats", async () => {
  const item = (id, city, micromarket, officeType, monthlyCostPerSeat, NoOfSeatsOffered) =>
    ({ id, name: id, city, micromarket, officeType, monthlyCostPerSeat, NoOfSeatsOffered });
  const managed = "Managed Office/Co-working";
  const current = item("current", "Pune", "Baner", managed, 10000, 100);
  setPropertiesForTesting([
    current,
    item("other-city", "Delhi", "Baner", managed, 10000, 100),
    item("other-market", "Pune", "Kharadi", managed, 10000, 100),
    item("other-type", "Pune", "Baner", "Conventional", 10000, 100),
    item("dear", "Pune", "Baner", managed, 15000, 100),
    item("no-price", "Pune", "Baner", managed, null, 100),
    item("few-seats", "Pune", "Baner", managed, 10000, 20),
    item("near-seats", "Pune", "Baner", managed, 10800, 110),
  ]);
  const { items } = await getRelatedPage(current, { limit: 20 });
  assert.deepEqual(items.map((entry) => entry.id), [
    "near-seats", "few-seats", "dear", "no-price", "other-type", "other-market", "other-city",
  ]);
});
