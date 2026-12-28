
[![RepoDoctor](https://repodoctor-psi.vercel.app/badge/55fd3b86-c959-401e-8b2d-226144af4750.svg)](https://repodoctor-psi.vercel.app/?ref=badge)


# Vibe Coding 實戰課

給**非軟體背景上班族**的 AI 寫程式課。從用免費版 Claude 做出第一個小工具、放上網路，到用 Claude Code 和 Git／GitHub 管理作品，再到避開 AI 時代的資安陷阱。

採**先做再說**設計：每個單元開頭 5 分鐘先做出一點東西，再講道理，不用預習。整門課都在幫學員自己挑的同一個小工具加能力。單元 1～5 用免費版 Claude 就能做完，單元 6 再決定要不要升級。

## 課程單元

| 段落 | 單元 | 狀態 |
|---|---|---|
| A 免費動手做 | 1 用說的，做出第一個小工具｜2 AI 到底在做什麼？｜3 把作品放上網路｜4 AI 會被騙：你是門神｜5 鑰匙與機密別外流 | ✅ |
| B 升級 | 6 要不要升級？請 AI 住進你的電腦｜7 怎麼跟 Claude Code 合作｜8 Git 與 GitHub 白話講｜9 上線前的 Vibe Check | ✅ |
| C 存資料 | 10 存資料：放在哪、誰看得到｜11 三個月後還救得回來嗎 | ✅ |
| 結業 | 12 做出你的工具與結業 | ✅ |
| D 進階選修 | 13 會員系統：註冊、登入、權限｜14 LINE AI 小秘書（LINE 場）｜15 LINE 登入：免記帳號密碼｜16 PWA：讓網站變成手機 App｜17 推播通知：主動提醒使用者｜18 Agent、MCP 與 Skill｜19 AI 時代的資料整理｜20 怎麼問出好答案｜21 AI 詐騙：變臉與變聲｜22 這東西能不能用？｜23 AI 要花多少錢 | ✅ |

## 使用方式

- **學員**：打開網站照單元順序讀、玩互動練習、做小測驗。進度只存在自己的瀏覽器。
- **講師**：右上角切到「講師」，會出現紫色的教學提示、工作坊流程、討論題和計時器。按 `P` 進入投影模式，用方向鍵逐段講解。
- **紙本講義**：每個單元右上角「🖨️ 講義」，印出來是含填空與練習的學習單（也可存成 PDF）。
- **不懂怎麼用**：每頁右上角「？ 教學」會一步步帶你認識畫面。

## 本機預覽

純靜態網站，沒有建置步驟：

```bash
python -m http.server 5173
```

發佈前執行 `python scripts/bump_assets.py`，替 JS/CSS 加上版本號，避免學員瀏覽器用到舊檔。

打開 http://localhost:5173

## 測試

判斷對錯的邏輯（個資遮罩、程式碼體檢、Git 模擬器、計分）都有單元測試：

```bash
node --test tests/*.test.js
```

## 檔案結構

```
index.html              對外首頁（分流：想學做東西／要辦資安宣導／已是學員）
learn.html              學員的課程首頁與課程地圖
works.html              學員作品牆（開課前為講師示範＋保留席次）
verify.html             結業證書公開查證（需先執行 supabase/add-certificates.sql）
assets/js/signup.js     招生頁報名表（需先執行 supabase/add-signups.sql，並在 cohorts 新增梯次）
modules/                各單元頁面
assets/css/course.css   共用樣式（設計 token、講師模式、投影、列印）
assets/js/core.js       共用骨架：頁首、模式、進度、測驗引擎、計時器
assets/js/tour.js       聚焦式教學導覽（只用 data-tour 定位）
assets/js/lib.js        純邏輯：個資遮罩、程式碼體檢、指令健檢、計分、組卷
assets/js/quiz-bank.js  全課程題庫（單一來源）
assets/js/git-sim.js    Git 教學模型（單元 8）
assets/js/modules/      各單元專屬互動
tests/                  單元測試
```

## 關於案例

教材中的案例來自講師用 Vibe Coding 做過的真實專案。為保護使用單位，私人專案一律匿名化，不含程式碼、網址或組織名稱。

## 授權

[MIT](LICENSE)：可以自由使用、修改、分享，只要保留原作者的署名。

---

作者 EMMARK 的其他作品與履歷：[作品集](https://windsjp00171-star.github.io/CLAUDE-DESIGN/)
