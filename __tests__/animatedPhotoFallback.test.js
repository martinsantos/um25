const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

// The fallback is displayed on its own for reduced motion, disabled JS and failed GIFs.
const assets = path.join(__dirname, '../src/assets');
const scenes = fs.readdirSync(assets, { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .flatMap(({ name }) => fs.readdirSync(path.join(assets, name))
    .filter(file => file.endsWith('-traza.webp') || (name === 'redes-opticas' && file.endsWith('-detalle.webp')))
    .map(file => path.join(name, file)));

describe('photographic animation fallbacks', () => {
  test.each(scenes)('%s includes the entire photograph', async relativePath => {
    const file = path.join(assets, relativePath);
    const original = file.replace(/-(traza|detalle)\.webp$/, '.webp');
    const poster = await sharp(file).metadata();
    const base = await sharp(original).metadata();
    expect(poster.width * base.height).toBe(poster.height * base.width);
    if (poster.hasAlpha) expect((await sharp(file).stats()).isOpaque).toBe(true);
  });
});
