// 「先做再說」與「先免費、再談升級」：課程的兩條主線，改單元時不能不小心弄壞
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const UNITS = [...read('assets/js/core.js').matchAll(/\{ id: '(m\d+)', no: (\d+), part: '([^']*)'.*?file: '([^']*)'.*?needs: '(\w+)', gain: '([^']+)' \}/g)]
  .map(([, id, no, part, file, needs, gain]) => ({ id, no: Number(no), part, file, needs, gain }));
const section = (html, id) => html.slice(html.indexOf(`id="${id}"`)).split('</section>')[0];

test('23 個單元的編號從 1 連續排到 23，畫面上的編號和課程資料一致', () => {
  assert.deepStrictEqual(UNITS.map((u) => u.no), Array.from({ length: 23 }, (_, i) => i + 1));
  UNITS.forEach((u) => {
    const html = read(u.file);
    assert.match(html, new RegExp(`eyebrow"><b>${u.no}</b> ${u.part}`), u.file);
    assert.match(html, new RegExp(`課．單元 ${u.no}(?!\\d)`), `${u.file} 頁尾編號`);
  });
});

test('每個單元第一段都是「先做再說」，有步驟、成功的樣子和卡住怎麼辦', () => {
  UNITS.forEach((u) => {
    const html = read(u.file);
    const first = html.match(/<section class="slide[^"]*" id="([^"]+)"/)[1];
    assert.strictEqual(first, 'make', `${u.file} 第一段是 ${first}`);
    const make = section(html, 'make');
    ['make-steps', 'make-ok', '卡住了？', 'data-make-done'].forEach((k) => assert.ok(make.includes(k), `${u.file} 少了 ${k}`));
  });
});

test('單元 1～5 用免費版就走得完：動手的段落不要求 Claude Code', () => {
  UNITS.filter((u) => u.no <= 5).forEach((u) => {
    assert.strictEqual(u.needs, 'free', u.file);
    const html = read(u.file);
    ['make', 'workshop', 'homework'].forEach((id) => assert.doesNotMatch(section(html, id), /Claude Code|CLAUDE\.md|付費/, `${u.file} #${id}`));
  });
});

test('連到單元的文字，編號要跟連結的檔案對得上', () => {
  const no = Object.fromEntries(UNITS.map((u) => [path.basename(u.file), u.no]));
  const pages = [...fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')), ...UNITS.map((u) => u.file), 'llms.txt'];
  pages.forEach((f) => {
    for (const [, file, n] of read(f).matchAll(/href="(?:\.\.\/|modules\/)?([\w-]+\.html)[^"]*"[^>]*>(?:打開)?單元 ?0?(\d+)/g)) {
      if (no[file]) assert.strictEqual(Number(n), no[file], `${f} 連到 ${file} 卻寫單元 ${n}`);
    }
  });
});

test('「我的小工具」有被啟動（只有定義、沒呼叫的話，畫面上什麼都不會出現）', () => {
  assert.match(read('assets/js/core.js'), /\n    initTool\(\);\n/);
});
