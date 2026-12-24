// Decorate the tree: every tap hangs an ornament where the finger landed. Ten of them light the star.
import { confetti } from './fx.js';
import { chime, ding } from './music.js';

const SAVED = 'hotpot.tree';
const ORNAMENTS = ['🔴', '🟡', '🎁', '🔔', '🍬', '❄️', '🧦', '🟢', '🍪', '🎀'];
const TO_LIGHT = 10;
const MOST = 40;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function setupTree() {
  const tree = document.getElementById('tree');
  const count = document.getElementById('tree-count');
  let hung = [];
  try {
    hung = JSON.parse(localStorage.getItem(SAVED)) || [];
  } catch {}

  const keep = () => {
    try {
      localStorage.setItem(SAVED, JSON.stringify(hung));
    } catch {}
  };

  const say = () => {
    const left = TO_LIGHT - hung.length;
    tree.classList.toggle('is-lit', left <= 0);
    count.textContent = !hung.length
      ? 'Tap the tree to hang something on it.'
      : left > 0
        ? `${left} more to light the star.`
        : `The star is lit. ${hung.length} ornaments and counting.`;
    document.getElementById('tree-clear').hidden = !hung.length;
  };

  const hang = ({ x, y, icon }, fresh) => {
    const ornament = Object.assign(document.createElement('i'), { textContent: icon, className: 'tree__ornament' });
    ornament.style.left = `${x}%`;
    ornament.style.top = `${y}%`;
    tree.append(ornament);
    if (fresh && !calm) {
      ornament.animate(
        [{ transform: 'translate(-50%, -160%) scale(.2)' }, { transform: 'translate(-50%, -40%) scale(1.3)', offset: 0.6 }, { transform: 'translate(-50%, -50%) scale(1)' }],
        { duration: 420, easing: 'cubic-bezier(.3,1.4,.5,1)' },
      );
    }
  };

  tree.addEventListener('pointerdown', (event) => {
    if (hung.length >= MOST) return;
    const box = tree.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 100;
    const y = ((event.clientY - box.top) / box.height) * 100;
    // Only inside the branches: the tree is a triangle that widens towards the bottom.
    if (y < 14 || y > 88 || Math.abs(x - 50) > 6 + (y - 14) * 0.52) return;
    const ornament = { x, y, icon: ORNAMENTS[hung.length % ORNAMENTS.length] };
    hung.push(ornament);
    hang(ornament, true);
    keep();
    say();
    if (hung.length === TO_LIGHT) {
      ding();
      if (!calm) confetti();
    } else chime();
  });

  document.getElementById('tree-clear').addEventListener('click', () => {
    hung = [];
    for (const ornament of tree.querySelectorAll('.tree__ornament')) ornament.remove();
    keep();
    say();
  });

  for (const ornament of hung) hang(ornament, false);
  say();
}
