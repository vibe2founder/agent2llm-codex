import { sendPrompt } from "@purecore/one-llm-4-all/dist/src/index.js";
import { commandSchema } from "./security";
import type { ParsedCommand } from "./types";

interface RouterConfig {
  model: string;
  provider: "openai" | "groq" | "openrouter" | "anthropic" | "gemini" | "ollama" | "auto";
  apiKey?: string;
  timeoutMs: number;
}

export class CommandRouter {
  constructor(private readonly config: RouterConfig) {}

  async parse(input: string): Promise<ParsedCommand> {
    const timer = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error("Timeout ao interpretar comando.")), this.config.timeoutMs);
    });

    const parsePromise = sendPrompt(
      [
        "Você converte comandos de terminal em JSON estrito.",
        "Campos permitidos: action (open|list|search|save), path, query, content.",
        "Retorne apenas JSON válido, sem markdown.",
        `Comando: ${input}`,
      ].join("\n"),
      {
        model: this.config.model,
        provider: this.config.provider,
        apiKey: this.config.apiKey,
        temperature: 0,
        response_format: { type: "json_object" },
      },
    ).getJSONResponse();

    const raw = await Promise.race([parsePromise, timer]);
    return commandSchema.parse(raw);
  }
}
