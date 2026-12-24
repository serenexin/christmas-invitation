// Little answers to touch: sparkles and a chime anywhere, food and steam over the pots, baubles that swing.
import { chime } from './music.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SNOW = ['❄️', '✨', '⭐', '❄️', '✨'];
const FOOD = ['🍄', '🌽', '🥬', '🥩', '🦐', '♨️'];

function burst(x, y, bits, rise) {
  bits.forEach((text, index) => {
    const bit = Object.assign(document.createElement('i'), { textContent: text, className: 'spark' });
    bit.style.left = `${x}px`;
    bit.style.top = `${y}px`;
    document.body.append(bit);
    const angle = (index / bits.length) * Math.PI * 2 + Math.random();
    const dx = Math.cos(angle) * (rise ? 46 : 62);
    const dy = rise ? -90 - Math.random() * 70 : Math.sin(angle) * 62;
    bit
      .animate(
        [
          { transform: 'translate(-50%, -50%) scale(.3)', opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.25)`, opacity: 0 },
        ],
        { duration: rise ? 1300 : 800, easing: 'ease-out', fill: 'forwards' },
      )
      .finished.then(() => bit.remove());
  });
}

export function setupTaps() {
  document.getElementById('page').addEventListener('pointerdown', (event) => {
    // Typing, buttons, links and the games answer for themselves.
    if (event.target.closest('input, button, a, .tree')) return;
    chime();
    const bauble = event.target.closest('.baubles li');
    if (bauble && !calm) {
      bauble.classList.remove('is-swinging');
      void bauble.offsetWidth;
      bauble.classList.add('is-swinging');
    }
    if (calm) return;
    const overPots = Boolean(event.target.closest('.painting--pot'));
    burst(event.clientX, event.clientY, overPots ? FOOD : SNOW, overPots);
  });
}
