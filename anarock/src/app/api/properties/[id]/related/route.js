import { NextResponse } from "next/server";
import { getPropertyById } from "@/lib/propertiesCache";
import { RELATED_LIMIT, getRelatedPage } from "@/lib/relatedProperties";
import { logger } from "@/lib/logger";

// Next page of the "You might also be interested in" list on the property
// detail page: GET /api/properties/{id}/related?offset=8&limit=8
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const toWholeNumber = (value, fallback) => {
  const number = Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(number) && number >= 0 ? number : fallback;
};

export async function GET(request, context) {
  try {
    const params = await context?.params;
    const id = String(params?.id ?? "").trim();
    if (!id || id.length > 100 || /[\r\n]/.test(id)) {
      return NextResponse.json(
        { success: false, error: "A valid property ID is required." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const property = await getPropertyById(id);
    if (!property) {
      return NextResponse.json(
        { success: false, error: "Property not found" },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }

    const { searchParams } = new URL(request.url);
    const offset = Math.min(toWholeNumber(searchParams.get("offset"), 0), 10000);
    const limit = toWholeNumber(searchParams.get("limit"), RELATED_LIMIT);
    const page = await getRelatedPage(property, { offset, limit });

    return NextResponse.json(
      { success: true, data: page.items, hasMore: page.hasMore, total: page.total },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      },
    );
  } catch (error) {
    logger.error("[Related properties API]", { message: error?.message });
    return NextResponse.json(
      { success: false, error: "Unable to load more properties." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
