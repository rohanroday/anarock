"use client";

// GA4, Zoho PageSense and Zoho SalesIQ. Nothing loads until the visitor
// allows it in the cookie banner, and only when its address is configured:
//   NEXT_PUBLIC_GA4_ID          GA4 measurement ID, for example G-XXXXXXX
//   NEXT_PUBLIC_PAGESENSE_SRC   script address from the PageSense project
//   NEXT_PUBLIC_SALESIQ_SRC     widget script address from SalesIQ
// Analytics needs the "analytics" choice; the chat needs "marketing".
// Choosing again in "Cookie settings" reloads the page, so scripts loaded
// under an earlier choice stop running.
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useStorageValue } from "@/lib/browserStore";

const GA_ID = process.env.NEXT_PUBLIC_GA4_ID || "";
const PAGESENSE_SRC = process.env.NEXT_PUBLIC_PAGESENSE_SRC || "";
const SALESIQ_SRC = process.env.NEXT_PUBLIC_SALESIQ_SRC || "";

function addScript(id, src) {
  if (!src || document.getElementById(id)) return;
  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

function parse(value) {
  try {
    return JSON.parse(value) || {};
  } catch {
    return {};
  }
}

export default function Analytics() {
  const consent = parse(
    useStorageValue("cookie_preferences", { events: ["cookie-consent-updated"] }),
  );
  const analytics = consent.analytics === true;
  const marketing = consent.marketing === true;
  const pathname = usePathname();

  useEffect(() => {
    if (!analytics) return;
    if (GA_ID) {
      window.dataLayer = window.dataLayer || [];
      if (!window.gtag) {
        window.gtag = function gtag() {
          // GA4 reads the arguments object itself.
          window.dataLayer.push(arguments);
        };
        window.gtag("js", new Date());
        window.gtag("config", GA_ID, { send_page_view: false });
      }
      addScript("ga4", `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`);
    }
    addScript("pagesense", PAGESENSE_SRC);
  }, [analytics]);

  // Page views, and property views (a property address starts /properties/<id>/).
  useEffect(() => {
    if (!analytics) return;
    window.gtag?.("event", "page_view", { page_path: pathname });
    const propertyId = pathname.match(/^\/properties\/([^/]+)\//)?.[1];
    if (propertyId) {
      window.gtag?.("event", "view_item", { items: [{ item_id: propertyId }] });
    }
  }, [analytics, pathname]);

  useEffect(() => {
    if (!marketing || !SALESIQ_SRC) return;
    window.$zoho = window.$zoho || {};
    window.$zoho.salesiq = window.$zoho.salesiq || { ready() {} };
    addScript("zsiqscript", SALESIQ_SRC);
  }, [marketing]);

  return null;
}
