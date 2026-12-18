// 單元開放規則：2026-12-18 起課程全部免費開放。
// 規則寫錯的後果：有人被擋在單元外面（要登入、要加入碼、等講師開放），跟「全部免費」的說法矛盾。
const test = require('node:test');
const assert = require('node:assert/strict');
const { unitAccess } = require('../assets/js/lib.js');

const u = (n) => ({ id: `m${n}` });
const order = Array.from({ length: 23 }, (_, i) => `m${i}`);

test('訪客不用登入就能看每一個單元', () => {
  for (const id of order) assert.equal(unitAccess({ id }, null, order), 'open');
});

test('登入但沒有加入碼，也能看全部單元', () => {
  assert.equal(unitAccess(u(15), { role: 'student', enrolled: false, limits: [] }, order), 'open');
});

test('班級設了開放進度也不會再鎖單元', () => {
  assert.equal(unitAccess(u(15), { role: 'student', enrolled: true, limits: [3] }, order), 'open');
  assert.equal(unitAccess(u(22), { role: 'student', enrolled: true, limits: [0, 2] }, order), 'open');
});

test('講師一樣全部看得到', () => {
  assert.equal(unitAccess(u(15), { role: 'teacher', enrolled: false, limits: [1] }, order), 'open');
});
