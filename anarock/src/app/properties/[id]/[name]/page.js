import PropertyDetailClient from "./PropertyDetailClient";
import { getAllProperties, getPropertyById } from "@/lib/propertiesCache";
import { toPublicProperty } from "@/lib/propertyMapper";
import { getCachedPropertyImages } from "@/lib/propertyImages";
import { getRelatedProperties } from "@/lib/relatedProperties";
import { notFound, permanentRedirect } from "next/navigation";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

const SITE_URL = (
  process.env.NEXT_PUBLIC_BASE_URL || "https://anarock.com"
).replace(/\/+$/, "");

function createSlug(value) {
  return (
    String(value || "commercial-property")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 100) || "commercial-property"
  );
}

function getPropertyName(property, fallback = "") {
  return String(property?.name || "Commercial Property").trim();
}

async function resolveProperty(params) {
  const resolvedParams = await params;
  const id = String(resolvedParams?.id || "").trim();

  if (!id || id.length > 100 || /[\r\n]/.test(id)) {
    return {
      id: "",
      property: null,
      name: "Commercial Property",
    };
  }

  try {
    const property = await getPropertyById(id);

    return {
      id,
      property,
      name: getPropertyName(property, resolvedParams?.name),
    };
  } catch (error) {
    logger.error(
      "[Property Detail Page] Property lookup failed:",
      error?.message || error,
    );

    return {
      id,
      property: null,
      name: getPropertyName(null, resolvedParams?.name),
    };
  }
}

export async function generateMetadata({ params }) {
  const { id, property, name } = await resolveProperty(params);

  if (!property) {
    return {
      title: "Property Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const slug = createSlug(name);
  const canonicalUrl = `${SITE_URL}/properties/${encodeURIComponent(id)}/${slug}`;
  const city = property.city || property.City || "";
  const micromarket = property.micromarket || property.Micromarket || "";
  const locationText = [micromarket, city].filter(Boolean).join(", ");
  const description = [
    `Explore ${name}.`,
    locationText ? `Located in ${locationText}.` : "",
    "View property details, commercial office space information, and availability with Anarock.",
  ]
    .filter(Boolean)
    .join(" ");

  // First property photo as the preview image when the link is shared.
  const gallery = await getCachedPropertyImages(property).catch(() => []);
  const images = gallery?.[0]?.url ? [gallery[0].url] : undefined;

  return {
    title: `${name} | Commercial Property`,
    description,
    keywords: [
      name,
      "commercial property",
      "commercial real estate",
      "commercial office space",
      "office space for rent",
      "managed office space",
      "coworking space",
      city,
      micromarket,
    ].filter(Boolean),

    alternates: {
      canonical: canonicalUrl,
    },

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },

    openGraph: {
      title: `${name} | Commercial Property | Anarock`,
      description,
      url: canonicalUrl,
      siteName: "Anarock",
      locale: "en_IN",
      type: "website",
      ...(images && { images }),
    },

    twitter: {
      card: "summary_large_image",
      title: `${name} | Commercial Property | Anarock`,
      description,
      ...(images && { images }),
    },
  };
}

// schema.org data for search results, built from public fields only.
function listingJsonLd(property, gallery) {
  const coworking = /co-?working|managed/i.test(property.officeType || "");
  const price = Number(coworking ? property.monthlyCostPerSeat : property.quotedRent);
  return {
    "@context": "https://schema.org",
    "@type": ["RealEstateListing", "Product"],
    name: property.name,
    url: `${SITE_URL}/properties/${encodeURIComponent(property.id)}/${createSlug(property.name)}`,
    image: (Array.isArray(gallery) ? gallery : []).map((item) => item.url).filter(Boolean),
    address: {
      "@type": "PostalAddress",
      streetAddress: property.address || undefined,
      addressLocality: property.city || undefined,
      addressCountry: "IN",
    },
    offers:
      price > 0
        ? {
            "@type": "Offer",
            businessFunction: "http://purl.org/goodrelations/v1#LeaseOut",
            priceCurrency: "INR",
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price,
              priceCurrency: "INR",
              unitText: coworking ? "per seat per month" : "per sq ft per month",
            },
          }
        : undefined,
  };
}

// A property that was re-created in the data store gets a new ID. Old links
// still carry its name, so a unique name match is sent to the new address.
async function findMovedProperty(params) {
  const slug = createSlug((await params)?.name || "");
  if (!slug || slug === "commercial-property") return null;

  try {
    const matches = (await getAllProperties()).filter(
      (item) => createSlug(item?.name) === slug,
    );
    return matches.length === 1 ? matches[0] : null;
  } catch {
    return null;
  }
}

export default async function PropertyDetailPage({ params }) {
  const { id, property } = await resolveProperty(params);

  if (!property) {
    const moved = await findMovedProperty(params);
    if (moved?.id) {
      permanentRedirect(
        `/properties/${encodeURIComponent(moved.id)}/${createSlug(moved.name)}`,
      );
    }
    notFound();
  }

  // The page is rendered on the server with the property, its images and a
  // few related properties, so the content is in the HTML (search engines and
  // a faster first view). Image or related lookups that fail are left empty.
  const [gallery, related] = await Promise.all([
    getCachedPropertyImages(property).catch(() => []),
    getRelatedProperties(property).catch(() => []),
  ]);

  const publicProperty = toPublicProperty(property);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(listingJsonLd(publicProperty, gallery)).replace(/</g, "\\u003c"),
        }}
      />
      <PropertyDetailClient
        propertyId={id}
        initialProperty={publicProperty}
        initialGallery={Array.isArray(gallery) ? gallery : []}
        initialRelated={related}
      />
    </>
  );
}
