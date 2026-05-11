export type AgentAction =
  | "open"
  | "list"
  | "search"
  | "save"
  | "mcp_list"
  | "mcp_read"
  | "a2a_send"
  | "ap2_pay";

export interface ParsedCommand {
  action: AgentAction;
  path?: string;
  query?: string;
  content?: string;
  uri?: string;
  server?: string;
  targetAgent?: string;
  amount?: number;
  currency?: string;
  recipient?: string;
}

export interface AgentSecurityConfig {
  rootDir: string;
  maxFileSizeBytes: number;
  maxListEntries: number;
  maxSearchResults: number;
  allowWrite: boolean;
}
