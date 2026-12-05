import { describe, expect, it } from "vitest";

import { selectedMatchWindow } from "./captures/matchWindow.js";
import { resolveMatchWindow } from "./resolveMatchWindow.js";

describe("resolveMatchWindow", () => {
  it("pages a positive limit and reports further matches", () => {
    expect(resolveMatchWindow({ matching: 100, offset: 0, limit: 50 })).toEqual(
      {
        ok: true,
        value: { returned: 50, hasMore: true },
      },
    );
    expect(
      resolveMatchWindow({ matching: 100, offset: 40, limit: 50 }),
    ).toEqual({
      ok: true,
      value: { returned: 50, hasMore: true },
    });
  });

  it("reports no further matches when the page covers the remainder", () => {
    expect(
      resolveMatchWindow({ matching: 100, offset: 50, limit: 50 }),
    ).toEqual({
      ok: true,
      value: { returned: 50, hasMore: false },
    });
    expect(
      resolveMatchWindow({ matching: 100, offset: 40, limit: 80 }),
    ).toEqual({
      ok: true,
      value: { returned: 60, hasMore: false },
    });
  });

  it("treats an explicit null limit as every remaining match", () => {
    expect(
      resolveMatchWindow({ matching: 100, offset: 0, limit: null }),
    ).toEqual({
      ok: true,
      value: { returned: 100, hasMore: false },
    });
    expect(
      resolveMatchWindow({ matching: 100, offset: 40, limit: null }),
    ).toEqual({
      ok: true,
      value: { returned: 60, hasMore: false },
    });
  });

  it("does not replace a null limit with the default page size", () => {
    const result = resolveMatchWindow({
      matching: 100,
      offset: 0,
      limit: null,
    });
    expect(result).toEqual({
      ok: true,
      value: selectedMatchWindow(100, 0, null),
    });
    expect(result.ok && result.value.returned).not.toBe(50);
  });

  it("returns an empty window once the offset passes the matches", () => {
    expect(resolveMatchWindow({ matching: 10, offset: 10, limit: 50 })).toEqual(
      {
        ok: true,
        value: { returned: 0, hasMore: false },
      },
    );
    expect(
      resolveMatchWindow({ matching: 10, offset: 11, limit: null }),
    ).toEqual({
      ok: true,
      value: { returned: 0, hasMore: false },
    });
    expect(resolveMatchWindow({ matching: 0, offset: 0, limit: 50 })).toEqual({
      ok: true,
      value: { returned: 0, hasMore: false },
    });
  });

  it("uses the match-window owner for the returned count", () => {
    const input = { matching: 100, offset: 40, limit: 50 as number | null };
    expect(resolveMatchWindow(input)).toEqual({
      ok: true,
      value: selectedMatchWindow(input.matching, input.offset, input.limit),
    });
  });

  it("rejects counts that cannot be resolved exactly", () => {
    const inexact = [
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      -1,
      1.5,
      Number.MAX_SAFE_INTEGER + 1,
    ];
    for (const matching of inexact) {
      expect(resolveMatchWindow({ matching, offset: 0, limit: null })).toEqual({
        ok: false,
        error: { code: "invalid_matching" },
      });
    }
    for (const offset of inexact) {
      expect(resolveMatchWindow({ matching: 10, offset, limit: 1 })).toEqual({
        ok: false,
        error: { code: "invalid_offset" },
      });
    }
    for (const limit of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(resolveMatchWindow({ matching: 10, offset: 0, limit })).toEqual({
        ok: false,
        error: { code: "invalid_limit" },
      });
    }
    expect(
      resolveMatchWindow({
        matching: 10,
        offset: 0,
        limit: undefined as unknown as null,
      }),
    ).toEqual({ ok: false, error: { code: "invalid_limit" } });
  });

  it("names the first count that cannot be resolved", () => {
    expect(resolveMatchWindow({ matching: -1, offset: -2, limit: 0 })).toEqual({
      ok: false,
      error: { code: "invalid_matching" },
    });
    expect(resolveMatchWindow({ matching: 4, offset: -2, limit: 0 })).toEqual({
      ok: false,
      error: { code: "invalid_offset" },
    });
  });

  it("admits the largest exact safe integer count", () => {
    expect(
      resolveMatchWindow({
        matching: Number.MAX_SAFE_INTEGER,
        offset: Number.MAX_SAFE_INTEGER - 10,
        limit: null,
      }),
    ).toEqual({
      ok: true,
      value: { returned: 10, hasMore: false },
    });
  });
});
