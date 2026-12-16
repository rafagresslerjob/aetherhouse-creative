# Status — AETHER House

## Etapa atual

**v2 em preparação** — landing no ar, responsividade da spec
`docs/referencias/aether-agente-responsive-auto-layout.md` aplicada, validação
em curso com prints reais (Playwright).

Referência: `v1` (2026-10-21) — nada commitado desde então.

O que está passando agora: `npx tsc --noEmit` limpo, `vite build` limpo,
auditoria responsiva nos 3 breakpoints verde em overflow, containers, colunas
de grid e alvos de toque. Restam 4 ocorrências de contraste, todas do tipo
display do Manifesto — desvio aceito por identidade (item 5 do relatório).

## Onde paramos

- [x] Seção "04 Sites": print + descrição + botão **Saber mais detalhes** com
      4 subseções por projeto
- [x] Passo 1 — contraste: token `MUT`, alfas com piso em 0.5, ticker em creme
- [x] Passo 2 — containers: `px-4 md:px-12` fora + `max-w-[1280px] mx-auto`
      dentro → 1280 / 672 / 358 exatos
- [x] Passo 3 — alvos de toque: utilitário `.tap-area`, hambúrguer 44×44,
      inputs, `prefers-reduced-motion`
- [x] Passo 4 — grid 4 / 8 / 12 em todos os layouts
- [x] Gutter 16px nas colunas (gap-x-4), row-gap preservado na escala
- [x] `.gitignore` cobrindo artefatos gerados (docs/qa/*.png)
- [ ] Relatório de responsividade no formato do doc → `docs/qa/`
- [x] Commit `e970dd1`, tag `v2` (2026-10-23)

## Bloqueios de produção

| Item | Situação |
|---|---|
| DNS `aetherhouse.com.br` | nameservers default do Registro.br, não aponta para o Cloudflare |
| API key do Resend | exposta em texto plano e ainda válida — precisa de rotação |
| Cloudflare Pages ↔ repo | conexão não feita |
| Rota `functions/api/send.ts` | `from` deve ser `@aetherhouse.com.br`, nunca `@www` |

## Histórico de aprovações

| Data | Versão | O quê |
|---|---|---|
| 2026-10-21 | v1 | Landing portada no GitHub, form ligado ao Resend (tag `v1`) |
| em curso | v2 | Seção Sites + spec responsiva aplicada e em validação |
