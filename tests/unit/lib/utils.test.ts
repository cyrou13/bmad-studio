import { describe, it, expect } from "vitest";
import { slugify, sanitizePath } from "@/lib/utils";

describe("slugify", () => {
  it("converts text to lowercase", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  it("replaces spaces with hyphens", () => {
    expect(slugify("my awesome project")).toBe("my-awesome-project");
  });

  it("removes special characters", () => {
    expect(slugify("test@#$%project")).toBe("testproject");
  });

  it("removes leading and trailing spaces", () => {
    expect(slugify("  test project  ")).toBe("test-project");
  });

  it("collapses multiple spaces/hyphens", () => {
    expect(slugify("test   multiple---spaces")).toBe("test-multiple-spaces");
  });

  it("handles empty string", () => {
    expect(slugify("")).toBe("");
  });

  it("preserves alphanumeric characters", () => {
    expect(slugify("Project123")).toBe("project123");
  });
});

describe("sanitizePath", () => {
  it("accepts valid relative paths", () => {
    expect(sanitizePath("folder/file.txt")).toBe("folder/file.txt");
  });

  it("converts backslashes to forward slashes", () => {
    expect(sanitizePath("folder\\file.txt")).toBe("folder/file.txt");
  });

  it("rejects paths with ..", () => {
    expect(() => sanitizePath("../etc/passwd")).toThrow("path traversal");
  });

  it("rejects paths with .. in the middle", () => {
    expect(() => sanitizePath("folder/../etc/passwd")).toThrow("path traversal");
  });

  it("rejects absolute paths", () => {
    expect(() => sanitizePath("/etc/passwd")).toThrow("path traversal");
  });

  it("rejects paths with null bytes", () => {
    expect(() => sanitizePath("file\0.txt")).toThrow("path traversal");
  });

  it("accepts paths with dots in filenames", () => {
    expect(sanitizePath("file.name.txt")).toBe("file.name.txt");
  });

  it("accepts nested paths", () => {
    expect(sanitizePath("folder/subfolder/file.txt")).toBe(
      "folder/subfolder/file.txt"
    );
  });
});
