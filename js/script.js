/* =====================================================
   ISI DATA KONTAK DI SINI (biarkan '' jika belum ada)
   ===================================================== */
const CONTACT = {
  instagram:'dhyhan_', 
  whatsapp: '6285381294232',   // format 62..., contoh: '628xxxxxxxxxx'
  email: 'mdhyhanpratama@gmail.com'       // contoh: 'nama@domain.com'
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Animasi huruf pada nama ---------- */
let charIndex = 0;
$$('[data-split]').forEach(line => {
  const text = line.textContent;
  line.setAttribute('aria-label', text);
  line.textContent = '';
  [...text].forEach(ch => {
    const span = document.createElement('span');
    span.className = 'char';
    span.setAttribute('aria-hidden', 'true');
    span.style.setProperty('--i', charIndex++);
    span.textContent = ch;
    line.appendChild(span);
  });
});

/* ---------- Navbar, progress bar, parallax, menu aktif ---------- */
const nav = $('.nav');
const bar = $('.progress');
const word = $('.hero__word');
const links = $$('.nav__menu a');
const sections = links.map(a => $(a.getAttribute('href')));

function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  nav.classList.toggle('is-scrolled', y > 30);
  bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  if (!reduceMotion && y < window.innerHeight) word.style.setProperty('--shift', `${y * 0.3}px`);

  let current = 0;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= window.innerHeight * 0.4) current = i; });
  if (y >= max - 2) current = sections.length - 1;
  links.forEach((a, i) => a.classList.toggle('is-active', i === current));
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Menu mobile ---------- */
const toggle = $('.nav__toggle');
const menu = $('#menu');
function setMenu(open) {
  menu.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  if (open) nav.classList.add('is-scrolled'); else onScroll();
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
links.forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

/* ---------- Fade-in & slide-up saat muncul ---------- */
const reveals = $$('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((entry, i) => {
      entry.target.style.setProperty('--delay', `${i * 0.1}s`);
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  reveals.forEach(el => observer.observe(el));
} else {
  reveals.forEach(el => el.classList.add('is-visible'));
}

/* ---------- Popup detail proyek ---------- */
const modal = $('.modal');
$$('.project').forEach(card => {
  $('.project__btn', card).addEventListener('click', () => {
    const img = $('img', card);
    $('.modal__img').src = img.src;
    $('.modal__img').alt = img.alt;
    $('#modal-title').textContent = $('h3', card).textContent;
    $('.modal__text').replaceChildren($('template', card).content.cloneNode(true));
    modal.showModal();
  });
});
$('.modal__close').addEventListener('click', () => modal.close());
modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });

/* ---------- Kontak ---------- */
const toast = $('.toast');
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3000);
}

const channels = {
  instagram: { url: v => `https://instagram.com/${v}`, label: v => `@${v}` },
  whatsapp:  { url: v => `https://wa.me/${v.replace(/\D/g, '')}`, label: v => `+${v.replace(/\D/g, '')}` },
  email:     { url: v => `mailto:${v}`, label: v => v }
};

$$('[data-contact]').forEach(link => {
  // Tombol utama memakai WhatsApp, lalu Email, lalu Instagram
  const key = link.dataset.contact === 'main'
    ? ['whatsapp', 'email', 'instagram'].find(k => CONTACT[k])
    : link.dataset.contact;
  const value = key && CONTACT[key];

  if (!value) {
    link.addEventListener('click', e => {
      e.preventDefault();
      showToast('Kontak belum diisi. Lengkapi di file js/script.js.');
    });
    return;
  }
  link.href = channels[key].url(value);
  if (key !== 'email') { link.target = '_blank'; link.rel = 'noopener'; }
  const label = $('strong', link);
  if (label) label.textContent = channels[key].label(value);
});

$('#year').textContent = new Date().getFullYear();
