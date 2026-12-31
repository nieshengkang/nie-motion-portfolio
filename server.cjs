'use strict';

// Node 22+. Local preview only. Run with --sync to prepare the static release.
const fs = require('node:fs');
const fsp = fs.promises;
const path = require('node:path');
const http = require('node:http');
const net = require('node:net');
const { createHash } = require('node:crypto');
const { spawn } = require('node:child_process');
const { pipeline } = require('node:stream/promises');
const { once } = require('node:events');

const root = fs.realpathSync(__dirname);
const host = '127.0.0.1';
const videoDir = path.join(root, 'videos');
const clipNames = ['01', '01m', '02', '03', '04x', '05', '06', '07', '08']
  .flatMap(id => ['nie-', 'reef-'].map(prefix => prefix + id + '.mp4'));
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.avif': 'image/avif', '.webp': 'image/webp',
  '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.vtt': 'text/vtt; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

async function manifest() {
  const dir = await fsp.lstat(videoDir, { throwIfNoEntry: false });
  let names = [];
  if (dir?.isDirectory() && !dir.isSymbolicLink()) {
    const entries = await fsp.readdir(videoDir, { withFileTypes: true });
    const files = new Set(entries.filter(e => e.isFile()).map(e => e.name));
    names = clipNames.filter(name => files.has(name));
  }
  return 'window.NIE_CLIPS = ' + JSON.stringify(names).replaceAll(',', ', ') + ';\n';
}

async function syncManifest() {
  if (!(await fsp.lstat(videoDir)).isDirectory()) throw new Error('Expected a local videos directory');
  const target = path.join(videoDir, 'manifest.js');
  const info = await fsp.lstat(target, { throwIfNoEntry: false });
  if (info && (!info.isFile() || info.nlink !== 1)) throw new Error('Expected a regular manifest.js');
  const script = await manifest();
  await fsp.writeFile(target, script, 'utf8');
  process.stdout.write(script);
}

// Return null for a normal full response and false for an unsatisfiable byte range.
function byteRange(header, size) {
  if (!header || !/^bytes=/i.test(header) || header.includes(',')) return null;
  const parts = /^bytes=(\d*)-(\d*)$/i.exec(header);
  if (!parts || (!parts[1] && !parts[2]) || !size) return false;
  const start = parts[1] ? Number(parts[1]) : Math.max(size - Number(parts[2]), 0);
  const end = parts[1] && parts[2] ? Math.min(Number(parts[2]), size - 1) : size - 1;
  return start > end || start >= size ? false : { start, end };
}

function publicPath(url) {
  let key;
  try { key = decodeURIComponent(url.split(/[?#]/, 1)[0]); } catch { return null; }
  if (key === '/' || /^\/(about|works|stack|workbench|lab|notes|contact|linkflow|meeting|coding|mochi)\/?$/.test(key)) return 'index.html';
  if (/^\/cases\/(linkflow|meeting|coding|mochi)\/(index\.html)?$/.test(key))
    return key.slice(1).replace(/\/$/, '/index.html').split('/').join(path.sep);
  if (/^\/assets\/(story|mode|studio|chat|reef|bench|lab|journal|navigator|identity|mint|mint-mode|mint-studio)\.(css|js)$/.test(key)) return key.slice(1);
  if (key === '/dive/') return 'dive/index.html';
  if (/^\/dive\/(index\.html|dive\.(js|css))$/.test(key)) return key.slice(1);
  if (key === '/admin/') return 'admin/index.html';
  if (/^\/admin\/(admin\.(js|css)|index\.html)$/.test(key)) return key.slice(1);
  if (['/index.html', '/style.css', '/app.js'].includes(key)) return key.slice(1);
  if (!/^\/(assets|videos)\//.test(key) || /[\\:\x00-\x1f<>?"*|]/.test(key)) return null;
  const pieces = key.slice(1).split('/');
  if (pieces.some(s => !s || s.startsWith('.') || /[. ]$/.test(s) ||
    /^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(s))) return null;
  const ext = path.extname(key).toLowerCase();
  if (!Object.hasOwn(types, ext) || ['.html', '.js', '.css'].includes(ext)) return null;
  return pieces.join(path.sep);
}

async function serve(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const head = req.method === 'HEAD';
  const finish = (code, headers = {}) => res.writeHead(code, { 'Content-Length': 0, ...headers }).end();
  if (!/^(?:127\.0\.0\.1|localhost)(?::\d+)?$/i.test(req.headers.host || '')) return finish(403);
  if(req.url.startsWith('/nie-api/') && process.env.NIE_COPILOT_PORT) {
    const upstream = http.request({
      host, port: Number(process.env.NIE_COPILOT_PORT), method: req.method, path: req.url,
      headers: { ...req.headers, 'x-real-ip': host }
    }, response => {
      res.writeHead(response.statusCode, response.headers);
      response.pipe(res);
    });
    upstream.on('error', () => res.headersSent ? res.destroy() : finish(502));
    res.on('close', () => upstream.destroy());
    return req.pipe(upstream);
  }
  // Local-only guide preview. No API key, database, admin session or external calls.
  if (req.url.startsWith('/nie-api/')) {
    if(req.url==='/nie-api/identity.js' && req.method==='GET'){
      res.writeHead(200,{'Content-Type':types['.js']});
      return res.end('window.NIE_DEFAULT_IP="mint";');
    }
    if(req.url==='/nie-api/info' && req.method==='GET'){
      res.writeHead(200,{'Content-Type':'application/json'});
      return res.end(JSON.stringify({online:false, welcome:'我是 NIE 的作品导览助手。想从哪个项目开始？', maxChars:500}));
    }
    if (req.url==='/nie-api/reports') {res.writeHead(200,{'Content-Type':'application/json'});return res.end('{"reports":[]}');}
    if (req.url.startsWith('/nie-api/admin/')) return finish(401);
    if(req.method!=='POST' || req.headers.origin!=='http://'+req.headers.host) return finish(403);
    if(['/nie-api/click','/nie-api/feedback'].includes(req.url))return finish(204);
    if(req.url!=='/nie-api/chat')return finish(404);
    const chunks=[];
    let size=0;
    for await(const buf of req){size+=buf.length;if(size>49152)return finish(413);chunks.push(buf);}
    let body;
    try {body=JSON.parse(Buffer.concat(chunks).toString());}catch{return finish(400);}
    if(typeof body?.question!=='string'||!body.question.trim()||body.question.length>500)return finish(400);
    const {answer,cards,suggestions,actions}=require('./copilot/knowledge.cjs').retrieve({
      question:body.question,lang:body.lang,ipTheme:body.ipTheme,page:typeof body.page==='string'?body.page:'/',context:body.context
    });
    res.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8'});
    for(const event of [{type:'start',mode:'local'},{type:'delta',text:answer},{type:'done',mode:'local',cards,suggestions,actions}])
      res.write('data: '+JSON.stringify(event)+'\n\n');
    return res.end();
  }
  if (req.url === '/admin') return finish(301, { Location: '/admin/' });
  if (!head && req.method !== 'GET') return finish(405, { Allow: 'GET, HEAD' });
  if (req.url.split('?', 1)[0] === '/videos/manifest.js') {
    const script = await manifest();
    res.writeHead(200, { 'Content-Type': types['.js'], 'Content-Length': Buffer.byteLength(script) });
    return res.end(head ? undefined : script);
  }
  const pathname = req.url.split('?',1)[0];
  if (/^\/(about|works|stack|workbench|lab|notes|contact|linkflow|meeting|coding|mochi)\/$/.test(pathname))
    return finish(301, { Location: pathname.slice(0,-1) + req.url.slice(pathname.length) });
  if (pathname==='/dive'||/^\/cases\/(linkflow|meeting|coding|mochi)$/.test(pathname))
    return finish(301, { Location: pathname + '/' + req.url.slice(pathname.length) });
  const key = publicPath(req.url);
  if (!key) return finish(404);
  const file = path.join(root, key);
  // Reject symlinks and junctions, including aliases to non-public files in this folder.
  if (await fsp.realpath(file) !== file) return finish(404);
  const fd = await fsp.open(file, 'r');
  try {
    const stat = await fd.stat();
    if (!stat.isFile()) return finish(404);
    const size = stat.size;
    const range = byteRange(req.headers.range, size);
    res.setHeader('Accept-Ranges', 'bytes');
    if (range === false) return finish(416, { 'Content-Range': 'bytes */' + size });
    const { start, end } = range || { start: 0, end: size - 1 };
    if (range) res.setHeader('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
    res.writeHead(range ? 206 : 200, {
      'Content-Length': end - start + 1,
      'Content-Type': types[path.extname(key).toLowerCase()],
    });
    if (head || !size) return res.end();
    await pipeline(fd.createReadStream({ start, end, autoClose: false }), res);
  } finally {
    await fd.close();
  }
}

function listen(server, endpoint) {
  server.listen(endpoint);
  return once(server, 'listening');
}

// Only reuse preview servers that support this version of the route table.
async function preview() {
  const id = createHash('sha256').update(root).update(process.env.NIE_COPILOT_PORT || '').update(await fsp.readFile(__filename)).digest('hex').slice(0, 24);
  const pipe = process.platform === 'win32' ? '\\\\.\\pipe\\nie-' + id : '\0nie-' + id;
  const server = http.createServer((req, res) => {
    serve(req, res).catch(err => {
      if (res.headersSent || res.destroyed) return res.destroy();
      res.writeHead(['ENOENT', 'ENOTDIR', 'EISDIR', 'EPERM', 'EACCES', 'ELOOP'].includes(err.code) ? 404 : 500).end();
    });
  });
  const peers = net.createServer(socket => {
    const send = () => socket.end(String(server.address().port));
    socket.on('error', () => {});
    if (server.listening) send();
    else server.once('listening', send);
  });
  try {
    await listen(peers, pipe);
  } catch (err) {
    if (err.code !== 'EADDRINUSE') throw err;
    const socket = net.connect(pipe);
    socket.setTimeout(4000, () => socket.destroy(new Error('Preview did not respond')));
    let port = '';
    for await (const chunk of socket) port += chunk;
    if (!/^\d{1,5}$/.test(port) || +port < 1 || +port > 65535) throw new Error('Invalid preview port');
    return +port;
  }
  try {
    await listen(server, { host, port: 4173 });
  } catch (err) {
    if (err.code !== 'EADDRINUSE' && err.code !== 'EACCES') throw err;
    await listen(server, { host, port: 0 });
  }
  return server.address().port;
}

async function main() {
  if (process.argv.includes('--sync')) return syncManifest();
  const url = 'http://' + host + ':' + await preview() + '/';
  console.log(url);
  if (process.argv.includes('--open') && process.platform === 'win32') {
    const child = spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url],
      { detached: true, stdio: 'ignore', windowsHide: true });
    child.on('error', () => console.error('Open this URL in your browser: ' + url));
    child.unref();
  }
}

main().catch(err => { console.error(err.message); process.exit(1); });
