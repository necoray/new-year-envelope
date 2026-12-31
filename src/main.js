const envelopeScreen = document.querySelector('#envelope-screen');
const greeting = document.querySelector('#greeting');
const openEnvelopeButton = document.querySelector('#open-envelope');
const agreementDialog = document.querySelector('#agreement-dialog');
const openAgreementButton = document.querySelector('#open-agreement');
const closeAgreementButton = document.querySelector('#close-agreement');
const acceptAndCloseButton = document.querySelector('#accept-and-close');
const music = document.querySelector('#holiday-music');
const musicToggle = document.querySelector('#music-toggle');
const musicLabel = document.querySelector('#music-label');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let opened = false;
let snowFrame;
let snowflakes = [];
const canvas = document.querySelector('#snow');
const context = canvas.getContext('2d');

function openAgreement() {
  agreementDialog.showModal();
}

function closeAgreement() {
  agreementDialog.close();
}

openAgreementButton.addEventListener('click', openAgreement);
closeAgreementButton.addEventListener('click', closeAgreement);
acceptAndCloseButton.addEventListener('click', closeAgreement);
agreementDialog.addEventListener('click', (event) => {
  const bounds = agreementDialog.getBoundingClientRect();
  const outside = event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom;
  if (outside) closeAgreement();
});

function updateMusicControl() {
  const playing = !music.paused && !music.ended;
  musicToggle.setAttribute('aria-pressed', String(playing));
  musicToggle.setAttribute('aria-label', playing ? 'Выключить музыку' : 'Включить музыку');
  musicLabel.textContent = playing ? 'Музыка включена' : 'Включить музыку';
}

async function playMusic() {
  music.volume = 0.62;
  try {
    await music.play();
  } catch {
    musicLabel.textContent = 'Включить музыку';
  }
  updateMusicControl();
}

music.addEventListener('play', updateMusicControl);
music.addEventListener('pause', updateMusicControl);
music.addEventListener('error', () => {
  musicToggle.setAttribute('aria-pressed', 'false');
  musicToggle.setAttribute('aria-label', 'Повторить загрузку музыки');
  musicLabel.textContent = 'Повторить музыку';
});

musicToggle.addEventListener('click', async () => {
  if (music.paused) {
    await playMusic();
  } else {
    music.pause();
  }
});

function resizeSnow() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  createSnowflakes();
}

function createSnowflakes() {
  const count = Math.min(90, Math.max(35, Math.round(window.innerWidth / 13)));
  snowflakes = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    radius: Math.random() * 1.9 + 0.7,
    speed: Math.random() * 0.48 + 0.22,
    drift: Math.random() * 0.45 + 0.12,
    phase: Math.random() * Math.PI * 2,
    opacity: Math.random() * 0.5 + 0.35,
  }));
}

function drawSnow(animate = true) {
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  for (const flake of snowflakes) {
    context.beginPath();
    context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
    context.fillStyle = `rgba(248, 247, 238, ${flake.opacity})`;
    context.fill();
    if (animate) {
      flake.phase += 0.007;
      flake.y += flake.speed;
      flake.x += Math.sin(flake.phase) * flake.drift;
      if (flake.y > window.innerHeight + 5) {
        flake.y = -5;
        flake.x = Math.random() * window.innerWidth;
      }
      if (flake.x < -5) flake.x = window.innerWidth + 5;
      if (flake.x > window.innerWidth + 5) flake.x = -5;
    }
  }
  if (animate && opened && !document.hidden) {
    snowFrame = requestAnimationFrame(() => drawSnow(true));
  }
}

function startSnow() {
  cancelAnimationFrame(snowFrame);
  resizeSnow();
  drawSnow(!reducedMotion.matches);
}

openEnvelopeButton.addEventListener('click', async () => {
  if (opened) return;
  opened = true;
  openEnvelopeButton.disabled = true;
  envelopeScreen.classList.add('is-opening');
  greeting.hidden = false;
  document.title = 'С Новым годом!';
  startSnow();
  await playMusic();
  window.setTimeout(() => {
    envelopeScreen.hidden = true;
    musicToggle.focus({ preventScroll: true });
  }, reducedMotion.matches ? 0 : 350);
});

window.addEventListener('resize', () => {
  if (opened) resizeSnow();
});

document.addEventListener('visibilitychange', () => {
  if (!opened) return;
  if (document.hidden) {
    cancelAnimationFrame(snowFrame);
  } else if (!reducedMotion.matches) {
    drawSnow(true);
  }
});

reducedMotion.addEventListener('change', () => {
  if (opened) startSnow();
});
