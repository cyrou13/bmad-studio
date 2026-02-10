import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readBmadConfig, validateBmadInstallation } from "@/lib/bmad/config-reader";
import { readFile, readdir } from "fs/promises";

vi.mock("fs/promises");

describe("BMAD Config Reader", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("readBmadConfig", () => {
    it("should read config from .bmad/config.json", async () => {
      const mockConfig = {
        userName: "Test User",
        dialogLang: "en",
        outputLang: "fr",
        modules: ["bmm"],
        tools: ["claude-code"],
      };

      vi.mocked(readFile).mockResolvedValueOnce(JSON.stringify(mockConfig));

      const config = await readBmadConfig("/test/project");

      expect(readFile).toHaveBeenCalledWith("/test/project/.bmad/config.json", "utf-8");
      expect(config).toEqual(mockConfig);
    });

    it("should read config from .claude/settings.local.json as fallback", async () => {
      const mockSettings = {
        bmad: {
          userName: "Fallback User",
          dialogLang: "fr",
        },
      };

      vi.mocked(readFile)
        .mockRejectedValueOnce(new Error("File not found")) // .bmad/config.json fails
        .mockResolvedValueOnce(JSON.stringify(mockSettings)); // .claude/settings.local.json succeeds

      const config = await readBmadConfig("/test/project");

      expect(readFile).toHaveBeenCalledWith("/test/project/.bmad/config.json", "utf-8");
      expect(readFile).toHaveBeenCalledWith("/test/project/.claude/settings.local.json", "utf-8");
      expect(config).toEqual(mockSettings.bmad);
    });

    it("should return empty config if both files fail", async () => {
      vi.mocked(readFile).mockRejectedValue(new Error("File not found"));

      const config = await readBmadConfig("/test/project");

      expect(config).toEqual({});
    });

    it("should merge both configs if both exist", async () => {
      const bmadConfig = {
        userName: "BMAD User",
        modules: ["bmm"],
      };

      const settingsConfig = {
        bmad: {
          userName: "Settings User", // Overwrites BMAD User (fallback is applied last)
          dialogLang: "fr",
        },
      };

      vi.mocked(readFile)
        .mockResolvedValueOnce(JSON.stringify(bmadConfig))
        .mockResolvedValueOnce(JSON.stringify(settingsConfig));

      const config = await readBmadConfig("/test/project");

      // Settings config is applied last, so it overwrites
      expect(config).toEqual({
        userName: "Settings User",
        modules: ["bmm"],
        dialogLang: "fr",
      });
    });

    it("should handle invalid JSON gracefully", async () => {
      vi.mocked(readFile)
        .mockResolvedValueOnce("{ invalid json")
        .mockRejectedValueOnce(new Error("Not found"));

      const config = await readBmadConfig("/test/project");

      // Should catch JSON parse error and continue
      expect(config).toEqual({});
    });
  });

  describe("validateBmadInstallation", () => {
    it("should return true if bmad agents exist", async () => {
      const mockFiles = [
        "bmad-agent-bmm-dev.md",
        "bmad-agent-bmm-architect.md",
        "other-file.md",
      ];

      vi.mocked(readdir).mockResolvedValueOnce(mockFiles as any);

      const result = await validateBmadInstallation("/test/project");

      expect(readdir).toHaveBeenCalledWith("/test/project/.claude/commands");
      expect(result).toBe(true);
    });

    it("should return false if no bmad agents exist", async () => {
      const mockFiles = ["other-file.md", "another-file.txt"];

      vi.mocked(readdir).mockResolvedValueOnce(mockFiles as any);

      const result = await validateBmadInstallation("/test/project");

      expect(result).toBe(false);
    });

    it("should return false if commands directory doesn't exist", async () => {
      vi.mocked(readdir).mockRejectedValueOnce(new Error("Directory not found"));

      const result = await validateBmadInstallation("/test/project");

      expect(result).toBe(false);
    });

    it("should return false if commands directory is empty", async () => {
      vi.mocked(readdir).mockResolvedValueOnce([] as any);

      const result = await validateBmadInstallation("/test/project");

      expect(result).toBe(false);
    });

    it("should match files starting with 'bmad-agent-'", async () => {
      const mockFiles = [
        "bmad-agent-custom.md", // Should match
        "bmad-workflow-something.md", // Should not match
        "agent-bmad.md", // Should not match
      ];

      vi.mocked(readdir).mockResolvedValueOnce(mockFiles as any);

      const result = await validateBmadInstallation("/test/project");

      expect(result).toBe(true);
    });
  });
});
