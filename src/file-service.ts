import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import { resolveSafePath, enforceFileSizeLimit } from "./security";
import type { AgentSecurityConfig } from "./types";

export class SecureFileService {
  constructor(private readonly config: AgentSecurityConfig) {}

  async open(path: string): Promise<string> {
    const safePath = resolveSafePath(this.config.rootDir, path);
    const info = await stat(safePath);
    enforceFileSizeLimit(info.size, this.config.maxFileSizeBytes);
    return readFile(safePath, "utf8");
  }

  async list(path = "."): Promise<string[]> {
    const safePath = resolveSafePath(this.config.rootDir, path);
    const entries = await readdir(safePath, { withFileTypes: true });
    return entries
      .slice(0, this.config.maxListEntries)
      .map((entry) => `${entry.isDirectory() ? "[DIR]" : "[FILE]"} ${entry.name}`);
  }

  async search(path: string, query: string): Promise<string[]> {
    const content = await this.open(path);
    const lines = content.split(/\r?\n/);
    const result: string[] = [];

    for (let i = 0; i < lines.length; i += 1) {
      if (lines[i]?.toLowerCase().includes(query.toLowerCase())) {
        result.push(`${i + 1}: ${lines[i]}`);
      }
      if (result.length >= this.config.maxSearchResults) {
        break;
      }
    }

    return result;
  }

  async save(path: string, content: string): Promise<void> {
    if (!this.config.allowWrite) {
      throw new Error("Escrita desabilitada por política de segurança.");
    }

    const safePath = resolveSafePath(this.config.rootDir, path);
    const bytes = Buffer.byteLength(content, "utf8");
    enforceFileSizeLimit(bytes, this.config.maxFileSizeBytes);
    await writeFile(safePath, content, { encoding: "utf8", flag: "w", mode: 0o600 });
  }
}
