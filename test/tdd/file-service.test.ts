import { describe, expect, test } from "bun:test";
import { mkdtemp, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { SecureFileService } from "../../src/file-service";

describe("TDD - SecureFileService", () => {
  test("save + open devem persistir conteúdo", async () => {
    const root = await mkdtemp(join(tmpdir(), "agent-"));
    const service = new SecureFileService({
      rootDir: root,
      maxFileSizeBytes: 1000,
      maxListEntries: 10,
      maxSearchResults: 5,
      allowWrite: true,
    });

    await service.save("note.txt", "hello");
    const content = await service.open("note.txt");

    expect(content).toBe("hello");
  });

  test("search deve retornar linhas encontradas", async () => {
    const root = await mkdtemp(join(tmpdir(), "agent-"));
    await writeFile(join(root, "app.log"), "ok\nerror critical\nwarn");

    const service = new SecureFileService({
      rootDir: root,
      maxFileSizeBytes: 1000,
      maxListEntries: 10,
      maxSearchResults: 5,
      allowWrite: true,
    });

    const result = await service.search("app.log", "error");
    expect(result[0]).toContain("error critical");
  });
});
