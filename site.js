const mainImage = document.querySelector('.hero-image');
const frames = document.querySelectorAll('[data-frame]');
for (const button of frames) {
  button.addEventListener('click', () => {
    for (const frame of frames) frame.setAttribute('aria-pressed', String(frame === button));
    mainImage.src = button.dataset.frame;
    mainImage.alt = button.dataset.caption;
    const linkedImage = document.getElementById('still-link');
    const title = document.getElementById('still-title');
    linkedImage.href = title.href = button.dataset.url;
    linkedImage.setAttribute('aria-label', 'Open ' + button.dataset.name);
    title.textContent = button.dataset.name;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      mainImage.animate([{clipPath:'inset(0 80% 0 0)',opacity:.7},{clipPath:'inset(0)',opacity:1}], {duration:350,easing:'ease-out'});
    }
    document.getElementById('still-caption').textContent = button.dataset.caption;
  });
}
const compareSlider = document.getElementById('compare-slider');
if (compareSlider) {
  compareSlider.addEventListener('input', () => {
    compareSlider.closest('figure').style.setProperty('--split', compareSlider.value + '%');
  });
}
const filters = document.querySelectorAll('[data-filter]');
for (const filter of filters) {
  filter.addEventListener('click', () => {
    for (const option of filters) option.setAttribute('aria-pressed', String(option === filter));
    for (const card of document.querySelectorAll('[data-category]')) {
      card.hidden = filter.dataset.filter !== 'All' && card.dataset.category !== filter.dataset.filter;
    }
  });
}
const play = document.getElementById('motion');
if (play) {
  play.addEventListener('click', () => {
    const playing = play.getAttribute('aria-pressed') === 'true';
    document.getElementById('winch').src = playing ? play.dataset.still : play.dataset.motion;
    play.setAttribute('aria-pressed', String(!playing));
    play.textContent = playing ? 'Play interaction test' : 'Stop motion';
  });
}
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('entered');
        observer.unobserve(entry.target);
      }
    }
  }, {threshold: 0.08});
  for (const section of document.querySelectorAll('.reveal')) observer.observe(section);
}
