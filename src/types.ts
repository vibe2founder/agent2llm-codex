export type AgentAction = "open" | "list" | "search" | "save";

export interface ParsedCommand {
  action: AgentAction;
  path?: string;
  query?: string;
  content?: string;
}

export interface AgentSecurityConfig {
  rootDir: string;
  maxFileSizeBytes: number;
  maxListEntries: number;
  maxSearchResults: number;
  allowWrite: boolean;
}
