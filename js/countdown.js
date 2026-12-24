export function startCountdown(isoDate) {
  const target = new Date(isoDate).getTime();
  const slot = (name) => document.querySelector(`[data-clock="${name}"]`);
  const pad = (n) => String(n).padStart(2, '0');

  const tick = () => {
    const left = Math.floor((target - Date.now()) / 1000);
    const started = left <= 0;
    document.querySelector('.clock__now').hidden = !started;
    document.querySelector('.clock__days').hidden = started;
    document.querySelector('.clock__rest').hidden = started;
    if (started) return;
    const days = Math.floor(left / 86400);
    slot('days').textContent = days;
    document.querySelector('[data-clock-label="days"]').textContent = days === 1 ? 'day' : 'days';
    slot('hours').textContent = pad(Math.floor(left / 3600) % 24);
    slot('minutes').textContent = pad(Math.floor(left / 60) % 60);
    slot('seconds').textContent = pad(left % 60);
    setTimeout(tick, 1000 - (Date.now() % 1000));
  };
  tick();
}
