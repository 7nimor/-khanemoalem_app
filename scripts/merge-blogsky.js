const fs = require('fs');
const path = require('path');
const https = require('https');

const URL =
  'https://enshaie20.blogsky.com/1394/04/23/post-105/%D9%86%D8%B4%D8%A7%D9%86%DB%8C-%D8%AE%D8%A7%D9%86%D9%87-%D9%87%D8%A7%DB%8C-%D9%85%D8%B9%D9%84%D9%85-%D9%88-%D9%85%D8%B1%D8%A7%DA%A9%D8%B2-%D8%A7%D8%B3%DA%A9%D8%A7%D9%86-%D9%81%D8%B1%D9%87%D9%86%DA%AF%DB%8C%D8%A7%D9%86';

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

function fixParens(text) {
  let s = String(text || '');
  s = s.replace(/\)([^()]*?)\(/g, '($1)');
  s = s.replace(/\(\s+/g, '(').replace(/\s+\)/g, ')');
  s = s.replace(/([^\s(])\(/g, '$1 (');
  s = s.replace(/\)([^\s)])/g, ') $1');
  return s.replace(/\s+/g, ' ').trim();
}

function clean(text) {
  return fixParens(
    String(text || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

function normalizeProvince(province, city) {
  const p = String(province || '').replace(/\s+/g, ' ').trim();
  const c = String(city || '').replace(/\s+/g, ' ').trim();
  if (!p || p === 'نامشخص') return guessProvinceFromCity(c);
  if (p === 'خراسان') {
    if (/بیرجند|قاین|فردوس/.test(c)) return 'خراسان جنوبی';
    if (/بجنورد|اسفراین|شیروان/.test(c)) return 'خراسان شمالی';
    return 'خراسان رضوی';
  }
  if (p.includes('چهارمحال')) return 'چهار محال بختیاری';
  if (p.includes('شهرستان') && p.includes('تهران')) return 'شهرستانهای استان تهران';
  if (p.includes('کهکیلویه') || p.includes('کهگیلویه')) return 'کهگیلویه و بویراحمد';
  if (/منطقه|تهران/.test(c) && /تهران/.test(p + c)) return 'تهران';
  return p;
}

function guessProvinceFromCity(city) {
  const map = [
    [/آبادان|اهواز|دزفول|خرمشهر|بهبهان|شوشتر|مسجدسلیمان/, 'خوزستان'],
    [/تبریز|مراغه|مرند|اهر|میانه/, 'آذربایجان شرقی'],
    [/ارومیه|خوی|مهاباد|بوکان|سلماس/, 'آذربایجان غربی'],
    [/اصفهان|کاشان|نجف|خمینی|شاهین/, 'اصفهان'],
    [/شیراز|مرودشت|جهرم|کازرون|لار/, 'فارس'],
    [/مشهد|نیشابور|سبزوار|کاشمر|تربت|گناباد|سرخس/, 'خراسان رضوی'],
    [/بیرجند|قاین|فردوس/, 'خراسان جنوبی'],
    [/بجنورد/, 'خراسان شمالی'],
    [/ساری|چالوس|بابل|آمل|تنکابن|رامسر|نوشهر/, 'مازندران'],
    [/رشت|انزلی|لاهیجان|رودسر/, 'گیلان'],
    [/کرمان|بم|رفسنجان|سیرجان|جیرفت|راور/, 'کرمان'],
    [/کرمانشاه|اسلام|پاوه/, 'کرمانشاه'],
    [/همدان|ملایر|نهاوند/, 'همدان'],
    [/اراک|ساوه|خمین/, 'مرکزی'],
    [/یزد|طبس|اردکان|میبد/, 'یزد'],
    [/زاهدان|چابهار|زابل|ایرانشهر/, 'سیستان و بلوچستان'],
    [/بندرعباس|کیش|قشم|حاجی|بندر عباس/, 'هرمزگان'],
    [/گرگان|گنبد/, 'گلستان'],
    [/سمنان|شاهرود|دامغان/, 'سمنان'],
    [/ایلام|آبدانان|دهلران/, 'ایلام'],
    [/بوشهر|گناوه|دیر/, 'بوشهر'],
    [/سنندج|سقز|بانه|مریوان/, 'کردستان'],
    [/خرم|بروجرد|دورود|الیگودرز/, 'لرستان'],
    [/قم/, 'قم'],
    [/قزوین/, 'قزوین'],
    [/زنجان|خدابنده|گرماب/, 'زنجان'],
    [/اردبیل|سرعین/, 'اردبیل'],
    [/شهرکرد|بروجن/, 'چهار محال بختیاری'],
    [/یاسوج/, 'کهگیلویه و بویراحمد'],
    [/کرج|هشتگرد|نظرآباد|فردیس/, 'البرز'],
    [/دماوند|ری|ورامین|شهریار|ملارد/, 'شهرستانهای استان تهران'],
    [/تهران/, 'تهران'],
  ];
  for (const [re, province] of map) {
    if (re.test(city)) return province;
  }
  return 'سایر';
}

function formatAreaCode(code) {
  const parts = String(code)
    .split(/[^\d]+/)
    .filter(Boolean);
  let c = parts[0] || '';
  if (c.length === 4 && c.startsWith('0')) c = c.slice(0, 3);
  if (c.length === 3 && !c.startsWith('0')) c = '0' + c;
  return c;
}

function firstPhonePart(phone) {
  const m = String(phone).match(/\d{5,11}/);
  return m ? m[0] : '';
}

function formatPhone(code, phone) {
  const c = formatAreaCode(code);
  const p = firstPhonePart(phone);
  if (!c || !p) return '';
  return `${c}-${p}`;
}

function splitFullPhone(full) {
  const digits = String(full).replace(/\D/g, '');
  if (digits.length >= 10 && digits.startsWith('0')) {
    if (digits.length >= 11) {
      return formatPhone(digits.slice(0, 4), digits.slice(4));
    }
    return formatPhone(digits.slice(0, 3), digits.slice(3));
  }
  return '';
}

function phoneKey(phone) {
  const d = String(phone).replace(/\D/g, '');
  return d.slice(-7);
}

function makeName(city) {
  let c = String(city || '').replace(/\s+/g, ' ').trim();
  c = c.replace(/منطقه\s*/g, 'منطقه ');
  c = c.replace(/(\D)(\d+)$/u, '$1 شماره $2');
  if (!c) return 'خانه معلم';
  if (c.includes('خانه معلم') || c.includes('مرکز') || c.includes('باشگاه') || c.includes('اسکان')) {
    return fixParens(c);
  }
  return fixParens(`خانه معلم ${c}`);
}

function tableCells(trHtml) {
  return [...trHtml.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((m) => clean(m[1]));
}

function parseAllTables(html) {
  const tables = html.match(/<table[\s\S]*?<\/table>/gi) || [];
  const out = [];
  for (const table of tables) {
    const trs = [...table.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
    if (!trs.length) continue;
    const header = tableCells(trs[0][1]).join(' ');
    let lastProvince = '';
    let lastCity = '';
    for (let i = 0; i < trs.length; i++) {
      const cells = tableCells(trs[i][1]);
      if (!cells.length) continue;

      if (cells.length >= 6 && /^\d+$/.test(cells[0])) {
        const province = cells[1] || lastProvince;
        const city = cells[2] || lastCity;
        if (province) lastProvince = province;
        if (city) lastCity = city;
        out.push({
          province: lastProvince,
          city: lastCity,
          phone: cells[3],
          code: cells[4],
          address: cells[5],
          source: 'grid6',
        });
        continue;
      }

      if (
        cells.length === 3 &&
        !/ردیف|استان|تلفن|آدرس|خانه معلم/.test(header) &&
        !/ردیف|استان|تلفن/.test(cells.join(' '))
      ) {
        const city = cells[0];
        const address = cells[1];
        const phone = cells[2];
        if (city && address && /\d{5,}/.test(phone)) {
          out.push({
            province: '',
            city,
            phone,
            code: '',
            address,
            fullPhone: true,
            source: 'city3',
          });
        }
        continue;
      }

      if (cells.length === 3 && /تلفن/.test(header)) {
        const phone = cells[0];
        const address = cells[1];
        const name = cells[2];
        if (/\d{5,}/.test(phone) && address) {
          out.push({
            province: 'تهران',
            city: name,
            phone,
            code: '021',
            address,
            source: 'tehran3',
          });
        }
      }
    }
  }
  return out;
}

function toHouse(row) {
  let phone = '';
  if (row.fullPhone) phone = splitFullPhone(row.phone);
  else if (row.code) phone = formatPhone(row.code, row.phone);
  else phone = splitFullPhone(row.phone);
  if (!phone) return null;
  const city = row.city || '';
  const province = normalizeProvince(row.province, city);
  const address = fixParens(row.address);
  if (!address || address.length < 3) return null;
  return {
    id: 0,
    province,
    name: makeName(city),
    address,
    phone,
  };
}

async function main() {
  const dataPath = path.join(__dirname, '..', 'assets', 'data', 'houses.json');
  const current = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const existingKeys = new Set(
    current.houses.map((h) => phoneKey(h.phone)).filter((k) => k.length >= 6)
  );

  console.log('Fetching blogsky...');
  const html = await fetchText(URL);
  fs.writeFileSync(path.join(__dirname, '..', 'assets', 'data', 'blogsky-raw.html'), html);
  const raw = parseAllTables(html);
  const added = [];

  for (const row of raw) {
    const house = toHouse(row);
    if (!house) continue;
    const key = phoneKey(house.phone);
    if (!key || key.length < 6 || existingKeys.has(key)) continue;
    existingKeys.add(key);
    added.push(house);
  }

  const houses = current.houses.concat(added).map((h, i) => ({ ...h, id: i + 1 }));
  const byProvince = {};
  for (const h of houses) {
    byProvince[h.province] = (byProvince[h.province] || 0) + 1;
  }

  fs.writeFileSync(
    dataPath,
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

  console.log('Existing', current.count);
  console.log('Blogsky rows', raw.length);
  console.log('Added', added.length);
  console.log('Total', houses.length);
  console.log('Provinces', Object.keys(byProvince).length);
  console.log(added.slice(0, 10));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
