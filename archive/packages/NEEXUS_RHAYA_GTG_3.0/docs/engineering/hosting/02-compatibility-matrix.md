# Matriz de compatibilidade por componente

| Componente | Destino candidato | Confirmação necessária | Estado |
|---|---|---|---|
| React/Vite SPA | Hosting web estático | build `dist`, SPA fallback, HTTPS | UNKNOWN |
| Next.js SSR | WebApp Node gerenciada ou VPS | preset, runtime, processo, memória | UNKNOWN |
| Application API Node | Managed Node ou VPS | processos, portas, secrets, workers | UNKNOWN |
| SHARKIA FastAPI | VPS | Python, workers, rede, SSL interno | UNKNOWN |
| PostgreSQL + pgvector | VPS/DB externo | extensão, backups, acessos | UNKNOWN |
| Modelos locais/GPU | Windows/VPS compatível | GPU, VRAM, licença, recursos | UNKNOWN |
| Tauri desktop | Windows | instalador local, assinatura, permissões | UNKNOWN |
| Android | Android Studio/CI | build/assinatura, Play Console | FUTURO |

A matriz não equivale a compromisso ou garantia do provedor.
