import { ROOMS } from '../villa.js';
import { DAYS, PINS, MONTHS } from './data.js';
import { CONTACT, MAX_GUESTS } from './config.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// ---------- nav ----------
const nav = $('#nav'), links = $('#links'), menu = $('#menu');
const setMenu = v => { links.classList.toggle('open', v); menu.setAttribute('aria-expanded', v); };
menu.onclick = () => setMenu(!links.classList.contains('open'));
links.onclick = () => setMenu(false);
addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); menu.focus(); } });
document.addEventListener('click', e => { if (!nav.contains(e.target)) setMenu(false); });

// ---------- opening video ----------
// A still is shown first. The video comes after the page has loaded, and never for visitors who asked for less motion or less data.
{
  const film = $('#film'), hold = $('#hold'), tall = matchMedia('(orientation: portrait)'); let video = null, held = false, seen = true;
  const play = () => { if (!video) return; if (held || !seen) video.pause(); else video.play().catch(() => {}); };
  const load = () => {
    video?.pause(); video?.removeAttribute('src'); video?.load(); video?.remove(); video = null; hold.hidden = true;
    if (calm.matches || navigator.connection?.saveData) return;
    const v = video = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.tabIndex = -1; v.setAttribute('aria-hidden', 'true');
    v.addEventListener('playing', () => { v.classList.add('on'); hold.hidden = false; }, { once: true });
    v.src = `hero/${tall.matches ? 'tall' : 'wide'}.mp4`; film.append(v); play();
  };
  hold.onclick = () => { held = !held; hold.classList.toggle('off', held); hold.setAttribute('aria-label', held ? 'Play the video' : 'Pause the video'); play(); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; play(); }).observe(film);
  tall.addEventListener('change', load); calm.addEventListener('change', load);
  if (document.readyState === 'complete') load(); else addEventListener('load', load, { once: true });
}

// ---------- tabs ----------
function tabs(list, pick) {
  const b = [...list.querySelectorAll('[role=tab]')];
  const set = (i, focus) => { b.forEach((x, j) => { x.setAttribute('aria-selected', i === j); x.tabIndex = i === j ? 0 : -1; }); if (focus) b[i].focus(); pick(i); };
  b.forEach((x, i) => { x.onclick = () => set(i); x.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); set((i + d + b.length) % b.length, true); } }; });
}

// ---------- days ----------
$('#dayTabs').innerHTML = DAYS.map((d, i) => `<button role="tab" id="d${i}" aria-controls="dayPanel" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${d.tab}</button>`).join('');
function day(i) {
  const d = DAYS[i], panel = $('#dayPanel'); panel.setAttribute('aria-labelledby', `d${i}`);
  panel.innerHTML = `<div class="dayCard"><img loading="lazy" src="photos/${d.photo}.webp" srcset="photos/${d.photo}-s.webp 960w, photos/${d.photo}.webp 1440w" sizes="(max-width:760px) 100vw, 45vw" width="1440" height="1080" alt="${d.alt}"><p>${d.text}</p></div>
  <ol class="line">${d.stops.map(([t, n, x]) => `<li><time>${t}</time><div><h3>${n}</h3><p>${x}</p></div></li>`).join('')}</ol>`;
}
tabs($('#dayTabs'), day); day(0);

// ---------- floor plan, drawn from the same numbers as the 3D model ----------
const V = { x: -9.4, y: -6.5, w: 18.6, h: 11.9 };
{
  const r = (x0, x1, z0, z1, f, q = 0, more = '') => `<rect x="${x0}" y="${z0}" width="${x1 - x0}" height="${z1 - z0}" rx="${q}" fill="${f}" ${more}/>`, thin = 'stroke="#18211e" stroke-width=".03"';
  const plant = (x, z, s) => `<circle cx="${x}" cy="${z}" r="${s}" fill="#c3cfc0" stroke="#7f937e" stroke-width=".03"/>`;
  const bed = (x0, x1, z0, z1) => r(x0, x1, z0, z1, '#fff', .04, thin) + r(x0 + .12, x0 + .55, z0 + .15, z0 + .95, '#fff', .06, thin) + r(x0 + .12, x0 + .55, z1 - .95, z1 - .15, '#fff', .06, thin) + r(x0 + .75, x1 - .02, z0 + .02, z1 - .02, '#e3e6e1');
  const text = (x, y, t) => `<text x="${x}" y="${y}">${t}</text>`;
  // Measuring lines, as on a building plan: a line with a tick at each end and the size in the middle.
  const across = (x0, x1, z, t) => `<path d="M${x0} ${z}H${x1}M${x0} ${z - .12}v.24M${x1} ${z - .12}v.24"/><text x="${(x0 + x1) / 2}" y="${z - .16}">${t}</text>`;
  const down = (x, z0, z1, t) => `<path d="M${x} ${z0}V${z1}M${x - .12} ${z0}h.24M${x - .12} ${z1}h.24"/><text transform="translate(${x - .16} ${(z0 + z1) / 2}) rotate(-90)">${t}</text>`;
  $('#planSvg').setAttribute('viewBox', `${V.x} ${V.y} ${V.w} ${V.h}`);
  $('#planSvg').innerHTML = r(-9.2, -6.95, -5.4, 3.42, '#dfe5db') + r(6.2, 7.6, -5.4, 3.42, '#e3e4df')
    + Array.from({ length: 7 }, (_, i) => r(7.6 + i * .2, 7.8 + i * .2, -5.4, -4.35, '#eceeea', 0, thin)).join('')
    + r(-6.95, 0, -5.4, 3.42, '#18211e') + r(-.2, 6.2, -4.5, 4.43, '#18211e')
    + ROOMS.map(o => r(...o.box, o.id === 'court' ? '#dcded9' : '#fbfbf9')).join('')
    + [[-.25, .05, -1.31, 0], [-2.7, -2.5, -.86, .17], [-2.7, -2.5, .37, 1.2], [-2.7, -2.5, -2.23, -1.37], [-2.7, -2.5, -4.58, -3.76], [5.95, 6.25, -1.31, -.16], [.28, 5.57, -.02, .22], [-7, -6.7, -3.75, -2.05], [-7, -6.2, -.55, 1.85]].map(d => r(...d, '#fbfbf9')).join('')
    + r(3.256, 6.02, -4.32, -1.29, '#e3e6e1', 0, thin) + r(3.45, 5.85, -4.15, -1.5, '#cfd3cd') + r(3.45, 4.1, -4.15, -1.5, '#fff', .05, thin) + r(3.45, 5.85, -4.15, -3.5, '#fff', .05, thin)
    + r(0, .62, -4.32, -1.5, '#e3e6e1', 0, thin) + r(1.585, 2.44, -4.32, -1.48, '#fff', 0, thin) + [-3.95, -3.25, -2.55, -1.85].map(z => r(2.55, 2.95, z - .22, z + .22, '#fff', .06, thin)).join('')
    + r(1.35, 5.88, 1.01, 3.25, '#fbfbf9', 0, thin) + r(1.55, 5.68, 1.21, 3.05, '#0e5a55') + `<path d="M${Array.from({ length: 11 }, (_, i) => `${1.894 + i * .344} 1.21V3.05`).join('M')}M${[1.578, 1.946, 2.314, 2.682].map(z => `1.55 ${z}H5.68`).join('M')}" stroke="#fff" stroke-opacity=".16" stroke-width=".02"/>`
    + [1.7, 2.4, 3.1, 3.8, 4.5, 5.2, 5.75].map((x, i) => plant(x, 3.78, i % 2 ? .26 : .2)).join('') + bed(-5.62, -3.8, 1.15, 3.25) + bed(-6.22, -4.4, -3.23, -1.13)
    + [[-8.7, -4.6, .34], [-8.6, -3.6, .26], [-8.75, -2.2, .34], [-8.6, 1.5, .3], [-8.75, 2.5, .36]].map(q => plant(...q)).join('')
    + text(-8.05, .35, 'Garden') + text(4.6, -.55, 'Living and dining') + text(-1.28, -1.3, 'Hallway') + text(3.6, .72, 'Pool court') + text(8.3, -3.95, 'Steps')
    + `<g class="size">${across(0, 6.02, -5, '6.0 m')}${across(-6.78, -2.68, -5.75, '4.1 m')}${across(1.55, 5.68, 4.95, 'Pool, 4.1 m')}${across(-6.28, -2.68, 3.95, '3.6 m')}${down(8.2, .2, 4.28, '4.1 m')}</g>`;
}
const pct = p => [(p.x - V.x) / V.w * 100, (p.z - V.y) / V.h * 100], tip = $('#tip');
$('#pins').innerHTML = PINS.map((p, i) => { const [l, t] = pct(p); return `<button class="pin" style="left:${l}%;top:${t}%" aria-label="${p.name}"><span>${i + 1}</span></button>`; }).join('');
$('#planList').innerHTML = PINS.map((p, i) => `<li><a href="./tour.html#${p.at}"><span class="n" aria-hidden="true">${i + 1}</span><span><strong>${p.name}</strong><small>${p.text}</small></span><span class="num">${p.size}</span></a></li>`).join('');
const pins = $$('.pin'), rows = $$('#planList a'), planBox = $('.planBox');
function show(i) {
  pins.forEach((e, j) => e.classList.toggle('on', i === j)); rows.forEach((e, j) => e.classList.toggle('on', i === j)); tip.classList.toggle('on', i >= 0); if (i < 0) return;
  const p = PINS[i], [l, t] = pct(p), bw = planBox.clientWidth, bh = planBox.clientHeight;
  tip.innerHTML = `<strong>${p.name}</strong><span class="more">${p.text}</span>`;
  const x = clamp(bw * l / 100 - tip.offsetWidth / 2, 8, bw - tip.offsetWidth - 8), y = bh * t / 100, h = tip.offsetHeight;
  tip.style.left = `${x}px`; tip.style.top = `${clamp(y - h - 24 > 6 ? y - h - 24 : y + 24, 6, bh - h - 6)}px`;
}
[pins, rows].forEach(set => set.forEach((e, i) => { e.addEventListener('pointerenter', q => { if (q.pointerType === 'mouse') show(i); }); e.addEventListener('focus', () => show(i)); }));
pins.forEach((e, i) => e.onclick = () => show(i)); $('.planGrid').addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') show(-1); });

// ---------- 3D tour, loaded into the page only when asked for ----------
const tourBox = $('#tourBox'), tourCover = [...tourBox.children], tourClose = $('#tourClose'); let tourFrame = null;
function openTour(room) {
  const url = new URL(`tour.html${room ? `#${room}` : ''}`, document.baseURI).href;
  if (!tourFrame) {
    tourFrame = document.createElement('iframe'); tourFrame.name = 'villa-embed'; tourFrame.title = '3D tour of Villa 115'; tourFrame.src = url;
    tourBox.replaceChildren(tourFrame); tourClose.hidden = false;
  } else if (room) tourFrame.contentWindow.location.replace(url);
  tourFrame.focus({ preventScroll: true });
}
tourClose.addEventListener('click', () => { tourFrame = null; tourBox.replaceChildren(...tourCover); tourClose.hidden = true; $('#tourStart').focus({ preventScroll: true }); });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href*="tour.html"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.closest('.tourNote')) return;
  e.preventDefault(); openTour(a.hash.slice(1)); tourBox.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
});

// ---------- season ----------
const bars = $('#bars'), top = Math.max(...MONTHS.map(m => m.mm));
bars.innerHTML = MONTHS.map(m => `<button class="${m.best ? 'best' : ''}" style="--v:${(m.mm / top).toFixed(3)}" aria-label="${m.name}, ${m.mm} millimetres of rain"><span class="col"><b>${m.mm}</b><i></i></span><span>${m.name.slice(0, 3)}</span></button>`).join('');
function month(i) {
  const m = MONTHS[i]; [...bars.children].forEach((b, j) => b.setAttribute('aria-pressed', i === j));
  $('#month').innerHTML = `<h3>${m.name}</h3><p>${m.text}</p><dl class="spec">${[['Day', `${m.hi} °C`], ['Night', `${m.lo} °C`], ['Rain', `${m.mm} mm`], ['Rainy days', m.days]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
}
[...bars.children].forEach((b, i) => { b.onclick = () => month(i); b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') month(i); }); }); month(new Date().getMonth());

// ---------- enquiry ----------
const date = $('#date'), n = { nights: 3, guests: 2 }, lim = { nights: [1, 30], guests: [1, MAX_GUESTS] };
{ const d = new Date(); date.min = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
const step = (k, d) => { n[k] = clamp(n[k] + d, ...lim[k]); $(`#${k}`).textContent = n[k]; $$(`[data-step=${k}]`).forEach(b => b.disabled = n[k] === lim[k][b.dataset.d > 0 ? 1 : 0]); };
$$('[data-step]').forEach(b => b.onclick = () => step(b.dataset.step, +b.dataset.d)); step('nights', 0); step('guests', 0);
const note = $('#formNote');
note.textContent = CONTACT.whatsapp ? 'Opens WhatsApp with your message ready to send.' : CONTACT.email ? 'Opens your email app with the message ready to send.' : '';
$('#form').onsubmit = e => {
  e.preventDefault();
  const when = new Date(`${date.value}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), many = (v, w) => `${v} ${w}${v > 1 ? 's' : ''}`;
  const msg = `Hello, I would like to stay at Villa 115 from ${when} for ${many(n.nights, 'night')}, ${many(n.guests, 'guest')}. Is it available? ${$('#name').value.trim()}`;
  if (CONTACT.whatsapp) open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  else if (CONTACT.email) location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Stay at Villa 115')}&body=${encodeURIComponent(msg)}`;
  else note.textContent = 'Online enquiries are not open yet, so nothing has been sent. Please check back soon.';
};
const contact = [['WhatsApp', CONTACT.whatsapp && `https://wa.me/${CONTACT.whatsapp}`], ['Email', CONTACT.email && `mailto:${CONTACT.email}`], ['Airbnb', CONTACT.airbnb]].filter(c => c[1]);
if (contact.length) for (const [t, h] of contact) { const a = document.createElement('a'); a.href = h; a.textContent = t; $('#contact').append(a); } else $('#contact').remove();
