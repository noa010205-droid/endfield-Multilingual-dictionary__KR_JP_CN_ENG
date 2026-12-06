import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'web');
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.webmanifest':'application/manifest+json' };
const server = http.createServer((req,res) => {
  const url = new URL(req.url, 'http://localhost');
  let target = path.resolve(root, `.${decodeURIComponent(url.pathname)}`);
  if (target === root) target = path.join(root, 'index.html');
  if (!target.startsWith(root + path.sep) && target !== path.join(root,'index.html')) { res.writeHead(403).end(); return; }
  fs.readFile(target, (error, data) => {
    if (error) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'content-type': types[path.extname(target)] || 'application/octet-stream' }); res.end(data);
  });
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const checks = ['/', '/index.html', '/js/app.js', '/js/translator.js', '/data/dictionary.json', '/data/categories.json', '/data/sources.json', '/data/version.json', '/manifest.webmanifest', '/sw.js'];
const results = [];
try {
  for (const route of checks) {
    const response = await fetch(base + route);
    results.push({ route, status: response.status, bytes: Number(response.headers.get('content-length')) || (await response.arrayBuffer()).byteLength });
    if (!response.ok) throw new Error(`${route}: HTTP ${response.status}`);
  }
  const data = await fetch(base + '/data/dictionary.json').then(x => x.json());
  const version = await fetch(base + '/data/version.json').then(x => x.json());
  if (version.count !== data.length) throw new Error(`version count ${version.count} != data ${data.length}`);
  for (const id of ['hetonite-part','pipe-splitter','pipe-merger','contingency-contract','wiki-facility-zipline-tower','wiki-item-siegeknuckles-gauntlets','wiki-item-t-cuprium','wiki-item-t-cuprium-part','wiki-item-cuprium-solution','wiki-item-cuprium-bottle','wiki-item-xiranite-component','wiki-item-buckflower','wiki-item-buckflower-seed','wiki-item-ferrium-ore','wiki-item-ferrium','wiki-item-carbon','wiki-item-carbon-powder','wiki-item-ferrium-powder','wiki-item-buckpill-s','wiki-item-buckpill-l']) if (!data.some(x => x.id === id)) throw new Error(`missing expected id ${id}`);
  console.log(JSON.stringify({ status:'PASS', base, routes:results, entryCount:data.length }, null, 2));
} catch (error) {
  if (error?.cause?.code === 'EACCES' || error?.cause?.code === 'EPERM') {
    console.log(JSON.stringify({ status:'SKIP', reason:'This execution sandbox blocks loopback HTTP requests.', checkedRoutes:results }, null, 2));
  } else throw error;
} finally { await new Promise(resolve => server.close(resolve)); }
