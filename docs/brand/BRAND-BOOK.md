# NEEXUS / RHAYA — Brand Book 1.0

**Versão:** 1.0  
**Data:** 2026-12-13  
**Status:** Kit inicial editável produzido; revisão final e homologação humana pendentes.  
**Repositório de destino:** `E:\GITHUB\RhayaI.a` (não acessado nesta entrega).

## 1. Arquitetura de marcas

- **NEEXUS**: marca guarda-chuva, ecossistema e plataforma.
- **RHAYA**: marca de produto, assistente inteligente e protagonista de voz/UX.
- **PRIME**: mascote, companheiro e escudeiro de RHAYA; pode conduzir experiências de ajuda, boas-vindas, dicas e comunicação de segurança, **mas não é um segundo orquestrador nem executa ferramentas por conta própria**.
- **SHARKIA CORE**: única camada técnica de orquestração de IA e decisões de ferramentas; detalhes privados não devem aparecer na UI normal.
- **SHARK AGENTS**: CARCHA, TIGRA, SPHYRA, MAKO e AZURA como agentes especializados subordinados ao SHARKIA.

## 2. Propósito

Inteligência aplicada a pessoas e organizações com uma interface humana acessível, segura e orientada à realização de tarefas autorizadas.

**Slogan RHAYA:** “Inteligência que entende. Presença que transforma.”  
**Papel de PRIME:** “Seu agente e escudeiro inteligente.” (assinatura complementar, não substitui o slogan).

## 3. Personalidade

RHAYA: acolhedora, analítica, clara, proativa sem invadir autonomia, confiável, responsável.  
PRIME: leal, protetor, amigável, atento, objetivo, confiante sem agressividade. Não usar humor inadequado em erros ou incidentes graves.

## 4. Cores oficiais

| Token | Nome | HEX | Uso |
|---|---|---|---|
| `--rhaya-violet` | RHAYA Violet | #885BFF | protagonismo da assistente |
| `--rhaya-electric-blue` | Electric Blue | #299FFF | ações e conectividade |
| `--rhaya-neural-cyan` | Neural Cyan | #42D9F5 | indicadores, foco e inteligência |
| `--rhaya-midnight` | Midnight | #101629 | fundos escuros |
| `--rhaya-deep-purple` | Deep Purple | #34205C | profundidade |
| `--rhaya-silver-light` | Silver Light | #D9E2F0 | superfícies/textos secundários |
| `--rhaya-text` | Foreground | #F4F7FF | texto de alta legibilidade |
| `--rhaya-muted` | Muted | #AAB8D2 | textos auxiliares |

As cores são tokens de marca; **não** são garantia automática de contraste WCAG 2.2 AA em todas as combinações. Validar cada componente.

## 5. Tipografia

1. **Space Grotesk** — títulos, landing, wordmarks como texto editável.
2. **Inter** — textos, botões, componentes e mensagens.
3. **JetBrains Mono** — código, identificadores e telemetria em telas técnicas autorizadas.

O ZIP não distribui arquivos binários de fonte. Antes da publicação, instalar/hospedar fontes conforme licença aplicável ou utilizar stacks de fallback.

## 6. Símbolo e assinatura

A marca RHAYA utiliza um **R geométrico** em gradiente violeta → azul → ciano. NEEXUS tem **N tecnológico** e PRIME utiliza o **escudo com infinito**. Arquivos em `assets/logos/svg/` são vetoriais editáveis e possuem exports em `assets/logos/png/`.

Logotipos horizontais com fundo incorporado são adequados para aplicações em cards; o arquivo `rhaya-wordmark-transparent.svg` permite composição sem o retângulo de fundo. Textos de wordmark usam fontes externas/fallback e não foram convertidos em contornos: revisar rendering antes de impressão profissional.

### Regras rápidas

- Mínimo de 24px para ícone; 140px para wordmark legível em telas.
- Área de proteção mínima recomendada: 12,5% da altura do símbolo em todos os lados.
- Não esticar, inclinar, recolorir indiscriminadamente ou adicionar sombras pesadas.
- Evitar posicionar conteúdo sobre o rosto de RHAYA ou sobre o mascote PRIME.
- Não confundir o escudo do PRIME com um indicador de segurança garantida.

## 7. Sistema de personagens

### RHAYA

Personagem digital feminina original com cabelo violeta em corte reto e franja, sorriso natural, olhar expressivo, figurino futurista azul-marinho e acentos luminosos violeta/ciano. Tom humano, profissional, acessível e não infantilizado. Não presumir sem autorização reprodução fiel de pessoa real da referência estética.

### PRIME

Tubarão antropomórfico tecnologizado, armadura grafite metálica, iluminação azul/ciano e violeta, olhos azul-elétrico e símbolo de infinito no tórax. A referência visual original fornecida foi incluída **inalterada** no pacote. PRIME acompanha RHAYA como escudeiro, oferece orientação, presença de marca e estados de assistência visual. Qualquer execução real passa por contratos, autenticação, aprovações e políticas SHARKIA.

### Personagens em conjunto

RHAYA deve ser a protagonista do diálogo. PRIME ocupa a posição de apoio, podendo surgir como indicação de suporte, guia de onboarding, companhia, orientação de segurança ou estado de tarefa supervisionada. Nunca deslocar RHAYA da função de assistente principal.

## 8. Voz e microcopy

- RHAYA: “Olá! Eu sou RHAYA. Como posso ajudar?”
- PRIME: “Estou ao seu lado. Vamos conferir os próximos passos?”
- Tarefa em processamento: “Analisando sua solicitação…”
- Necessita permissão: “Preciso da sua autorização antes de continuar.”
- Falha de operação: “Não foi possível concluir. Veja o motivo e tente novamente.”
- Conclusão: “A operação foi concluída.” — **somente mediante confirmação técnica**.

## 9. Aplicações

WebApp, desktop, mobile, favicon/PWA, materiais de apresentação e social, documentação de produto e onboarding. Os templates gerados são exemplos exportados, devem ser revisados quanto a copy e qualidade antes do uso público.

## 10. Disponibilidade e governança

Nome, símbolo e expressão comercial ainda requerem verificações de disponibilidade no INPI, domínios, perfis e eventual colisão com outras marcas. Registrar proveniência dos assets, direito de uso das imagens, decisões de voz e aprovações de publicidade. Referências conceituais não equivalem a fontes vetoriais definitivas ou arquivos 3D.

## 11. Estados de entrega

**Disponíveis:** SVG editáveis, PNG renderizados, ícones/favicon, hero conceitual RHAYA+PRIME, imagem do PRIME fornecida, banners sociais, componentes React/CSS, identidade JSON, manual e preview offline.  
**Não produzidos:** modelos 3D GLB/FBX, rig facial, visemas e animações, fontes licenciadas, sistema completo de interface, campanhas comerciais definitivas, registro de marca, validação jurídica e homologação em navegador/Windows do usuário.
