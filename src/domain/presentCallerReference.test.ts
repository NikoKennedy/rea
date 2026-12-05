import { describe, expect, it } from "vitest";

import { classifyCallerReference } from "./callerReference.js";
import { presentCallerReference } from "./presentCallerReference.js";

describe("presentCallerReference", () => {
  it("keeps filesystem paths, file URLs, and HTTP URLs distinct", () => {
    expect(presentCallerReference("/tmp/a")).toEqual({
      ok: true,
      value: { kind: "filesystem", absolute: true, raw: "/tmp/a" },
    });
    expect(presentCallerReference("/a")).toEqual({
      ok: true,
      value: { kind: "filesystem", absolute: true, raw: "/a" },
    });
    expect(presentCallerReference("file:///tmp/a")).toEqual({
      ok: true,
      value: { kind: "file-url", raw: "file:///tmp/a" },
    });
    expect(presentCallerReference("file:tmp")).toEqual({
      ok: true,
      value: { kind: "file-url", raw: "file:tmp" },
    });
    expect(presentCallerReference("https://example.com/tmp/a")).toEqual({
      ok: true,
      value: { kind: "http", raw: "https://example.com/tmp/a" },
    });
    expect(presentCallerReference("http://example.com/tmp/a")).toEqual({
      ok: true,
      value: { kind: "http", raw: "http://example.com/tmp/a" },
    });
    expect(presentCallerReference("HTTPS://example.com/tmp/a")).toEqual({
      ok: true,
      value: { kind: "http", raw: "HTTPS://example.com/tmp/a" },
    });
    expect(presentCallerReference("http:opaque")).toEqual({
      ok: true,
      value: { kind: "http", raw: "http:opaque" },
    });
  });

  it("keeps unresolved references as unknown instead of dropping them", () => {
    for (const raw of [
      "",
      "/",
      "relative/a",
      "//example.com/a",
      "API_SECRET",
      "ftp://example.com/a",
      "FILE:///tmp/a",
      "C:/Windows",
      " /tmp/a",
    ]) {
      const result = presentCallerReference(raw);
      expect(result).toEqual({
        ok: true,
        value: { kind: "unknown", raw },
      });
    }
  });

  it("does not treat a secret-looking absolute path as anything but a path", () => {
    const result = presentCallerReference("/tmp/secret-token");
    expect(result).toEqual({
      ok: true,
      value: {
        kind: "filesystem",
        absolute: true,
        raw: "/tmp/secret-token",
      },
    });
    expect(result).not.toHaveProperty("value.sensitive");
    const fileUrl = presentCallerReference("file:///tmp/secret-token");
    expect(fileUrl.ok).toBe(true);
    if (fileUrl.ok) expect(fileUrl.value).not.toHaveProperty("absolute");
  });

  it("rejects NUL instead of admitting a filesystem path or URL", () => {
    expect(presentCallerReference("dir\0app")).toEqual({
      ok: false,
      error: { code: "nul", raw: "dir\0app" },
    });
    expect(presentCallerReference("file:///tmp/\0a")).toEqual({
      ok: false,
      error: { code: "nul", raw: "file:///tmp/\0a" },
    });
    expect(presentCallerReference("https://example.com/\0")).toEqual({
      ok: false,
      error: { code: "nul", raw: "https://example.com/\0" },
    });
  });

  it("retains the caller text without a second classification", () => {
    for (const raw of [
      "/tmp/a",
      "file:///tmp/a",
      "https://example.com/tmp/a ",
      "unknown",
      "dir\0app",
    ])
      expect(presentCallerReference(raw)).toEqual(classifyCallerReference(raw));
  });
});
