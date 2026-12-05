import { selectedMatchWindow } from "./captures/matchWindow.js";
import { err, ok, type Result } from "./result.js";

/** A resolved caller-selected window over already counted matches. */
export type MatchWindow = {
  readonly returned: number;
  readonly hasMore: boolean;
};

/** Matching, offset, or limit was not an exact count the window can page. */
export type MatchWindowError = {
  readonly code: "invalid-matching" | "invalid-offset" | "invalid-limit";
};

const isNonnegativeCount = (value: number): boolean =>
  Number.isSafeInteger(value) && value >= 0;

const isPositiveCount = (value: number): boolean =>
  Number.isSafeInteger(value) && value > 0;

/**
 * Resolve one caller-selected match window.
 * A null limit requests every remaining match; it is not a missing value and
 * not the default page size. Matching and offset must be nonnegative integers.
 * A numeric limit must be a positive integer. The returned count and hasMore
 * flag are the same window the capture contract already owns.
 */
export const resolveMatchWindow = (input: {
  readonly matching: number;
  readonly offset: number;
  readonly limit: number | null;
}): Result<MatchWindow, MatchWindowError> => {
  if (!isNonnegativeCount(input.matching))
    return err({ code: "invalid-matching" });
  if (!isNonnegativeCount(input.offset)) return err({ code: "invalid-offset" });
  if (input.limit !== null && !isPositiveCount(input.limit))
    return err({ code: "invalid-limit" });
  return ok(selectedMatchWindow(input.matching, input.offset, input.limit));
};
