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
      resolveMatchWindow({ matching: 100, offset: 50, limit: 50 }),
    ).toEqual({
      ok: true,
      value: { returned: 50, hasMore: false },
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
    expect(resolveMatchWindow({ matching: 10, offset: 3, limit: 100 })).toEqual(
      {
        ok: true,
        value: { returned: 7, hasMore: false },
      },
    );
    expect(resolveMatchWindow({ matching: 0, offset: 0, limit: null })).toEqual(
      {
        ok: true,
        value: { returned: 0, hasMore: false },
      },
    );
  });

  it("uses the match-window owner for every admitted window", () => {
    const cases = [
      { matching: 100, offset: 0, limit: 50 },
      { matching: 100, offset: 0, limit: null },
      { matching: 100, offset: 40, limit: null },
      { matching: 10, offset: 10, limit: 50 },
      { matching: 0, offset: 0, limit: 1 },
      {
        matching: Number.MAX_SAFE_INTEGER,
        offset: Number.MAX_SAFE_INTEGER,
        limit: null,
      },
    ] as const;
    for (const input of cases)
      expect(resolveMatchWindow(input)).toEqual({
        ok: true,
        value: selectedMatchWindow(input.matching, input.offset, input.limit),
      });
  });

  it("refuses counts the window owner cannot subtract exactly", () => {
    expect(
      resolveMatchWindow({ matching: -1, offset: 0, limit: null }),
    ).toEqual({
      ok: false,
      error: { code: "invalid-matching" },
    });
    expect(resolveMatchWindow({ matching: 1.5, offset: 0, limit: 1 })).toEqual({
      ok: false,
      error: { code: "invalid-matching" },
    });
    expect(
      resolveMatchWindow({ matching: Number.NaN, offset: 0, limit: 1 }),
    ).toEqual({
      ok: false,
      error: { code: "invalid-matching" },
    });
    expect(
      resolveMatchWindow({
        matching: Number.POSITIVE_INFINITY,
        offset: 0,
        limit: 1,
      }),
    ).toEqual({
      ok: false,
      error: { code: "invalid-matching" },
    });
    expect(
      resolveMatchWindow({
        matching: Number.MAX_SAFE_INTEGER + 1,
        offset: 0,
        limit: 1,
      }),
    ).toEqual({
      ok: false,
      error: { code: "invalid-matching" },
    });
    expect(resolveMatchWindow({ matching: -1, offset: -4, limit: 0 })).toEqual({
      ok: false,
      error: { code: "invalid-matching" },
    });
  });

  it("refuses a negative offset instead of inventing extra matches", () => {
    expect(resolveMatchWindow({ matching: 10, offset: -5, limit: 3 })).toEqual({
      ok: false,
      error: { code: "invalid-offset" },
    });
    expect(resolveMatchWindow({ matching: 10, offset: 1.5, limit: 3 })).toEqual(
      {
        ok: false,
        error: { code: "invalid-offset" },
      },
    );
  });

  it("refuses a missing or non-positive limit", () => {
    expect(resolveMatchWindow({ matching: 10, offset: 0, limit: 0 })).toEqual({
      ok: false,
      error: { code: "invalid-limit" },
    });
    expect(resolveMatchWindow({ matching: 10, offset: 0, limit: -1 })).toEqual({
      ok: false,
      error: { code: "invalid-limit" },
    });
    expect(
      resolveMatchWindow({
        matching: 10,
        offset: 0,
        limit: undefined as unknown as null,
      }),
    ).toEqual({
      ok: false,
      error: { code: "invalid-limit" },
    });
  });
});
