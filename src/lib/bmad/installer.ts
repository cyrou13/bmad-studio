import { execa } from "execa";

export interface InstallConfig {
  projectPath: string;
  userName: string;
  dialogLang: "en" | "fr";
  outputLang: "en" | "fr";
  hasBmad: boolean;
  hasBmadMd: boolean;
  onProgress: (step: string, status: "pending" | "running" | "done" | "error") => void;
}

interface QuestionPattern {
  pattern: RegExp;
  response: string | ((config: InstallConfig) => string);
  description: string;
}

// Question patterns for bmad-method install
const bmadMethodQuestions: QuestionPattern[] = [
  {
    pattern: /select modules|choose modules|modules to install/i,
    response: " \n", // Space to select first option, Enter to confirm
    description: "Select BMad Official Modules",
  },
  {
    pattern: /custom agent|add custom agent/i,
    response: "\n", // Enter to skip (No)
    description: "Skip custom agent",
  },
  {
    pattern: /select tools|choose tools|tools to install/i,
    response: " \n", // Space to select claude code, Enter
    description: "Select claude code tool",
  },
  {
    pattern: /your name|user name|enter.*name/i,
    response: (config) => `${config.userName}\n`,
    description: "Enter user name",
  },
  {
    pattern: /dialog language|language for conversations|conversation language/i,
    response: (config) => `${config.dialogLang}\n`,
    description: "Set dialog language",
  },
  {
    pattern: /output language|language for outputs|result language/i,
    response: (config) => `${config.outputLang}\n`,
    description: "Set output language",
  },
  {
    pattern: /file location|save location|installation path/i,
    response: "\n", // Accept default
    description: "Accept default location",
  },
  {
    pattern: /continue|proceed|confirm/i,
    response: "\n",
    description: "Confirm installation",
  },
];

// Question patterns for bmad-md install
const bmadMdQuestions: QuestionPattern[] = [
  {
    pattern: /select modules|choose modules/i,
    response: " \n",
    description: "Select BMAD-MD modules",
  },
  {
    pattern: /medical device type|device category/i,
    response: "\n", // Accept default or first option
    description: "Select device type",
  },
  {
    pattern: /regulatory standard|standards to follow/i,
    response: " \n", // Select IEC 62304
    description: "Select regulatory standards",
  },
  {
    pattern: /your name|user name/i,
    response: (config) => `${config.userName}\n`,
    description: "Enter user name",
  },
  {
    pattern: /dialog language|conversation language/i,
    response: (config) => `${config.dialogLang}\n`,
    description: "Set dialog language",
  },
  {
    pattern: /output language|result language/i,
    response: (config) => `${config.outputLang}\n`,
    description: "Set output language",
  },
  {
    pattern: /file location|save location/i,
    response: "\n",
    description: "Accept default location",
  },
];

async function installPackage(
  packageName: string,
  config: InstallConfig,
  questions: QuestionPattern[]
): Promise<void> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      proc.kill();
      reject(new Error(`Installation timeout after 120 seconds`));
    }, 120000);

    config.onProgress(`Installing ${packageName}...`, "running");

    const proc = execa("npx", [packageName, "install"], {
      cwd: config.projectPath,
      reject: false,
      all: true,
    });

    let outputBuffer = "";

    proc.all?.on("data", (data: Buffer) => {
      const text = data.toString();
      outputBuffer += text;
      console.log(`[${packageName}] ${text}`);

      // Check for question patterns
      for (const question of questions) {
        if (question.pattern.test(outputBuffer)) {
          const response =
            typeof question.response === "function"
              ? question.response(config)
              : question.response;

          console.log(`[${packageName}] Detected: ${question.description}`);
          console.log(`[${packageName}] Responding: ${response.trim() || "<enter>"}`);

          // Write response with a small delay
          setTimeout(() => {
            proc.stdin?.write(response);
          }, 200);

          // Clear buffer after matching to avoid duplicate responses
          outputBuffer = "";
          break;
        }
      }
    });

    proc
      .then((result) => {
        clearTimeout(timeout);
        if (result.exitCode === 0) {
          config.onProgress(`${packageName} installed`, "done");
          resolve();
        } else {
          config.onProgress(`${packageName} failed`, "error");
          reject(
            new Error(
              `${packageName} installation failed with exit code ${result.exitCode}\n${result.all}`
            )
          );
        }
      })
      .catch((error) => {
        clearTimeout(timeout);
        config.onProgress(`${packageName} failed`, "error");
        reject(error);
      });
  });
}

export async function installBmad(config: InstallConfig): Promise<void> {
  try {
    // Install bmad-method if selected
    if (config.hasBmad) {
      config.onProgress("Installing BMAD Method", "running");
      await installPackage("bmad-method", config, bmadMethodQuestions);
    }

    // Install bmad-md if selected
    if (config.hasBmadMd) {
      config.onProgress("Installing BMAD-MD", "running");
      await installPackage("bmad-md", config, bmadMdQuestions);
    }

    config.onProgress("Installation complete", "done");
  } catch (error) {
    config.onProgress("Installation failed", "error");
    throw error;
  }
}
