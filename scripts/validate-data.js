const fs = require('fs');
const path = require('path');

const data = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'assets', 'data', 'houses.json'), 'utf8')
);

const issues = [];
const phones = new Set();
const ids = new Set();

if (!data.count || data.count !== data.houses.length) {
  issues.push('count mismatch');
}
if ((data.provinces || []).length < 30) {
  issues.push('too few provinces: ' + (data.provinces || []).length);
}

for (const h of data.houses) {
  if (!h.id || ids.has(h.id)) issues.push('bad id ' + h.id);
  ids.add(h.id);
  if (!h.province) issues.push('missing province for ' + h.id);
  if (!h.name || h.name.length < 2) issues.push('bad name ' + h.id);
  if (!h.address || h.address.length < 3) issues.push('bad address ' + h.id);
  if (!h.phone || !/\d{8,}/.test(h.phone.replace(/\D/g, ''))) issues.push('bad phone ' + h.id + ' ' + h.phone);
  const key = h.province + '|' + h.phone;
  if (phones.has(key)) issues.push('duplicate ' + key);
  phones.add(key);
}

console.log(
  JSON.stringify(
    {
      count: data.houses.length,
      provinces: data.provinces.length,
      issues: issues.slice(0, 30),
      issueCount: issues.length,
      ok: issues.length === 0,
    },
    null,
    2
  )
);
process.exit(issues.length ? 1 : 0);
