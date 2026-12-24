const $ = id => document.getElementById(id);
const timeEl = $('time');
const bar = $('bar');
const startBtn = $('start');
const modeBtns = document.querySelectorAll('.mode');

// ---------- Saved data ----------
function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function store(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is unavailable; data lasts until the page closes
  }
}

const labels = { focus: 'Time to focus', short: 'Take a short break', long: 'Take a long break' };
const durations = load('durations', { focus: 25, short: 5, long: 15 });
const today = new Date().toDateString();
let stats = load('stats', {});
if (stats.date !== today) stats = { date: today, sessions: 0, minutes: 0 };

// ---------- Timer ----------
const LENGTH = 2 * Math.PI * 54;
let mode = 'focus';
let total = durations.focus * 60;
let remaining = total;
let endTime = null;
let timer = null;
let audio = null;

function showTime() {
  const min = String(Math.floor(remaining / 60)).padStart(2, '0');
  const sec = String(remaining % 60).padStart(2, '0');
  timeEl.textContent = `${min}:${sec}`;
  document.title = `${min}:${sec} - Focus Timer`;
  bar.style.strokeDasharray = LENGTH;
  bar.style.strokeDashoffset = LENGTH * (1 - remaining / total);
}

function showStats() {
  if (stats.date !== new Date().toDateString()) {
    stats = { date: new Date().toDateString(), sessions: 0, minutes: 0 };
  }
  $('sessions').textContent = stats.sessions;
  $('minutes').textContent = stats.minutes;
  $('goal').value = Math.min(stats.sessions, 4);
  $('goalText').textContent = stats.sessions >= 4 ? 'Goal reached 🎉' : `${stats.sessions} / 4 sessions`;
}

function stop() {
  clearInterval(timer);
  timer = null;
  startBtn.textContent = 'Start';
}

function setMode(next) {
  stop();
  mode = next;
  total = remaining = durations[mode] * 60;
  document.body.dataset.mode = mode;
  modeBtns.forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
  $('label').textContent = labels[mode];
  showTime();
}

function beep() {
  if (!audio) return;
  [0, 0.25, 0.5].forEach(delay => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const at = audio.currentTime + delay;
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.2, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.2);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + 0.2);
  });
}

// Move on to the next mode: every 4th focus session earns a long break
function finish(completed) {
  if (completed && mode === 'focus') {
    showStats();
    stats.sessions++;
    stats.minutes += total / 60;
    store('stats', stats);
    showStats();
  }
  if (mode !== 'focus') setMode('focus');
  else setMode(completed && stats.sessions % 4 === 0 ? 'long' : 'short');
}

function tick() {
  // Use the clock so the timer stays accurate in background tabs
  remaining = Math.max(0, Math.round((endTime - Date.now()) / 1000));
  showTime();
  if (remaining === 0) {
    beep();
    finish(true);
  }
}

function toggle() {
  if (timer) {
    tick();
    stop();
    return;
  }
  // Browsers only allow sound after the user interacts with the page
  if (!audio && window.AudioContext) audio = new AudioContext();
  endTime = Date.now() + remaining * 1000;
  timer = setInterval(tick, 250);
  startBtn.textContent = 'Pause';
}

startBtn.addEventListener('click', toggle);
$('reset').addEventListener('click', () => setMode(mode));
$('skip').addEventListener('click', () => finish(false));
modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));

document.addEventListener('keydown', e => {
  if (e.target.closest('input, button') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Space') {
    e.preventDefault();
    toggle();
  }
  if (e.key.toLowerCase() === 'r') setMode(mode);
});

// ---------- Settings and theme ----------
const settings = $('settings');
$('settingsBtn').addEventListener('click', () => {
  settings.hidden = !settings.hidden;
  for (const key in durations) $(`set-${key}`).value = durations[key];
});
settings.addEventListener('submit', e => {
  e.preventDefault();
  for (const key in durations) durations[key] = Number($(`set-${key}`).value);
  store('durations', durations);
  settings.hidden = true;
  setMode(mode);
});

function setTheme(light) {
  document.body.classList.toggle('light', light);
  $('theme').textContent = light ? '🌙 Dark' : '☀️ Light';
  store('light', light);
}
$('theme').addEventListener('click', () => setTheme(!document.body.classList.contains('light')));

// ---------- Tasks ----------
const form = $('form');
const input = $('input');
const list = $('list');
const empty = $('empty');

let tasks = load('tasks', []);
const save = () => store('tasks', tasks);

function render() {
  list.innerHTML = '';
  tasks.forEach((task, i) => {
    const li = document.createElement('li');
    li.classList.toggle('done', task.done);

    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = task.done;
    box.addEventListener('change', () => {
      task.done = box.checked;
      save();
      render();
    });

    const text = document.createElement('span');
    text.textContent = task.text;

    const del = document.createElement('button');
    del.textContent = '✕';
    del.setAttribute('aria-label', 'Delete task');
    del.addEventListener('click', () => {
      tasks.splice(i, 1);
      save();
      render();
    });

    li.append(box, text, del);
    list.append(li);
  });
  empty.hidden = tasks.length > 0;
  const done = tasks.filter(t => t.done).length;
  $('completed').textContent = done;
  const next = tasks.find(t => !t.done);
  $('current').textContent = next ? next.text : 'Add a task to get started';
  $('clear').hidden = done === 0;
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  tasks.push({ text, done: false });
  input.value = '';
  save();
  render();
});

$('clear').addEventListener('click', () => {
  tasks = tasks.filter(t => !t.done);
  save();
  render();
});

const hour = new Date().getHours();
$('greeting').textContent = hour < 12 ? 'Good morning 👋' : hour < 17 ? 'Good afternoon 👋' : 'Good evening 👋';

setTheme(load('light', false));
setMode('focus');
showStats();
render();
