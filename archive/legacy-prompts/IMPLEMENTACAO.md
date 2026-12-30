# Integração no projeto `E:\GITHUB\RhayaI.a`

O pacote não acessa nem modifica automaticamente o repositório Windows. Cópia manual/revisada:

```text
E:\GITHUB\RhayaI.a\
  docs/brand/                <- conteúdo de brand/*.md e identity.json
  packages/brand/            <- tokens, componentes, metadados
  apps/command-center/public/brand/
                             <- SVGs, PNGs, imagens de personagens e ícones necessários
```

Se o repositório já contiver versões dessas pastas, revisar diferenças e preservar alterações válidas. Não enviar `assets/references/` e manuais internos ao bundle público.

### React/Vite

```tsx
import { RhayaLogo } from './components/RhayaLogo';
import { PrimeBadge } from './components/PrimeBadge';
import './styles/rhaya-tokens.css';

export function Header() {
  return <header><RhayaLogo /><PrimeBadge label="Escudeiro" /></header>;
}
```

### Next.js

Copiar componentes para o workspace do App Router e importar CSS global em `app/layout.tsx`. Verificar nomes de paths e estratégia de otimização de imagem.

### PWA

Copiar o manifesto em `public/manifest.webmanifest` e os ícones necessários para `public/brand/`; ajustar `start_url` e estratégia offline à aplicação real.

### Segurança

Imagens e UI nunca autorizam ações. O servidor valida identidade, tenant, autorização, escopo da ferramenta e política de execução. Não armazenar credenciais em tokens CSS, JS público ou arquivos de branding.

### Validação

- Abrir `preview/index.html` para conferir o design.
- Revisar cores/contraste e legibilidade em dispositivos reais.
- Validar comportamento do app após incorporar componentes.
- Registrar aprovação de design e origem dos assets.
