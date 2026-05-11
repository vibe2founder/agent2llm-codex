import { resolve, sep } from "node:path";
import { z } from "zod";

const BLOCKED_SEGMENTS = new Set([
  ".git",
  ".env",
  "node_modules",
  ".ssh",
  "id_rsa",
  "id_ed25519",
  "secrets",
]);

export const commandSchema = z.object({
  action: z.enum(["open", "list", "search", "save", "mcp_list", "mcp_read", "a2a_send", "ap2_pay"]),
  path: z.string().max(300).optional(),
  query: z.string().max(500).optional(),
  content: z.string().max(50_000).optional(),
  uri: z.string().max(500).optional(),
  server: z.string().max(200).optional(),
  targetAgent: z.string().max(200).optional(),
  amount: z.number().positive().optional(),
  currency: z.string().length(3).optional(),
  recipient: z.string().max(200).optional(),
});

export function resolveSafePath(rootDir: string, inputPath = "."): string {
  const absoluteRoot = resolve(rootDir);
  const absolutePath = resolve(absoluteRoot, inputPath);

  if (!(absolutePath === absoluteRoot || absolutePath.startsWith(absoluteRoot + sep))) {
    throw new Error("Path traversal detectado.");
  }

  const parts = absolutePath.split(sep).filter(Boolean);
  if (parts.some((part) => BLOCKED_SEGMENTS.has(part))) {
    throw new Error("Caminho bloqueado por política de segurança.");
  }

  return absolutePath;
}

export function enforceFileSizeLimit(size: number, max: number): void {
  if (size > max) {
    throw new Error(`Arquivo excede o limite permitido (${max} bytes).`);
  }
}

export function parseAllowedHosts(): string[] {
  const raw = process.env.AGENT_ALLOWED_HOSTS ?? "127.0.0.1,localhost";
  return raw.split(",").map((item) => item.trim()).filter(Boolean);
}
