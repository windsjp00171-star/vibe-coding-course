const test = require('node:test');
const assert = require('node:assert');
const { PRACTICE } = require('../assets/js/practice-data.js');

test('八則訊息欄位齊全，而且真假混著出，不能全按同一個過關', () => {
  assert.strictEqual(PRACTICE.length, 8);
  PRACTICE.forEach((m) => ['kind', 'from', 'scene', 'text', 'why', 'sign', 'act'].forEach((k) => assert.ok(m[k], `${m.from} 少了 ${k}`)));
  const safe = PRACTICE.filter((m) => m.safe).length;
  assert.ok(safe >= 2 && safe <= 6);
});

test('可以照做的訊息不能叫人給錢、給資料或點連結', () => {
  PRACTICE.filter((m) => m.safe).forEach((m) => assert.doesNotMatch(m.text, /匯|轉帳|付款|繳|密碼|驗證碼|https?:|\.example|連結/));
});

test('網址只用不可能被註冊的 .example，不出現可撥打的電話', () => {
  PRACTICE.forEach((m) => {
    (m.text.match(/[a-z0-9-]+\.[a-z]{2,}/gi) || []).forEach((u) => assert.match(u, /\.example$/));
    assert.doesNotMatch(m.text, /0\d{1,3}-?\d{3,}/);
  });
});
