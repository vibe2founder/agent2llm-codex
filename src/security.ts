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
  action: z.enum(["open", "list", "search", "save"]),
  path: z.string().max(300).optional(),
  query: z.string().max(500).optional(),
  content: z.string().max(50_000).optional(),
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
