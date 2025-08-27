// -------------------------
// NAVIGATION RESPONSIVE
// -------------------------
const navToggle = document.querySelector('.nav-toggle');
const menu = document.querySelector('#menu');

if (navToggle && menu) {
  navToggle.addEventListener('click', () => {
    const opened = menu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(opened));
  });
}

// -------------------------
// CTA -> SCROLL ÉVÉNEMENTS
// -------------------------
const cta = document.getElementById('ctaEvents');
if (cta) {
  cta.addEventListener('click', () => {
    const events = document.getElementById('events');
    if (events) events.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

// -------------------------
// CARROUSEL
// -------------------------
(function initCarousel() {
  const container = document.querySelector('.carousel');
  const track = document.querySelector('.carousel-track');
  const nextBtn = document.querySelector('.carousel-btn.next');
  const prevBtn = document.querySelector('.carousel-btn.prev');
  const dotsContainer = document.querySelector('.carousel-dots');

  if (!container || !track || !dotsContainer) return;

  // ⬇️ récupère <img> ou <picture> (plus robuste que .children)
  const slides = Array.from(track.querySelectorAll('img, picture'));
  if (slides.length === 0) return;

  let index = 0;
  const autoplay = track.dataset.autoplay === 'true';
  const interval = Number(track.dataset.interval || 3500);
  let timer = null;

  // Points
  const dots = slides.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', `Aller au slide ${i + 1}`);
    b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    b.tabIndex = i === 0 ? 0 : -1;
    if (i === 0) b.classList.add('active');
    b.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(b);
    return b;
  });

  const slideWidth = () => container.clientWidth;

  function update() {
    track.style.transition = 'transform 450ms ease';
    track.style.transform = `translateX(-${index * slideWidth()}px)`;

    // MAJ points
    dots.forEach((d, i) => {
      const active = i === index;
      d.classList.toggle('active', active);
      d.setAttribute('aria-selected', active ? 'true' : 'false');
      d.tabIndex = active ? 0 : -1;
    });

    // Fond flou : --bg-url = image du slide courant
    const currentSlide = slides[index];
    const imgEl = currentSlide.tagName === 'PICTURE'
      ? currentSlide.querySelector('img')
      : currentSlide;
    const src = imgEl?.currentSrc || imgEl?.src || '';
    container.style.setProperty('--bg-url', src ? `url("${src}")` : 'none');
  }

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    update();
    restart();
  }

  function next() { goTo(index + 1); }
  function prev() { goTo(index - 1); }

  nextBtn?.addEventListener('click', next);
  prevBtn?.addEventListener('click', prev);

  // Autoplay
  function start() {
    if (!autoplay) return;
    stop();
    timer = setInterval(next, interval);
  }
  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }
  function restart() {
    if (autoplay) start();
  }

  // Pause au survol
  track.addEventListener('mouseenter', stop);
  track.addEventListener('mouseleave', start);

  // Gestes tactiles
  let startX = 0;
  track.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
  }, { passive: true });
  track.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) (dx < 0 ? next() : prev());
  }, { passive: true });

  // Accessibilité clavier
  container.tabIndex = 0;
  container.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') prev();
  });

  // Pause quand l’onglet est masqué
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop(); else start();
  });

  // Lazy loading robuste (img dans <img> ou <picture>)
  slides.forEach(slide => {
    (slide.querySelector?.('img') || slide).setAttribute('loading', 'lazy');
  });

  // Recalcule position sur resize + rotation
  window.addEventListener('resize', update);
  window.addEventListener('orientationchange', () => setTimeout(update, 300));

  // Go!
  update();
  start();
})();

// --------------------------------------
// ÉVÉNEMENTS PASSÉS : filtres + lightbox
// --------------------------------------
(function initPastGallery(){
  const grid = document.querySelector('.media-grid');
  const chips = document.querySelectorAll('.media-filters .chip');

  // Lien “Événements passés” -> ancre
  document.querySelector('.events-past .link')?.setAttribute('href', '#past');

  if (!grid) return;

  // Fallback CSS.escape (vieux Safari)
  const esc = (s) => (window.CSS && CSS.escape) ? CSS.escape(s) : String(s).replace(/["\\]/g, '\\$&');

  // Filtres
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => { c.classList.remove('active'); c.setAttribute('aria-selected','false'); });
      chip.classList.add('active'); chip.setAttribute('aria-selected','true');

      const filter = chip.dataset.filter;
      grid.querySelectorAll('.media').forEach(card => {
        const t = card.dataset.type;
        card.style.display = (filter === 'all' || t === filter) ? '' : 'none';
      });
    });
  });

  // Lightbox
  const lb = document.getElementById('lightbox');
  const lbImg = lb?.querySelector('.lightbox-img');
  const lbVid = lb?.querySelector('.lightbox-video');
  const lbClose = lb?.querySelector('.lightbox-close');

  function openImage(src, alt=''){
    if (!lb || !lbImg || !lbVid) return;
    lbImg.src = src; lbImg.alt = alt; lbImg.style.display = 'block';
    lbVid.pause(); lbVid.removeAttribute('src'); lbVid.removeAttribute('poster'); lbVid.style.display = 'none';
    lb.hidden = false; document.documentElement.style.overflow = 'hidden';
  }

  function openVideo(src, poster){
    if (!lb || !lbImg || !lbVid) return;

    // Fallback poster => miniature de la carte si dispo
    if (!poster) {
      const thumb = grid.querySelector(`.media[data-type="video"][data-src="${esc(src)}"] img`);
      poster = thumb?.getAttribute('src') || '';
    }

    lbVid.src = src;
    if (poster) lbVid.setAttribute('poster', poster); else lbVid.removeAttribute('poster');
    lbVid.style.display = 'block'; lbImg.style.display = 'none';
    lb.hidden = false; document.documentElement.style.overflow = 'hidden';
    lbVid.play().catch(()=>{ /* autoplay bloqué */ });
  }

  function closeLB(){
    if (!lb || !lbVid) return;
    lb.hidden = true; document.documentElement.style.overflow = '';
    lbVid.pause(); lbVid.removeAttribute('src'); lbVid.removeAttribute('poster');
    if (lbImg) { lbImg.removeAttribute('src'); lbImg.style.display = 'none'; }
  }

  grid.addEventListener('click', (e) => {
    const card = e.target.closest('.media');
    if (!card) return;

    const type = card.dataset.type;
    if (type === 'image' && card.tagName === 'A') {
      e.preventDefault();
      openImage(card.getAttribute('href'), card.querySelector('img')?.alt || '');
    } else if (type === 'video') {
      openVideo(card.dataset.src, card.dataset.poster || '');
    }
  });

  lbClose?.addEventListener('click', closeLB);
  lb?.addEventListener('click', (e) => { if (e.target === lb) closeLB(); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLB(); });
})();
