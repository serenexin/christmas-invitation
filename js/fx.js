// One canvas for the bursts: gold light when the envelope opens, confetti for the little wins.
const canvas = document.getElementById('fx');
const ctx = canvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let run = 0;

function fit() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

// Calls draw(seconds since last frame) until it returns false or something else takes the canvas.
function animate(draw) {
  const mine = ++run;
  let last = performance.now();
  fit();
  canvas.hidden = false;
  const frame = (now) => {
    if (mine !== run) return;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const more = draw(Math.min((now - last) / 1000, 0.05));
    last = now;
    if (more) requestAnimationFrame(frame);
    else canvas.hidden = true;
  };
  requestAnimationFrame(frame);
}

// Gold light flying out of the knot when the envelope is tapped.
export function starburst(x, y) {
  if (calm) return;
  const bits = Array.from({ length: 150 }, (_, i) => {
    const angle = Math.random() * 6.3;
    const speed = 120 + Math.random() * 620;
    return { x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, size: 1.5 + Math.random() * 3.5, white: i % 4 === 0 };
  });
  let age = 0;
  animate((dt) => {
    age += dt;
    for (const b of bits) {
      b.vx *= 1 - 1.6 * dt;
      b.vy = b.vy * (1 - 1.6 * dt) + 90 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      ctx.globalAlpha = Math.max(0, 1 - age / 1.9) * (0.5 + 0.5 * Math.sin(age * 18 + b.size * 9));
      ctx.fillStyle = b.white ? '#fffaf0' : '#f0d99b';
      ctx.shadowColor = '#ffd95e';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size, 0, 6.3);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    return age < 1.9;
  });
}

// Gold glitter drifting down over the invitation once it is open.
export function shower() {
  if (calm) return;
  const bits = Array.from({ length: 90 }, () => ({
    x: Math.random() * innerWidth,
    y: -Math.random() * innerHeight * 0.9,
    speed: 130 + Math.random() * 190,
    size: 1.2 + Math.random() * 2.8,
    sway: Math.random() * 6.3,
  }));
  let age = 0;
  animate((dt) => {
    age += dt;
    for (const b of bits) {
      b.y += b.speed * dt;
      b.sway += dt * 3;
      ctx.globalAlpha = Math.min(1, Math.max(0, 4.2 - age)) * (0.45 + 0.55 * Math.abs(Math.sin(b.sway * 2)));
      ctx.fillStyle = '#e7c877';
      ctx.shadowColor = '#ffd95e';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(b.x + Math.sin(b.sway) * 14, b.y, b.size, 0, 6.3);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    return age < 4.2;
  });
}

export function confetti() {
  if (calm) return;
  const colours = ['#a3162a', '#fffaf0', '#1f3d2b', '#c9a45c', '#d9485c'];
  const bits = Array.from({ length: 110 }, (_, i) => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
    const speed = 380 + Math.random() * 520;
    return {
      x: innerWidth / 2,
      y: innerHeight * 0.62,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 4 + Math.random() * 6,
      turn: Math.random() * 6.3,
      colour: colours[i % colours.length],
      round: i % 3 === 0,
    };
  });
  let age = 0;
  animate((dt) => {
    age += dt;
    ctx.globalAlpha = Math.min(1, Math.max(0, 3 - age));
    for (const b of bits) {
      b.vx *= 1 - 1.1 * dt;
      b.vy = b.vy * (1 - 1.1 * dt) + 620 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.turn += dt * 5;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.turn);
      ctx.fillStyle = b.colour;
      ctx.shadowColor = 'rgba(42,36,32,.25)';
      ctx.shadowBlur = 2;
      if (b.round) {
        ctx.beginPath();
        ctx.arc(0, 0, b.size / 2, 0, 6.3);
        ctx.fill();
      } else ctx.fillRect(-b.size / 2, -b.size / 4, b.size, (b.size / 2) * Math.abs(Math.cos(b.turn)) + 1);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    return age < 3;
  });
}
