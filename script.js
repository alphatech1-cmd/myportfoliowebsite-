
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

document.addEventListener('DOMContentLoaded', () => {
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const navToggle = $('#navToggle');
  const navMenu = $('#navMenu');
  navToggle?.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    navMenu.classList.toggle('show');
  });


  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-wrap') && navMenu && navMenu.classList.contains('show')) {
      navMenu.classList.remove('show');
      navToggle?.setAttribute('aria-expanded','false');
    }
  });

  $$('[data-link], .nav-links a').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (!target) return;
      navMenu.classList.remove('show');
      navToggle?.setAttribute('aria-expanded','false');

      const nav = document.querySelector('.nav-wrap');
      const navHeight = nav ? nav.offsetHeight + 8 : 80;
      const top = window.scrollY + target.getBoundingClientRect().top - navHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
  const themeToggle = $('#themeToggle');
  const body = document.body;
  const stored = localStorage.getItem('theme');
  if (stored) {
    body.classList.toggle('theme-light', stored === 'light');
    body.classList.toggle('theme-dark', stored !== 'light');
  } else {
    // default to dark
    body.classList.add('theme-dark');
  }

  const setThemeIcon = () => {
    const icon = themeToggle?.querySelector('i');
    if (!icon) return;
    icon.className = body.classList.contains('theme-light') ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  };
  setThemeIcon();

  themeToggle?.addEventListener('click', () => {
    const light = body.classList.toggle('theme-light');
    body.classList.toggle('theme-dark', !light);
    localStorage.setItem('theme', light ? 'light' : 'dark');
    setThemeIcon();
  });

  const revealEls = $$('.animate-up');
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const children = Array.from(el.children).filter(n => n.nodeType === 1);
        if (children.length > 2) {
          children.forEach((child, i) => {
            setTimeout(() => child.classList && child.classList.add('visible'), i * 80);
          });
        }
        el.classList.add('visible');
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => revealObserver.observe(el));

  const skillCards = $$('.skill-card');
  const skillObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const card = entry.target;
        const pct = parseInt(card.getAttribute('data-skill-percent') || '0', 10);
        const fill = card.querySelector('.bar-fill');
        if (fill) {
          fill.style.width = pct + '%';
        }
        obs.unobserve(card);
      }
    });
  }, { threshold: 0.25 });
  skillCards.forEach(c => skillObserver.observe(c));

  const parallaxCard = document.querySelector('[data-parallax]');
  if (parallaxCard) {
    const handleMouse = (e) => {
      const rect = parallaxCard.getBoundingClientRect();
      const cx = rect.left + rect.width/2;
      const cy = rect.top + rect.height/2;
      const dx = (e.clientX - cx) / rect.width;
      const dy = (e.clientY - cy) / rect.height;
      const rx = (dy * 6).toFixed(2);
      const ry = (dx * -10).toFixed(2);
      parallaxCard.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
    };

    const resetParallax = () => parallaxCard.style.transform = 'none';

    if (window.matchMedia('(pointer:fine)').matches) {
      window.addEventListener('mousemove', handleMouse);
      parallaxCard.addEventListener('mouseleave', resetParallax);
      parallaxCard.addEventListener('mouseenter', (e) => { parallaxCard.style.transition = 'transform 250ms cubic-bezier(.2,.9,.2,1)'; });
    }

    window.addEventListener('scroll', () => {
      const rect = parallaxCard.getBoundingClientRect();
      const offset = Math.max(-100, Math.min(100, (window.innerHeight/2 - rect.top) / 14));
      parallaxCard.style.transform = `translateY(${offset}px)`;
    }, { passive: true });
  }

  $$('.tilt').forEach(card => {
    if (!window.matchMedia('(pointer:fine)').matches) return; 
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rx = ( (y - 0.5) * 8 ).toFixed(2);
      const ry = ( (x - 0.5) * -10 ).toFixed(2);
      card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(10px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 260ms cubic-bezier(.2,.9,.2,1)';
    });
  });

  const form = $('#contactForm');
  const feedback = $('#formFeedback');
  const errs = { name: $('#error-name'), email: $('#error-email'), message: $('#error-message') };

  if (form) {
    const validate = () => {
      let ok = true;
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const msg = form.message.value.trim();

      if (name.length < 2) { errs.name.textContent = 'Please enter your name.'; ok = false; } else errs.name.textContent = '';
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!re.test(email)) { errs.email.textContent = 'Please enter a valid email.'; ok = false; } else errs.email.textContent = '';
      if (msg.length < 10) { errs.message.textContent = 'Message must be at least 10 characters.'; ok = false; } else errs.message.textContent = '';

      return ok;
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      feedback.textContent = '';
      if (!validate()) {
        feedback.textContent = 'Please fix the errors highlighted above.';
        return;
      }
      feedback.textContent = 'Sending...';
    
      setTimeout(() => {
        feedback.textContent = 'Thanks — your message was sent!';
        form.reset();
        setTimeout(() => feedback.textContent = '', 3500);
      }, 900);
    });

    form.addEventListener('input', () => {
      feedback.textContent = '';
    });
  }

  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $$('.animate-up').forEach(e => { e.style.transition = 'none'; e.classList.add('visible'); });
    $$('.bar-fill').forEach(b => { b.style.transition = 'none'; b.style.width = b.closest('.skill-card')?.getAttribute('data-skill-percent') + '%' || '0%'; });
    $$('.tilt').forEach(t => t.removeEventListener);
  }
});