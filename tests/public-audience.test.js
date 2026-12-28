const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('課程面向大眾：頁面與單元不使用教會場景的用語', () => {
  // 作品牆（home.js、m1.js）是講師真實做過的作品，名稱照實保留，不在這裡檢查
  const words = /牧者|牧師|會友|奉獻|主日|敬拜|代禱|讀經|小組長|教會(?!過)/;
  const files = [
    ...fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')),
    ...fs.readdirSync(path.join(ROOT, 'modules')).map((f) => `modules/${f}`),
    'assets/js/pitfalls-data.js', 'assets/js/quiz-bank.js', 'llms.txt',
  ];
  const hits = files.flatMap((f) => read(f).split('\n')
    .filter((line) => words.test(line) && !line.includes('社區、協會、社團、教會等志工型組織'))
    .map((line) => `${f}: ${line.trim().slice(0, 80)}`));
  assert.deepStrictEqual(hits, []);
});

test('舊的講座網址還在，而且會轉到新頁面', () => {
  const html = read('church.html');
  assert.match(html, /location\.replace\('talk\.html'/);
  assert.match(html, /<a href="talk\.html">/);
});

test('錨點讓開的高度只在 html 算一次（兩邊都設會相加，跳過去會停錯位置）', () => {
  const css = fs.readdirSync(path.join(ROOT, 'assets/css')).map((f) => read(`assets/css/${f}`)).join('\n');
  assert.strictEqual((css.match(/scroll-padding-top:/g) || []).length, 1);
  assert.strictEqual((css.match(/scroll-margin-top:/g) || []).length, 0);
});
