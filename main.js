const rows = document.querySelectorAll('[data-preview]');
const panels = document.querySelectorAll('[data-panel]');
function show(key) {
  panels.forEach(p => p.classList.toggle('active', p.dataset.panel === key));
  rows.forEach(r => r.classList.toggle('showing', r.dataset.preview === key));
}
rows.forEach(row => {
  row.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') show(row.dataset.preview); });
  row.addEventListener('focusin', () => show(row.dataset.preview));
});
if(rows.length) show(rows[0].dataset.preview);
