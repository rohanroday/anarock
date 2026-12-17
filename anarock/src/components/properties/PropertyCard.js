"use client";

import { useState, useEffect, useMemo, memo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, MapPin, Building2 } from "lucide-react";
import { usePreferences } from "@/lib/preferences";
import { useWishlist } from "@/lib/wishlist";
import { formatArea } from "@/lib/format";

function createSlug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const STRATUS_IMAGE_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "webp",
  "avif",
  "tif",
  "tiff",
];

function getStratusImageCandidates(imageFolderPath, filename) {
  if (!imageFolderPath || !filename) return [];

  const folder = String(imageFolderPath)
    .trim()
    .replace(/^\/+/, "")
    .replace(/\/+$/, "");

  if (!folder) return [];

  const originalName = String(filename).trim();
  const match = originalName.match(/^(.*)\.([^.]+)$/);

  const baseName = match ? match[1] : originalName;
  const originalExtension = match ? match[2] : "";

  const extensions = [
    ...(originalExtension ? [originalExtension] : []),
    ...STRATUS_IMAGE_EXTENSIONS.filter(
      (ext) => ext.toLowerCase() !== originalExtension.toLowerCase()
    ),
  ];

  const filenames = [
    ...new Set(
      extensions.flatMap((ext) => {
        const names = [`${baseName}.${ext}`];
        const uppercase = ext.toUpperCase();

        if (uppercase !== ext) {
          names.push(`${baseName}.${uppercase}`);
        }

        return names;
      })
    ),
  ];

  return filenames.map((name) => {
    const encodedPath = name
      .split("/")
      .map(encodeURIComponent)
      .join("/");

    return `https://property-images.zohostratus.in/${folder}/${encodedPath}`;
  });
}

function normalizeFieldName(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function getFirstValue(property, fields, fallback = "-") {
  if (!property || typeof property !== "object") {
    return fallback;
  }

  const normalizedProperty = Object.keys(property).reduce((acc, key) => {
    acc[normalizeFieldName(key)] = property[key];
    return acc;
  }, {});

  for (const field of fields) {
    const normalizedField = normalizeFieldName(field);
    const value = normalizedProperty[normalizedField];

    if (value !== undefined && value !== null && String(value).trim() !== "") {
      return value;
    }
  }

  return fallback;
}

function PropertyCard({
  property,
  priority = false,
  isCompared = false,
  onCompareToggle,
  isShortlisted = false,
  onShortlistToggle,
}) {
  const { unit } = usePreferences();
  const { ids, toggle } = useWishlist();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageCandidateIndex, setImageCandidateIndex] = useState(0);
  const getPropertyId = (value) => String(value?.id || value?.rowId || value?.ROWID || value?.ID || "");
  const propertyId = getPropertyId(property);
  const contextWishlisted = ids.some((id) => String(id) === propertyId);
  const isWishlisted = Boolean(isShortlisted) || contextWishlisted;
  const propertyName = String(property?.name || "Property",);
  const propertySlug = createSlug(propertyName);
  const propertyUrl = propertyId ? `/properties/${encodeURIComponent(propertyId)}/${encodeURIComponent(propertySlug,)}` : "/properties";
  const imageCandidates = useMemo(() =>
    getStratusImageCandidates(property?.ImageFolderPath, "Project_Picture_1.jpg"),
    [property?.ImageFolderPath]
  );
  // A different property starts again from its first image.
  const imageKey = `${propertyId}|${imageCandidates.join("|")}`;
  const [shownImageKey, setShownImageKey] = useState(imageKey);
  if (shownImageKey !== imageKey) {
    setShownImageKey(imageKey);
    setImageLoaded(false);
    setImageCandidateIndex(0);
  }
  const imageUrl = imageCandidates[imageCandidateIndex] || "";
  const imageError = imageCandidateIndex >= imageCandidates.length;
  const handleImageError = () => {
    setImageLoaded(false);
    setImageCandidateIndex((current) => current + 1);
  };
  const city = property?.city || "";
  const micromarket = property?.micromarket || "";
  const location = [city, micromarket].filter(Boolean).join(" • ");
  const propertyType = String(getFirstValue(property, ["officeType"], "",),)
    .trim()
    .toLowerCase();

  const isCoworking = propertyType.includes("cowork") || propertyType.includes("managed office");
  const developer = getFirstValue(property, ["developer"], "-",);
  const areaValue = Number(property?.totalLeasableAreaAvailable,);
  const hasArea = Number.isFinite(areaValue) && areaValue > 0;
  const seatsOffered = getFirstValue(property, ["NoOfSeatsOffered",], "-",);
  const operator = getFirstValue(property, ["operatorName", "operator"], "-",);
  const handleCompareClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!propertyId || typeof onCompareToggle !== "function") return;
    onCompareToggle(property);
  };

  const handleShortlistClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!propertyId) return;
    if (typeof onShortlistToggle === "function") {
      onShortlistToggle(property);
      return;
    }
    toggle(property);
  };

  return (
    <article className="group relative z-0 flex flex-col overflow-hidden rounded-2xl border border-[#E8E3DC] transition-all duration-500 ease-out hover:z-20 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(39,29,23,0.10)]">
      <div className="relative overflow-hidden p-2.5">
        <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl sm:aspect-[16/10]">
          <Link
            href={propertyUrl}
            aria-label={`View details of ${propertyName}`}
            className="absolute inset-0 z-10 block"
          >
            {!imageLoaded && !imageError && (
              <div className="shimmer-effect absolute inset-0" />
            )}

            {imageUrl && !imageError ? (
              <Image
                src={imageUrl}
                alt={propertyName}
                fill
                priority={priority}
                loading={priority ? undefined : "lazy"}
                unoptimized
                onLoad={() => setImageLoaded(true)}
                onError={handleImageError} className={`object-cover transition-all duration-500 ease-out group-hover:scale-[1.035] ${imageLoaded ? "opacity-100" : "opacity-0"
                  }`}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#F3F1EE] text-[#5E5852]">
                <Building2 className="h-6 w-6 stroke-[1.5]" />
                <span className="text-xs font-medium">Image unavailable</span>
              </div>
            )}
          </Link>

          <div className="pointer-events-none absolute inset-0 z-[11] bg-gradient-to-t from-black/[0.08] to-transparent" />
          <div
            className="absolute left-3 top-3 z-[50]"
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <button
              type="button"
              role="checkbox"
              aria-checked={Boolean(isCompared)}
              aria-label={
                isCompared
                  ? `Remove ${propertyName} from comparison`
                  : `Compare ${propertyName}`
              }
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={handleCompareClick}
              className={`flex min-h-[34px] items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold tracking-wide shadow-md backdrop-blur-md transition-all duration-200 ${isCompared
                ? "border-[#974597] bg-[#A054A0] text-white"
                : "border-white/70 bg-white/95 text-[#403744] hover:border-[#A054A0] hover:text-[#A054A0]"
                }`}
            >
              <span
                className={`flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border text-[9px] leading-none ${isCompared
                  ? "border-white bg-white text-[#A054A0]"
                  : "border-[#A054A0] bg-white"
                  }`}
              >
                {isCompared ? "✓" : ""}
              </span>
              <span>Compare</span>
            </button>
          </div>

          {/* WISHLIST BUTTON */}
          <button
            type="button"
            aria-label={
              isWishlisted ? "Remove from shortlist" : "Add to shortlist"
            }
            aria-pressed={isWishlisted}
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={handleShortlistClick}
            className={`absolute right-3 top-3 z-[50] flex h-9 w-9 items-center justify-center rounded-lg border shadow-md backdrop-blur-md transition-all duration-200 ${isWishlisted
              ? "border-[#A054A0] bg-[#A054A0] text-white"
              : "border-white/70 bg-white/95 text-black hover:border-[#A054A0] hover:bg-[#A054A0] hover:text-white"
              }`}
          >
            <Heart
              className="h-[17px] w-[17px]"
              strokeWidth={1.7}
              fill={isWishlisted ? "currentColor" : "none"}
            />
          </button>
        </div>
      </div>

      <Link
        href={propertyUrl}
        aria-label={`View details of ${propertyName}`}
        className="flex flex-col px-4 pb-3 pt-2 sm:pb-4 min-[1080px]:max-[1279px]:px-3"
      >
        <div className="mb-2.5 flex items-center justify-between gap-[1.2rem]">
          <span className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#A054A0] min-[1080px]:max-[1279px]:tracking-[0.05em]">
            {isCoworking
              ? "Managed Office/Co-working Property"
              : "Conventional Property"}
          </span>
        </div>

        <h3
          className="line-clamp-2 min-h-[42px] text-[15px] flex items-center font-semibold leading-5 tracking-[0.025em] text-black transition-colors duration-300 group-hover:text-[#A054A0] sm:text-[16px]"
          title={propertyName}
        >
          {propertyName}
        </h3>

        <div className="flex min-w-0 items-center gap-1.5 mt-2">
          <MapPin
            className="h-3 w-3 shrink-0 text-[#]"
            strokeWidth={1.7}
          />
          <p className="line-clamp-2 min-w-0 text-[8px] leading-[1.6] text-black sm:text-[13px]">
            {location || "Location unavailable"}
          </p>
        </div>

        <div className="my-2 h-px" />

        <div className="grid grid-cols-2 gap-3">
          {isCoworking ? (
            <>
              <div className="min-w-0 border-l border-[#EEE9E4] pl-3 sm:pl-4">
                <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#A054A0]">
                  Operator
                </p>
                <p
                  className="mt-1.5 line-clamp-2 text-xs font-semibold leading-[1.6] text-black sm:text-[13px]"
                  title={String(operator)}
                >
                  {operator}
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#a054a0]">
                  Seats Offered
                </p>
                <p className="mt-1.5 truncate text-xs font-semibold leading-[1.6] text-black sm:text-[13px]">
                  {seatsOffered}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="min-w-0">
                <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#A054A0]">
                  Developer
                </p>
                <p
                  className="mt-1.5 line-clamp-2 text-xs font-semibold leading-[1.6] text-black sm:text-[13px]"
                  title={String(developer)}
                >
                  {developer}
                </p>
              </div>

              <div className="min-w-0 border-l border-[#EEE9E4] pl-3 sm:pl-4">
                <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#A054A0]">
                  Area
                </p>
                <p className="mt-1.5 truncate text-xs font-semibold leading-[1.6] text-black sm:text-[13px]">
                  {hasArea ? formatArea(areaValue, unit) : "-"}
                </p>
              </div>
            </>
          )}
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => {
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
            }
          }}
          className="group inline-flex mt-2 min-h-[36px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-800/25 bg-white px-3.5 py-1.5 text-xs font-semibold text-black shadow-xs transition-all duration-200 hover:border-[#A054A0]/50 hover:bg-[#A054A0]/5 hover:text-[#A054A0] active:scale-[0.98]"
        >
          <span className="h-px w-4 bg-[#DCCBE2] transition-colors group-hover:bg-[#A054A0]/40 min-[1080px]:max-[1279px]:hidden" />
          <span className="whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.14em] min-[1080px]:max-[1279px]:tracking-[0.08em]">
            View Property Details
          </span>
          <span className="h-px w-4 bg-[#DCCBE2] transition-colors group-hover:bg-[#A054A0]/40 min-[1080px]:max-[1279px]:hidden" />
        </div>
      </Link>
    </article>
  );
}

export default memo(PropertyCard);