// asar_tool.js — 轻量 asar 读取器（无需安装 asar 包）
// 用法:
//   node asar_tool.js list [prefix]       列出文件（可加路径前缀过滤）
//   node asar_tool.js cat <path>          输出单个文件内容到 stdout
//   node asar_tool.js extract <prefix> <outdir>  批量提取匹配前缀的文件

const fs = require('fs');
const path = require('path');

const ASAR = 'D:/Games/bbdl_112867/背包地牢/resources/app.asar';
const TREE = path.join(__dirname, 'asar_tree.json');
const HDR = JSON.parse(fs.readFileSync(TREE, 'utf8'));
const BASE = 3753204; // 内容区起始偏移

function walk(node, pre, out) {
  for (const [k, v] of Object.entries(node.files || {})) {
    const p = pre + '/' + k;
    if (v.files) walk(v, p, out);
    else out.push({ p, size: v.size, off: Number(v.offset || 0) });
  }
  return out;
}
const ALL = walk(HDR, '', []);

function readEntry(entry) {
  const fd = fs.openSync(ASAR, 'r');
  const buf = Buffer.alloc(entry.size);
  fs.readSync(fd, buf, 0, entry.size, BASE + entry.off);
  fs.closeSync(fd);
  return buf;
}

const [cmd, a, b] = process.argv.slice(2);
if (cmd === 'list') {
  const prefix = a || '';
  const hits = ALL.filter(x => x.p.startsWith(prefix));
  console.error(`# ${hits.length} files`);
  for (const x of hits) console.log(`${x.size}\t${x.p}`);
} else if (cmd === 'cat') {
  const e = ALL.find(x => x.p === a || x.p === '/' + a);
  if (!e) { console.error('NOT FOUND: ' + a); process.exit(1); }
  process.stdout.write(readEntry(e));
} else if (cmd === 'extract') {
  const prefix = a;
  const outdir = path.resolve(b);
  const hits = ALL.filter(x => x.p.startsWith(prefix));
  let n = 0;
  for (const e of hits) {
    const dest = path.join(outdir, e.p.replace(/^\//, ''));
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, readEntry(e));
    n++;
  }
  console.error(`extracted ${n} files to ${outdir}`);
} else {
  console.error('usage: list [prefix] | cat <path> | extract <prefix> <outdir>');
}
