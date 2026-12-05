import { describe, expect, it } from "vitest";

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
      resolveMatchWindow({ matching: 100, offset: 20, limit: 30 }),
    ).toEqual({
      ok: true,
      value: { returned: 30, hasMore: true },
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
  });

  it("stops at the last match when the limit is longer than the remainder", () => {
    expect(
      resolveMatchWindow({ matching: 100, offset: 80, limit: 50 }),
    ).toEqual({
      ok: true,
      value: { returned: 20, hasMore: false },
    });
    expect(resolveMatchWindow({ matching: 0, offset: 0, limit: 50 })).toEqual({
      ok: true,
      value: { returned: 0, hasMore: false },
    });
  });

  it("admits the largest safe counts, including negative zero", () => {
    expect(
      resolveMatchWindow({
        matching: Number.MAX_SAFE_INTEGER,
        offset: -0,
        limit: 1,
      }),
    ).toEqual({
      ok: true,
      value: { returned: 1, hasMore: true },
    });
  });

  it("rejects counts that are not safe nonnegative or positive integers", () => {
    const invalidMatching = [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY];
    for (const matching of invalidMatching) {
      expect(resolveMatchWindow({ matching, offset: 0, limit: 1 })).toEqual({
        ok: false,
        error: { code: "invalid-matching" },
      });
    }
    expect(
      resolveMatchWindow({
        matching: Number.MAX_SAFE_INTEGER + 1,
        offset: -1,
        limit: 0,
      }),
    ).toEqual({
      ok: false,
      error: { code: "invalid-matching" },
    });
    for (const offset of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(resolveMatchWindow({ matching: 10, offset, limit: 1 })).toEqual({
        ok: false,
        error: { code: "invalid-offset" },
      });
    }
    for (const limit of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(resolveMatchWindow({ matching: 10, offset: 0, limit })).toEqual({
        ok: false,
        error: { code: "invalid-limit" },
      });
    }
  });
});
