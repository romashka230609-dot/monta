/**
 * MONTA STREETWEAR — script.js
 * Premium Streetwear Landing Page
 * Interactive JavaScript Module
 */

'use strict';

/* =============================================
   1. DOM READY INITIALIZER
   ============================================= */
document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initBurgerMenu();
  initSmoothScroll();
  initRevealAnimations();
  initStatCounters();
  initFAQ();
  initContactForm();
  initScrollTop();
  initProductCards();
  initTickerPause();
});

/* =============================================
   2. HEADER — Scroll-triggered styles
   ============================================= */
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  let lastScroll = 0;

  const handleScroll = () => {
    const currentScroll = window.scrollY;

    // Add scrolled class after 60px
    if (currentScroll > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    lastScroll = currentScroll;
  };

  // Throttle scroll handler for performance
  window.addEventListener('scroll', throttle(handleScroll, 16), { passive: true });
  handleScroll(); // Run once on load
}

/* =============================================
   3. BURGER MENU
   ============================================= */
function initBurgerMenu() {
  const burger  = document.getElementById('burger');
  const navMenu = document.getElementById('navMenu');
  if (!burger || !navMenu) return;

  const navLinks = navMenu.querySelectorAll('.nav__link');

  const toggleMenu = () => {
    const isOpen = navMenu.classList.toggle('open');
    burger.classList.toggle('active', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
    burger.setAttribute('aria-expanded', isOpen);
  };

  const closeMenu = () => {
    navMenu.classList.remove('open');
    burger.classList.remove('active');
    document.body.style.overflow = '';
    burger.setAttribute('aria-expanded', 'false');
  };

  burger.addEventListener('click', toggleMenu);

  // Close on link click
  navLinks.forEach(link => link.addEventListener('click', closeMenu));

  // Close on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!burger.contains(e.target) && !navMenu.contains(e.target)) {
      closeMenu();
    }
  });
}

/* =============================================
   4. SMOOTH SCROLL — Internal anchor links
   ============================================= */
function initSmoothScroll() {
  const NAV_HEIGHT = 72; // Match --nav-h in CSS

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (href === '#') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const targetY = target.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  });
}

/* =============================================
   5. REVEAL ANIMATIONS — IntersectionObserver
   ============================================= */
function initRevealAnimations() {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  const options = {
    root:       null,
    rootMargin: '0px 0px -80px 0px',
    threshold:  0.1,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // Animate once
      }
    });
  }, options);

  revealEls.forEach(el => observer.observe(el));
}

/* =============================================
   6. STATISTICS COUNTERS
   ============================================= */
function initStatCounters() {
  const statNumbers = document.querySelectorAll('.stat-item__num[data-target]');
  if (!statNumbers.length) return;

  const formatNumber = (num) => {
    // Format large numbers with spaces: 10000 → 10 000
    return num.toLocaleString('ru-RU');
  };

  const animateCounter = (el, target, duration = 2000) => {
    const start = performance.now();
    const startVal = 0;

    const update = (currentTime) => {
      const elapsed = currentTime - start;
      const progress = Math.min(elapsed / duration, 1);

      // Easing: ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (target - startVal) * eased);

      el.textContent = formatNumber(current);

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = formatNumber(target);
      }
    };

    requestAnimationFrame(update);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el     = entry.target;
        const target = parseInt(el.dataset.target, 10);
        animateCounter(el, target);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.3 });

  statNumbers.forEach(el => observer.observe(el));
}

/* =============================================
   7. FAQ ACCORDION
   ============================================= */
function initFAQ() {
  const faqItems = document.querySelectorAll('.faq__item');
  if (!faqItems.length) return;

  faqItems.forEach(item => {
    const question = item.querySelector('.faq__question');
    const answer   = item.querySelector('.faq__answer');
    if (!question || !answer) return;

    question.addEventListener('click', () => {
      const isExpanded = question.getAttribute('aria-expanded') === 'true';

      // Close all other items
      faqItems.forEach(otherItem => {
        const otherQ = otherItem.querySelector('.faq__question');
        const otherA = otherItem.querySelector('.faq__answer');
        if (otherQ && otherA && otherItem !== item) {
          otherQ.setAttribute('aria-expanded', 'false');
          otherA.classList.remove('open');
        }
      });

      // Toggle current item
      question.setAttribute('aria-expanded', String(!isExpanded));
      answer.classList.toggle('open', !isExpanded);
    });
  });
}

/* =============================================
   8. CONTACT FORM
   ============================================= */
function initContactForm() {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('[type="submit"]');
    const originalText = submitBtn.innerHTML;

    // Validate required fields
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach(field => {
      field.style.borderBottomColor = '';
      if (!field.value.trim()) {
        field.style.borderBottomColor = '#e53e3e';
        isValid = false;
      }
    });

    if (!isValid) {
      shakeElement(form);
      return;
    }

    // Simulate sending
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation: spin 1s linear infinite">
        <circle cx="12" cy="12" r="10" stroke-dasharray="31" stroke-dashoffset="31" stroke-linecap="round" style="animation: dash 1s ease infinite"/>
      </svg>
      Отправляем...
    `;

    await sleep(1600); // Simulated network delay

    // Show success
    form.reset();
    submitBtn.style.display = 'none';
    if (success) {
      success.hidden = false;
      success.removeAttribute('hidden');
    }
  });
}

/* =============================================
   9. SCROLL-TO-TOP BUTTON
   ============================================= */
function initScrollTop() {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;

  const toggleVisibility = () => {
    if (window.scrollY > 500) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  };

  window.addEventListener('scroll', throttle(toggleVisibility, 100), { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* =============================================
   10. PRODUCT CARDS — Color dot selection & cart
   ============================================= */
function initProductCards() {
  // Color dot selection
  document.querySelectorAll('.product-card__colors').forEach(container => {
    const dots = container.querySelectorAll('.color-dot');
    dots.forEach(dot => {
      dot.addEventListener('click', () => {
        dots.forEach(d => d.style.outline = 'none');
        dot.style.outline = '2px solid #c8f135';
        dot.style.outlineOffset = '2px';
      });
    });
  });

  // Cart simulation
  let cartCount = 0;
  const cartCountEl = document.querySelector('.nav__cart-count');

  document.querySelectorAll('.product-card__quick-add').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      cartCount++;
      if (cartCountEl) cartCountEl.textContent = cartCount;

      // Button feedback
      const original = btn.textContent;
      btn.textContent = '✓ Добавлено';
      btn.style.background = '#a8cc1a';
      setTimeout(() => {
        btn.textContent = original;
        btn.style.background = '';
      }, 1500);
    });
  });

  // Cart icon notification
  const cartIcon = document.querySelector('.nav__cart');
  if (cartIcon) {
    cartIcon.addEventListener('click', () => {
      // Pulse animation on click
      cartIcon.style.transform = 'scale(1.2)';
      setTimeout(() => cartIcon.style.transform = '', 200);
    });
  }
}

/* =============================================
   11. TICKER — Pause on hover
   ============================================= */
function initTickerPause() {
  const ticker = document.querySelector('.ticker__track');
  if (!ticker) return;

  ticker.addEventListener('mouseenter', () => {
    ticker.style.animationPlayState = 'paused';
  });

  ticker.addEventListener('mouseleave', () => {
    ticker.style.animationPlayState = 'running';
  });
}

/* =============================================
   UTILITY FUNCTIONS
   ============================================= */

/**
 * Throttle a function call to a maximum frequency
 * @param {Function} fn - Function to throttle
 * @param {number} limit - Minimum ms between calls
 */
function throttle(fn, limit) {
  let lastCall = 0;
  return function(...args) {
    const now = Date.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      return fn.apply(this, args);
    }
  };
}

/**
 * Promise-based sleep
 * @param {number} ms - Milliseconds to wait
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Shake animation for form validation feedback
 * @param {HTMLElement} el - Element to shake
 */
function shakeElement(el) {
  el.style.animation = 'none';

  // Inject shake keyframes once
  if (!document.getElementById('shakeStyle')) {
    const style = document.createElement('style');
    style.id = 'shakeStyle';
    style.textContent = `
      @keyframes shake {
        0%, 100% { transform: translateX(0); }
        20%       { transform: translateX(-6px); }
        40%       { transform: translateX(6px); }
        60%       { transform: translateX(-4px); }
        80%       { transform: translateX(4px); }
      }
    `;
    document.head.appendChild(style);
  }

  el.style.animation = 'shake 0.4s ease';
  el.addEventListener('animationend', () => {
    el.style.animation = '';
  }, { once: true });
}

/* =============================================
   12. LOOKBOOK — Lightbox effect (minimal)
   ============================================= */
(function initLookbookLightbox() {
  const items = document.querySelectorAll('.lookbook__item');
  if (!items.length) return;

  items.forEach((item, index) => {
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-label', `Открыть Look ${String(index + 1).padStart(2, '0')}`);

    const handleOpen = () => {
      // Create overlay
      const overlay = document.createElement('div');
      overlay.style.cssText = `
        position: fixed; inset: 0; z-index: 2000;
        background: rgba(0,0,0,0.95);
        display: flex; align-items: center; justify-content: center;
        cursor: pointer;
        animation: fadeIn 0.3s ease;
      `;

      // Content — mirror the card's background
      const bg = item.querySelector('.lookbook__img');
      const bgColor = bg ? window.getComputedStyle(bg).background : '#1a1a1a';

      const card = document.createElement('div');
      card.style.cssText = `
        width: min(90vw, 720px);
        aspect-ratio: 4/5;
        background: ${bgColor};
        border-radius: 4px;
        position: relative;
        display: flex; align-items: center; justify-content: center;
        cursor: default;
      `;

      const label = document.createElement('span');
      label.style.cssText = `
        font-family: 'Bebas Neue', sans-serif;
        font-size: clamp(3rem, 10vw, 8rem);
        letter-spacing: 0.2em;
        color: transparent;
        -webkit-text-stroke: 1px rgba(200,241,53,0.25);
        user-select: none;
      `;
      label.textContent = `LOOK 0${index + 1}`;

      const closeBtn = document.createElement('button');
      closeBtn.style.cssText = `
        position: absolute; top: 1rem; right: 1rem;
        width: 40px; height: 40px;
        border: 1px solid rgba(255,255,255,0.2); border-radius: 50%;
        background: rgba(0,0,0,0.5); color: white;
        font-size: 1.2rem; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        font-family: inherit;
      `;
      closeBtn.innerHTML = '×';
      closeBtn.setAttribute('aria-label', 'Закрыть');

      card.appendChild(label);
      card.appendChild(closeBtn);
      overlay.appendChild(card);
      document.body.appendChild(overlay);
      document.body.style.overflow = 'hidden';

      const close = () => {
        overlay.style.animation = 'none';
        overlay.style.opacity = '0';
        overlay.style.transition = 'opacity 0.2s ease';
        setTimeout(() => {
          document.body.removeChild(overlay);
          document.body.style.overflow = '';
        }, 200);
      };

      overlay.addEventListener('click', e => {
        if (e.target === overlay) close();
      });
      closeBtn.addEventListener('click', close);
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape') close();
      }, { once: true });
    };

    item.addEventListener('click', handleOpen);
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleOpen();
      }
    });
  });
})();

/* =============================================
   13. ACTIVE NAV LINK — Highlight current section
   ============================================= */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav__link');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${entry.target.id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, {
    rootMargin: '-50% 0px -50% 0px',
    threshold: 0,
  });

  sections.forEach(section => observer.observe(section));
})();

/* =============================================
   14. SMOOTH REVEAL for hero elements
       (Backup if CSS animations are not enough)
   ============================================= */
(function initHeroReveal() {
  // Add active class to nav on load for visibility
  const header = document.getElementById('header');
  if (header) {
    // Ensure header is always visible
    setTimeout(() => {
      if (window.scrollY <= 60) {
        header.style.opacity = '1';
      }
    }, 100);
  }
})();