# MOD-PRIME — Companheiro e escudeiro da RHAYA

**Estado:** especificação inicial; sem código implementado.

## Objetivo

Representar PRIME como personagem amigável e escudeiro fiel que acompanha RHAYA na interface e explica o progresso de ações autorizadas, sem competir com sua identidade ou a autoridade SHARKIA.

## Regras e limites

- PRIME pode exibir dicas, estados e contexto aprovados; ações reais são iniciadas por fluxos autenticados do produto e autorizadas por SHARKIA.
- Não possuir tokens administrativos nem API de execução privilegiada apenas por ser personagem.
- Mensagens e gestos devem descrever o que foi efetivamente realizado; não inventar sucesso.
- Nunca confundir o personagem PRIME com o conceito **Skill Prime** do master genérico ou com PrimeSoft.
- Visuais: tubarão ciborgue humanoide em armadura grafite, LEDs azul/ciano/violeta, atitude guardiã e acolhedora; asset fornecido pelo usuário precisa de gestão de direitos e derivação técnica 2D/3D.

## Contratos de UI propostos

`PrimeState = idle | greeting | listening | assisting | awaiting_approval | success | warning | error`. Recebe estados públicos sanitizados, sem payloads internos/segredos.

## Testes e gates

Teste de acessibilidade do personagem, fallback 2D, estados corretos, zero ferramentas privilegiadas na UI, textos não enganosos; M1 para 2D, M5 para animações 3D. Rollback: remover componente mantendo RHAYA/SHARKIA funcionais.
