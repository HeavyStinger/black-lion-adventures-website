/* Contact page: stepper enquiry form (request, tour type, tour, your details) */
(function () {
  const form = document.querySelector('.enquiry');
  if (!form) return;

  const steps = [...form.querySelectorAll('.step')];
  const bar = form.querySelector('.enquiry-progress');
  const progress = [...bar.querySelectorAll('li')];
  const tours = [...form.querySelectorAll('.pick[data-type]')];
  const bookingFields = [...form.querySelectorAll('[data-booking]')];
  const askMarks = [...form.querySelectorAll('[data-ask]')];
  const summary = form.querySelector('.enquiry-summary');
  const back = form.querySelector('[data-back]');
  const next = form.querySelector('[data-next]');
  const send = form.querySelector('[data-send]');
  const guests = form.elements.guests;
  const date = form.elements.date;
  const message = form.elements.message;
  const panel = document.querySelector('.contact-info');
  const preview = panel.querySelector('.contact-preview');
  const last = steps.length - 1;
  let index = 0;
  let previewed = null;
  let wasChecked = false;
  const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const checked = (name) => form.querySelector('input[name="' + name + '"]:checked');
  const asking = () => checked('intent').value === 'Ask a question';
  // a question skips the two tour steps
  const path = () => (asking() ? [0, last] : steps.map((step, n) => n));
  const move = (change) => path()[path().indexOf(index) + change];

  function filterTours() {
    const type = checked('tour-type');
    const shown = tours.filter((card) => {
      const match = Boolean(type) && card.dataset.type === type.value;
      card.hidden = !match;
      if (!match) card.querySelector('input').checked = false;
      return match;
    });
    if (shown.length && !shown.some((card) => card.querySelector('input').checked)) shown[0].querySelector('input').checked = true;
  }

  function setMode() {
    const ask = asking();
    steps[1].disabled = ask;
    steps[2].disabled = ask;
    progress[1].hidden = ask;
    progress[2].hidden = ask;
    bookingFields.forEach((field) => {
      field.hidden = ask;
      field.querySelector('input').disabled = ask;
    });
    askMarks.forEach((mark) => { mark.hidden = !ask; });
    message.required = ask;
    message.placeholder = ask
      ? 'What would you like to know?'
      : 'Anything we should know, like a birthday, kids in the group or a fishing goal.';
  }

  // the left panel shows the hovered card, or the selected one, with its details
  function showPreview(hovered) {
    const card = index === 1 || index === 2
      ? hovered || form.querySelector('.step:not([hidden]) .pick input:checked')?.closest('.pick')
      : null;
    if (card === previewed) return;
    previewed = card;
    if (!card) {
      panel.removeAttribute('data-preview');
      return;
    }
    const picture = card.querySelector('picture').cloneNode(true);
    picture.querySelector('img').loading = 'eager';
    preview.querySelector('.contact-preview-media').replaceChildren(picture);
    preview.querySelector('.contact-preview-text').replaceChildren(card.querySelector('.pick-detail').content.cloneNode(true));
    panel.dataset.preview = '';
    preview.classList.remove('is-swap');
    void preview.offsetWidth;
    preview.classList.add('is-swap');
  }

  function show(i, moveFocus) {
    index = i;
    steps.forEach((step, n) => { step.hidden = n !== i; });
    progress.forEach((item, n) => {
      item.classList.toggle('is-done', path().includes(n) && n < i);
      if (n === i) item.setAttribute('aria-current', 'step'); else item.removeAttribute('aria-current');
    });
    bar.hidden = i === 0; // nothing to show until the visitor has chosen a path
    back.hidden = i === 0;
    next.hidden = i === last;
    send.hidden = i !== last;
    update();
    showPreview();
    if (moveFocus) steps[i].querySelector('legend').focus();
  }

  // kept current from the start so the last step is already its full height
  function updateSummary() {
    const tour = checked('tour');
    summary.textContent = !asking() && tour ? tour.value + ': ' + tour.closest('.pick').querySelector('small').textContent : '';
  }

  function update() {
    updateSummary();
    if (index === 1) next.disabled = !checked('tour-type');
    else if (index === 2) next.disabled = !checked('tour');
    else next.disabled = false;
  }

  function count(change) {
    guests.value = Math.min(guests.max, Math.max(guests.min, Number(guests.value) + change));
    form.querySelector('[data-count="-1"]').disabled = Number(guests.value) <= Number(guests.min);
    form.querySelector('[data-count="1"]').disabled = Number(guests.value) >= Number(guests.max);
  }

  const today = new Date();
  date.min = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');

  form.addEventListener('change', (e) => {
    if (e.target.name === 'intent') setMode();
    if (e.target.name === 'tour-type') filterTours();
    update();
    showPreview();
  });
  form.addEventListener('pointerdown', (e) => {
    if (e.target.matches('.pick input')) wasChecked = e.target.checked;
  });
  form.addEventListener('click', (e) => {
    const button = e.target.closest('[data-count]');
    if (button) count(Number(button.dataset.count));
    // a pointer click on a card moves on from the first step; on the tour steps it does so
    // only when the card was already selected, like pressing Next
    if (e.target.matches('.pick input') && e.detail > 0 && (index === 0 || (index < last && wasChecked))) {
      setMode();
      show(move(1), true);
    }
  });
  form.addEventListener('mouseover', (e) => showPreview(e.target.closest('.pick-grid .pick')));
  form.addEventListener('mouseout', (e) => {
    if (!e.relatedTarget?.closest('.pick-grid .pick')) showPreview();
  });
  form.addEventListener('focusin', (e) => showPreview(e.target.closest('.pick-grid .pick')));
  form.addEventListener('focusout', () => showPreview());
  form.addEventListener('submit', (e) => {
    if (index < last) {
      e.preventDefault();
      if (!next.disabled) show(move(1), true);
    }
  });
  next.addEventListener('click', () => show(move(1), true));
  back.addEventListener('click', () => show(move(-1), true));

  // a booking button elsewhere on the site links here with ?tour=, which opens that tour's step
  const wanted = new URLSearchParams(location.search).get('tour');
  const linked = tours.find((card) => slug(card.querySelector('input').value) === wanted);

  setMode();
  if (linked) form.querySelector('input[name="tour-type"][value="' + linked.dataset.type + '"]').checked = true;
  filterTours();
  if (linked) linked.querySelector('input').checked = true;
  count(0);
  show(linked ? 2 : 0);
})();
