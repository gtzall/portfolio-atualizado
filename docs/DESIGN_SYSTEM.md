# DESIGN_SYSTEM — v0.16 "Carmim" (atual)

## v0.16: abertura em grade, para todo mundo

- **Abertura** (`sections/intro.js`), refeita a partir da colagem 23 (grade com caixas de código) e do xerox da 28: uma grade creme se desenha sobre a tinta, as células imprimem em degraus (fotos em cinza × carmim, xerox em papel, carmim chapado, a estrela carimbada), uma luz de scanner passa e a persona bate como adesivo. Um bloco de código a comanda linha por linha (`p.wake()`, `p.look(-1)`, `p.look(1)`, `p.smirk()`): o dev e o designer na mesma cena. No fim a folha rasga ao meio com fibra creme na borda, as metades saem para os lados e o adesivo perde o contorno no lugar da persona do hero. Grade 4×8 no celular, 8×5 no desktop.
- **No celular ela aparece**: antes ela pulava com movimento reduzido do sistema (comum no Android), com a aba já vista na sessão, com a rolagem restaurada e em rede lenta. Agora roda a cada carregamento pelo topo (menos troca de idioma e link para seção), o `<head>` volta a página ao topo e já pede as fotos, a cortina espera até 9 s, e o modo reduzido mostra a mesma folha montada só por esmaecimento.
- **Correção**: `.no-motion *` dava 1ms de transição a toda propriedade, e o GSAP lia valores no meio dela (opacidade 0, posição sem o `translate`). A abertura fica fora dessa regra e mede a persona do hero logo antes do adesivo entrar.

# DESIGN_SYSTEM — v0.15 "Carmim" (anterior)

## v0.15: abertura em colagem, pranchas reais, marca legível

- **Abertura** (`sections/intro.js`): sobre a tinta, seis recortes das fotos usadas no site (cinza × carmim, borda rasgada por `clip-path`) são colados um a um, com fita e um papel com a estrela; a persona entra como adesivo (contorno de papel por `drop-shadow`), acorda, olha e sorri. Os recortes voam para fora, a tinta rasga ao meio e o adesivo perde a borda no lugar exato da persona do hero. Uma vez por sessão, pulável, fade simples com movimento reduzido.
- **Marca gt**: Grenze Gotisch (`--f-mark`). O UnifrakturMaguntia em duas letras soltas lia como "JA"; os títulos continuam nele.
- **Designs**: uma prancha por projeto (portfólio, SADEC, QuizMaster, Garimpário, Conecta Campus) com capa, paleta, tipografia no próprio desenho, telas reais e a marca em três fundos. Cores, fontes e logos tirados do código de cada repositório; as fontes de fora só carregam quando a prancha abre. Os cartazes do portfólio usam as fotos que o site usa (colagem 23, medusa, rosácea).
- **Olho do contato**: íris carmim com pupila e brilho; segue o mouse, passeia sozinha quando ele para (ou no toque) e pisca devagar o bastante para ser visto.
- **Ferramentas no PC**: a foto dos óculos (retrato, 903 px) vira um painel à direita no tamanho dela, em vez de esticar na largura toda.

# DESIGN_SYSTEM — v0.14 "Carmim" (anterior)

## v0.14: a persona abre o site, fotos no lugar dos pontos
- **Abertura direto da persona** (`sections/intro.js`): carmim chapado, ela abre os olhos, olha para os lados, sorri de canto e uma grade de blocos (12×8; 6×10 no celular) vira em ondas a partir do rosto, revelando o hero com a persona já no mesmo lugar. Cerca de 2 s; clique, tecla ou toque acelera; uma vez por sessão e só para quem chega pelo topo; movimento reduzido vira um fade de 300 ms. Cada bloco vira uma vez só (nada pisca).
- **Sem retícula**: os pontos saíram de todo o site (hero, fotos de fundo, menu, ferramentas, contato, 404, capa). No lugar, foto em cinza multiplicada pelo carmim cheio: o branco vira carmim, nunca rosa.
- **Fotos por seção**: hero com colagem dele (ref 23, provisória até a cena do Higgsfield) e a faixa vertical vermelha das refs 21/31; ferramentas com os óculos de código (ref 27); 404 com o céu (ref 25); cartazes da página Designs com as refs 22, 26 e 28.
- **Designs** saiu da rolagem e virou página em tela cheia pelo menu (`#designs`), montada de `src/designs.js`: uma prancha por projeto de marca.
- **Limpeza**: órbita com 3 projetos publicados; estrela só nas aberturas (projetos e designs); ferramentas dizem onde ele usou (primeiro repositório e quantos mais) em vez de pontos; cartões de papel com o mesmo token (`--card-radius`, `--card-shadow`); o companheiro sai de cima de texto (vai para o canto livre quando a pose ou o scroll o põem sobre título, parágrafo ou etiqueta); relógio do rodapé removido.
- **Compartilhar**: `og:image` 1200×630 (`public/og.png`, gerada por `scripts/build-cover.mjs`). Pendente: URL absoluta quando houver domínio.

## v0.9.1: revisão (critique 26/40, audit 14/20) e refs
- **Sem marcas de design de IA**: rótulos em caixa-alta espaçada e mono saíram de nav, chips, filtros, cartões, interruptor, estudo de caso e rodapé (ficam na faixa do comp e no que é sistema); sem número nos cartões da órbita (não são sequência); sem ponto médio nos metadados; sem palavra solta em destaque no manifesto; sem fade de entrada nos saves (o preenchimento do nome é a revelação).
- **Carmim do começo ao fim**: manifesto com duotone carmim nas fotos dele (como os cartazes 21 e 31) e contato em carmim escuro com a rosácea. Tinta pura fica só em projetos.
- **Hero**: ao passar num projeto, a fala da persona vira a legenda dele; cartão em foco fica inteiro e na frente; cartões somem sob a caixa de diálogo e passam por trás da cabeça quando cobririam a boca; botões "pausar" e "apagar a luz" dizem a ação (WCAG 2.2.2); pixels e barras saíram do palco.
- **Filtros**: uma pílula carmim desliza até o filtro ativo (ref. motion tabs).
- **Robustez**: armazenamento bloqueado não derruba o site; o foco vai para o conteúdo ao pular a intro; a grade da intro troca no máximo 3 vezes por segundo (WCAG 2.3.1); retícula em 1x e parada no escuro; capas da órbita em 400 px.

## v0.9: carmim, persona no centro, intro em blocos
- **Cor**: o rosa saiu (o Gustavo não gosta). O carmim `#d7192d` é superfície, não só acento: palco do hero, intro e capa. Tinta escura puxada para o vinho nas seções escuras e papel creme nos adesivos, polaroid e recibo. Creme sobre `--red` dá 4,1:1: só texto grande. Texto pequeno em creme vai sobre `--red-deep` (6,8:1). Sobre tinta o destaque é `--red-hi` (5,2:1).
- **Persona recolorida, sem redesenho**: a pele rosa vira porcelana com sombra vermelha. `scripts/_tone.mjs` mapeia a luminância do desenho numa rampa (o sombreado original continua) e `build-persona.mjs` aplica nas texturas e na cor base. Boca, blush e brilhos trocados em `persona.js`.
- **Hero**: a persona no centro do palco carmim, com os projetos orbitando em volta, em profundidade (ref. 6g-studio e "3D Orbit Gallery"). A órbita gira sozinha, freia e a persona se interessa quando um projeto recebe cursor ou foco, ganha empurrão do scroll e gira no arrasto (mouse ou dedo). No celular vira um anel logo abaixo do rosto. Clicar abre o estudo de caso.
- **Interruptor "apagar a luz"**: o palco escurece e a luz do ponteiro vira lanterna (no celular, o dedo; no teclado, o foco do cartão). A persona se assusta e comenta.
- **Intro** (ref. vídeo "Portfolio Components" pt. 2): sem nome escrito. Uma grade carmim cobre a página e pisca em tinta enquanto carrega; os blocos sobre o rosto caem e a persona se monta com fatias deslocadas; ela acorda, olha em volta, se assusta e dá meio-sorriso; a grade abre em onda a partir do rosto. Cerca de 3 s.
- **Projetos**: os nomes se preenchem da esquerda para a direita com o scroll (ref. "Scroll Text Fill").
- **Capa do "Este portfólio"**: `scripts/build-cover.mjs` renderiza o SVG da persona no palco carmim (`public/img/portfolio-capa-*.webp`).

## v0.7: persona viajante, arquivo e imagens do Gustavo
- **Imagens**: todas as referências e fotos enviadas são criação do Gustavo (designer); podem entrar no site. A foto real entra no "sobre".
- **Persona viajante**: sai do hero voando e pousa numa pose por seção (manifesto, projetos seguindo o save, arquivo, sobre, contato), inclina com o scroll e amassa ao pousar. Expressões refeitas mais contidas (sem gota, veia, "!" ou espiral).
- **Arquivo**: seção nova com 7 peças dele num carrossel curvo 3D (scroll + arrastar).
- **Sobre**: foto real com modos térmico, raio-x, eco e CRT; a persona do polaroid se desmonta em camadas no hover.
- **Fundos**: manifesto luzes, ruínas, medusa; contato com a rosácea gerada no Higgsfield (marca d'água recortada).
- **Movimento**: brilho varrendo botões, nomes dos saves distorcem com a velocidade do scroll.


## v0.6: auditoria impeccable + 21st.dev
- **Fontes da rodada**: PRODUCT.md (a confirmar), critique (27/40 Nielsen) e audit (13/20) do impeccable, sites cesaroeduardo/palletism/designeer (akuga-vfx está fora do ar).
- **21st.dev**: shader de retícula "Halftone Dots" (Paper Shaders, Apache-2.0) portado para vanilla em src/shader.js, no painel rosa do hero, reagindo ao cursor e pausando fora da tela; padrão "Morphing Cursor" nos títulos góticos (círculo revela outra palavra: projetos→saves, sobre→eu, vamos conversar→me chama).
- **Persona mais fluida**: respiração e pulo no elemento <svg> (compositor, sem repintar); cabelo só com atraso na virada de cabeça; tempos escalonados com expo.out (olhos, rosto, cabelo); olhadinhas sozinhas quando o cursor some; pulo com amassadinho, sem bounce.
- **Menos ruído**: hero sem pulsos, correntes balançando, pixels piscando e flash do código de barras; sem refração SVG; grão estático; blur só em dois momentos.
- **VN de verdade**: caixa de diálogo sólida com borda vinho, sombra dura e plaquinha "gustavo"; dock em tinta sólida.
- **Acessibilidade**: foco visível nas escolhas, filtros com aria-pressed e contagem anunciada, intro com inert, contraste do contato corrigido, sem travessões na copy, alvos do rodapé com 24px.
- **Cases**: anterior/próximo, link direto #save-id, nome em sans.


## v0.5: identidade e projetos reais
- **Identidade**: o hero continua o comp (creme e rosa). O resto do site é tinta escura com as fotos de referência do Gustavo como fundo, todas com o mesmo tratamento (`.bgph`: escurecidas, retícula de impressão e vinheta). Fotos: luzes, campo, íris (manifesto), flores (projetos), aquarela (sobre), céu (contato), íris (404). Licença das fotos ainda a confirmar.
- **Tipografia**: 3 famílias. UnifrakturMaguntia nos títulos de seção (minúsculos, com a estrela de 4 pontas do comp: `.sect-title`), Hanken Grotesk (texto e frases grandes em 800 caixa-alta), IBM Plex Mono (rótulos de sistema). Bodoni e Herr Von Muellerhoff saíram.
- **Projetos como saves**: `src/projects.js` traz SADEC, QuizMaster (TCC), Garimpário, Conecta Campus e este portfólio, com dados só dos READMEs públicos de github.com/gtzall. O que falta ("sua parte", resultado) aparece marcado como pendente. Lista de saves com prévia que segue o cursor e um único `<dialog>` de estudo de caso com links para o site e o código.
- **Menos ruído**: sem luz seguindo o cursor, sem a grade inclinando no scroll e com o desfoque da borda reduzido a 2 camadas.
- **Acabamento**: a intro espera o carregamento real (com teto de 3,5 s), o título da aba muda quando a pessoa sai, há favicon, uma página 404 com a persona tonta, botões magnéticos e a narração do companheiro por seção. O hero no celular sobrepõe a persona à estrela.
- **Scroll**: Lenis (suave, com inércia). Ele fica desligado com movimento reduzido; o botão do rodapé liga de novo.


O Gustavo aparece **só pelo avatar** que ele desenhou (comp em `assets-src/avatar/comp.png`). A foto real saiu do site. O hero copia a composição do comp: painel creme com o avatar e o halo, painel rosa com a estrela, as correntes e o código de barras, e uma faixa com o logo gt, as informações, a navegação e o globo.

## Persona (avatar vetorizado com reações)
O avatar foi redesenhado em camadas a partir do comp, para poder mudar de expressão.
- `scripts/build-persona.mjs` separa o desenho em cabelo (3 tons), rosto, orelhas, queixo, sobrancelhas e delineado e vetoriza cada camada (imagetracerjs, licença Unlicense). O sombreado suave da pele e do nariz vira duas texturas pequenas (`public/img/persona-skin.webp`, `persona-nose.webp`), recortadas pelos contornos vetoriais. A pele por baixo de olhos, boca e sobrancelhas é refeita, então nada "fantasma" aparece quando eles se mexem. Saída: `src/persona-art.js`.
- `src/persona.js` monta o rig: as camadas fixas ficam num sprite único (`<use>`); olhos, boca, blush e efeitos são de cada instância.
  - **Olhos**: abertura recortada, íris que segue o cursor, piscar, olhos felizes (^ ^), fechados, espirais.
  - **Boca paramétrica**: largura, sorriso, abertura, dentes, língua e o piercing de lábio acompanhando; é ela que faz a fala.
  - **Cabeça**: virar com paralaxe entre camadas (traços, nariz, orelhas e cabelo andam em velocidades diferentes), respiração e cabelo balançando.
  - **Expressões**: neutra (a do desenho), sorriso, tímido, feliz, riso, surpreso, interessado, irritado, sonolento, dormindo, bocejo, triste, tonto e meio-sorriso.
- **Reações no site** (`personaFx` em `src/main.js`):
  - cursor no rosto: ele cora e sua;
  - clique: pula e ri; três cliques seguidos: irrita;
  - rolagem muito rápida: fica tonto;
  - 16 s parado: boceja, cochila e dorme (z z z); ao mexer, acorda assustado;
  - voltar para a aba: fica feliz;
  - o diálogo do hero mexe a boca enquanto digita;
  - e-mail copiado: piscadela.
- **Companheiro**: mini persona numa bolha de vidro no canto direito, depois do hero. Some no rodapé. Reage aos cards de projeto e fala em um balão decorativo (o status real continua nos elementos da página). É um `<button>` ("Cutucar o avatar do Gustavo").
- **Movimento reduzido**: persona estática na expressão neutra, sem reações. O companheiro só fala ao ser clicado.
- **Laboratório (só dev)**: `/persona-lab.html` tem botões para cada expressão e reação e sobrepõe o desenho original para comparar. Fica fora do build.

## Paleta (v0.9, `src/styles/tokens.css`)
| token | hex | uso |
|---|---|---|
| --red | #d7192d | carmim: palco do hero, intro, filtros ativos (texto creme por cima) |
| --red-hi | #f0414f | destaques sobre tinta, hover, plaquinha da fala |
| --red-deep | #9a0f1f | sombra do carmim, retícula |
| --blood | #5e0b16 | estrela, correntes, linhas e texto sobre papel |
| --blood-ink | #240509 | bordas e sombras duras, texto sobre papel |
| --ink | #140507 | seções escuras |
| --cream | #efe4d6 | papel: faixa do hero, sobre, adesivos |
| --bone | #f4ece7 | foco visível, esclera da persona |
| --muted / --muted-hi | #c4a7a4 / #d6bdb9 | texto secundário / texto miúdo sobre foto |
| --red-lift / --red-dim | #e2283b / #b5101f | luz e borda do palco carmim |

## Tipografia
UnifrakturMaguntia (logo gt e títulos de seção), Hanken Grotesk (texto, frases grandes, botões; caixa-alta espaçada só na faixa do hero, que vem do comp) e IBM Plex Mono só onde é sistema: contador da intro, relógio, número do save e recibo.

## Efeitos de tela
- **Vidro líquido** (`.glass`): blur, saturação, bordas com brilho interno e um reflexo especular que segue o cursor. No Chromium soma uma refração por filtro SVG (`#lg`, feDisplacementMap). A tinta e a cor do texto da nav trocam conforme o fundo que passa por baixo (`.on-dark`). Usado na nav flutuante, na caixa de diálogo do hero e na barra de filtros.
- **Desfoques inteligentes**: desfoque progressivo na borda inferior da tela (4 camadas com máscara, desligado no hero e no rodapé). O hero desfoca e recua ao sair. Títulos, cards e e-mail entram de desfocados para nítidos. O fundo do estudo de caso é desfocado.
- **Iluminação**: cada painel do hero tem um foco de luz no ponto do cursor. A sombra do avatar foge da luz e a estrela ganha brilho. Nas seções escuras um halo rosa acompanha o cursor.
- **Vida própria**: halo e órbita com estrela viajando, estrela girando, brilhos piscando, correntes balançando, pixels com glitch, código de barras que se refaz e globo girando. Tudo pausa fora da tela. A barra segmentada da faixa mostra o progresso da página.

## Movimento reduzido
Sem intro, Lenis, laços nem efeitos de cursor. O avatar fica parado e os efeitos de vidro estáticos continuam.

## Pendências
- O comp diz "São Paulo, SP" e a v0.2 usava "Guarulhos". Adotei São Paulo, conforme o comp. Confirmar.
- As imagens de terceiros que restaram (luzes, campo, flores, íris, aquarela) servem só para o protótipo.

---

# DESIGN_SYSTEM — v0.2 "Colagem / Sys.Log" (histórico)

Substitui a v0.1 "Cianótipo Noturno" (mantida abaixo só como histórico). Código em `site/` (Vite + GSAP + Lenis). Tokens em `site/src/styles.css` (`:root`).

## Regra desta versão
As referências de mais alto nível são tratadas como regra, não como inspiração solta:
- **Intro (V5, garota animada):** avatar ilustrado do Gustavo (SVG próprio, desenhado a partir da foto do SADEC), com piscada, olhar que segue o cursor, sobrancelha e piscadela. Depois vem a estrela vermelha que cobre a tela e o wipe para cima. Contador 000/100. Pode ser pulada com o botão, Esc ou Enter, e roda 1x por sessão.
- **Hero (refs 21–23 e Berck):** colagem em camadas (moldura, bloco vermelho, olho, retrato duotone vermelho, nuvens em halftone, rosas, código real em teal) e etiquetas de sistema (0x7A7A, //:SYS.LOG, //:GRID.011). Assinatura em pincel desenhada por stroke e bloco de metadados (Edição / Departamento / Tipo / Prática). Parallax por ponteiro e por scroll.
- **CTA (I4, visual novel):** caixa de diálogo teal com o texto sendo digitado e duas escolhas.
- **Manifesto (V8):** frases em Bodoni presas ao scroll, palavra por palavra, com flashes de imagem.
- **Trabalhos (Berck):** grade com dock flutuante de filtros e slider de colunas (GSAP Flip). O estudo de caso abre em dialog estilo episódio (I14).
- **Sobre (I17 Cheri, I13):** seção em papel com título manuscrito azul, ficha com retrato cianótipo e clipe, recibo impresso (animação em steps), carimbo e estrela.
- **Contato (ref 24 e footer.design):** luzes noturnas granuladas, olho da marca piscando e e-mail gigante.

## Paleta
| token | hex | origem |
|---|---|---|
| --ink | #0a0909 | fundo das colagens 21–23 |
| --paper | #ede4d3 | papel (17, 22) |
| --red | #e2261f | bloco vermelho (21), rosas, papoulas (2) |
| --blue | #2d5be3 | nuvens halftone (25), cianótipo (17) |
| --teal | #63e6d2 | terminal / visual novel (4) |

## Tipografia (self-hosted via @fontsource)
Herr Von Muellerhoff (assinatura e títulos manuscritos), Bodoni Moda (display editorial), IBM Plex Mono (sistema e metadados), Hanken Grotesk (corpo).

## Movimento
GSAP (timeline, ScrollTrigger, Flip) e Lenis. Com movimento reduzido (sistema ou botão do rodapé) não há intro, Lenis nem pin, e as frases ficam estáticas. O botão do rodapé sobrepõe a preferência do sistema e fica salvo em localStorage.

## Assets
`npm run assets` (sharp) gera webp responsivo e duotones do retrato.
**Licença:** as imagens das refs (olho, rosas, romã, nuvens, luzes, campo, flores, íris, aquarela) são de terceiros e só podem ficar no protótipo. Antes de publicar, troque por assets próprios ou gerados (Higgsfield), ou obtenha licença.

---

# DESIGN_SYSTEM — proposta principal "Cianótipo Noturno"

Status: **proposta para aprovação**. Nada aqui é definitivo antes de `ESTRUTURA VISUAL APROVADA — PODE IMPLEMENTAR`.
Os tokens existem em código em `prototype/styles.css` (`:root`).

## Por que esta direção
O lote 01 converge em três coisas: imagem feita de pontos (I2, I3, I18, I20, V2, V8), muito azul (I7, I10, I11, I17, I18, I20, V7) e objetos de papel usados como interface (I9, I13, I17, I4).
A proposta combina o Modelo 01 e o Modelo 02 do PDF de direção:
- a abertura é cinematográfica (Modelo 02): o nome se forma a partir de pontos;
- o resto do site é editorial e tátil (Modelo 01): polaroid, recibo, assinatura manuscrita.

**Uma ousadia só**: o nome em pontos na abertura. O resto fica calmo e disciplinado.

## Princípios
1. **Tudo é ponto.** Pontos formam o nome, tratam as imagens (halftone) e marcam o estado ativo da navegação.
2. **Papel sobre a noite.** Texto cor de papel sobre azul-tinta, com objetos de papel (polaroid, recibo) como contêineres de conteúdo.
3. **Verdade antes de efeito.** O conteúdo que falta aparece como pendência visível, nunca como texto inventado.
4. **Movimento responde.** Só a abertura se move sozinha. Todo o resto responde a uma ação.

## Paleta (tokens semânticos)
| Token | Hex | Uso |
|---|---|---|
| `--bg` | `#080B16` | fundo azul-tinta (não é preto neutro) |
| `--surface` | `#10162B` | painéis e blocos |
| `--line` | `#26304F` | bordas e divisores |
| `--text` | `#ECE5D8` | texto principal (papel) |
| `--text-2` | `#A7A9BE` | texto secundário (contraste ≈ 8:1 sobre `--bg`) |
| `--blue` | `#3D63F2` | cianótipo: pontos, preenchimentos, botão primário |
| `--blue-text` | `#93A9FF` | links sobre fundo escuro (contraste AA) |
| `--signal` | `#FF5A3C` | acento raro: pontos vermelhos (I2), estado de foco, carimbo |
| `--paper` | `#EFE8DA` / `--paper-ink` `#1B2140` | objetos de papel (polaroid, recibo) |

Estados nunca dependem só de cor. O foco também ganha contorno de 2 px com deslocamento, e o item ativo ganha um ponto.

## Tipografia
| Papel | Família | Por quê |
|---|---|---|
| Títulos | **Gloock** (serif de alto contraste) | presença editorial; conversa com os serifs de I8, I12 e I17 sem ser Playfair |
| Corpo e UI | **Hanken Grotesk** | sans limpa e legível; não compete com o título |
| Assinatura | **Mrs Saint Delafield** | traço manuscrito com stroke animado (inspirado no Berck, V9) |
| Recibo | **IBM Plex Mono** | só dentro do recibo, onde mono faz sentido |

Escala (razão ≈ 1,333, fluida com `clamp`): 14 / 16 / 18 / 24 / 32 / 43 / 57 / 76 px, com o hero até 120 px.
Medida de leitura: no máximo 64ch. Entrelinha de 1,6 no corpo e 1,05 nos títulos.
Proibidos: caixa-alta em rótulos, `·` entre metadados, `→` em botões e uma palavra só destacada no título.

## Layout
- Grid de 12 colunas, container de 1240 px, gutters de 24 px (16 px no mobile).
- Alinhamento à esquerda e assimetria controlada: títulos começam na coluna 1 e o texto na coluna 5 ou 6 no desktop.
- Ritmo vertical entre seções: `clamp(96px, 14vw, 180px)`.
- Raios: 0 em objetos de papel; 999 px só em botões-pílula; 6 px em campos. Raio único em tudo não é usado.
- Sombra única só em papel (`0 18px 40px -18px rgb(0 0 0 / .6)`), para parecer objeto físico.

```
┌ assinatura ────────────────────── sobre projetos stack trajetória contato ┐
│  ·  ·  ·  G U S T A V O   (pontos)  ·  ·                                  │
│  ·  ·  ·  A L M E I D A   ·  ·  ·                                         │
│  frase curta          ┌ caixa de diálogo ──────────────┐                  │
│                       │ o que você quer ver?           │                  │
│                       │ [ver projetos] [falar comigo]  │                  │
└───────────────────────┴────────────────────────────────┴──────────────────┘
SOBRE      [polaroid]   texto em blocos escalonados
PROJETOS   título grande + captura em halftone que se revela no hover/foco
           [abrir estudo de caso] expande: problema / contribuição / decisões / resultado
STACK      recibo de papel (mono) com itens comprovados no repositório
TRAJETÓRIA linha do tempo (sequência real, por isso numerada)
CONTATO    e-mail grande em Gloock + copiar + LinkedIn + cidade
```

## Componentes
Navegação com ponto ativo deslizante; menu mobile em tela cheia (`dialog`); botão primário (pílula azul) e secundário (contorno); links com sublinhado que engrossa; card de projeto com halftone revelável; estudo de caso expansível; polaroid; recibo; linha do tempo; bloco de contato com copiar e-mail (estados: pronto, copiado, falhou).

## Movimento
| Tipo | Duração | Easing | Gatilho |
|---|---|---|---|
| Microinteração (hover, foco, press) | 160 ms | `cubic-bezier(.2,.7,.2,1)` | ação |
| Revelação do halftone no card | 420 ms | idem | hover ou foco |
| Expansão do estudo de caso | 380 ms | idem | clique |
| Reveal de título de seção | 700 ms, uma vez | idem | entrar na tela |
| Abertura (pontos formam o nome) | ≈ 1800 ms | mola amortecida | carregamento |
| Ponto ativo da navegação | 320 ms | idem | scroll ou clique |

Com `prefers-reduced-motion: reduce`, os pontos já nascem no lugar, sem animação nem repulsão do cursor; não há reveals; o scroll é instantâneo; e o halftone vira um fade simples.
A abertura usa um único `requestAnimationFrame`, para quando assenta e pausa fora da tela.

## Alternativas (resumidas, para comparação)
- **A, Artbook puro:** sem abertura cinematográfica, com colagem e rabiscos vermelhos sobre grafite. Tem mais personalidade e mais risco de ruído.
- **B, Cinematic puro:** abertura em vídeo (Higgsfield) e azul-petróleo com vinho. Tem mais impacto e um custo de performance e de produção de asset.
