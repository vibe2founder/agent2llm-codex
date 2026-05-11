# Agente de Terminal Seguro com `llm2router` (`@purecore/one-llm-4-all`)

Este projeto implementa um agente de terminal em **TypeScript + Bun** e baixa o projeto [`llm2router`](https://github.com/vibe2founder/llm2router) dentro de `packages/llm2router`, consumindo-o via **Bun Workspaces** como `@purecore/one-llm-4-all`.


## Monorepo / Workspaces

- Dependência `llm2router` versionada localmente em `packages/llm2router`.
- `package.json` raiz usa `workspaces` para linkar `@purecore/one-llm-4-all` como `workspace:*`.
- No `postinstall`, o pacote local é compilado automaticamente.

## Funcionalidades

- **open**: abrir arquivo de texto.
- **list**: listar arquivos/pastas.
- **search**: buscar texto dentro de arquivo.
- **save**: salvar arquivo.

## Segurança aplicada

- Sandbox estrito por `rootDir` com bloqueio de path traversal.
- Bloqueio de caminhos sensíveis (`.git`, `.env`, `.ssh`, `id_rsa`, `node_modules`, etc.).
- Limite máximo por arquivo (`maxFileSizeBytes`).
- Controle explícito de escrita (`allowWrite`).
- Timeout para parsing com LLM.
- Validação de payload com `zod` antes de executar comandos.
- Arquivos criados com permissão restrita (`0600`) e workspace com `0700`.

## Requisitos

- Bun >= 1.1

## Uso

```bash
bun install
bun run dev
```

### Variáveis de ambiente

- `AGENT_PROVIDER` (padrão: `auto`)
- `AGENT_MODEL` (padrão: `llama-3.1-8b-instant`)
- `AGENT_API_KEY` (quando necessário)
- `AGENT_ROOT_DIR` (padrão: `./workspace`)

## Testes

```bash
bun run test
bun run test:tdd
bun run test:bdd
```

## CI/CD

- **CI** (`.github/workflows/ci.yml`): lint, testes e build em PR/push.
- **Release** (`.github/workflows/release.yml`): valida pacote e publica no npm ao criar tag semântica `v*.*.*`.

## Troubleshooting (erro de módulo não encontrado)

Se aparecer erro como:

```txt
Cannot find module '@purecore/one-llm-4-all/dist/src/index.js'
```

normalmente é ambiente antigo (dependência via GitHub + cache de `node_modules`) ou pacote local não compilado ainda.

Execute na raiz (atalho recomendado):

```bash
bun run reset
bun run dev
```

Ou manualmente:

```bash
rm -rf node_modules bun.lock
bun install
bun run postinstall
bun run dev
```

> Neste repositório o correto é usar **workspace local** (`packages/llm2router`) e **não** `github:vibe2founder/llm2router` em `dependencies`.

Dica: rode `bun run doctor` para validar se o workspace local compilou corretamente antes de executar a CLI.
