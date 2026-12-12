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

/* Decorative swimmers on the tour cards swim behind the content. Each pass they pick a
   random height in the card's text areas (not behind the photos) and the opposite direction.
   The manatee only uses the lower area, the others use every free area. Cards without
   stops have one free area, from the photo down to the bottom. */
document.querySelectorAll('.swimmer').forEach((fish) => {
  const card = fish.closest('.tour');

  function setHeight() {
    const cardBox = card.getBoundingClientRect();
    const media = card.querySelector('.tour-media').getBoundingClientRect();
    const stopList = card.querySelector('.tour-stops ol');
    const stops = stopList && stopList.getBoundingClientRect();
    const bands = (stops ? [
      [media.bottom - cardBox.top, stops.top - cardBox.top],
      [stops.bottom - cardBox.top, cardBox.height - 24],
    ] : [
      [media.bottom - cardBox.top, cardBox.height - 24],
    ]).slice(fish.matches('.swimmer-manatee') ? 1 : 0).map(([start, end]) => [start, Math.max(0, end - start - fish.offsetHeight)]);

    let pick = Math.random() * bands.reduce((sum, band) => sum + band[1], 0);
    let y = bands[0][0];
    for (const [start, room] of bands) {
      if (pick <= room) { y = start + pick; break; }
      pick -= room;
    }
    fish.style.setProperty('--y', Math.round(y) + 'px');
  }

  setHeight();
  fish.addEventListener('animationiteration', () => {
    setHeight();
    fish.classList.toggle('is-rtl');
  });
});
