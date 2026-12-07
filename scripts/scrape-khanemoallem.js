const fs = require('fs');
const path = require('path');
const https = require('https');

const URL =
  'https://bashgahfarhangian.com/%D9%84%DB%8C%D8%B3%D8%AA-%D8%AE%D8%A7%D9%86%D9%87-%D9%85%D8%B9%D9%84%D9%85-%D9%87%D8%A7%DB%8C-%D8%B3%D8%B1%D8%A7%D8%B3%D8%B1-%DA%A9%D8%B4%D9%88%D8%B1/';

const PROVINCES = [
  'آذربایجان شرقی',
  'آذربایجان غربی',
  'اردبیل',
  'اصفهان',
  'البرز',
  'ایلام',
  'بوشهر',
  'تهران',
  'چهار محال بختیاری',
  'خراسان جنوبی',
  'خراسان رضوی',
  'خراسان شمالی',
  'خوزستان',
  'سمنان',
  'سیستان و بلوچستان',
  'شهرستانهای استان تهران',
  'فارس',
  'قزوین',
  'قم',
  'کردستان',
  'کرمان',
  'کرمانشاه',
  'گلستان',
  'گیلان',
  'لرستان',
  'مازندران',
  'مرکزی',
  'هرمزگان',
  'همدان',
  'یزد',
];

function fetchText(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': 'Mozilla/5.0 KhanemoallemScraper' } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          fetchText(res.headers.location).then(resolve).catch(reject);
          return;
        }
        if (res.statusCode !== 200) {
          reject(new Error('HTTP ' + res.statusCode));
          return;
        }
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
      })
      .on('error', reject);
  });
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|tr|h[1-6]|li|td|th)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&zwnj;/g, '\u200c')
    .replace(/&#8211;/g, '–')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\r/g, '')
    .replace(/[ \t\f\v]+/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function isPhone(line) {
  const digits = line.replace(/[^\d]/g, '');
  return /^\d{2,4}[-–]?\d{5,8}$/.test(line.trim()) || (digits.length >= 8 && digits.length <= 11 && /^[\d\-–\s()]+$/.test(line.trim()));
}

function normalizePhone(phone) {
  return phone.trim().replace(/[–—]/g, '-').replace(/\s+/g, '');
}

function fixParens(text) {
  let s = String(text || '');
  s = s.replace(/\)([^()]*?)\(/g, '($1)');
  s = s.replace(/\(\s+/g, '(').replace(/\s+\)/g, ')');
  s = s.replace(/([^\s(])\(/g, '$1 (');
  s = s.replace(/\)([^\s)])/g, ') $1');
  return s.replace(/\s+/g, ' ').trim();
}

function cleanLine(line) {
  return fixParens(line.replace(/\s+/g, ' ').trim());
}

function parseHouses(text) {
  const lines = text
    .split('\n')
    .map(cleanLine)
    .filter((l) => l.length > 0);

  const provinceSet = new Set(PROVINCES);
  const houses = [];
  let province = null;
  let i = 0;
  let id = 1;

  while (i < lines.length) {
    const line = lines[i];
    if (provinceSet.has(line) || PROVINCES.some((p) => line === p || line.includes(p) && line.length < p.length + 8)) {
      const match = PROVINCES.find((p) => line === p || line === '## ' + p);
      if (match || provinceSet.has(line)) {
        province = match || line;
        i += 1;
        continue;
      }
    }
    if (!province) {
      i += 1;
      continue;
    }
    if (provinceSet.has(line)) {
      province = line;
      i += 1;
      continue;
    }

    if (isPhone(line) && i + 2 < lines.length) {
      const phone = normalizePhone(line);
      const address = cleanLine(lines[i + 1]);
      const name = cleanLine(lines[i + 2]);
      if (
        address &&
        name &&
        !isPhone(address) &&
        !isPhone(name) &&
        !provinceSet.has(address) &&
        !provinceSet.has(name) &&
        name.length > 1 &&
        address.length > 2
      ) {
        houses.push({
          id: id++,
          province,
          name,
          address,
          phone,
        });
        i += 3;
        continue;
      }
    }
    i += 1;
  }

  return houses;
}

function dedupeHouses(houses) {
  const seen = new Set();
  const out = [];
  let id = 1;
  for (const h of houses) {
    const key = [h.province, h.phone].join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ ...h, id: id++ });
  }
  return out;
}

async function main() {
  console.log('Fetching...');
  const html = await fetchText(URL);
  const text = stripTags(html);
  const houses = dedupeHouses(parseHouses(text));
  const byProvince = {};
  for (const h of houses) {
    byProvince[h.province] = (byProvince[h.province] || 0) + 1;
  }
  const outDir = path.join(__dirname, '..', 'assets', 'data');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'houses.json');
  fs.writeFileSync(
    outPath,
    JSON.stringify(
      {
        updatedAt: new Date().toISOString(),
        count: houses.length,
        provinces: Object.keys(byProvince).sort((a, b) => a.localeCompare(b, 'fa')),
        houses,
      },
      null,
      2
    ),
    'utf8'
  );
  console.log('Saved', houses.length, 'houses to', outPath);
  console.log(JSON.stringify(byProvince, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
