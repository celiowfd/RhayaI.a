# NEEXUS / RHAYA — Diretrizes Visuais (GTG 3.1)

Fonte complementar: `docs/brand/BRAND-BOOK.md`.

## Ideia central

Presença humana acolhedora, analítica e tecnológica, combinando fundo noturno
profundo (`#101629` e `#34205C`) com acentos luminosos violeta, azul elétrico e
ciano neural.

## Paleta canônica

| Token | Hex | Papel |
|---|---|---|
| `--rhaya-violet` | `#885BFF` | Marca e ações principais |
| `--rhaya-electric-blue` | `#299FFF` | Tecnologia e conectividade |
| `--rhaya-neural-cyan` | `#42D9F5` | Foco, inteligência e estados ativos |
| `--rhaya-midnight` | `#101629` | Fundo escuro principal |
| `--rhaya-deep-purple` | `#34205C` | Profundidade e painéis |
| `--rhaya-silver-light` | `#D9E2F0` | Elementos claros |
| `--rhaya-text` | `#F4F7FF` | Texto de alta legibilidade |
| `--rhaya-muted` | `#AAB8D2` | Texto auxiliar |
| `--rhaya-danger` | `#FF6B7A` | Erros e alertas críticos |

## Tipografia

- Display: `Space Grotesk`, fallback `Inter`, `system-ui`, `sans-serif`.
- Interface e texto: `Inter`, fallback `system-ui`, `sans-serif`.
- Dados/código: `JetBrains Mono`, fallback `ui-monospace`, `monospace`.

## Logos e personagens

- **NEEXUS:** símbolo `N` tecnológico em gradiente violeta → azul → ciano.
- **RHAYA:** `R` geométrico violeta → azul → ciano; protagonista de voz e UX.
- **PRIME:** tubarão antropomórfico em armadura grafite com símbolo de infinito
  luminoso no peito (`characters/prime-official.png` e `logos/prime-mark.svg`).
  Escudeiro e companheiro visual; nunca substitui RHAYA nem SHARKIA.
- **Retrato oficial RHAYA:** `characters/rhaya-official.jpg` (1024×1024).

## Acessibilidade

Texto principal `#F4F7FF` sobre `#101629`; validar contraste WCAG 2.2 AA por
componente. Nunca comunicar estado apenas por cor e nunca criar botões sem
função real.
