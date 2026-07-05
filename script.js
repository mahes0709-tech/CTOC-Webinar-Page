/* CTOC Webinar Landing Page */

(function () {
  'use strict';

  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav__link');
  const mobBar = document.getElementById('mobBar');
  const scrollTop = document.getElementById('scrollTop');
  const reviewsTrack = document.getElementById('reviewsTrack');
  const revPrev = document.getElementById('revPrev');
  const revNext = document.getElementById('revNext');
  const revDots = document.getElementById('revDots');
  const webinarDate = new Date('2026-07-19T18:00:00+05:30').getTime();

  /* AOS */
  if (typeof AOS !== 'undefined') {
    AOS.init({ duration: 700, once: true, offset: 50 });
  }

  /* Scroll handlers */
  window.addEventListener('scroll', function () {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 40);
    scrollTop.classList.toggle('visible', y > 400);

    if (mobBar) {
      const hero = document.getElementById('home');
      mobBar.classList.toggle('visible', y > (hero ? hero.offsetHeight - 100 : 400));
    }

    updateActiveNav();
    animateCounters();
  }, { passive: true });

  function updateActiveNav() {
    const scrollY = window.scrollY + 200;
    document.querySelectorAll('section[id]').forEach(function (sec) {
      if (scrollY >= sec.offsetTop && scrollY < sec.offsetTop + sec.offsetHeight) {
        navLinks.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === '#' + sec.id);
        });
      }
    });
  }

  /* Mobile nav */
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      const open = navMenu.classList.toggle('open');
      navToggle.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        navMenu.classList.remove('open');
        navToggle.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* Smooth scroll */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      const id = this.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  if (scrollTop) {
    scrollTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* Countdown */
  function updateCountdown() {
    const diff = webinarDate - Date.now();
    const ids = ['cd-d', 'cd-h', 'cd-m', 'cd-s'];
    const els = ids.map(function (id) { return document.getElementById(id); });
    if (!els[0]) return;

    if (diff < 0) {
      els.forEach(function (el) { el.textContent = '00'; });
      return;
    }

    els[0].textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
    els[1].textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0');
    els[2].textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    els[3].textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* Counter animation */
  let counted = false;
  function animateCounters() {
    if (counted) return;
    document.querySelectorAll('[data-count]').forEach(function (el) {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) {
        counted = true;
        const target = parseInt(el.getAttribute('data-count'), 10);
        let current = 0;
        const step = function () {
          current += Math.ceil(target / 40);
          el.textContent = (current >= target ? target : current) + '+';
          if (current < target) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    });
  }

  /* FAQ */
  document.querySelectorAll('.faq__item').forEach(function (item) {
    item.querySelector('.faq__q').addEventListener('click', function () {
      const open = item.classList.contains('open');
      document.querySelectorAll('.faq__item').forEach(function (i) {
        i.classList.remove('open');
        i.querySelector('.faq__q').setAttribute('aria-expanded', 'false');
      });
      if (!open) {
        item.classList.add('open');
        this.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* Reviews slider */
  if (reviewsTrack && revDots) {
    const slides = reviewsTrack.querySelectorAll('.review-card');
    let current = 0;
    let autoplay;

    slides.forEach(function (_, i) {
      const dot = document.createElement('button');
      dot.setAttribute('aria-label', 'Review ' + (i + 1));
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', function () { goTo(i); resetAutoplay(); });
      revDots.appendChild(dot);
    });

    const dots = revDots.querySelectorAll('button');

    function goTo(index) {
      current = index;
      if (current < 0) current = slides.length - 1;
      if (current >= slides.length) current = 0;
      reviewsTrack.style.transform = 'translateX(-' + (current * 100) + '%)';
      dots.forEach(function (d, i) { d.classList.toggle('active', i === current); });
    }

    if (revPrev) revPrev.addEventListener('click', function () { goTo(current - 1); resetAutoplay(); });
    if (revNext) revNext.addEventListener('click', function () { goTo(current + 1); resetAutoplay(); });

    function startAutoplay() { autoplay = setInterval(function () { goTo(current + 1); }, 5000); }
    function resetAutoplay() { clearInterval(autoplay); startAutoplay(); }

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) startAutoplay();

    let touchX = 0;
    reviewsTrack.addEventListener('touchstart', function (e) { touchX = e.changedTouches[0].screenX; }, { passive: true });
    reviewsTrack.addEventListener('touchend', function (e) {
      const diff = touchX - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 50) { goTo(diff > 0 ? current + 1 : current - 1); resetAutoplay(); }
    }, { passive: true });
  }

  /* Button ripple */
  document.querySelectorAll('.btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      const r = document.createElement('span');
      const size = Math.max(this.offsetWidth, this.offsetHeight);
      r.className = 'ripple';
      r.style.cssText = 'width:' + size + 'px;height:' + size + 'px;left:' +
        (e.clientX - this.getBoundingClientRect().left - size / 2) + 'px;top:' +
        (e.clientY - this.getBoundingClientRect().top - size / 2) + 'px';
      this.appendChild(r);
      r.addEventListener('animationend', function () { r.remove(); });
    });
  });

})();
