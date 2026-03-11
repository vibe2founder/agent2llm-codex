declare module "@purecore/one-llm-4-all/dist/src/index.js" {
  export function sendPrompt(
    prompt: string,
    options: Record<string, unknown>,
  ): { getJSONResponse(): Promise<unknown> };
}
