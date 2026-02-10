export interface Agent {
  slug: string;
  displayName: string;
  description: string;
  commands: string[];
  icon: string;
  color: string;
  isRegulatory?: boolean; // BMAD-MD regulatory agents
  phases?: string[]; // Phases where agent is active (analysis, planning, solutioning, sprint, release)
}
