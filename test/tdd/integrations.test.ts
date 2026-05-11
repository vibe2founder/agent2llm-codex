import { describe, expect, test } from "bun:test";
import { Agent2AgentClient, AP2PaymentsClient, MCPClient } from "../../src/integrations";

describe("TDD - integrações seguras", () => {
  test("MCP deve bloquear host não permitido", async () => {
    const mcp = new MCPClient("https://evil.example.com/mcp", { timeoutMs: 1000, allowedHosts: ["localhost"] });
    await expect(mcp.listResources()).rejects.toThrow("Host não permitido");
  });

  test("Agent2Agent deve bloquear protocolo inválido", async () => {
    const a2a = new Agent2AgentClient("ftp://localhost/message", undefined, { timeoutMs: 1000, allowedHosts: ["localhost"] });
    await expect(a2a.sendMessage("agent-x", "oi")).rejects.toThrow("Protocolo não permitido");
  });

  test("AP2 deve bloquear host fora da allowlist", async () => {
    const ap2 = new AP2PaymentsClient("https://payments.remote/pay", "token", { timeoutMs: 1000, allowedHosts: ["127.0.0.1"] });
    await expect(ap2.createPayment(10, "BRL", "seller_1")).rejects.toThrow("Host não permitido");
  });
});
