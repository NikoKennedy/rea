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
    expect(presentCallerReference("http://example.com/tmp/a")).toEqual({
      ok: true,
      value: { kind: "http", raw: "http://example.com/tmp/a" },
    });
  });

  it("keeps unresolved references unknown and retains the raw text", () => {
    for (const raw of [
      "",
      "/",
      "relative/a",
      "//example.com/a",
      "ftp://example.com/a",
      "API_SECRET",
      "C:\\tmp\\a",
    ]) {
      expect(presentCallerReference(raw)).toEqual({
        ok: true,
        value: { kind: "unknown", raw },
      });
    }
  });

  it("does not infer secrecy or rewrite a file URL into a filesystem path", () => {
    expect(presentCallerReference("/tmp/secret-token")).toEqual({
      ok: true,
      value: {
        kind: "filesystem",
        absolute: true,
        raw: "/tmp/secret-token",
      },
    });
    expect(presentCallerReference("file:///tmp/secret-token")).toEqual({
      ok: true,
      value: { kind: "file-url", raw: "file:///tmp/secret-token" },
    });
  });

  it("rejects NUL and retains the raw text on the error", () => {
    expect(presentCallerReference("dir\0app")).toEqual({
      ok: false,
      error: { code: "nul", raw: "dir\0app" },
    });
    expect(presentCallerReference("/tmp/\0secret")).toEqual({
      ok: false,
      error: { code: "nul", raw: "/tmp/\0secret" },
    });
  });
});
