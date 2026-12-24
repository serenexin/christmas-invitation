// Everything about the party lives here. Change it once and the whole page follows.
const EVENT = {
  title: 'Christmas Hot Pot Night',
  host: 'Alex',
  date: '2030-12-25T18:00:00+00:00',
  dateLabel: 'Wednesday, 25 December 2030',
  timeLabel: '6:00 PM',
  venue: '12 Snowflake Lane',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=12+Snowflake+Lane',
};

import { startCountdown } from './js/countdown.js';
import { setupCover } from './js/cover.js';
import { setupBoard } from './js/board.js';
import { shower, starburst } from './js/fx.js';
import { setupMusic } from './js/music.js';
import { setupSnow } from './js/snow.js';
import { setupTaps } from './js/taps.js';
import { setupTree } from './js/tree.js';

for (const node of document.querySelectorAll('[data-event]')) node.textContent = EVENT[node.dataset.event];
document.querySelector('[data-maps]').href = EVENT.mapsUrl;

// A missing painting falls back to the painted gradient behind it.
for (const img of document.querySelectorAll('.painting img')) {
  const drop = () => img.remove();
  if (img.complete && !img.naturalWidth) drop();
  else img.addEventListener('error', drop);
}

const music = setupMusic();
setupCover({
  // The opening tap is also what lets the browser play the music.
  onTap() {
    music.start();
    const knot = document.querySelector('.bow').getBoundingClientRect();
    starburst(knot.left + knot.width / 2, knot.top + knot.height * 0.41);
  },
  onOpen: shower,
});
setupSnow();
startCountdown(EVENT.date);
setupBoard();
setupTaps();
setupTree();

const reveal = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-in');
      reveal.unobserve(entry.target);
    }
  },
  { rootMargin: '0px 0px -8% 0px' },
);
for (const section of document.querySelectorAll('main > section:not(.hero), main > footer')) {
  section.classList.add('reveal');
  reveal.observe(section);
}
