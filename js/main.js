/* Black Lion Adventures: header behaviour
   - Transparent over the hero, white once the page scrolls
   - Phone menu open / close */
(function () {
  const header = document.getElementById('site-header');
  const toggle = header.querySelector('.menu-toggle');
  const nav = document.getElementById('site-menu');
  const desktop = window.matchMedia('(min-width: 1280px)');
  let menuOpen = false;

  function updateHeader() {
    header.classList.toggle('is-solid', menuOpen || window.scrollY > 24);
  }

  function setMenu(open) {
    menuOpen = open;
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    updateHeader();
  }

  toggle.addEventListener('click', () => setMenu(!menuOpen));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) { setMenu(false); toggle.focus(); }
  });
  desktop.addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();
})();
