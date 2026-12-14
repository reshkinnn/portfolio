(() => {
  const title = document.querySelector('.typing-title');
  if (!title) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const phrases = [...title.querySelectorAll('.typed-option')].map(el => ({
    el, chars: [...el.querySelectorAll('.typed-char')]
  }));
  if (phrases.length < 2) return;

  const PRINT = 35, ERASE = 23, READ = 3200;
  let index = 0, count = 0, timer, caret, manualPause = false, button;
  const canPlay = () => !manualPause && !motion.matches && !document.hidden;
  function paint(n, showCaret) {
    const {chars} = phrases[index];
    count = n;
    caret?.classList.remove('typed-current');
    chars.forEach((char, i) => char.classList.toggle('typed-visible', i < n));
    title.classList.toggle('is-typing', showCaret);
    caret = showCaret ? chars[n - 1] : null;
    caret?.classList.add('typed-current');
  }
  function select(n) {
    phrases[index].el.removeAttribute('data-current');
    index = n;
    phrases[index].el.setAttribute('data-current','');
  }
  function schedule(fn, delay) {
    clearTimeout(timer);
    if (canPlay()) timer = setTimeout(() => { if (canPlay()) fn(); }, delay);
  }
  function type() {
    const size = phrases[index].chars.length;
    const complete = count + 1 >= size;
    paint(Math.min(count + 1, size), !complete);
    schedule(complete ? erase : type, complete ? READ : PRINT);
  }
  function erase() {
    if (count <= 1) return advance();
    paint(count - 1, true);
    schedule(erase, ERASE);
  }
  function advance() {
    select((index + 1) % phrases.length);
    paint(1, true);
    schedule(type, PRINT);
  }
  function stop() {
    clearTimeout(timer);
    paint(phrases[index].chars.length, false);
  }
  function controls() {
    if (!button) return;
    button.hidden = motion.matches;
    button.setAttribute('aria-label', manualPause ? 'Возобновить анимацию заголовка' : 'Приостановить анимацию заголовка');
    button.classList.toggle('is-paused', manualPause);
  }
  document.addEventListener('visibilitychange', () => {
    stop();
    if (canPlay()) schedule(erase, READ);
  });
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', event => { if (event.persisted && canPlay()) schedule(erase, READ); });
  motion.addEventListener?.('change', () => {
    if (motion.matches) { select(0); stop(); }
    else if (canPlay()) schedule(erase, READ);
    controls();
  });
  function bindControl() {
    button = document.querySelector('.typing-toggle');
    button?.addEventListener('click', () => {
      manualPause = !manualPause;
      if (manualPause) stop();
      else schedule(erase, READ);
      controls();
    });
    controls();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindControl, {once:true});
  else bindControl();
  if (canPlay()) {
    paint(1, true);
    schedule(type, 125);
  } else stop();
})();
