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
    expect(presentCallerReference("HTTP://example.com/tmp/a")).toEqual({
      ok: true,
      value: { kind: "http", raw: "HTTP://example.com/tmp/a" },
    });
  });

  it("keeps unresolved references as unknown instead of dropping them", () => {
    for (const raw of [
      "",
      "/",
      "relative/a",
      "C:/temp",
      "//example.com/a",
      "ftp://example.com/a",
      "FILE:///tmp/a",
      "API_SECRET",
    ]) {
      expect(presentCallerReference(raw)).toEqual({
        ok: true,
        value: { kind: "unknown", raw },
      });
    }
  });

  it("retains the original text, including a secret-looking path or URL", () => {
    expect(presentCallerReference("/tmp/secret-token")).toEqual({
      ok: true,
      value: {
        kind: "filesystem",
        absolute: true,
        raw: "/tmp/secret-token",
      },
    });
    expect(presentCallerReference("file:///tmp/a?token=secret")).toEqual({
      ok: true,
      value: { kind: "file-url", raw: "file:///tmp/a?token=secret" },
    });
    expect(presentCallerReference("/tmp/secret-token")).not.toHaveProperty(
      "value.sensitive",
    );
  });

  it("rejects NUL and retains the raw text on the error", () => {
    for (const raw of ["dir\0app", "/tmp/\0secret", "https://example.com/\0"]) {
      expect(presentCallerReference(raw)).toEqual({
        ok: false,
        error: { code: "nul", raw },
      });
    }
  });
});
