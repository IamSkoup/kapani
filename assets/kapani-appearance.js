(() => {
  'use strict';

  const root = document.documentElement;
  const designKey = 'kapani:designMode';
  const snowKey = 'kapani:snowEnabled';
  const snowToggle = document.getElementById('kapaniSnowToggle');
  const designToggle = document.getElementById('kapaniDesignToggle');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function save(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (_) {
      return false;
    }
  }

  let snowEnabled = true;
  try {
    snowEnabled = localStorage.getItem(snowKey) !== 'false';
  } catch (_) {}

  let canvas;
  let ctx;
  let sprite;
  let frameId = 0;
  let lastFrame = 0;
  let width = 0;
  let height = 0;
  let flakes = [];
  const random = (min, max) => min + Math.random() * (max - min);

  function createFlake(scattered) {
    const depth = Math.random() ** 2;
    return {
      x: random(0, width),
      y: scattered ? random(0, height) : -8,
      size: 1.4 + depth * 6.4,
      speed: 15 + depth * 40 + random(0, 12),
      sway: random(3, 15),
      drift: random(-4, 10),
      phase: random(0, Math.PI * 2),
      frequency: random(.65, 1.65),
      opacity: random(.22, .48) + depth * .16
    };
  }

  function resize() {
    if (!ctx || !frameId) return;
    width = window.innerWidth;
    height = window.innerHeight;
    const pixelRatio = Math.min(1.5, window.devicePixelRatio || 1);
    canvas.width = Math.ceil(width * pixelRatio);
    canvas.height = Math.ceil(height * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const count = Math.min(width < 700 ? 36 : 118, Math.max(18, Math.round(width * height / 13500)));
    flakes = Array.from({length: count}, () => createFlake(true));
  }

  function draw(time) {
    frameId = requestAnimationFrame(draw);
    if (lastFrame && time - lastFrame < 29) return;
    const elapsed = lastFrame ? Math.min((time - lastFrame) / 1000, .05) : 0;
    lastFrame = time;
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < flakes.length; i++) {
      const flake = flakes[i];
      flake.y += flake.speed * elapsed;
      flake.x += (flake.drift + Math.sin(flake.phase + time * flake.frequency / 1000) * flake.sway) * elapsed;
      if (flake.x < -8) flake.x = width + 8;
      if (flake.x > width + 8) flake.x = -8;
      if (flake.y > height + 8) flakes[i] = createFlake(false);
      ctx.globalAlpha = flake.opacity;
      ctx.drawImage(sprite, flake.x, flake.y, flake.size, flake.size);
    }
  }

  function stopSnow() {
    if (!frameId) return;
    cancelAnimationFrame(frameId);
    frameId = 0;
    lastFrame = 0;
    flakes = [];
    canvas.remove();
    canvas.width = canvas.height = 0;
  }

  function syncSnow() {
    snowToggle.setAttribute('aria-checked', String(snowEnabled));
    snowToggle.querySelector('strong').textContent = snowEnabled ? 'Вкл' : 'Выкл';
    if (!snowEnabled || document.hidden || reduceMotion.matches) {
      stopSnow();
      return;
    }
    if (frameId) return;

    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'kapani-snow';
      canvas.setAttribute('aria-hidden', 'true');
      ctx = canvas.getContext('2d');
      if (!ctx) return;

      sprite = document.createElement('canvas');
      sprite.width = sprite.height = 16;
      const brush = sprite.getContext('2d');
      const gradient = brush.createRadialGradient(8, 8, 0, 8, 8, 8);
      gradient.addColorStop(0, '#fff');
      gradient.addColorStop(.36, '#e4f1ffdf');
      gradient.addColorStop(1, '#c6e4ff00');
      brush.fillStyle = gradient;
      brush.fillRect(0, 0, 16, 16);
    }
    if (!ctx) return;

    document.body.append(canvas);
    frameId = requestAnimationFrame(draw);
    resize();
  }

  designToggle.querySelector('strong').textContent = root.dataset.design === 'forest' ? 'Старый' : 'Новый';
  designToggle.addEventListener('click', () => {
    const next = root.dataset.design === 'forest' ? 'winter' : 'forest';
    if (save(designKey, next)) location.reload();
  });
  snowToggle.addEventListener('click', () => {
    snowEnabled = !snowEnabled;
    save(snowKey, String(snowEnabled));
    syncSnow();
  });
  snowToggle.parentElement.hidden = false;
  reduceMotion.addEventListener('change', syncSnow);
  document.addEventListener('visibilitychange', syncSnow);
  window.addEventListener('resize', resize, {passive: true});
  window.addEventListener('pagehide', stopSnow);
  window.addEventListener('pageshow', syncSnow);
  window.addEventListener('storage', event => {
    if (event.key === snowKey || event.key === null) {
      snowEnabled = event.newValue !== 'false';
      syncSnow();
    }
  });
  syncSnow();
})();
