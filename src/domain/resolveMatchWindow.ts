import { selectedMatchWindow } from "./captures/matchWindow.js";
import { err, ok, type Result } from "./result.js";

/** A page of matches selected by offset and limit. */
export type MatchWindow = {
  readonly returned: number;
  readonly hasMore: boolean;
};

/**
 * `matching` or `offset` was not a nonnegative safe integer, or `limit` was
 * neither null nor a positive safe integer. The contract schema admits only
 * those counts.
 */
export type MatchWindowError = {
  readonly code: "invalid-matching" | "invalid-offset" | "invalid-limit";
};

const safeNonnegative = (value: number): boolean =>
  Number.isSafeInteger(value) && value >= 0;

const safePositive = (value: number): boolean =>
  Number.isSafeInteger(value) && value > 0;

/**
 * Resolve one caller-selected match window.
 * A null limit is an explicit request for every remaining match, not a missing
 * value and not the default page size. An offset past the matches is an empty
 * window. Arithmetic stays with the selected-window owner, and only counts the
 * packet-capture contract admits reach it.
 */
export const resolveMatchWindow = (input: {
  readonly matching: number;
  readonly offset: number;
  readonly limit: number | null;
}): Result<MatchWindow, MatchWindowError> => {
  if (!safeNonnegative(input.matching))
    return err({ code: "invalid-matching" });
  if (!safeNonnegative(input.offset)) return err({ code: "invalid-offset" });
  if (input.limit !== null && !safePositive(input.limit))
    return err({ code: "invalid-limit" });
  return ok(selectedMatchWindow(input.matching, input.offset, input.limit));
};
