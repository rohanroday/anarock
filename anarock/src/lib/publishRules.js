// Which Data Store rows may appear on the website.
// - Test records (a name with "test", "testing" or "dummy" as a word) and
//   records marked "Permanently unavailable" are never published.
// - HIDDEN_PROPERTY_IDS: optional comma-separated list of property IDs to
//   hide at once, without a change in the CRM.
const TEST_NAME = /\b(test|testing|dummy)\b/i;

function hiddenIds() {
  return new Set(
    String(process.env.HIDDEN_PROPERTY_IDS || "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean),
  );
}

export function isPublishable(property) {
  if (!property) return false;
  if (hiddenIds().has(String(property.id))) return false;
  if (TEST_NAME.test(String(property.name || ""))) return false;
  return !/^permanently unavailable$/i.test(String(property.availability || "").trim());
}
