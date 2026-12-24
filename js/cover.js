const OPEN_MS = 2300;

export function setupCover({ onTap, onOpen }) {
  const root = document.documentElement;
  const cover = document.getElementById('cover');
  const page = document.getElementById('page');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Always start at the top, so the flaps open onto the invitation itself.
  history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  const open = () => {
    if (cover.classList.contains('is-open')) return;
    cover.classList.add('is-open');
    // The invitation's own entrance starts now, timed to show as the flaps part.
    root.classList.add('is-opened');
    onTap();
    setTimeout(() => {
      onOpen();
      cover.remove();
      root.classList.remove('is-sealed');
      page.inert = false;
      page.querySelector('h1').focus({ preventScroll: true });
    }, calm ? 400 : OPEN_MS);
  };

  cover.addEventListener('click', open);
  cover.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    open();
  });
}
