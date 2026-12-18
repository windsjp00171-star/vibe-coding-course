// 踩坑圖鑑和名詞小辭典預先寫進 HTML 的內容，要跟資料檔同步。
// 不同步的後果：搜尋引擎和 AI 讀到的是舊的坑、舊的解釋，或少了新加的那幾個。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { render, PAGES } = require('../scripts/prerender.js');
const { PITFALLS } = require('../assets/js/pitfalls-data.js');
const GLOSSARY = require('../assets/js/glossary-data.js');

for (const { file } of PAGES) {
  test(`${file} 預先寫好的內容跟資料同步（不同步請執行 node scripts/prerender.js）`, () => {
    const now = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
    assert.equal(render(file), now);
  });
}

test('不跑 JavaScript 也看得到每一個坑和每一個名詞', () => {
  const pits = fs.readFileSync(path.join(__dirname, '..', 'pitfalls.html'), 'utf8');
  const gl = fs.readFileSync(path.join(__dirname, '..', 'glossary.html'), 'utf8');
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  for (const p of PITFALLS) assert.ok(pits.includes(esc(p.title)), p.title);
  for (const g of GLOSSARY) assert.ok(gl.includes(esc(g.term)), g.term);
});
