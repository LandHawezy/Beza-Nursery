/* ============================================================
   BEZA NURSERY – MAIN JAVASCRIPT (Multi-Page)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // 1. LOADER
  // ============================================================
  const loader = document.getElementById('loader');
  if (loader) {
    window.addEventListener('load', () => {
      setTimeout(() => loader.classList.add('hidden'), 600);
    });
    setTimeout(() => loader.classList.add('hidden'), 2000);
  }


  // ============================================================
  // 2. NAVBAR – scroll state + hamburger
  // ============================================================
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  function updateNavbar() {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', updateNavbar, { passive: true });
  updateNavbar();

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  // Close menu on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Highlight active nav link based on current page
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });


  // ============================================================
  // 3. SCROLL REVEAL
  // ============================================================
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => revealObs.observe(el));


  // ============================================================
  // 4. GALLERY FILTERS + LIGHTBOX (gallery.html only)
  // ============================================================
  const filterBtns   = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  if (filterBtns.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        galleryItems.forEach(item => {
          const match = filter === 'all' || item.dataset.category === filter;
          item.classList.toggle('hidden', !match);
          if (match) item.classList.add('show');
        });
      });
    });
  }

  // Lightbox
  const lightbox        = document.getElementById('lightbox');
  const lightboxImg     = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose   = document.getElementById('lightboxClose');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxPrev    = document.getElementById('lightboxPrev');
  const lightboxNext    = document.getElementById('lightboxNext');

  if (lightbox) {
    let currentIdx = 0;
    let visibleItems = [];

    function openLightbox(idx) {
      visibleItems = [...galleryItems].filter(i => !i.classList.contains('hidden'));
      currentIdx = idx;
      showLightboxItem(currentIdx);
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function showLightboxItem(idx) {
      const item = visibleItems[idx];
      const img  = item.querySelector('img');
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = item.querySelector('.gallery-label').textContent;
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    }

    galleryItems.forEach((item) => {
      item.addEventListener('click', () => {
        const visible = [...galleryItems].filter(x => !x.classList.contains('hidden'));
        const idx = visible.indexOf(item);
        openLightbox(idx);
      });
    });

    lightboxClose.addEventListener('click', closeLightbox);
    lightboxBackdrop.addEventListener('click', closeLightbox);

    lightboxPrev.addEventListener('click', () => {
      currentIdx = (currentIdx - 1 + visibleItems.length) % visibleItems.length;
      showLightboxItem(currentIdx);
    });
    lightboxNext.addEventListener('click', () => {
      currentIdx = (currentIdx + 1) % visibleItems.length;
      showLightboxItem(currentIdx);
    });

    document.addEventListener('keydown', e => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') lightboxPrev.click();
      if (e.key === 'ArrowRight') lightboxNext.click();
    });
  }


  // ============================================================
  // 5. TESTIMONIALS SLIDER (testimonials.html only)
  // ============================================================
  const track    = document.getElementById('testimonialsTrack');
  const dotsWrap = document.getElementById('trackDots');
  const prevBtn  = document.getElementById('trackPrev');
  const nextBtn  = document.getElementById('trackNext');

  if (track) {
    const cards = track.querySelectorAll('.testimonial-card');
    let perView = getPerView();
    let totalSlides = Math.ceil(cards.length / perView);
    let currentSlide = 0;

    function getPerView() {
      return window.innerWidth < 768 ? 1 : window.innerWidth < 1024 ? 2 : 3;
    }

    function buildDots() {
      dotsWrap.innerHTML = '';
      for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('button');
        dot.classList.add('track-dot');
        if (i === 0) dot.classList.add('active');
        dot.setAttribute('aria-label', `Slide ${i + 1}`);
        dot.addEventListener('click', () => goToSlide(i));
        dotsWrap.appendChild(dot);
      }
    }

    function goToSlide(idx) {
      currentSlide = Math.max(0, Math.min(idx, totalSlides - 1));
      const cardWidth = cards[0].offsetWidth + 24;
      track.style.transform = `translateX(-${currentSlide * cardWidth * perView}px)`;
      dotsWrap.querySelectorAll('.track-dot').forEach((d, i) =>
        d.classList.toggle('active', i === currentSlide)
      );
    }

    prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
    nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));

    buildDots();

    let autoplay = setInterval(() => goToSlide((currentSlide + 1) % totalSlides), 4500);
    track.addEventListener('mouseenter', () => clearInterval(autoplay));
    track.addEventListener('mouseleave', () => {
      autoplay = setInterval(() => goToSlide((currentSlide + 1) % totalSlides), 4500);
    });

    window.addEventListener('resize', () => {
      const newPer = getPerView();
      if (newPer !== perView) {
        perView = newPer;
        totalSlides = Math.ceil(cards.length / perView);
        currentSlide = 0;
        buildDots();
        goToSlide(0);
      }
    });
  }


  // ============================================================
  // 6. CONTACT FORM (contact.html only)
  // ============================================================
  const form       = document.getElementById('contactForm');
  const successMsg = document.getElementById('formSuccess');
  const submitBtn  = document.getElementById('submitBtn');

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      submitBtn.disabled = true;
      submitBtn.querySelector('span').textContent = 'Sending…';

      setTimeout(() => {
        form.reset();
        successMsg.classList.add('show');
        submitBtn.disabled = false;
        submitBtn.querySelector('span').textContent = 'Send Message';
        setTimeout(() => successMsg.classList.remove('show'), 5000);
      }, 1400);
    });
  }


  // ============================================================
  // 7. BACK TO TOP
  // ============================================================
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      backToTop.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }


  // ============================================================
  // 8. PARALLAX on Hero image (index.html only)
  // ============================================================
  const heroImg = document.querySelector('.hero-img');
  if (heroImg) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y < window.innerHeight) {
        heroImg.style.transform = `translateY(${y * 0.3}px)`;
      }
    }, { passive: true });
  }

});
