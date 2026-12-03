// Lightbox for the stimuli pages: click a thumbnail to view it large,
// arrow keys / buttons to step through every image on the page, Esc to close.
(function () {
  const thumbs = Array.from(document.querySelectorAll('.thumb'));
  if (!thumbs.length) return;

  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML =
    '<button type="button" class="lb-close" aria-label="Close">✕</button>' +
    '<button type="button" class="lb-prev" aria-label="Previous image">‹</button>' +
    '<img alt="">' +
    '<div class="lb-caption"><span class="lb-text"></span><span class="lb-count"></span></div>' +
    '<button type="button" class="lb-next" aria-label="Next image">›</button>';
  document.body.appendChild(box);

  const img = box.querySelector('img');
  const text = box.querySelector('.lb-text');
  const count = box.querySelector('.lb-count');
  let idx = -1, opener = null;

  function show(i) {
    idx = (i + thumbs.length) % thumbs.length;
    const t = thumbs[idx];
    img.src = t.dataset.full;
    img.alt = t.dataset.caption;
    text.textContent = t.dataset.caption;
    count.textContent = `${idx + 1} / ${thumbs.length}`;
  }
  function open(i) {
    opener = document.activeElement;
    show(i);
    box.classList.add('open');
    document.body.style.overflow = 'hidden';
    box.querySelector('.lb-close').focus();
  }
  function close() {
    box.classList.remove('open');
    document.body.style.overflow = '';
    if (opener) opener.focus();
  }

  thumbs.forEach((t, i) => t.addEventListener('click', () => open(i)));
  box.querySelector('.lb-close').addEventListener('click', close);
  box.querySelector('.lb-prev').addEventListener('click', () => show(idx - 1));
  box.querySelector('.lb-next').addEventListener('click', () => show(idx + 1));
  box.addEventListener('click', e => { if (e.target === box) close(); });
  document.addEventListener('keydown', e => {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
  });
})();
