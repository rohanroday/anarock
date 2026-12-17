"use client";

// Footer link that opens the cookie banner again, so a choice can be
// changed or withdrawn at any time.
import { writeStorageValue } from "@/lib/browserStore";
import { clearStoredLocation } from "@/lib/userLocation";

export default function CookieSettingsButton({ className = "" }) {
  const reopen = () => {
    writeStorageValue("cookie_preferences", null);
    clearStoredLocation();
    writeStorageValue("cookie_consent_accepted", null, { event: "cookie-consent-updated" });
    // Reload so that scripts loaded under the old choice stop running.
    window.location.reload();
  };

  return (
    <button type="button" onClick={reopen} className={className}>
      Cookie settings
    </button>
  );
}
