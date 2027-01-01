/* -----------------------------------------
  Have focus outline only for keyboard users
 ---------------------------------------- */

const handleFirstTab = (e) => {
  if (e.key === 'Tab') {
    document.body.classList.add('user-is-tabbing');

    window.removeEventListener('keydown', handleFirstTab);
    window.addEventListener('mousedown', handleMouseDownOnce);
  }
};

const handleMouseDownOnce = () => {
  document.body.classList.remove('user-is-tabbing');

  window.removeEventListener('mousedown', handleMouseDownOnce);
  window.addEventListener('keydown', handleFirstTab);
};

window.addEventListener('keydown', handleFirstTab);

/* -----------------------------------------
  Back to Top button visibility
 ---------------------------------------- */

const backToTopButton = document.querySelector('.back-to-top');

if (backToTopButton) {
  let isBackToTopRendered = false;

  const alterStyles = (isVisible) => {
    backToTopButton.style.visibility = isVisible ? 'visible' : 'hidden';
    backToTopButton.style.opacity = isVisible ? '1' : '0';
    backToTopButton.style.transform = isVisible ? 'scale(1)' : 'scale(0)';
    backToTopButton.setAttribute('aria-hidden', String(!isVisible));
    backToTopButton.tabIndex = isVisible ? 0 : -1;
  };

  alterStyles(false);

  window.addEventListener(
    'scroll',
    () => {
      const shouldRender = window.scrollY > 700;
      if (shouldRender !== isBackToTopRendered) {
        isBackToTopRendered = shouldRender;
        alterStyles(isBackToTopRendered);
      }
    },
    { passive: true }
  );
}

/* -----------------------------------------
  Project Preview Carousels (Home Power BI)
 ---------------------------------------- */

const carousels = document.querySelectorAll('[data-carousel]');

if (carousels.length > 0) {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  carousels.forEach((carousel) => {
    const track = carousel.querySelector('.work__carousel-track');
    const slides = Array.from(carousel.querySelectorAll('.work__carousel-slide'));
    const prevBtn = carousel.querySelector('.work__carousel-btn--prev');
    const nextBtn = carousel.querySelector('.work__carousel-btn--next');
    const dots = Array.from(carousel.querySelectorAll('.work__carousel-dot'));
    const countEl = carousel.querySelector('.work__carousel-count');
    const labelEl = carousel.querySelector('.work__carousel-label');
    const viewport = carousel.querySelector('.work__carousel-viewport');

    if (!track || slides.length <= 1) return;

    const intervalMs = Number(carousel.dataset.interval) || 4500;
    let currentIndex = 0;
    let timerId = null;
    let isVisible = true;
    let isPaused = false;
    let touchStartX = null;

    const updateSlide = (nextIndex) => {
      currentIndex = (nextIndex + slides.length) % slides.length;
      track.style.transform = `translateX(-${currentIndex * 100}%)`;

      slides.forEach((slide, idx) => {
        const isActive = idx === currentIndex;
        slide.setAttribute('aria-hidden', String(!isActive));
        const link = slide.querySelector('a');
        if (link) link.tabIndex = isActive ? 0 : -1;
      });

      dots.forEach((dot, idx) => {
        const isActive = idx === currentIndex;
        dot.classList.toggle('work__carousel-dot--active', isActive);
        dot.setAttribute('aria-current', isActive ? 'true' : 'false');
      });

      if (countEl) {
        countEl.textContent = `${currentIndex + 1} / ${slides.length}`;
      }

      if (labelEl) {
        const activeLabel = slides[currentIndex].dataset.label || '';
        labelEl.textContent = activeLabel;
      }
    };

    const stopAutoplay = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };

    const startAutoplay = () => {
      if (prefersReducedMotion || isPaused || !isVisible || document.hidden) return;
      stopAutoplay();
      timerId = window.setInterval(() => {
        updateSlide(currentIndex + 1);
      }, intervalMs);
    };

    const resetAutoplay = () => {
      stopAutoplay();
      startAutoplay();
    };

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        updateSlide(currentIndex - 1);
        resetAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        updateSlide(currentIndex + 1);
        resetAutoplay();
      });
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        updateSlide(idx);
        resetAutoplay();
      });
    });

    carousel.addEventListener('mouseenter', () => {
      isPaused = true;
      stopAutoplay();
    });

    carousel.addEventListener('mouseleave', () => {
      isPaused = false;
      startAutoplay();
    });

    carousel.addEventListener('focusin', () => {
      isPaused = true;
      stopAutoplay();
    });

    carousel.addEventListener('focusout', (e) => {
      if (!carousel.contains(e.relatedTarget)) {
        isPaused = false;
        startAutoplay();
      }
    });

    carousel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        updateSlide(currentIndex - 1);
        resetAutoplay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        updateSlide(currentIndex + 1);
        resetAutoplay();
      }
    });

    if (viewport) {
      viewport.addEventListener(
        'touchstart',
        (e) => {
          touchStartX = e.touches[0].clientX;
        },
        { passive: true }
      );

      viewport.addEventListener(
        'touchend',
        (e) => {
          if (touchStartX === null) return;
          const deltaX = e.changedTouches[0].clientX - touchStartX;
          touchStartX = null;
          if (Math.abs(deltaX) >= 40) {
            updateSlide(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
            resetAutoplay();
          }
        },
        { passive: true }
      );
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopAutoplay();
      } else {
        startAutoplay();
      }
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
            if (isVisible) {
              startAutoplay();
            } else {
              stopAutoplay();
            }
          });
        },
        { threshold: 0.35 }
      );
      observer.observe(carousel);
    }

    updateSlide(0);
    startAutoplay();
  });
}
