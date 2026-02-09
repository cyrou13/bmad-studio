import { readFile } from "fs/promises";
import { join } from "path";

export interface BmadConfig {
  userName?: string;
  dialogLang?: string;
  outputLang?: string;
  modules?: string[];
  tools?: string[];
  deviceType?: string;
  standards?: string[];
}

export async function readBmadConfig(projectPath: string): Promise<BmadConfig> {
  const config: BmadConfig = {};

  try {
    // Try reading .bmad/config.json
    const configPath = join(projectPath, ".bmad", "config.json");
    const content = await readFile(configPath, "utf-8");
    const parsed = JSON.parse(content);
    Object.assign(config, parsed);
  } catch (error) {
    // Config file doesn't exist or couldn't be read
    console.log("[config-reader] Could not read .bmad/config.json:", error);
  }

  try {
    // Try reading .claude/settings.local.json as fallback
    const settingsPath = join(projectPath, ".claude", "settings.local.json");
    const content = await readFile(settingsPath, "utf-8");
    const parsed = JSON.parse(content);
    if (parsed.bmad) {
      Object.assign(config, parsed.bmad);
    }
  } catch (error) {
    // Settings file doesn't exist
    console.log("[config-reader] Could not read .claude/settings.local.json:", error);
  }

  return config;
}

export async function validateBmadInstallation(projectPath: string): Promise<boolean> {
  try {
    // Check if .claude/commands directory exists with bmad agents
    const commandsPath = join(projectPath, ".claude", "commands");
    const { readdir } = await import("fs/promises");
    const files = await readdir(commandsPath);
    const hasAgents = files.some((file) => file.startsWith("bmad-agent-"));
    return hasAgents;
  } catch (error) {
    return false;
  }
}
