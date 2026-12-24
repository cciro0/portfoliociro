// Animación de escritura del título
const typed = document.getElementById('typed');
const word = 'Ciro Maydana';
const [first, last] = ['first', 'last'].map(name => typed.appendChild(Object.assign(document.createElement('span'), { className: name })));
// "Ciro " va en Thin y "Maydana" en Black
function write(n) {
  first.textContent = word.slice(0, Math.min(n, 5));
  last.textContent = word.slice(5, n);
}
if (matchMedia('(prefers-reduced-motion: reduce)').matches) write(word.length);
else {
  let i = 0;
  (function type() {
    write(++i);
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

// En PC, el fondo también sigue al mouse
const target = { x: 0, y: 0 }, mouse = { x: 0, y: 0 };
if (matchMedia('(pointer: fine)').matches && !still) addEventListener('pointermove', e => {
  target.x = e.clientX / innerWidth - .5;
  target.y = e.clientY / innerHeight - .5;
});
(function drift() {
  mouse.x += (target.x - mouse.x) * .05;
  mouse.y += (target.y - mouse.y) * .05;
  // El retraso respecto del scroll da la sensación de arrastre
  current += ((still ? 0 : scrollY) - current) * .06;
  bubbles.forEach(({ el, y, size, speed }) => {
    const span = innerHeight + size * 2; // al salir por arriba, reaparece abajo
    const pos = ((y * innerHeight - current * speed + size) % span + span) % span - size;
    el.style.transform = `translate3d(${mouse.x * size * speed * .5}px, ${pos + mouse.y * size * speed * .5}px, 0)`;
  });
  requestAnimationFrame(drift);
})();

// Aparición suave de cada elemento al entrar en pantalla
if (!still) {
  const reveal = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach(({ target }, i) => {
      target.style.setProperty('--delay', `${i * .09}s`);
      target.classList.add('visible');
      reveal.unobserve(target);
    });
  }, { threshold: .15 });
  document.querySelectorAll('section .eyebrow, h2, .hint, .photo, .bio, li, .clip, .btn, .foot').forEach(el => {
    el.classList.add('reveal');
    reveal.observe(el);
  });
}
