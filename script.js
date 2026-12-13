const root = document.documentElement;
const darkPreference = matchMedia('(prefers-color-scheme: dark)');
const themeButton = document.getElementById('themeBtn');
let explicitTheme = false;
try { explicitTheme = Boolean(localStorage.getItem('theme')); } catch {}
let mapLayer;
const mapTileURL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
function applyTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
}
applyTheme(root.dataset.theme || 'light');
themeButton.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  explicitTheme = true;
  applyTheme(theme);
  try { localStorage.setItem('theme', theme); } catch {}
});
darkPreference.addEventListener('change', event => {
  if (!explicitTheme) applyTheme(event.matches ? 'dark' : 'light');
});

// Native disclosure navigation works without JavaScript; these handlers improve dismissal.
const menu = document.querySelector('.nav-more');
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { menu.open = false; }));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) menu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

// Keep the current section marked in the navigation, including on short screens.
const sections = [...document.querySelectorAll('main > header, main > section')];
const navigationLinks = [...document.querySelectorAll('nav a[href^="#"]')];
let activeId;
function markSection() {
  const threshold = document.querySelector('nav').offsetHeight + 50;
  const current = sections.findLast(section => section.getBoundingClientRect().top <= threshold);
  if (!current || current.id === activeId) return;
  activeId = current.id;
  navigationLinks.forEach(link => {
    if (link.hash === '#' + activeId) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', markSection, { passive: true });
window.addEventListener('resize', markSection);
markSection();

// Publication controls use pressed-button semantics, keeping native details and citations intact.
const publicationSection = document.getElementById('publications');
const filterButtons = [...publicationSection.querySelectorAll('.ptab')];
function filterPublications(button) {
  const filter = button.dataset.f;
  filterButtons.forEach(other => {
    other.classList.toggle('active', other === button);
    other.setAttribute('aria-pressed', String(other === button));
  });
  let visible = 0;
  publicationSection.querySelectorAll('[data-pg]').forEach(element => {
    const show = filter === 'all' || element.dataset.pg === filter;
    element.hidden = !show || (filter !== 'all' && element.classList.contains('pub-sub'));
    if (show && element.matches('article')) visible++;
  });
  document.getElementById('publication-count').textContent = `${visible} publications shown.`;
}
filterButtons.forEach(button => button.addEventListener('click', () => filterPublications(button)));

// Reveal filtered-out articles before the browser follows a project anchor.
const allPapers = publicationSection.querySelector('[data-f="all"]');
document.querySelectorAll('.project a').forEach(link => {
  link.addEventListener('click', () => {
    if (document.getElementById(link.hash.slice(1))?.hidden) filterPublications(allPapers);
  });
});
window.addEventListener('hashchange', () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.hidden && target.matches('.pub')) {
    filterPublications(allPapers);
    target.scrollIntoView();
  }
});

const feedback = document.getElementById('feedback');
let feedbackTimeout;
function announce(message) {
  feedback.textContent = message;
  feedback.classList.add('show');
  clearTimeout(feedbackTimeout);
  feedbackTimeout = setTimeout(() => feedback.classList.remove('show'), 4500);
}
async function copyText(text, button) {
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(text);
    const label = button.dataset.label ??= button.textContent;
    button.textContent = 'Copied';
    announce('Copied to clipboard.');
    setTimeout(() => { button.textContent = label; }, 1800);
  } catch {
    announce('Copy is unavailable here. Select the text and copy it manually.');
  }
}
document.querySelectorAll('[data-copy]').forEach(button => {
  button.addEventListener('click', () => copyText(button.dataset.copy, button));
});
document.querySelectorAll('.bibbox').forEach(box => {
  const citation = box.textContent.trim();
  const button = document.createElement('button');
  button.className = 'copybtn';
  button.type = 'button';
  button.textContent = 'Copy citation';
  button.addEventListener('click', () => copyText(citation, button));
  box.append(button);
});

// A native modal provides focus trapping, Escape dismissal, and focus restoration.
const dialog = document.getElementById('lightbox');
const enlargedImage = dialog.querySelector('img');
document.querySelectorAll('[data-image]').forEach(button => button.addEventListener('click', () => {
  enlargedImage.src = button.dataset.image;
  enlargedImage.alt = button.querySelector('img')?.alt || 'Exploded illustration of smart-glasses hardware';
  document.getElementById('image-caption').textContent = enlargedImage.alt;
  dialog.showModal();
}));
dialog.querySelector('.lb-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});

// Load the map only near its section; the complete conference list is the offline fallback.
function loadMap() {
  const container = document.getElementById('confmap');
  const status = document.getElementById('map-status');
  if (!window.L || !window.conferencePlaces) {
    status.textContent = 'The map is unavailable. All conference details are listed alongside it.';
    return;
  }
  container.querySelector('.map-loading')?.remove();
  const map = L.map(container, { scrollWheelZoom: false, dragging: !matchMedia('(pointer: coarse)').matches });
  mapLayer = L.tileLayer(mapTileURL, {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  mapLayer.on('tileerror', () => { status.textContent = 'Some map tiles could not load. Conference details remain available in the list.'; });
  const bounds = [];
  window.conferencePlaces.forEach(place => {
    const popup = document.createElement('div');
    const title = document.createElement('b');
    title.textContent = place.c;
    popup.append(title);
    place.items.forEach(item => {
      popup.append(document.createElement('br'));
      const line = document.createElement(item.u ? 'a' : 'span');
      line.textContent = item.t;
      if (item.u) { line.href = item.u; line.target = '_blank'; line.rel = 'noopener noreferrer'; }
      popup.append(line);
    });
    L.marker(place.ll, {
      title: place.c, alt: `Conferences in ${place.c}`,
      icon: L.divIcon({ className: 'pin-wrap', html: '<span class="pin-dot"></span>', iconSize: [16,16], iconAnchor: [8,8] }),
    }).addTo(map).bindPopup(popup);
    bounds.push(place.ll);
  });
  const fit = () => { map.invalidateSize(); map.fitBounds(bounds, { padding: [32,32], maxZoom: 5, animate: false }); };
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(container);
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) { loadMap(); observer.disconnect(); }
  }, { threshold: 0.01 });
  observer.observe(document.getElementById('confmap'));
} else loadMap();

const explode = document.querySelector('#explode');
explode.addEventListener('click', () => {
  const open = explode.getAttribute('aria-pressed') !== 'true';
  explode.setAttribute('aria-pressed', String(open));
  explode.closest('figure').classList.toggle('exploded', open);
});
