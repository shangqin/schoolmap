// Old shared /schoolmap/#policies links remain useful.
(() => {
  const move = () => {
    if (!/^#(?:policies|policy-[\w-]+)$/.test(location.hash)) return;
    const next = new URL('./policies.html', location.href);
    next.hash = location.hash;
    location.replace(next.href);
  };
  window.addEventListener('hashchange', move);
  move();
})();
