document.documentElement.classList.add('js');

// Lirios realistas: pétalos ondulados con borde blanco, centro rosa, pecas y estambres
let semilla = 7;
const rnd = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;

// Contorno de un pétalo: largo, ancho, curva de la punta y ondas del borde
function forma(L, W, curva, onda) {
  const lado = s => Array.from({ length: 25 }, (_, i) => {
    const t = i / 24;
    const w = W * Math.pow(Math.sin(Math.PI * Math.pow(t, .9)), .85);
    const r = Math.sin(t * 34 + s) * onda * Math.sin(Math.PI * t);
    return [(curva * t * t * t + s * (w + r)).toFixed(1), (-L * t).toFixed(1)];
  });
  return 'M' + [...lado(-1), ...lado(1).reverse()].join('L') + 'Z';
}

let nPetalo = 0;
function petalo([angulo, L, W, curva], fondo) {
  const borde = forma(L, W, curva, 2.6), id = 'p' + nPetalo++;
  const n = v => v.toFixed(1);
  const punto = (t, k) => [curva * t * t * t + k * W * Math.sin(Math.PI * t), -L * t];
  // pecas, algunas en relieve
  let pecas = '';
  for (let i = 0; i < 48; i++) {
    const t = .12 + rnd() * .52, [x, y] = punto(t, (rnd() - .5) * 1.1), r = .4 + rnd() * 1.2;
    pecas += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="#a30f52"/>`;
    if (i < 9 && t < .4) pecas += `<path d="M${n(x)} ${n(y)}l${n(rnd() * 4 - 2)} -5" stroke="#d93b80" stroke-width=".9"/>`;
  }
  // nervaduras finas
  let venas = '';
  [-.75, -.55, -.36, -.18, .18, .36, .55, .75].forEach(k => {
    const [mx, my] = punto(.45, k), [x, y] = punto(.82 + rnd() * .1, k * 1.2);
    venas += `M0 -6Q${n(mx)} ${n(my)} ${n(x)} ${n(y)}`;
  });
  // gotas de agua: sombra, cuerpo transparente y reflejo
  let gotas = '';
  for (let i = 0; i < 6; i++) {
    const [x, y] = punto(.38 + rnd() * .5, (rnd() - .5) * 1.2), r = 1 + rnd() * 1.5;
    gotas += `<circle cx="${n(x + .6)}" cy="${n(y + 1)}" r="${n(r)}" fill="#8c1450" opacity=".3"/>
      <circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="#fff" opacity=".35"/>
      <circle cx="${n(x - r * .35)}" cy="${n(y - r * .35)}" r="${n(r * .35)}" fill="#fff"/>`;
  }
  const centro = `M0 0Q-3 ${-L * .5} ${curva * .7} ${-L * .92}`;
  return `<g transform="rotate(${angulo})"><g class="abre">
    <path class="d" pathLength="1" d="${borde}" stroke="#ff9cc8" stroke-width=".8"/>
    <g class="relleno">
      <path d="${borde}" transform="translate(3 5)" fill="#2b0014" opacity=".4" style="filter:blur(4px)"/>
      <clipPath id="${id}"><path d="${borde}"/></clipPath>
      <path d="${borde}" fill="url(#borde)"/>
      <g clip-path="url(#${id})">
        <path d="${forma(L * .91, W * .66, curva * .8, 2)}" fill="url(#rosa)" style="filter:blur(3px)"/>
        <path d="M0 0Q${-W} ${-L * .45} ${curva * .6} ${-L}Q-6 ${-L * .5} 0 0Z" fill="#8e0f4c" opacity=".2" style="filter:blur(4px)"/>
        <path d="M5 -10Q${W * .4} ${-L * .5} ${curva * .8 + 6} ${-L * .86}" stroke="#fff" stroke-width="7" opacity=".4" style="filter:blur(4px)"/>
        <path d="${venas}" stroke="#c2286e" stroke-width=".55" opacity=".5"/>
        <path d="${centro}" stroke="#c4145f" stroke-width="4" opacity=".7"/>
        <path d="${centro}" transform="translate(1.6 0)" stroke="#ffc6de" stroke-width="1"/>
        ${pecas}
        <path d="M-7 0Q-1 ${-L * .55} 7 0Z" fill="#b9d45c" style="filter:blur(1.5px)"/>
        <path d="${borde}" stroke="#fff" stroke-width="3" opacity=".85"/>
        ${fondo ? `<path d="${borde}" fill="#5a0a33" opacity=".22"/>` : ''}
        ${gotas}
      </g>
    </g>
  </g></g>`;
}

const estambre = ([x, y], grueso, cabeza) => {
  const d = `M0 0C${x * .05} ${y * .45} ${x * .5} ${y * .95} ${x} ${y}`;
  const polen = Array.from({ length: 8 }, () =>
    `<circle cx="${x + (rnd() - .5) * cabeza * 1.8}" cy="${y + (rnd() - .5) * cabeza}" r=".9" fill="#d98a2b"/>`).join('');
  return `<path class="d" pathLength="1" d="${d}" stroke="#7f9a32" stroke-width="${grueso + 1}"/>
    <path class="d" pathLength="1" d="${d}" stroke="#e4f08f" stroke-width="${grueso * .6}"/>
    <g class="relleno"><ellipse cx="${x}" cy="${y}" rx="${cabeza}" ry="${cabeza * .48}" fill="#7a3512" transform="rotate(${x} ${x} ${y})"/>${polen}</g>`;
};

const pistilo = `<path class="d" pathLength="1" d="M0 0C2 -45 4 -85 24 -100" stroke="#a9c247" stroke-width="4"/>
  <g class="relleno" fill="#6f8a2c"><circle cx="21" cy="-101" r="4.5"/><circle cx="28" cy="-103" r="4.5"/><circle cx="26" cy="-97" r="4.5"/><circle cx="24" cy="-103" r="1.5" fill="#dcea8a"/></g>`;

function flor(x, y, escala, giro) {
  // tres sépalos angostos detrás y tres pétalos anchos delante
  const atras = [[0, 114, 25, 17], [122, 110, 24, 24], [238, 112, 25, -22]];
  const frente = [[62, 108, 38, 20], [180, 114, 40, -16], [300, 106, 38, -20]];
  return `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${escala} ${escala * .9})">
    ${atras.map(p => petalo(p, true)).join('')}${frente.map(p => petalo(p, false)).join('')}
    <circle class="relleno" r="9" fill="#a8c44a" style="filter:blur(4px)"/>
    ${[[-48, -46], [-30, -68], [-10, -80], [30, -62], [48, -38]].map(p => estambre(p, 2.2, 7.5)).join('')}
    ${pistilo}
  </g>`;
}

const pimpollo = `<path class="d" pathLength="1" d="M141 225C185 205 222 150 232 78" stroke="#57873a" stroke-width="4.5"/>
  <g class="relleno" transform="translate(232 80) rotate(14)">
    <path d="M0 0C-20 -15 -17 -52 1 -72C19 -52 20 -15 0 0Z" fill="url(#capullo)"/>
    <path d="M0 0Q-9 -35 1 -70M0 0Q10 -35 2 -68" stroke="#fff" stroke-width="1" opacity=".55"/>
  </g>`;

const hoja = d => `<g class="relleno"><path d="${d}Z" fill="url(#verde)"/></g>
  <path class="d" pathLength="1" d="${d}" stroke="#4f9e5c" stroke-width="1"/>`;

const lirio = () => `<svg viewBox="0 0 280 420">
  <defs>
    <radialGradient id="borde" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="115">
      <stop offset="0" stop-color="#eef3b8"/><stop offset=".35" stop-color="#ffd3e5"/><stop offset="1" stop-color="#fff6fa"/></radialGradient>
    <radialGradient id="rosa" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="105">
      <stop offset=".08" stop-color="#f6e6c0"/><stop offset=".35" stop-color="#ee4d93"/><stop offset=".7" stop-color="#f576ad"/><stop offset="1" stop-color="#ffb9d6"/></radialGradient>
    <linearGradient id="verde" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#4c8a43"/><stop offset="1" stop-color="#143d22"/></linearGradient>
    <linearGradient id="capullo" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#8fae4c"/><stop offset=".45" stop-color="#f7b5d0"/><stop offset="1" stop-color="#e0448a"/></linearGradient>
  </defs>
  <path class="d" pathLength="1" d="M140 130C152 215 128 300 142 420" stroke="#4d7f35" stroke-width="7"/>
  ${hoja('M138 290C90 255 40 265 5 310C55 305 95 312 138 290')}
  ${hoja('M140 335C185 280 235 275 278 290C235 305 200 345 140 335')}
  ${pimpollo}
  ${flor(158, 268, .76, 24)}
  ${flor(136, 128, 1.12, -12)}
</svg>`;
const flores = [...document.querySelectorAll('.lirio')];
flores.forEach(f => f.innerHTML = lirio());
document.getElementById('luces').innerHTML = '<i></i>'.repeat(11);

// Aparición gradual de textos y foto
const ver = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) e.target.classList.add('visible');
}), { threshold: .2 });
document.querySelectorAll('main p:not(.baja), figure').forEach(el => ver.observe(el));

// Scroll: florecimiento, nieve y Navidad
const tramo = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
let p = 0;
function alBajar() {
  p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const raiz = document.documentElement.style;
  flores[0].style.setProperty('--d', tramo(p, .02, .24));
  flores[1].style.setProperty('--d', tramo(p, .06, .30));
  raiz.setProperty('--navidad', tramo(p, .58, .75));
  // En el final los lirios se atenúan mientras se lee y vuelven a brillar al final
  flores.forEach(f => f.style.opacity = 1 - tramo(p, .18, .3) * .35 + tramo(p, .85, 1) * .25);
}
// Cambio de foto según cuánto se avanzó dentro del final
const final = document.querySelector('.final');
function cambiarFoto() {
  const r = final.getBoundingClientRect();
  const avance = -r.top / Math.max(1, r.height - innerHeight);
  document.documentElement.style.setProperty('--ellos', tramo(avance, .4, .75));
}
addEventListener('scroll', cambiarFoto, { passive: true });
addEventListener('resize', cambiarFoto);
cambiarFoto();
addEventListener('scroll', alBajar, { passive: true });

// Nieve y destellos
const lienzo = document.getElementById('cielo'), c = lienzo.getContext('2d');
let an, al;
function medir() {
  const r = Math.min(devicePixelRatio || 1, 2);
  an = lienzo.clientWidth; al = lienzo.clientHeight;
  lienzo.width = an * r; lienzo.height = al * r;
  c.setTransform(r, 0, 0, r, 0, 0);
  alBajar();
}
addEventListener('resize', medir);
medir();
const azar = () => Math.random();
const copos = Array.from({ length: 90 }, () => ({ x: azar(), y: azar(), r: .8 + azar() * 2, v: .25 + azar() * .6, f: azar() * 7 }));
const brillos = Array.from({ length: 22 }, (_, i) => ({ lado: i % 2, x: azar(), y: azar(), f: azar() * 7 }));
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches ? .4 : 1;

function dibujar(t) {
  c.clearRect(0, 0, an, al);
  const cuantos = Math.round(copos.length * tramo(p, .38, .8));
  c.fillStyle = '#fff';
  copos.slice(0, cuantos).forEach(k => {
    k.y += k.v * calma / al;
    if (k.y > 1) { k.y = 0; k.x = azar(); }
    c.globalAlpha = .65;
    c.beginPath();
    c.arc(k.x * an + Math.sin(t / 1400 + k.f) * 12, k.y * al, k.r, 0, 7);
    c.fill();
  });
  // Destellos rosas alrededor de cada flor
  const cajas = flores.map(f => f.getBoundingClientRect());
  c.strokeStyle = '#ff8cc0';
  brillos.forEach(b => {
    const caja = cajas[b.lado];
    const x = caja.left + b.x * caja.width, y = caja.top + b.y * caja.height * .75;
    const a = Math.max(0, Math.sin(t / 700 * calma + b.f)) * tramo(p, .08, .28);
    const s = 2 + a * 4;
    c.globalAlpha = a;
    c.beginPath();
    c.moveTo(x - s, y); c.lineTo(x + s, y);
    c.moveTo(x, y - s); c.lineTo(x, y + s);
    c.stroke();
  });
  requestAnimationFrame(dibujar);
}
requestAnimationFrame(dibujar);
