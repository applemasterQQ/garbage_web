// Never cache navigations, inputs, API responses or files.
self.addEventListener('fetch', event => {
 const r = event.request
 if (r.mode !== 'navigate' || r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return
 event.respondWith(fetch(r).catch(() => new Response(
  '<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GarbageTools • 離線</title><body style="background:#142440;color:white;font:18px/1.8 system-ui;padding:12vw 6vw"><h1>GarbageTools</h1><p>暫時無法連線。請確認網路後重新整理頁面。</p><p>Offline. Please reconnect and reload.</p><a href="/" style="color:#a0ebce">回首頁 / Home</a></body></html>',
  { status: 503, headers: {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex'} }
 )))
})
