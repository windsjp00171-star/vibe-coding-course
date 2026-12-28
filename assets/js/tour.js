/*
 * tour.js — 聚焦式教學導覽（全站共用）。
 * 規則：步驟只能用 data-tour 屬性定位，不可用 id／class，
 * 以免版面調整改掉 class 後導覽默默失效。
 *
 * 用法：Tour.register([{ tour: 'mode', title: '…', text: '…' }, …])
 * 整個網站只有第一次來訪、而且是進到單元頁時才會自動播放；之後的新頁面只讓「？ 教學」按鈕閃幾下，隨時可以按它重看。
 */
(function () {
  'use strict';

  const SEEN_KEY = 'vibe-course-tour-seen';
  let steps = [];
  let index = 0;
  let nodes = null;

  // 每一頁都有的頁首步驟，放在各頁步驟前面
  const COMMON = [
    { tour: 'mode', title: '學員／講師模式', text: '上課的老師切到「講師」，會看到紫色的教學提示和工作坊流程。自己學的話，維持「學員」就好。' },
    { tour: 'present', title: '投影模式', text: '上課投影時按這裡（或鍵盤 P），字會放大，用方向鍵一段一段往下講。' },
    { tour: 'print', title: '印出講義', text: '按這裡會打開這個單元的紙本講義：第一頁跟著做，第二頁上課一起做，第三頁回家想看再看。可以列印，也可以存成 PDF。' },
    { tour: 'quizshow', title: '課堂搶答', text: '上課時投影出來玩：選單元、題目一題一題出、按空白鍵揭曉答案，右邊可以幫各組計分。不用登入也不用 PIN 碼。' },
    { tour: 'board-link', title: '交流留言板', text: '卡關求救、分享你做出來的東西。開通的學員和講師都在這裡，看到別人的問題也可以幫忙回。' },
    { tour: 'security-link', title: '資安課', text: '不寫程式也用得到：防 AI 變臉、變聲詐騙的半日課和 90 分鐘講座。每一頁的最上面都找得到。' },
    { tour: 'glossary', title: '名詞小辭典', text: '內文裡有虛線底線的字，點一下就會跳出白話解釋。想一次查全部，就按這裡。' },
  ];

  // 整個網站只自動播放一次；之後進到新頁面只讓「？ 教學」按鈕閃幾下，不打斷使用者
  function register(pageSteps) {
    steps = [...COMMON, ...pageSteps];
    const page = document.body.dataset.module || location.pathname.split('/').pop() || 'home';
    let seen = {};
    try { seen = JSON.parse(localStorage.getItem(SEEN_KEY)) || {}; } catch { /* 忽略 */ }
    if (seen[page]) return;
    const firstEver = Object.keys(seen).length === 0;
    try { localStorage.setItem(SEEN_KEY, JSON.stringify({ ...seen, [page]: true })); } catch { /* 忽略 */ }
    // 從分享連結直接跳到頁面某一段（例如 #signup）時不自動播放，免得導覽把畫面捲回最上面。
    // 首頁、教材入口這種第一眼的頁面也不自動播放：導覽視窗會蓋住標題，第一步又是講師用的功能。
    if (firstEver && !location.hash && document.body.dataset.module) setTimeout(start, 700);
    else setTimeout(hintButton, 900);
  }

  function hintButton() {
    const btn = document.querySelector('[data-action="tour"]');
    if (!btn) return;
    btn.classList.add('is-hinting');
    btn.title = '這一頁有導覽，想看的話按這裡';
    setTimeout(() => btn.classList.remove('is-hinting'), 6000);
  }

  function visibleSteps() {
    return steps.filter((s) => {
      const el = document.querySelector(`[data-tour="${s.tour}"]`);
      return el && el.getClientRects().length > 0;
    });
  }

  function start() {
    const list = visibleSteps();
    if (!list.length) return;
    stop();
    index = 0;
    nodes = {
      backdrop: Object.assign(document.createElement('div'), { className: 'tour-backdrop' }),
      spot: Object.assign(document.createElement('div'), { className: 'tour-spot' }),
      pop: Object.assign(document.createElement('div'), { className: 'tour-pop' }),
    };
    nodes.pop.setAttribute('role', 'dialog');
    nodes.pop.setAttribute('aria-live', 'polite');
    nodes.backdrop.addEventListener('click', stop);
    document.body.append(nodes.backdrop, nodes.spot, nodes.pop);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', place);
    show(list);
  }

  function show(list) {
    const step = list[index];
    const target = document.querySelector(`[data-tour="${step.tour}"]`);
    target.scrollIntoView({ block: 'center', behavior: 'instant' in window ? 'instant' : 'auto' });
    const esc = window.Course ? window.Course.esc : (s) => s;
    nodes.pop.innerHTML = `
      <h4>${esc(step.title)}</h4>
      <p>${esc(step.text)}</p>
      <footer>
        <span class="muted" style="font-size:.8rem">${index + 1} / ${list.length}</span>
        <span style="display:flex;gap:6px">
          <button type="button" class="btn btn-sm btn-ghost" data-t="skip">跳過</button>
          ${index > 0 ? '<button type="button" class="btn btn-sm" data-t="prev">上一步</button>' : ''}
          <button type="button" class="btn btn-sm btn-primary" data-t="next">${index === list.length - 1 ? '開始上課' : '下一步'}</button>
        </span>
      </footer>`;
    nodes.pop.onclick = (e) => {
      const t = e.target.dataset.t;
      if (t === 'skip') stop();
      if (t === 'prev') { index -= 1; show(list); }
      if (t === 'next') { if (index === list.length - 1) stop(); else { index += 1; show(list); } }
    };
    nodes.current = { list, target };
    requestAnimationFrame(place);
    nodes.pop.querySelector('[data-t="next"]').focus();
  }

  function place() {
    if (!nodes?.current) return;
    const pad = 6;
    const r = nodes.current.target.getBoundingClientRect();
    // 框太高就只框上半部，避免整頁被框住看不出重點
    const h = Math.min(r.height, window.innerHeight * 0.5);
    Object.assign(nodes.spot.style, { top: `${r.top - pad}px`, left: `${r.left - pad}px`, width: `${r.width + pad * 2}px`, height: `${h + pad * 2}px` });
    const popH = nodes.pop.offsetHeight;
    const popW = nodes.pop.offsetWidth;
    const below = r.top + h + pad * 2 + 12;
    const top = below + popH < window.innerHeight ? below : Math.max(12, r.top - popH - 16);
    const left = Math.min(Math.max(12, r.left), window.innerWidth - popW - 12);
    Object.assign(nodes.pop.style, { top: `${top}px`, left: `${left}px` });
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); stop(); }
  }

  function stop() {
    if (!nodes) return;
    Object.values(nodes).forEach((n) => n instanceof Element && n.remove());
    nodes = null;
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', place);
  }

  window.Tour = { register, start, stop };
})();
