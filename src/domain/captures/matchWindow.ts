/**
 * One owner for a caller-selected match window.
 * A null limit is an explicit request for every remaining match, not a missing
 * value and not the default page size. Offset and limit are already validated
 * by the contract schema before this runs.
 */
export const selectedMatchWindow = (
  matchingPackets: number,
  offset: number,
  limit: number | null,
): { readonly returned: number; readonly hasMore: boolean } => {
  const remaining = Math.max(matchingPackets - offset, 0);
  const returned = limit === null ? remaining : Math.min(remaining, limit);
  return { returned, hasMore: remaining > returned };
};
