/* ============================================================
   main.js – Navigation, language switching, contact form
   ============================================================ */

'use strict';

/* ── State ─────────────────────────────────────────────── */
let currentLang = localStorage.getItem('xyz-lang') || 'pl';

/* ── DOM refs ───────────────────────────────────────────── */
const navbar      = document.getElementById('navbar');
const hamburger   = document.getElementById('hamburger');
const navMenu     = document.getElementById('navMenu');
const langBtns    = document.querySelectorAll('.lang-btn');
const navLinks    = document.querySelectorAll('.navbar__link');
const scrollLinks = document.querySelectorAll('[data-scroll]');
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');
const yearEl      = document.getElementById('currentYear');

/* ── Init ───────────────────────────────────────────────── */
function init() {
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  applyLang(currentLang);
  setupNavbar();
  setupLangSwitcher();
  setupSmoothScroll();
  setupContactForm();
  updateActiveLink();
}

/* ── Language ───────────────────────────────────────────── */
function applyLang(lang) {
  if (!translations[lang]) return;
  currentLang = lang;
  localStorage.setItem('xyz-lang', lang);

  document.documentElement.lang = lang;

  const t = translations[lang];

  /* Text nodes */
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (t[key] !== undefined) el.textContent = t[key];
  });

  /* Placeholders */
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (t[key] !== undefined) el.placeholder = t[key];
  });

  /* <title> */
  if (t['meta.title']) document.title = t['meta.title'];

  /* Active lang button */
  langBtns.forEach(btn => {
    const isActive = btn.dataset.lang === lang;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}

/* ── Navbar scroll behaviour ────────────────────────────── */
function setupNavbar() {
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
}

/* ── Hamburger ──────────────────────────────────────────── */
function toggleMenu(open) {
  hamburger.classList.toggle('open', open);
  navMenu.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
}

hamburger.addEventListener('click', () => {
  const isOpen = navMenu.classList.contains('open');
  toggleMenu(!isOpen);
});

/* Close menu on nav link click (mobile) */
navLinks.forEach(link => {
  link.addEventListener('click', () => toggleMenu(false));
});

/* Close menu when clicking outside */
document.addEventListener('click', e => {
  if (navMenu.classList.contains('open') &&
      !navbar.contains(e.target)) {
    toggleMenu(false);
  }
});

/* ── Language switcher ──────────────────────────────────── */
function setupLangSwitcher() {
  langBtns.forEach(btn => {
    btn.addEventListener('click', () => applyLang(btn.dataset.lang));
  });
}

/* ── Smooth scroll ──────────────────────────────────────── */
function setupSmoothScroll() {
  scrollLinks.forEach(link => {
    link.addEventListener('click', e => {
      const targetId = link.dataset.scroll || link.getAttribute('href')?.replace('#', '');
      if (!targetId) return;
      const target = document.getElementById(targetId);
      if (!target) return;
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--navbar-h'), 10) || 72;
      const top = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ── Active nav link on scroll ──────────────────────────── */
function updateActiveLink() {
  const sections = ['home', 'about', 'investors', 'contact'];
  const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--navbar-h'), 10) || 72;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('active', link.dataset.scroll === id);
        });
      }
    });
  }, {
    rootMargin: `-${navH}px 0px -60% 0px`,
    threshold: 0,
  });

  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });
}

/* ── Contact form ───────────────────────────────────────── */
function setupContactForm() {
  if (!contactForm) return;

  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    contactForm.querySelectorAll('[required]').forEach(field => {
      field.classList.remove('error');
      if (!field.value.trim()) {
        field.classList.add('error');
        valid = false;
      }
    });

    if (!valid) return;

    /* Simulate async submission */
    const btn = contactForm.querySelector('[type="submit"]');
    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = currentLang === 'pl' ? 'Wysyłanie…' : 'Sending…';

    setTimeout(() => {
      btn.disabled = false;
      btn.textContent = origText;
      contactForm.reset();
      if (formSuccess) {
        formSuccess.hidden = false;
        setTimeout(() => { formSuccess.hidden = true; }, 5000);
      }
    }, 1200);
  });

  /* Clear error state on input */
  contactForm.querySelectorAll('.form-input').forEach(field => {
    field.addEventListener('input', () => field.classList.remove('error'));
  });
}

/* ── Run ────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', init);
