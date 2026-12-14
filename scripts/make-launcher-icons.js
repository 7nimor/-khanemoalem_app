const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const root = path.join(__dirname, '..');
const srcPath = path.join(root, 'assets', 'logo-source.jpg');
const fallback = path.join(root, 'assets', 'icon.png');
const bg = { r: 243, g: 247, b: 245, alpha: 1 };
const size = 1024;
const safe = Math.round(size * 0.52);

async function loadSource() {
  const file = fs.existsSync(srcPath) ? srcPath : fallback;
  return sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
}

function findEmblemBottom(data, width, height) {
  const from = Math.round(height * 0.45);
  for (let y = from; y < height - 8; y++) {
    let dark = 0;
    let teal = 0;
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      if (r < 90 && g < 120 && b < 100) dark += 1;
      if (g > 120 && g > r + 20 && g > b + 10 && r < 180) teal += 1;
    }
    if (dark > width * 0.08 && teal < width * 0.02) {
      return Math.max(1, y - 12);
    }
  }
  return Math.round(height * 0.72);
}

function knockOutCream(data, width, height) {
  const out = Buffer.from(data);
  for (let i = 0; i < out.length; i += 4) {
    const r = out[i];
    const g = out[i + 1];
    const b = out[i + 2];
    if (r > 220 && g > 220 && b > 210) {
      out[i + 3] = 0;
    }
  }
  return sharp(out, {
    raw: { width, height, channels: 4 },
  })
    .png()
    .toBuffer();
}

async function emblemPng() {
  const { data, info } = await loadSource();
  const bottom = findEmblemBottom(data, info.width, info.height);
  const croppedBuf = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .extract({ left: 0, top: 0, width: info.width, height: bottom })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const cleared = await knockOutCream(
    croppedBuf.data,
    croppedBuf.info.width,
    croppedBuf.info.height,
  );

  return sharp(cleared)
    .trim({ threshold: 8 })
    .resize(safe, safe, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();
}

async function composeForeground(emblem) {
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: emblem, gravity: 'centre' }])
    .png()
    .toBuffer();
}

async function composeIcon(emblem) {
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: bg,
    },
  })
    .composite([{ input: emblem, gravity: 'centre' }])
    .png()
    .toBuffer();
}

async function writeWebp(buf, out, dim) {
  await sharp(buf).resize(dim, dim).webp({ quality: 92 }).toFile(out);
}

async function main() {
  const emblem = await emblemPng();
  const foreground = await composeForeground(emblem);
  const icon = await composeIcon(emblem);

  await sharp(foreground).toFile(path.join(root, 'assets', 'adaptive-icon.png'));
  await sharp(icon).toFile(path.join(root, 'assets', 'icon.png'));
  await sharp(foreground)
    .resize(512, 512)
    .toFile(path.join(root, 'assets', 'android-icon-foreground.png'));
  await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 3,
      background: { r: 243, g: 247, b: 245 },
    },
  }).png().toFile(path.join(root, 'assets', 'android-icon-background.png'));

  const densities = [
    ['mdpi', 48, 108],
    ['hdpi', 72, 162],
    ['xhdpi', 96, 216],
    ['xxhdpi', 144, 324],
    ['xxxhdpi', 192, 432],
  ];

  for (const [folder, legacy, fg] of densities) {
    const dir = path.join(root, 'android', 'app', 'src', 'main', 'res', `mipmap-${folder}`);
    fs.mkdirSync(dir, { recursive: true });
    await writeWebp(icon, path.join(dir, 'ic_launcher.webp'), legacy);
    await writeWebp(icon, path.join(dir, 'ic_launcher_round.webp'), legacy);
    await writeWebp(foreground, path.join(dir, 'ic_launcher_foreground.webp'), fg);
  }

  const colorsPath = path.join(root, 'android', 'app', 'src', 'main', 'res', 'values', 'colors.xml');
  if (fs.existsSync(colorsPath)) {
    let colors = fs.readFileSync(colorsPath, 'utf8');
    colors = colors.replace(
      /<color name="iconBackground">[^<]+<\/color>/,
      '<color name="iconBackground">#F3F7F5</color>',
    );
    fs.writeFileSync(colorsPath, colors);
  }

  console.log('launcher icons updated');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
