/*
 * core.js — 每一頁都會載入的共用骨架：
 * 頁首、學員／講師模式、投影模式、進度、測驗引擎、計時器、提示訊息。
 * 頁面用 <body data-module="m1" data-base="../"> 告訴這支程式自己是誰。
 */
(function () {
  'use strict';

  // id 是固定的代號（檔名、學習紀錄、資料庫都用它，不能改）；no 是學員看到的單元編號，照上課順序排。
  // needs：free＝免費版 Claude 就能做；code＝動手的部分需要 Claude Code（付費方案）。
  // gain：做完這個單元的「先做再說」，學員自己的小工具多了什麼能力。
  const MODULES = [
    { id: 'm1', no: 1, part: 'A 免費動手做', emoji: '🚗', title: '用說的，做出第一個小工具', file: 'modules/01-vibe-coding.html', minutes: 15, inClass: 30, post: 10, needs: 'free', gain: '有畫面，按得動' },
    { id: 'm0', no: 2, part: 'A 免費動手做', emoji: '🧠', title: 'AI 到底在做什麼？', file: 'modules/00-ai-basics.html', minutes: 25, inClass: 25, post: 10, needs: 'free', gain: '有人幫它查證' },
    { id: 'm5', no: 3, part: 'A 免費動手做', emoji: '🚀', title: '把作品放上網路', file: 'modules/05-deploy.html', minutes: 20, inClass: 35, post: 15, needs: 'free', gain: '有網址，傳得出去' },
    { id: 'm7', no: 4, part: 'A 免費動手做', emoji: '🛡️', title: 'AI 會被騙：你是門神', file: 'modules/07-ai-attacks.html', minutes: 20, inClass: 35, post: 10, needs: 'free', gain: '不會亂聽別人的指令' },
    { id: 'm6', no: 5, part: 'A 免費動手做', emoji: '🔑', title: '鑰匙與機密別外流', file: 'modules/06-secrets.html', minutes: 20, inClass: 30, post: 10, needs: 'free', gain: '不會把個資說出去' },
    { id: 'm2', no: 6, part: 'B 升級', emoji: '🧰', title: '要不要升級？請 AI 住進你的電腦', file: 'modules/02-install.html', minutes: 15, inClass: 40, post: 10, needs: 'code', gain: '知道自己需不需要升級' },
    { id: 'm3', no: 7, part: 'B 升級', emoji: '🗣️', title: '怎麼跟 Claude Code 合作', file: 'modules/03-work-with-claude.html', minutes: 25, inClass: 45, post: 20, needs: 'code', gain: '有一份清楚的需求' },
    { id: 'm4', no: 8, part: 'B 升級', emoji: '💾', title: 'Git 與 GitHub 白話講', file: 'modules/04-git-github.html', minutes: 20, inClass: 25, post: 15, needs: 'free', gain: '改壞了救得回來' },
    { id: 'm8', no: 9, part: 'B 升級', emoji: '🩺', title: '上線前的 Vibe Check', file: 'modules/08-vibe-check.html', minutes: 25, inClass: 35, post: 15, needs: 'code', gain: '被挑過毛病' },
    { id: 'm10', no: 10, part: 'C 存資料', emoji: '🗄️', title: '存資料：放在哪、誰看得到', file: 'modules/10-supabase.html', minutes: 25, inClass: 150, post: 20, needs: 'code', gain: '記得住資料' },
    { id: 'm20', no: 11, part: 'C 存資料', emoji: '🛟', title: '三個月後還救得回來嗎', file: 'modules/20-handover.html', minutes: 20, inClass: 35, post: 15, needs: 'code', gain: '有自己的說明書' },
    { id: 'm9', no: 12, part: '結業', emoji: '🎓', title: '做出你的工具與結業', file: 'modules/09-final.html', minutes: 15, inClass: 150, post: 0, needs: 'code', gain: '可以交給別人用' },
    { id: 'm11', no: 13, part: 'D 進階選修', emoji: '🪪', title: '會員系統：註冊、登入、權限', file: 'modules/11-members.html', minutes: 20, inClass: 40, post: 15, needs: 'free', gain: '認得出是誰在用' },
    { id: 'm12', no: 14, part: 'D 進階選修', emoji: '🤖', title: 'LINE AI 小秘書（LINE 場）', file: 'modules/12-line-bot.html', minutes: 20, inClass: 180, post: 30, featured: true, needs: 'code', gain: '聽得懂一句話' },
    { id: 'm13', no: 15, part: 'D 進階選修', emoji: '💚', title: 'LINE 登入：免記帳號密碼', file: 'modules/13-line-login.html', minutes: 20, inClass: 35, post: 15, needs: 'code', gain: '可以用 LINE 登入' },
    { id: 'm14', no: 16, part: 'D 進階選修', emoji: '📱', title: 'PWA：讓網站變成手機 App', file: 'modules/14-pwa.html', minutes: 15, inClass: 35, post: 10, needs: 'code', gain: '住進手機桌面' },
    { id: 'm15', no: 17, part: 'D 進階選修', emoji: '🔔', title: '推播通知：主動提醒使用者', file: 'modules/15-push.html', minutes: 20, inClass: 30, post: 10, needs: 'free', gain: '會提醒人' },
    { id: 'm16', no: 18, part: 'D 進階選修', emoji: '🧩', title: 'Agent、MCP 與 Skill', file: 'modules/16-agents.html', minutes: 25, inClass: 35, post: 15, needs: 'code', gain: '會照著手冊做事' },
    { id: 'm17', no: 19, part: 'D 進階選修', emoji: '📊', title: 'AI 時代的資料整理', file: 'modules/17-data.html', minutes: 25, inClass: 30, post: 15, needs: 'free', gain: '看得懂亂七八糟的資料' },
    { id: 'm18', no: 20, part: 'D 進階選修', emoji: '💬', title: '怎麼問出好答案', file: 'modules/18-prompting.html', minutes: 25, inClass: 30, post: 10, needs: 'free', gain: '會好好介紹自己' },
    { id: 'm19', no: 21, part: 'D 進階選修', emoji: '🎭', title: 'AI 詐騙：變臉與變聲', file: 'modules/19-deepfake.html', minutes: 25, inClass: 30, post: 15, needs: 'free', gain: '有一道防詐暗號' },
    { id: 'm21', no: 22, part: 'D 進階選修', emoji: '⚖️', title: '這東西能不能用？', file: 'modules/21-compliance.html', minutes: 25, inClass: 35, post: 15, needs: 'free', gain: '知道界線在哪裡' },
    { id: 'm22', no: 23, part: 'D 進階選修', emoji: '💸', title: 'AI 要花多少錢', file: 'modules/22-cost.html', minutes: 20, inClass: 30, post: 10, needs: 'free', gain: '算得出要花多少錢' },
  ];
  // 已經做好、可以點進去的單元（其餘在課程地圖上顯示「製作中」）
  const READY = new Set(['m0', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10', 'm11', 'm12', 'm13', 'm14', 'm15', 'm16', 'm17', 'm18', 'm19', 'm20', 'm21', 'm22']);
  // 2026-12-18 起全部單元免費開放，不用登入（trial 一律為 true，訪客進單元頁不會先被擋住）
  MODULES.forEach((m) => { m.ready = READY.has(m.id); m.trial = true; });

  const STORE_KEY = 'vibe-course-v1';

  // ---------- 儲存（瀏覽器可能封鎖 localStorage，所有存取都要包 try） ----------
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
  }
  function save(state) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* 無痕模式：進度不保存，但頁面照常運作 */ }
  }
  function getState() { return { progress: {}, mode: 'student', name: '', ...load() }; }
  function update(patch) { const next = { ...getState(), ...patch }; save(next); return next; }

  function recordModule(moduleId, result) {
    const state = getState();
    const prev = state.progress[moduleId] || {};
    const best = Math.max(prev.best || 0, result.percent);
    const progress = { ...state.progress, [moduleId]: { done: prev.done || result.passed, best } };
    update({ progress });
    refreshProgressBar();
    document.dispatchEvent(new CustomEvent('course:progress', { detail: { moduleId, ...progress[moduleId] } }));
  }

  function completedCount() {
    const { progress } = getState();
    return MODULES.filter((m) => progress[m.id]?.done).length;
  }

  // ---------- 小工具 ----------
  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function $(sel, root = document) { return root.querySelector(sel); }
  function $$(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

  let toastTimer = null;
  function toast(message) {
    let el = $('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
    el.textContent = message;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 2400);
  }

  // ---------- 模式 ----------
  // 講師內容不在公開網站裡：只有載入講師檔案（本機）或講師登入（雲端）後才會有
  let teacherReady = false;

  function applyMode(requested) {
    const mode = teacherReady ? requested : 'student';
    document.documentElement.dataset.mode = mode;
    $$('.mode-switch button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    const banner = $('.teacher-banner');
    if (banner) banner.hidden = mode !== 'teacher';
  }

  function setMode(mode) {
    update({ mode });
    applyMode(mode);
    toast(mode === 'teacher' ? '已切到講師模式：紫色框是教學提示' : '已切回學員模式');
  }

  // ---------- 講師內容：填進各頁的 data-teacher-slot ----------
  function enableTeacher(notes) {
    if (!notes) return;
    $$('[data-teacher-slot]').forEach((slot) => {
      const note = notes[slot.dataset.teacherSlot];
      if (!note) return;
      slot.className = note.cls;
      slot.innerHTML = note.html; // 內容來自講師自己的檔案或受權限保護的資料庫，不是使用者輸入
    });
    teacherReady = true;
    document.dispatchEvent(new CustomEvent('course:teacher'));
    const sw = $('.mode-switch');
    if (sw) sw.hidden = false;
    applyMode(getState().mode);
  }

  // 講師在自己電腦上課時，課程資料夾裡會有私人的 teacher/notes.js（公開 repo 不含這個檔案）
  function loadLocalTeacherNotes() {
    const local = ['localhost', '127.0.0.1', ''].includes(location.hostname);
    if (!local) return;
    const script = document.createElement('script');
    // 帶上和 core.js 一樣的版本號：沒有版本號時，瀏覽器會一直拿快取裡的舊提示
    const ver = document.querySelector('script[src*="core.js"]')?.src.split('v=')[1] || Date.now();
    script.src = `${document.body.dataset.base || './'}teacher/notes.js?v=${ver}`;
    script.onload = () => enableTeacher(window.TEACHER_NOTES);
    script.onerror = () => {}; // 學員自己在本機開也沒有這個檔案，安靜略過
    document.head.append(script);
  }

  // ---------- 頁首 ----------
  function renderHeader() {
    const host = $('[data-course-header]');
    if (!host) return;
    const base = document.body.dataset.base || './';
    const current = MODULES.find((m) => m.id === document.body.dataset.module);
    // 每一頁都要說得出自己是誰。原本每一頁都寫「課程首頁」，
    // 逛起來會分不出「介紹頁」和「教材頁」的差別。
    const PAGE_NAMES = {
      index: '首頁', learn: '課程教材', enroll: '課程介紹與報名', security: '半日資安課', 'data-guard': '全員資安習慣課', talk: 'AI 資安講座', practice: '防詐練習', checkup: '團隊程式健檢', privacy: '隱私權政策',
      works: '學員作品牆', verify: '結業證明查證', me: '我的學習', glossary: '名詞小辭典', scan: '金鑰體檢站',
      pitfalls: '踩坑圖鑑', quizshow: '課堂搶答', handout: '紙本講義', teacher: '管理後台', quote: '內訓報價單',
      'guide-supabase': '圖解：Supabase', 'guide-line': '圖解：LINE Developers', 'guide-vercel': '圖解：Vercel', board: '交流留言板',
    };
    const pageKey = (location.pathname.split('/').pop() || 'index').replace('.html', '') || 'index';
    const where = current ? `單元 ${current.no}／${MODULES.length}` : (PAGE_NAMES[pageKey] || '課程網站');
    host.className = 'site-header';
    host.innerHTML = `
      <div class="teacher-banner" hidden>講師模式：紫色虛線框是教學提示、討論題和時間建議，學員看不到。按 <kbd>P</kbd> 進入投影模式</div>
      <div class="wrap">
        <a class="brand" href="${base}index.html" data-tour="home" title="回首頁">
          <span class="brand-mark" aria-hidden="true">V</span>
          <span><span class="brand-org">EMMARK </span>Vibe Coding 實戰課<small>${esc(where)}</small></span>
        </a>
        <div class="header-tools">
          <div class="mode-switch" role="group" aria-label="檢視模式" data-tour="mode" hidden>
            <button type="button" data-mode="student" aria-pressed="true">學員</button>
            <button type="button" data-mode="teacher" aria-pressed="false">講師</button>
          </div>
          <a class="btn btn-sm btn-ghost${pageKey === 'learn' ? ' is-here' : ''}" href="${base}learn.html#map" data-tour="map-link"${pageKey === 'learn' ? ' aria-current="page"' : ''} title="所有單元的清單，可以跳著上">${ico('map')}課程地圖</a>
          <a class="btn btn-sm btn-ghost${pageKey === 'security' ? ' is-here' : ''}" href="${base}security.html" data-tour="security-link"${pageKey === 'security' ? ' aria-current="page"' : ''} title="半日資安課：防 AI 詐騙，不用電腦、不用寫程式">${ico('shield')}資安課</a>
          <button type="button" class="btn btn-sm btn-ghost" data-action="present" data-tour="present" data-teacher-only hidden title="投影模式（快捷鍵 P）">${ico('screen')}投影</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="presenter" data-teacher-only hidden title="開一個只有你看得到的提詞視窗：講師提示、下一段、計時（快捷鍵 S）">${ico('mic')}提詞</button>
          <a class="btn btn-sm btn-ghost${pageKey === 'quizshow' ? ' is-here' : ''}" href="${base}quizshow.html" data-tour="quizshow" data-teacher-only hidden${pageKey === 'quizshow' ? ' aria-current="page"' : ''} title="課堂搶答：投影出來，學員舉手作答">${ico('target')}搶答</a>
          ${current ? `<button type="button" class="btn btn-sm btn-ghost" data-action="print" data-tour="print" title="打開這個單元的紙本講義（2～4 張 A4）">${ico('print')}講義</button>` : ''}
          <a class="btn btn-sm btn-ghost" href="${base}glossary.html${current ? `?from=${current.id}` : ''}" data-tour="glossary" title="看不懂的專業名詞，這裡查">${ico('book')}名詞</a>
          <a class="btn btn-sm btn-ghost${pageKey === 'board' ? ' is-here' : ''}" href="${base}board.html" data-tour="board-link"${pageKey === 'board' ? ' aria-current="page"' : ''} title="開通的學員和講師一起討論：卡關求救、分享作品">${ico('chat')}留言板</a>
          <span data-auth-slot data-tour="auth"></span>
        </div>
        <button type="button" class="btn btn-sm btn-help" data-action="tour">？ 教學</button>
      </div>
      <div class="progress-bar" aria-hidden="true"><span></span></div>`;
    host.addEventListener('click', (e) => {
      const modeBtn = e.target.closest('[data-mode]');
      if (modeBtn) setMode(modeBtn.dataset.mode);
      const action = e.target.closest('[data-action]')?.dataset.action;
      if (action === 'present') togglePresent();
      if (action === 'presenter') openPresenter();
      if (action === 'print') window.open(`${base}handout.html?m=${current.id}`, '_blank', 'noopener');
      if (action === 'tour' && window.Tour) window.Tour.start();
    });
    // 按鈕太多放不下時（講師登入後多了幾顆），右邊淡出，提示可以左右滑
    const tools = host.querySelector('.header-tools');
    const markOverflow = () => tools.classList.toggle('is-overflowing', tools.scrollWidth > tools.clientWidth + 2);
    if (window.ResizeObserver) new ResizeObserver(markOverflow).observe(tools);
    new MutationObserver(markOverflow).observe(tools, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    markOverflow();
    refreshProgressBar();
    renderPageNav();
    trackBarHeights();
  }

  // 錨點跳轉要讓開頂端固定的列。高度用量的寫進 CSS 變數，不寫死：
  // 頁首的按鈕會折行、講師模式會多一條橫幅、手機上頁首不固定，寫死的數字一定會跟實際差一截。
  function trackBarHeights() {
    const root = document.documentElement;
    const header = $('.site-header');
    const nav = $('.page-nav');
    const measure = () => {
      const pinned = header && getComputedStyle(header).position === 'sticky';
      root.style.setProperty('--header-h', `${pinned ? header.offsetHeight : 0}px`);
      root.style.setProperty('--nav-h', `${nav ? nav.offsetHeight : 0}px`);
    };
    measure();
    window.addEventListener('resize', measure);
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(measure);
      [header, nav].filter(Boolean).forEach((el) => ro.observe(el));
    }
  }

  // 頁首工具的小圖示：白板筆畫的線條圖（取代 emoji，全站同一種粗細）
  const ICONS = {
    map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/>',
    screen: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>',
    print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="1.5"/><path d="M7 14h10v7H7z"/>',
    clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    book: '<path d="M4 5c3-1.5 5.5-1.5 8 .5 2.5-2 5-2 8-.5v14c-3-1.5-5.5-1.5-8 .5-2.5-2-5-2-8-.5z"/><path d="M12 5.5v14"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  };
  const ico = (name) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;

  // 單元開頭那排方塊就是「這個單元的目標」，補上標題免得看不懂
  function labelGoals() {
    const list = document.querySelector('.module-hero .goals');
    if (!list || list.previousElementSibling?.classList.contains('goals-label')) return;
    const label = document.createElement('p');
    label.className = 'goals-label';
    label.textContent = '這個單元的目標';
    list.before(label);
  }

  function refreshProgressBar() {
    const bar = $('.progress-bar span');
    if (bar) bar.style.width = `${(completedCount() / MODULES.length) * 100}%`;
  }

  // ---------- 上一單元／下一單元 ----------
  function renderModuleNav() {
    const host = $('[data-module-nav]');
    const index = MODULES.findIndex((m) => m.id === document.body.dataset.module);
    if (!host || index < 0) return;
    const base = document.body.dataset.base || './';
    const prev = MODULES[index - 1];
    const next = MODULES[index + 1];
    host.className = 'wrap module-nav';
    host.innerHTML = `
      ${prev ? `<a class="btn" href="${base}${prev.file}">← ${prev.emoji} ${esc(prev.title)}</a>` : `<a class="btn" href="${base}learn.html">← 回課程首頁</a>`}
      ${next ? `<a class="btn btn-primary" href="${base}${next.file}" data-tour="next">下一單元：${next.emoji} ${esc(next.title)} →</a>` : `<a class="btn btn-primary" href="${base}learn.html">回課程首頁</a>`}`;
  }

  // 只給講師看的連結（例如頁尾的後台入口）。預設藏著，確定是講師才顯示——
  // 學員點進去只會看到「這個帳號不是講師」，那是沒有意義的死路。
  function syncTeacherOnly(profile) {
    // 本機帶著 teacher/ 資料夾的講師（teacherReady）也算講師
    const on = profile?.role === 'teacher' || teacherReady;
    $$('[data-teacher-only]').forEach((el) => { el.hidden = !on; });
  }
  syncTeacherOnly(window.Members?.profile);
  document.addEventListener('course:auth', (e) => syncTeacherOnly(e.detail.profile));
  // 本機講師提示載好、以及頁首畫好之後，也要再對一次（頁首的「🎤 提詞」是頁首畫出來才有的）
  document.addEventListener('course:teacher', () => syncTeacherOnly(window.Members?.profile));

  // ---------- 區段目錄 ----------
  // 長頁面（教材首頁、招生頁）捲到一半會不知道自己在哪、還有什麼。
  // 在 <nav data-pagenav> 放一條貼齊頁首的目錄，項目直接從頁面上有 id 的段落產生，
  // 不用另外維護一份清單——新增段落就自動出現。
  function renderPageNav() {
    const host = $('[data-pagenav]');
    if (!host) return;
    const items = $$('main .slide[id]')
      .filter((sec) => !sec.hidden && sec.dataset.navSkip === undefined)
      .map((sec) => ({ id: sec.id, label: sec.dataset.nav || $('h2', sec)?.textContent.trim() || sec.id }))
      .filter((item) => item.label);
    if (items.length < 3) { host.hidden = true; return; }
    host.className = 'page-nav';
    host.hidden = false; // 標記是 hidden 起手，確定有東西可放才顯示
    host.innerHTML = `<div class="wrap"><ul>${items.map((item) =>
      `<li><a href="#${esc(item.id)}">${esc(item.label)}</a></li>`).join('')}</ul></div>`;

    // 捲到哪一段，目錄就標哪一項
    const links = new Map($$('a', host).map((a) => [a.getAttribute('href').slice(1), a]));
    const mark = (id) => links.forEach((a, key) => a.classList.toggle('is-here', key === id));
    // 看「哪一段的開頭已經捲到固定列底下」，跟錨點停的位置用同一條線，點哪一項就亮哪一項
    const secs = items.map((item) => document.getElementById(item.id));
    let queued = false;
    const update = () => {
      queued = false;
      const line = host.getBoundingClientRect().bottom + 40;
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const passed = secs.filter((sec) => sec.getBoundingClientRect().top <= line);
      const wanted = atEnd && secs.find((sec) => `#${sec.id}` === location.hash && sec.getBoundingClientRect().top > 0);
      mark((wanted || passed[passed.length - 1])?.id);
    };
    window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('hashchange', update);
    update();
  }

  // ---------- 投影模式：一段一頁，方向鍵換頁 ----------
  let slideIndex = 0;
  // 只算畫面上真的有的段落：還沒開放、只給講師看的段落不該佔一頁，
  // 否則「3 / 9」會數錯，換頁也會停在看不見的地方。
  function slides() { return $$('.slide').filter((s) => s.getClientRects().length > 0); }

  // 投影時一段一頁。內容比螢幕高就整段等比縮小，否則下面會被切掉看不到。
  // 投影時頁首縮成一條細的單元名稱，高度用量的，不寫死
  const headerH = () => (document.querySelector('.site-header')?.offsetHeight || 84) + 12;
  const MIN_ZOOM = 0.72; // 再小投影幕後排就看不清楚了，寧可分兩次捲
  let fitTimer = null;

  function fitSlide(el) {
    el.style.zoom = '';
    el.style.minHeight = '';
    if (!document.documentElement.classList.contains('presenting')) return;
    if (el.offsetParent === null) return; // 還沒開放或被隱藏的段落，等它出現再量
    const avail = window.innerHeight - headerH();
    const zoom = el.scrollHeight > avail ? Math.max(MIN_ZOOM, avail / el.scrollHeight) : 1;
    if (zoom < 1) el.style.zoom = zoom.toFixed(3);
    el.style.minHeight = `${Math.round(avail / zoom)}px`;
  }

  function fitAll() { slides().forEach(fitSlide); }

  function scheduleFit() { clearTimeout(fitTimer); fitTimer = setTimeout(fitAll, 120); }

  function togglePresent(force) {
    const on = document.documentElement.classList.toggle('presenting', force);
    toast(on ? '投影模式：← → 或空白鍵換段，Esc 離開' : '已離開投影模式');
    fitAll();
    if (on) goSlide(currentSlide());
  }

  // 互動練習做到一半會變高（例如模擬器一直長出新訊息），要重新算一次。
  // 不用 ResizeObserver：改動 zoom 本身會再觸發一次觀察，容易互相追著跑。
  window.addEventListener('resize', scheduleFit);
  // 什麼時候要重新找：畫面變寬變窄、登入後試用閘門打開、頁面全部載入完、學員點了東西（很多表格是點了才產生）
  const remarkScroll = () => { clearTimeout(markScrollRegions.t); markScrollRegions.t = setTimeout(markScrollRegions, 250); };
  ['resize', 'load'].forEach((ev) => window.addEventListener(ev, remarkScroll));
  document.addEventListener('course:auth', remarkScroll);
  document.addEventListener('click', remarkScroll);
  document.addEventListener('course:resize', scheduleFit);
  document.addEventListener('click', (e) => {
    if (!document.documentElement.classList.contains('presenting')) return;
    const slide = e.target.closest && e.target.closest('.slide');
    if (slide) setTimeout(() => fitSlide(slide), 260);
  });

  function currentSlide() {
    const list = slides();
    // 用畫面上的實際位置判斷，不用 offsetTop：段落被 zoom 縮小後，offsetTop 會用縮放後的座標回報，
    // 位置被放大，換頁就會一直以為還停在第一段
    let idx = 0;
    list.forEach((s, i) => { if (s.getBoundingClientRect().top <= 90) idx = i; });
    return idx;
  }

  function goSlide(i) {
    const list = slides();
    if (!list.length) return;
    slideIndex = Math.max(0, Math.min(list.length - 1, i));
    fitSlide(list[slideIndex]);
    // 不用 scrollIntoView：段落有 zoom 時它算出來的位置會偏掉，停在上一段的尾巴。
    // 自己用畫面上的實際位置算，段落頂端對齊到頁首下方
    const el = list[slideIndex];
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - margin, behavior: calmMotion() ? 'auto' : 'smooth' });
    let counter = $('.slide-counter');
    if (!counter) { counter = document.createElement('div'); counter.className = 'slide-counter'; document.body.append(counter); }
    counter.textContent = `${slideIndex + 1} / ${list.length}`;
    document.dispatchEvent(new CustomEvent('course:slide', { detail: { index: slideIndex } }));
  }

  // ---------- 講師提詞：投影機一個視窗、講師筆電一個視窗，兩邊同步 ----------
  // 投影機顯示學員畫面，講師的筆電開同一頁加上 ?presenter=1，看得到講師提示與下一段。
  // 用 BroadcastChannel：同一台電腦的兩個視窗互傳訊息，不需要伺服器。
  const isPresenterWindow = new URLSearchParams(location.search).get('presenter') === '1';
  const presenterChannel = 'BroadcastChannel' in window ? new BroadcastChannel('course-presenter') : null;

  function openPresenter() {
    const url = `${location.pathname}?presenter=1`;
    const win = window.open(url, 'course-presenter', 'width=980,height=720');
    if (!win) { toast('瀏覽器擋掉了彈出視窗：請允許這個網站開新視窗'); return; }
    if (!document.documentElement.classList.contains('presenting')) togglePresent(true);
    toast('提詞視窗已開：把它拖到你的筆電螢幕，這個視窗留在投影機');
  }

  if (presenterChannel && !isPresenterWindow) {
    const report = () => presenterChannel.postMessage({ type: 'at', page: location.pathname, index: slideIndex });
    presenterChannel.onmessage = (e) => {
      const msg = e.data || {};
      if (msg.page !== location.pathname) return;
      if (msg.type === 'hello') {
        // 投影機這一邊一律用學員畫面，講師提示只出現在提詞視窗
        applyMode('student');
        report();
      }
      if (msg.type === 'go') {
        if (!document.documentElement.classList.contains('presenting')) togglePresent(true);
        goSlide(msg.index);
      }
    };
    document.addEventListener('course:slide', report);
  }

  if (isPresenterWindow) {
    const base = document.body.dataset.base || './';
    const script = document.createElement('script');
    script.src = `${base}assets/js/presenter.js?v=${(document.querySelector('script[src*="core.js"]')?.src.split('v=')[1]) || ''}`;
    document.head.append(script);
  }

  function onKey(e) {
    const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable;
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'p' || e.key === 'P') { togglePresent(); return; }
    if ((e.key === 's' || e.key === 'S') && !isPresenterWindow
      && (teacherReady || window.Members?.profile?.role === 'teacher')) { openPresenter(); return; }
    if (!document.documentElement.classList.contains('presenting')) return;
    if (e.key === 'Escape') togglePresent(false);
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) {
      e.preventDefault();
      // 縮到最小還是放不下的長段落（例如課程地圖），先把這一段捲完再換頁，不要跳過去
      const here = slides()[currentSlide()];
      const bottom = here ? here.getBoundingClientRect().bottom : 0;
      if (bottom > window.innerHeight + 8) window.scrollBy({ top: window.innerHeight - headerH() - 40, behavior: 'smooth' });
      else goSlide(currentSlide() + 1);
    }
    if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); goSlide(currentSlide() - 1); }
  }

  // ---------- 講師計時器 ----------
  function renderTimer() {
    const el = document.createElement('div');
    el.className = 'timer no-print';
    el.setAttribute('aria-label', '課堂計時器');
    el.innerHTML = `<span>⏱</span><output>05:00</output>
      <button type="button" data-t="3">3分</button><button type="button" data-t="5">5分</button>
      <button type="button" data-t="10">10分</button><button type="button" data-t="stop">停</button>`;
    document.body.append(el);
    let end = 0; let handle = null;
    const out = $('output', el);
    const tick = () => {
      const left = Math.max(0, Math.round((end - Date.now()) / 1000));
      out.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
      if (left === 0) { clearInterval(handle); el.classList.add('is-done'); }
    };
    el.addEventListener('click', (e) => {
      const t = e.target.dataset.t;
      if (!t) return;
      clearInterval(handle); el.classList.remove('is-done');
      if (t === 'stop') { out.textContent = '00:00'; return; }
      end = Date.now() + Number(t) * 60000; tick(); handle = setInterval(tick, 500);
    });
  }

  // ---------- 測驗引擎 ----------
  // questions: [{ q, options: [...], answer: 索引, why: '解說' }]
  // 測驗區加一顆課堂搶答入口：講師在這一課就能直接開投影版
  function addQuizShowLink(host, moduleId) {
    if (!host || !moduleId || host.parentElement.querySelector('[data-quizshow-link]')) return;
    const base = document.body.dataset.base || './';
    const p = document.createElement('p');
    p.className = 'screen-only quizshow-link';
    p.dataset.quizshowLink = '';
    p.innerHTML = `<a class="btn btn-sm" href="${base}quizshow.html?units=${moduleId}&go=1" target="_blank" rel="noopener">🎯 用這一課的題目玩課堂搶答</a>
      <span class="muted">投影出來，學員舉手搶答（講師用）</span>`;
    host.after(p);
  }

  // ---------- 互動元件共用的小效果 ----------
  const calmMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 彩帶：過關、完成時灑一下。設定「減少動態」時不放。
  function confetti(host, count = 42) {
    if (!host || calmMotion()) return;
    const colors = ['#818cf8', '#f472b6', '#fbbf24', '#34d399', '#60a5fa', '#f97316'];
    const layer = document.createElement('div');
    layer.className = 'fx-confetti';
    layer.innerHTML = Array.from({ length: count }, (_, k) => {
      const x = Math.round(Math.random() * 100);
      const d = (0.7 + Math.random() * 0.9).toFixed(2);
      return `<i style="left:${x}%;background:${colors[k % colors.length]};animation-duration:${d}s;animation-delay:${(Math.random() * 0.25).toFixed(2)}s;--r:${Math.round(Math.random() * 540)}deg"></i>`;
    }).join('');
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.append(layer);
    setTimeout(() => layer.remove(), 2400);
  }

  // 分數圓環：數字從 0 跑上來，圓環跟著畫滿
  function scoreRing(percent, { passed, label = '分', value = percent } = {}) {
    const r = 54; const c = 2 * Math.PI * r;
    return `<div class="fx-ring ${passed ? 'is-pass' : 'is-miss'}" style="--c:${c.toFixed(1)};--off:${(c * (1 - percent / 100)).toFixed(1)}">
      <svg viewBox="0 0 128 128" aria-hidden="true"><circle class="fx-ring-bg" cx="64" cy="64" r="${r}"/><circle class="fx-ring-fg" cx="64" cy="64" r="${r}"/></svg>
      <div class="fx-ring-num"><b data-countup="${value}">${calmMotion() ? value : 0}</b><small>${esc(label)}</small></div></div>`;
  }

  function runCountUp(root) {
    $$('[data-countup]', root).forEach((el) => {
      const to = Number(el.dataset.countup);
      if (calmMotion()) { el.textContent = to; return; }
      const t0 = performance.now();
      const step = (t) => {
        const p = Math.min(1, (t - t0) / 900);
        el.textContent = Math.round(to * (1 - (1 - p) ** 3));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      // 分頁在背景時瀏覽器會暫停動畫影格，保險起見時間到了直接填上最後的數字
      setTimeout(() => { el.textContent = to; }, 1000);
    });
  }

  // 選項用鍵盤作答：A–D 或 1–4 選、Enter 下一題。焦點在元件裡才生效，不會干擾頁面其他地方
  function keyToIndex(e) {
    const k = e.key.toUpperCase();
    if ('ABCD'.includes(k) && k.length === 1) return 'ABCD'.indexOf(k);
    if (/^[1-4]$/.test(e.key)) return Number(e.key) - 1;
    return -1;
  }

  // ---------- 炫光特效（測驗、分類卡共用）：全部是裝飾層，不擋點擊；「減少動態」時不放 ----------
  // 火花：從按下去的那個元素中心往外噴
  // host：火花畫在哪個容器裡（預設是所在的測驗／分類卡）
  function sparkBurst(el, count = 16, host = el && el.closest('.fx-quiz, .fx-classify')) {
    if (!el || !host || calmMotion()) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const colors = ['#34d399', '#fbbf24', '#818cf8', '#f472b6', '#60a5fa'];
    const a = el.getBoundingClientRect(); const b = host.getBoundingClientRect();
    const x = a.left - b.left + a.width / 2; const y = a.top - b.top + a.height / 2;
    const layer = document.createElement('div');
    layer.className = 'fx-sparks';
    layer.innerHTML = Array.from({ length: count }, (_, k) => {
      const ang = (k / count) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 60 + Math.random() * 70;
      return `<i style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;color:${colors[k % colors.length]};--dx:${(Math.cos(ang) * dist).toFixed(0)}px;--dy:${(Math.sin(ang) * dist).toFixed(0)}px"></i>`;
    }).join('');
    host.append(layer);
    setTimeout(() => layer.remove(), 900);
  }

  // 整張卡閃一下：答對綠光、答錯紅光
  function flashHost(host, ok) {
    if (!host || calmMotion()) return;
    host.classList.remove('fx-hit-ok', 'fx-hit-bad');
    void host.offsetWidth;
    host.classList.add(ok ? 'fx-hit-ok' : 'fx-hit-bad');
  }

  // 滑鼠聚光：選項跟著游標亮起來。只在有滑鼠的裝置。
  // 題目卡（.cl-card）不能按，所以不跟著游標傾斜，免得看起來像可以按
  function trackPointer(host) {
    if (!window.matchMedia('(hover: hover)').matches) return;
    host.addEventListener('pointermove', (e) => {
      const t = e.target.closest('.option, .cl-choice');
      if (!t || t.disabled) return;
      const r = t.getBoundingClientRect();
      t.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      t.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    });
  }

  function mountQuiz(host, questions, { moduleId, title = '隨堂小測驗', onFinish, onRetry, passPercent = window.CourseLib.PASS_PERCENT } = {}) {
    if (!host) return;
    addQuizShowLink(host, moduleId);
    host.classList.add('fx-quiz');
    trackPointer(host);
    const answers = [];
    let i = 0;
    let streak = 0;
    let interacted = false; // 第一次互動之前不要自動搶焦點，免得頁面一打開就跳到測驗

    function progressBar() {
      return `<div class="qz-bar" role="img" aria-label="第 ${i + 1} 題，共 ${questions.length} 題">${questions.map((_, k) => {
        let cls = '';
        if (k === i && answers[k] === undefined) cls = 'now';
        else if (answers[k] !== undefined) cls = `${answers[k] === questions[k].answer ? 'ok' : 'bad'}${k === i ? ' just' : ''}`;
        return `<i class="${cls}"></i>`;
      }).join('')}</div>`;
    }

    function renderQuestion() {
      const item = questions[i];
      host.innerHTML = `
        <div class="quiz-head"><span class="kicker">${esc(title)}．第 ${i + 1} 題／共 ${questions.length} 題</span>
          <span class="qz-streak ${streak >= 2 ? 'is-hot' : ''}" aria-live="polite">${streak >= 2 ? `🔥 連對 ${streak}` : ''}</span></div>
        ${progressBar()}
        <div class="qz-card">
          <p class="quiz-q">${esc(item.q)}</p>
          <div class="options">${item.options.map((o, k) => `
            <button type="button" class="option" data-k="${k}"><span class="key">${'ABCD'[k]}</span><span class="opt-text">${esc(o)}</span></button>`).join('')}
          </div>
          <p class="qz-keys muted">可以直接按鍵盤 ${item.options.map((_, k) => 'ABCD'[k]).join('／')} 作答</p>
        </div>
        <div class="quiz-after"></div>`;
      $$('.option', host).forEach((btn) => btn.addEventListener('click', () => choose(Number(btn.dataset.k))));
      if (interacted) $('.option', host)?.focus({ preventScroll: true });
    }

    function choose(k) {
      const item = questions[i];
      if (answers[i] !== undefined || !item.options[k]) return;
      interacted = true;
      answers[i] = k;
      const ok = k === item.answer;
      streak = ok ? streak + 1 : 0;
      $$('.option', host).forEach((btn) => {
        btn.disabled = true;
        const n = Number(btn.dataset.k);
        if (n === item.answer) btn.classList.add('is-right');
        else if (n === k) btn.classList.add('is-wrong');
        else btn.classList.add('is-dim');
      });
      $('.qz-bar', host).outerHTML = progressBar();
      const streakEl = $('.qz-streak', host);
      streakEl.className = `qz-streak ${streak >= 2 ? 'is-hot is-pop' : ''}`;
      streakEl.textContent = streak >= 2 ? `🔥 連對 ${streak}` : '';
      host.classList.toggle('fx-hot', streak >= 3);
      flashHost(host, ok);
      if (ok) sparkBurst($(`.option[data-k="${k}"]`, host), streak >= 3 ? 26 : 16);
      const last = i === questions.length - 1;
      $('.quiz-after', host).innerHTML = `
        <div class="feedback qz-feedback ${ok ? 'ok' : 'bad'}"><span class="qz-fb-icon" aria-hidden="true">${ok ? '🎯' : '💡'}</span>
          <div><b>${ok ? (streak >= 3 ? `答對了！已經連對 ${streak} 題` : '答對了！') : '差一點'}</b><p>${esc(item.why)}</p></div></div>
        <p class="qz-next"><button type="button" class="btn btn-primary" data-next>${last ? '看成績 🏁' : '下一題 →'}</button><span class="muted">或按 Enter</span></p>`;
      $('[data-next]', host).addEventListener('click', () => { if (last) finish(); else { i += 1; renderQuestion(); } });
      $('[data-next]', host).focus({ preventScroll: true });
    }

    function finish() {
      const result = window.CourseLib.scoreQuiz(questions, answers, passPercent);
      if (moduleId) recordModule(moduleId, result);
      const message = result.passed
        ? '這個單元過關了！進度已經幫你記下來。'
        : `還差一點，${passPercent} 分就過關。回頭看一下答錯的地方再試一次吧。`;
      const perfect = result.correct === result.total;
      host.classList.remove('fx-hot');
      host.innerHTML = `
        <div class="qz-result ${result.passed ? 'is-pass' : ''} ${perfect ? 'is-perfect' : ''}">
          <p class="kicker">${esc(title)}成績</p>
          ${perfect ? '<div class="fx-trophy" aria-hidden="true">🏆</div>' : ''}
          ${scoreRing(result.percent, { passed: result.passed })}
          <p class="qz-verdict ${result.passed ? 'ok' : 'bad'}">${perfect ? '🏆 全對滿分' : result.passed ? '✅ 過關' : '再試一次'}</p>
          <p>答對 ${result.correct}／${result.total} 題．${esc(message)}</p>
          <div class="qz-recap">${questions.map((q, k) => `<span class="${answers[k] === q.answer ? 'ok' : 'bad'}" style="--d:${Math.min(k * 40, 600)}ms" title="${esc(q.q)}">${k + 1}</span>`).join('')}</div>
          <button type="button" class="btn" data-retry>再做一次</button>
        </div>`;
      runCountUp(host);
      if (result.passed) confetti(host, perfect ? 90 : 42);
      // onRetry：讓呼叫者決定重做的方式（例如總測驗要重新抽題）
      $('[data-retry]', host).addEventListener('click', () => {
        if (onRetry) { onRetry(); return; }
        answers.length = 0; i = 0; streak = 0; renderQuestion();
      });
      if (onFinish) onFinish(result);
    }

    host.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const idx = keyToIndex(e);
      if (idx >= 0 && answers[i] === undefined && $('.option', host)) { e.preventDefault(); choose(idx); }
    });

    renderQuestion();
  }

  // ---------- 翻牌卡：點一下翻面 ----------
  function initFlips(root = document) {
    // 單元程式可能先綁過一次，boot 時會再掃全頁；已綁過的跳過，避免點一下翻兩次
    $$('.flip:not([data-flip-ready])', root).forEach((card) => {
      card.dataset.flipReady = '';
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      const flip = () => card.classList.toggle('is-flipped');
      card.addEventListener('click', flip);
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    });
  }

  // ---------- 分頁：<div data-tabs> 內 [data-tab] 按鈕對應 [data-panel] ----------
  function initTabs(root = document) {
    $$('[data-tabs]', root).forEach((group) => {
      const buttons = $$('[data-tab]', group);
      const show = (name) => {
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tab === name)));
        $$('[data-panel]', group).forEach((p) => { p.hidden = p.dataset.panel !== name; });
      };
      buttons.forEach((b) => b.addEventListener('click', () => show(b.dataset.tab)));
      if (buttons[0]) show(group.dataset.default || buttons[0].dataset.tab);
    });
  }

  // ---------- 課後任務勾選：<ul data-checklist="唯一名稱"> 內的 checkbox 自動記住 ----------
  function initChecklists(root = document) {
    $$('[data-checklist]:not([data-checklist-ready])', root).forEach((list) => {
      list.dataset.checklistReady = '';
      const key = list.dataset.checklist;
      const saved = getState().checklists?.[key] || [];
      const boxes = $$('input[type="checkbox"]', list);
      // 上方的完成進度條
      const bar = document.createElement('div');
      bar.className = 'ck-progress screen-only';
      bar.innerHTML = '<div class="ck-track"><i></i></div><span class="ck-count" aria-live="polite"></span>';
      list.before(bar);
      const paint = () => {
        const done = boxes.filter((b) => b.checked).length;
        bar.style.setProperty('--p', `${(done / boxes.length) * 100}%`);
        bar.classList.toggle('is-all', done === boxes.length);
        $('.ck-count', bar).textContent = done === boxes.length ? `🎉 全部完成 ${done}／${boxes.length}` : `完成 ${done}／${boxes.length}`;
      };
      boxes.forEach((box) => {
        box.checked = saved.includes(box.value);
        // 文字包成一段，勾選時才能畫出一條刪除線
        const label = box.closest('label');
        if (label && !$('.ck-text', label)) {
          // label 是 flex，外層 span 會變成區塊；刪除線畫在裡面那層行內 span，換行時每一行都畫得到
          const text = document.createElement('span');
          const line = document.createElement('span');
          text.className = 'ck-text'; line.className = 'ck-line';
          [...label.childNodes].filter((n) => n !== box).forEach((n) => line.append(n));
          text.append(line);
          label.append(text);
        }
        box.closest('li')?.classList.toggle('is-done', box.checked);
        box.addEventListener('change', () => {
          const li = box.closest('li');
          li?.classList.toggle('is-done', box.checked);
          const values = boxes.filter((b) => b.checked).map((b) => b.value);
          update({ checklists: { ...(getState().checklists || {}), [key]: values } });
          paint();
          if (!box.checked) return;
          li?.classList.remove('is-pop'); void li?.offsetWidth; li?.classList.add('is-pop');
          const host = list.closest('.card') || list;
          sparkBurst(box, 12, host);
          if (values.length === boxes.length) { toast('🎉 帶回家的練習全部完成！'); confetti(host, 60); }
        });
      });
      paint();
    });
  }

  // ---------- 講義用：把測驗題印成紙本選擇題（不附答案） ----------
  // 五種能力自評的拉桿。stateKey 決定存在哪一格（單元 1 是上課前，結業單元是現在）
  function mountMeters(host, stateKey, onChange) {
    const { SELF_SKILLS, DEFAULT_RATING, ratingLevel } = window.CourseLib;
    const saved = getState()[stateKey] || {};
    // 拉桿本身仍是原生 range：鍵盤、螢幕報讀都照常可用；
    // 旁邊改顯示「這一格代表什麼程度」，而不是一個沒有意義的數字
    const pct = (v) => `${((Number(v) - 1) / 4) * 100}%`;
    const outHtml = (v) => { const lv = ratingLevel(v); return `<span class="meter-emoji" aria-hidden="true">${lv.emoji}</span><span class="meter-label">${esc(lv.label)}</span>`; };
    host.classList.add('meters');
    host.innerHTML = `<div class="meter-scale" aria-hidden="true">${window.CourseLib.RATING_LEVELS.map((lv) => `<span>${lv.emoji}</span>`).join('')}</div>`
      + SELF_SKILLS.map((s, i) => {
        const v = saved[s.name] ?? DEFAULT_RATING;
        return `<div class="meter-row" data-lv="${v}"><label for="${stateKey}-${i}">${esc(s.name)}</label>
        <input type="range" id="${stateKey}-${i}" min="1" max="5" step="1" value="${v}" data-skill="${esc(s.name)}"
          style="--pct:${pct(v)}" aria-valuetext="${esc(ratingLevel(v).label)}">
        <output class="meter-out" for="${stateKey}-${i}">${outHtml(v)}</output></div>`;
      }).join('');
    // 拖曳時每動一格都會觸發：畫面先更新，寫入 localStorage 延後合併，避免卡頓
    const values = { ...saved };
    let pending = null;
    host.addEventListener('input', (e) => {
      const r = e.target.closest('[data-skill]');
      if (!r) return;
      const out = r.nextElementSibling;
      const changed = Number(out.dataset.v || 0) !== Number(r.value);
      r.style.setProperty('--pct', pct(r.value));
      r.setAttribute('aria-valuetext', ratingLevel(r.value).label);
      out.innerHTML = outHtml(r.value);
      out.dataset.v = r.value;
      // 換到新的一格才彈一下，拖曳時同一格不要一直閃
      if (changed) { out.classList.remove('is-pop'); void out.offsetWidth; out.classList.add('is-pop'); }
      r.closest('.meter-row').dataset.lv = r.value;
      if (changed && Number(r.value) === 5) sparkBurst($('.meter-emoji', out), 14, host);
      values[r.dataset.skill] = Number(r.value);
      onChange(values);
      clearTimeout(pending);
      pending = setTimeout(() => update({ [stateKey]: { ...(getState()[stateKey] || {}), ...values } }), 200);
    });
    onChange(saved);
  }

  function renderPrintQuiz(host, questions) {
    if (!host) return;
    host.innerHTML = `<h3>✍️ 小測驗（圈出答案）</h3>${questions.map((q, i) => `
      <div class="print-q"><b>${i + 1}. ${esc(q.q)}</b><ol>${q.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol></div>`).join('')}`;
  }

  // ---------- 分類遊戲：一次一張卡，選一個類別，立刻看解說 ----------
  // items: [{ text, answer: 類別 key, why }]；categories: [{ key, label }]
  function mountClassify(host, items, categories, { title = '分類挑戰', onFinish } = {}) {
    if (!host) return;
    host.classList.add('fx-classify');
    trackPointer(host);
    let i = 0; let right = 0; let answered = false; let interacted = false;
    const cats = categories.slice(0, 4);

    function render() {
      const item = items[i];
      answered = false;
      const left = items.length - i;
      host.innerHTML = `
        <div class="quiz-head"><span class="kicker">${esc(title)}．${i + 1}／${items.length}</span>
          <span class="cl-score" aria-live="polite">答對 <b>${right}</b></span></div>
        <div class="cl-stage">
          <div class="cl-stack" data-left="${Math.min(left, 3)}">
            <div class="classify-card cl-card"><span class="cl-no">#${i + 1}</span>${esc(item.text)}</div>
          </div>
        </div>
        <div class="classify-choices cl-choices cl-n${cats.length}">${cats.map((c, k) =>
          `<button type="button" class="cl-choice" data-cat="${esc(c.key)}"><span class="cl-key">${k + 1}</span><span>${esc(c.label)}</span></button>`).join('')}</div>
        <p class="qz-keys muted">可以直接按鍵盤 ${cats.map((_, k) => k + 1).join('／')} 分類</p>
        <div class="classify-after"></div>`;
      $$('[data-cat]', host).forEach((b) => b.addEventListener('click', () => choose(b.dataset.cat)));
      if (interacted) $('.cl-choice', host)?.focus({ preventScroll: true });
    }

    function choose(key) {
      if (answered) return;
      answered = true; interacted = true;
      const item = items[i];
      const ok = key === item.answer;
      if (ok) right += 1;
      const picked = $$('[data-cat]', host).findIndex((b) => b.dataset.cat === key);
      $$('[data-cat]', host).forEach((b) => {
        b.disabled = true;
        if (b.dataset.cat === item.answer) b.classList.add('is-right');
        else if (b.dataset.cat === key) b.classList.add('is-wrong');
        else b.classList.add('is-dim');
      });
      // 卡片往你選的那一格飛過去：選左邊的往左、右邊的往右
      const card = $('.cl-card', host);
      const dir = cats.length <= 1 ? 0 : (picked / (cats.length - 1)) * 2 - 1;
      card.style.setProperty('--fly', `${Math.round(dir * 26)}px`);
      card.classList.add(ok ? 'is-right' : 'is-wrong', 'is-flying');
      card.closest('.cl-stack').style.transform = '';
      const score = $('.cl-score', host);
      score.innerHTML = `答對 <b>${right}</b>${ok ? '<span class="fx-plus" aria-hidden="true">+1</span>' : ''}`;
      if (ok) { score.classList.remove('is-pop'); void score.offsetWidth; score.classList.add('is-pop'); }
      flashHost(host, ok);
      if (ok) sparkBurst($$('[data-cat]', host)[picked]);
      const last = i === items.length - 1;
      const label = categories.find((c) => c.key === item.answer).label;
      $('.classify-after', host).innerHTML = `
        <div class="feedback qz-feedback ${ok ? 'ok' : 'bad'}"><span class="qz-fb-icon" aria-hidden="true">${ok ? '🎯' : '💡'}</span>
          <div><b>${ok ? '沒錯！' : `答案是「${esc(label)}」`}</b><p>${esc(item.why)}</p></div></div>
        <p class="qz-next"><button type="button" class="btn btn-primary" data-next>${last ? '看結果 🏁' : '下一張 →'}</button><span class="muted">或按 Enter</span></p>`;
      $('[data-next]', host).addEventListener('click', () => {
        if (!last) { i += 1; render(); return; }
        const percent = Math.round((right / items.length) * 100);
        const perfect = right === items.length;
        host.innerHTML = `<div class="qz-result ${perfect ? 'is-pass is-perfect' : ''}"><p class="kicker">${esc(title)}</p>
          ${perfect ? '<div class="fx-trophy" aria-hidden="true">🏆</div>' : ''}
          ${scoreRing(percent, { passed: right === items.length, value: right, label: `／${items.length} 張` })}
          <p class="qz-verdict ${right === items.length ? 'ok' : 'bad'}">${right === items.length ? '🎉 全對' : `答對 ${right} 張`}</p>
          <p>${right === items.length ? '全對！你已經很有概念了。' : '錯的那幾張，上課時我們會拿出來討論。'}</p>
          <button type="button" class="btn" data-again>再玩一次</button></div>`;
        runCountUp(host);
        if (perfect) confetti(host, 90);
        $('[data-again]', host).addEventListener('click', () => { i = 0; right = 0; render(); });
        if (onFinish) onFinish(right);
      });
      $('[data-next]', host).focus({ preventScroll: true });
    }

    host.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || answered) return;
      if (/^[1-4]$/.test(e.key) && cats[Number(e.key) - 1]) { e.preventDefault(); choose(cats[Number(e.key) - 1].key); }
    });
    render();
  }

  // ---------- 排序遊戲：用 ↑↓ 把步驟排好再檢查（不用拖曳，投影和鍵盤都好操作） ----------
  // steps: 正確順序的字串陣列
  function mountOrder(host, steps, { title = '排出正確順序', explain = '' } = {}) {
    if (!host) return;
    host.classList.add('fx-order');
    let order = window.CourseLib.shuffle(steps.map((s, k) => k));
    if (order.every((v, k) => v === k)) order = order.slice().reverse();
    function render(checked, moved) {
      host.innerHTML = `
        <p class="kicker">${esc(title)}</p>
        <ol class="order-list">${order.map((k, pos) => {
          let cls = '';
          if (checked) cls = k === pos ? 'is-right' : 'is-wrong';
          // 剛交換的兩格從原本的位置滑過來
          if (moved && (pos === moved.from || pos === moved.to)) cls += pos === moved.to ? ' is-moved' : ' is-moved-back';
          return `<li class="${cls}" style="--d:${pos * 70}ms;--dir:${moved ? Math.sign(moved.from - moved.to) : 0}"><span>${esc(steps[k])}</span>
            <span class="order-btns"><button type="button" class="btn btn-sm" data-move="${pos}" data-dir="-1" aria-label="往上" ${pos === 0 ? 'disabled' : ''}>↑</button>
            <button type="button" class="btn btn-sm" data-move="${pos}" data-dir="1" aria-label="往下" ${pos === order.length - 1 ? 'disabled' : ''}>↓</button></span></li>`;
        }).join('')}</ol>
        <p><button type="button" class="btn btn-primary" data-check>檢查順序</button></p>
        <div class="order-after"></div>`;
      $$('[data-move]', host).forEach((b) => b.addEventListener('click', () => {
        const pos = Number(b.dataset.move); const to = pos + Number(b.dataset.dir);
        const next = order.slice(); [next[pos], next[to]] = [next[to], next[pos]]; order = next; render(false, { from: pos, to });
        $(`[data-move="${to}"][data-dir="${b.dataset.dir}"]`, host)?.focus();
      }));
      $('[data-check]', host).addEventListener('click', () => {
        render(true);
        const ok = order.every((v, k) => v === k);
        host.classList.toggle('is-solved', ok);
        flashHost(host, ok);
        if (ok) { sparkBurst($('[data-check]', host), 20, host); confetti(host); }
        $('.order-after', host).innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}"><b>${ok ? '✅ 順序完全正確！' : '還有幾個位置不對（紅色的），再調整看看。'}</b> ${ok ? esc(explain) : ''}</div>`;
      });
    }
    render(false);
  }

  // ---------- 我的小工具：學員在單元 1 挑一個，之後每個單元的「先做再說」都是在幫它加一項能力 ----------
  const TOOL_IDEAS = [['🍱', '聚餐點餐單'], ['💰', '記帳小工具'], ['🧹', '值日輪班表'], ['⏳', '倒數計時器']];
  const DEFAULT_TOOL = TOOL_IDEAS[0][1];
  const getTool = () => ({ name: '', gains: [], ...(getState().tool || {}) });
  const saveTool = (patch) => { update({ tool: { ...getTool(), ...patch } }); paintTool(); };

  function paintTool() {
    const { name, gains } = getTool();
    $$('[data-tool]').forEach((el) => { el.textContent = name || DEFAULT_TOOL; });
    $$('[data-tool-pick]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.toolPick === name)));
    const unit = MODULES.find((m) => m.id === document.body.dataset.module);
    const btn = $('[data-make-done]');
    if (btn && unit) {
      const done = gains.includes(unit.id);
      btn.setAttribute('aria-pressed', String(done));
      btn.textContent = done ? '✓ 做出來了' : '我做出來了';
      $('[data-make-msg]').textContent = done ? `你的「${name || DEFAULT_TOOL}」多了一項能力：${unit.gain}。` : '';
    }
    $$('[data-tool-card]').forEach((host) => {
      const base = document.body.dataset.base || './';
      const got = MODULES.filter((m) => gains.includes(m.id));
      const next = MODULES.find((m) => !gains.includes(m.id));
      host.innerHTML = name || got.length ? `
        <h3>我的小工具：${esc(name || DEFAULT_TOOL)}</h3>
        <p>${got.length ? `它現在會 ${got.length} 件事：` : '還沒有能力，從第一個單元開始吧。'}</p>
        ${got.length ? `<ul class="tool-gains">${got.map((m) => `<li>${esc(m.gain)}</li>`).join('')}</ul>` : ''}
        ${next ? `<p>下一項：<b>${esc(next.gain)}</b>　<a class="btn btn-sm btn-primary" href="${base}${next.file}#make">去做，5 分鐘 →</a></p>` : '<p><b>全部學會了！</b></p>'}` : `
        <h3>先挑一個你想做的小工具</h3>
        <p>整門課都在做同一個東西。每上一個單元，它就多會一件事。</p>
        <p><a class="btn btn-primary" href="${base}${MODULES[0].file}#make">挑一個，5 分鐘做出來 →</a></p>`;
    });
  }

  function initTool() {
    const picker = $('[data-tool-picker]');
    if (picker) {
      picker.innerHTML = `${TOOL_IDEAS.map(([icon, name]) => `<button type="button" class="chip" data-tool-pick="${name}" aria-pressed="false">${icon} ${name}</button>`).join('')}
        <label class="tool-own">或自己想一個<input type="text" maxlength="16" data-tool-own placeholder="例如：讀書會簽到"></label>`;
      const own = $('[data-tool-own]', picker);
      const { name } = getTool();
      if (name && !TOOL_IDEAS.some(([, n]) => n === name)) own.value = name;
      picker.addEventListener('click', (e) => {
        const b = e.target.closest('[data-tool-pick]');
        if (b) { own.value = ''; saveTool({ name: b.dataset.toolPick }); }
      });
      own.addEventListener('input', () => saveTool({ name: own.value.trim() }));
    }
    $('[data-make-done]')?.addEventListener('click', (e) => {
      const id = document.body.dataset.module;
      const { gains } = getTool();
      const had = gains.includes(id);
      saveTool({ gains: had ? gains.filter((x) => x !== id) : [...gains, id] });
      if (!had) sparkBurst(e.currentTarget, 12, e.currentTarget.closest('.card'));
    });
    paintTool();
  }

  // ---------- 複製按鈕：<button data-copy="#目標元素"> ----------
  function initCopy(root = document) {
    root.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-copy]');
      if (!btn) return;
      const target = $(btn.dataset.copy);
      const text = target ? (target.value ?? target.textContent) : '';
      try {
        await navigator.clipboard.writeText(text);
        toast('已複製，貼給 Claude 就可以了');
        if (target) { target.classList.add('is-copied'); setTimeout(() => target.classList.remove('is-copied'), 900); }
        sparkBurst(btn, 12, btn.closest('.card'));
      } catch { toast('瀏覽器不讓我複製，請手動選取文字'); }
    });
  }

  // ---------- 圖解進場：捲到才播放（流程步驟依序亮起、比喻框滑進來、對照表一列一列出現） ----------
  // 只影響「還沒捲到的地方」，看得到的東西一律可以點；「減少動態」或不支援時完全不做
  const REVEAL = '.steps, .analogy, .compare, .goals, .grid-3, .grid-2, .callout';
  function initReveal(root = document) {
    if (calmMotion() || !('IntersectionObserver' in window)) return;
    const els = $$(REVEAL, root).filter((el) => !el.closest('[data-reveal], .print-only, .fx-quiz, .fx-classify'));
    if (!els.length) return;
    document.documentElement.classList.add('fx-reveal-on');
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      en.target.classList.add('is-in');
      // 靜態的流程步驟（HTML 就寫好 is-on 的）：先熄掉，再一步一步點亮
      if (en.target.matches('.steps')) {
        const steps = $$('.step.is-on', en.target);
        steps.forEach((st) => st.classList.remove('is-on'));
        steps.forEach((st, k) => setTimeout(() => st.classList.add('is-on'), 250 + k * 320));
      }
    }), { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    els.forEach((el) => {
      el.dataset.reveal = '';
      $$(':scope > *, tbody > tr', el).forEach((c, j) => c.style.setProperty('--ri', Math.min(j, 8)));
      io.observe(el);
    });
  }

  // ---------- 可以左右滑的表格：讓只用鍵盤的人也能選到、用方向鍵捲動 ----------
  // 只標真的放不下、需要滑的區塊；畫面變寬放得下時就拿掉，免得多一個按 Tab 會停下來的空位置
  function markScrollRegions() {
    $$('.table-wrap, [style*="overflow-x:auto"], [style*="overflow-x: auto"]').forEach((el) => {
      const scrolls = el.scrollWidth > el.clientWidth + 1;
      if (scrolls && !el.hasAttribute('tabindex')) {
        el.tabIndex = 0;
        el.setAttribute('role', 'region');
        el.setAttribute('aria-label', '表格（可以左右捲動）');
        el.dataset.scrollRegion = '';
      } else if (!scrolls && el.dataset.scrollRegion !== undefined) {
        el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label');
        delete el.dataset.scrollRegion;
      }
    });
  }

  // 產生器輸出框內容一變（單元程式寫入新的文字），就掃過一道光
  function watchGenOut(root = document) {
    $$('.gen-out', root).forEach((box) => {
      new MutationObserver(() => {
        box.classList.remove('is-new'); void box.offsetWidth; box.classList.add('is-new');
        clearTimeout(box.newTimer);
        box.newTimer = setTimeout(() => box.classList.remove('is-new'), 1200);
      }).observe(box, { childList: true, characterData: true, subtree: true });
    });
  }

  // ---------- 圖解示意圖：要按的地方畫一個指頭游標 ----------
  // 示意圖裡的按鈕是畫出來的，不能按；畫上游標，一看就知道是「截圖上的標示」，不是網頁本身的按鈕
  function markShotCursors(root = document) {
    $$('.shot .hot:not([data-cursor])', root).forEach((el) => {
      el.dataset.cursor = '';
      el.insertAdjacentHTML('beforeend', '<span class="m-cursor" aria-hidden="true"></span>');
    });
  }

  // ---------- 啟動 ----------
  function boot() {
    renderHeader();
    syncTeacherOnly(window.Members?.profile); // 頁首畫好了，講師專用按鈕才有東西可以開關
    renderModuleNav();
    renderTimer();
    applyMode(getState().mode);
    labelGoals();
    loadLocalTeacherNotes();
    initFlips();
    markShotCursors();
    initTabs();
    initChecklists();
    initTool();
    initCopy();
    watchGenOut();
    initReveal();
    markScrollRegions();
    document.addEventListener('keydown', onKey);
  }

  window.Course = {
    MODULES, isTeacher: () => teacherReady, slides, currentSlide, isPresenterWindow, getState, update, recordModule, completedCount, esc, $, $$, toast, mountQuiz, renderPrintQuiz, mountMeters,
    mountClassify, mountOrder, confetti, sparkBurst, initFlips, initTabs, initChecklists, goSlide, enableTeacher,
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
