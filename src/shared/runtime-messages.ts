import type { PageInspection } from "./domain";

export type RuntimeMessage =
  | { type: "PAGE_INSPECTION_UPDATED"; inspection: PageInspection }
  | { type: "GET_PAGE_INSPECTION" };

export function isRuntimeMessage(value: unknown): value is RuntimeMessage {
  if (typeof value !== "object" || value === null || !("type" in value)) return false;
  const type = (value as { type?: unknown }).type;
  return type === "PAGE_INSPECTION_UPDATED" || type === "GET_PAGE_INSPECTION";
}
