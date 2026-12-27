(() => {
  const $ = id => document.getElementById(id);
  const items = $('bf-items');
  const titles = { quote: '報價單', receipt: '收據', request: '請款單' };
  $('bf-date').value = new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0, 10);

  function addItem(description = '', quantity = 1, price = 0) {
    const row = document.createElement('tr');
    row.innerHTML = '<td data-label="品項說明"><input class="desc" aria-label="品項說明" placeholder="服務或商品"></td><td data-label="數量"><input class="qty" aria-label="數量" type="number" min="0" step="any" value="1"></td><td data-label="單價"><input class="price" aria-label="單價" type="number" min="0" step="any" value="0"></td><td data-label="小計"><span class="subtotal">0.00</span></td><td><button class="remove" type="button" aria-label="刪除此品項">移除</button></td>';
    row.querySelector('.desc').value = description;
    row.querySelector('.qty').value = quantity;
    row.querySelector('.price').value = price;
    row.addEventListener('input', update);
    row.querySelector('.remove').addEventListener('click', () => { row.remove(); update(); });
    items.append(row);
    update();
  }

  function update() {
    let total = 0;
    items.querySelectorAll('tr').forEach(row => {
      const q = Math.max(0, Number(row.querySelector('.qty').value) || 0);
      const p = Math.max(0, Number(row.querySelector('.price').value) || 0);
      const amount = Math.round((q*p+Number.EPSILON)*100)/100;
      total += amount;
      row.querySelector('.subtotal').textContent = amount.toFixed(2);
    });
    $('bf-total').textContent = total.toFixed(2);
  }

  $('bf-kind').addEventListener('change', e => { $('bf-title').textContent = titles[e.target.value]; document.title = `${titles[e.target.value]}製作工具 | GarbageTools`; });
  $('bf-add').addEventListener('click', () => addItem());
  $('bf-print').addEventListener('click', () => {if([...items.querySelectorAll('input')].every(i=>i.reportValidity())){window.gtMetric?.('tool_complete');window.print()}else window.gtMetric?.('tool_error')});
  $('bf-reset').addEventListener('click', () => {
    $('bf-kind').value = 'quote'; $('bf-title').textContent = titles.quote;
    $('bf-number').value = ''; $('bf-seller').value = ''; $('bf-client').value = ''; $('bf-memo').value = '';
    $('bf-date').value = new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0, 10);
    items.replaceChildren(); addItem();
  });
  addItem();
})();
