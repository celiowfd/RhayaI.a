# Roadmap canônico RHAYA M0–M10 e gates

**Eixo oficial:** M0 a M10. As fases F00–F11 do master genérico são referências metodológicas e não criam um segundo cronograma concorrente.

| Marco | Entrega principal | Dependências | Gate mínimo |
|---|---|---|---|
| M0 | Ambiente, repositório, arquitetura, contrato local e testes | Nenhuma | G-M0: baseline, execução e plano aprovados |
| M1 | RHAYA Command Center + PRIME 2D | M0 | G-M1: UI, acessibilidade, E2E |
| M2 | SHARKIA, Model Gateway e autenticação | M1 | G-M2: contratos, auth e auditoria |
| M3 | Voice PT-BR e sessões | M2 | G-M3: latência/erros/consentimento |
| M4 | Memória/Second Brain | M2 | G-M4: privacidade, retenção, consulta |
| M5 | RHAYA e PRIME em 3D | M1 + M3 | G-M5: performance/fallback/visemas |
| M6 | Desktop Windows/Tauri | M2 | G-M6: ferramentas e aprovação |
| M7 | SHARK AGENTS completos | M2 + M4 | G-M7: delegação, limites, auditoria |
| M8 | Visão e percepção | M3 + M6 | G-M8: consentimento, dados, privacidade |
| M9 | Web/Cloud Hostinger e staging | M2 + M4 | G-M9: H00–H03, homologação de staging |
| M10 | n8n/Hermes/Paperclip e release readiness | M7 + M8 + M9 | G-M10: regressão + H04 + H05 quando publicado |

Dependências são baseline para planejamento; qualquer paralelismo seguro exige justificativa e aprovação. M10 não implica produção automática: H04 é decisão humana específica. M5 não permite prosseguir com modelo pesado sem fallback/benchmark.

## Estados oficiais

`PENDING → PLANNED → IN_PROGRESS → IMPLEMENTED_UNVERIFIED → VERIFIED → HUMAN_APPROVED` ou `BLOCKED`; `HUMAN_APPROVED` exige registro, não pode ser emitido unilateralmente por IA.

## Estado inicial

M0: **PENDING (ambiente Windows não verificado)**; M1–M10: **PENDING**. O pacote documental não conclui M0. Atualizar `15-project-state.md` após inspeção real.
