# BassLab Studio

Aplicativo web estático em português para criar e praticar frases **originais** de contrabaixo, com motor procedural de teoria musical e síntese Web Audio. Sem contas externas, bibliotecas, chaves ou dependências.

## Executar
Abra `index.html` no navegador para uso local, ou sirva a pasta do repositório via HTTPS. Em GitHub Pages, publique a branch `main` na raiz do repositório; em Settings → Pages, escolha Deploy from a branch → main → /(root). A publicação HTTPS permite cache offline após a primeira visita. A biblioteca e configurações ficam no armazenamento local do navegador.

## Recursos
- 12 tonalidades, pentatônicas maior e menor, blues menor, escalas maior e menor natural.
- 4 níveis, 6 estilos, 1–8 compassos, progressões harmônicas e técnicas.
- Baixo de quatro ou cinco cordas com afinação padrão; casas 0–17 visíveis.
- Motor garante altura da escala, duração de 4/4 e posições de digitação válidas; prefere notas do acorde em tempos fortes.
- Síntese de contrabaixo com glide de slide, envelopes de legato, sons percussivos de ghost, slap e pop. Não é gravação de um instrumento real.
- Tablatura, graus, loop, controle BPM, metrônomo, acompanhamento harmônico, análise e treino de ouvido.
- Exportação TXT e MIDI (MIDI registra alturas e ritmo; técnicas contínuas e timbre dependem do instrumento virtual externo).
- Favoritas e histórico locais, uso responsivo em computador e celular.

## Arquivos
- `index.html`: estrutura e interface
- `styles.css`: design responsivo
- `engine.js`: teoria, digitação e geração de frases
- `app.js`: interface, áudio, prática, histórico e exportação
- `sw.js`, `manifest.webmanifest`, `icon.svg`: PWA e cache

O conteúdo musical é criado pela lógica de exercícios, não extraído de gravações ou repertório protegido.


## Aplicativo Android (APK)

O projeto Android inclui os mesmos arquivos web, de forma local e offline, num aplicativo instalável com nome e ícone próprios. A exportação de tablatura e MIDI usa o seletor de arquivos nativo do Android.

- **Download:** [Releases](https://github.com/loypsloyps-design/BassLab-Studio/releases) — arquivo `BassLab-Studio.apk`.
- **Build automático:** [Actions](https://github.com/loypsloyps-design/BassLab-Studio/actions/workflows/android.yml). O fluxo testa a teoria, compila o APK, verifica sua assinatura e publica o arquivo em Releases.
- Compatibilidade: Android 6.0+ com Android System WebView atualizado.
- Para compilar localmente: JDK 17, Gradle 8.9, Android SDK 35; execute `gradle -p android :app:assembleDebug` na raiz.
- APK com assinatura de desenvolvimento, para instalação pessoal. Uma assinatura de distribuição permanente deverá ser configurada para atualizações compatíveis entre diferentes ambientes de build ou para publicação na Play Store.

## Modo Música (v1.1)

A aba **Música** permite importar um arquivo de áudio autorizado (MP3, WAV, M4A e formatos suportados pelo navegador), selecionar um trecho de 3 a 45 segundos, estimar tom, BPM e acordes, corrigir manualmente os parâmetros, e gerar uma frase original sobre a harmonia. É possível ouvir o trecho, o contrabaixo sintetizado ou ambos, ajustar a mixagem e abrir a frase no Estúdio para ver o braço, salvar e exportar. A análise é local, sem envio de áudio ou download de conteúdo por links.

A análise de gravações polifônicas é aproximada: assume compasso 4/4 e um acorde por compasso, sem separar instrumentos ou reproduzir a linha de baixo original. Ajuste o início, BPM e acordes quando a estimativa não se encaixar. As frases são criadas por regras de escala e harmonia, não copiadas do áudio.
