/*
 * practice.js — 防詐練習：一次一則訊息，按「可以照做」或「先停，去確認」。
 * 題目在 practice-data.js。作答只留在畫面上，不儲存也不送出。
 */
(function () {
  'use strict';
  const { $, esc } = window.Course;
  const LIST = window.PRACTICE;
  const host = $('[data-practice]');
  const picks = [];
  const KIND = { 簡訊: '💬', LINE: '💬', 來電: '📞' };

  const right = (i) => (picks[i] === 'go') === LIST[i].safe;
  const score = () => LIST.filter((_, i) => picks[i] && right(i)).length;

  // 換畫面後把焦點和捲動帶回題目開頭：手機上「下一題」在最下面，不帶回去會看到一半
  function show(html) {
    host.innerHTML = html;
    const head = $('[data-pr-head]', host);
    head.focus({ preventScroll: true });
    host.scrollIntoView({ block: 'start' });
  }

  function question(i) {
    const m = LIST[i];
    show(`
      <p class="pr-count" data-pr-head tabindex="-1">第 ${i + 1} 則，共 ${LIST.length} 則</p>
      <p class="pr-scene">${esc(m.scene)}</p>
      <div class="pr-msg">
        <p class="pr-from"><span aria-hidden="true">${KIND[m.kind]}</span> ${esc(m.kind)}．${esc(m.from)}</p>
        <p class="pr-text">${m.kind === '來電' ? `「${esc(m.text)}」` : esc(m.text)}</p>
      </div>
      <div class="pr-btns" data-tour="pr-pick">
        <button type="button" class="btn" data-pick="go">可以照做</button>
        <button type="button" class="btn" data-pick="stop">先停，去確認</button>
      </div>
      <div data-pr-why aria-live="polite"></div>`);
  }

  function answer(i, pick) {
    if (picks[i]) return; // 連點只算第一下
    picks[i] = pick;
    const m = LIST[i];
    const ok = right(i);
    host.querySelectorAll('[data-pick]').forEach((b) => {
      b.disabled = true;
      if ((b.dataset.pick === 'go') === m.safe) b.classList.add('is-answer');
      else if (b.dataset.pick === pick) b.classList.add('is-miss');
    });
    const verdict = ok ? (m.safe ? '✓ 對，這則可以照做。' : '✓ 對，先停下來。')
      : (m.safe ? '這則其實可以照做。多確認一次也沒有錯。' : '✗ 這則要先停。');
    $('[data-pr-why]', host).innerHTML = `
      <div class="pr-why ${m.safe ? 'is-safe' : 'is-stop'}">
        <p class="pr-verdict">${verdict}</p>
        <p>${esc(m.why)}</p>
        <p><b>${m.safe ? '為什麼放心' : '看到這個就停'}：</b>${esc(m.sign)}</p>
        <p><b>怎麼做：</b>${esc(m.act)}</p>
      </div>
      <p><button type="button" class="btn btn-primary pr-next" data-next>${i + 1 < LIST.length ? '下一則 →' : '看結果 →'}</button></p>`;
  }

  function result() {
    const fell = LIST.filter((m, i) => !m.safe && !right(i));
    const wary = LIST.filter((m, i) => m.safe && !right(i));
    show(`
      <h2 data-pr-head tabindex="-1">${LIST.length} 則看完，答對 ${score()} 則</h2>
      ${fell.length ? `<p>下面這幾則最容易讓你上當，記住它們的樣子：</p><ul>${fell.map((m) => `<li><b>${esc(m.sign)}</b>（${esc(m.kind)}．${esc(m.from)}）</li>`).join('')}</ul>`
        : '<p><b>該停的你都停下來了。</b>把這一頁傳給家人，也讓他們練一次。</p>'}
      ${wary.length ? '<p class="muted">有些沒問題的訊息你也選了先確認。這不算錯，寧可多打一通電話。</p>' : ''}
      <div class="pr-rule"><b>只要記住一句</b>
        <p>叫你匯款、改帳號、給密碼或驗證碼、點連結填資料，就先停，<br>用你自己原本的號碼打回去確認。</p></div>
      <div class="pr-links">
        <a class="btn btn-primary" href="assets/files/ai-scam-card.pdf" target="_blank" rel="noopener">下載自保卡</a>
        <a class="btn" href="talk.html#defense">看兩道防線</a>
        <button type="button" class="btn" data-again>再練一次</button>
      </div>
      <p class="muted">已經匯錢或給了資料？先打銀行客服，再撥 165 反詐騙專線。</p>`);
  }

  let at = 0;
  host.addEventListener('click', (e) => {
    const pick = e.target.closest('[data-pick]');
    if (pick) { answer(at, pick.dataset.pick); return; }
    if (e.target.closest('[data-next]')) { at += 1; if (at < LIST.length) question(at); else result(); return; }
    if (e.target.closest('[data-start], [data-again]')) { at = 0; picks.length = 0; question(0); }
  });

  window.Tour.register([
    { tour: 'pr-start', title: '防詐練習', text: '一共八則訊息，一次看一則。按下「開始練習」就可以玩，不用登入。' },
    { tour: 'pr-pick', title: '兩個按鈕選一個', text: '覺得沒問題就按「可以照做」，覺得怪怪的就按「先停，去確認」。按錯沒關係，馬上會告訴你原因，也不會留下紀錄。' },
    { tour: 'pr-qr', title: '上課時投影這個', text: '講師把這一頁投影出來，大家用手機掃一下，就能在自己的手機上練習。' },
  ]);
})();
