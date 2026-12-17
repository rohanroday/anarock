// "You might also be interested in" list for the property detail page. Every
// other property is ranked by the preferences below, most important first:
//   1. city  2. micro-market  3. office type  4. rent or seat price  5. seats
// A later preference only decides between properties that tie on all the
// earlier ones. Worked out on the server and sent a page at a time, so the
// detail page never renders the whole inventory at once.
import { getAllProperties } from "@/lib/propertiesCache";
import { toPublicProperties } from "@/lib/propertyMapper";

export const RELATED_LIMIT = 8;

const lower = (value) => String(value || "").trim().toLowerCase();
const typeOf = (property) =>
  lower(property?.officeType || property?.type).replace(/\s+/g, " ");
const positive = (value) => (Number(value) > 0 ? Number(value) : 0);

// Prices within 10% of each other count as equally close, so that the seat
// count can decide between them.
const PRICE_BAND = 0.1;

// 0 for a price within 10% of this property's, 1 for within 20%, and so on.
// Rent is only compared with rent and seat price with seat price.
function priceBand(current, item) {
  const field = positive(current.monthlyCostPerSeat) ? "monthlyCostPerSeat" : "quotedRent";
  const own = positive(current[field]);
  const other = positive(item[field]);
  if (!own || !other) return Infinity;
  return Math.max(0, Math.ceil(Math.abs(other - own) / own / PRICE_BAND) - 1);
}

function seatGap(current, item) {
  const own = positive(current.NoOfSeatsOffered);
  const other = positive(item.NoOfSeatsOffered);
  return own && other ? Math.abs(other - own) : Infinity;
}

const same = (a, b) => Boolean(a) && a === b;

// One value per preference, in order of importance. Lower is a better match.
export function rankRelated(current, item) {
  return [
    same(lower(current.city), lower(item.city)) ? 0 : 1,
    same(lower(current.micromarket), lower(item.micromarket)) ? 0 : 1,
    same(typeOf(current), typeOf(item)) ? 0 : 1,
    priceBand(current, item),
    seatGap(current, item),
  ];
}

export function compareRank(a, b) {
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  }
  return 0;
}

// The ranked list, read in pages: the detail page shows the first page and
// loads the next ones as the visitor scrolls, until every property is shown.
export async function getRelatedPage(property, { offset = 0, limit = RELATED_LIMIT } = {}) {
  if (!property) return { items: [], hasMore: false, total: 0 };
  const currentId = String(property.id || "");
  const all = await getAllProperties();

  const ranked = (Array.isArray(all) ? all : [])
    .filter((item) => String(item?.id || "") !== currentId)
    .map((item, index) => ({ item, index, rank: rankRelated(property, item) }))
    // Equal ranks keep the stored order, so pages never overlap or skip.
    .sort((a, b) => compareRank(a.rank, b.rank) || a.index - b.index);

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
