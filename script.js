/* ==========================================================================
   ROYALE CAFTAN
   Script principal
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initTypewriter();
  initReviewToggles();
  initCollectionsCarousel();
  initGallerySlider();
  initInstagramVideos();
  initScrollReveal();
  document.getElementById('current-year').textContent = new Date().getFullYear();
});

/* ==========================================================================
   1. MENU MOBILE
   ========================================================================== */

function initMobileNav() {
  const burger = document.getElementById('burger');
  const nav = document.getElementById('main-nav');

  if (!burger || !nav) return;

  burger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(isOpen));
    burger.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
  });

  // Ferme le menu quand on clique sur un lien
  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ==========================================================================
   2. TYPEWRITER (modifie la liste WORDS)
   ========================================================================== */
const WORDS = ['mariage', 'soirée', 'henné', 'fiançailles'];

function initTypewriter() {
  const el = document.getElementById('typed');
  if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let word = 0, len = WORDS[0].length, deleting = true;

  function tick() {
    len += deleting ? -1 : 1;
    el.textContent = WORDS[word].slice(0, len);
    let delay = deleting ? 55 : 110;
    if (!deleting && len === WORDS[word].length) { deleting = true; delay = 1800; }
    else if (deleting && len === 0) { deleting = false; word = (word + 1) % WORDS.length; delay = 350; }
    setTimeout(tick, delay);
  }
  setTimeout(tick, 1800);
}

/* Avis : voir plus / voir moins */
function initReviewToggles() {
  const cards = document.querySelectorAll('.review-card');
  const refresh = () => cards.forEach((card) => {
    const text = card.querySelector('.review-card__text');
    const btn = card.querySelector('.review-card__more');
    if (text.classList.contains('is-clamped')) btn.hidden = text.scrollHeight <= text.clientHeight + 1;
  });
  cards.forEach((card) => {
    const text = card.querySelector('.review-card__text');
    const btn = card.querySelector('.review-card__more');
    btn.addEventListener('click', () => {
      const open = !text.classList.toggle('is-clamped');
      btn.textContent = open ? 'Voir moins' : 'Voir plus';
      btn.setAttribute('aria-expanded', String(open));
    });
  });
  refresh();
  document.fonts?.ready.then(refresh);
  window.addEventListener('resize', refresh);
}

/* ==========================================================================
   3. CARROUSEL COLLECTIONS
   ========================================================================== */

function initCollectionsCarousel() {
  const track = document.querySelector('.carousel__track');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');

  if (!track || !prevBtn || !nextBtn) return;

  // Distance de défilement = largeur d'une carte + l'espacement (gap)
  function getScrollAmount() {
    const card = track.querySelector('.card');
    if (!card) return 300;
    const style = window.getComputedStyle(track);
    const gap = parseFloat(style.gap) || 24;
    return card.offsetWidth + gap;
  }

  // Active/désactive les flèches selon la position de défilement
  function updateArrowStates() {
    const { scrollLeft, scrollWidth, clientWidth } = track;
    const isRTL = document.documentElement.dir === 'rtl';
    const atStart = isRTL ? scrollLeft >= -60 : scrollLeft <= 5;
    const atEnd = isRTL
      ? Math.abs(scrollLeft) + clientWidth >= scrollWidth - 5
      : scrollLeft + clientWidth >= scrollWidth - 5;

    prevBtn.classList.toggle('disabled', atStart);
    nextBtn.classList.toggle('disabled', atEnd);
  }

  prevBtn.addEventListener('click', () => {
    const direction = document.documentElement.dir === 'rtl' ? 1 : -1;
    track.scrollBy({ left: direction * getScrollAmount(), behavior: 'smooth' });
  });

  nextBtn.addEventListener('click', () => {
    const direction = document.documentElement.dir === 'rtl' ? -1 : 1;
    track.scrollBy({ left: direction * getScrollAmount(), behavior: 'smooth' });
  });

  track.addEventListener('scroll', updateArrowStates, { passive: true });
  window.addEventListener('resize', updateArrowStates);

  updateArrowStates();
}

/* ==========================================================================
   5. SLIDER GALERIE
   ========================================================================== */

function initGallerySlider() {
  const track = document.getElementById('gallery-track');
  const prevBtn = document.getElementById('gallery-prev');
  const nextBtn = document.getElementById('gallery-next');

  if (!track) return;

  const slides = Array.from(track.children);
  let index = 0;

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    const isRTL = document.documentElement.dir === 'rtl';
    track.style.transform = `translateX(${isRTL ? index * 100 : -index * 100}%)`;
  }

  prevBtn?.addEventListener('click', () => goTo(index - 1));
  nextBtn?.addEventListener('click', () => goTo(index + 1));

  // Support du swipe tactile
  let startX = 0;
  track.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].clientX - startX;
    if (Math.abs(diff) > 40) {
      diff > 0 ? goTo(index - 1) : goTo(index + 1);
    }
  });
}

/* ==========================================================================
   6. LECTURE DES VIDÉOS INSTAGRAM
   ========================================================================== */

function initInstagramVideos() {
  document.querySelectorAll('.ig-card__media').forEach((card) => {
    const video = card.querySelector('video');
    const playBtn = card.querySelector('.ig-card__play');

    if (!video || !playBtn) return;

    playBtn.addEventListener('click', () => {
      if (video.paused) {
        video.play();
        card.classList.add('is-playing');
      } else {
        video.pause();
        card.classList.remove('is-playing');
      }
    });

    video.addEventListener('click', () => {
      video.pause();
      card.classList.remove('is-playing');
    });
  });
}

/* ==========================================================================
   7. APPARITION AU SCROLL
   ========================================================================== */

function initScrollReveal() {
  const targets = document.querySelectorAll(
    '.carousel, .ig-card, .approach__inner, .review-card, .section__title'
  );

  targets.forEach((el) => el.classList.add('reveal'));

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    targets.forEach((el) => el.classList.add('is-visible'));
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
    { threshold: 0.15 }
  );

  targets.forEach((el) => observer.observe(el));
}