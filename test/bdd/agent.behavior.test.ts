import { describe, expect, test } from "bun:test";
import { mkdtemp } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { SecureFileService } from "../../src/file-service";

describe("BDD - comportamento do agente de arquivos", () => {
  test("Dado um workspace vazio, Quando salvo um arquivo, Então ele aparece na listagem", async () => {
    const root = await mkdtemp(join(tmpdir(), "agent-bdd-"));
    const service = new SecureFileService({
      rootDir: root,
      maxFileSizeBytes: 5000,
      maxListEntries: 20,
      maxSearchResults: 10,
      allowWrite: true,
    });

    await service.save("todo.md", "- item 1");
    const listing = await service.list(".");

    expect(listing.join("\n")).toContain("todo.md");
  });

  test("Dado escrita bloqueada, Quando tento salvar, Então recebo erro de segurança", async () => {
    const root = await mkdtemp(join(tmpdir(), "agent-bdd-"));
    const service = new SecureFileService({
      rootDir: root,
      maxFileSizeBytes: 5000,
      maxListEntries: 20,
      maxSearchResults: 10,
      allowWrite: false,
    });

    await expect(service.save("todo.md", "- item 1")).rejects.toThrow("Escrita desabilitada");
  });
});
