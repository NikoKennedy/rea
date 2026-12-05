import { describe, expect, it } from "vitest";

import { presentCallerReference } from "./presentCallerReference.js";

describe("presentCallerReference", () => {
  it("keeps filesystem paths, file URLs, and HTTP URLs distinct", () => {
    expect(presentCallerReference("/tmp/a")).toEqual({
      ok: true,
      value: {
        kind: "filesystem",
        absolute: true,
        raw: "/tmp/a",
        display: "/tmp/a",
        redaction: "none",
      },
    });
    expect(presentCallerReference("file:///tmp/a")).toEqual({
      ok: true,
      value: {
        kind: "file-url",
        raw: "file:///tmp/a",
        display: "file:///tmp/a",
        redaction: "none",
      },
    });
    expect(presentCallerReference("https://example.com/tmp/a")).toEqual({
      ok: true,
      value: {
        kind: "http",
        raw: "https://example.com/tmp/a",
        display: "https://example.com/tmp/a",
        redaction: "none",
      },
    });
    expect(presentCallerReference("http://example.com/tmp/a").ok).toBe(true);
    const upper = presentCallerReference("HTTPS://Example.COM/Path");
    expect(upper).toEqual({
      ok: true,
      value: {
        kind: "http",
        raw: "HTTPS://Example.COM/Path",
        display: "HTTPS://Example.COM/Path",
        redaction: "none",
      },
    });
  });

  it("keeps unresolved references as unknown instead of dropping them", () => {
    for (const raw of [
      "",
      " ",
      "/",
      "relative/a",
      "//example.com/a",
      "API_SECRET",
      "C:\\Windows\\notepad.exe",
      "node:fs",
      " FILE:///tmp/a",
      " https://example.com/a",
    ]) {
      const result = presentCallerReference(raw);
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.kind).toBe("unknown");
        expect(result.value.raw).toBe(raw);
        expect(result.value.display).toBe(raw);
        expect(result.value.redaction).toBe("none");
        expect(result.value).not.toHaveProperty("absolute");
      }
    }
  });

  it("does not turn a file URL into a filesystem path", () => {
    expect(presentCallerReference("file:relative")).toEqual({
      ok: true,
      value: {
        kind: "file-url",
        raw: "file:relative",
        display: "file:relative",
        redaction: "none",
      },
    });
    expect(
      presentCallerReference("file://user:password@localhost/tmp/a"),
    ).toEqual({
      ok: true,
      value: {
        kind: "file-url",
        raw: "file://user:password@localhost/tmp/a",
        display: "file://user:password@localhost/tmp/a",
        redaction: "none",
      },
    });
  });

  it("does not treat a secret-looking absolute path as anything but a path", () => {
    const result = presentCallerReference("/tmp/secret-token");
    expect(result).toEqual({
      ok: true,
      value: {
        kind: "filesystem",
        absolute: true,
        raw: "/tmp/secret-token",
        display: "/tmp/secret-token",
        redaction: "none",
      },
    });
    expect(result).not.toHaveProperty("value.sensitive");
  });
});

describe("presentCallerReference publication", () => {
  it("removes an exact HTTP userinfo span and keeps the observed URL bytes", () => {
    const raw =
      "http://user:password@Example.com/a/../b?token=local-evidence#keep";
    expect(presentCallerReference(raw)).toEqual({
      ok: true,
      value: {
        kind: "http",
        raw,
        display: "http://Example.com/a/../b?token=local-evidence#keep",
        redaction: "transport-credential",
      },
    });
  });

  it("withholds an HTTP reference whose credential span is ambiguous", () => {
    const raw = "https:user:password@example.test/path";
    const result = presentCallerReference(raw);
    expect(result).toEqual({
      ok: true,
      value: {
        kind: "http",
        raw,
        display: null,
        redaction: "transport-credential",
      },
    });
    expect(result.ok && result.value.display).toBeNull();
  });

  it("leaves protocol-relative text unknown even when it contains userinfo", () => {
    const raw = "//user:password@example.com/a";
    expect(presentCallerReference(raw)).toEqual({
      ok: true,
      value: {
        kind: "unknown",
        raw,
        display: raw,
        redaction: "none",
      },
    });
  });

  it("rejects NUL instead of admitting a filesystem path or URL", () => {
    expect(presentCallerReference("dir\0app")).toEqual({
      ok: false,
      error: { code: "nul", raw: "dir\0app" },
    });
    expect(presentCallerReference("https://example.com/\0")).toEqual({
      ok: false,
      error: { code: "nul", raw: "https://example.com/\0" },
    });
  });
});
