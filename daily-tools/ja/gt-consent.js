// Existing language-specific pages share the same consent policy and event code.
(() => {
  const script = document.createElement('script')
  script.src = '/gt-consent.js'
  document.head.append(script)
})()
