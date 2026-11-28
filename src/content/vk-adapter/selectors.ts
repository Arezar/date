/**
 * Selectors must be verified against the current visible VK Dating DOM before use.
 * Empty values are intentional: the adapter fails closed rather than guessing.
 */
export const VK_SELECTORS = {
  profileCard: "",
  displayName: "",
  statedAge: "",
  city: "",
  bio: "",
  primaryImage: "",
  likeButton: "",
  skipButton: ""
} as const;
