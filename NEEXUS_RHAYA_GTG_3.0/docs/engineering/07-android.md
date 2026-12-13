# Android — decisão condicional de plataforma

**Estado:** FUTURO / NÃO APROVADO como desenvolvimento imediato da RHAYA. Este documento preserva diretrizes do master reutilizável; não determina troca do stack já definido.

## Alternativas a comparar por ADR

1. Android nativo Java: Android Studio, Gradle, AndroidX, ViewModel, Room, WorkManager, HTTP client, layouts XML/Material.
2. Capacitor com ponte Java para recursos nativos estritamente necessários.
3. React Native ou outras opções, somente se houver justificativa de produto e avaliação de custo/qualidade.

Java **não** é JavaScript. Backend Python/Node e frontend React não impõem Java no Android. Web e mobile compartilham contratos de API, não necessariamente código.

## Segurança e QA (se ativado)

Android Keystore, escopo por usuário, regras de privacidade, permissões explícitas de microfone/câmera, MASVS, builds reprodutíveis, emulador e dispositivo físico, APK de teste, AAB assinado com segredo protegido. Hostinger não substitui Android Studio nem Play Console. Não produzir chaves de assinatura automaticamente.
