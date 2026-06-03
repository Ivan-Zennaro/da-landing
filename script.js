// halfpast — landing page

// Header: frosted glass on scroll.
(function headerScroll() {
  const header = document.querySelector('.header');
  if (!header) return;
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

// Scroll reveal: fade+slide elements in as they enter the viewport.
(function scrollReveal() {
  const targets = document.querySelectorAll('[data-reveal]');
  if (!targets.length) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });

  targets.forEach((el) => observer.observe(el));
})();

// ---------- Google Analytics: consent banner + event tracking ----------

function track(name, params) {
  if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
}

// Consent banner.
const consentBanner = document.getElementById('consent');
if (consentBanner) {
  let stored = null;
  try { stored = localStorage.getItem('halfpast_consent'); } catch (e) {}
  if (!stored) consentBanner.hidden = false;

  consentBanner.querySelectorAll('[data-consent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = btn.getAttribute('data-consent');
      try { localStorage.setItem('halfpast_consent', choice); } catch (e) {}
      if (typeof window.gtag === 'function') {
        const value = choice === 'granted' ? 'granted' : 'denied';
        window.gtag('consent', 'update', {
          ad_storage: value,
          ad_user_data: value,
          ad_personalization: value,
          analytics_storage: value
        });
      }
      consentBanner.hidden = true;
    });
  });
}

// CTA click tracking.
function sectionOf(el) {
  const section = el.closest('section');
  if (!section) return el.closest('header') ? 'header' : 'unknown';
  return section.className.split(' ').find((c) => !c.includes('--')) || 'unknown';
}

document.querySelectorAll('.hero-btn, .store-btn, .header-cta, .pivot-cta').forEach((el) => {
  if (el.classList.contains('store-btn--disabled')) return;
  el.addEventListener('click', () => {
    const label = el.querySelector('.store-btn-name')?.textContent?.trim()
                 || el.textContent?.trim() || 'cta';
    track('cta_click', {
      cta_label: label,
      cta_location: sectionOf(el),
      destination: el.getAttribute('href') || ''
    });
  });
});

// Footer email click.
document.querySelectorAll('.footer-email').forEach((el) => {
  el.addEventListener('click', () => track('email_click', { destination: el.getAttribute('href') || '' }));
});

// Scroll depth: fire at 25 / 50 / 75 / 100 once each.
(function scrollDepth() {
  const marks = [25, 50, 75, 100];
  const fired = new Set();
  let ticking = false;
  function check() {
    ticking = false;
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - window.innerHeight;
    if (scrollable <= 0) return;
    const pct = Math.round((window.scrollY / scrollable) * 100);
    marks.forEach((m) => {
      if (pct >= m && !fired.has(m)) {
        fired.add(m);
        track('scroll_depth', { percent: m });
      }
    });
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(check); ticking = true; }
  }, { passive: true });
})();
