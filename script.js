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
  let request = 0;

  // Slides after the first download only when they are about to be shown.
  function load(index) {
    const slide = slides[index];
    if (slide.dataset.src) {
      slide.srcset = slide.dataset.srcset;
      slide.src = slide.dataset.src;
      delete slide.dataset.src;
    }
    return slide.decode().catch(() => {});
  }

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
    if (!remaining.length) remaining = slides.map((_, i) => i).filter(i => i !== current);
    const next = remaining[Math.floor(Math.random() * remaining.length)];
    const id = ++request;
    const ready = load(next);
    timer = setTimeout(async () => {
      await ready;
      if (id !== request || !playing) return;
      show(next);
      schedule();
    }, 4200);
  }

  let target = 0;
  async function choose(index) {
    playing = false;
    schedule();
    target = index;
    const id = ++request;
    await load(index);
    if (id === request) show(index);
  }
  thumbs.forEach((thumb, index) => thumb.addEventListener('click', () => choose(index)));
  viewer.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => choose(((playing ? current : target) + slides.length + Number(button.dataset.step)) % slides.length));
  });
  playback.addEventListener('click', () => { playing = !playing; target = current; schedule(); });
  motion.addEventListener('change', () => { playing = !motion.matches; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  strip.hidden = false;
  viewer.querySelector('.project-controls').hidden = false;
  schedule();
}

const grid = document.querySelector('.gallery-grid');
if (grid) {
  const tiles = [...grid.children];
  const filters = document.querySelector('.gallery-filters');
  const box = document.querySelector('.lightbox');
  const photo = box.querySelector('img');
  const label = box.querySelector('p');
  let open = 0;
  filters.hidden = false;
  filters.addEventListener('click', event => {
    const chosen = event.target.closest('button');
    if (!chosen) return;
    const filter = chosen.dataset.filter;
    filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === chosen)));
    tiles.forEach(tile => { tile.hidden = filter !== 'all' && tile.dataset.category !== filter; });
    grid.classList.toggle('show-all', filter === 'all');
  });
  const visible = () => tiles.filter(tile => !tile.hidden);
  function view(index) {
    const list = visible();
    open = (index + list.length) % list.length;
    const button = list[open].querySelector('button');
    photo.src = button.dataset.full;
    photo.alt = button.querySelector('img').alt;
    label.textContent = button.querySelector('span').textContent;
  }
  grid.addEventListener('click', event => {
    const tile = event.target.closest('li');
    if (!tile) return;
    view(visible().indexOf(tile));
    box.showModal();
  });
  box.querySelectorAll('[data-move]').forEach(b => b.addEventListener('click', () => view(open + Number(b.dataset.move))));
  box.querySelector('.lightbox-close').addEventListener('click', () => box.close());
  box.addEventListener('click', event => { if (event.target === box) box.close(); });
  box.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') view(open - 1);
    if (event.key === 'ArrowRight') view(open + 1);
  });
}

const form = document.querySelector('.estimate-form');
if (form) {
  const status = form.querySelector('.form-status');
  const submit = form.querySelector('[type=submit]');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(form);
    if (data.get('access_key') === 'YOUR_ACCESS_KEY_HERE') {
      const lines = ['name', 'phone', 'email', 'city', 'project', 'cabinets', 'timing', 'message']
        .filter(key => data.get(key)).map(key => key[0].toUpperCase() + key.slice(1) + ': ' + data.get(key));
      location.href = 'mailto:info@alpcabinet.com?subject=' + encodeURIComponent('Cabinet installation estimate') + '&body=' + encodeURIComponent(lines.join('\n'));
      status.textContent = 'Your email app should open with these details. Press send there to finish.';
      return;
    }
    submit.disabled = true;
    status.textContent = 'Sending…';
    try {
      const response = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message);
      form.reset();
      status.textContent = 'Thanks! Your request was sent. Alp will get back to you.';
    } catch {
      status.textContent = 'That didn’t send. Please call or message Alp at 470-909-4753.';
    } finally {
      submit.disabled = false;
    }
  });
}
