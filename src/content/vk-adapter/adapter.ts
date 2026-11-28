import type { PageInspection, ProfileSnapshot } from "../../shared/domain";
import { VK_SELECTORS } from "./selectors";

function hasVerifiedProfileSelectors(): boolean {
  return Boolean(VK_SELECTORS.profileCard && VK_SELECTORS.primaryImage);
}

export function inspectCurrentProfile(documentRef: Document = document): PageInspection {
  const url = documentRef.location.href;
  if (!hasVerifiedProfileSelectors()) {
    return {
      status: "unsupported-layout", url,
      reason: "Селекторы VK Dating ещё не проверены. Интеграция временно работает в режиме read-only."
    };
  }

  const card = documentRef.querySelector(VK_SELECTORS.profileCard);
  if (!card) return { status: "no-card", url, reason: "Видимая карточка анкеты не найдена." };

  const image = card.querySelector<HTMLImageElement>(VK_SELECTORS.primaryImage);
  if (!image?.src) return { status: "no-card", url, reason: "У карточки не найдено основное изображение." };

  const textFrom = (selector: string): string | undefined => {
    if (!selector) return undefined;
    const value = card.querySelector(selector)?.textContent?.trim();
    return value || undefined;
  };

  const profile: ProfileSnapshot = {
    id: url.split("#")[0] + "::" + (textFrom(VK_SELECTORS.displayName) ?? "visible-profile"),
    profileUrl: url,
    displayName: textFrom(VK_SELECTORS.displayName),
    city: textFrom(VK_SELECTORS.city),
    bio: textFrom(VK_SELECTORS.bio),
    features: [],
    capturedAt: Date.now()
  };
  const ageText = textFrom(VK_SELECTORS.statedAge);
  if (ageText) {
    const age = Number.parseInt(ageText, 10);
    if (Number.isFinite(age)) profile.statedAge = age;
  }
  return { status: "ready", url, profile, imageUrl: image.currentSrc || image.src };
}
