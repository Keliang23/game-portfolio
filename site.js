let mainImage = document.querySelector('.hero-image');
const frames = Array.from(document.querySelectorAll('[data-frame]'));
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
const spread = document.querySelector('.feature-spread');
let requestedFrame = frames[0];
let finishTurn = () => {};
for (const button of frames) {
  button.addEventListener('click', async () => {
    if (requestedFrame === button) return;
    requestedFrame = button;
    const previous = frames.find(frame => frame.getAttribute('aria-pressed') === 'true');
    if (previous === button) return;
    const nextImage = new Image();
    nextImage.className = 'hero-image';
    nextImage.alt = button.dataset.caption;
    nextImage.src = button.dataset.frame;
    try {
      await nextImage.decode();
    } catch {
      if (requestedFrame === button) requestedFrame = previous;
      return;
    }
    if (requestedFrame !== button) return;
    finishTurn();
    showStill();
    const oldWash = getComputedStyle(spread).backgroundColor;
    clipButton.hidden = button.dataset.url !== 'blockbreak.html' || Boolean(clip.error);
    for (const frame of frames) frame.setAttribute('aria-pressed', String(frame === button));
    const outgoing = mainImage;
    outgoing.replaceWith(nextImage);
    mainImage = nextImage;
    const linkedImage = document.getElementById('still-link');
    const title = document.getElementById('still-title');
    linkedImage.href = title.href = button.dataset.url;
    linkedImage.setAttribute('aria-label', 'Open ' + button.dataset.name);
    title.textContent = button.dataset.name;
    document.getElementById('still-caption').textContent = button.dataset.caption;
    const wash = spread.querySelector('.menu-wash');
    if (reducedMotion.matches || !wash) return;

    // Slide two real stills over the new ink, leaving a stripe between them.
    const direction = frames.indexOf(button) > frames.indexOf(previous) ? 1 : -1;
    const timing = {duration: 820, easing: 'cubic-bezier(.55,.04,.22,1)', fill: 'both'};
    const move = amount => ({transform: 'translateX(' + amount * direction + '%)'});
    outgoing.alt = '';
    nextImage.before(outgoing);
    wash.style.background = oldWash;
    const animations = [
      outgoing.animate([move(0), {...move(-104), offset: .88}, move(-104)], timing),
      nextImage.animate([move(104), {...move(104), offset: .12}, move(0)], timing),
      wash.animate([move(0), move(-101)], timing),
      title.parentElement.animate([{backgroundColor: oldWash}, {backgroundColor: getComputedStyle(title.parentElement).backgroundColor}], timing)
    ];
    const clear = () => {
      for (const animation of animations) animation.cancel();
      outgoing.remove();
      wash.style.background = '';
      finishTurn = () => {};
    };
    finishTurn = clear;
    animations[1].onfinish = () => { if (finishTurn === clear) clear(); };
  });
}
reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) finishTurn(); });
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

function mountGameReel(reel) {
  const stage = reel.querySelector('.reel-stage');
  const viewport = reel.querySelector('.reel-window');
  const track = reel.querySelector('.reel-track');
  const cards = Array.from(track.children);
  const controls = reel.querySelector('.reel-controls');
  const [back, forward] = controls.querySelectorAll('button');
  const count = controls.querySelector('output');
  const header = document.querySelector('.site-head');
  let stride = 0, travel = 0, top = 0, current = -1, scheduled = false;
  let lastProgress;

  function render() {
    scheduled = false;
    const mode = reel.dataset.mode;
    if (!mode || !stride) return;
    const last = cards.length - 1;
    let progress;
    if (mode === 'pinned') {
      const raw = Math.max(0, Math.min(last, (top - reel.getBoundingClientRect().top) / travel * last));
      // Let each poster settle briefly between sweeps, in either direction.
      const phase = Math.max(0, Math.min(1, (raw % 1 - .10) / .80));
      progress = Math.floor(raw) + phase * phase * (3 - 2 * phase);
    } else {
      progress = Math.max(0, Math.min(last, viewport.scrollLeft / stride));
    }
    if (progress === lastProgress) return;
    lastProgress = progress;
    if (mode === 'pinned') track.style.transform = 'translate3d(' + (-progress * stride) + 'px,0,0)';
    cards.forEach((card, i) => {
      card.style.setProperty('--drift', (Math.max(-1, Math.min(1, progress-i)) * 5.3) + '%');
    });
    const index = Math.round(progress);
    if (index !== current) {
      current = index;
      count.textContent = (index + 1) + ' / ' + cards.length;
      back.disabled = index === 0;
      forward.disabled = index === last;
    }
  }
  function schedule() {
    if (!scheduled && reel.dataset.mode) {
      scheduled = true;
      requestAnimationFrame(render);
    }
  }
  function layout() {
    lastProgress = undefined;
    if (reducedMotion.matches) {
      delete reel.dataset.mode;
      reel.style.height = track.style.transform = '';
      controls.hidden = true;
      viewport.scrollLeft = 0;
      current = -1;
      return;
    }
    controls.hidden = false;
    top = header.offsetHeight + 8;
    reel.style.setProperty('--reel-top', top + 'px');
    const wide = window.innerWidth >= 900;
    const oldMode = reel.dataset.mode;
    reel.dataset.mode = wide ? 'pinned' : 'swipe';
    const stageHeight = stage.offsetHeight;
    if (stageHeight + top + 8 > window.innerHeight) reel.dataset.mode = 'swipe';
    const pinned = reel.dataset.mode === 'pinned';
    stride = viewport.clientWidth + parseFloat(getComputedStyle(track).columnGap);
    travel = Math.round(window.innerHeight * .70) * (cards.length - 1);
    reel.style.height = pinned ? stageHeight + travel + 'px' : '';
    if (!pinned) track.style.transform = '';
    if (pinned && oldMode !== 'pinned') viewport.scrollLeft = 0;
    render();
  }
  function goTo(index, behavior) {
    if (reel.dataset.mode === 'pinned') {
      window.scrollTo({top: window.scrollY + reel.getBoundingClientRect().top - top + travel * index / (cards.length - 1), behavior});
    } else {
      viewport.scrollTo({left: stride * index, behavior});
    }
  }
  for (const button of [back, forward]) {
    button.addEventListener('click', () => goTo(Math.max(0, Math.min(cards.length-1, current + Number(button.dataset.reelStep))), 'smooth'));
  }
  track.addEventListener('focusin', event => {
    if (!reel.dataset.mode || !event.target.matches(':focus-visible')) return;
    const index = cards.indexOf(event.target.closest('.card'));
    if (index >= 0) goTo(index, 'instant');
  });
  window.addEventListener('scroll', schedule, {passive:true});
  viewport.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', layout);
  reducedMotion.addEventListener('change', layout);
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(stage);
  layout();
}
const gameReel = document.querySelector('.game-reel');
if (gameReel) mountGameReel(gameReel);
