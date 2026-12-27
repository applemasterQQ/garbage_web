(() => {
  const box = document.getElementById('gt-recent');
  if (!box) return;
  let recent;
  try { recent = JSON.parse(localStorage.getItem('gt_recent')); }
  catch { return; }
  if (!Array.isArray(recent)) return;
  for (const item of recent.slice(0, 10)) {
    if (typeof item?.u !== 'string' || typeof item.t !== 'string') continue;
    let url;
    try { url = new URL(item.u, location.href); }
    catch { continue; }
    if (url.origin !== location.origin || url.protocol !== location.protocol) continue;
    const link = document.createElement('a');
    link.href = url.href;
    link.textContent = item.t;
    if (!box.childElementCount) box.append(box.dataset.label);
    box.append(link);
  }
})();
