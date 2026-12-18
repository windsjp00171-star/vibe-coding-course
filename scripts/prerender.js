/*
 * 把踩坑圖鑑和名詞小辭典的內容預先寫進 HTML。
 *
 * 為什麼：這兩頁的卡片原本全靠 JavaScript 產生，搜尋引擎和 AI 爬蟲（多半不跑 JavaScript）
 * 只看得到空頁。預先寫好的內容放在標記之間，瀏覽器載入後 JavaScript 照樣換成互動版。
 *
 * 用法：改了 pitfalls-data.js 或 glossary-data.js 之後執行
 *   node scripts/prerender.js
 * tests/prerender.test.js 會檢查 HTML 有沒有跟資料同步。
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const { CATEGORIES, PITFALLS } = require('../assets/js/pitfalls-data.js');
const GLOSSARY = require('../assets/js/glossary-data.js');

const START = '<!-- prerender:start（node scripts/prerender.js 產生，別手改） -->';
const END = '<!-- prerender:end -->';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function pitfallsHTML() {
  return PITFALLS.map((p) => `
        <article class="card" id="${esc(p.id)}">
          <span class="pill pill-brand">${esc(CATEGORIES[p.cat].label)}</span>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.symptom)}</p>
          <p><b>原因：</b>${esc(p.cause)}</p>
          <p><b>學到：</b>${esc(p.lesson)}</p>
          <p>下次這樣跟 AI 說：「${esc(p.say)}」</p>
        </article>`).join('');
}

// 這頁的 h1 下面沒有 h2，名詞用 h2 才不會讓標題層級跳號（互動版載入後換回原本的樣子）
function glossaryHTML() {
  return GLOSSARY.map((g) => `
        <article class="card gl-card" id="${esc(g.id)}">
          <div class="gl-meta"><span class="term-cat">${esc(g.cat)}</span></div>
          <h2 class="h3">${esc(g.term)}</h2>
          <p>${esc(g.plain)}</p>${g.like ? `
          <p class="term-like">💡 ${esc(g.like)}</p>` : ''}
        </article>`).join('');
}

// 換掉容器裡兩個標記之間的內容；容器裡還沒有標記就整段補上
function fill(html, openTag, body) {
  const at = html.indexOf(openTag);
  if (at < 0) throw new Error(`找不到 ${openTag}`);
  const from = at + openTag.length;
  const block = `${START}${body}\n      ${END}`;
  if (html.startsWith(START, from)) {
    const to = html.indexOf(END, from) + END.length;
    return html.slice(0, from) + block + html.slice(to);
  }
  return html.slice(0, from) + block + html.slice(from);
}

const PAGES = [
  { file: 'pitfalls.html', openTag: '<div class="pit-grid" data-pits>', body: pitfallsHTML },
  { file: 'glossary.html', openTag: '<div class="gl-grid" data-gl-list>', body: glossaryHTML },
];

function render(file) {
  const page = PAGES.find((p) => p.file === file);
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  return fill(html, page.openTag, page.body());
}

if (require.main === module) {
  for (const { file } of PAGES) {
    fs.writeFileSync(path.join(ROOT, file), render(file));
    console.log(`updated ${file}`);
  }
}

module.exports = { render, PAGES };
