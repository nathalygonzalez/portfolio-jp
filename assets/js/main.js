'use strict';
const $ = (id) => document.getElementById(id);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Navbar, barra de progreso y botón "volver arriba"
const nav = $('nav');
const progress = $('progress');
const toTop = $('to-top');
function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
  nav.classList.toggle('scrolled', window.scrollY > 20);
  toTop.classList.toggle('visible', window.scrollY > 500);
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
onScroll();
toTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
});

// Menú móvil
const burger = $('burger');
const links = $('nav-links');
function closeMenu() {
  burger.classList.remove('open');
  links.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
}
burger.addEventListener('click', () => {
  const open = burger.classList.toggle('open');
  links.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
});
links.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

// Enlace activo según la sección visible
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    const link = links.querySelector(`a[href="#${e.target.id}"]`);
    if (link && !link.classList.contains('pill')) link.classList.toggle('active', e.isIntersecting);
  });
}, { rootMargin: '-40% 0px -55% 0px' });
document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));

// Contadores animados. El valor final ya está en el HTML,
// así que sin JS (o con "reducir movimiento") se ve el número completo.
function formatCount(el, value) {
  const dec = Number(el.dataset.decimals || 0);
  el.textContent = (el.dataset.prefix || '') + value.toFixed(dec) + (el.dataset.suffix || '');
}
function runCount(el) {
  const target = Number(el.dataset.count);
  const duration = 1400;
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min((now - start) / duration, 1);
    formatCount(el, target * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(tick);
    else formatCount(el, target);
  };
  formatCount(el, 0);
  requestAnimationFrame(tick);
}

if (!reduceMotion) {
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        runCount(e.target);
        countObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach((c) => countObs.observe(c));

  // Aparición al hacer scroll. El estado oculto lo pone JS: si el script falla, el contenido se ve igual.
  const items = document.querySelectorAll('.case, .step, .diagram, .stat, .skill, .tl-item, .cert, .end');
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add('revealed');
      reveal.unobserve(el);
      // Libera los estilos en línea para que funcionen los efectos hover del CSS
      setTimeout(() => {
        el.classList.remove('revealed');
        el.style.opacity = '';
        el.style.transform = '';
        el.style.transition = '';
      }, 700);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  items.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(22px)';
    el.style.transition = 'opacity .55s ease, transform .55s ease';
    reveal.observe(el);
  });
  const s = document.createElement('style');
  s.textContent = '.revealed { opacity: 1 !important; transform: none !important; }';
  document.head.appendChild(s);
}
