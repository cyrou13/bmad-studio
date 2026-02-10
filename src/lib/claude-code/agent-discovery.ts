import { readdir, readFile } from "fs/promises";
import { join } from "path";
import type { Agent } from "@/types/agent";

const AGENT_LOCATIONS = [
  ".claude/commands",
  ".bmad/agents",
];

interface AgentIconMapping {
  pattern: RegExp;
  icon: string;
  color: string;
}

const ICON_MAPPINGS: AgentIconMapping[] = [
  // Core BMAD agents
  { pattern: /master/i, icon: "Crown", color: "text-amber-500" },
  { pattern: /analyst/i, icon: "BarChart3", color: "text-blue-500" },
  { pattern: /architect/i, icon: "Blocks", color: "text-purple-500" },
  { pattern: /design/i, icon: "Palette", color: "text-pink-500" },
  { pattern: /pm(?!s)|project.*manager/i, icon: "ClipboardList", color: "text-green-500" },
  { pattern: /dev|developer/i, icon: "Code", color: "text-yellow-500" },
  { pattern: /qa(?!-).*|test(?!-)/i, icon: "ShieldCheck", color: "text-orange-500" },
  { pattern: /tech.*writer|documentation/i, icon: "BookOpen", color: "text-cyan-500" },
  { pattern: /scrum.*master|sm$/i, icon: "Users", color: "text-teal-500" },

  // BMAD-MD medical device agents
  { pattern: /biostatistician/i, icon: "TrendingUp", color: "text-violet-500" },
  { pattern: /clinical.*evaluator/i, icon: "Activity", color: "text-rose-500" },
  { pattern: /cybersec/i, icon: "ShieldAlert", color: "text-red-600" },
  { pattern: /data.*governance/i, icon: "Database", color: "text-indigo-500" },
  { pattern: /human.*factors/i, icon: "UserCog", color: "text-sky-500" },
  { pattern: /pms.*officer/i, icon: "Eye", color: "text-emerald-500" },
  { pattern: /quality.*manager/i, icon: "Award", color: "text-amber-600" },
  { pattern: /regulatory/i, icon: "Scale", color: "text-slate-600" },
  { pattern: /risk.*manager/i, icon: "AlertTriangle", color: "text-orange-600" },
  { pattern: /ai.*ethics/i, icon: "Brain", color: "text-purple-600" },
];

const DEFAULT_ICON = { icon: "Bot", color: "text-gray-500" };

// Agent priority for sorting
function getAgentPriority(slug: string): number {
  // Core workflow agents first
  if (slug.includes("master")) return 1;
  if (slug.match(/^bmm-(pm|architect|analyst)$/)) return 2;
  if (slug.match(/^bmm-(ux-designer|dev|qa)$/)) return 3;
  if (slug.match(/^bmm-(tech-writer|sm)$/)) return 4;
  if (slug.startsWith("bmm-")) return 5; // Other BMM agents

  // BMAD-MD agents second
  if (slug.startsWith("bmmd-")) return 6;

  // Workflows and utilities last
  if (!slug.startsWith("bmm") && !slug.includes("master")) return 7;

  return 8;
}

export function getAgentIconAndColor(slug: string): { icon: string; color: string } {
  for (const mapping of ICON_MAPPINGS) {
    if (mapping.pattern.test(slug)) {
      return { icon: mapping.icon, color: mapping.color };
    }
  }
  return DEFAULT_ICON;
}

async function parseAgentFile(filePath: string, slug: string): Promise<Agent | null> {
  try {
    const content = await readFile(filePath, "utf-8");
    const lines = content.split("\n");

    let displayName = slug;
    let description = "";
    const commands: string[] = [];

    // Extract display name from first heading
    for (const line of lines) {
      const headingMatch = line.match(/^#+\s+(.+)$/);
      if (headingMatch) {
        displayName = headingMatch[1].trim();
        break;
      }
    }

    // Extract description (first paragraph after heading)
    let foundHeading = false;
    let foundDescription = false;
    for (const line of lines) {
      if (line.match(/^#+/)) {
        foundHeading = true;
        continue;
      }
      if (foundHeading && line.trim() && !foundDescription) {
        description = line.trim();
        foundDescription = true;
        // Continue reading until we hit an empty line
        continue;
      }
      if (foundDescription && line.trim()) {
        description += " " + line.trim();
      }
      if (foundDescription && !line.trim()) {
        break;
      }
    }

    // Extract commands (lines starting with /)
    for (const line of lines) {
      const commandMatch = line.match(/^\/([a-z-]+)/);
      if (commandMatch) {
        commands.push(`/${commandMatch[1]}`);
      }
    }

    // Limit description length
    if (description.length > 150) {
      description = description.substring(0, 147) + "...";
    }

    const { icon, color } = getAgentIconAndColor(slug);

    return {
      slug,
      displayName,
      description: description || "AI agent for your project",
      commands,
      icon,
      color,
    };
  } catch (error) {
    console.error(`[agent-discovery] Failed to parse agent file ${filePath}:`, error);
    return null;
  }
}

export async function discoverAgents(projectPath: string): Promise<Agent[]> {
  const agents: Agent[] = [];

  for (const location of AGENT_LOCATIONS) {
    const dirPath = join(projectPath, location);

    try {
      const files = await readdir(dirPath);

      for (const file of files) {
        // Look for bmad-agent-* files
        if (file.startsWith("bmad-agent-") && (file.endsWith(".md") || file.endsWith(".txt"))) {
          const slug = file
            .replace(/^bmad-agent-/, "")
            .replace(/\.(md|txt)$/, "");

          const filePath = join(dirPath, file);
          const agent = await parseAgentFile(filePath, slug);

          if (agent) {
            agents.push(agent);
          }
        }
      }
    } catch (error) {
      // Directory doesn't exist or can't be read - that's okay
      console.log(`[agent-discovery] Could not scan ${dirPath}`);
    }
  }

  // Sort agents by priority, then by display name
  return agents.sort((a, b) => {
    const priorityDiff = getAgentPriority(a.slug) - getAgentPriority(b.slug);
    if (priorityDiff !== 0) return priorityDiff;
    return a.displayName.localeCompare(b.displayName);
  });
}
