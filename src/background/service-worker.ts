import type { RuntimeMessage } from "../shared/runtime-messages";
import { isRuntimeMessage } from "../shared/runtime-messages";

chrome.runtime.onInstalled.addListener(() => {
  void chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});

chrome.runtime.onMessage.addListener((rawMessage: unknown, _sender, sendResponse): boolean | void => {
  if (!isRuntimeMessage(rawMessage)) return;
  const message = rawMessage as RuntimeMessage;

  if (message.type === "PAGE_INSPECTION_UPDATED") {
    void chrome.storage.session.set({ pageInspection: message.inspection });
    return;
  }
  if (message.type === "GET_PAGE_INSPECTION") {
    void chrome.storage.session.get("pageInspection").then((result) => {
      sendResponse((result.pageInspection ?? null) as unknown);
    });
    return true;
  }
});
