# Organização do projeto — AETHER House

Este arquivo é a regra permanente de organização deste projeto. Leia antes de
criar, mover, renomear ou apagar qualquer arquivo. Se algo aqui conflitar com
um pedido pontual, pergunte antes de agir.

## 1. Configuração do projeto

- Nome: AETHER House
- Tipo: landing                  (landing | multipage | marketplace | blog | outro)
- Status: desenvolvimento         (producao | desenvolvimento | arquivado)
- Código: /Volumes/Jobs/_rafa-dev/aetherhouse-criative
- Stack: Vite + React 19 + TypeScript + Tailwind CSS v4
- Gerenciador de pacotes: pnpm

Remoto: https://github.com/aetherhousecriative/aetherhouse-official (privado)
Deploy alvo: Cloudflare Pages — a landing no `dist/`, o form no `functions/`.

## 2. Estrutura padrão

AETHER House/
├── AGENTS.md              regras globais para agentes (OpenCode lê)
├── CLAUDE.md              "@AGENTS.md" (Claude Code lê)
├── ORGANIZACAO.md         este arquivo
├── README.md              descrição do projeto e comandos
├── STATUS.md              etapa atual e histórico de aprovações
├── index.html             casca do Vite          ┐
├── package.json           deps e scripts         │ raiz do build:
├── pnpm-lock.yaml         lock do pnpm           │ nunca mover (régua 4)
├── tsconfig.json          TypeScript             │
├── vite.config.ts         Vite + Tailwind v4     ┘
├── src/                   código-fonte (componentes, páginas, estilos, scripts)
│   ├── App.tsx            a landing inteira, seção por seção
│   ├── main.tsx           entrada do React
│   ├── index.css          tokens, .tap-area, movimento
│   ├── assets/            imagens usadas pelo site (nunca na raiz)
│   └── scripts/           scripts de QA (auditoria responsiva, medidas)
├── public/                arquivos servidos como estão (favicon, robots)
├── functions/             funções serverless / backend
│   └── api/send.ts        envio do form pelo Resend
├── agentes/               agentes e skills específicos deste projeto
├── figma/                 links, exportações e notas do Figma
├── docs/
│   ├── briefing/          briefing preenchido e anexos do cliente
│   ├── referencias/       swipe-file, specs e links de inspiração   ✔ existe
│   ├── identidade/        logo, paleta, tipografia escolhida
│   ├── design-system/     tokens e documentação do DS
│   ├── wireframes/
│   ├── qa/                relatórios de acessibilidade e responsividade   ✔ existe
│   │   ├── audit.json     resultado bruto da auditoria
│   │   └── <bp>__<secao>.png    prints 1920 / 768 / 390
│   └── versoes/           registro de versões (v1.0, v1.1...)
├── .gitignore
│
├── dist/                  GERADO pelo build: nunca editar
└── node_modules/          GERADO pelo gerenciador: nunca editar

Pastas que não existirem no projeto podem ser ignoradas, mas não criadas
fora desta estrutura. As subpastas de `docs/` e as pastas `public/`,
`agentes/` e `figma/` são criadas sob demanda: pasta vazia o git não guarda.

## 3. Onde colocar cada coisa

| Tipo de arquivo                     | Pasta                        |
|-------------------------------------|------------------------------|
| Componente, página, estilo, script  | src/                         |
| Imagem ou asset usado pelo site     | src/assets/ (nunca na raiz)  |
| Arquivo servido sem processamento   | public/                      |
| Função de servidor / API            | functions/                   |
| Definição de agente ou skill        | agentes/<nome>/              |
| Exportação ou link do Figma         | figma/                       |
| Briefing, decisões, relatórios, QA  | docs/<subpasta>/             |

Não crie arquivos novos na raiz. Se o tipo não estiver na tabela, pergunte antes.

## 4. Regras que não podem ser quebradas

- Nunca editar `dist/` ou `node_modules/`.
- Nunca criar ou manter arquivos `._*` nem `.DS_Store`.
- Nunca commitar `dist/`, `node_modules/`, `.env` ou arquivos `._*`.
- Não mover arquivos de configuração da raiz (`package.json`, `vite.config.*`,
  `index.html`, `wp-config.php`, etc.) sem confirmar.
- Não mexer em código de produção sem confirmar, mesmo que a tarefa pareça pequena.
- Antes de apagar qualquer arquivo, listar o que será apagado e pedir confirmação.
- Mudanças de estrutura: atualizar a seção 2 deste arquivo no mesmo passo.

## 5. Ao iniciar uma tarefa

1. Ler este arquivo e o `AGENTS.md`.
2. Ler `STATUS.md` para saber a etapa atual.
3. Conferir se a tarefa cabe na estrutura da seção 3.
4. Executar.
5. Rodar o checklist da seção 6 antes de encerrar.

## 6. Checklist ao final de cada tarefa

- [ ] Nenhum arquivo novo na raiz fora da seção 2
- [ ] Nenhum `._*` ou `.DS_Store` criado ou mantido
- [ ] `dist/` e `node_modules/` não foram editados
- [ ] `STATUS.md` atualizado se a etapa mudou
- [ ] Documentação relevante atualizada em `docs/`
- [ ] Se a estrutura mudou, a seção 2 foi atualizada

## 7. Limpeza de lixo do macOS

Rodar a partir da raiz, depois de conferir a lista:

    find . -path ./node_modules -prune -o \( -name '._*' -o -name '.DS_Store' \) -print

Se a lista estiver correta, apagar:

    find . -path ./node_modules -prune -o \( -name '._*' -o -name '.DS_Store' \) -print -delete
