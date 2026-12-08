/* ==========================================================================
   BARBERSHOP KEMPTEN — MAIN JAVASCRIPT
   Vanilla ES6, no dependencies, GitHub Pages ready
   ========================================================================== */

(() => {
  'use strict';

  /* ==========================================================================
     DOM REFERENCES
     ========================================================================== */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const nav = $('#nav');
  const navToggle = $('#navToggle');
  const navMenu = $('#navMenu');
  const heroTitleLines = $$('.hero__title-line span');
  const bookingForm = $('#bookingForm');
  const formSuccess = $('#formSuccess');
  const formError = $('#formError');
  const backToTop = $('#backToTop');
  const pageLoader = $('#pageLoader');
  const currentYearEl = $('#currentYear');

  /* ==========================================================================
     UTILITIES
     ========================================================================== */
  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const throttle = (fn, limit = 100) => {
    let inThrottle;
    return (...args) => {
      if (!inThrottle) {
        fn.apply(this, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  };

  const setHidden = (el, hidden) => {
    if (!el) return;
    el.hidden = hidden;
    el.setAttribute('aria-hidden', hidden);
  };

  /* ==========================================================================
     PAGE LOADER
     ========================================================================== */
  const hideLoader = () => {
    if (pageLoader) {
      pageLoader.classList.add('page-loader--hidden');
      setTimeout(() => setHidden(pageLoader, true), 500);
    }
  };

  if (document.readyState === 'complete') {
    hideLoader();
  } else {
    window.addEventListener('load', hideLoader);
    // Fallback: hide after 3s max
    setTimeout(hideLoader, 3000);
  }

  /* ==========================================================================
     HERO TITLE ANIMATION (on load)
     ========================================================================== */
  const animateHeroTitle = () => {
    if (prefersReducedMotion()) {
      heroTitleLines.forEach((el) => (el.style.transform = 'none'));
      return;
    }
    heroTitleLines.forEach((line, i) => {
      line.style.transitionDelay = `${300 + i * 150}ms`;
      line.style.transform = 'translateY(0)';
      line.style.opacity = '1';
    });
  };

  // Start hero animation after loader
  setTimeout(animateHeroTitle, 600);

  /* ==========================================================================
     MOBILE NAVIGATION TOGGLE
     ========================================================================== */
  const closeMobileNav = () => {
    navMenu?.classList.remove('nav__menu--open');
    navToggle?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  const openMobileNav = () => {
    navMenu?.classList.add('nav__menu--open');
    navToggle?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  navToggle?.addEventListener('click', () => {
    const isOpen = navMenu?.classList.contains('nav__menu--open');
    isOpen ? closeMobileNav() : openMobileNav();
  });

  // Close on link click
  $$('.nav__link', navMenu).forEach((link) =>
    link.addEventListener('click', closeMobileNav)
  );

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobileNav();
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (
      navMenu?.classList.contains('nav__menu--open') &&
      !navMenu.contains(e.target) &&
      !navToggle.contains(e.target)
    ) {
      closeMobileNav();
    }
  });

  /* ==========================================================================
     NAV SCROLL STATE
     ========================================================================== */
  const handleNavScroll = throttle(() => {
    if (!nav) return;
    const scrolled = window.scrollY > 50;
    nav.classList.toggle('nav--scrolled', scrolled);
  }, 50);

  window.addEventListener('scroll', handleNavScroll, { passive: true });

  /* ==========================================================================
     SCROLL REVEAL (IntersectionObserver)
     ========================================================================== */
  const initScrollReveal = () => {
    if (prefersReducedMotion()) {
      $$('.reveal').forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -10% 0px',
        threshold: 0.1,
      }
    );

    $$('.reveal').forEach((el) => observer.observe(el));
  };

  initScrollReveal();

  /* ==========================================================================
     BACK TO TOP BUTTON
     ========================================================================== */
  const handleBackToTop = throttle(() => {
    if (!backToTop) return;
    const visible = window.scrollY > 400;
    backToTop.classList.toggle('back-to-top--visible', visible);
    backToTop.hidden = !visible;
  }, 100);

  window.addEventListener('scroll', handleBackToTop, { passive: true });

  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  });

  /* ==========================================================================
     BOOKING FORM HANDLING
     ========================================================================== */
  const showFormMessage = (success) => {
    setHidden(formSuccess, !success);
    setHidden(formError, success);
    bookingForm?.reset();
  };

  const validateForm = (form) => {
    const requiredFields = form.querySelectorAll('[required]');
    let valid = true;
    requiredFields.forEach((field) => {
      if (!field.value.trim()) {
        field.setAttribute('aria-invalid', 'true');
        valid = false;
      } else {
        field.removeAttribute('aria-invalid');
      }
    });
    return valid;
  };

  bookingForm?.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateForm(bookingForm)) {
      showFormMessage(false);
      formError.textContent = 'Bitte füllen Sie alle Pflichtfelder aus.';
      return;
    }

    const submitBtn = bookingForm.querySelector('.form-submit');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Wird gesendet...';
    setHidden(formSuccess, true);
    setHidden(formError, true);

    // Simulate API call (replace with real endpoint)
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Demo: always succeed
    showFormMessage(true);
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;

    // In production, replace with:
    /*
    try {
      const formData = new FormData(bookingForm);
      const response = await fetch('YOUR_FORM_ENDPOINT', {
        method: 'POST',
        body: formData,
        headers: { 'Accept': 'application/json' }
      });
      if (response.ok) showFormMessage(true);
      else throw new Error('Submit failed');
    } catch {
      showFormMessage(false);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
    */
  });

  /* ==========================================================================
     SMOOTH SCROLL FOR ANCHOR LINKS
     ========================================================================== */
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = $(targetId);
      if (target) {
        e.preventDefault();
        const offset = nav?.offsetHeight || 80;
        const targetPos = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({
          top: targetPos,
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
        target.focus({ preventScroll: true });
      }
    });
  });

  /* ==========================================================================
     LAZY LOAD IMAGES (native loading="lazy" fallback)
     ========================================================================== */
  if ('loading' in HTMLImageElement.prototype) {
    // Native lazy loading supported
  } else {
    // Fallback for old browsers
    const lazyImages = $$('img[loading="lazy"]');
    const lazyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src || img.src;
          img.removeAttribute('loading');
          lazyObserver.unobserve(img);
        }
      });
    });
    lazyImages.forEach((img) => lazyObserver.observe(img));
  }

  /* ==========================================================================
     GALLERY ITEM KEYBOARD ACCESSIBILITY
     ========================================================================== */
  $$('.gallery__item').forEach((item) => {
    item.setAttribute('tabindex', '0');
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        item.click();
      }
    });
  });

  /* ==========================================================================
     SET CURRENT YEAR IN FOOTER (if element exists)
     ========================================================================== */
  if (currentYearEl) {
    currentYearEl.textContent = new Date().getFullYear();
  }

  /* ==========================================================================
     CONSOLE EASTER EGG
     ========================================================================== */
  console.log(
    '%c🪒 Barbershop Kempten',
    'font-size: 20px; color: #c9a84c; font-weight: bold;'
  );
  console.log(
    '%cPremium Handwerk seit 2015 — Entwickelt mit ❤️ für das Handwerk',
    'color: #a8a094;'
  );
})();