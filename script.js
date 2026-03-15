// ====== Sydney time config ======
const SYDNEY_OFFSET = '+11:00';

// Trip window
const TRIP_START = new Date(`2026-03-16T00:00:00${SYDNEY_OFFSET}`);
const RETURN_TIME = new Date(`2026-03-24T06:10:00${SYDNEY_OFFSET}`);

// Messages
const SCHEDULE = [
  {
    date: `2026-03-16T00:00:00${SYDNEY_OFFSET}`,
    text: 'last day together (again) :(((',
  },
  {
    date: `2026-03-17T00:00:00${SYDNEY_OFFSET}`,
    text: 'missing you already 🥺 cant wait until we are flying somewhere together',
  },
  {
    date: `2026-03-18T00:00:00${SYDNEY_OFFSET}`,
    text: 'ooh front bar night hope its a goood one 🤞',
  },
  {
    date: `2026-03-19T00:00:00${SYDNEY_OFFSET}`,
    text: 'missed waking up next to you this morning 😭',
  },
  {
    date: `2026-03-20T00:00:00${SYDNEY_OFFSET}`,
    text: 'thinking about you lots today and how special you are to me 😽',
  },
  {
    date: `2026-03-21T00:00:00${SYDNEY_OFFSET}`,
    text: 'enjoy the foooty today, hope the giants win 😎',
  },
  {
    date: `2026-03-22T00:00:00${SYDNEY_OFFSET}`,
    text: 'hope miles and puffles are besties, please send some photos',
  },
  {
    date: `2026-03-23T00:00:00${SYDNEY_OFFSET}`,
    text: 'on my way back home now, not much longer now 🫶',
  },
  {
    date: `2026-03-24T06:10:00${SYDNEY_OFFSET}`,
    text: 'IM BACK BABYYYYY SEE YOU SOOOOOOON ‼️‼️‼️',
  },
];

// localStorage keys
const LS_OPENED = 'countdown_opened_v3';

// State to track messages currently being typed
const typingIndices = new Set();

// DOM References
const refs = {
  days: document.getElementById('days'),
  hours: document.getElementById('hours'),
  minutes: document.getElementById('minutes'),
  seconds: document.getElementById('seconds'),
  progressText: document.getElementById('progressText'),
  progressPct: document.getElementById('progressPct'),
  barFill: document.getElementById('barFill'),
  woodstock: document.getElementById('woodstock'),
  statusLine: document.getElementById('statusLine'),
  messageList: document.getElementById('messageList'),
  fxLayer: document.getElementById('fx-layer'),
  clouds: document.getElementById('clouds'),
  stars: document.getElementById('stars'),
  snoopy: document.getElementById('snoopy'),
};

// ====== Day & Night Logic ======

function initStars() {
  if (!refs.stars) return;
  const count = 50;
  for (let i = 0; i < count; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const size = Math.random() * 2 + 1;
    const dur = 2 + Math.random() * 3;
    const driftDur = 30 + Math.random() * 60; // Slow, 30-90s
    const dx = (Math.random() - 0.5) * 100; // Move up to 50px left or right
    const dy = (Math.random() - 0.5) * 100; // Move up to 50px up or down

    star.style.left = `${x}%`;
    star.style.top = `${y}%`;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.setProperty('--dur', `${dur}s`);
    star.style.setProperty('--drift-dur', `${driftDur}s`);
    star.style.setProperty('--dx', `${dx}px`);
    star.style.setProperty('--dy', `${dy}px`);
    refs.stars.appendChild(star);
  }
}

function updateDayNight() {
  const now = new Date();
  const hours = now.getHours();
  // Night is 7 PM (19) to 6 AM (6)
  const isNight = hours >= 19 || hours < 6;

  if (isNight) {
    document.body.classList.add('night-mode');
  } else {
    document.body.classList.remove('night-mode');
  }
}

function spawnShootingStar() {
  // Only spawn if it's night-mode
  if (!document.body.classList.contains('night-mode')) return;

  const star = document.createElement('div');
  star.className = 'shooting-star';

  // Randomize starting position (top half)
  const x = Math.random() * 80;
  const y = Math.random() * 40;
  const angle = 20 + Math.random() * 30; // Downward angle
  const dur = 1 + Math.random() * 1.5;

  star.style.setProperty('--x', `${x}%`);
  star.style.setProperty('--y', `${y}%`);
  star.style.setProperty('--angle', `${angle}deg`);
  star.style.setProperty('--dur', `${dur}s`);

  document.body.appendChild(star);

  // Auto-remove after animation
  setTimeout(() => star.remove(), 3000);
}

// ====== Helpers ======
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const pad2 = (n) => String(n).padStart(2, '0');

function typeWriter(element, text, index = 0, speed = 40, callback = null) {
  if (index < text.length) {
    element.textContent += text.charAt(index);
    setTimeout(
      () => typeWriter(element, text, index + 1, speed, callback),
      speed,
    );
  } else {
    if (callback) callback();
  }
}

function loadMap(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveMap(key, obj) {
  localStorage.setItem(key, JSON.stringify(obj));
}

function formatUnlockDate(d) {
  return new Intl.DateTimeFormat('en-AU', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(d);
}

// ====== Unlock logic ======
const isUnlocked = (date, now = new Date()) =>
  now.getTime() >= new Date(date).getTime();

// ====== Countdown Update ======
function updateElementWithAnim(el, newValue) {
  if (el.textContent !== newValue) {
    el.textContent = newValue;
  }
}

// ====== Countdown + progress ======
function tickCountdown() {
  const now = new Date();
  const diff = RETURN_TIME.getTime() - now.getTime();

  if (diff <= 0) {
    updateElementWithAnim(refs.days, '0');
    updateElementWithAnim(refs.hours, '00');
    updateElementWithAnim(refs.minutes, '00');
    updateElementWithAnim(refs.seconds, '00');
    refs.statusLine.textContent = 'he’s back!!! 🏠💖';
    refs.progressText.textContent = 'progress';
    refs.progressPct.textContent = '100%';
    refs.barFill.style.width = '100%';
    refs.woodstock.style.left = '100%';
    return;
  }

  const totalSeconds = Math.floor(diff / 1000);
  const d = Math.floor(totalSeconds / (3600 * 24));
  const h = Math.floor((totalSeconds % (3600 * 24)) / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  updateElementWithAnim(refs.days, String(d));
  updateElementWithAnim(refs.hours, pad2(h));
  updateElementWithAnim(refs.minutes, pad2(m));
  updateElementWithAnim(refs.seconds, pad2(s));

  // Progress logic
  const totalTrip = RETURN_TIME.getTime() - TRIP_START.getTime();
  const elapsed = now.getTime() - TRIP_START.getTime();
  const pct = clamp((elapsed / totalTrip) * 100, 0, 100);
  const pctRounded = Math.floor(pct);

  refs.barFill.style.width = `${pct}%`;
  refs.woodstock.style.left = `${pct}%`;
  refs.progressPct.textContent = `${pctRounded}%`;
}

// ====== Heart burst FX ======
function burstHeartsAt(x, y, count = 24) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';

    const x0 = x + (Math.random() * 20 - 10);
    const y0 = y + (Math.random() * 20 - 10);

    const dx = Math.random() * 300 - 150;
    const dy = -(Math.random() * 250 + 100);

    const rot = Math.random() * 180 - 90 + 'deg';

    p.style.setProperty('--x0', `${x0}px`);
    p.style.setProperty('--y0', `${y0}px`);
    p.style.setProperty('--x1', `${x0 + dx}px`);
    p.style.setProperty('--y1', `${y0 + dy}px`);
    p.style.setProperty('--r', rot);
    p.style.animationDelay = `${Math.random() * 150}ms`;

    refs.fxLayer.appendChild(p);
    p.addEventListener('animationend', () => p.remove());
  }
}

// ====== Messages UI ======
function renderMessages() {
  const now = new Date();
  const opened = loadMap(LS_OPENED);

  // Instead of clearing every time, we should only update if needed.
  // For simplicity in this step, we still re-render but with cleaner code.
  refs.messageList.innerHTML = '';

  SCHEDULE.forEach((item, i) => {
    const unlocked = isUnlocked(item.date, now);
    const unlockDate = new Date(item.date);

    const row = document.createElement('div');
    row.className = 'msg';

    const left = document.createElement('div');
    left.className = 'msg-left';

    const title = document.createElement('div');
    title.className = 'msg-title';
    title.textContent = `day ${i + 1}`;

    const body = document.createElement('div');
    body.className = 'msg-body';

    const meta = document.createElement('div');
    meta.className = 'msg-meta';

    if (!unlocked) {
      body.textContent = '🔒 locked';
      meta.textContent = `unlocks ${formatUnlockDate(unlockDate)}`;
    } else {
      if (opened[i]) {
        if (!typingIndices.has(i)) {
          body.textContent = item.text;
        }
        meta.textContent = 'opened';
      } else {
        body.textContent = '🩵 click to open ';
        meta.textContent = `unlocked ${formatUnlockDate(unlockDate)}`;
      }
    }

    left.appendChild(title);
    left.appendChild(body);
    left.appendChild(meta);

    const stamp = document.createElement('div');
    stamp.className = unlocked ? 'letter-stamp' : 'letter-stamp locked';

    if (!unlocked) {
      stamp.textContent = '🔒';
    } else if (opened[i]) {
      stamp.classList.add('open');
      stamp.textContent = '❤️';
    } else {
      stamp.textContent = '💌';
    }

    if (unlocked) {
      stamp.addEventListener('click', () => {
        const currentOpened = loadMap(LS_OPENED);

        if (!currentOpened[i]) {
          // Burst hearts when opening the letter for the first time
          const rect = stamp.getBoundingClientRect();
          burstHeartsAt(rect.left + rect.width / 2, rect.top + rect.height / 2);

          currentOpened[i] = true;
          saveMap(LS_OPENED, currentOpened);

          typingIndices.add(i);
          renderMessages();

          // Find the newly rendered body and type into it
          const allBodies = refs.messageList.querySelectorAll('.msg-body');
          const targetBody = allBodies[i];
          targetBody.textContent = '';
          typeWriter(targetBody, item.text, 0, 40, () => {
            typingIndices.delete(i);
          });
        }
      });
    }

    row.appendChild(left);
    row.appendChild(stamp);
    refs.messageList.appendChild(row);
  });
}

// ====== Background Clouds ======
function initClouds(count = 10) {
  for (let i = 0; i < count; i++) {
    const c = document.createElement('div');
    c.className = 'cloud';

    // Randomize initial vertical position
    c.style.top = `${Math.random() * 80}vh`;

    const duration = 50 + Math.random() * 80; // Slower clouds
    c.style.animationDuration = `${duration}s`;

    // Spread them horizontally by randomly offsetting their animation progress
    c.style.animationDelay = `-${Math.random() * duration}s`;

    // Vary size and scale for depth
    const width = 150 + Math.random() * 200; // 150px to 350px
    c.style.width = `${width}px`;
    c.style.height = `${width * 0.6}px`;

    const opacity = 0.3 + Math.random() * 0.4;
    c.style.opacity = opacity;

    // Randomize z-depth
    c.style.zIndex = Math.floor(Math.random() * 3) - 2;

    refs.clouds.appendChild(c);
  }
}

// ====== Init ======
function init() {
  initClouds();
  initStars();
  updateDayNight();

  tickCountdown();
  renderMessages();

  setInterval(tickCountdown, 1000);
  setInterval(updateDayNight, 60000); // Check every minute

  // Occasional shooting stars (every 5s)
  setInterval(spawnShootingStar, 5000);

  // Heart confetti on Snoopy/Woodstock click
  [refs.snoopy, refs.woodstock].forEach((el) => {
    if (!el) return;
    el.addEventListener('click', () => {
      const rect = el.getBoundingClientRect();
      burstHeartsAt(rect.left + rect.width / 2, rect.top + rect.height / 2);
    });
  });

  // Only re-render messages once a minute if no action is taken,
  // or when an unlock happens.
  setInterval(renderMessages, 60000);
}

init();
