// What the host already has, icons for common items, and the limits. Used by the page, the host view and the server.
export const HAVE = [
  { name: 'Seafood tofu', icon: '🍢' },
  { name: 'Sausage', icon: '🌭' },
  { name: 'Fuchuk', icon: '🥢' },
];

export const INGREDIENTS = [
  { name: 'Beef slices', icon: '🥩' },
  { name: 'Lamb slices', icon: '🍖' },
  { name: 'Pork belly', icon: '🥓' },
  { name: 'Prawns', icon: '🦐' },
  { name: 'Fish balls', icon: '🍡' },
  { name: 'Crab sticks', icon: '🦀' },
  { name: 'Dumplings', icon: '🥟' },
  { name: 'Enoki mushroom', icon: '🍄' },
  { name: 'Corn', icon: '🌽' },
  { name: 'Lettuce', icon: '🥬' },
  { name: 'Tofu puffs', icon: '🟨' },
  { name: 'Luncheon meat', icon: '🥫' },
  { name: 'Quail eggs', icon: '🥚' },
  { name: 'Glass noodles', icon: '🍜' },
  { name: 'Instant noodles', icon: '🍝' },
  { name: 'Cheese tofu', icon: '🧀' },
];

export const SOUPS = { mushroom: 'Mushroom', vegetable: 'Vegetable', both: 'Both' };

export const LIMITS = { name: 40, item: 30, items: 15, avoid: 120, pax: 6 };

const ICONS = new Map([...HAVE, ...INGREDIENTS].map(({ name, icon }) => [name.toLowerCase(), icon]));
export const iconFor = (name) => ICONS.get(name.toLowerCase()) || '🍲';
