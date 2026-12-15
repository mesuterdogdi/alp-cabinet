const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const picker = menu.closest('.page-picker');
let pinned = false;
function showMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('span').textContent = open ? '−' : '+';
  if (!open) pinned = false;
}
menu.addEventListener('click', () => {
  pinned = !pinned;
  showMenu(pinned);
});
picker.addEventListener('pointerenter', event => {
  if (window.matchMedia('(max-width:980px)').matches && event.pointerType === 'mouse') showMenu(true);
});
picker.addEventListener('pointerleave', () => {
  if (!pinned && !nav.contains(document.activeElement)) showMenu(false);
});
picker.addEventListener('focusout', event => {
  if (!picker.contains(event.relatedTarget)) showMenu(false);
});
document.addEventListener('click', event => {
  if (!picker.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    if (picker.contains(document.activeElement)) menu.focus();
  }
});
document.querySelector('#year').textContent = new Date().getFullYear();
const legacyRoutes = { '#services': '/services', '#approach': '/process', '#about': '/about', '#contact': '/contact' };
if (location.pathname === '/' && legacyRoutes[location.hash]) location.replace(legacyRoutes[location.hash]);

const viewer = document.querySelector('.project-viewer');
if (viewer) {
  const slides = [...viewer.querySelectorAll('.project-slide')];
  const strip = viewer.querySelector('.project-strip');
  const thumbs = [...strip.querySelectorAll('button')];
  const category = viewer.querySelector('.project-category');
  const caption = viewer.querySelector('.project-caption p');
  const playback = viewer.querySelector('.playback');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !motion.matches;
  let current = 0;
  let timer;
  let remaining = [];

  function show(index) {
    slides[current].classList.remove('active');
    slides[current].setAttribute('aria-hidden', 'true');
    thumbs[current].setAttribute('aria-pressed', 'false');
    current = index;
    const thumb = thumbs[current];
    slides[current].classList.add('active');
    slides[current].removeAttribute('aria-hidden');
    thumb.setAttribute('aria-pressed', 'true');
    strip.scrollTo({
      left: thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2,
      behavior: motion.matches ? 'instant' : 'smooth'
    });
    category.href = '/gallery/' + thumb.dataset.category;
    category.textContent = thumb.dataset.label + ' ↗';
    caption.textContent = thumb.getAttribute('aria-label');
    remaining = remaining.filter(i => i !== current);
  }

  function schedule() {
    clearTimeout(timer);
    playback.textContent = playing ? 'Ⅱ' : '▶';
    playback.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
    if (!playing || document.hidden) return;
    timer = setTimeout(() => {
      if (!remaining.length) remaining = slides.map((_, i) => i).filter(i => i !== current);
      show(remaining[Math.floor(Math.random() * remaining.length)]);
      schedule();
    }, 4200);
  }

  function choose(index) {
    playing = false;
    show(index);
    schedule();
  }
  thumbs.forEach((thumb, index) => thumb.addEventListener('click', () => choose(index)));
  viewer.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => choose((current + slides.length + Number(button.dataset.step)) % slides.length));
  });
  playback.addEventListener('click', () => { playing = !playing; schedule(); });
  motion.addEventListener('change', () => { playing = !motion.matches; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  strip.hidden = false;
  viewer.querySelector('.project-controls').hidden = false;
  schedule();
}
