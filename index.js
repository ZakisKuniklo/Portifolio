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
