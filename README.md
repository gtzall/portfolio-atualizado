# Gustavo Almeida, portfólio

Portfólio de Gustavo Almeida Rodrigues, estudante de Análise e Desenvolvimento de Sistemas na FIAP. Um personagem desenhado por ele apresenta o site como numa visual novel: reage, fala, dorme e se irrita, enquanto os projetos orbitam em volta.

![Prévia de compartilhamento: a persona no palco carmim](docs/img/og.png)

## Brand Project

A identidade do site, montada como prancha na página **Designs** (abre pelo menu).

![Prancha de marca do portfólio](docs/img/brand-project.jpg)

- **Marca**: as letras `gt` em blackletter cortadas por uma órbita, a mesma órbita em que os projetos giram no hero.
- **Paleta**: carmim `#D7192D` como superfície, carmim fundo `#9A0F1F` nas sombras, tinta `#240509` no texto e papel `#EFE4D6` nos cartões. Sem rosa: foto sobre carmim é sempre duotom (cinza da foto multiplicado pelo carmim cheio).
- **Tipografia**: UnifrakturMaguntia nos títulos e na marca; Hanken Grotesk no texto e na interface.
- **Persona**: o avatar que ele desenhou, refeito em SVG com rig de expressões (olhos, sobrancelhas, boca, olhar). É a assinatura do site: abre a página, fala no diálogo do hero e acompanha a leitura.
- **Imagens**: colagens autorais do Gustavo e cenas que ele gerou no Higgsfield, uma por seção, no mesmo tratamento carmim.
- **Cartazes**: três peças com as frases do manifesto ("eu desenho a interface / e escrevo o sistema / que faz ela funcionar").

Cada projeto de marca novo é uma entrada em `site/src/designs.js`; a página monta a prancha sozinha.

## Rodar

```sh
cd site
npm install
npm run dev      # http://localhost:5173
npm run build    # gera site/dist
```

`npm run assets` regenera as imagens otimizadas a partir de `assets-src/`, que fica fora do repositório (arte original, pesada).

## Stack

Vite, JavaScript sem framework, GSAP com ScrollTrigger e Lenis. Textos em português com inglês em `data-en`; movimento reduzido respeitado, com botão no rodapé para trocar.

Detalhes de design em [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md); referências em [docs/REFERENCES.md](docs/REFERENCES.md).
