/**
 * Hamzah theme interactions (loaded on every page via app.js).
 * - Reveal-on-scroll and number counters.
 * - Service directory: audience tabs, links from the hero/audience cards,
 *   and lazy loading of each category's products when it is opened.
 * - WhatsApp "request a quote" links for price-0 service products.
 */
const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

import { hzQuoteUrl, hzIsQuoteProduct } from './hz-quote';

window.hzQuoteUrl = hzQuoteUrl;
window.hzIsQuoteProduct = hzIsQuoteProduct;

function initReveal() {
  const items = document.querySelectorAll('.hz-reveal');
  if (!items.length) return;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach((el, i) => {
    el.style.setProperty('--hz-delay', `${Math.min(i % 6, 5) * 60}ms`);
    io.observe(el);
  });
}

function initCounters() {
  const els = document.querySelectorAll('[data-hz-count]');
  if (!els.length || reduceMotion || !('IntersectionObserver' in window)) return;
  const toLatin = s => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const io = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      io.unobserve(target);
      const raw = target.dataset.hzCount;
      const m = toLatin(raw).match(/(\d+)/);
      if (!m) return;
      const end = parseInt(m[1], 10);
      const arabic = /[٠-٩]/.test(raw);
      const fmt = n => {
        const s = String(n);
        return raw.replace(/[0-9٠-٩]+/, arabic ? s.replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : s);
      };
      const t0 = performance.now(), dur = 900;
      const step = now => {
        const p = Math.min(1, (now - t0) / dur);
        target.textContent = fmt(Math.round(end * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  els.forEach(el => io.observe(el));
}

function loadCategory(details) {
  const body = details.querySelector('[data-hz-source]');
  if (!body || body.dataset.loaded) return;
  body.dataset.loaded = '1';
  const list = document.createElement('salla-products-list');
  list.setAttribute('source', 'categories');
  list.setAttribute('source-value', `[${body.dataset.hzSource}]`);
  list.setAttribute('limit', '24');
  body.appendChild(list);
}

function showAudience(dir, aud) {
  dir.querySelectorAll('[data-hz-tab]').forEach(btn => {
    const on = btn.dataset.hzTab === aud;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  dir.querySelectorAll('[data-hz-panel]').forEach(p => {
    const on = p.dataset.hzPanel === aud;
    p.classList.toggle('is-active', on);
    if (on) {
      p.querySelectorAll('.hz-reveal').forEach(el => el.classList.add('is-in'));
      const open = p.querySelector('details[open]') || p.querySelector('details');
      if (open) { open.open = true; loadCategory(open); }
    }
  });
}

function initDirectory() {
  const dir = document.getElementById('hz-dir');
  if (!dir) return;
  dir.querySelectorAll('details[data-hz-cat]').forEach(d => {
    if (d.open) loadCategory(d);
    d.addEventListener('toggle', () => d.open && loadCategory(d));
  });
  dir.querySelectorAll('[data-hz-tab]').forEach(btn =>
    btn.addEventListener('click', () => showAudience(dir, btn.dataset.hzTab)));

  document.querySelectorAll('a[data-hz-aud]').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (href !== '#hz-dir') return;
    a.addEventListener('click', e => {
      e.preventDefault();
      showAudience(dir, a.dataset.hzAud);
      dir.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });
  });
}

function init() {
  initReveal();
  initCounters();
  initDirectory();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
