/* Shiv Public Secondary School — Interactive Website Logic */
(function () {
  'use strict';

  // 1. Sticky header shadow
  const header = document.getElementById('site-header');
  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 12);
    }, { passive: true });
  }

  // 2. Mobile navigation drawer
  const menuBtn = document.getElementById('menu-toggle-btn');
  const drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Scroll reveal animations
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  // 4. Gallery filtering
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      galleryItems.forEach((item) => {
        const cat = item.getAttribute('data-category');
        const show = filter === 'all' || cat === filter;
        item.classList.toggle('hidden', !show);
      });
    });
  });

  // 5. Lightbox viewer
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lbClose = document.getElementById('lightbox-close');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');
  let activeIndex = 0;

  function getVisibleItems() {
    return galleryItems.filter((item) => !item.classList.contains('hidden'));
  }

  function openLightbox(index) {
    const items = getVisibleItems();
    if (!items.length || !lightbox || !lightboxImg || !lightboxCaption) return;
    activeIndex = (index + items.length) % items.length;
    const item = items[activeIndex];
    lightboxImg.src = item.getAttribute('data-src') || '';
    lightboxImg.alt = item.querySelector('img')?.alt || 'School photo';
    lightboxCaption.textContent = item.getAttribute('data-caption') || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => {
      const visible = getVisibleItems();
      openLightbox(visible.indexOf(item));
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => openLightbox(activeIndex - 1));
  if (lbNext) lbNext.addEventListener('click', () => openLightbox(activeIndex + 1));
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox(activeIndex - 1);
    if (e.key === 'ArrowRight') openLightbox(activeIndex + 1);
  });

  // 6. Interactive Reviews (saved locally in browser)
  const STORAGE_KEY = 'spss_udaipur_reviews_v1';
  const reviewForm = document.getElementById('review-form');
  const reviewsList = document.getElementById('reviews-list');
  const reviewsEmpty = document.getElementById('reviews-empty');
  const reviewFeedback = document.getElementById('review-feedback');
  const starBtns = document.querySelectorAll('.star-btn');
  let selectedRating = 5;

  function updateStars(rating) {
    selectedRating = rating;
    starBtns.forEach((btn) => {
      const val = Number(btn.getAttribute('data-rating'));
      btn.classList.toggle('active', val <= rating);
    });
  }

  starBtns.forEach((btn) => {
    btn.addEventListener('click', () => updateStars(Number(btn.getAttribute('data-rating'))));
  });

  function loadReviews() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveReviews(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota errors
    }
  }

  function renderReviews() {
    if (!reviewsList) return;
    const list = loadReviews();
    reviewsList.querySelectorAll('.review-card').forEach((n) => n.remove());
    if (reviewsEmpty) reviewsEmpty.style.display = list.length ? 'none' : 'block';

    list.forEach((rev) => {
      const card = document.createElement('article');
      card.className = 'review-card';

      const head = document.createElement('div');
      head.className = 'review-head';

      const authorWrap = document.createElement('div');
      const author = document.createElement('div');
      author.className = 'review-author';
      author.textContent = rev.name;
      const role = document.createElement('div');
      role.className = 'review-role';
      role.textContent = `${rev.role} · ${rev.date}`;
      authorWrap.appendChild(author);
      authorWrap.appendChild(role);

      const stars = document.createElement('div');
      stars.className = 'review-stars';
      stars.setAttribute('aria-label', `${rev.rating} out of 5 stars`);
      stars.textContent = '★'.repeat(rev.rating) + '☆'.repeat(5 - rev.rating);

      head.appendChild(authorWrap);
      head.appendChild(stars);

      const body = document.createElement('p');
      body.className = 'review-text';
      body.textContent = rev.message;

      card.appendChild(head);
      card.appendChild(body);
      reviewsList.appendChild(card);
    });
  }

  renderReviews();

  if (reviewForm) {
    reviewForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('review-name')?.value.trim();
      const role = document.getElementById('review-role')?.value || 'Parent';
      const message = document.getElementById('review-message')?.value.trim();
      if (!name || !message) return;

      const list = loadReviews();
      list.unshift({
        name,
        role,
        rating: selectedRating,
        message,
        date: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
      });
      saveReviews(list.slice(0, 12));
      renderReviews();
      reviewForm.reset();
      updateStars(5);

      if (reviewFeedback) {
        reviewFeedback.classList.add('show');
        setTimeout(() => reviewFeedback.classList.remove('show'), 4500);
      }
    });
  }

  // 7. WhatsApp Admission Inquiry Form
  const inquiryForm = document.getElementById('inquiry-form');
  const inquiryFeedback = document.getElementById('inquiry-feedback');
  if (inquiryForm) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('inq-name')?.value.trim();
      const phone = document.getElementById('inq-phone')?.value.trim();
      const topic = document.getElementById('inq-topic')?.value || 'Admission Inquiry';
      const message = document.getElementById('inq-message')?.value.trim();
      if (!name || !phone) return;

      const textLines = [
        'Namaste, I am contacting Shiv Public Secondary School, Udaipur.',
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Inquiry: ${topic}`,
      ];
      if (message) textLines.push(`Message: ${message}`);

      const waUrl = `https://wa.me/919214442569?text=${encodeURIComponent(textLines.join('\n'))}`;
      if (inquiryFeedback) {
        inquiryFeedback.classList.add('show');
      }
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      inquiryForm.reset();
    });
  }
})();
