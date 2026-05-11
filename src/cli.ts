#!/usr/bin/env bun
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { CommandRouter } from "./agent";
import { SecureFileService } from "./file-service";
import { Agent2AgentClient, AP2PaymentsClient, MCPClient } from "./integrations";
import { parseAllowedHosts } from "./security";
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

const allowedHosts = parseAllowedHosts();
const mcp = new MCPClient(process.env.MCP_SERVER_URL ?? "http://127.0.0.1:3001/mcp", { timeoutMs: 10_000, allowedHosts });
const a2a = new Agent2AgentClient(process.env.AGENT2AGENT_URL ?? "http://127.0.0.1:3010/message", process.env.AGENT2AGENT_TOKEN, { timeoutMs: 10_000, allowedHosts });
const ap2 = new AP2PaymentsClient(process.env.AP2_PAYMENTS_URL ?? "http://127.0.0.1:3020/payments", process.env.AP2_PAYMENTS_TOKEN, { timeoutMs: 10_000, allowedHosts });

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
    case "mcp_list":
      return JSON.stringify(await mcp.listResources(command.server), null, 2);
    case "mcp_read":
      if (!command.uri) throw new Error("Ação mcp_read requer uri.");
      return JSON.stringify(await mcp.readResource(command.uri, command.server), null, 2);
    case "a2a_send":
      if (!command.targetAgent || !command.content) throw new Error("Ação a2a_send requer targetAgent e content.");
      return JSON.stringify(await a2a.sendMessage(command.targetAgent, command.content), null, 2);
    case "ap2_pay":
      if (!command.amount || !command.currency || !command.recipient) {
        throw new Error("Ação ap2_pay requer amount, currency e recipient.");
      }
      return JSON.stringify(await ap2.createPayment(command.amount, command.currency, command.recipient), null, 2);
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
