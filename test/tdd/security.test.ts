import { describe, expect, test } from "bun:test";
import { enforceFileSizeLimit, resolveSafePath } from "../../src/security";

describe("TDD - security helpers", () => {
  test("deve bloquear path traversal", () => {
    expect(() => resolveSafePath("/tmp/sandbox", "../passwd")).toThrow();
  });

  test("deve bloquear caminhos sensíveis", () => {
    expect(() => resolveSafePath("/tmp/sandbox", ".git/config")).toThrow();
  });

  test("deve aceitar caminho interno válido", () => {
    const p = resolveSafePath("/tmp/sandbox", "docs/a.txt");
    expect(p).toContain("/tmp/sandbox/docs/a.txt");
  });

  test("deve limitar tamanho de arquivo", () => {
    expect(() => enforceFileSizeLimit(300, 200)).toThrow();
  });
});
