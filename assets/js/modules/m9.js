/* m9.js — 單元 12：做出你的工具與結業（作品登記、總測驗、結業證明） */
(function () {
  'use strict';
  const { $, esc, MODULES, getState, update, mountQuiz, mountMeters } = window.Course;
  const { buildExam, projectReady, PROJECT_CHECKS } = window.CourseLib;

  const CORE_UNITS = ['m0', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm10', 'm20'];
  const EXAM_SIZE = 12;
  const FINAL_PASS_PERCENT = 80;

  // ---------- 學習紀錄 ----------
  function renderReview() {
    const { progress } = getState();
    $('[data-review]').innerHTML = MODULES.filter((m) => CORE_UNITS.includes(m.id)).map((m) => {
      const p = progress[m.id];
      return `<a class="review-item ${p?.done ? 'is-done' : ''}" href="../${m.file}">
        <span>${m.emoji} <b>${esc(m.title)}</b></span>
        <span class="pill ${p?.done ? 'pill-ok' : 'pill-warn'}">${p?.done ? `✅ ${p.best} 分` : p ? `${p.best} 分` : '未作答'}</span></a>`;
    }).join('');
  }

  // ---------- 總測驗（每次重新抽題、打亂選項） ----------
  function startExam() {
    const exam = buildExam(window.QuizBank, CORE_UNITS, EXAM_SIZE);
    mountQuiz($('[data-exam]'), exam, {
      moduleId: 'm9',
      title: '總測驗',
      passPercent: FINAL_PASS_PERCENT,
      onFinish: (result) => {
        if (result.passed) update({ finalScore: Math.max(getState().finalScore || 0, result.percent) });
        renderCert();
      },
      onRetry: startExam, // 重做時重新抽一份新考卷
    });
  }

  // ---------- 作品登記：證明要有一個真的上線的作品 ----------
  function renderProject() {
    const project = getState().project || {};
    $('[data-project-url]').value = project.url || '';
    $('[data-project-public]').checked = Boolean(project.public);
    $('[data-project-checks]').innerHTML = PROJECT_CHECKS.map((c) => `
      <li><label><input type="checkbox" data-project-check="${c.key}" ${project.checks?.[c.key] ? 'checked' : ''}> ${esc(c.label)}</label></li>`).join('');
    renderProjectStatus();
  }
  function renderProjectStatus() {
    const { ok, missing } = projectReady(getState().project);
    $('[data-project-status]').innerHTML = ok
      ? '<div class="feedback ok">✅ 作品登記完成！</div>'
      : `<div class="callout callout-warn">還差：${[
        missing.some((m) => m.startsWith('作品網址')) && '填上作品網址（要是別人打得開的 https:// 網址，不是 localhost）',
        missing.filter((m) => !m.startsWith('作品網址')).length && `${missing.filter((m) => !m.startsWith('作品網址')).length} 項檢查還沒打勾`,
      ].filter(Boolean).join('、')}</div>`;
  }
  function saveProject(patch) {
    const project = getState().project || {};
    update({ project: { ...project, ...patch, checks: { ...project.checks, ...patch.checks } } });
    renderProjectStatus();
    renderCert();
  }
  $('[data-project-url]').addEventListener('input', (e) => saveProject({ url: e.target.value.trim().slice(0, 200) }));
  $('[data-project-public]').addEventListener('change', (e) => saveProject({ public: e.target.checked }));
  $('[data-project-checks]').addEventListener('change', (e) => {
    const box = e.target.closest('[data-project-check]');
    if (box) saveProject({ checks: { [box.dataset.projectCheck]: box.checked } });
  });

  // ---------- 證明 ----------
  function renderCert() {
    const state = getState();
    const passed = Boolean(state.finalScore);
    // 結業只看總測驗；作品登記是加分：有登記就印在證明上，沒登記也能結業（自學的人不一定做得出作品）
    const built = projectReady(state.project).ok;
    const earned = passed;
    const name = state.name || '';
    $('[data-cert-name]').value = name;
    $('[data-cert-out-name]').textContent = name || '＿＿＿＿＿＿';
    $('[data-cert-date]').textContent = `結業日期　${new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' })}`;
    $('[data-cert-score]').textContent = earned ? `總測驗　${state.finalScore} 分` : '';
    $('[data-cert-project]').textContent = !earned || !built ? '' : state.project.public ? `結業作品　${state.project.url}` : '結業作品　已完成並上線（未公開）';
    $('[data-cert]').classList.toggle('is-earned', earned);
    $('[data-cert-print]').disabled = !(earned && name);
    $('[data-cert-status]').innerHTML = earned
      ? (name ? '<div class="feedback ok">🎉 恭喜結業！可以列印證明了。</div>' : '<div class="feedback ok">🎉 已通過總測驗！輸入名字就能列印證明。</div>')
      : `<div class="callout callout-warn">列印證明還差：總測驗 ${FINAL_PASS_PERCENT} 分以上${built ? '' : '（作品登記是選填，有登記的話會印在證明上）'}</div>`;
  }

  // ---------- 可驗證的證明編號 ----------
  // 紙本證明沒辦法自證真假，所以另外在雲端留一筆，證明上印編號給對方查。
  const VERIFY_BASE = `${location.origin}${location.pathname.replace(/modules\/[^/]+$/, '')}verify.html`;

  function showCode(cert) {
    const code = window.CourseLib.formatCertCode(cert.code);
    const link = `${VERIFY_BASE}?c=${cert.code}`;
    $('[data-cert-verify]').hidden = false;
    $('[data-cert-verify]').innerHTML = `證明編號 ${esc(code)}　｜　查證網址 ${esc(VERIFY_BASE.replace(/^https?:\/\//, ''))}`;
    $('[data-cert-issue-out]').innerHTML = `<div class="feedback ok" style="margin-top:12px">
      <b>證明編號：${esc(code)}</b><br>
      把這個連結給對方，他就能查到你的姓名、分數與結業日期（不會看到其他資料）：<br>
      <a href="${esc(link)}" target="_blank" rel="noopener">${esc(link)}</a></div>`;
    $('[data-cert-issue]').textContent = '🔄 更新證明上的名字或分數';
  }

  async function loadCode() {
    const btn = $('[data-cert-issue]');
    if (!window.Members?.enabled) { btn.hidden = true; return; }
    btn.hidden = false;
    const cert = await window.Members.myCertificate();
    if (cert) showCode(cert);
  }

  $('[data-cert-issue]').addEventListener('click', async () => {
    const btn = $('[data-cert-issue]');
    const state = getState();
    if (!state.finalScore || !state.name) { $('[data-cert-issue-out]').innerHTML = '<div class="feedback bad" style="margin-top:12px">要先通過總測驗，並填上名字。</div>'; return; }
    btn.disabled = true;
    try {
      const cert = await window.Members.issueCertificate(state.name);
      showCode(cert);
    } catch (err) {
      // 學員看到的要是白話；資料庫原文只留給講師看的括號裡
      const msg = err.message || '';
      const needFix = /issue_certificate/i.test(msg); // 資料庫還沒有發證明的函式
      const needTable = !needFix && /relation|does not exist|schema cache/i.test(msg);
      const plain = /開通|總測驗|名字|編號格式/.test(msg); // 資料庫檢查不過時回的白話原因，直接給學員看
      const needGrant = /permission denied|42501/i.test(msg);
      const text = err.message === '請先登入'
        ? '請先按右上角「登入保存進度」，才能產生可驗證的編號。'
        : plain ? esc(msg)
        : needFix
          ? '證明功能正在更新，請通知講師。你的總測驗成績已經保存，之後再按一次就好。<br><span class="muted">（講師：請到 Supabase 執行 supabase/fix-security.sql）</span>'
        : needTable
          ? '證明功能還沒啟用，請通知講師。<br><span class="muted">（講師：請到 Supabase 執行 supabase/add-certificates.sql）</span>'
          : needGrant
            ? '證明功能的權限還沒設定好，請通知講師。你的總測驗成績已經保存，之後再按一次就好。<br><span class="muted">（講師：請到 Supabase 執行 supabase/fix-grants.sql）</span>'
            : `產生編號時出了點問題，請稍後再試一次。<br><span class="muted">（${esc(msg)}）</span>`;
      $('[data-cert-issue-out]').innerHTML = `<div class="feedback bad" style="margin-top:12px">${text}</div>`;
    } finally {
      btn.disabled = false;
    }
  });

  loadCode();
  document.addEventListener('course:auth', loadCode);

  $('[data-cert-name]').addEventListener('input', (e) => { update({ name: e.target.value.trim().slice(0, 20) }); renderCert(); });
  $('[data-cert-print]').addEventListener('click', () => {
    document.documentElement.classList.add('print-cert');
    window.print();
  });
  window.addEventListener('afterprint', () => document.documentElement.classList.remove('print-cert'));

  renderReview();
  renderProject();
  startExam();
  renderCert();

  // ---------- 第一堂 vs 現在 ----------
  function renderGrowth(after) {
    const { rows, hasBefore } = window.CourseLib.compareRatings(getState().selfRating || {}, after);
    const sign = (d) => (d > 0 ? `<b style="color:var(--ok)">▲ ${d}</b>` : d < 0 ? `<b style="color:var(--warn)">▼ ${-d}</b>` : '<span class="muted">持平</span>');
    const { ratingLevel } = window.CourseLib;
    // 用和拉桿一樣的圖示：🐣 → 🦅 比「2 → 4」直覺；滑過去看得到文字說明
    const stage = (v) => (v === null || v === undefined ? '<span class="muted">—</span>'
      : `<span class="growth-stage" title="${esc(ratingLevel(v).label)}">${ratingLevel(v).emoji}</span>`);
    const grew = rows.filter((r) => r.delta > 0).length;
    $('[data-growth]').innerHTML = hasBefore
      ? `<h3>你的變化${grew ? `：${grew} 項長大了 🎉` : ''}</h3>
        <div class="table-wrap"><table class="compare growth-table"><thead><tr><th>能力</th><th>第一堂</th><th></th><th>現在</th><th>變化</th></tr></thead><tbody>${rows.map((r) => `
          <tr><td>${esc(r.name)}</td><td>${stage(r.before)}</td><td class="muted" aria-hidden="true">→</td><td>${stage(r.after)}</td><td>${r.delta === null ? '<span class="muted">單元 1 沒拉</span>' : sign(r.delta)}</td></tr>`).join('')}</tbody></table></div>
        <p class="muted" style="margin-top:10px">分數變低也很正常：知道得越多，越清楚自己還不會什麼。</p>`
      : '<h3>還沒有起點</h3><p>你在單元 1 沒有拉過這五項，所以這次拉的分數就是你的紀錄。可以回單元 1 補拉「第一堂」的感覺，再回來比較。</p>';
  }
  mountMeters($('[data-meters-after]'), 'selfRatingAfter', renderGrowth);

  window.Tour.register([
    { tour: 'make', title: '先做再說，5 分鐘', text: '每個單元都先做出一點東西，再講道理。照步驟做完按「我做出來了」，你的小工具就會多一項能力，在課程教材頁看得到。' },
    { tour: 'review', title: '學習紀錄', text: '十一個必修單元的小測驗成績。沒過的可以點進去重做。' },
    { tour: 'build', title: '做出你的工具', text: '用 90 分鐘把你的題目做出第一版並上線。做完把網址填進「作品登記」，四項檢查都打勾。' },
    { tour: 'exam', title: '總測驗', text: '12 題、80 分過關。每次都會重新抽題、打亂選項。' },
    { tour: 'cert', title: '結業證明', text: '通過總測驗、輸入名字後，就能列印結業證明或存成 PDF。作品登記是選填：有登記會印在證明上，網址要不要公開由你決定。' },
    { tour: 'growth', title: '第一堂 vs 現在', text: '把單元 1 拉過的五種能力再拉一次，右邊會顯示每一項進步了幾分。' },
    { tour: 'next', title: '結業之後', text: '明天就能做的五件事，做完打勾。' },
  ]);
})();
