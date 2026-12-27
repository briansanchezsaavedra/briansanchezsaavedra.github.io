/* ==========================================================================
   Brian Sanchez Saavedra | Engineering Portfolio (v3.1)
   Shared JavaScript: Dark-First Theme Toggle, Copy Email, Hero Effects,
   CAD-to-Hardware Slider, 9-Dot Gallery, 2x2 Comparison & Flip-Kick Modals
   ========================================================================== */

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. OPTIONAL: Dark / Light Mode Toggle (Dark is Default)
     ------------------------------------------------------------------------ */
  function initThemeToggle() {
    const root = document.documentElement;
    const saved = localStorage.getItem('bs-theme-v3');
    if (saved === 'light') {
      root.setAttribute('data-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
    }

    document.querySelectorAll('.theme-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const isLight = root.getAttribute('data-theme') === 'light';
        if (isLight) {
          root.removeAttribute('data-theme');
          localStorage.setItem('bs-theme-v3', 'dark');
        } else {
          root.setAttribute('data-theme', 'light');
          localStorage.setItem('bs-theme-v3', 'light');
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Nav Drawer & Homepage Sticky Nav Transition
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const mobileToggle = document.getElementById('mobile-nav-toggle');
    const drawer = document.getElementById('mobile-drawer');

    if (mobileToggle && drawer) {
      mobileToggle.addEventListener('click', () => {
        const isOpen = drawer.classList.toggle('open');
        mobileToggle.setAttribute('aria-expanded', String(isOpen));
      });

      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          drawer.classList.remove('open');
          mobileToggle.setAttribute('aria-expanded', 'false');
        });
      });
    }

    const nav = document.querySelector('.site-nav');
    const hero = document.querySelector('.hero');
    if (nav && hero && document.body.classList.contains('page-home')) {
      const updateNavStyle = () => {
        const threshold = hero.offsetHeight - 96;
        nav.classList.toggle('nav-over-hero', window.scrollY < threshold);
      };
      updateNavStyle();
      window.addEventListener('scroll', updateNavStyle, { passive: true });
    }
  }

  /* ------------------------------------------------------------------------
     3. One-Click Copy Email
     ------------------------------------------------------------------------ */
  function initCopyEmail() {
    document.querySelectorAll('[data-copy-email]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const email = btn.getAttribute('data-copy-email') || 'bcs225@cornell.edu';
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(email);
          } else {
            const temp = document.createElement('textarea');
            temp.value = email;
            temp.style.position = 'fixed';
            temp.style.opacity = '0';
            document.body.appendChild(temp);
            temp.select();
            document.execCommand('copy');
            temp.remove();
          }
        } catch (_) {}

        const wrap = btn.closest('.email-copy-wrap');
        const pill = wrap ? wrap.querySelector('.copied-pill') : null;
        if (pill) {
          pill.classList.add('visible');
          clearTimeout(btn._copyTimer);
          btn._copyTimer = setTimeout(() => pill.classList.remove('visible'), 1600);
        } else {
          const original = btn.textContent;
          btn.textContent = 'Copied!';
          clearTimeout(btn._copyTimer);
          btn._copyTimer = setTimeout(() => { btn.textContent = original; }, 1600);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Smart Missing-File Placeholders (Images & Videos)
     ------------------------------------------------------------------------ */
  function buildPlaceholderEl(filePath, typeLabel) {
    const el = document.createElement('div');
    el.className = 'missing-media';
    el.innerHTML = `
      <svg class="missing-media-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="2"></rect>
        <circle cx="8.5" cy="9.5" r="1.5"></circle>
        <path d="M21 15l-5-5L5 20"></path>
      </svg>
      <span class="missing-media-file">${filePath}</span>
      <span class="missing-media-sub">${typeLabel}</span>
    `;
    return el;
  }

  function bindMediaFallback(mediaEl) {
    if (!mediaEl || mediaEl.dataset.fallbackBound) return;
    mediaEl.dataset.fallbackBound = '1';

    if (mediaEl.tagName === 'IMG') {
      const replace = () => {
        if (mediaEl.dataset.fallbackApplied) return;

        // If hero-main.jpg is not uploaded yet, fall back cleanly to diwheel-hero-weld.jpg
        if (mediaEl.classList.contains('hero-bg-img')) {
          const fallbackSrc = mediaEl.getAttribute('data-fallback-src');
          if (fallbackSrc && !mediaEl.dataset.triedFallback) {
            mediaEl.dataset.triedFallback = '1';
            mediaEl.src = fallbackSrc;
            return;
          }
          mediaEl.dataset.fallbackApplied = '1';
          mediaEl.style.display = 'none';
          return;
        }

        // Hide blurred backdrop duplicate on error so only foreground shows placeholder
        if (mediaEl.classList.contains('portrait-blur-bg')) {
          mediaEl.dataset.fallbackApplied = '1';
          mediaEl.style.display = 'none';
          return;
        }

        mediaEl.dataset.fallbackApplied = '1';
        const src = mediaEl.getAttribute('src') || 'images/placeholder.jpg';
        mediaEl.replaceWith(buildPlaceholderEl(src, 'Add file to display'));
      };
      mediaEl.addEventListener('error', replace);
      if (mediaEl.complete && mediaEl.naturalWidth === 0) replace();
    } else if (mediaEl.tagName === 'VIDEO') {
      const replace = () => {
        if (mediaEl.dataset.fallbackApplied) return;
        mediaEl.dataset.fallbackApplied = '1';
        if (mediaEl.classList.contains('hover-video')) {
          mediaEl.remove();
          return;
        }
        const src = mediaEl.getAttribute('src') || 'videos/clip.mp4';
        mediaEl.replaceWith(buildPlaceholderEl(src, 'Add .mp4 to display'));
      };
      mediaEl.addEventListener('error', replace);
    }
  }

  function initMediaFallbacks() {
    document.querySelectorAll('img, video').forEach(bindMediaFallback);
  }

  /* ------------------------------------------------------------------------
     5. Reusable Component Builders: CAD-to-Hardware Slider & 2x2 Comparison
     ------------------------------------------------------------------------ */
  function buildCompareSlider(item) {
    const wrap = document.createElement('div');
    wrap.className = 'compare-slider';
    wrap.style.setProperty('--pos', '50%');

    const afterLayer = document.createElement('div');
    afterLayer.className = 'compare-layer compare-after';
    const afterImg = document.createElement('img');
    afterImg.src = item.after;
    afterImg.alt = item.afterLabel || 'Fabricated hardware';
    bindMediaFallback(afterImg);
    afterLayer.appendChild(afterImg);

    const beforeLayer = document.createElement('div');
    beforeLayer.className = 'compare-layer compare-before';
    const beforeImg = document.createElement('img');
    beforeImg.src = item.before;
    beforeImg.alt = item.beforeLabel || 'CAD model';
    bindMediaFallback(beforeImg);
    beforeLayer.appendChild(beforeImg);

    const divider = document.createElement('div');
    divider.className = 'compare-divider';
    divider.innerHTML = `
      <div class="compare-handle" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
          <polyline points="9 18 3 12 9 6"></polyline>
          <polyline points="15 6 21 12 15 18"></polyline>
        </svg>
      </div>
    `;

    const leftTag = document.createElement('span');
    leftTag.className = 'compare-tag left';
    leftTag.textContent = item.beforeLabel || 'CAD';

    const rightTag = document.createElement('span');
    rightTag.className = 'compare-tag right';
    rightTag.textContent = item.afterLabel || 'Built';

    const range = document.createElement('input');
    range.type = 'range';
    range.min = '2';
    range.max = '98';
    range.value = '50';
    range.className = 'compare-range';
    range.setAttribute('aria-label', 'Slide to compare CAD model with fabricated hardware');
    range.addEventListener('input', () => {
      wrap.style.setProperty('--pos', `${range.value}%`);
    });

    wrap.appendChild(afterLayer);
    wrap.appendChild(beforeLayer);
    wrap.appendChild(divider);
    wrap.appendChild(leftTag);
    wrap.appendChild(rightTag);
    wrap.appendChild(range);
    return wrap;
  }

  function buildQuadCompare(item) {
    const grid = document.createElement('div');
    grid.className = 'quad-compare';

    (item.cells || []).forEach((cellData) => {
      const cell = document.createElement('div');
      cell.className = 'quad-cell' + (cellData.lightBg ? ' light-bg' : '');

      const imgWrap = document.createElement('div');
      imgWrap.className = 'quad-img-wrap';

      const img = document.createElement('img');
      img.src = cellData.src;
      img.alt = cellData.label;
      img.setAttribute('data-zoomable', '');
      img.setAttribute('data-caption', cellData.label);
      img.style.cursor = 'zoom-in';
      bindMediaFallback(img);
      imgWrap.appendChild(img);

      const label = document.createElement('div');
      label.className = 'quad-cell-label';
      label.textContent = cellData.label;

      cell.appendChild(imgWrap);
      cell.appendChild(label);
      grid.appendChild(cell);
    });

    return grid;
  }

  /* ------------------------------------------------------------------------
     6. Homepage Hero: Fast Single-Run Typewriter, Parallax & Arc Glow
     ------------------------------------------------------------------------ */
  function initHeroEffects() {
    const target = document.getElementById('hero-typewriter');
    if (target) {
      const fullText = target.getAttribute('data-text') || target.textContent.trim();
      if (!prefersReducedMotion) {
        target.textContent = '';
        let idx = 0;
        const stepMs = Math.max(22, Math.round(980 / fullText.length));
        const tick = () => {
          idx += 1;
          target.textContent = fullText.slice(0, idx);
          if (idx < fullText.length) {
            setTimeout(tick, stepMs);
          }
        };
        setTimeout(tick, 140);
      }
    }

    const hero = document.querySelector('.hero');
    const bgLayer = document.querySelector('.hero-bg-layer');
    if (hero && bgLayer && !prefersReducedMotion) {
      let ticking = false;
      const updateParallax = () => {
        const y = window.scrollY;
        const maxScroll = hero.offsetHeight + 120;
        if (y <= maxScroll) {
          bgLayer.style.transform = `translate3d(0, ${(y * 0.22).toFixed(1)}px, 0)`;
        }
        ticking = false;
      };
      window.addEventListener('scroll', () => {
        if (!ticking) {
          requestAnimationFrame(updateParallax);
          ticking = true;
        }
      }, { passive: true });
    }

    const glow = document.querySelector('.hero-arc-glow');
    if (hero && glow && !prefersReducedMotion) {
      hero.addEventListener('mousemove', (e) => {
        const rect = hero.getBoundingClientRect();
        glow.style.setProperty('--glow-x', `${e.clientX - rect.left}px`);
        glow.style.setProperty('--glow-y', `${e.clientY - rect.top}px`);
        hero.classList.add('glow-active');
      });
      hero.addEventListener('mouseleave', () => {
        hero.classList.remove('glow-active');
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Scroll-Reveal Stagger
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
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
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     8. Homepage Diwheel Tabs + Carousel with 9-Dot Expandable Grid + Slider
     ------------------------------------------------------------------------ */
  function initTabs() {
    document.querySelectorAll('[data-tabs-root]').forEach((root) => {
      const triggers = root.querySelectorAll('.tab-trigger');
      const panes = root.querySelectorAll('.tab-pane');

      triggers.forEach((trigger) => {
        trigger.addEventListener('click', () => {
          const targetId = trigger.getAttribute('data-tab-target');
          triggers.forEach((t) => {
            t.classList.remove('active');
            t.setAttribute('aria-selected', 'false');
          });
          panes.forEach((p) => p.classList.remove('active'));

          trigger.classList.add('active');
          trigger.setAttribute('aria-selected', 'true');
          const pane = root.querySelector(`#${targetId}`);
          if (pane) pane.classList.add('active');
        });
      });
    });
  }

  function initHomeCarousels() {
    const registries = window.HOME_GALLERIES;
    if (!registries) return;

    document.querySelectorAll('[data-gallery-id]').forEach((container) => {
      const id = container.getAttribute('data-gallery-id');
      const slides = registries[id];
      if (!slides || !slides.length) return;

      const stage = container.querySelector('.gallery-stage');
      const captionEl = container.querySelector('.gallery-caption');
      const counterEl = container.querySelector('.gallery-counter');
      const prevBtn = container.querySelector('.gallery-arrow.prev');
      const nextBtn = container.querySelector('.gallery-arrow.next');
      const gridBtn = container.querySelector('.gallery-grid-btn');
      const gridOverlay = container.querySelector('.gallery-grid-overlay');

      let current = 0;

      function renderGrid() {
        if (!gridOverlay) return;
        gridOverlay.innerHTML = '';
        slides.forEach((item, idx) => {
          const tile = document.createElement('button');
          tile.type = 'button';
          tile.className = 'gallery-thumb-tile' + (idx === current ? ' active' : '');
          tile.setAttribute('aria-label', `Jump to image ${idx + 1}: ${item.caption}`);
          const img = document.createElement('img');
          img.src = item.thumb || item.after || item.src;
          img.alt = item.caption;
          bindMediaFallback(img);
          tile.appendChild(img);
          tile.addEventListener('click', () => {
            renderSlide(idx);
            gridOverlay.classList.remove('open');
            if (gridBtn) gridBtn.classList.remove('active');
          });
          gridOverlay.appendChild(tile);
        });
      }

      function renderSlide(idx) {
        current = (idx + slides.length) % slides.length;
        const item = slides[current];

        stage.innerHTML = '';
        stage.className = 'gallery-stage';

        if (item.type === 'compare') {
          stage.appendChild(buildCompareSlider(item));
        } else {
          if (item.cadBg) stage.classList.add('cad-bg');
          if (item.fill) stage.classList.add('photo-fill');

          const img = document.createElement('img');
          img.src = item.src;
          img.alt = item.caption;
          img.setAttribute('data-zoomable', '');
          img.setAttribute('data-caption', item.caption);
          bindMediaFallback(img);
          stage.appendChild(img);
        }

        if (captionEl) captionEl.textContent = item.caption;
        if (counterEl) counterEl.textContent = `${current + 1} / ${slides.length}`;

        const multi = slides.length > 1;
        if (prevBtn) prevBtn.style.display = multi ? 'inline-flex' : 'none';
        if (nextBtn) nextBtn.style.display = multi ? 'inline-flex' : 'none';
        if (gridBtn) gridBtn.style.display = multi ? 'inline-flex' : 'none';

        if (gridOverlay && gridOverlay.classList.contains('open')) {
          renderGrid();
        }
      }

      if (prevBtn) prevBtn.addEventListener('click', () => renderSlide(current - 1));
      if (nextBtn) nextBtn.addEventListener('click', () => renderSlide(current + 1));

      if (gridBtn && gridOverlay) {
        gridBtn.addEventListener('click', () => {
          const isOpen = gridOverlay.classList.toggle('open');
          gridBtn.classList.toggle('active', isOpen);
          if (isOpen) renderGrid();
        });
      }

      renderSlide(0);
    });
  }

  /* ------------------------------------------------------------------------
     9. Hover-to-Play Silent Video Thumbnails (projects.html)
     ------------------------------------------------------------------------ */
  function initHoverVideos() {
    const isTouch = window.matchMedia('(hover: none)').matches;
    if (isTouch) return;

    document.querySelectorAll('.project-card').forEach((card) => {
      const thumb = card.querySelector('.video-thumb');
      const vid = thumb ? thumb.querySelector('.hover-video') : null;
      if (!thumb || !vid) return;

      card.addEventListener('mouseenter', () => {
        if (!vid.src && vid.dataset.src) {
          vid.src = vid.dataset.src;
        }
        const playPromise = vid.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => thumb.classList.add('is-playing'))
            .catch(() => {});
        } else {
          thumb.classList.add('is-playing');
        }
      });

      card.addEventListener('mouseleave', () => {
        thumb.classList.remove('is-playing');
        vid.pause();
        try { vid.currentTime = 0; } catch (_) {}
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. Tactile 3D Flashcard Flip-Kick -> Split-Screen Project Modal
     ------------------------------------------------------------------------ */
  function initProjectModals() {
    const backdrop = document.getElementById('project-modal');
    const dataMap = window.PROJECTS_DATA;
    if (!backdrop || !dataMap) return;

    const closeBtn = document.getElementById('modal-close');
    const tabsWrap = document.getElementById('modal-tabs');
    const stage = document.getElementById('carousel-stage');
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    const captionEl = document.getElementById('carousel-caption');
    const dotsEl = document.getElementById('carousel-dots');
    const metaEl = document.getElementById('modal-meta');
    const titleEl = document.getElementById('modal-title');
    const summaryEl = document.getElementById('modal-summary');
    const bulletsEl = document.getElementById('modal-bullets');
    const edgeCaseBox = document.getElementById('modal-edge-case');
    const edgeCaseText = document.getElementById('modal-edge-case-text');
    const tagsEl = document.getElementById('modal-tags');
    const linksEl = document.getElementById('modal-links');

    let currentProject = null;
    let activeMediaList = [];
    let currentSlide = 0;

    function renderSlide(index) {
      if (!activeMediaList.length) return;
      currentSlide = (index + activeMediaList.length) % activeMediaList.length;
      const item = activeMediaList[currentSlide];

      stage.innerHTML = '';
      stage.className = 'carousel-stage';
      if (item.cadBg) stage.classList.add('cad-bg');

      if (item.type === 'video') {
        const video = document.createElement('video');
        video.src = item.src;
        video.controls = true;
        video.autoplay = true;
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        bindMediaFallback(video);
        stage.appendChild(video);
      } else if (item.type === 'compare') {
        stage.appendChild(buildCompareSlider(item));
      } else if (item.type === 'quad-compare') {
        stage.appendChild(buildQuadCompare(item));
      } else {
        const img = document.createElement('img');
        img.src = item.src;
        img.alt = item.caption || currentProject.title;
        bindMediaFallback(img);
        stage.appendChild(img);
      }

      captionEl.textContent = item.caption || '';

      const multiple = activeMediaList.length > 1;
      prevBtn.style.display = multiple ? 'inline-flex' : 'none';
      nextBtn.style.display = multiple ? 'inline-flex' : 'none';

      dotsEl.innerHTML = '';
      if (multiple) {
        activeMediaList.forEach((_, i) => {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'carousel-dot' + (i === currentSlide ? ' active' : '');
          dot.setAttribute('aria-label', `Slide ${i + 1}`);
          dot.addEventListener('click', () => renderSlide(i));
          dotsEl.appendChild(dot);
        });
      }
    }

    function openProjectModal(projectKey) {
      const project = dataMap[projectKey];
      if (!project) return;
      currentProject = project;

      metaEl.textContent = project.meta || '';
      titleEl.textContent = project.title || '';
      summaryEl.textContent = project.summary || '';
      bulletsEl.innerHTML = (project.bullets || []).map((b) => `<li>${b}</li>`).join('');

      if (project.edgeCases) {
        edgeCaseBox.style.display = 'block';
        edgeCaseText.innerHTML = project.edgeCases;
      } else {
        edgeCaseBox.style.display = 'none';
      }

      tagsEl.innerHTML = (project.tags || []).map((t) => `<span class="tag">${t}</span>`).join('');
      linksEl.innerHTML = (project.links || [])
        .map((l) => `<a href="${l.href}" target="_blank" rel="noopener" class="btn btn-secondary">${l.label}</a>`)
        .join('');

      tabsWrap.innerHTML = '';
      if (project.tabs && project.tabs.length > 1) {
        tabsWrap.style.display = 'flex';
        project.tabs.forEach((tab, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'modal-tab-btn' + (idx === 0 ? ' active' : '');
          btn.textContent = tab.label;
          btn.addEventListener('click', () => {
            tabsWrap.querySelectorAll('.modal-tab-btn').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            activeMediaList = tab.media;
            renderSlide(0);
          });
          tabsWrap.appendChild(btn);
        });
        activeMediaList = project.tabs[0].media;
      } else {
        tabsWrap.style.display = 'none';
        activeMediaList = project.media || [];
      }

      renderSlide(0);
      backdrop.classList.add('open');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function closeProjectModal() {
      backdrop.classList.remove('open');
      document.body.style.overflow = '';
      const vid = stage.querySelector('video');
      if (vid) vid.pause();
    }

    document.querySelectorAll('.project-card[data-project]').forEach((card) => {
      card.addEventListener('click', () => {
        const key = card.getAttribute('data-project');
        if (prefersReducedMotion) {
          openProjectModal(key);
          return;
        }
        card.classList.add('is-kicking');
        setTimeout(() => {
          card.classList.remove('is-kicking');
          openProjectModal(key);
        }, 160);
      });
    });

    prevBtn.addEventListener('click', () => renderSlide(currentSlide - 1));
    nextBtn.addEventListener('click', () => renderSlide(currentSlide + 1));
    closeBtn.addEventListener('click', closeProjectModal);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeProjectModal();
    });

    document.addEventListener('keydown', (e) => {
      if (!backdrop.classList.contains('open')) return;
      if (e.key === 'Escape') closeProjectModal();
      if (e.key === 'ArrowLeft' && activeMediaList.length > 1) renderSlide(currentSlide - 1);
      if (e.key === 'ArrowRight' && activeMediaList.length > 1) renderSlide(currentSlide + 1);
    });

    const hashKey = window.location.hash.replace('#', '');
    if (hashKey && dataMap[hashKey]) {
      setTimeout(() => openProjectModal(hashKey), 180);
    }
  }

  /* ------------------------------------------------------------------------
     11. Image Lightbox
     ------------------------------------------------------------------------ */
  function initLightbox() {
    const lightbox = document.getElementById('image-lightbox');
    if (!lightbox) return;

    const lbImg = document.getElementById('lightbox-img');
    const lbCap = document.getElementById('lightbox-caption');

    document.addEventListener('click', (e) => {
      const img = e.target.closest('[data-zoomable]');
      if (!img || img.tagName !== 'IMG') return;
      lbImg.src = img.src;
      lbImg.alt = img.alt || '';
      lbCap.textContent = img.getAttribute('data-caption') || img.alt || '';
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    });

    const close = () => {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    };

    lightbox.addEventListener('click', close);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('open')) close();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initNavigation();
    initCopyEmail();
    initMediaFallbacks();
    initHeroEffects();
    initScrollReveal();
    initTabs();
    initHomeCarousels();
    initHoverVideos();
    initProjectModals();
    initLightbox();
  });
})();
