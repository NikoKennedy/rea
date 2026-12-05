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
      resolveMatchWindow({ matching: 100, offset: 60, limit: 50 }),
    ).toEqual({
      ok: true,
      value: { returned: 40, hasMore: false },
    });
    expect(resolveMatchWindow({ matching: 5, offset: 0, limit: 5 })).toEqual({
      ok: true,
      value: { returned: 5, hasMore: false },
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
    expect(resolveMatchWindow({ matching: 0, offset: 0, limit: null })).toEqual(
      {
        ok: true,
        value: { returned: 0, hasMore: false },
      },
    );
  });

  it("returns an empty window once the offset passes the matches", () => {
    expect(resolveMatchWindow({ matching: 10, offset: 10, limit: 50 })).toEqual(
      {
        ok: true,
        value: { returned: 0, hasMore: false },
      },
    );
    expect(resolveMatchWindow({ matching: 10, offset: 11, limit: 1 })).toEqual({
      ok: true,
      value: { returned: 0, hasMore: false },
    });
  });

  it("rejects counts the packet-capture contract does not admit", () => {
    expect(resolveMatchWindow({ matching: -1, offset: 0, limit: 1 })).toEqual({
      ok: false,
      error: { code: "invalid-matching" },
    });
    expect(resolveMatchWindow({ matching: 1.5, offset: 0, limit: 1 })).toEqual({
      ok: false,
      error: { code: "invalid-matching" },
    });
    expect(
      resolveMatchWindow({ matching: Number.NaN, offset: 0, limit: 1 }),
    ).toEqual({ ok: false, error: { code: "invalid-matching" } });
    expect(
      resolveMatchWindow({
        matching: Number.MAX_SAFE_INTEGER + 1,
        offset: 0,
        limit: 1,
      }),
    ).toEqual({ ok: false, error: { code: "invalid-matching" } });
    expect(resolveMatchWindow({ matching: 10, offset: -1, limit: 5 })).toEqual({
      ok: false,
      error: { code: "invalid-offset" },
    });
    expect(resolveMatchWindow({ matching: 10, offset: 1.5, limit: 5 })).toEqual(
      { ok: false, error: { code: "invalid-offset" } },
    );
    expect(
      resolveMatchWindow({
        matching: 10,
        offset: Number.POSITIVE_INFINITY,
        limit: 5,
      }),
    ).toEqual({ ok: false, error: { code: "invalid-offset" } });
    expect(resolveMatchWindow({ matching: 10, offset: 0, limit: 0 })).toEqual({
      ok: false,
      error: { code: "invalid-limit" },
    });
    expect(resolveMatchWindow({ matching: 10, offset: 0, limit: -5 })).toEqual({
      ok: false,
      error: { code: "invalid-limit" },
    });
    expect(resolveMatchWindow({ matching: 10, offset: 0, limit: 1.5 })).toEqual(
      { ok: false, error: { code: "invalid-limit" } },
    );
    expect(
      resolveMatchWindow({
        matching: -1,
        offset: -1,
        limit: 0,
      }),
    ).toEqual({ ok: false, error: { code: "invalid-matching" } });
    expect(
      resolveMatchWindow({ matching: 4, offset: Number.NaN, limit: 0 }),
    ).toEqual({ ok: false, error: { code: "invalid-offset" } });
  });

  it("admits the largest nonnegative safe integer", () => {
    expect(
      resolveMatchWindow({
        matching: Number.MAX_SAFE_INTEGER,
        offset: Number.MAX_SAFE_INTEGER,
        limit: 1,
      }),
    ).toEqual({
      ok: true,
      value: { returned: 0, hasMore: false },
    });
  });
});
