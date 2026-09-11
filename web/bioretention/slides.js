// Present the live document: controls, forms and WebGL retain their state.
const slides = [
  ['explorador', 'RainLab · modelo interactivo'], ['producto', 'El concepto'],
  ['seccion', 'Anatomía'], ['explosionado', 'Componentes'], ['recorrido', 'El recorrido del agua'],
  ['tamanos', 'Tamaños y dimensiones'], ['modular', 'Conexión modular'],
  ['mantenimiento', 'Mantenimiento'], ['familia', 'La familia'],
  ['costos', 'Inversión e indicadores', 'investment'], ['costos', 'Proyección a cinco años', 'projection'],
  ['configurar', 'Encuentra tu RainLab', 'selection'], ['configurar', 'Datos y ficha del proyecto', 'contact'],
];
const start = document.querySelector('#present-start');
const bar = document.createElement('div');
bar.className = 'slide-toolbar'; bar.hidden = true;
bar.innerHTML = '<strong>RainLab</strong><span id="slide-label" aria-live="polite"></span><button type="button" id="slide-prev" aria-label="Diapositiva anterior">←</button><button type="button" id="slide-next" aria-label="Diapositiva siguiente">→</button><button type="button" id="slide-full">Pantalla completa</button><button type="button" id="slide-exit">Salir · Esc</button><i id="slide-progress"></i>';
document.body.append(bar);
let active = false, index = 0, savedY = 0, frame;
const sections = [...document.querySelectorAll('main > section')];
function fit() {
  if (!active) return;
  const section = document.getElementById(slides[index][0]);
  section.style.zoom = '';
  if (index === 0) return;
  const available = innerHeight - 78;
  section.style.zoom = Math.min(1, available / section.scrollHeight).toString();
}
function show(next) {
  index = Math.max(0, Math.min(slides.length - 1, next));
  const [id, title, part = 'all'] = slides[index];
  document.body.dataset.slidePart = part;
  sections.forEach(s => { s.classList.toggle('slide-active', s.id === id); s.style.zoom = ''; });
  document.querySelector('#slide-label').textContent = `${index + 1} / ${slides.length} · ${title}`;
  document.querySelector('#slide-prev').disabled = index === 0;
  document.querySelector('#slide-next').disabled = index === slides.length - 1;
  document.querySelector('#slide-progress').style.width = `${(index + 1) / slides.length * 100}%`;
  fit(); window.dispatchEvent(new Event('resize'));
  const section = document.getElementById(id);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) section.animate([{opacity:.2,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:320,easing:'ease-out'});
}
function exit() {
  active = false; document.body.classList.remove('presenting'); delete document.body.dataset.slidePart;
  sections.forEach(s => {s.classList.remove('slide-active'); s.style.zoom = '';});
  bar.hidden = true;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  window.dispatchEvent(new Event('resize')); window.scrollTo({top:savedY,behavior:'instant'}); start.focus({preventScroll:true});
}
start.addEventListener('click', () => {
  savedY = scrollY; active = true; document.body.classList.add('presenting'); bar.hidden = false;
  window.scrollTo({top:0,behavior:'instant'}); show(0); document.querySelector('#slide-next').focus();
});
document.querySelector('#slide-prev').onclick = () => show(index - 1);
document.querySelector('#slide-next').onclick = () => show(index + 1);
document.querySelector('#slide-exit').onclick = exit;
document.querySelector('#slide-full').onclick = async () => {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
  catch { document.querySelector('#slide-full').textContent = 'Usa F11'; }
};
document.addEventListener('keydown', event => {
  if (!active) return;
  if (event.key === 'Escape') {exit(); return;}
  if (event.target.closest('input,select,textarea,button,a')) return;
  if (['ArrowRight','PageDown','ArrowLeft','PageUp','Home','End',' '].includes(event.key)) {
    event.preventDefault();
    show(event.key === 'Home' ? 0 : event.key === 'End' ? slides.length - 1 : index + (['ArrowLeft','PageUp'].includes(event.key) ? -1 : 1));
  }
});
// Arrow navigation also works while a toolbar button holds focus.
bar.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {event.preventDefault(); show(index + (event.key === 'ArrowRight' ? 1 : -1));}
});
document.addEventListener('click', event => {
  if (!active) return;
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const target = slides.findIndex(s => s[0] === link.hash.slice(1));
  if (target >= 0) { event.preventDefault(); show(target); }
});
window.addEventListener('resize', () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(fit); });
new MutationObserver(() => {if(active) {cancelAnimationFrame(frame); frame=requestAnimationFrame(fit);}}).observe(document.querySelector('main'),{childList:true,subtree:true});
document.querySelectorAll('main img').forEach(img => img.addEventListener('load',fit));
document.querySelector('#project-finder').addEventListener('invalid', event => {
  if (active && event.target.closest('.finder-fields')) show(11);
}, true);
