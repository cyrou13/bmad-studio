import { describe, it, expect } from "vitest";
import { createProjectSchema } from "@/lib/validators";

describe("createProjectSchema", () => {
  const validData = {
    name: "Test Project",
    description: "A valid test project description with enough characters.",
    hasBmad: true,
    hasBmadMd: false,
    userName: "Test User",
    dialogLang: "en" as const,
    outputLang: "en" as const,
  };

  it("accepts valid project data", () => {
    const result = createProjectSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it("rejects name shorter than 3 characters", () => {
    const result = createProjectSchema.safeParse({
      ...validData,
      name: "AB",
    });
    expect(result.success).toBe(false);
  });

  it("rejects name longer than 50 characters", () => {
    const result = createProjectSchema.safeParse({
      ...validData,
      name: "A".repeat(51),
    });
    expect(result.success).toBe(false);
  });

  it("rejects name with invalid characters", () => {
    const result = createProjectSchema.safeParse({
      ...validData,
      name: "Test@Project!",
    });
    expect(result.success).toBe(false);
  });

  it("rejects description shorter than 10 characters", () => {
    const result = createProjectSchema.safeParse({
      ...validData,
      description: "Short",
    });
    expect(result.success).toBe(false);
  });

  it("rejects description longer than 500 characters", () => {
    const result = createProjectSchema.safeParse({
      ...validData,
      description: "A".repeat(501),
    });
    expect(result.success).toBe(false);
  });

  it("rejects when both hasBmad and hasBmadMd are false", () => {
    const result = createProjectSchema.safeParse({
      ...validData,
      hasBmad: false,
      hasBmadMd: false,
    });
    expect(result.success).toBe(false);
  });

  it("accepts when only hasBmad is true", () => {
    const result = createProjectSchema.safeParse({
      ...validData,
      hasBmad: true,
      hasBmadMd: false,
    });
    expect(result.success).toBe(true);
  });

  it("accepts when only hasBmadMd is true", () => {
    const result = createProjectSchema.safeParse({
      ...validData,
      hasBmad: false,
      hasBmadMd: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects userName shorter than 2 characters", () => {
    const result = createProjectSchema.safeParse({
      ...validData,
      userName: "A",
    });
    expect(result.success).toBe(false);
  });

  it("rejects userName longer than 50 characters", () => {
    const result = createProjectSchema.safeParse({
      ...validData,
      userName: "A".repeat(51),
    });
    expect(result.success).toBe(false);
  });

  it("accepts valid language codes", () => {
    const result1 = createProjectSchema.safeParse({
      ...validData,
      dialogLang: "en",
      outputLang: "fr",
    });
    expect(result1.success).toBe(true);

    const result2 = createProjectSchema.safeParse({
      ...validData,
      dialogLang: "fr",
      outputLang: "en",
    });
    expect(result2.success).toBe(true);
  });
});
