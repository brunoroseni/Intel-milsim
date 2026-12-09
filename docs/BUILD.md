# INTEL — Tactical Data Terminal 1.1.0
Aplicativo de objetivo fictício para partidas de airsoft. HTML/CSS/JS vanilla, shell Rust/Tauri 2 e integração Android em Kotlin. Nenhum backend, CDN ou conexão de internet durante a partida.

## Testar no PC sem instalar o Tauri
Com Node.js instalado, na raiz do projeto:

```powershell
npm run preview
```
Abra http://localhost:4173 no navegador. Configure sua senha ADM no primeiro acesso. Também é possível gerar um HTML único com `npm run standalone` e abrir o arquivo INTEL.html em um navegador compatível com Web Crypto e localStorage. Se o navegador não permitir essas APIs em arquivos locais, use o servidor local. O HTML é offline, inclusive os arquivos de voz. A versão web depende do navegador para bateria, vibração e Wake Lock; o ajuste de brilho e o modo imersivo são nativos do Android.

## Gerar APK (Windows)
Pré-requisitos: Node.js, Rust via rustup, Microsoft C++ Build Tools, Android Studio com SDK, Platform Tools, Build Tools e NDK side-by-side. Configure as variáveis JAVA_HOME, ANDROID_HOME e NDK_HOME de acordo com o seu ambiente. O Android Studio fornece o JDK em `jbr`. Consulte https://v2.tauri.app/start/prerequisites/ para os requisitos atuais e https://v2.tauri.app/reference/cli/ para os comandos.

```powershell
rustup target add aarch64-linux-android armv7-linux-androideabi
npm install
npm run android:init
npm run android:apk
```

`android:init` cria o projeto Gradle gerado e aplica o MainActivity customizado e o manifesto. Execute apenas na primeira inicialização. `android:apk` reaplica os ajustes e solicita APK debug universal ARM32/ARM64. Procure em `src-tauri/gen/android/app/build/outputs/apk/`:

```powershell
Get-ChildItem .\src-tauri\gen\android\app\build\outputs\apk -Recurse -Filter *.apk
```

Instale o APK debug no aparelho Android ARM32 ou ARM64; para outras arquiteturas, consulte `npm run tauri -- android build --help`. Para distribuir uma versão release, configure a assinatura Android. A compilação inicial requer internet para obter dependências; o aplicativo instalado não. O ambiente de criação não possui Rust nem SDK/NDK Android; o código nativo e a geração do APK não foram compilados ou validados em aparelho. A CLI e as crates usam a série 2.x; gere e mantenha os lockfiles após a primeira compilação bem-sucedida.

## Operação
1. Defina senha ADM de 4 a 64 caracteres no primeiro acesso. Não existe senha padrão. Guarde a senha.
2. Entre em Configurações (senha obrigatória). Ajuste duração, código alfanumérico opcional definido pelo administrador, eventos negativos, áudio, voz, haptic e brilho. Tempo padrão: 05:00; eventos e código desativados por padrão.
3. Iniciar abre uma operação; Extrair Intel inicia o cronômetro. Interromper Intel pede confirmação, mas não senha. Enquanto a confirmação estiver aberta, o cronômetro continua. Confirmar descarta o progresso inteiro. Uma nova tentativa pode ser iniciada imediatamente.
4. Ao atingir 100%, o terminal permanece bloqueado. Caso habilitado, exibe o código alfanumérico configurado, que pode ser comunicado ao árbitro. Não verifica entrega física nem sincroniza com outros celulares.
5. O ícone no canto superior esquerdo abre autenticação ADM para encerrar a operação. O histórico mantém horários, tentativas, interrupções, eventos, conclusão, resultado e código. Uma operação encerrada antes de completar é registrada como encerrada, não como sucesso.

Eventos: pausa de 15s; perda de 8% do total; reconexão manual; redução de velocidade pela metade durante 20s. Intensidade baixa 0–1, média 1–3, alta 2–5 eventos planejados por tentativa. Nenhum evento positivo. Um cronômetro com eventos habilitados pode levar mais tempo que a duração nominal.

## Persistência e limites
O armazenamento é local (localStorage da origem do aplicativo). A senha usa PBKDF2-SHA256, 210 mil iterações, salt aleatório. Não é proteção contra acesso físico privilegiado, limpeza dos dados do app, depuração ou alteração do relógio. A sessão persiste e a transferência usa o relógio do aparelho para recuperar o tempo; uma reconexão manual pendente continua bloqueada após reabertura. Alterar o relógio para frente pode adiantar o cronômetro, por isso mantenha o aparelho sob supervisão do árbitro. Não é modo quiosque inviolável: o sistema Android pode permitir Home, gestos do sistema, desligamento, fechamento forçado e outras ações. Não há backup/exportação nesta versão; a limpeza de dados apaga histórico e senha. O histórico não é um log forense. Ao usar a versão HTML em mais de uma aba, evite operações simultâneas.

Vozes em português brasileiro sintetizadas com eSpeak, pré-renderizadas em MP3 com filtro de rádio; não dependem de TTS online. São vozes sintéticas, não gravações humanas. A UI é original, inspirada em estética militar oliva e âmbar; não utiliza material dos jogos citados.

## Testes
`npm test` executa 14 testes unitários da máquina de estados (conclusão, bloqueio, cancelamento, recuperação, quatro falhas, relógio, código e configuração congelada, intensidade). Execute os testes para validar a versão atual. `tests/browser_smoke.py` contém um ensaio de interface, dependente de Python Playwright e Chromium, não concluído neste ambiente porque a política do navegador bloqueou a navegação local. Antes de usar em campo, validar no Android: primeira senha, bateria real, recarga, tela acesa, zoom, botão voltar, áudio, recuperação, modo avião, código, eventos e histórico. O teste unitário não valida a integração nativa.
