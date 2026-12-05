import { selectedMatchWindow } from "./captures/matchWindow.js";
import { err, ok, type Result } from "./result.js";

/** Caller-selected slice of an already counted match set. */
export type MatchWindow = {
  readonly returned: number;
  readonly hasMore: boolean;
};

/** Why a match window was refused before paging arithmetic. */
export type MatchWindowError = {
  readonly code: "invalid-matching" | "invalid-offset" | "invalid-limit";
};

const isNonnegativeCount = (value: number): boolean =>
  Number.isSafeInteger(value) && value >= 0;

const isPositiveCount = (value: number): boolean =>
  Number.isSafeInteger(value) && value > 0;

/**
 * Resolve one caller-selected match window.
 * A null limit requests every remaining match. It is not a missing value and
 * not the default page size. Matching and offset are nonnegative safe
 * integers; a numeric limit is a positive safe integer. The size belongs to
 * selectedMatchWindow.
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
