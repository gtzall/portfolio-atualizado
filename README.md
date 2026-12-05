# meu portfólio

Oi, eu sou o Gustavo. Estudo Análise e Desenvolvimento de Sistemas na FIAP e gosto de construir sistema web inteiro, da tela até o banco. Este é o meu portfólio.

O site tá no ar: **https://site-production-83166cc5.up.railway.app**

![A persona no palco carmim](docs/img/og.png)

## a ideia

Eu não queria um portfólio que fosse só uma lista de cards. Então peguei o avatar que eu desenhei e transformei num personagem em SVG que apresenta o site, meio visual novel: ele fala, olha pros lados, pisca, dorme se você some, se assusta e acompanha você pela página enquanto os projetos giram em volta dele.

O visual vem das minhas colagens. Tudo que é foto passa pelo mesmo tratamento: cinza multiplicado pelo carmim, recorte, papel e gótico nos títulos. A abertura é uma folha em grade que se imprime na sua frente, como as minhas colagens: fotos, xerox, um pedaço de código. O personagem bate na folha como um adesivo, o código manda ele acordar, olhar pros lados e dar um sorriso de canto, e aí a folha rasga ao meio e abre o site.

## brand project

No menu tem a página **designs**, com uma prancha de marca para cada projeto meu: este portfólio, o SADEC, o QuizMaster, o Garimpário e o Conecta Campus. As cores, fontes e logos de cada prancha saíram do código de cada projeto, não de chute.

A do portfólio, resumindo:

- **marca**: `gt` em gótico com uma órbita cortando as letras, a mesma órbita em que os projetos giram no início do site
- **cores**: carmim `#D7192D`, carmim fundo `#9A0F1F`, tinta `#240509` e papel `#EFE4D6`. Nada de rosa: foto em cima do carmim é sempre duotom
- **fontes**: UnifrakturMaguntia nos títulos, Grenze Gotisch na marca e Hanken Grotesk no resto
- **imagens**: colagens minhas e umas cenas que eu gerei no Higgsfield, uma por seção

Se eu fizer um projeto novo, é só adicionar uma entrada em `site/src/designs.js` que a página monta a prancha sozinha.

## pra rodar

```sh
cd site
npm install
npm run dev      # abre em http://localhost:5173
npm run build    # gera a pasta site/dist
```

`npm run assets` gera de novo as imagens otimizadas a partir de `assets-src/`, que fica fora do repositório porque é a arte original e é pesada.

## com o que eu fiz

Vite e JavaScript puro, sem framework. GSAP com ScrollTrigger pras animações e Lenis pra rolagem. Tem português e inglês, e quem prefere menos movimento pode desligar as animações pelo botão no rodapé (o site também respeita a configuração do sistema).

O site fica no Railway.

Anotei as decisões de design em [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) e as referências em [docs/REFERENCES.md](docs/REFERENCES.md).
