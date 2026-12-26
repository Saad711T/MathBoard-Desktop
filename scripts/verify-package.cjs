const asar=require('@electron/asar');
const assert=require('node:assert/strict');
const path=require('node:path');
const archive=process.argv[2]||'release/win-unpacked/resources/app.asar';
const names=asar.listPackage(archive).map(n=>n.replaceAll('\\','/').replace(/^\//,''));
const allowed=['app','app/main.cjs','package.json','website','website/PRIVACY.md','website/app.js','website/core.js','website/icon.svg','website/index.html','website/style.css','website/icons.js','website/refinements.css'];
assert.deepEqual([...names].sort(),[...allowed].sort(),'Archive must contain only distribution files');
const personal=(process.env.USERNAME||'').toLowerCase();
for(const name of names){if(!path.extname(name))continue;const bytes=asar.extractFile(archive,name),contents=bytes.toString();assert.ok(!/[a-z]:\\Users\\/i.test(contents),'No developer home paths: '+name);if(personal.length>3)assert.ok(!contents.toLowerCase().includes(personal),'No local username: '+name);if(name!=='package.json')assert.ok(bytes.equals(require('node:fs').readFileSync(name)),'Packaged file matches final source: '+name);}
const pkg=JSON.parse(asar.extractFile(archive,'package.json'));
assert.equal(pkg.author,'MathBoard Studio');assert.ok(!pkg.devDependencies&&!pkg.build);
console.log(`Verified ${names.length} archive entries: whitelist only; no local username or developer home paths; no development dependencies.`);
