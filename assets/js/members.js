/*
 * members.js — 會員功能：Google 登入、雲端進度、加入班級、講師內容。
 * 沒有設定 COURSE_CONFIG 時完全不做事（不載入套件、不畫按鈕），網站照常運作。
 * 權限一律由資料庫 RLS 把關（supabase/schema.sql），這支程式公開也沒關係。
 */
(function () {
  'use strict';
  const cfg = window.COURSE_CONFIG || {};
  const enabled = Boolean(cfg.supabaseUrl && cfg.supabaseKey);
  const SDK_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/dist/umd/supabase.min.js';

  let client = null;
  let user = null;
  let profile = null;
  // 套件載入失敗時，先以訪客身分繼續（單元本來就不用登入）
  const ready = enabled
    ? loadSdk().then(init).catch((err) => {
      window.Course?.toast(`${err.message}，先以訪客身分瀏覽`);
      return null;
    })
    : Promise.resolve(null);

  function loadSdk() {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SDK_URL;
      s.onload = resolve;
      s.onerror = () => reject(new Error('會員功能載入失敗'));
      document.head.append(s);
    });
  }

  async function init() {
    client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey);
    const { data } = await client.auth.getSession();
    await setUser(data.session?.user || null);
    client.auth.onAuthStateChange((_event, session) => {
      // 回呼裡不直接 await Supabase 呼叫，避免卡住 auth 的內部鎖
      setTimeout(() => setUser(session?.user || null), 0);
    });
    return client;
  }

  async function setUser(next) {
    if ((next?.id || null) === (user?.id || null) && profile) return;
    user = next;
    profile = null;
    if (user) {
      const { data, error } = await client.from('profiles').select('display_name, role, enrolled').eq('id', user.id).maybeSingle();
      if (error) console.warn('[會員] 讀取會員資料失敗', error.message);
      profile = data || { display_name: '', role: 'student', enrolled: false };
      await syncProgress();
      if (profile.role === 'teacher') await loadTeacherNotes();
    }
    renderAuth();
    document.dispatchEvent(new CustomEvent('course:auth', { detail: { user, profile } }));
    if (profile?.role === 'teacher') refreshUnread();
  }

  // ---------- 登入／登出 ----------
  async function signIn() {
    await ready;
    const { error } = await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href } });
    if (error) window.Course.toast(`登入失敗：${error.message}`);
  }

  async function signOut() {
    await ready;
    await client.auth.signOut();
    window.Course.toast('已登出，進度仍保留在這台電腦的瀏覽器');
  }

  function renderAuth() {
    const slot = document.querySelector('[data-auth-slot]');
    if (!slot) return;
    const { esc } = window.Course;
    const adminLink = profile?.role === 'teacher'
      ? `<a class="btn btn-sm btn-ghost" href="${document.body.dataset.base || './'}teacher.html" title="開通會員、邀請講師、開班級、看進度">🛠️ 管理後台<span class="unread-dot" data-unread hidden></span></a> `
      : '';
    const base = document.body.dataset.base || './';
    const meLink = `<a class="btn btn-sm btn-ghost" href="${base}me.html" title="看自己的進度、改顯示名稱">📈 我的學習</a> `;
    slot.innerHTML = user
      ? `${adminLink}${meLink}<button type="button" class="btn btn-sm btn-ghost" data-auth="out" title="登出">👤 ${esc(profile?.display_name || user.email || '已登入')}${profile?.role === 'teacher' ? '．講師' : ''}</button>`
      : '<button type="button" class="btn btn-sm btn-ghost" data-auth="in" title="用 Google 登入，換電腦也能接著學">登入保存進度</button>';
  }

  // 講師：頁首「管理後台」旁顯示還沒回覆的聯絡留言數。只算數量，不讀內容
  let unread = 0;
  async function refreshUnread() {
    if (!client || profile?.role !== 'teacher') return 0;
    const { count, error } = await client.from('contact_messages').select('id', { count: 'exact', head: true }).eq('handled', false);
    unread = error ? 0 : count || 0; // 還沒建立留言資料表時就當作 0，不打擾
    document.querySelectorAll('[data-unread]').forEach((el) => {
      el.hidden = !unread;
      el.textContent = unread > 99 ? '99+' : String(unread);
      el.title = `${unread} 則聯絡留言還沒回覆`;
    });
    document.dispatchEvent(new CustomEvent('course:unread', { detail: { count: unread } }));
    return unread;
  }

  document.addEventListener('click', (e) => {
    const action = e.target.closest('[data-auth]')?.dataset.auth;
    if (action === 'in') signIn();
    if (action === 'out' && window.confirm('要登出嗎？')) signOut();
  });

  // ---------- 進度同步：本機與雲端取最好成績合併 ----------
  async function syncProgress() {
    const { getState, update } = window.Course;
    const local = getState().progress || {};
    const { data, error } = await client.from('progress').select('module_id, best, done').eq('user_id', user.id);
    if (error) { console.warn('[會員] 讀取雲端進度失敗', error.message); return; }
    const merged = { ...local };
    (data || []).forEach((row) => {
      const mine = merged[row.module_id] || {};
      merged[row.module_id] = { best: Math.max(mine.best || 0, row.best), done: Boolean(mine.done || row.done) };
    });
    update({ progress: merged });
    const rows = Object.entries(merged).map(([moduleId, p]) => ({ user_id: user.id, module_id: moduleId, best: p.best || 0, done: Boolean(p.done) }));
    if (rows.length) {
      const { error: upErr } = await client.from('progress').upsert(rows);
      if (upErr) console.warn('[會員] 上傳進度失敗', upErr.message);
    }
  }

  // core.js 每次記錄成績都會發出這個事件；登入中就同步到雲端
  document.addEventListener('course:progress', async (e) => {
    if (!user) return;
    const { moduleId, best, done } = e.detail;
    const { error } = await client.from('progress').upsert({ user_id: user.id, module_id: moduleId, best, done });
    if (error) window.Course.toast('進度暫時沒存到雲端，下次登入會再同步');
  });

  // ---------- 講師內容：資料庫只回傳給講師（RLS） ----------
  async function loadTeacherNotes() {
    if (!document.querySelector('[data-teacher-slot]')) return;
    const { data, error } = await client.from('teacher_notes').select('slot, cls, html');
    if (error || !data?.length) return;
    const notes = Object.fromEntries(data.map((n) => [n.slot, { cls: n.cls, html: n.html }]));
    window.Course.enableTeacher(notes);
  }

  // ---------- 加入班級 ----------
  async function joinClass(code) {
    await ready;
    if (!user) throw new Error('請先登入');
    const { data, error } = await client.rpc('join_class', { code });
    if (error) throw new Error(error.message);
    // 加入後重新讀一次會員資料：開通狀態和班級開放進度都變了
    profile = null;
    await setUser(user);
    return data;
  }

  // ---------- 結業證書 ----------
  // 證書本身是列印出來的紙，光靠紙沒辦法證明真假；
  // 所以發證時在雲端留一筆，證書上印編號，任何人都能用 verify.html 查。
  // 證書一律由資料庫的 issue_certificate() 發（supabase/fix-security.sql）：
  // 它會檢查帳號已開通、雲端的總測驗成績 80 分以上，分數也由資料庫自己讀，網頁傳的不算數。
  // 已經有證書時同一個函式會更新名字與分數，編號不變
  async function issueCertificate(displayName) {
    await ready;
    if (!user) throw new Error('請先登入');
    // 資料庫只認雲端的成績：先把這台電腦上的總測驗成績送上去，免得剛考完還沒同步
    const local = window.Course.getState().progress?.m9;
    if (local) await client.from('progress').upsert({ user_id: user.id, module_id: 'm9', best: local.best || 0, done: Boolean(local.done) });
    const bytes = crypto.getRandomValues(new Uint8Array(window.CourseLib.CERT_LENGTH));
    const code = window.CourseLib.certCode(bytes);
    const { data, error } = await client.rpc('issue_certificate', { p_name: displayName, p_code: code });
    if (error) throw new Error(error.message);
    return Array.isArray(data) ? data[0] : data;
  }

  async function myCertificate() {
    await ready;
    if (!user) return null;
    const { data, error } = await client.from('certificates').select('code, display_name, score, issued_at')
      .eq('user_id', user.id).maybeSingle();
    if (error) return null;
    return data;
  }

  async function verifyCertificate(code) {
    await ready;
    const { data, error } = await client.rpc('verify_certificate', { cert_code: code });
    if (error) throw new Error(error.message);
    return (data && data[0]) || null;
  }

  window.Members = {
    enabled,
    ready,
    signIn,
    signOut,
    joinClass,
    issueCertificate,
    myCertificate,
    verifyCertificate,
    get user() { return user; },
    get profile() { return profile; },
    get client() { return client; },
    refreshUnread,
    get unread() { return unread; },
  };

  if (enabled) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderAuth);
    else renderAuth();
  }
})();
