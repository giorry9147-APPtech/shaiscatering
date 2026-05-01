/* =============================================================
   Shai's Catering — main.js
   Sticky header · drawer · lightbox · scroll reveal · form
   ============================================================= */

(() => {
  'use strict';

  /* =========================================================
     1. STICKY HEADER — wisselt naar ivoor-glas bij scroll
     ========================================================= */
  const header = document.getElementById('siteHeader');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 60);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* =========================================================
     2. MOBILE NAV DRAWER
     ========================================================= */
  const navToggle      = document.getElementById('navToggle');
  const drawer         = document.getElementById('mobileDrawer');
  const drawerClose    = document.getElementById('drawerClose');
  const drawerBackdrop = document.getElementById('drawerBackdrop');

  const openDrawer = () => {
    drawer?.classList.add('is-open');
    drawerBackdrop?.classList.add('is-open');
    drawer?.setAttribute('aria-hidden', 'false');
    navToggle?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };
  const closeDrawer = () => {
    drawer?.classList.remove('is-open');
    drawerBackdrop?.classList.remove('is-open');
    drawer?.setAttribute('aria-hidden', 'true');
    navToggle?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  navToggle?.addEventListener('click', openDrawer);
  drawerClose?.addEventListener('click', closeDrawer);
  drawerBackdrop?.addEventListener('click', closeDrawer);
  drawer?.querySelectorAll('.drawer-nav a, .drawer-footer a').forEach(a =>
    a.addEventListener('click', closeDrawer)
  );

  /* =========================================================
     3. LIGHTBOX — galerij vergroten + navigeren
     ========================================================= */
  const lightbox      = document.getElementById('lightbox');
  const lightboxImg   = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev  = document.getElementById('lightboxPrev');
  const lightboxNext  = document.getElementById('lightboxNext');
  const galleryItems  = Array.from(document.querySelectorAll('.gallery-item'));

  let currentIndex = 0;

  const showLightbox = (index) => {
    if (!galleryItems.length || !lightbox || !lightboxImg) return;
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    lightboxImg.src = galleryItems[currentIndex].href;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };
  const hideLightbox = () => {
    lightbox?.classList.remove('is-open');
    lightbox?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  galleryItems.forEach((item, idx) => {
    item.addEventListener('click', e => {
      e.preventDefault();
      showLightbox(idx);
    });
  });

  lightboxClose?.addEventListener('click', hideLightbox);
  lightboxPrev?.addEventListener('click', e => { e.stopPropagation(); showLightbox(currentIndex - 1); });
  lightboxNext?.addEventListener('click', e => { e.stopPropagation(); showLightbox(currentIndex + 1); });

  lightbox?.addEventListener('click', e => {
    if (e.target === lightbox) hideLightbox();
  });

  document.addEventListener('keydown', e => {
    if (!lightbox?.classList.contains('is-open')) return;
    if (e.key === 'Escape')      hideLightbox();
    if (e.key === 'ArrowLeft')   showLightbox(currentIndex - 1);
    if (e.key === 'ArrowRight')  showLightbox(currentIndex + 1);
  });

  /* =========================================================
     4. SCROLL REVEAL — secties faden in bij scrollen
     ========================================================= */
  const revealTargets = document.querySelectorAll(
    '.section-header, .about-content, .about-images, .cuisine-card, ' +
    '.menu-card, .menu-custom, .gallery-item, .process-step, .testimonial, ' +
    '.faq-intro, .faq-item, .contact-form-wrap, .contact-info'
  );

  if ('IntersectionObserver' in window) {
    revealTargets.forEach(el => el.classList.add('reveal'));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // tiny stagger binnen één observed batch
          entry.target.style.transitionDelay = `${Math.min(i, 4) * 60}ms`;
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealTargets.forEach(el => io.observe(el));
  }

  /* =========================================================
     5. CONTACT FORM — opent mailto met ingevulde velden
        + valt elegant terug op WhatsApp als alternatief
     ========================================================= */
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const data = new FormData(form);
      const naam     = (data.get('naam')     || '').toString().trim();
      const email    = (data.get('email')    || '').toString().trim();
      const telefoon = (data.get('telefoon') || '').toString().trim();
      const datum    = (data.get('datum')    || '').toString().trim();
      const gasten   = (data.get('gasten')   || '').toString().trim();
      const menu     = (data.get('menu')     || '').toString().trim();
      const locatie  = (data.get('locatie')  || '').toString().trim();
      const bericht  = (data.get('bericht')  || '').toString().trim();

      if (!naam || !email) {
        alert('Vul minimaal uw naam en e-mailadres in.');
        return;
      }

      const subject = `Offerte aanvraag — ${naam}`;
      const body = [
        `Naam:           ${naam}`,
        `E-mail:         ${email}`,
        telefoon ? `Telefoon:       ${telefoon}` : '',
        datum    ? `Datum event:    ${datum}`    : '',
        gasten   ? `Aantal gasten:  ${gasten}`   : '',
        menu     ? `Menu interesse: ${menu}`     : '',
        locatie  ? `Locatie:        ${locatie}`  : '',
        '',
        'Bericht:',
        bericht || '(geen bericht)',
        '',
        '— Verzonden via shaiscatering.nl —'
      ].filter(Boolean).join('\n');

      // Gebruik een mailto-fallback. Vervang door echt e-mailadres zodra bekend.
      const mailto = `mailto:info@shaiscatering.nl`
        + `?subject=${encodeURIComponent(subject)}`
        + `&body=${encodeURIComponent(body)}`;

      window.location.href = mailto;
    });
  }

  /* =========================================================
     6. FOOTER — automatisch jaartal
     ========================================================= */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* =========================================================
     7. SMOOTH ANCHOR — sluit drawer bij anchor-klik header
     ========================================================= */
  document.querySelectorAll('.nav-menu a[href^="#"]').forEach(a => {
    a.addEventListener('click', () => closeDrawer());
  });

})();
