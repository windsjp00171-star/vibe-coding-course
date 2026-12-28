/* m16.js — 單元 18：Agent、MCP 與 Skill */
(function () {
  'use strict';
  const { $, esc, mountQuiz, renderPrintQuiz, mountOrder, mountClassify, initChecklists } = window.Course;

  // ---------- Agent 的一次任務：排順序 ----------
  mountOrder($('[data-order-loop]'), [
    '你說：「把這個月的報名表整理成統計表」',
    '它先規劃步驟，列出要做什麼給你看',
    '它問你「可以讀取這個資料夾嗎？」，你允許',
    '它開啟檔案、分類加總、產生統計表',
    '它自己檢查結果：筆數對不對、有沒有空白欄位',
    '它回報做了什麼，並告訴你檔案存在哪裡',
  ], { title: 'Agent 做一件事的順序', explain: '重點是最後兩步：會動手的 AI 一定要「自己檢查」再「回報」，你才有辦法驗收。' });

  // ---------- 別人推薦的外掛，該不該裝 ----------
  mountClassify($('[data-install-sort]'), [
    { text: '影片說「這 5 個 Skill 必裝」，但你最近沒有為這些事卡住過。', answer: 'skip', why: '第一關就沒過。真的卡住了再回來找，不急。' },
    { text: '你每週都要整理同一種報表。官方出了一個做試算表的 Skill，說明清楚，也查得到怎麼移除。', answer: 'ok', why: '真的需要、來源清楚、知道怎麼拿掉，三關都過。先裝這一個，用一週看看。' },
    { text: '你想裝的外掛很有用，但它要連到你的信箱，而且預設「可以代你寄信」。', answer: 'limit', why: '只需要讀信，就把寄信的權限關掉。關不掉的話，就不要裝。' },
    { text: '搜尋到的帳號跟原作者只差一個字母，按讚數還不少。', answer: 'skip', why: '冒牌貨最常用這招。從官方網站或原作者的頁面點進去，不要用搜尋結果裝。' },
    { text: '查資料的 Skill，三個來源裡有一個會用到你登入好的帳號，那個來源可以單獨關掉。', answer: 'limit', why: '不用整個放棄。關掉會用到帳號的來源，其他兩個照用。' },
    { text: '一個小工具，每次打開電腦就自動下載最新版來執行，不能關。', answer: 'skip', why: '你今天檢查過的，不是它明天執行的。自動更新又不能關，等於把鑰匙一直留在別人手上。' },
  ], [{ key: 'ok', label: '🟢 可以裝' }, { key: 'limit', label: '🟡 關掉一部分再裝' }, { key: 'skip', label: '🔴 先不要裝' }], { title: '該不該裝？' });

  // ---------- Skill 草稿產生器 ----------
  $('[data-skill-make]').addEventListener('click', () => {
    const v = (sel) => $(sel).value.trim();
    const name = v('[data-skill-name]') || '（還沒命名）';
    const when = v('[data-skill-when]') || '（還沒寫：什麼時候要用）';
    const steps = v('[data-skill-steps]') || '（還沒寫步驟）';
    const never = v('[data-skill-never]') || '（還沒寫：不准做的事）';
    const out = $('[data-skill-out]');
    out.hidden = false;
    out.textContent = `# ${name}

## 什麼時候用
${when}

## 步驟
${steps}

## 不准做的事
${never}

## 做完要檢查
- 結果自己看過一遍，確認沒有明顯錯誤
- 跟上一次的結果比對，差太多要先問人

---
把這段存成一個檔案（例如 SKILL.md），放進專案資料夾，
再對 Claude Code 說：「照這份文件做一次，哪一步寫得不清楚請告訴我。」`;
  });

  initChecklists();

  // ---------- 測驗 ----------
  const QUIZ = window.QuizBank.m16;
  mountQuiz($('[data-quiz]'), QUIZ, { moduleId: 'm16' });
  renderPrintQuiz($('[data-quiz-print]'), QUIZ);

  window.Tour.register([
    { tour: 'make', title: '先做再說，5 分鐘', text: '每個單元都先做出一點東西，再講道理。照步驟做完按「我做出來了」，你的小工具就會多一項能力，在課程教材頁看得到。' },
    { tour: 'loop', title: 'Agent 的迴圈', text: '想、動手、看結果、修正。把步驟排成正確順序試試看。' },
    { tour: 'mcp', title: 'MCP', text: '讓 AI 連上瀏覽器、資料庫、行事曆的共通插座，裝之前要先想權限。' },
    { tour: 'skill', title: 'Skill', text: '把一種工作的做法打包給 AI，跟 CLAUDE.md 的差別看右邊的表。' },
    { tour: 'install', title: '該不該裝？', text: '別人推薦的外掛先過三關，還有一段可以複製的檢查指令，請 AI 先幫你看過。' },
    { tour: 'workshop', title: '寫你自己的 Skill', text: '填四個欄位，就會產生一份可以直接交給 Claude Code 的草稿。' },
    { tour: 'quiz', title: '小測驗', text: '答對 70% 就算過關。' },
  ]);
})();
