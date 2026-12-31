// Extrai o logo oficial da arte da campanha e gera a versão para fundo escuro
// (azul da marca intacto, texto escuro convertido para branco), favicon e imagem social.
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const p = (f) => fileURLToPath(new URL(f, import.meta.url));
const area = { left: 180, top: 178, width: 800, height: 224 };
const { data, info } = await sharp(p('../../assets/brand/logo-origem.png')).extract(area).removeAlpha().raw().toBuffer({ resolveWithObject: true });

function pintar(apagar) {
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * 3, o = (y * info.width + x) * 4;
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    if (apagar(x + area.left, y + area.top) || r > 250) continue;
    const azul = (b - r) / (255 - r) > 0.5;
    const alpha = Math.min(1, (255 - r) / (azul ? 213 : 236));
    out.set(azul ? [42, 70, 242] : [255, 255, 255], o);
    out[o + 3] = Math.round(alpha * 255);
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } });
}
const residuo = (x, y) => x > 945 && y < 212; // sobra de recorte na arte original
const completo = await pintar(residuo).png().toBuffer();
const curto = await pintar((x, y) => residuo(x, y) || (x > 426 && y > 308)).png().toBuffer();

await sharp(completo).trim().webp({ quality: 92, alphaQuality: 100 }).toFile(p('../../public/img/automax-logo.webp'));
await sharp(curto).trim().resize({ height: 96 }).webp({ quality: 92, alphaQuality: 100 }).toFile(p('../../public/img/automax-marca.webp'));

const recorte = await sharp(curto).extract({ left: 0, top: 0, width: 246, height: 224 }).toBuffer();
const icone = await sharp(recorte).trim().toBuffer();
for (const [lado, nome] of [[64, 'favicon.png'], [180, 'apple-touch-icon.png']]) {
  const m = await sharp(icone).resize({ width: Math.round(lado * 0.84), height: Math.round(lado * 0.84), fit: 'contain', background: '#0000' }).toBuffer();
  await sharp({ create: { width: lado, height: lado, channels: 4, background: '#000' } }).composite([{ input: m }]).png().toFile(p('../../public/' + nome));
}

const marca = await sharp(completo).trim().resize({ width: 420 }).toBuffer();
const arte = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" font-family="Inter, Segoe UI, Arial, sans-serif">
<rect width="1200" height="630" fill="#000"/>
<text x="80" y="400" font-size="88" font-weight="700" letter-spacing="-3" fill="#fff">Seu cliente perguntou.</text>
<text x="80" y="500" font-size="88" font-weight="700" letter-spacing="-3" fill="#fff">Alguém viu?</text>
<path d="M850 100h230a40 40 0 0 1 40 40v40a40 40 0 0 1-40 40H858a8 8 0 0 1-8-8z" fill="#24262d"/>
<text x="884" y="170" font-size="26" fill="#fff">Tem no tamanho M?</text>
</svg>`);
await sharp(arte).composite([{ input: marca, left: 80, top: 90 }]).jpeg({ quality: 86 }).toFile(p('../../public/img/og-automax.jpg'));
console.log('Imagens geradas.');
