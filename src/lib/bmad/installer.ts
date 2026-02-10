import { execa } from "execa";

export interface InstallConfig {
  projectPath: string;
  userName: string;
  dialogLang: "en" | "fr";
  outputLang: "en" | "fr";
  hasBmad: boolean;
  hasBmadMd: boolean;
  onProgress: (step: string, status: "pending" | "running" | "done" | "error") => void;
  onLog?: (source: string, text: string, isError: boolean) => void;
}

// Map language codes to full language names for BMAD CLI
function mapLanguage(lang: "en" | "fr"): string {
  return lang === "fr" ? "French" : "English";
}

async function installPackage(
  packageName: string,
  config: InstallConfig,
  options: string[]
): Promise<void> {
  return new Promise((resolve, reject) => {
    const logPrefix = packageName === "bmad-method" ? "BMAD" : "BMAD-MD";
    config.onProgress(`Installing ${logPrefix}...`, "running");

    // Build command args with all options
    const args = [packageName, "install", ...options];

    config.onLog?.(logPrefix, `Running: npx ${args.join(" ")}`, false);

    const proc = execa("npx", args, {
      cwd: config.projectPath,
      reject: false,
      all: true,
    });

    const timeout = setTimeout(() => {
      proc.kill();
      const errorMsg = `Installation timeout after 120 seconds`;
      config.onLog?.(logPrefix, errorMsg, true);
      reject(new Error(errorMsg));
    }, 120000);

    // Stream output to log handler
    proc.all?.on("data", (data: Buffer) => {
      const text = data.toString();
      config.onLog?.(logPrefix, text, false);
    });

    proc
      .then((result) => {
        clearTimeout(timeout);
        if (result.exitCode === 0) {
          config.onProgress(`${logPrefix} installed successfully`, "done");
          config.onLog?.(logPrefix, `✓ Installation completed successfully (exit code 0)`, false);
          resolve();
        } else {
          const errorMsg = `Installation failed with exit code ${result.exitCode}`;
          config.onProgress(`${logPrefix} installation failed`, "error");
          config.onLog?.(logPrefix, errorMsg, true);
          if (result.all) {
            config.onLog?.(logPrefix, result.all, true);
          }
          reject(new Error(`${logPrefix}: ${errorMsg}`));
        }
      })
      .catch((error) => {
        clearTimeout(timeout);
        const errorMsg = error instanceof Error ? error.message : String(error);
        config.onProgress(`${logPrefix} installation failed`, "error");
        config.onLog?.(logPrefix, `✗ Installation error: ${errorMsg}`, true);
        reject(error);
      });
  });
}

export async function installBmad(config: InstallConfig): Promise<void> {
  try {
    // Install bmad-method if selected
    if (config.hasBmad) {
      const bmadOptions = [
        "--directory",
        ".",
        "--tools",
        "claude-code",
        "--user-name",
        config.userName,
        "--communication-language",
        mapLanguage(config.dialogLang),
        "--document-output-language",
        mapLanguage(config.outputLang),
        "--output-folder",
        "bmad-outputs",
        "-y", // Accept defaults
      ];

      config.onLog?.(
        "BMAD",
        `Starting BMAD Method installation with user: ${config.userName}, languages: ${config.dialogLang}/${config.outputLang}`,
        false
      );

      await installPackage("bmad-method", config, bmadOptions);
    }

    // Install bmad-md if selected
    if (config.hasBmadMd) {
      // BMAD-MD has minimal options - it inherits config from parent BMAD installation
      const bmadMdOptions: string[] = [];

      config.onLog?.(
        "BMAD-MD",
        `Starting BMAD-MD installation (inherits config from BMAD)`,
        false
      );

      await installPackage("bmad-md", config, bmadMdOptions);
    }

    config.onProgress("Installation complete", "done");
    config.onLog?.("System", "✓ All installations completed successfully!", false);
  } catch (error) {
    config.onProgress("Installation failed", "error");
    const errorMsg = error instanceof Error ? error.message : "Unknown error";
    config.onLog?.("System", `✗ Installation failed: ${errorMsg}`, true);
    throw error;
  }
}
