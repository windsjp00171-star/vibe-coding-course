// 紙本講義：名詞表漏掉單元裡真的有出現的詞、或印出只有網頁上做得到的事，學員拿到的紙本就會看不懂。
const test = require('node:test');
const assert = require('node:assert/strict');
const { unitTerms } = require('../assets/js/lib.js');
const fs = require('node:fs');
const path = require('node:path');
const GLOSSARY = require('../assets/js/glossary-data.js');
const { KEEP } = require('../assets/js/keep-data.js');

const read = (f) => fs.readFileSync(path.resolve(__dirname, '..', f), 'utf8');

test('名詞速查只列單元裡真的出現過的詞，而且依出現順序', () => {
  const ids = unitTerms('先用 Git 存檔，再 push 到 GitHub。部署之後……', GLOSSARY);
  assert.deepEqual(ids, ['git', 'push', 'github', 'deploy']);
});

test('同一個詞出現很多次，名詞表只列一次', () => {
  const ids = unitTerms('Git、Git、還是 Git', GLOSSARY);
  assert.deepEqual(ids, ['git']);
});

test('每個單元都有「只要記住這三句」：剛好三句、夠短、離開網頁也看得懂', () => {
  const ids = [...read('assets/js/core.js').matchAll(/\{ id: '(m\d+)', no: \d+/g)].map((m) => m[1]);
  assert.deepEqual(Object.keys(KEEP).sort(), ids.sort());
  Object.entries(KEEP).forEach(([id, list]) => {
    assert.equal(list.length, 3, id);
    list.forEach((x) => {
      assert.ok(x.length <= 45, `${id} 太長：${x}`);
      assert.doesNotMatch(x, /點下面|點卡片|拉拉看|第 \d+ 段|往下/, `${id} 有網頁用語`);
    });
  });
});

test('最需要照著點的操作步驟會印在紙上：單元 3 上線、單元 6 安裝', () => {
  assert.equal(read('modules/05-deploy.html').match(/data-ho-steps="/g).length, 1);
  assert.equal(read('modules/02-install.html').match(/data-ho-steps="/g).length, 2);
});
