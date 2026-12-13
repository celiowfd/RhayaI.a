# Cloud / Arquitetura Viva — RHAYA

**Status:** arquitetura proposta com decisões anteriores registradas; versão exata das dependências e capacidade de hospedagem **não verificados**.

## Diagrama C4 — contexto e contêineres (proposta)

```mermaid
flowchart TD
 U[Usuário autorizado] --> R[RHAYA: Web / Futuro Desktop]
 P[PRIME: personagem e companion UI] --> R
 R --> API[Application API: TypeScript]
 API --> SH[SHARKIA CORE: Python/FastAPI]
 SH --> AG[SHARK AGENTS]
 SH --> MG[Model Gateway: provedores aprovados]
 API --> DB[(PostgreSQL + pgvector: alvo)]
 SH --> DB
 SH -. M10 .-> INT[n8n / Hermes / Paperclip: adaptadores]
```

## Bounded contexts

`Presentation/Brand`, `Identity/Access`, `Conversations`, `Execution/Approvals`, `Orchestration`, `Model Gateway`, `Agents`, `Memory`, `Voice`, `Vision`, `Integrations`, `Audit`. Domínio independente da camada de transporte e da persistência; um monólito modular pode existir **dentro de cada serviço**, evitando microserviços prematuros.

## Stack inicial por marco

- M0/M1: React + Vite + TypeScript estrito; estilos com tokens RHAYA; Node.js TypeScript; Python FastAPI; testes Vitest/Pytest/Playwright quando instalados.
- Persistência: PostgreSQL + pgvector objetivo oficial. SQLite pode ser bootstrap temporário em M0, com ADR e migração explícita.
- M5/M6: Three.js/React Three Fiber, Tauri/Rust; somente após testes de performance e segurança.
- M9: Next.js quando realmente necessário para SSR/WebApp e compatibilidade de hosting comprovada; evitar duplicação de UI via `packages/ui`.

## Restrições

RHAYA = interface. SHARKIA = único coordenador. PRIME = personagem/escudeiro com ferramenta limitada; não é segundo orquestrador. Usuário comum não recebe logs técnicos, credenciais nem nomes internos de runtime sem necessidade; painel administrativo autenticado pode fornecer diagnóstico.

## Decisões pendentes

Confirmar: GPU, suporte Node/Python/serviços persistentes na conta Hostinger, VPS, runtime Windows, CI, banco, requisitos reais de voz/vídeo/Android e orçamento. Cada mudança estratégica exige ADR aprovado. Referir-se a `hosting/02-compatibility-matrix.md`.
