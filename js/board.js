// The whiteboard: friends write what they want in the pot and it lands on the board straight away.
import { HAVE, LIMITS, iconFor } from '../lib/menu.js';
import { confetti } from './fx.js';
import { ding } from './music.js';

const SAVED = 'hotpot.rsvp';
const $ = (id) => document.getElementById(id);
const make = (tag, text, className = '') => Object.assign(document.createElement(tag), { textContent: text, className });
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const same = (a, b) => a.toLowerCase() === b.toLowerCase();

// Private browsing can refuse storage. The board still works without it.
const memory = {
  read() {
    try {
      return JSON.parse(localStorage.getItem(SAVED));
    } catch {
      return null;
    }
  },
  write(value) {
    try {
      localStorage.setItem(SAVED, JSON.stringify(value));
    } catch {}
  },
};

export function setupBoard() {
  const form = $('write');
  const board = $('magnets');
  let saved = memory.read();
  let mine = [...(saved?.answers?.picks || [])];
  let others = [];
  let fresh = null;
  let queue = Promise.resolve();

  const showError = (message) => {
    $('error').textContent = message || '';
    $('error').hidden = !message;
  };

  // A new note pops, wobbles and throws a few sparkles.
  const land = (item) => {
    if (calm) return;
    requestAnimationFrame(() => {
      item.animate(
        [
          { transform: 'scale(0) rotate(-14deg)' },
          { transform: 'scale(1.25) rotate(5deg)', offset: 0.55 },
          { transform: 'scale(.94) rotate(-2deg)', offset: 0.78 },
          { transform: 'scale(1) rotate(0)' },
        ],
        { duration: 620, easing: 'cubic-bezier(.3,1.4,.5,1)' },
      );
      for (const [index, spark] of ['✨', '⭐', '🎄', '✨', '❄️', '⭐'].entries()) {
        const bit = make('i', spark, 'note__spark');
        item.append(bit);
        const angle = (index / 6) * Math.PI * 2;
        bit
          .animate(
            [
              { transform: 'translate(-50%, -50%) scale(.4)', opacity: 1 },
              { transform: `translate(calc(-50% + ${Math.cos(angle) * 70}px), calc(-50% + ${Math.sin(angle) * 54}px)) scale(1.2)`, opacity: 0 },
            ],
            { duration: 760, easing: 'ease-out', fill: 'forwards' },
          )
          .finished.then(() => bit.remove());
      }
      item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  };

  const note = ({ icon, name, by, own, bought }) => {
    const item = make('li', '', 'note');
    const mark = make('span', icon, 'note__icon');
    mark.ariaHidden = 'true';
    item.append(mark, make('span', name, 'note__name'));
    if (by) item.append(make('small', by));
    if (bought) {
      item.classList.add('is-bought');
      item.append(make('span', '✅ bought', 'note__got'));
    }
    if (own) {
      const wipe = make('button', '×', 'note__wipe');
      wipe.type = 'button';
      wipe.dataset.wipe = name;
      wipe.ariaLabel = `Wipe off ${name}`;
      item.append(wipe);
    }
    if (fresh && same(fresh, name)) land(item);
    return item;
  };

  const draw = () => {
    const theirs = others.filter(({ name }) => !mine.some((item) => same(item, name)));
    board.replaceChildren(
      ...HAVE.map(({ name, icon }) => note({ icon, name })),
      ...theirs.map(({ name, count, bought }) => note({ icon: iconFor(name), name, by: count > 1 ? `x${count}` : '', bought })),
      ...mine.map((name) => {
        const shared = others.find((item) => same(item.name, name));
        return note({ icon: iconFor(name), name, by: shared?.count > 1 ? `x${shared.count}` : '', own: true, bought: shared?.bought });
      }),
    );
    fresh = null;
  };

  const keep = () => memory.write({ ...saved, answers: { ...saved?.answers, picks: mine } });

  // One save at a time, so the first note finishes creating the record before the second one updates it.
  const save = () => {
    queue = queue.then(async () => {
      const body = {
        name: saved?.answers?.name || 'Guest',
        coming: true,
        picks: mine,
        website: form.elements.website.value,
        ...(saved?.id ? { id: saved.id, editToken: saved.editToken } : { pax: 1, soup: 'both' }),
      };
      let response;
      try {
        response = await fetch('/api/rsvp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      } catch {
        return showError('No connection just now. Your notes are still on your screen, add one more to try again.');
      }
      const reply = await response.json().catch(() => ({}));
      if (response.status === 403 && saved?.id) {
        // The earlier record is gone, so this save starts a new one.
        saved = null;
        return save();
      }
      if (!response.ok) return showError(reply.error || 'That did not go through. Add one more to try again.');
      if (reply.id) saved = { ...saved, id: reply.id, editToken: reply.editToken };
      keep();
      if (reply.summary) {
        others = reply.summary.picks;
        draw();
      }
    });
  };

  // Returns false only when the text should stay in the box.
  const add = (raw) => {
    showError('');
    const name = raw.replace(/\s+/g, ' ').trim().slice(0, LIMITS.item);
    if (!name) return true;
    if (mine.some((item) => same(item, name)) || HAVE.some((item) => same(item.name, name))) {
      showError(`${name} is already on the board.`);
      return true;
    }
    if (mine.length >= LIMITS.items) {
      showError(`That is ${LIMITS.items} things from you already. Wipe one off to add another.`);
      return false;
    }
    mine.push(name);
    fresh = name;
    draw();
    ding();
    if (!calm) confetti();
    keep();
    save();
    return true;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (add($('add-text').value)) $('add-text').value = '';
  });

  $('board').addEventListener('click', ({ target }) => {
    if (!target.dataset.wipe) return;
    mine = mine.filter((item) => item !== target.dataset.wipe);
    draw();
    keep();
    save();
  });

  draw();
  fetch('/api/rsvp')
    .then((response) => (response.ok ? response.json() : null))
    .then((summary) => {
      if (!summary) return;
      others = summary.picks;
      draw();
    })
    .catch(() => {});
}
