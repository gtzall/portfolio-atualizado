// gera recortes do comp (coords do crop 700x660) com grade rotulada
import sharp from 'sharp';
const [,, out, x0, y0, w, h, scale, step] = process.argv;
const X0=+x0, Y0=+y0, W=+w, H=+h, S=+scale, ST=+step; const RW=Math.round(W*S), RH=Math.round(H*S);
const img = await sharp('../assets-src/avatar/comp.png').extract({left:60+X0, top:40+Y0, width:W, height:H}).resize(RW, RH, {kernel:'lanczos3'}).png().toBuffer();
let lines='';
for (let x=Math.ceil(X0/ST)*ST; x<=X0+W; x+=ST){const px=(x-X0)*S; lines+=`<line x1="${px}" y1="0" x2="${px}" y2="${H*S}" stroke="${x%(ST*5)?'#0f0':'#0ff'}" stroke-width="1" opacity=".6"/><text x="${px+2}" y="12" font-size="11" fill="#0f0" font-family="monospace">${x}</text>`;}
for (let y=Math.ceil(Y0/ST)*ST; y<=Y0+H; y+=ST){const py=(y-Y0)*S; lines+=`<line x1="0" y1="${py}" x2="${W*S}" y2="${py}" stroke="${y%(ST*5)?'#0f0':'#0ff'}" stroke-width="1" opacity=".6"/><text x="2" y="${py-2}" font-size="11" fill="#0f0" font-family="monospace">${y}</text>`;}
const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${RW}" height="${RH}">${lines}</svg>`);
await sharp(img).composite([{input:svg}]).png().toFile(out);
