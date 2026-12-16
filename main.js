const bar = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
const TELEFONO = bar.telephone;
const visible = TELEFONO.replace(/^\+34(\d{3})(\d\d)(\d\d)(\d\d)$/, '$1 $2 $3 $4');
document.querySelectorAll('a[href^="tel:"]').forEach(link => {
  link.href = 'tel:' + TELEFONO;
  link.querySelector('.numero').textContent = visible;
});

const madrid = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Madrid', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
function updateHours(date = new Date()) {
  const {weekday, hour, minute} = Object.fromEntries(madrid.formatToParts(date).map(p => [p.type, p.value]));
  const now = hour + ':' + minute;
  const open = bar.openingHoursSpecification.some(slot =>
    slot.dayOfWeek.endsWith('/' + weekday) && slot.opens <= now && now < slot.closes
  );
  const today = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].indexOf(weekday);
  document.querySelectorAll('tbody tr').forEach((row, i) => {
    if (i === today) row.setAttribute('aria-current', 'date');
    else row.removeAttribute('aria-current');
  });
  document.getElementById('status').textContent = open ? 'Abierto ahora' : 'Cerrado ahora';
}
updateHours();
setInterval(updateHours, 15000);
document.addEventListener('visibilitychange', () => updateHours());

const photos = [...document.querySelectorAll('.grid a')];
const dialog = document.querySelector('dialog');
const image = dialog.querySelector('img');
let current = 0;
function showPhoto(index) {
  current = (index + photos.length) % photos.length;
  image.src = photos[current].href;
  image.alt = photos[current].querySelector('img').alt;
  dialog.querySelector('span').textContent = (current + 1) + ' / ' + photos.length;
}
photos.forEach((photo, i) => photo.addEventListener('click', event => {
  if (!dialog.showModal || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  showPhoto(i);
  dialog.showModal();
}));
dialog.querySelector('.close').onclick = () => dialog.close();
dialog.querySelector('div button:first-child').onclick = () => showPhoto(current - 1);
dialog.querySelector('div button:last-child').onclick = () => showPhoto(current + 1);
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showPhoto(current - 1);
  if (event.key === 'ArrowRight') showPhoto(current + 1);
});
let start;
dialog.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null; });
dialog.addEventListener('touchend', e => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  const dy = e.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > Math.max(50, Math.abs(dy))) showPhoto(current + (dx < 0 ? 1 : -1));
  start = null;
});

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('waiting');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.reveal').forEach(el => {
    el.classList.add('waiting');
    observer.observe(el);
  });
}
