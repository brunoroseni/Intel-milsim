# INTEL — Tactical Data Terminal

**Terminal digital de operações para Airsoft e Military Simulation (Milsim).**

![Platform](https://img.shields.io/badge/Platform-Android-3DDC84)
![Tauri](https://img.shields.io/badge/Tauri-2.0-FFC131)
![Rust](https://img.shields.io/badge/Rust-Native-orange)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E)
![Offline](https://img.shields.io/badge/Offline-100%25-556B2F)

---

## Sobre o projeto

O **INTEL — Tactical Data Terminal** é um aplicativo desenvolvido para proporcionar maior imersão, interatividade e dinamismo às operações de Airsoft Milsim, por meio da digitalização de objetivos e da simulação de procedimentos de extração de inteligência.

O aplicativo transforma um dispositivo Android em um terminal eletrônico fictício de transferência de dados, permitindo que organizadores incorporem objetivos digitais às suas operações, substituindo ou complementando os tradicionais objetivos físicos.

Sua interface foi desenvolvida com uma identidade visual militar minimalista, inspirada na estética de terminais operacionais e interfaces de jogos como Battlefield 4 e Call of Duty: Modern Warfare 2 (2009), sem utilizar recursos proprietários desses jogos.

## Objetivo

O INTEL tem como propósito ampliar as possibilidades de criação de cenários imersivos no Airsoft, oferecendo uma ferramenta tecnológica acessível, configurável e independente de infraestrutura externa.

O projeto foi concebido a partir de cinco princípios fundamentais:

- **Imersão:** proporcionar uma experiência visual e sonora coerente com o ambiente Milsim.
- **Simplicidade:** oferecer uma interface intuitiva, funcional e objetiva.
- **Autonomia:** permitir operações completamente offline.
- **Flexibilidade:** possibilitar a personalização dos parâmetros de cada missão.
- **Acessibilidade:** buscar compatibilidade com dispositivos Android, inclusive aparelhos mais antigos e de baixo desempenho.

## Funcionalidades

### Extração de inteligência

O sistema simula a transferência de um pacote de informações digitais, utilizando um cronômetro regressivo e uma barra de progresso em tempo real.

A duração da transferência pode ser configurada pelo administrador, permitindo adaptar o terminal às regras e características de cada operação.

Durante a extração, o aplicativo apresenta:

- Cronômetro regressivo.
- Barra de progresso dinâmica.
- Porcentagem de dados transferidos.
- Indicadores de estado operacional.
- Efeitos sonoros e notificações por voz.
- Opção de interrupção mediante confirmação.

Uma transferência interrompida perde integralmente seu progresso, retornando ao estado inicial.

Ao concluir a extração, o terminal permanece bloqueado até que um administrador autorize o encerramento da operação.

### Eventos aleatórios

O INTEL possui um sistema de intercorrências simuladas que introduz imprevisibilidade durante a transferência.

| Evento | Consequência |
|---|---|
| Instabilidade de conexão | Interrupção temporária de 15 segundos. |
| Pacote de dados corrompido | Perda de 8% do progresso total. |
| Reconexão necessária | Solicitação de confirmação manual. |
| Interferência de sinal | Redução temporária da velocidade de transferência. |

Os eventos podem ser habilitados ou desabilitados nas configurações administrativas.

Também é possível determinar sua intensidade:

- Desativada.
- Baixa.
- Moderada.
- Alta.

Todos os eventos são simulados internamente, sem depender de conexões de rede ou serviços externos.

### Código de extração personalizado

A partir da versão 1.1.0, o administrador pode habilitar a exibição de um código de extração e definir antecipadamente o valor que será apresentado após a conclusão bem-sucedida da transferência.

- Código alfanumérico de 1 a 32 caracteres, composto por letras de A a Z (maiúsculas ou minúsculas) e números de 0 a 9.
- Campo de configuração oculto por padrão, com ícone de olho para mostrar ou ocultar seu conteúdo.
- Preservação de maiúsculas, minúsculas e zeros à esquerda.
- Armazenamento local e utilização do código configurado no início da operação.
- Exibição somente após atingir 100% da extração, durante o uso normal da tela de operação.
- Registro do código no histórico administrativo após a conclusão.

O código pode ser utilizado pelos organizadores como comprovante de conclusão do objetivo digital, conforme as regras da operação. A geração aleatória de seis dígitos das versões anteriores foi substituída pelo código personalizado.

Ao atualizar uma instalação anterior sem código personalizado, será necessário habilitar novamente a opção e informar um código válido para as próximas operações. Os resultados históricos já registrados são preservados quando os dados locais da instalação são mantidos.

### Controle administrativo

O acesso às configurações e o encerramento de operações são protegidos por autenticação administrativa.

A senha é definida durante a primeira inicialização do aplicativo e armazenada utilizando derivação criptográfica PBKDF2-SHA256, com salt aleatório e 210.000 iterações.

Entre os parâmetros administrativos disponíveis estão:

- Duração da extração.
- Alteração de senha.
- Ativação de eventos aleatórios.
- Intensidade dos eventos.
- Exibição e definição do código de extração personalizado.
- Efeitos sonoros.
- Locuções operacionais.
- Feedback háptico.
- Brilho da tela.

### Histórico de operações

O aplicativo mantém um histórico local das operações realizadas, permitindo consultar informações como:

- Horário de início e encerramento.
- Tentativas de extração.
- Interrupções.
- Eventos aleatórios.
- Resultado da operação.
- Código de extração concluída, quando habilitado.

### Persistência e recuperação

As configurações e o estado operacional são armazenados localmente no dispositivo.

Caso o aplicativo seja fechado acidentalmente, o sistema procura recuperar a operação anterior, preservando seu estado e recalculando o progresso da transferência conforme o tempo transcorrido.

### Experiência audiovisual

O INTEL utiliza uma identidade audiovisual própria, composta por:

- Interface militar minimalista.
- Paleta de cores em verde-oliva, preto e âmbar.
- Indicadores operacionais.
- Efeitos sonoros eletrônicos.
- Locuções sintetizadas em português brasileiro.
- Efeitos de comunicação por rádio.
- Feedback por vibração.

Os arquivos de voz são armazenados localmente e podem ser personalizados mediante substituição dos respectivos arquivos de áudio.

### Integração nativa com Android

O aplicativo incorpora recursos nativos destinados a melhorar a experiência durante sua utilização:

- Modo imersivo em tela cheia.
- Orientação vertical.
- Indicador dinâmico de bateria.
- Identificação do estado de carregamento.
- Manutenção da tela ligada.
- Controle de brilho.
- Bloqueio de zoom dentro da interface.
- Restrição de navegação acidental durante uma operação.

## Arquitetura tecnológica

O INTEL foi construído utilizando uma arquitetura híbrida, combinando tecnologias web com uma camada de integração nativa.

| Tecnologia | Responsabilidade |
|---|---|
| HTML5 | Estrutura da interface. |
| CSS3 | Estilização, responsividade e identidade visual. |
| JavaScript Vanilla | Lógica de negócio, cronômetro e gerenciamento de estados. |
| Rust | Camada nativa do aplicativo. |
| Tauri 2 | Integração entre a interface web e a plataforma Android. |
| Kotlin | Integração com recursos específicos do Android. |
| Web Crypto API | Derivação criptográfica da senha administrativa. |
| LocalStorage | Persistência local de configurações e operações. |
| GitHub Actions | Automação de compilação e distribuição. |

A interface utiliza a WebView nativa do Android, evitando a necessidade de incorporar um navegador completo ao aplicativo.

O frontend foi desenvolvido sem frameworks JavaScript e sem dependências externas de execução, priorizando simplicidade, portabilidade e baixo consumo de recursos.

## Funcionamento offline

O INTEL foi projetado para operar de maneira autônoma, inclusive em ambientes sem cobertura de internet.

Todos os recursos necessários são incorporados ao aplicativo:

- Interface gráfica.
- Lógica de processamento.
- Arquivos de áudio.
- Sistema de autenticação.
- Configurações.
- Histórico.
- Eventos simulados.

Não há necessidade de servidor, banco de dados remoto, serviços em nuvem, APIs externas ou conexão permanente com a internet.

O aplicativo também não incorpora publicidade, telemetria ou mecanismos de rastreamento.

## Estrutura do projeto

O código-fonte base encontra-se em `INTEL-v1.0.0-Tauri2.zip`. Dentro do pacote, os componentes estão organizados da seguinte forma:

- `web/` — Interface e lógica da aplicação.
- `web/audio/` — Arquivos de áudio e locuções.
- `web/engine.js` — Máquina de estados da transferência.
- `web/app.js` — Gerenciamento da interface e das operações.
- `android/` — Personalizações nativas do Android.
- `src-tauri/` — Implementação Rust e configurações do Tauri.
- `scripts/` — Automação de preparação e compilação.
- `tests/` — Testes automatizados.

No repositório:

- `patches/custom-extraction-code.py` — Atualização do código de extração personalizado, aplicada às fontes base antes da compilação.
- `.github/workflows/` — Pipeline de integração e distribuição contínua.

Para preparar localmente as fontes atualizadas, extraia o ZIP e execute a partir da raiz do repositório, com Python 3 e Node.js disponíveis:

```bash
python3 patches/custom-extraction-code.py INTEL
cd INTEL
npm test
npm run preview
```

A atualização deve ser aplicada uma única vez sobre uma cópia recém-extraída do código-base.

## Download e instalação

As versões compiladas são disponibilizadas na seção [Releases](https://github.com/brunoroseni/Intel-milsim/releases) deste repositório.

A distribuição foi configurada para contemplar as seguintes arquiteturas Android:

| Arquitetura | Plataforma |
|---|---|
| armeabi-v7a | ARM de 32 bits. |
| arm64-v8a | ARM de 64 bits. |
| Universal ARM | Ambas as arquiteturas em um único APK. |

A disponibilidade de cada arquitetura depende da versão publicada.

Para instalar, baixe o APK correspondente ao dispositivo e autorize a instalação pelo Android, quando solicitado. Builds de debug podem usar chaves de assinatura diferentes entre compilações; uma eventual desinstalação apaga os dados locais.

## Compilação e distribuição

O projeto utiliza GitHub Actions para automatizar a geração e publicação de novas versões.

A pipeline contempla:

1. Preparação do ambiente de desenvolvimento e aplicação das atualizações de código.
2. Configuração do Node.js, Rust, Java, Android SDK e NDK.
3. Aplicação do versionamento.
4. Execução dos testes automatizados.
5. Compilação das bibliotecas nativas.
6. Geração do APK.
7. Verificação da assinatura e das arquiteturas.
8. Geração do checksum SHA-256.
9. Publicação da versão no GitHub Releases.

O projeto adota versionamento semântico (SemVer), utilizando o formato `MAJOR.MINOR.PATCH`.

## Segurança e privacidade

O INTEL armazena suas informações exclusivamente no dispositivo em que está instalado.

A autenticação administrativa foi projetada para restringir alterações e encerramentos não autorizados durante o uso convencional do aplicativo.

Entretanto, essa proteção não constitui um sistema inviolável de segurança, gerenciamento corporativo de dispositivos ou modo quiosque.

O código de extração é uma informação de jogo armazenada localmente. O campo oculto oferece privacidade visual, não criptografia; não deve ser utilizado para armazenar senhas reais ou informações sensíveis.

O aplicativo também não realiza transferência de informações classificadas reais. Todos os procedimentos de inteligência, comunicação, conexão e extração são simulações destinadas ao ambiente recreativo.

## Desenvolvimento

O projeto foi concebido para evoluir continuamente, preservando sua arquitetura modular, independência de infraestrutura externa e facilidade de distribuição.

Futuras versões poderão ampliar os recursos de personalização, os modos de operação, a integração entre dispositivos e as possibilidades de criação de objetivos digitais.

---

**INTEL — Tactical Data Terminal**

*Technology for immersive operations.*
