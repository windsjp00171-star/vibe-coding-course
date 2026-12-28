/*
 * handout.js — 紙本講義：讀取單元網頁，自動整理成學習單。每單元三個部分：跟著做、上課一起做、回家想看再看。
 * 網頁是唯一來源：改了單元內容，講義就跟著變，不用另外維護一份 Word 檔。
 * 網址：handout.html?m=m4（單一單元）、handout.html?m=book（整本必修手冊：封面、小工具長大表、必修單元）
 */
(function () {
  'use strict';
  const { MODULES, esc, $, isTeacher, getState } = window.Course;
  const { unitTerms } = window.CourseLib;
  const GLOSSARY = window.Glossary || [];
  // QR Code 一律指向正式網站：在本機預覽時印出來的講義，學員掃了也打得開
  const SITE = 'https://windsjp00171-star.github.io/vibe-coding-course/';
  const KEEP = window.KEEP;
  const MAX_TERMS = 6; // 名詞印太多就沒人看，其他的網頁上點得到

  const units = MODULES.filter((m) => m.ready);
  const CORE = units.filter((m) => /^[ABC]|結業/.test(m.part));
  // 兩種手冊：只印必修，或把 D 段選修也印進來
  const BOOKS = [
    { id: 'book', icon: '📘', title: `必修手冊（${CORE.length} 個單元）`, subtitle: '學習手冊．必修篇', of: () => CORE },
    { id: 'book-all', icon: '📗', title: `完整手冊（含選修，${units.length} 個單元）`, subtitle: '學習手冊．完整版', of: () => units },
  ];
  const bookOf = (id) => BOOKS.find((b) => b.id === id);
  const paper = $('[data-ho-paper]');
  const status = $('[data-ho-status]');
  let withAnswers = false;
  const wanted = new URLSearchParams(location.search).get('m');
  let mod = bookOf(wanted) || units.find((m) => m.id === wanted) || units[0];

  const text = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');

  // ---------- 從單元網頁擷取各區塊 ----------
  function extract(doc) {
    const hero = doc.querySelector('.module-hero');
    // 學員挑過小工具就印那個名字，還沒挑就留空格讓他寫
    const tool = getState().tool?.name || '＿＿＿＿＿＿';
    doc.querySelectorAll('[data-tool]').forEach((el) => { el.textContent = tool; });
    doc.querySelectorAll('.tool-pick').forEach((el) => { el.textContent = '聚餐點餐單、記帳小工具、值日輪班表、倒數計時器，或自己想一個'; });
    doc.querySelectorAll('[data-teacher-slot], .teacher, .install-steps details, button, .install-steps [hidden]').forEach((el) => el.remove());
    // 紙上沒有「第 03 段」可以翻，講清楚那是網頁上的段落
    const paperText = (el) => text(el).replace(/第 0?(\d+)(?:、0?(\d+))? 段/g, (_, a, b) => `網頁第 ${a}${b ? `、${b}` : ''} 段`).replace('打開這一頁下面的', '打開課程網頁的').replace('往下看', '到網頁上看').replace(/(?<=登記在)下面|下面(?=登記)/g, '網頁上').replace(/[上下]面(?=的(?:模擬|範例|指令|產生器|工具|圖解)|有範例|是範例)/g, '網頁上');
    const items = (list) => [...list].map(paperText);

    const makeSec = doc.querySelector('#make');
    const workshops = [...doc.querySelectorAll('main > section')].filter((s) => s.querySelector('.workshop')).map((s) => ({
      title: text(s.querySelector('h2')),
      how: [...s.querySelectorAll('.ws-how p:not(.muted)')].map((p) => ({ label: text(p.querySelector('b')), body: paperText(p).replace(text(p.querySelector('b')), '') })),
      steps: [...s.querySelectorAll('.workshop ol > li')].map((li) => {
        const time = text(li.querySelector('.time'));
        const title = paperText(li.querySelector('.step-title'));
        li.querySelectorAll('.time, .step-title').forEach((el) => el.remove());
        return { time, title, body: paperText(li) };
      }),
      blanks: [...s.querySelectorAll('.print-only')].map((el) => el.innerHTML),
    }));
    const homework = doc.querySelector('#homework');
    const inUse = (el) => el.closest('#homework') || [...doc.querySelectorAll('main > section')].some((s) => s.querySelector('.workshop') && s.contains(el));

    return {
      eyebrow: text(hero?.querySelector('.eyebrow')),
      title: text(hero?.querySelector('h1')),
      make: {
        title: text(makeSec.querySelector('h2')),
        steps: [...makeSec.querySelectorAll('.make-steps > li')].map((li) => {
          const sub = [...li.querySelectorAll('.tool-check li')].map(text);
          li.querySelector('.tool-check')?.remove();
          return { body: paperText(li), sub };
        }),
        prompt: makeSec.querySelector('#make-prompt')?.textContent.trim() || '',
        ok: text(makeSec.querySelector('.make-ok')).replace('做到這樣就成功：', ''),
        stuck: paperText(makeSec.querySelector('details p')),
      },
      guides: [...doc.querySelectorAll('[data-ho-steps]')].map((ol) => ({ title: ol.dataset.hoSteps, steps: [...ol.children].map((li) => {
        const head = text(li.querySelector('.step-title'));
        return { head, body: text(li).replace(head, '').trim() };
      }) })),
      workshops,
      homework: homework ? items(homework.querySelectorAll('.checklist li')) : [],
      // 不屬於工作坊的填空：回家想練再寫
      practice: [...doc.querySelectorAll('.print-only')].filter((el) => !el.matches('[data-quiz-print]') && !inUse(el) && text(el)).map((el) => el.innerHTML),
      reflect: [...(homework?.querySelectorAll('.print-only') || [])].map((el) => el.innerHTML),
      terms: unitTerms(text(doc.querySelector('main')), GLOSSARY).slice(0, MAX_TERMS).map((id) => GLOSSARY.find((g) => g.id === id)),
    };
  }

  // ---------- 排版 ----------
  function qrSvg(url) {
    if (typeof window.qrcode !== 'function') return '';
    const qr = window.qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    return qr.createSvgTag({ cellSize: 3, margin: 0, scalable: true });
  }

  // 小測驗：學員版只有題目；講師版標出正確答案並附解說
  function quizHtml(questions) {
    return questions.map((q, i) => `
      <div class="print-q"><b>${i + 1}. ${esc(q.q)}</b>
        <ol>${q.options.map((o, j) => `<li class="${withAnswers && j === q.answer ? 'ho-correct' : ''}">${esc(o)}</li>`).join('')}</ol>
        ${withAnswers ? `<p class="ho-why">解說：${esc(q.why)}</p>` : ''}</div>`).join('');
  }

  const tick = (list) => `<ul class="ho-check">${list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;

  function unitHtml(unit, d) {
    const questions = window.QuizBank[unit.id] || [];
    const sec = (title, body, cls = '') => `<section class="ho-sec ${cls}"><h2 class="ho-h">${esc(title)}</h2>${body}</section>`;
    const page = (name, note, body) => `<div class="ho-page"><p class="ho-page-tag"><b>${name}</b><span>${note}</span><i>單元 ${unit.no}　${esc(unit.title)}</i></p>${body}</div>`;
    const blocks = (list) => list.map((h) => `<div class="ho-block">${h}</div>`).join('');

    const doPage = page('跟著做', '上課先做這一頁', `
      <header class="ho-head">
        <div>
          <p class="ho-eyebrow">Vibe Coding 實戰課．單元 ${unit.no}${withAnswers ? '<span class="ho-teacher-badge">講師版．附答案</span>' : ''}</p>
          <h1>${esc(d.make.title)}</h1>
          <p class="ho-fields"><span>姓名 <i></i></span><span>我的小工具 <i></i></span></p>
        </div>
        <figure class="ho-qr">${qrSvg(`${SITE}${unit.file}#make`)}<figcaption>${d.make.prompt ? '掃描後按「複製」<br>不用自己打字' : '掃描打開網頁版'}</figcaption></figure>
      </header>
      <p class="ho-small">用電腦的人：打開課程網站，點「單元 ${unit.no}」，第一段就是這一頁。</p>
      <ul class="ho-check ho-do">${d.make.steps.map((x) => `<li>${esc(x.body)}${x.sub.length ? tick(x.sub) : ''}</li>`).join('')}</ul>
      ${d.make.prompt ? `<div class="ho-say"><b>要貼給 AI 的話</b><pre>${esc(d.make.prompt)}</pre></div>` : ''}
      <p class="ho-ok"><b>做到這樣就成功：</b>${esc(d.make.ok)}</p>
      <p class="ho-stuck"><b>卡住了？</b>${esc(d.make.stuck)}</p>
      ${sec('只要記住這三句', `<ol class="ho-keep">${KEEP[unit.id].map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`, 'ho-whole')}
      ${d.guides.length ? `<div class="ho-guides">${d.guides.map((g) => sec(g.title, `<ol class="ho-guide">${g.steps.map((x) => `<li><b>${esc(x.head)}</b>${x.body ? `<span>${esc(x.body)}</span>` : ''}</li>`).join('')}</ol>`)).join('')}</div>` : ''}`);

    const together = page('上課一起做', '跟同組的人一起', `
      ${d.workshops.map((w) => sec(w.title, `
        <div class="ho-how">${w.how.map((x) => `<p><b>${esc(x.label)}</b>${esc(x.body)}</p>`).join('')}</div>
        <table class="ho-steps"><thead><tr><th>時間</th><th>要做的事</th><th>我的筆記</th></tr></thead><tbody>${w.steps.map((s) => `
          <tr><td>${esc(s.time)}</td><td>${s.title ? `<b>${esc(s.title)}</b><br>` : ''}${esc(s.body)}</td><td class="ho-note"></td></tr>`).join('')}</tbody></table>
        ${blocks(w.blanks)}`)).join('')}
      ${d.homework.length ? sec('帶回家', tick(d.homework), 'ho-whole') : ''}`);

    const later = d.practice.length || d.reflect.length || d.terms.length || questions.length ? page('回家想看再看', '不看也跟得上下一堂', `
      ${questions.length ? sec('小測驗', `<div class="ho-quiz">${quizHtml(questions)}</div>${withAnswers ? '' : '<p class="ho-small">答案和說明在網頁上，掃第一頁的 QR code。</p>'}`) : ''}
      ${d.terms.length ? sec('看不懂的詞', `<dl class="ho-terms">${d.terms.map((g) => `<div><dt>${esc(g.term)}</dt><dd>${esc(g.plain)}</dd></div>`).join('')}</dl>`) : ''}
      ${d.practice.length || d.reflect.length ? sec('想再練一下', `<div class="ho-extra">${blocks([...d.practice, ...d.reflect])}</div>`) : ''}`) : '';

    return `<article class="ho-unit">${doPage}${together}${later}</article>`;
  }

  async function fetchUnit(unit) {
    const res = await fetch(unit.file);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return extract(new DOMParser().parseFromString(await res.text(), 'text/html'));
  }

  // 整本手冊：封面＋小工具長大表＋各單元（每單元從新的一頁開始）。只放這位使用者目前看得到的單元。
  function coverHtml(list) {
    return `<section class="ho-cover">
      <p class="ho-eyebrow">給非工程師的 AI 寫程式課${withAnswers ? '<span class="ho-teacher-badge">講師版．附答案</span>' : ''}</p>
      <h1>Vibe Coding 實戰課<br><small>${esc(mod.subtitle || '學習手冊')}</small></h1>
      <p class="ho-lead">先做出東西，再講道理。整本都在養同一個你自己挑的小工具，每上一個單元，它就多會一件事。</p>
      <p class="ho-fields"><span>姓名 <i></i></span><span>我的小工具 <i></i></span></p>
      <h2 class="ho-h">小工具長大表</h2>
      <p class="ho-small">做完一個單元的「跟著做」就打勾。</p>
      <ul class="ho-check ho-toc">${list.map((m) => `<li><b>${m.no}　${esc(m.title)}</b><span>${esc(m.gain)}</span></li>`).join('')}</ul>
      <figure class="ho-qr ho-qr-cover">${qrSvg(SITE)}<figcaption>課程網站</figcaption></figure>
    </section>`;
  }


  function isTeacherNow() { return isTeacher() || window.Members?.profile?.role === 'teacher'; }

  async function load() {
    const isBook = Boolean(mod.of);
    $('[data-ho-back]').href = isBook ? 'learn.html' : mod.file;
    document.title = `${isBook ? `Vibe Coding 實戰課 ${mod.title}` : `單元 ${mod.no} 講義`}${withAnswers ? '（講師版）' : ''}｜Vibe Coding 實戰課`;
    const all = isBook ? mod.of() : [mod];
    const list = all; // 全部單元免費開放，講義也不再擋
    status.textContent = isBook ? `整理 ${list.length} 個單元中…` : '整理講義中…';
    try {
      const data = await Promise.all(list.map(fetchUnit));
      const body = list.map((m, i) => unitHtml(m, data[i])).join('');
      const partial = isBook && list.length < all.length
        ? `<p class="ho-partial">⚠️ 本冊只含目前開放的 ${list.length} 個單元（全部共 ${all.length} 個），其餘單元開放後請重新列印。</p>`
        : '';
      paper.innerHTML = isBook ? coverHtml(list).replace('</section>', `${partial}</section>`) + body : body;
      status.textContent = isBook && list.length < all.length ? `目前開放 ${list.length} 個單元，其他單元開放後再印` : '';
    } catch (err) {
      paper.innerHTML = '<section class="ho-gate"><h2>講義載入失敗</h2><p>請重新整理頁面再試一次。</p></section>';
      status.textContent = `（${err.message}）`;
    }
  }

  const select = $('[data-ho-unit]');
  select.innerHTML = BOOKS.map((b) => `<option value="${b.id}" ${b === mod ? 'selected' : ''}>${b.icon} ${esc(b.title)}</option>`).join('')
    + units.map((m) => `<option value="${m.id}" ${m === mod ? 'selected' : ''}>${m.no}．${esc(m.title)}</option>`).join('');
  select.addEventListener('change', () => {
    mod = bookOf(select.value) || units.find((m) => m.id === select.value);
    history.replaceState(null, '', `?m=${mod.id}`);
    load();
  });
  $('[data-ho-print]').addEventListener('click', () => window.print());
  // 講師版開關：登入的講師都看得到。
  // 不能只看 isTeacher()：那是「講師教學提示載好了」，而講義頁沒有教學提示欄位，永遠不會載。
  const teacherToggle = $('[data-ho-teacher]');
  const showToggle = () => { teacherToggle.hidden = !isTeacherNow(); };
  document.addEventListener('course:teacher', showToggle);
  showToggle();
  $('[data-ho-answers]').addEventListener('change', (e) => {
    withAnswers = e.target.checked && isTeacherNow();
    load();
  });
  // 講師也可以用網址直接開講師版（?answers=1），方便一次存成 PDF；不是講師就忽略
  const wantAnswers = () => {
    if (new URLSearchParams(location.search).get('answers') !== '1' || withAnswers || !isTeacherNow()) return;
    withAnswers = true;
    $('[data-ho-answers]').checked = true;
    load();
  };
  document.addEventListener('course:teacher', wantAnswers);
  // 登入資料讀完才知道是不是講師：這時候再顯示開關、重畫講義
  document.addEventListener('course:auth', () => { showToggle(); wantAnswers(); load(); });
  load();

  window.Tour.register([
    { tour: 'ho-tools', title: '紙本講義', text: '選單元，按「列印」就能印出學習單，也可以存成 PDF。每單元分三部分：第一頁上課跟著做，第二頁上課一起做，最後是回家想看再看的名詞和小測驗。選單第一項是整本必修手冊，有封面和小工具長大表。' },
  ]);
})();
