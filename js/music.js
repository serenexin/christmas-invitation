// An optional opening fanfare (audio/opening.mp3, bring your own), then a slow Jingle Bells on a loop,
// with one button to stop it.
// Also the small bells the page rings when something is tapped.
const PREF = 'hotpot.music';
const OPENING = 'audio/opening.mp3';
const SONG = 'audio/jingle-bells-calm.mp3';

const hertz = (note) => 440 * 2 ** ((note - 69) / 12);
let context;

function audio() {
  if (!context) context = new AudioContext();
  if (context.state === 'suspended') context.resume();
  return context;
}

// One small bell: a sine with two soft overtones that rings out.
function bell(note, delay = 0, volume = 0.09, ring = 1.2) {
  const now = audio();
  const start = now.currentTime + delay;
  const envelope = now.createGain();
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(volume, start + 0.008);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + ring);
  for (const [multiple, level] of [[1, 1], [2, 0.35], [3.01, 0.12]]) {
    const tone = now.createOscillator();
    const share = now.createGain();
    tone.frequency.value = hertz(note) * multiple;
    share.gain.value = level;
    tone.connect(share).connect(envelope);
    tone.start(start);
    tone.stop(start + ring + 0.05);
  }
  envelope.connect(now.destination);
}

// Taps walk up a five-note scale, so any run of taps sounds like a tune.
const SCALE = [72, 74, 76, 79, 81, 84, 86, 88];
let step = 0;
export const chime = () => bell(SCALE[step++ % SCALE.length]);
export const ding = () => [84, 88, 91].forEach((note, index) => bell(note, index * 0.09, 0.1, 1.4));

const wanted = () => {
  try {
    return localStorage.getItem(PREF) !== 'off';
  } catch {
    return true;
  }
};

export function setupMusic() {
  const button = document.getElementById('music');
  const player = new Audio();
  // Both files are fetched while the envelope is still sealed, so the tap is heard at once.
  player.preload = 'auto';
  player.volume = 0.7;
  player.src = OPENING;
  const warm = new Audio();
  warm.preload = 'auto';
  warm.src = SONG;
  let started = false;

  const put = (src, loop) => {
    player.src = src;
    player.loop = loop;
  };
  // When the fanfare ends, the song takes over and repeats.
  const song = () => {
    if (player.loop) return;
    put(SONG, true);
    if (started && wanted()) player.play().catch(() => {});
  };
  player.addEventListener('ended', song);
  // No fanfare file in the folder? Go straight to the song.
  player.addEventListener('error', song);

  const show = () => {
    const on = !player.paused;
    button.textContent = on ? '🎵' : '🔇';
    button.ariaLabel = on ? 'Stop the music' : 'Play the music';
    button.classList.toggle('is-on', on);
  };
  player.addEventListener('play', show);
  player.addEventListener('pause', show);

  button.addEventListener('click', () => {
    if (player.paused) player.play().catch(() => {});
    else player.pause();
    try {
      localStorage.setItem(PREF, player.paused ? 'off' : 'on');
    } catch {}
  });

  return {
    // Called from the tap that opens the envelope, which is what lets a browser play sound.
    start() {
      started = true;
      button.hidden = false;
      if (wanted()) player.play().catch(() => {});
      show();
    },
  };
}
