// Checks guide.json, then puts it inside template.html to make index.html.
const fs = require('node:fs'), path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const guide = JSON.parse(read('guide.json'));
const problems = [];
for (const platform of guide.platforms) {
  const seen = new Set();
  for (const step of platform.steps) {
    const where = `${platform.id}/${step.id}`;
    for (const field of ['id', 'title', 'path', 'why']) if (!step[field]) problems.push(`${where}: missing ${field}`);
    if (seen.has(step.id)) problems.push(`${where}: used twice`);
    seen.add(step.id);
    if (![1, 2, 3].includes(step.level)) problems.push(`${where}: level must be 1, 2 or 3`);
    if (!step.from?.length || step.from.some(x => !['companies', 'people', 'network', 'hackers'].includes(x))) problems.push(`${where}: unknown "from"`);
    if (step.source && !step.source.startsWith('https://')) problems.push(`${where}: source must use https`);
  }
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const values = {NAME: guide.name, ABOUT: guide.about, LEAD: guide.lead, REPO: guide.repo, SISTER_URL: guide.sister.url, SISTER_NAME: guide.sister.name};
const page = read('template.html').replace(/\{\{(\w+)\}\}/g, (_, name) => escape(values[name])).replace('/*GUIDE*/', () => JSON.stringify(guide).replace(/</g, '\\u003c'));
fs.writeFileSync(path.join(__dirname, 'index.html'), page);
console.log(guide.platforms.map(p => `${p.name}: ${p.steps.length} steps`).join(', '));
