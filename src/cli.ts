#!/usr/bin/env bun
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { CommandRouter } from "./agent";
import { SecureFileService } from "./file-service";
import type { ParsedCommand } from "./types";

const rootDir = resolve(process.env.AGENT_ROOT_DIR ?? "./workspace");
await mkdir(rootDir, { recursive: true, mode: 0o700 });

const files = new SecureFileService({
  rootDir,
  maxFileSizeBytes: 200_000,
  maxListEntries: 200,
  maxSearchResults: 50,
  allowWrite: true,
});

const router = new CommandRouter({
  model: process.env.AGENT_MODEL ?? "llama-3.1-8b-instant",
  provider: (process.env.AGENT_PROVIDER as "groq" | "openrouter" | "openai" | "anthropic" | "gemini" | "ollama" | "auto") ?? "auto",
  apiKey: process.env.AGENT_API_KEY,
  timeoutMs: 12_000,
});

async function execute(command: ParsedCommand): Promise<string> {
  switch (command.action) {
    case "open":
      if (!command.path) throw new Error("Ação open requer path.");
      return files.open(command.path);
    case "list":
      return (await files.list(command.path)).join("\n");
    case "search":
      if (!command.path || !command.query) throw new Error("Ação search requer path e query.");
      return (await files.search(command.path, command.query)).join("\n");
    case "save":
      if (!command.path || typeof command.content !== "string") throw new Error("Ação save requer path e content.");
      await files.save(command.path, command.content);
      return "Arquivo salvo com sucesso.";
  }
}

async function main(): Promise<void> {
  const rl = createInterface({ input: stdin, output: stdout });
  console.log("Agente de terminal seguro iniciado. Digite 'exit' para sair.");
  for (;;) {
    const question = await rl.question("> ");
    if (question.trim().toLowerCase() === "exit") break;

    try {
      const parsed = await router.parse(question);
      const out = await execute(parsed);
      console.log(out || "(sem saída)");
    } catch (error) {
      console.error("Erro:", error instanceof Error ? error.message : String(error));
    }
  }
  rl.close();
}

if (import.meta.main) {
  await main();
}

export { execute };
