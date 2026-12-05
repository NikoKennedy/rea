import { selectedMatchWindow } from "./captures/matchWindow.js";
import { err, ok, type Result } from "./result.js";

/** A caller-selected page over a counted set of matches. */
export type MatchWindow = {
  readonly returned: number;
  readonly hasMore: boolean;
};

/** The supplied counts cannot form a match window. */
export type MatchWindowError = {
  readonly code: "invalid_matching" | "invalid_offset" | "invalid_limit";
};

const isNonnegativeCount = (value: number): boolean =>
  Number.isSafeInteger(value) && value >= 0;

const isPositiveCount = (value: number): boolean =>
  Number.isSafeInteger(value) && value >= 1;

/**
 * Resolve one caller-selected match window.
 * Window arithmetic has one owner. `limit: null` asks for every remaining
 * match: an explicit selection, not an omitted limit and not the default
 * page of 50. Matching and offset are nonnegative safe integers. A positive
 * limit is a page size. An offset at or beyond the matches is an empty page.
 */
export const resolveMatchWindow = (input: {
  readonly matching: number;
  readonly offset: number;
  readonly limit: number | null;
}): Result<MatchWindow, MatchWindowError> => {
  if (!isNonnegativeCount(input.matching))
    return err({ code: "invalid_matching" });
  if (!isNonnegativeCount(input.offset)) return err({ code: "invalid_offset" });
  if (input.limit !== null && !isPositiveCount(input.limit))
    return err({ code: "invalid_limit" });
  return ok(selectedMatchWindow(input.matching, input.offset, input.limit));
};
