/* ══════════════════════════════════════════
   BERTONI BARBEARIA — Main JavaScript
   ══════════════════════════════════════════ */

'use strict';

/* ─── NAVBAR SCROLL ─── */
(function () {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  const allLinks  = navLinks.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    const open = hamburger.classList.toggle('open');
    navLinks.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  allLinks.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
})();

/* ─── ACTIVE NAV ON SCROLL ─── */
(function () {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.toggle(
            'active',
            link.getAttribute('href') === '#' + entry.target.id
          );
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => observer.observe(s));
})();

/* ─── SCROLL ANIMATIONS ─── */
(function () {
  const targets = document.querySelectorAll(
    '.about-img-col, .about-text-col, .service-card, ' +
    '.gallery-item, .booking-card, .contact-card, ' +
    '.contact-map-wrap, .section-header'
  );

  targets.forEach(el => el.setAttribute('data-animate', ''));

  const io = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('animated');
        }, delay);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  /* Stagger cards */
  document.querySelectorAll('.services-grid .service-card').forEach((el, i) => {
    el.dataset.delay = i * 80;
  });
  document.querySelectorAll('.gallery-item').forEach((el, i) => {
    el.dataset.delay = (i % 4) * 80;
  });

  targets.forEach(el => io.observe(el));
})();

/* ─── LIGHTBOX ─── */
(function () {
  const items     = document.querySelectorAll('.gallery-item');
  const lightbox  = document.getElementById('lightbox');
  const lbImg     = document.getElementById('lbImg');
  const lbCounter = document.getElementById('lbCounter');
  const lbClose   = document.getElementById('lbClose');
  const lbPrev    = document.getElementById('lbPrev');
  const lbNext    = document.getElementById('lbNext');
  const backdrop  = document.getElementById('lbBackdrop');

  let current = 0;
  const images = Array.from(items).map(el => ({
    src: el.querySelector('img').src,
    alt: el.querySelector('img').alt,
  }));

  function open(index) {
    current = ((index % images.length) + images.length) % images.length;
    lbImg.src = images[current].src;
    lbImg.alt = images[current].alt;
    lbCounter.textContent = `${current + 1} / ${images.length}`;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    lbImg.src = '';
  }

  function prev() { open(current - 1); }
  function next() { open(current + 1); }

  items.forEach((item, i) => item.addEventListener('click', () => open(i)));
  lbClose.addEventListener('click', close);
  backdrop.addEventListener('click', close);
  lbPrev.addEventListener('click', prev);
  lbNext.addEventListener('click', next);

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')     close();
    if (e.key === 'ArrowLeft')  prev();
    if (e.key === 'ArrowRight') next();
  });

  /* Touch swipe */
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
  });
})();

/* ─── BOOKING FORM ─── */
(function () {
  const form    = document.getElementById('bookingForm');
  const pills   = document.querySelectorAll('.pill');
  const slots   = document.querySelectorAll('.time-slot');
  const selSvc  = document.getElementById('selectedService');
  const selTime = document.getElementById('selectedTime');
  const summary = document.getElementById('bookingSummary');
  const bsBody  = document.getElementById('bsBody');
  const dateIn  = document.getElementById('bookingDate');

  /* Set min date to today */
  const today = new Date();
  const yyyy  = today.getFullYear();
  const mm    = String(today.getMonth() + 1).padStart(2, '0');
  const dd    = String(today.getDate()).padStart(2, '0');
  dateIn.min  = `${yyyy}-${mm}-${dd}`;

  /* Disable Sundays */
  dateIn.addEventListener('input', () => {
    const d = new Date(dateIn.value + 'T12:00:00');
    if (d.getDay() === 0) {
      dateIn.setCustomValidity('Não atendemos aos domingos.');
      dateIn.reportValidity();
      dateIn.value = '';
    } else {
      dateIn.setCustomValidity('');
    }
    updateSummary();
  });

  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      selSvc.value = pill.dataset.val;
      updateSummary();
    });
  });

  slots.forEach(slot => {
    slot.addEventListener('click', () => {
      slots.forEach(s => s.classList.remove('active'));
      slot.classList.add('active');
      selTime.value = slot.dataset.val;
      updateSummary();
    });
  });

  function updateSummary() {
    const name    = document.getElementById('clientName').value.trim();
    const phone   = document.getElementById('clientPhone').value.trim();
    const service = selSvc.value;
    const date    = dateIn.value;
    const time    = selTime.value;

    const hasData = service || date || time;
    summary.classList.toggle('visible', !!hasData);

    if (!hasData) return;

    const fmt = date ? new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', {
      weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
    }) : '—';

    bsBody.innerHTML = [
      name    ? `<div class="bs-item"><span class="bs-label">Cliente</span><span class="bs-value">${esc(name)}</span></div>` : '',
      service ? `<div class="bs-item"><span class="bs-label">Serviço</span><span class="bs-value">${esc(service)}</span></div>` : '',
      date    ? `<div class="bs-item"><span class="bs-label">Data</span><span class="bs-value">${fmt}</span></div>` : '',
      time    ? `<div class="bs-item"><span class="bs-label">Horário</span><span class="bs-value">${esc(time)}</span></div>` : '',
      phone   ? `<div class="bs-item"><span class="bs-label">WhatsApp</span><span class="bs-value">${esc(phone)}</span></div>` : '',
    ].join('');
  }

  ['clientName', 'clientPhone'].forEach(id => {
    document.getElementById(id).addEventListener('input', updateSummary);
  });

  form.addEventListener('submit', e => {
    e.preventDefault();

    const name    = document.getElementById('clientName').value.trim();
    const phone   = document.getElementById('clientPhone').value.trim();
    const service = selSvc.value;
    const date    = dateIn.value;
    const time    = selTime.value;

    if (!name)    { shake(document.getElementById('clientName')); return; }
    if (!phone)   { shake(document.getElementById('clientPhone')); return; }
    if (!service) { shake(document.getElementById('servicePills')); return; }
    if (!date)    { shake(dateIn); return; }
    if (!time)    { shake(document.getElementById('timeGrid')); return; }

    const fmt = new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', {
      weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
    });

    const msg =
      `Olá! Gostaria de agendar um horário na Bertoni Barbearia.\n\n` +
      `👤 *Nome:* ${name}\n` +
      `✂️ *Serviço:* ${service}\n` +
      `📅 *Data:* ${fmt}\n` +
      `🕐 *Horário:* ${time}\n` +
      `📱 *WhatsApp:* ${phone}\n\n` +
      `Aguardo confirmação!`;

    const whatsNum = '5511999999999';
    const url = `https://wa.me/${whatsNum}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  function shake(el) {
    el.classList.add('shake');
    el.addEventListener('animationend', () => el.classList.remove('shake'), { once: true });
  }

  function esc(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
})();

/* ─── SMOOTH SCROLL for anchor links ─── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = document.getElementById('navbar').offsetHeight;
    const top    = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ─── PHONE MASK ─── */
(function () {
  const phone = document.getElementById('clientPhone');
  phone.addEventListener('input', () => {
    let v = phone.value.replace(/\D/g, '').substring(0, 11);
    if (v.length > 6) v = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
    else if (v.length > 2) v = `(${v.slice(0,2)}) ${v.slice(2)}`;
    phone.value = v;
  });
})();

/* ─── CSS Shake animation ─── */
(function () {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%,100% { transform: translateX(0); }
      20%      { transform: translateX(-6px); }
      40%      { transform: translateX(6px); }
      60%      { transform: translateX(-4px); }
      80%      { transform: translateX(4px); }
    }
    .shake { animation: shake .4s ease; outline: 1px solid #c9a03b; border-radius: 6px; }
  `;
  document.head.appendChild(style);
})();
