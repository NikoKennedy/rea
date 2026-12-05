import { selectedMatchWindow } from "./captures/matchWindow.js";
import { err, ok, type Result } from "./result.js";

/** Counts the match-window owner can page exactly. */
const isNonnegativeInteger = (value: number): boolean =>
  Number.isSafeInteger(value) && value >= 0;

const isPositiveInteger = (value: number): boolean =>
  Number.isSafeInteger(value) && value > 0;

export type ResolvedMatchWindow = {
  readonly returned: number;
  readonly hasMore: boolean;
};

/** A selection the match-window owner does not page. */
export type MatchWindowError = {
  readonly code: "invalid-matching" | "invalid-offset" | "invalid-limit";
};

/**
 * Resolve one caller-selected window over a known match count.
 * A null limit is an explicit request for every remaining match, not a missing
 * value and not the default page size. Invalid counts are refused; they are
 * not clamped into an empty or partial window.
 */
export const resolveMatchWindow = (input: {
  matching: number;
  offset: number;
  limit: number | null;
}): Result<ResolvedMatchWindow, MatchWindowError> => {
  if (!isNonnegativeInteger(input.matching))
    return err({ code: "invalid-matching" });
  if (!isNonnegativeInteger(input.offset))
    return err({ code: "invalid-offset" });
  if (input.limit !== null && !isPositiveInteger(input.limit))
    return err({ code: "invalid-limit" });
  return ok(selectedMatchWindow(input.matching, input.offset, input.limit));
};
