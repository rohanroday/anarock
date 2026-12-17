"use client";

// Popup for the "Enquire" button on the property detail page. Looks like the
// shortlist enquiry popup and holds the property enquiry form, which sends
// the property's ID so the CRM Lead is linked to it.
//
// Keyboard: focus moves into the popup, Tab stays inside it, Escape closes
// it and focus goes back to the button that opened it.
import { useId } from "react";
import Image from "next/image";
import { Building, MapPin, MessageSquare, X } from "lucide-react";
import PropertyEnquiryForm from "@/components/properties/PropertyEnquiryForm";
import { getPropertyImageUrl } from "@/app/properties/propertiesShared";
import { useDialog } from "@/lib/useDialog";

export default function PropertyEnquiryDialog({ property, open, onClose }) {
  const titleId = useId();
  const dialogRef = useDialog(Boolean(open && property), onClose);

  if (!open || !property) return null;

  const name = property.name || "This property";
  const place = [property.micromarket, property.city].filter(Boolean).join(", ");
  const coverImage = getPropertyImageUrl(property);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-100 bg-white shadow-2xl outline-none"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/50 px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#A054A0]/10 text-[#A054A0]">
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7B2F77]">
                Property Enquiry
              </span>
              <h2 id={titleId} className="text-lg font-bold text-slate-900 sm:text-xl">
                Fill your Contact Details to Raise an Enquiry
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onClose?.()}
            aria-label="Close enquiry form"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-200/60 hover:text-slate-800"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6 sm:py-6">
          <div className="mb-6 rounded-xl border border-slate-800/25 bg-slate-50/70 p-4">
            <div className="mb-3 flex items-center gap-2">
              <Building className="h-4 w-4 text-[#A054A0]" aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Selected Property
              </span>
            </div>
            <div className="flex max-w-sm items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                {coverImage ? (
                  <Image src={coverImage} alt="" fill sizes="48px" className="object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#A054A0]/60">
                    <Building className="h-5 w-5" aria-hidden="true" />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">{name}</p>
                {place && (
                  <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-600">
                    <MapPin className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
                    <span className="truncate">{place}</span>
                  </p>
                )}
              </div>
            </div>
          </div>

          <PropertyEnquiryForm property={property} onDone={() => onClose?.()} />
        </div>
      </div>
    </div>
  );
}
