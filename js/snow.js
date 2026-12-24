// Snow over the whole page that gets out of the way of a finger or a mouse, and swirls after it.
const REACH = 120;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function setupSnow() {
  if (calm) return;
  const canvas = document.getElementById('snow');
  const ctx = canvas.getContext('2d');
  const hand = { x: -999, y: -999, vx: 0, vy: 0 };
  let flakes = [];

  const fit = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const wanted = Math.round(Math.min(150, (innerWidth * innerHeight) / 9000));
    flakes = Array.from({ length: wanted }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: 1 + Math.random() * 2.6,
      sway: Math.random() * 6.3,
      vx: 0,
      vy: 0,
    }));
  };

  const move = (x, y) => {
    hand.vx = x - hand.x;
    hand.vy = y - hand.y;
    hand.x = x;
    hand.y = y;
  };
  addEventListener('pointermove', (event) => move(event.clientX, event.clientY), { passive: true });
  addEventListener('touchmove', (event) => move(event.touches[0].clientX, event.touches[0].clientY), { passive: true });
  addEventListener('pointerleave', () => move(-999, -999));
  addEventListener('resize', fit);
  fit();

  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    // The hand's push fades between moves.
    hand.vx *= 0.9;
    hand.vy *= 0.9;
    for (const f of flakes) {
      const dx = f.x - hand.x;
      const dy = f.y - hand.y;
      const gap = Math.hypot(dx, dy);
      if (gap < REACH) {
        const push = (1 - gap / REACH) * 900 * dt;
        f.vx += (dx / (gap || 1)) * push + hand.vx * 0.5;
        f.vy += (dy / (gap || 1)) * push + hand.vy * 0.5;
      }
      f.vx *= 1 - 2.2 * dt;
      f.vy *= 1 - 2.2 * dt;
      f.sway += dt * 0.8;
      f.x += (f.vx + Math.sin(f.sway) * 12) * dt;
      f.y += (f.vy + 16 + f.r * 15) * dt;
      if (f.y > innerHeight + 6) {
        f.y = -6;
        f.x = Math.random() * innerWidth;
      }
      if (f.x < -6) f.x = innerWidth + 6;
      if (f.x > innerWidth + 6) f.x = -6;
      // A cool rim keeps the white flakes visible on the cream paper.
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.3);
      ctx.fillStyle = '#fff';
      ctx.globalAlpha = 0.9;
      ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = '#8fa3b5';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
