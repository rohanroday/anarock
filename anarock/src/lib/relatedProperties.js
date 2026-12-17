// "You might also be interested in" list for the property detail page. Every
// other property gets a score, and the highest scores are shown first. Worked
// out on the server and sent a page at a time, so the detail page never
// renders the whole inventory at once.
import { getAllProperties } from "@/lib/propertiesCache";
import { toPublicProperties } from "@/lib/propertyMapper";

export const RELATED_LIMIT = 8;

const lower = (value) => String(value || "").trim().toLowerCase();
const typeOf = (property) =>
  lower(property?.officeType || property?.type).replace(/\s+/g, " ");
const positive = (value) => (Number(value) > 0 ? Number(value) : 0);

// Points for each preference, most important first. Each is worth more than all
// the ones below it added together, so the order of preference always holds.
export const POINTS = { city: 100, micromarket: 50, type: 25, price: 10, seats: 5 };

// A price or seat count within 50% of this property's earns its points.
const CLOSE_RANGE = 0.5;

const isClose = (own, other) =>
  own > 0 && other > 0 && Math.abs(other - own) / own <= CLOSE_RANGE;

const same = (a, b) => Boolean(a) && a === b;

export function scoreRelated(current, item) {
  // Rent is only compared with rent and seat price with seat price.
  const priceField = positive(current.monthlyCostPerSeat) ? "monthlyCostPerSeat" : "quotedRent";
  let score = 0;
  if (same(lower(current.city), lower(item.city))) score += POINTS.city;
  if (same(lower(current.micromarket), lower(item.micromarket))) score += POINTS.micromarket;
  if (same(typeOf(current), typeOf(item))) score += POINTS.type;
  if (isClose(positive(current[priceField]), positive(item[priceField]))) score += POINTS.price;
  if (isClose(positive(current.NoOfSeatsOffered), positive(item.NoOfSeatsOffered))) score += POINTS.seats;
  return score;
}

// The ranked list, read in pages: the detail page shows the first page and
// loads the next ones as the visitor scrolls, until every property is shown.
export async function getRelatedPage(property, { offset = 0, limit = RELATED_LIMIT } = {}) {
  if (!property) return { items: [], hasMore: false, total: 0 };
  const currentId = String(property.id || "");
  const all = await getAllProperties();

  const ranked = (Array.isArray(all) ? all : [])
    .filter((item) => String(item?.id || "") !== currentId)
    .map((item, index) => ({ item, index, score: scoreRelated(property, item) }))
    // Equal scores keep the stored order, so pages never overlap or skip.
    .sort((a, b) => b.score - a.score || a.index - b.index);

  const start = Math.max(0, Math.floor(Number(offset) || 0));
  const size = Math.max(1, Math.min(48, Math.floor(Number(limit) || RELATED_LIMIT)));
  const page = ranked.slice(start, start + size).map(({ item }) => item);

  return {
    items: toPublicProperties(page),
    hasMore: start + size < ranked.length,
    total: ranked.length,
  };
}

export async function getRelatedProperties(property, limit = RELATED_LIMIT) {
  const { items } = await getRelatedPage(property, { offset: 0, limit });
  return items;
}
