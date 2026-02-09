import { describe, it, expect } from "vitest";
import { join } from "path";
import { discoverAgents, getAgentIconAndColor } from "@/lib/claude-code/agent-discovery";

describe("getAgentIconAndColor", () => {
  it("returns BarChart3 icon for analyst slug", () => {
    const result = getAgentIconAndColor("bmm-analyst");
    expect(result.icon).toBe("BarChart3");
    expect(result.color).toBe("text-blue-500");
  });

  it("returns Blocks icon for architect slug", () => {
    const result = getAgentIconAndColor("bmm-architect");
    expect(result.icon).toBe("Blocks");
    expect(result.color).toBe("text-purple-500");
  });

  it("returns ClipboardList icon for pm slug", () => {
    const result = getAgentIconAndColor("bmm-pm");
    expect(result.icon).toBe("ClipboardList");
    expect(result.color).toBe("text-green-500");
  });

  it("returns Code icon for developer slug", () => {
    const result = getAgentIconAndColor("frontend-developer");
    expect(result.icon).toBe("Code");
    expect(result.color).toBe("text-yellow-500");
  });

  it("returns ShieldCheck icon for qa slug", () => {
    const result = getAgentIconAndColor("qa-tester");
    expect(result.icon).toBe("ShieldCheck");
    expect(result.color).toBe("text-orange-500");
  });

  it("returns BookOpen icon for doc slug", () => {
    const result = getAgentIconAndColor("documentation-writer");
    expect(result.icon).toBe("BookOpen");
    expect(result.color).toBe("text-cyan-500");
  });

  it("returns default Bot icon for unknown slug", () => {
    const result = getAgentIconAndColor("unknown-agent");
    expect(result.icon).toBe("Bot");
    expect(result.color).toBe("text-gray-500");
  });

  it("is case insensitive", () => {
    const result = getAgentIconAndColor("ANALYST-LEAD");
    expect(result.icon).toBe("BarChart3");
  });
});

describe("discoverAgents", () => {
  const fixturesPath = join(process.cwd(), "tests", "fixtures", "test-project");

  it("discovers agents from fixtures directory", async () => {
    const agents = await discoverAgents(fixturesPath);
    expect(agents.length).toBeGreaterThan(0);
  });

  it("parses agent display name from heading", async () => {
    const agents = await discoverAgents(fixturesPath);
    const analyst = agents.find((a) => a.slug === "bmm-analyst");
    expect(analyst?.displayName).toBe("Business Model Analyst");
  });

  it("parses agent description from first paragraph", async () => {
    const agents = await discoverAgents(fixturesPath);
    const analyst = agents.find((a) => a.slug === "bmm-analyst");
    expect(analyst?.description).toContain("Analyzes business models");
  });

  it("extracts commands starting with /", async () => {
    const agents = await discoverAgents(fixturesPath);
    const analyst = agents.find((a) => a.slug === "bmm-analyst");
    expect(analyst?.commands).toContain("/analyze");
    expect(analyst?.commands).toContain("/market");
  });

  it("assigns correct icon based on slug", async () => {
    const agents = await discoverAgents(fixturesPath);
    const analyst = agents.find((a) => a.slug === "bmm-analyst");
    expect(analyst?.icon).toBe("BarChart3");
    expect(analyst?.color).toBe("text-blue-500");
  });

  it("sorts agents by display name", async () => {
    const agents = await discoverAgents(fixturesPath);
    for (let i = 0; i < agents.length - 1; i++) {
      expect(agents[i].displayName.localeCompare(agents[i + 1].displayName)).toBeLessThanOrEqual(0);
    }
  });

  it("returns empty array for non-existent directory", async () => {
    const agents = await discoverAgents("/non/existent/path");
    expect(agents).toEqual([]);
  });

  it("includes slug in agent data", async () => {
    const agents = await discoverAgents(fixturesPath);
    agents.forEach((agent) => {
      expect(agent.slug).toBeTruthy();
      expect(typeof agent.slug).toBe("string");
    });
  });
});
