(function () {
  // Scroll-reveal via IntersectionObserver
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Hero parallax — subtle vertical drift on scroll
  const heroImg = document.querySelector('.hero-parallax');
  if (heroImg && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let ticking = false;
    const update = () => {
      const y = Math.min(window.scrollY, 800) * 0.25;
      heroImg.style.setProperty('--parallax-y', y + 'px');
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
  }

  // Mobile menu drawer
  const menu = document.getElementById('mobileMenu');
  const openBtn = document.getElementById('mobileMenuToggle');
  const closeBtn = document.getElementById('mobileMenuClose');
  const closeMenu = () => menu && menu.classList.remove('open');
  openBtn && openBtn.addEventListener('click', () => menu.classList.add('open'));
  closeBtn && closeBtn.addEventListener('click', closeMenu);
  menu && menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));

  // Workshop carousel arrows (only present on home page)
  const track = document.getElementById('workshopTrack');
  const prev = document.getElementById('workshopPrev');
  const next = document.getElementById('workshopNext');
  const scrollByCard = (dir) => {
    if (!track) return;
    const card = track.querySelector('.workshop-card');
    const step = card ? card.getBoundingClientRect().width + 32 : track.clientWidth * 0.8;
    track.scrollBy({ left: dir * step, behavior: 'smooth' });
  };
  prev && prev.addEventListener('click', () => scrollByCard(-1));
  next && next.addEventListener('click', () => scrollByCard(1));
  const updateCarouselArrows = () => {
    if (!track) return;
    const overflows = track.scrollWidth - track.clientWidth > 1;
    const atStart = track.scrollLeft <= 1;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    if (prev) prev.style.display = overflows && !atStart ? '' : 'none';
    if (next) next.style.display = overflows && !atEnd ? '' : 'none';
  };
  if (track) {
    updateCarouselArrows();
    track.addEventListener('scroll', updateCarouselArrows, { passive: true });
    window.addEventListener('resize', updateCarouselArrows);
  }

  // Forms — submit to Web3Forms via fetch with in-place status messages
  const wireForm = (formId, statusId, options) => {
    const form = document.getElementById(formId);
    const status = document.getElementById(statusId);
    if (!form || !status) return;
    const opts = options || {};
    const successColor = opts.successColor || '#ffffff';
    const errorColor = opts.errorColor || '#fca5a5';
    const successMessage = opts.successMessage || ((name) => `Thanks, ${name}! We'll be in touch.`);
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnLabel = submitBtn ? submitBtn.textContent : null;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = new FormData(form);
      // Bot honeypot check (Web3Forms convention)
      if ((data.get('botcheck') || '').toString()) return;
      const name = (data.get('name') || '').toString().trim();
      const email = (data.get('email') || '').toString().trim();
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!name || !emailValid) {
        status.textContent = 'Please enter a valid name and email.';
        status.style.color = errorColor;
        return;
      }
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }
      status.textContent = '';
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: data,
        });
        const json = await res.json().catch(() => ({}));
        if (res.ok && json.success) {
          status.textContent = successMessage(name);
          status.style.color = successColor;
          form.reset();
        } else {
          status.textContent = (json && json.message) || 'Something went wrong. Please try again or email us at help@anaysha.co.in.';
          status.style.color = errorColor;
        }
      } catch (err) {
        status.textContent = 'Network error. Please check your connection and try again.';
        status.style.color = errorColor;
      } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = originalBtnLabel; }
      }
    });
  };
  wireForm('newsletterForm', 'newsletterStatus', {
    successColor: '#ffffff',
    successMessage: (name) => `Welcome aboard, ${name} — watch for our seasonal field notes in your inbox.`,
  });
  wireForm('contactForm', 'contactStatus', {
    successColor: '#1a2e1d',
    successMessage: (name) => `Thank you, ${name}. Your message is on its way to the sanctuary — we usually reply within 1–2 days.`,
  });
})();
