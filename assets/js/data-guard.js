/*
 * data-guard.js — 「你是資料的門神」全員資安習慣課。
 * 十題情境的題目與說明寫在 data-guard.html（data-ok、data-why），這裡只管判斷對錯、列印門神卡和導覽。
 */
(function () {
  'use strict';
  const { $ } = window.Course;
  const quiz = $('[data-dg-quiz]');
  const cards = [...quiz.children];

  quiz.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick]');
    if (!btn) return;
    const card = btn.closest('[data-ok]');
    const right = btn.dataset.pick === card.dataset.ok;
    card.dataset.result = right ? '1' : '0';
    card.querySelectorAll('[data-pick]').forEach((b) => {
      b.disabled = true;
      if (b.dataset.pick === card.dataset.ok) b.classList.add('is-answer');
      else if (b === btn) b.classList.add('is-miss');
    });
    const mark = document.createElement('span');
    mark.className = right ? 'ok' : 'no';
    mark.textContent = right ? '✓ 守住了。' : '✗ 再想一下。';
    card.querySelector('.dg-why').replaceChildren(mark, card.dataset.why);

    const done = cards.filter((c) => c.dataset.result).length;
    const score = cards.filter((c) => c.dataset.result === '1').length;
    $('[data-dg-score]').textContent = done < cards.length
      ? `答了 ${done}／${cards.length} 題，守住 ${score} 題。`
      : `十題答完，守住 ${score} 題。${score === cards.length ? '你可以站門口了！' : '答錯的那幾題，就是最值得跟同事聊的。'}`;
  });

  $('[data-dg-print]').addEventListener('click', () => {
    document.body.classList.add('dg-print-card');
    window.addEventListener('afterprint', () => document.body.classList.remove('dg-print-card'), { once: true });
    window.print();
  });

  window.Tour.register([
    { tour: 'dg-light', title: '資料紅黃綠', text: '綠燈可以貼給 AI，黃燈先遮掉名字電話，紅燈不要貼。先記住這三種就夠了。' },
    { tour: 'dg-quiz', title: '換你當門神', text: '每一題按「放行」或「攔下」，馬上會說明原因。答錯沒關係，也不會留下紀錄。' },
    { tour: 'dg-law', title: '個資法現況', text: '左邊是現在就要遵守的，右邊是公布了但還沒施行的。下面有查證日期和官方連結。' },
    { tour: 'dg-card', title: '員工門神卡', text: '整堂課的重點都在這張卡。按下面的「印出這張卡」，只會印這一張。' },
    { tour: 'contact', title: '聯絡講師', text: '想在單位辦一場，在這裡留言。寫上單位、人數和希望的日期，講師會用你留的聯絡方式回覆。' },
  ]);
})();
