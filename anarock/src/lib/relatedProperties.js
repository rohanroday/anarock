// "You might also be interested in" list for the property detail page:
// same city first, then same micro-market, same type and similar price,
// then every other property. Worked out on the server and sent a page at a
// time, so the detail page never renders the whole inventory at once.
import { getAllProperties } from "@/lib/propertiesCache";
import { toPublicProperties } from "@/lib/propertyMapper";

export const RELATED_LIMIT = 8;

const lower = (value) => String(value || "").trim().toLowerCase();
const typeOf = (property) =>
  lower(property?.officeType || property?.type).replace(/\s+/g, " ");
const priceOf = (property) =>
  Number(property?.quotedRent || property?.monthlyCostPerSeat || 0);

export function scoreRelated(current, item) {
  let score = 0;
  if (current.city && lower(item.city) === lower(current.city)) score += 100;
  if (current.micromarket && lower(item.micromarket) === lower(current.micromarket)) {
    score += 50;
  }
  if (typeOf(current) && typeOf(current) === typeOf(item)) score += 25;

  const currentPrice = priceOf(current);
  const itemPrice = priceOf(item);
  if (currentPrice > 0 && itemPrice > 0) {
    if (Math.abs(currentPrice - itemPrice) / currentPrice < 0.5) score += 10;
  }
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
