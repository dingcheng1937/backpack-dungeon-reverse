#!/usr/bin/env node
'use strict';

/**
 * 《背包地牢》一键本地验证服务
 *
 *   node play.js              启动服务 + 打开导航页（默认）
 *   node play.js restore      直接打开「原版核心还原」
 *   node play.js mvp|slice|portable
 *   node play.js --port=9000  指定端口
 *   node play.js --no-open    只起服务，不开浏览器
 *   node play.js --verbose    打印每个请求
 *
 * 零依赖，只用 Node 内置模块。Ctrl+C 停止。
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec, spawnSync } = require('child_process');

const ROOT = __dirname;

// ---------------------------------------------------------------- 入口清单
const ENTRIES = [
  {
    key: 'extraction',
    name: '荒原搜打撤 MVP（v2.0）',
    tag: '最新',
    file: 'extraction_mvp/index.html',
    desc: '加密安全箱(2→6格) + 实体蓝图需带出 + 四档深入贪心倍率 + 撤离信标追击 + 战中 1.5 圈读条脱战 + 6~8 趟直达 4 区 Boss。',
    start: '60 HP · 5 格包 · 2×1 安全箱',
  },
  {
    key: 'restore',
    name: '原版核心还原',
    tag: '主线',
    file: 'original_restore/index.html',
    desc: '1~10 层完整闭环：双层包裹、球道多敌、发现式合成、临时区拦截、存档校验。',
    start: '9 格起步 · 冒险家 / 刺客',
  },
  {
    key: 'mvp',
    name: 'MVP 原型',
    tag: '早期',
    file: 'mvp_prototype/index.html',
    desc: '第一版可玩原型，背包 + 合成 + 单场战斗，规则比还原版简化。',
    start: '快速看核心手感',
  },
  {
    key: 'slice',
    name: '垂直切片',
    tag: '教学',
    file: 'vertical_slice/index.html',
    desc: '最小可运行切片，用 portable_kit 通用模块拼装，适合对照阅读代码。',
    start: '结构最干净',
  },
  {
    key: 'portable',
    name: '便携包自检',
    tag: '自检',
    file: 'portable_kit/quickstart.html',
    desc: '8 个通用算法模块的独立自检页，全 PASS 说明模块可脱离本项目复用。',
    start: '不是游戏，是体检',
  },
];

const DOCS = [
  { name: '荒原搜打撤 MVP 图文验证报告', file: '搜打撤MVP图文验证报告.html', desc: '实拍游戏画面与核心玩法说明' },
  { name: '原版核心还原验证报告', file: '原版核心还原验证报告.html', desc: '24 张实拍 + 12 条机制对账' },
  { name: 'MVP 验证报告', file: 'MVP验证报告.html', desc: '早期原型的验收记录' },
  { name: 'MVP 游玩操作手册', file: 'MVP游玩操作手册.html', desc: '按键与操作说明' },
];

// ------------------------------------------------- 人工验证清单（对照报告实测项）
const CHECKLIST = [
  {
    id: 'c1',
    t: '选角开局，两块包裹拼在一起',
    e: '冒险家初始 9 格、球道 12 边；画布上能看到包裹轮廓，格子能放东西。',
  },
  {
    id: 'c2',
    t: '商店买一个布包 → 点放到画布上',
    e: '可用格从 9 变 13，球道从 12 边变 16 边，顶部「包裹可用」数字同步跳。',
  },
  {
    id: 'c3',
    t: '不整理临时区就点开战',
    e: '被拦下并提示「临时区还有未整理物品」，战斗不开始。这是原版硬规则。',
  },
  {
    id: 'c4',
    t: '撤销 / 重做各点一次',
    e: '撤销回 9 格，重做回 13 格，球道边数跟着回退再前进。',
  },
  {
    id: 'c5',
    t: '放一个「虚无夹层」类空洞包裹',
    e: '可用格继续增加，但球道边数不变 —— 空洞包裹不参与球道。这条最容易做错。',
  },
  {
    id: 'c6',
    t: '腰包 + 香蕉 → 合成香蕉包',
    e: '配方是「放进去才浮现」而不是一开始全列；点合成后扣掉两个材料，落位后格数与球道继续涨。',
  },
  {
    id: 'c7',
    t: '开一场 1x 战斗，看伤害飘字与日志',
    e: '光球沿球道跑，撞到物品触发伤害；日志逐条写明「哪件物品打了几点」。',
  },
  {
    id: 'c8',
    t: '切 3x 打到胜利，看战利品结算',
    e: '金币增加，出现三选一战利品；领完进入休整三选一（回血 / 耐力 / 生命上限）。',
  },
  {
    id: 'c9',
    t: '进第 2 层后处理一次随机事件',
    e: '事件弹窗三选一，选完立刻结算（例如扣金币换包裹），并可能再次触发未整理拦截。',
  },
  {
    id: 'c10',
    t: '存档导出 → 改一个字符 → 再导入',
    e: '篡改后的存档被 SHA-256 校验拒绝，不会静默读进错误状态。',
  },
  {
    id: 'c11',
    t: '看第 5 层与第 10 层的下场敌情',
    e: '第 5 层是 ELITE 精英池，第 10 层是 BOSS 池，总血量明显高于第 1 层。',
  },
  {
    id: 'c12',
    t: '换刺客开局，试「切换轨道」',
    e: '刺客只有 8 格（比冒险家更紧），两块独立包裹形成两条球道，可切换。',
  },
];

// ------------------------------------------------- 门禁套件（--gate 时先跑）
const GATES = [
  { name: 'reusable', label: '可复用算法', file: 'reusable/selftest.js' },
  { name: 'portable', label: '便携包模块', file: 'portable_kit/quickstart.js' },
  { name: 'learn', label: '学习项目', file: 'learn_projects/selftest.js' },
  { name: 'slice', label: '垂直切片', file: 'vertical_slice/tests/headless_gate.js' },
  { name: 'mvp', label: 'MVP 原型', file: 'mvp_prototype/tests/mvp_selftest.js' },
  { name: 'restore', label: '原版还原', file: 'original_restore/tests/restore_gate.js' },
];

function parseGate(out) {
  let m = out.match(/Summary:\s*(\d+)\s*passed,\s*(\d+)\s*failed/i);
  if (m) return { passed: Number(m[1]), failed: Number(m[2]) };
  m = out.match(/通过\s*(\d+)\s*\/\s*(\d+)/);
  if (m) return { passed: Number(m[1]), failed: Number(m[2]) - Number(m[1]) };
  return { passed: 0, failed: 1 };
}

function runGates() {
  console.log('');
  console.log('  先跑全仓门禁（--gate）…');
  let totalPass = 0;
  let totalFail = 0;
  const failed = [];

  for (const g of GATES) {
    const t0 = Date.now();
    const r = spawnSync(process.execPath, [g.file], { cwd: ROOT, encoding: 'utf8', timeout: 180000 });
    const out = (r.stdout || '') + (r.stderr || '');
    const { passed, failed: f } = parseGate(out);
    const bad = r.status !== 0 ? Math.max(f, 1) : f;
    totalPass += passed;
    totalFail += bad;
    const ms = String(Date.now() - t0).padStart(5, ' ');
    if (bad > 0) {
      failed.push(g);
      console.log(`  ✗ ${g.label.padEnd(8, '　')} ${passed} 通过 / ${bad} 失败   ${ms}ms`);
    } else {
      console.log(`  ✓ ${g.label.padEnd(8, '　')} ${passed} 通过                ${ms}ms`);
    }
  }

  console.log(`  ─────────────────────────────────────────────`);
  console.log(`  合计 ${totalPass} 通过 / ${totalFail} 失败`);

  if (totalFail > 0) {
    console.error('');
    console.error('  门禁未通过，已中止启动。先修好再验证，避免拿坏状态做人工验收。');
    console.error(`  失败套件：${failed.map((x) => x.label).join('、')}`);
    console.error('');
    return false;
  }
  return true;
}

// ---------------------------------------------------------------- 参数解析
const flags = { open: true, verbose: false, port: 8123, gate: false };
const positional = [];
for (const a of process.argv.slice(2)) {
  if (a === '--no-open') flags.open = false;
  else if (a === '--gate') flags.gate = true;
  else if (a === '--verbose' || a === '-v') flags.verbose = true;
  else if (a.startsWith('--port=')) flags.port = Number.parseInt(a.slice(7), 10) || 8123;
  else if (a === '--help' || a === '-h') {
    console.log(`
《背包地牢》一键本地验证服务

  node play.js                 启动并打开导航页（含人工验证清单）
  node play.js restore         直接打开原版核心还原
  node play.js mvp|slice|portable
  node play.js --port=9000     指定端口（默认 8123，占用自动 +1）
  node play.js --gate          先跑全仓门禁，全通过才启动
  node play.js --no-open       只起服务不开浏览器
  node play.js --verbose       打印每个请求

Windows 下直接双击 play.cmd 即可。
`);
    process.exit(0);
  } else positional.push(a);
}

// ---------------------------------------------------------------- MIME 表
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp4': 'video/mp4',
};

// ---------------------------------------------------------------- 工具
// 按终端显示宽度补齐（中文占 2 列），避免 URL 参差不齐
function padDisplay(s, width) {
  let w = 0;
  for (const ch of s) w += /[\u1100-\uFFFD\u3000-\u9FFF]/.test(ch) ? 2 : 1;
  return s + ' '.repeat(Math.max(0, width - w));
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function fileUrl(file) {
  return '/' + file.split('/').map(encodeURIComponent).join('/');
}

function sendText(res, code, body, type) {
  res.writeHead(code, { 'Content-Type': type || 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}

function sendFile(res, abs, req) {
  const ext = path.extname(abs).toLowerCase();
  const type = MIME[ext] || 'application/octet-stream';
  const stat = fs.statSync(abs);
  res.writeHead(200, {
    'Content-Type': type,
    'Content-Length': stat.size,
    'Cache-Control': 'no-store',
    'Last-Modified': stat.mtime.toUTCString(),
  });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(abs).pipe(res);
}

// ---------------------------------------------------------------- 导航页
function navPage(port) {
  const cards = ENTRIES.map((en) => `
      <a class="entry" href="${fileUrl(en.file)}">
        <div class="entry-head">
          <span class="entry-name">${escapeHtml(en.name)}</span>
          <span class="tag">${escapeHtml(en.tag)}</span>
        </div>
        <p class="entry-desc">${escapeHtml(en.desc)}</p>
        <div class="entry-foot"><span>${escapeHtml(en.start)}</span><span class="go">打开 →</span></div>
      </a>`).join('');

  const docLinks = DOCS.map(
    (d) => `<a href="${fileUrl(d.file)}"><b>${escapeHtml(d.name)}</b><span>${escapeHtml(d.desc)}</span></a>`
  ).join('');

  const items = CHECKLIST.map(
    (c, i) => `
      <label class="check" data-id="${c.id}">
        <input type="checkbox" data-id="${c.id}">
        <span class="idx">${String(i + 1).padStart(2, '0')}</span>
        <span class="body">
          <span class="title">${escapeHtml(c.t)}</span>
          <span class="expect">${escapeHtml(c.e)}</span>
        </span>
      </label>`
  ).join('');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>《背包地牢》本地验证入口</title>
<style>
  :root{
    --bg:#0b0f14; --card:#121820; --card2:#0f151c; --bd:#233040; --bd2:#2f4054;
    --fg:#e6edf3; --dim:#8b98a9; --dim2:#5d6b7c;
    --cyan:#58a6ff; --gold:#d29922; --green:#3fb950; --red:#f85149;
  }
  *{box-sizing:border-box}
  body{
    margin:0;padding:34px 28px 60px;background:var(--bg);color:var(--fg);
    font:14px/1.65 -apple-system,"Segoe UI","Microsoft YaHei",sans-serif;
    max-width:1120px;margin:0 auto;
  }
  h1{font-size:24px;margin:0 0 6px;letter-spacing:.3px}
  .sub{color:var(--dim);font-size:13px;margin:0 0 22px}
  .sub code{background:#182130;border:1px solid var(--bd);border-radius:4px;padding:1px 6px;color:var(--cyan);font-size:12px}
  h2{font-size:15px;margin:34px 0 12px;color:var(--fg);display:flex;align-items:center;gap:10px}
  h2::after{content:"";flex:1;height:1px;background:var(--bd)}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(248px,1fr));gap:14px}
  .entry{
    display:block;text-decoration:none;color:inherit;background:var(--card);
    border:1px solid var(--bd);border-radius:10px;padding:15px 16px;
    transition:border-color .15s,transform .15s,background .15s;
  }
  .entry:hover{border-color:var(--cyan);background:#141c26;transform:translateY(-2px)}
  .entry-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:7px}
  .entry-name{font-size:15px;font-weight:600}
  .tag{font-size:11px;color:var(--cyan);border:1px solid #2b4d75;background:#16283c;border-radius:20px;padding:1px 9px;white-space:nowrap}
  .entry-desc{margin:0 0 12px;color:var(--dim);font-size:12.5px;min-height:52px}
  .entry-foot{display:flex;justify-content:space-between;font-size:11.5px;color:var(--dim2);border-top:1px solid var(--bd);padding-top:9px}
  .go{color:var(--cyan)}
  .docs{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}
  .docs a{
    display:flex;flex-direction:column;gap:2px;text-decoration:none;color:inherit;
    background:var(--card2);border:1px solid var(--bd);border-radius:8px;padding:12px 14px;
  }
  .docs a:hover{border-color:var(--gold)}
  .docs b{font-size:13.5px;font-weight:600}
  .docs span{font-size:12px;color:var(--dim)}

  .bar{display:flex;align-items:center;gap:12px;margin:0 0 14px;flex-wrap:wrap}
  .track{flex:1;min-width:180px;height:6px;background:#1a2431;border-radius:99px;overflow:hidden}
  .fill{height:100%;width:0;background:linear-gradient(90deg,var(--cyan),var(--green));transition:width .25s}
  .count{font-size:12.5px;color:var(--dim);font-variant-numeric:tabular-nums;white-space:nowrap}
  .btn{
    background:#16202c;color:var(--fg);border:1px solid var(--bd2);border-radius:7px;
    padding:6px 13px;font-size:12.5px;cursor:pointer;font-family:inherit;
  }
  .btn:hover{border-color:var(--cyan);color:var(--cyan)}

  .check{
    display:flex;gap:13px;align-items:flex-start;background:var(--card);border:1px solid var(--bd);
    border-radius:9px;padding:12px 15px;margin-bottom:9px;cursor:pointer;
    transition:border-color .15s,background .15s;
  }
  .check:hover{border-color:var(--bd2);background:#131a23}
  .check input{
    appearance:none;width:17px;height:17px;flex:none;margin-top:2px;border:1.5px solid var(--bd2);
    border-radius:4px;background:#0d131a;cursor:pointer;position:relative;transition:.15s;
  }
  .check input:checked{background:var(--green);border-color:var(--green)}
  .check input:checked::after{
    content:"";position:absolute;left:5px;top:1px;width:4px;height:9px;
    border:solid #06110a;border-width:0 2px 2px 0;transform:rotate(42deg);
  }
  .idx{font-family:ui-monospace,Consolas,monospace;font-size:12px;color:var(--dim2);flex:none;padding-top:3px}
  .body{display:flex;flex-direction:column;gap:3px}
  .title{font-size:13.5px}
  .expect{font-size:12px;color:var(--dim);line-height:1.55}
  .check input:checked ~ .body .title{color:var(--dim);text-decoration:line-through}
  .check input:checked ~ .body .expect{color:var(--dim2)}
  .check:has(input:checked){border-color:#204030;background:#0f1714}

  .foot{margin-top:36px;padding-top:16px;border-top:1px solid var(--bd);color:var(--dim2);font-size:12px}
  .foot kbd{background:#182130;border:1px solid var(--bd);border-bottom-width:2px;border-radius:4px;padding:1px 6px;font-size:11.5px;color:var(--dim)}
  @media(max-width:640px){body{padding:22px 16px 40px}.entry-desc{min-height:0}}
</style>
</head>
<body>
  <h1>🎒 《背包地牢》本地验证入口</h1>
  <p class="sub">服务已在本机运行 · <code>127.0.0.1:${port}</code> · 关掉终端窗口或按 <kbd>Ctrl</kbd>+<kbd>C</kbd> 停止</p>

  <h2>可玩入口</h2>
  <div class="grid">${cards}
  </div>

  <h2>人工验证清单</h2>
  <div class="bar">
    <div class="track"><div class="fill" id="fill"></div></div>
    <span class="count" id="count">0 / ${CHECKLIST.length}</span>
    <button class="btn" id="reset">清空进度</button>
  </div>
  <div id="list">${items}
  </div>

  <h2>已有报告</h2>
  <div class="docs">${docLinks}
  </div>

  <p class="foot">清单进度只存在本机浏览器（localStorage），换浏览器或清缓存会重置。验证结论以「原版核心还原验证报告」里的实测数字为准。</p>

<script>
(function(){
  var KEY='bp_manual_checklist_v1';
  var boxes=[].slice.call(document.querySelectorAll('#list input[type=checkbox]'));
  var fill=document.getElementById('fill'), count=document.getElementById('count');

  function load(){
    try{ return JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(e){ return {}; }
  }
  function save(o){
    try{ localStorage.setItem(KEY, JSON.stringify(o)); }catch(e){}
  }
  function paint(){
    var done=boxes.filter(function(b){return b.checked;}).length;
    fill.style.width=(done/boxes.length*100)+'%';
    count.textContent=done+' / '+boxes.length;
  }
  var state=load();
  boxes.forEach(function(b){
    b.checked=!!state[b.dataset.id];
    b.addEventListener('change',function(){
      state[b.dataset.id]=b.checked;
      save(state); paint();
    });
  });
  document.getElementById('reset').addEventListener('click',function(){
    state={}; save(state);
    boxes.forEach(function(b){b.checked=false;});
    paint();
  });
  paint();
})();
</script>
</body>
</html>`;
}

// ---------------------------------------------------------------- 服务
const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent((req.url || '/').split('?')[0].split('#')[0]);
  } catch (e) {
    return sendText(res, 400, 'URL 编码不合法');
  }

  if (urlPath === '/' || urlPath === '/index.html') {
    return sendText(res, 200, navPage(server.address().port), 'text/html; charset=utf-8');
  }

  // 防目录穿越：解析后必须仍在 ROOT 内
  const abs = path.resolve(ROOT, '.' + urlPath);
  if (abs !== ROOT && !abs.startsWith(ROOT + path.sep)) {
    return sendText(res, 403, '越界访问被拒绝');
  }

  let target = abs;
  try {
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
      target = path.join(target, 'index.html');
    }
    if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
      return sendText(
        res,
        404,
        `找不到：${urlPath}\n\n回到导航页： http://127.0.0.1:${server.address().port}/`
      );
    }
    if (flags.verbose) console.log(`  ${res.statusCode || 200}  ${urlPath}`);
    sendFile(res, target, req);
  } catch (err) {
    sendText(res, 500, '读取文件出错：' + err.message);
  }
});

// ---------------------------------------------------------------- 启动
function openBrowser(url) {
  const cmd =
    process.platform === 'win32'
      ? `cmd /c start "" "${url}"`
      : process.platform === 'darwin'
      ? `open "${url}"`
      : `xdg-open "${url}"`;
  exec(cmd, () => {});
}

let announced = false;

function listen(port, left) {
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && left > 0) {
      // 端口被占：清掉上一轮挂着的 listening 回调，否则重试成功后会打印两遍
      server.removeAllListeners('listening');
      return listen(port + 1, left - 1);
    }
    console.error(`\n[启动失败] ${err.message}\n`);
    process.exit(1);
  });

  server.listen(port, '127.0.0.1', () => {
    if (announced) return;
    announced = true;
    const p = server.address().port;
    const base = `http://127.0.0.1:${p}`;

    const target = positional[0] ? ENTRIES.find((e) => e.key === positional[0]) : null;
    if (positional[0] && !target) {
      console.error(`\n未知入口：${positional[0]}\n可选：${ENTRIES.map((e) => e.key).join(' / ')}\n`);
      process.exit(1);
    }

    const openUrl = target ? base + fileUrl(target.file) : base + '/';

    console.log('');
    console.log('  🎒 《背包地牢》本地验证服务已启动');
    console.log('  ─────────────────────────────────────────────');
    console.log(`  ${padDisplay('导航页', 26)}${base}/`);
    for (const en of ENTRIES) {
      const label = ('[' + en.key + ']').padEnd(11) + en.name;
      console.log(`  ${padDisplay(label, 26)}${base}${fileUrl(en.file)}`);
    }
    console.log('  ─────────────────────────────────────────────');
    console.log(`  ${flags.open ? '已在浏览器打开' : '未自动打开浏览器'}：${openUrl}`);
    console.log('  按 Ctrl+C 停止服务（关掉这个窗口也行）');
    console.log('');

    if (flags.open) openBrowser(openUrl);
  });
}

if (flags.gate && !runGates()) process.exit(1);

listen(flags.port, 20);

process.on('SIGINT', () => {
  console.log('\n  服务已停止。\n');
  try {
    server.close();
  } catch (e) {}
  setTimeout(() => process.exit(0), 250).unref();
});
