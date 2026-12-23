// Animación de escritura del título
const typed = document.getElementById('typed');
const word = 'portfolio';
if (matchMedia('(prefers-reduced-motion: reduce)').matches) typed.textContent = word;
else {
  let i = 0;
  (function type() {
    typed.textContent = word.slice(0, ++i);
    if (i < word.length) setTimeout(type, 170);
  })();
}

// Reproduce solo los videos visibles en pantalla
const observer = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
  if (isIntersecting) target.play().catch(() => {});
  else { target.pause(); target.muted = true; }
}), { threshold: 0.3 });

// Crea las tarjetas: videos/short-01.mp4 ... videos/long-02.mp4
document.querySelectorAll('.grid').forEach(grid => {
  const { prefix, count } = grid.dataset;
  for (let n = 1; n <= count; n++) {
    const file = `videos/${prefix}-${String(n).padStart(2, '0')}.mp4`;
    const card = document.createElement('button');
    card.className = 'clip';
    const video = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'metadata', src: file });
    const label = document.createElement('span');
    label.textContent = `Video ${String(n).padStart(2, '0')}`;
    video.onerror = () => { card.classList.add('empty'); label.textContent = `Falta ${file}`; };
    card.onclick = () => {
      const unmute = video.muted;
      document.querySelectorAll('.clip video').forEach(v => v.muted = true);
      video.muted = !unmute;
      video.play().catch(() => {});
    };
    card.append(video, label);
    grid.append(card);
    observer.observe(video);
  }
});

// Burbujas con efecto de arrastre al hacer scroll
// [tipo, x %, y %, tamaño px, velocidad]
const layer = document.getElementById('bubbles');
const bubbles = [
  ['ring', 98, 5, 340, .18], ['orb', 6, 28, 380, .1], ['ring', 12, 68, 170, .35],
  ['orb', 82, 60, 260, .25], ['orb', 38, 95, 300, .45], ['ring', 90, 110, 110, .55],
  ['orb', 60, 20, 180, .06], ['dot', 18, 15, 4, .7], ['dot', 74, 45, 5, .5],
  ['dot', 8, 80, 4, .3], ['dot', 55, 75, 3, .8], ['dot', 92, 90, 4, .4]
].map(([type, x, y, size, speed]) => {
  const el = document.createElement('i');
  el.className = type;
  el.style.cssText = `left:${x}%;--s:${size}px`;
  layer.append(el);
  return { el, y: y / 100, size, speed };
});

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let current = scrollY;
(function drift() {
  // El retraso respecto del scroll da la sensación de arrastre
  current += ((still ? 0 : scrollY) - current) * .06;
  bubbles.forEach(({ el, y, size, speed }) => {
    const span = innerHeight + size * 2; // al salir por arriba, reaparece abajo
    const pos = ((y * innerHeight - current * speed + size) % span + span) % span - size;
    el.style.transform = `translate3d(0, ${pos}px, 0)`;
  });
  requestAnimationFrame(drift);
})();
