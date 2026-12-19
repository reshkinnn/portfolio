(() => {
  const view = document.querySelector('.case-dialog');
  if (!view?.showModal) return;
  const full = view.querySelector('img');
  const scroller = view.querySelector('.case-dialog-scroll');
  let trigger;
  document.addEventListener('click', event => {
    const link = event.target.closest('.case-zoom');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    trigger = link;
    full.src = link.href;
    full.alt = link.querySelector('img').alt;
    view.showModal();
    scroller.scrollTop = 0;
  });
  view.addEventListener('click', event => { if (event.target === view) view.close(); });
  view.addEventListener('close', () => { trigger?.focus({preventScroll:true}); });
})();
