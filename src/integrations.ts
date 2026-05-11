import { randomUUID } from "node:crypto";

interface HttpIntegrationConfig {
  timeoutMs: number;
  allowedHosts: string[];
}

function assertAllowedUrl(rawUrl: string, allowedHosts: string[]): URL {
  const url = new URL(rawUrl);
  if (!allowedHosts.includes(url.hostname)) {
    throw new Error(`Host não permitido por política de segurança: ${url.hostname}`);
  }
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Protocolo não permitido.");
  }
  return url;
}

async function postJSON<TReq, TRes>(url: URL, payload: TReq, timeoutMs: number, headers: Record<string, string> = {}): Promise<TRes> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Falha HTTP ${response.status} em ${url.pathname}`);
    }
    return (await response.json()) as TRes;
  } finally {
    clearTimeout(timeout);
  }
}

export class MCPClient {
  constructor(
    private readonly endpoint: string,
    private readonly config: HttpIntegrationConfig,
  ) {}

  async listResources(server?: string): Promise<unknown> {
    const url = assertAllowedUrl(this.endpoint, this.config.allowedHosts);
    return postJSON(url, { jsonrpc: "2.0", id: 1, method: "resources/list", params: { server } }, this.config.timeoutMs);
  }

  async readResource(uri: string, server?: string): Promise<unknown> {
    const url = assertAllowedUrl(this.endpoint, this.config.allowedHosts);
    return postJSON(url, { jsonrpc: "2.0", id: 2, method: "resources/read", params: { uri, server } }, this.config.timeoutMs);
  }
}

export class Agent2AgentClient {
  constructor(
    private readonly endpoint: string,
    private readonly token: string | undefined,
    private readonly config: HttpIntegrationConfig,
  ) {}

  async sendMessage(targetAgent: string, message: string): Promise<unknown> {
    const url = assertAllowedUrl(this.endpoint, this.config.allowedHosts);
    return postJSON(
      url,
      { targetAgent, message, timestamp: new Date().toISOString() },
      this.config.timeoutMs,
      this.token ? { authorization: `Bearer ${this.token}` } : {},
    );
  }
}

export class AP2PaymentsClient {
  constructor(
    private readonly endpoint: string,
    private readonly token: string | undefined,
    private readonly config: HttpIntegrationConfig,
  ) {}

  async createPayment(amount: number, currency: string, recipient: string): Promise<unknown> {
    const url = assertAllowedUrl(this.endpoint, this.config.allowedHosts);
    return postJSON(
      url,
      {
        amount,
        currency,
        recipient,
        idempotencyKey: randomUUID(),
        createdAt: new Date().toISOString(),
      },
      this.config.timeoutMs,
      this.token ? { authorization: `Bearer ${this.token}` } : {},
    );
  }
}
