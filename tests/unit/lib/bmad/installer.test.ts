import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { installBmad } from "@/lib/bmad/installer";
import type { InstallConfig } from "@/lib/bmad/installer";
import { execa } from "execa";

vi.mock("execa");

describe("BMAD Installer", () => {
  let mockOnProgress: ReturnType<typeof vi.fn>;
  let mockOnLog: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockOnProgress = vi.fn();
    mockOnLog = vi.fn();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const createMockConfig = (overrides?: Partial<InstallConfig>): InstallConfig => ({
    projectPath: "/test/project",
    userName: "Test User",
    dialogLang: "en",
    outputLang: "en",
    hasBmad: true,
    hasBmadMd: false,
    onProgress: mockOnProgress,
    onLog: mockOnLog,
    ...overrides,
  });

  const createMockProcess = (exitCode = 0, output = "Installation successful") => {
    const mockProcess = {
      all: {
        on: vi.fn((event: string, callback: (data: Buffer) => void) => {
          if (event === "data") {
            // Simulate output
            setTimeout(() => callback(Buffer.from(output)), 10);
          }
        }),
      },
      then: vi.fn((onSuccess) => {
        setTimeout(() => onSuccess({ exitCode, all: output }), 50);
        return mockProcess;
      }),
      catch: vi.fn((onError) => mockProcess),
      kill: vi.fn(),
    };
    return mockProcess;
  };

  describe("installBmad", () => {
    it("should install bmad-method with correct CLI arguments", async () => {
      const config = createMockConfig();
      const mockProcess = createMockProcess();

      vi.mocked(execa).mockReturnValue(mockProcess as any);

      await installBmad(config);

      expect(execa).toHaveBeenCalledWith(
        "npx",
        [
          "bmad-method",
          "install",
          "--directory",
          ".",
          "--tools",
          "claude-code",
          "--user-name",
          "Test User",
          "--communication-language",
          "English",
          "--document-output-language",
          "English",
          "-y",
        ],
        expect.objectContaining({
          cwd: "/test/project",
          reject: false,
          all: true,
        })
      );

      expect(mockOnProgress).toHaveBeenCalledWith("Installing BMAD...", "running");
      expect(mockOnProgress).toHaveBeenCalledWith("BMAD installed successfully", "done");
      expect(mockOnProgress).toHaveBeenCalledWith("Installation complete", "done");
    });

    it("should install bmad-md with correct CLI arguments", async () => {
      const config = createMockConfig({ hasBmad: false, hasBmadMd: true });
      const mockProcess = createMockProcess();

      vi.mocked(execa).mockReturnValue(mockProcess as any);

      await installBmad(config);

      expect(execa).toHaveBeenCalledWith(
        "npx",
        [
          "bmad-md",
          "install",
          "--directory",
          ".",
          "--tools",
          "claude-code",
          "--user-name",
          "Test User",
          "--communication-language",
          "English",
          "--document-output-language",
          "English",
          "-y",
        ],
        expect.objectContaining({
          cwd: "/test/project",
        })
      );
    });

    it("should install both bmad-method and bmad-md when both selected", async () => {
      const config = createMockConfig({ hasBmad: true, hasBmadMd: true });
      const mockProcess = createMockProcess();

      vi.mocked(execa).mockReturnValue(mockProcess as any);

      await installBmad(config);

      expect(execa).toHaveBeenCalledTimes(2);
      expect(execa).toHaveBeenCalledWith(
        "npx",
        expect.arrayContaining(["bmad-method", "install"]),
        expect.any(Object)
      );
      expect(execa).toHaveBeenCalledWith(
        "npx",
        expect.arrayContaining(["bmad-md", "install"]),
        expect.any(Object)
      );
    });

    it("should map French language correctly", async () => {
      const config = createMockConfig({ dialogLang: "fr", outputLang: "fr" });
      const mockProcess = createMockProcess();

      vi.mocked(execa).mockReturnValue(mockProcess as any);

      await installBmad(config);

      expect(execa).toHaveBeenCalledWith(
        "npx",
        expect.arrayContaining([
          "--communication-language",
          "French",
          "--document-output-language",
          "French",
        ]),
        expect.any(Object)
      );
    });

    it("should emit log entries via onLog callback", async () => {
      const config = createMockConfig();
      const mockProcess = createMockProcess(0, "Installing packages...\nDone!");

      vi.mocked(execa).mockReturnValue(mockProcess as any);

      await installBmad(config);

      // Wait for async operations
      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(mockOnLog).toHaveBeenCalled();
      expect(mockOnLog).toHaveBeenCalledWith(
        "BMAD",
        expect.stringContaining("Starting BMAD Method installation"),
        false
      );
    });

    it("should handle installation failure with non-zero exit code", async () => {
      const config = createMockConfig();
      const mockProcess = createMockProcess(1, "Installation failed");

      vi.mocked(execa).mockReturnValue(mockProcess as any);

      await expect(installBmad(config)).rejects.toThrow();

      expect(mockOnProgress).toHaveBeenCalledWith("BMAD installation failed", "error");
      expect(mockOnProgress).toHaveBeenCalledWith("Installation failed", "error");
    });

    it("should handle process errors", async () => {
      const config = createMockConfig();
      const mockProcess = {
        all: { on: vi.fn() },
        then: vi.fn((onSuccess) => mockProcess),
        catch: vi.fn((onError) => {
          setTimeout(() => onError(new Error("Process spawn failed")), 10);
          return mockProcess;
        }),
        kill: vi.fn(),
      };

      vi.mocked(execa).mockReturnValue(mockProcess as any);

      await expect(installBmad(config)).rejects.toThrow("Process spawn failed");

      expect(mockOnProgress).toHaveBeenCalledWith("BMAD installation failed", "error");
      expect(mockOnProgress).toHaveBeenCalledWith("Installation failed", "error");
    });

    it("should kill process on timeout", async () => {
      vi.useFakeTimers();

      const config = createMockConfig();
      const mockProcess = {
        all: { on: vi.fn() },
        then: vi.fn(() => mockProcess),
        catch: vi.fn(() => mockProcess),
        kill: vi.fn(),
      };

      vi.mocked(execa).mockReturnValue(mockProcess as any);

      // Start installation but don't await it
      const installPromise = installBmad(config).catch(() => {
        // Catch to prevent unhandled rejection
      });

      // Fast-forward past timeout
      vi.advanceTimersByTime(120001);

      // Verify kill was called
      expect(mockProcess.kill).toHaveBeenCalled();

      // Clean up
      vi.useRealTimers();

      // Wait for promise to settle
      await installPromise;
    });

    it("should work without onLog callback", async () => {
      const config = createMockConfig();
      delete config.onLog;

      const mockProcess = createMockProcess();
      vi.mocked(execa).mockReturnValue(mockProcess as any);

      await expect(installBmad(config)).resolves.not.toThrow();
    });
  });
});
