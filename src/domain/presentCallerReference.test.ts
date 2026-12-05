import { describe, expect, it } from "vitest";

import { presentCallerReference } from "./presentCallerReference.js";

describe("presentCallerReference", () => {
  it("keeps filesystem paths, file URLs, and HTTP URLs distinct", () => {
    expect(presentCallerReference("/tmp/a")).toEqual({
      ok: true,
      value: { kind: "filesystem", absolute: true, raw: "/tmp/a" },
    });
    expect(presentCallerReference("file:///tmp/a")).toEqual({
      ok: true,
      value: { kind: "file-url", raw: "file:///tmp/a" },
    });
    expect(presentCallerReference("https://example.com/tmp/a")).toEqual({
      ok: true,
      value: { kind: "http", raw: "https://example.com/tmp/a" },
    });
    expect(presentCallerReference("HTTP://example.com/tmp/a")).toEqual({
      ok: true,
      value: { kind: "http", raw: "HTTP://example.com/tmp/a" },
    });
  });

  it("keeps unresolved references as unknown and retains the original text", () => {
    for (const raw of [
      "",
      "/",
      "relative/a",
      "//example.com/a",
      "ftp://example.com/a",
      "File:///tmp/a",
      "API_SECRET",
    ]) {
      expect(presentCallerReference(raw)).toEqual({
        ok: true,
        value: { kind: "unknown", raw },
      });
    }
  });

  it("does not infer secrecy or rewrite a path that only looks sensitive", () => {
    const raw = "/tmp/secret-token?access_token=value";
    const result = presentCallerReference(raw);
    expect(result).toEqual({
      ok: true,
      value: { kind: "filesystem", absolute: true, raw },
    });
    expect(result).not.toHaveProperty("value.sensitive");
  });

  it("rejects NUL and still returns the original text", () => {
    const raw = "/tmp/\0app";
    expect(presentCallerReference(raw)).toEqual({
      ok: false,
      error: { code: "nul", raw },
    });
  });
});
