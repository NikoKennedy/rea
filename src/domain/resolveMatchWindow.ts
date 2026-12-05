import { selectedMatchWindow } from "./captures/matchWindow.js";
import { err, ok, type Result } from "./result.js";

/** Exact counts the window arithmetic can report without rounding. */
const admitsNonnegativeCount = (value: number): boolean =>
  Number.isSafeInteger(value) && value >= 0;

/**
 * A positive page size. Zero is neither a page nor an explicit request for
 * every remaining match.
 */
const admitsPositiveCount = (value: number): boolean =>
  Number.isSafeInteger(value) && value > 0;

export type MatchWindow = {
  readonly returned: number;
  readonly hasMore: boolean;
};

export type MatchWindowError = {
  readonly code: "invalid_matching" | "invalid_offset" | "invalid_limit";
};

/**
 * Resolve one caller-selected match window through the match-window owner.
 * Matching and offset must be nonnegative safe integers. Limit must be a
 * positive safe integer, or null to request every remaining match. Null is
 * not a missing limit and not the default page size. An offset past the
 * matches is an empty window, not a dropped observation. Inexact counts fail
 * instead of reporting a rounded window as complete coverage.
 */
export const resolveMatchWindow = (input: {
  readonly matching: number;
  readonly offset: number;
  readonly limit: number | null;
}): Result<MatchWindow, MatchWindowError> => {
  if (!admitsNonnegativeCount(input.matching))
    return err({ code: "invalid_matching" });
  if (!admitsNonnegativeCount(input.offset))
    return err({ code: "invalid_offset" });
  if (input.limit !== null && !admitsPositiveCount(input.limit))
    return err({ code: "invalid_limit" });
  return ok(selectedMatchWindow(input.matching, input.offset, input.limit));
};
