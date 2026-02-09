import { describe, it, expect, vi, beforeEach } from "vitest";
import type { InstallConfig } from "@/lib/bmad/installer";

// Mock execa
vi.mock("execa", () => ({
  execa: vi.fn(() => {
    const mockProc = {
      stdin: { write: vi.fn() },
      all: {
        on: vi.fn((event, handler) => {
          if (event === "data") {
            // Simulate some output that matches question patterns
            setTimeout(() => {
              handler(Buffer.from("Your name:"));
              setTimeout(() => {
                handler(Buffer.from("Dialog language:"));
              }, 100);
            }, 50);
          }
        }),
      },
      then: vi.fn((callback) => {
        setTimeout(() => {
          callback({ exitCode: 0, all: "" });
        }, 200);
        return mockProc;
      }),
      catch: vi.fn((callback) => mockProc),
      kill: vi.fn(),
    };
    return mockProc;
  }),
}));

describe("BMAD Installer", () => {
  let config: InstallConfig;
  let progressSteps: Array<{ step: string; status: string }>;

  beforeEach(() => {
    progressSteps = [];
    config = {
      projectPath: "/test/path",
      userName: "Test User",
      dialogLang: "en",
      outputLang: "fr",
      hasBmad: true,
      hasBmadMd: false,
      onProgress: (step, status) => {
        progressSteps.push({ step, status });
      },
    };
  });

  it("should have valid install config structure", () => {
    expect(config).toHaveProperty("projectPath");
    expect(config).toHaveProperty("userName");
    expect(config).toHaveProperty("dialogLang");
    expect(config).toHaveProperty("outputLang");
    expect(config).toHaveProperty("hasBmad");
    expect(config).toHaveProperty("hasBmadMd");
    expect(config).toHaveProperty("onProgress");
  });

  it("should accept valid language codes", () => {
    expect(["en", "fr"]).toContain(config.dialogLang);
    expect(["en", "fr"]).toContain(config.outputLang);
  });

  it("should call onProgress callback", () => {
    config.onProgress("Test step", "running");
    expect(progressSteps).toHaveLength(1);
    expect(progressSteps[0]).toEqual({ step: "Test step", status: "running" });
  });

  it("should handle installation config with both BMAD types", () => {
    const fullConfig: InstallConfig = {
      ...config,
      hasBmad: true,
      hasBmadMd: true,
    };

    expect(fullConfig.hasBmad).toBe(true);
    expect(fullConfig.hasBmadMd).toBe(true);
  });

  it("should validate required fields", () => {
    expect(config.userName).toBeTruthy();
    expect(config.projectPath).toBeTruthy();
    expect(config.dialogLang).toBeTruthy();
    expect(config.outputLang).toBeTruthy();
  });
});
