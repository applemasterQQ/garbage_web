(() => {
  const cards = [...document.querySelectorAll('#offers article[data-category][data-start][data-end]')];
  const buttons = [...document.querySelectorAll('.offer-filters button[data-filter]')];
  const count = document.querySelector('#offer-count');
  const empty = document.querySelector('#offer-empty');
  const date = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei'}).format(new Date());
  let filter = 'all';
  function update() {
    const today=date();let visible = 0;
    for (const card of cards) {
      const start = card.dataset.start;
      const end = card.dataset.end;
      const expired = end && end < today;
      const upcoming = start && start > today;
      const show = !expired && (filter === 'all' || card.dataset.category === filter);
      card.hidden = !show;
      if (show) visible++;
      const status = card.querySelector('.offer-meta') || Object.assign(document.createElement('p'), { className: 'offer-meta' });
      if (!status.isConnected) card.append(status);
      status.textContent = expired ? '已結束' : upcoming ? `即將開始｜${start}` : card.dataset.verified === "false" ? `站內參考截止日 ${end}` : end ? `有效至 ${end}（台灣時間）` : '期限依活動頁為準';
      const copy = card.querySelector('button[data-code]');
      if (copy) { copy.disabled = Boolean(expired || upcoming || card.dataset.verified === "false"); copy.title = copy.disabled ? '活動尚未開始或已結束' : '複製優惠碼'; }
    }
    count.textContent = `共 ${visible} 項優惠`;
    empty.hidden = visible !== 0;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
  }
  buttons.forEach(b => b.addEventListener('click', () => { filter = b.dataset.filter; update(); }));
  document.querySelector('#offers').addEventListener('click', async event => {
    const button = event.target.closest('button[data-code]');
    if(!button)return;update();if(button.disabled)return;
    const code = button.dataset.code;
    try { await navigator.clipboard.writeText(code); }
    catch { const field = document.createElement('textarea'); field.value = code; field.style.position = 'fixed'; field.style.opacity = '0'; document.body.append(field); field.select(); let ok=false;try{ok=document.execCommand('copy')}catch{}field.remove();if(!ok){button.textContent='請手動複製 '+code;return} }
    window.gtMetric?.('coupon_copy');
    const old = '複製 '+code; button.textContent = '已複製'; setTimeout(() => { button.textContent = old; }, 1600);
  });
  document.addEventListener("visibilitychange", update);update();
})();
