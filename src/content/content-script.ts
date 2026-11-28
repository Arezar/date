import { inspectCurrentProfile } from "./vk-adapter/adapter";
import type { PageInspection } from "../shared/domain";

let lastFingerprint = "";

function publishInspection(): void {
  const inspection: PageInspection = inspectCurrentProfile(document);
  const fingerprint = inspection.status === "ready"
    ? "ready:" + inspection.profile.id + ":" + inspection.imageUrl
    : inspection.status + ":" + inspection.url;
  if (fingerprint === lastFingerprint) return;
  lastFingerprint = fingerprint;
  void chrome.runtime.sendMessage({ type: "PAGE_INSPECTION_UPDATED", inspection }).catch(() => {
    // The Side Panel / service worker may not be active yet. A later DOM update retries.
  });
}

publishInspection();
const observer = new MutationObserver(() => publishInspection());
if (document.documentElement) observer.observe(document.documentElement, { childList: true, subtree: true });
