const mainImage = document.querySelector('.hero-image');
const frames = document.querySelectorAll('[data-frame]');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clip = document.getElementById('demolition-clip');
const clipButton = document.getElementById('play-collapse');
function showStill() {
  clip.pause();
  clip.hidden = true;
  clipButton.textContent = 'Play demolition';
}
if (clip) {
  clipButton.hidden = false;
  clipButton.addEventListener('click', async () => {
    if (!clip.hidden) {
      showStill();
      return;
    }
    clip.hidden = false;
    clipButton.textContent = 'Back to still';
    clip.currentTime = 0;
    try {
      await clip.play();
    } catch {
      showStill();
    }
  });
  clip.addEventListener('ended', showStill);
  clip.addEventListener('error', () => {
    showStill();
    clipButton.hidden = true;
  });
}
for (const button of frames) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    showStill();
    clipButton.hidden = button.dataset.url !== 'blockbreak.html' || Boolean(clip.error);
    for (const frame of frames) frame.setAttribute('aria-pressed', String(frame === button));
    mainImage.src = button.dataset.frame;
    mainImage.alt = button.dataset.caption;
    const linkedImage = document.getElementById('still-link');
    const title = document.getElementById('still-title');
    linkedImage.href = title.href = button.dataset.url;
    linkedImage.setAttribute('aria-label', 'Open ' + button.dataset.name);
    title.textContent = button.dataset.name;
    if (!reducedMotion.matches) {
      for (const animation of mainImage.getAnimations()) animation.cancel();
      mainImage.animate([{clipPath:'inset(0 0 0 94%)', transform:'scale(1.06)'},{clipPath:'inset(0)', transform:'scale(1)'}],
        {duration:480, easing:'cubic-bezier(.2,.74,.24,1)'});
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
if ('IntersectionObserver' in window && !reducedMotion.matches) {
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

const stageSwitch = document.querySelector('.stage-switch');
if (stageSwitch) {
  const stageImage = document.getElementById('stage-image');
  const caption = document.getElementById('stage-caption');
  const secondFrame = new Image();
  secondFrame.src = stageSwitch.dataset.pressed;
  stageSwitch.addEventListener('click', () => {
    const showImpact = stageSwitch.getAttribute('aria-pressed') === 'false';
    const data = stageSwitch.dataset;
    stageImage.src = showImpact ? data.pressed : data.intact;
    document.getElementById('full-stage').href = stageImage.src;
    stageImage.alt = caption.textContent = showImpact ? data.lastCaption : data.firstCaption;
    stageSwitch.setAttribute('aria-pressed', String(showImpact));
    stageSwitch.textContent = showImpact ? data.reset : data.switch;
    if (!reducedMotion.matches) {
      stageImage.animate([{opacity:.68},{opacity:1}], {duration:230});
    }
  });
}

const modelTrack = document.querySelector('.model-track');
if (modelTrack) {
  const slides = Array.from(modelTrack.querySelectorAll('.model-frame'));
  const controls = document.querySelectorAll('[data-gallery-step]');
  const position = document.getElementById('model-position');
  function currentSlide() {
    const left = modelTrack.getBoundingClientRect().left;
    return slides.reduce((nearest, slide, index) =>
      Math.abs(slide.getBoundingClientRect().left-left) <
      Math.abs(slides[nearest].getBoundingClientRect().left-left) ? index : nearest, 0);
  }
  function moveTo(index) {
    modelTrack.scrollTo({
      left: slides[index].getBoundingClientRect().left - modelTrack.getBoundingClientRect().left + modelTrack.scrollLeft,
      behavior: reducedMotion.matches ? 'instant' : 'smooth'
    });
  }
  function updatePosition() {
    const active = currentSlide();
    position.textContent = (active + 1) + ' / ' + slides.length;
    controls[0].disabled = active === 0;
    controls[1].disabled = active === slides.length - 1;
  }
  for (const control of controls) {
    control.addEventListener('click', () => moveTo(Math.max(0, Math.min(slides.length - 1,
      currentSlide() + Number(control.dataset.galleryStep)))));
  }
  modelTrack.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    moveTo(Math.max(0, Math.min(slides.length - 1, currentSlide() + (event.key === 'ArrowRight' ? 1 : -1))));
  });
  modelTrack.addEventListener('scroll', updatePosition, {passive:true});
  window.addEventListener('resize', updatePosition);
  updatePosition();
}
