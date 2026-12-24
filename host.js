import { SOUPS, iconFor } from './lib/menu.js';
import { tally } from './lib/rsvp.js';

const $ = (id) => document.getElementById(id);
const make = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
const when = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

const key = () => sessionStorage.getItem('hostKey') || '';

async function load() {
  // The key rides after the # so it never reaches a server log; it stays in this tab only.
  const fromLink = new URLSearchParams(location.hash.slice(1)).get('key');
  if (fromLink) {
    sessionStorage.setItem('hostKey', fromLink);
    history.replaceState(null, '', location.pathname);
  }
  const response = await fetch('/api/host', { headers: { Authorization: `Bearer ${key()}` } });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error);
  return body;
}

// One tap flips an item between "to buy" and "bought"; guests see the tick on the board.
function tick(name, bought) {
  const button = make('button', '');
  button.type = 'button';
  const show = () => {
    button.textContent = bought ? '✅ Bought' : 'Mark bought';
    button.classList.toggle('is-bought', bought);
  };
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      const response = await fetch('/api/host', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ item: name, bought: !bought }),
      });
      if (response.ok) bought = !bought;
    } catch {}
    button.disabled = false;
    show();
  });
  show();
  return button;
}

function shopping(coming) {
  return tally(coming).map(({ name, count }) => ({ name, icon: iconFor(name), votes: count }));
}

function asText(guests, coming, list, pax) {
  const people = coming.map((g) => {
    const extras = [g.picks.length && `wants ${g.picks.join(', ')}`, g.avoid && `does not eat ${g.avoid}`].filter(Boolean);
    return [`${g.name} (${g.pax}), ${SOUPS[g.soup]} soup`, ...extras].join(', ');
  });
  const away = guests.filter((g) => !g.coming).map((g) => g.name);
  return [
    `${pax} people coming`,
    ...people,
    '',
    'Shopping list',
    ...list.map((item) => `${item.name} x ${item.votes}`),
    ...(away.length ? ['', `Can't make it: ${away.join(', ')}`] : []),
  ].join('\n');
}

function render({ guests, bought }) {
  const coming = guests.filter((guest) => guest.coming);
  const pax = coming.reduce((sum, guest) => sum + guest.pax, 0);
  const soup = (side) => coming.filter((g) => g.soup === side || g.soup === 'both').length;
  const list = shopping(coming);

  const totals = { 'people coming': pax, replies: guests.length, "can't make it": guests.length - coming.length, 'mushroom soup': soup('mushroom'), 'vegetable soup': soup('vegetable') };
  $('totals').append(
    ...Object.entries(totals).map(([label, number]) => {
      const item = make('li', '');
      item.append(make('b', number), label);
      return item;
    }),
  );
  $('shop').append(
    ...list.map(({ name, icon, votes }) => {
      const row = make('li', '');
      row.append(make('span', `${icon} ${name}`), make('b', `x ${votes}`), tick(name, bought.includes(name.toLowerCase())));
      return row;
    }),
  );
  $('rows').append(
    ...guests.map((g) => {
      const row = make('tr', '');
      const cells = [g.name, g.coming ? 'Yes' : 'No', g.pax || '', SOUPS[g.soup] || '', g.picks.join(', '), g.avoid, when.format(new Date(g.updatedAt))];
      row.append(...cells.map((cell) => make('td', cell)));
      return row;
    }),
  );
  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(asText(guests, coming, list, pax));
      $('copy').textContent = 'Copied';
    } catch {
      $('copy').textContent = 'Copy was blocked by the browser';
    }
    setTimeout(() => ($('copy').textContent = 'Copy as text'), 2000);
  });
  $('list').hidden = false;
  $('note').textContent = guests.length ? '' : 'No replies yet.';
}

load().then(render, (error) => ($('note').textContent = error.message || 'Could not load the guest list.'));
