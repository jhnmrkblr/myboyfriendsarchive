/*
  THE BOYFRIEND ARCHIVES
  Add your own photos in the /photos folder, then update the photo paths
  in the memories array below. Keep file names simple (no spaces).
*/

const memories = [
  {
    chapter: "CHAPTER 01",
    title: "Our First Photo",
    text: "Every beautiful story has a beginning. This is where ours started.",
    photos: [
      { image: "photos/Began1.jpg", caption: "The beginning of us" },
      { image: "photos/Began2.jpg", caption: "A moment I'll keep" },
      { image: "photos/Began3.jpg", caption: "My favorite smile" },
      { image: "photos/Began4.jpg", caption: "Where it started" }
    ],
    note: "I didn't know then how many of my favorite memories would have you in them."
  },
  {
    chapter: "CHAPTER 02",
    title: "First Date",
    text: "The ordinary days become extraordinary when they're shared with you.",
    photos: [
      { image: "photos/date1.jpg", caption: "Just being us" },
      { image: "photos/date2.jpg", caption: "One of my favorites" },
      { image: "photos/date3.jpg", caption: "Small smiles" },
      { image: "photos/date4.jpg", caption: "Every day with you" }
    ],
    note: "It's the little things with you that mean the most."
  },
  {
    chapter: "CHAPTER 03",
    title: "Date with us",
    text: "New places, familiar smiles, and memories collected along the way.",
    left: { image: "photos/our-adventure-1.jpg", caption: "Somewhere together" },
    right: { image: "photos/diy1.jpg", caption: "Let's go again" },
    note: "No matter where we go, my favorite part is being there with you."
  },
  {
    chapter: "CHAPTER 04",
    title: "A Few of My Favorite Things",
    text: "A few snapshots of the moments I wish I could pause for a little longer.",
    photos: [
      { image: "photos/fave1.jpg", caption: "A day to remember" },
      { image: "photos/fave2.jpg", caption: "Always worth keeping" },
      { image: "photos/fave3add .jpg", caption: "Sweet moments" },
      { image: "photos/fave4.jpg", caption: "My happy place" },
      { image: "photos/fave5.jpg", caption: "Better together" },
      { image: "photos/fave6.jpg", caption: "Forever favorite" }
    ],
    note: "If I could save every little moment, I would. These are just a few."
  }
];

const PROFILE_STORAGE_KEY = "boyfriendArchivesProfiles_v1";

const profileConfigs = {
  boyfriend: {
    kicker: "ALL ABOUT ME",
    heading: "ALL ABOUT ME",
    placeholders: {
      nickname: "My nickname",
      birthday: "My birthday",
      favoriteFood: "My favorite food",
      hobbies: "My hobbies"
    },
    photos: [
      { image: "photos/jepoy1.JPG", caption: "My favorite person" },
      { image: "photos/jepoy2.JPG", caption: "My baby" }
    ]
  },
  mine: {
    kicker: "ALL ABOUT ME",
    heading: "All About Me",
    placeholders: {
      nickname: "My nickname",
      birthday: "My birthday",
      favoriteFood: "My favorite food",
      hobbies: "My hobbies"
    },
    photos: [
      { image: "photos/choy1.jpg", caption: "Just me" },
      { image: "photos/choy2.jpg", caption: "Happy with you" }
    ]
  }
};

function loadProfiles() {
  const defaults = {
    boyfriend: { nickname: "", birthday: "", favoriteFood: "", hobbies: "" },
    mine: { nickname: "", birthday: "", favoriteFood: "", hobbies: "" }
  };
  try {
    const raw = window.localStorage?.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    for (const key of ["boyfriend", "mine"]) {
      if (parsed && typeof parsed[key] === "object" && parsed[key] !== null) {
        defaults[key] = { ...defaults[key], ...parsed[key] };
      }
    }
  } catch {
    // Ignore storage access errors in restricted contexts.
  }
  return defaults;
}

const profiles = loadProfiles();
const saveTimers = {};

function saveProfiles() {
  try {
    window.localStorage?.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage access errors in restricted contexts.
  }
}

function flashSaveBadge(who) {
  const badge = book.querySelector(`[data-save-badge="${who}"]`);
  if (!badge) return;
  badge.classList.add("is-visible");
  window.clearTimeout(saveTimers[who]);
  saveTimers[who] = window.setTimeout(() => badge.classList.remove("is-visible"), 1400);
}

const pages = [
  { type: "cover" },
  { type: "welcome" },
  memories[0],
  { type: "profile", who: "boyfriend" },
  { type: "profile", who: "mine" },
  ...memories.slice(1),
  { type: "ending" }
].map(entry => (entry.type ? entry : { type: "memory", data: entry }));

const spreads = [{ left: null, right: 0 }];
for (let i = 1; i < pages.length; i += 2) {
  spreads.push({
    left: i,
    right: i + 1 < pages.length ? i + 1 : null
  });
}

const STRIP_COUNT = 10;
const WAVE_DURATION = 900;

let spreadStep = 0; // Starts closed showing the single front cover page.
let isAnimating = false;

const book = document.getElementById("book");
const leftPage = document.getElementById("leftPage");
const rightPage = document.getElementById("rightPage");
const leftContent = document.getElementById("leftContent");
const rightContent = document.getElementById("rightContent");
const leftNumber = document.getElementById("leftNumber");
const rightNumber = document.getElementById("rightNumber");
const pageTurner = document.getElementById("pageTurner");

function coverMarkup() {
  return `<div class="cover-page">
    <span class="cover-kicker">A PERSONAL COLLECTION</span>
    <div class="cover-heart">♡</div>
    <h2 class="cover-title">The Jepoy and choy<br>Archives</h2>
    <p class="cover-subtitle">Our story in pictures</p>
    <span class="cover-foot">VOLUME 001 · MADE WITH LOVE</span>
  </div>`;
}

function photoMarkup(photo, extraClass = "") {
  return `<figure class="photo-frame ${extraClass}">
    <span class="tape"></span>
    <img src="${photo.image}" alt="${escapeHtml(photo.caption)}"
      onerror="this.style.display='none'; this.nextElementSibling.style.display='grid';">
    <div class="empty-photo" style="display:none">♡<br>Add your photo:<br>${photo.image}</div>
    <figcaption class="photo-caption">${escapeHtml(photo.caption)}</figcaption>
  </figure>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[char]));
}

function renderPage(page, side) {
  if (!page) return "";
  if (page.type === "cover") return coverMarkup();

  if (page.type === "welcome") {
    return `<div class="welcome-message">
      <p>I made this little book for us. It's filled with pieces of our story, the moments that made me smile, and the memories I want to keep close to my heart.</p>
      <p>Every picture holds a special meaning, reminding me of the happiness, laughter, and love we've shared. Even the simplest moments become unforgettable when I'm with you.</p>
      <p>I hope that as you turn each page, you'll smile and remember how beautiful our journey has been. This is just a little collection of our memories, with so many more waiting to be made.</p>
      <p class="welcome-closing">Here's to us and to a lifetime of beautiful memories together. ♡</p>
    </div>`;
  }

  if (page.type === "profile") {
    const cfg = profileConfigs[page.who];
    const data = profiles[page.who];
    const fields = [
      { key: "nickname", label: "Nickname" },
      { key: "birthday", label: "Birthday" },
      { key: "favoriteFood", label: "Favorite Food" },
      { key: "hobbies", label: "Hobbies" }
    ];
    const fieldRows = fields.map(({ key, label }) => {
      return `<label class="profile-field">
        <span>${label}</span>
        <input type="text" data-profile="${page.who}" data-field="${key}"
          value="${escapeHtml(data[key] || "")}" placeholder="${escapeHtml(cfg.placeholders[key])}"
          autocomplete="off">
      </label>`;
    }).join("");

    return `<div class="profile-page">
      <div class="profile-header">
        <p class="chapter-label">${cfg.kicker}</p>
        <span class="save-badge" data-save-badge="${page.who}">Saved ♡</span>
      </div>
      <h2 class="page-heading">${cfg.heading}</h2>
      <div class="profile-fields">${fieldRows}</div>
      <div class="photo-grid profile-photos">${cfg.photos.map(p => photoMarkup(p)).join("")}</div>
    </div>`;
  }

  if (page.type === "memory") {
    const item = page.data;
    if (Array.isArray(item.photos) && item.photos.length) {
      const isSix = item.photos.length >= 6;
      const isQuad = item.photos.length >= 4;
      const gridClass = isSix
        ? "photo-grid photo-grid-4 photo-grid-6"
        : (isQuad ? "photo-grid photo-grid-4" : "photo-grid");
      const pageClass = isSix
        ? "memory-quad memory-six"
        : (isQuad ? "memory-quad" : "memory-multi");
      return `<div class="${pageClass}">
        <p class="chapter-label">${item.chapter}</p>
        <h2 class="page-heading">${escapeHtml(item.title)}</h2>
        <p class="page-copy">${escapeHtml(item.text)}</p>
        <div class="${gridClass}">${item.photos.map(p => photoMarkup(p)).join("")}</div>
        <div class="note-card"><p>${escapeHtml(item.note)}</p></div>
        <span class="stamp">KEPT FOREVER ♡</span>
      </div>`;
    }
    const photo = side === "left" ? item.left : item.right;
    return `<p class="chapter-label">${item.chapter}</p>
      <h2 class="page-heading">${escapeHtml(item.title)}</h2>
      <p class="page-copy">${escapeHtml(item.text)}</p>
      ${photoMarkup(photo)}
      <div class="note-card"><p>${escapeHtml(item.note)}</p></div>
      <span class="stamp">KEPT FOREVER ♡</span>`;
  }

  if (page.type === "ending") {
    return `<div class="cover-page">
      <span class="cover-kicker">THE STORY DOESN'T END HERE</span>
      <div class="cover-heart">♡</div>
      <h2 class="cover-title">To be<br>continued...</h2>
      <p class="cover-subtitle">More memories are waiting for us.</p>
      <span class="cover-foot">I LOVE YOU · ALWAYS</span>
    </div>`;
  }
  return "";
}

function pageNumberFor(index) {
  if (index === null || index === 0) return "";
  return String(index + 1);
}

function renderTurnMarkup(index, side) {
  const page = index !== null ? pages[index] : null;
  const num = pageNumberFor(index);
  const numHtml = num ? `<span class="page-number">${num}</span>` : "";
  return `${renderPage(page, side)}${numHtml}`;
}

function buildWaveMesh(frontHtml, backHtml) {
  const strips = [];
  let root = null;
  let parent = null;

  for (let k = 0; k < STRIP_COUNT; k++) {
    const strip = document.createElement("div");
    strip.className = "wave-strip";
    if (k === 0) {
      strip.classList.add("strip-root");
      strip.style.width = `${100 / STRIP_COUNT}%`;
    }
    if (k === STRIP_COUNT - 1) strip.classList.add("strip-edge");

    const frontFace = createWaveFace("wave-front", frontHtml, k);
    const backFace = createWaveFace("wave-back", backHtml, STRIP_COUNT - 1 - k);
    strip.appendChild(frontFace.el);
    strip.appendChild(backFace.el);

    strips.push({ el: strip, frontShade: frontFace.shade, backShade: backFace.shade });
    if (parent) parent.appendChild(strip);
    else root = strip;
    parent = strip;
  }

  pageTurner.innerHTML = "";
  pageTurner.appendChild(root);
  return strips;
}

function createWaveFace(faceClass, html, sliceIndex) {
  const face = document.createElement("div");
  face.className = `wave-face ${faceClass}`;

  const clip = document.createElement("div");
  clip.className = "wave-clip";

  const content = document.createElement("div");
  content.className = "wave-content page-content";
  content.style.width = `${STRIP_COUNT * 100}%`;
  content.style.left = `-${sliceIndex * 100}%`;
  content.innerHTML = html;

  const shade = document.createElement("div");
  shade.className = "wave-shade";

  clip.appendChild(content);
  face.appendChild(clip);
  face.appendChild(shade);
  return { el: face, shade };
}

function computeStripAngles(progress, direction) {
  const angles = new Array(STRIP_COUNT);
  for (let k = 0; k < STRIP_COUNT; k++) {
    const u = k / (STRIP_COUNT - 1);
    const start = (1 - u) * 0.16;
    const end = 0.78 + u * 0.22;
    const pu = Math.max(0, Math.min(1, (progress - start) / (end - start)));
    const eased = 0.5 - 0.5 * Math.cos(pu * Math.PI);
    const base = -180 * eased;
    const amp = 16 * (0.35 + 0.65 * u);
    const wave = Math.sin(pu * Math.PI) * amp * Math.sin(u * Math.PI * 1.8 - progress * Math.PI * 2.8);
    const forwardTheta = Math.max(-180, Math.min(0, base + wave));
    angles[k] = direction === "forward" ? forwardTheta : -180 - forwardTheta;
  }
  return angles;
}

function applyWavePose(strips, progress, direction) {
  const angles = computeStripAngles(progress, direction);
  const liftEnvelope = Math.sin(progress * Math.PI);

  for (let k = 0; k < STRIP_COUNT; k++) {
    const theta = angles[k];
    const localY = k === 0 ? theta : theta - angles[k - 1];
    const flutterX = k === 0
      ? 0
      : 0.45 * liftEnvelope * Math.sin((k / STRIP_COUNT) * Math.PI * 1.4 - progress * Math.PI * 2);

    if (k === 0) {
      const zLift = (2.5 * liftEnvelope).toFixed(2);
      strips[k].el.style.transform = `translateZ(${zLift}px) rotateY(${localY.toFixed(2)}deg)`;
    } else {
      strips[k].el.style.transform = `rotateY(${localY.toFixed(2)}deg) rotateX(${flutterX.toFixed(2)}deg)`;
    }

    // Dynamic paper shading and highlight along the wave crest/trough.
    const bend = k === 0 ? 0 : localY;
    const tiltShadow = Math.sin((-theta / 180) * Math.PI) * 0.14;
    const frontCrest = bend < -0.4 ? Math.min(0.16, -bend * 0.015) : 0;
    const frontTrough = bend > 0.4 ? Math.min(0.16, bend * 0.014) : 0;
    const backCrest = bend > 0.4 ? Math.min(0.16, bend * 0.015) : 0;
    const backTrough = bend < -0.4 ? Math.min(0.16, -bend * 0.014) : 0;

    strips[k].frontShade.style.background = frontCrest > 0
      ? `rgba(255, 255, 255, ${frontCrest.toFixed(3)})`
      : `rgba(75, 7, 13, ${(tiltShadow * 0.65 + frontTrough).toFixed(3)})`;
    strips[k].backShade.style.background = backCrest > 0
      ? `rgba(255, 255, 255, ${backCrest.toFixed(3)})`
      : `rgba(75, 7, 13, ${(tiltShadow * 0.55 + backTrough).toFixed(3)})`;
  }
}

function renderSpread() {
  const spread = spreads[spreadStep];
  const isClosed = spreadStep === 0;
  const canNext = spreadStep < spreads.length - 1;

  book.classList.toggle("is-closed", isClosed);
  book.classList.toggle("can-next", canNext);
  leftContent.innerHTML = spread.left !== null ? renderPage(pages[spread.left], "left") : "";
  rightContent.innerHTML = spread.right !== null ? renderPage(pages[spread.right], "right") : "";
  leftNumber.textContent = pageNumberFor(spread.left);
  rightNumber.textContent = pageNumberFor(spread.right);
}

function turnPage(direction) {
  if (isAnimating) return;
  const nextStep = direction === "forward"
    ? Math.min(spreadStep + 1, spreads.length - 1)
    : Math.max(spreadStep - 1, 0);
  if (nextStep === spreadStep) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    spreadStep = nextStep;
    renderSpread();
    return;
  }

  isAnimating = true;
  const cur = spreads[spreadStep];
  const next = spreads[nextStep];
  const openingFromCover = spreadStep === 0 && nextStep === 1;
  const closingToCover = spreadStep === 1 && nextStep === 0;

  const frontIndex = direction === "forward" ? cur.right : next.right;
  const backIndex = direction === "forward" ? next.left : cur.left;
  const strips = buildWaveMesh(
    renderTurnMarkup(frontIndex, "right"),
    renderTurnMarkup(backIndex, "left")
  );
  applyWavePose(strips, 0, direction);

  if (openingFromCover) {
    book.classList.remove("is-closed");
    book.classList.add("is-opening");
  } else if (closingToCover) {
    book.classList.add("is-closed", "is-closing");
  }

  if (direction === "forward") {
    rightContent.innerHTML = next.right !== null ? renderPage(pages[next.right], "right") : "";
    rightNumber.textContent = pageNumberFor(next.right);
  } else if (!closingToCover) {
    leftContent.innerHTML = next.left !== null ? renderPage(pages[next.left], "left") : "";
    leftNumber.textContent = pageNumberFor(next.left);
  }

  book.classList.toggle("can-next", nextStep < spreads.length - 1);

  const startTime = performance.now();
  function tick(now) {
    const progress = Math.min(1, (now - startTime) / WAVE_DURATION);
    applyWavePose(strips, progress, direction);
    if (progress < 1) {
      window.requestAnimationFrame(tick);
      return;
    }

    spreadStep = nextStep;
    book.classList.remove("is-opening", "is-closing");
    renderSpread();
    pageTurner.innerHTML = "";
    isAnimating = false;
  }
  window.requestAnimationFrame(tick);
}

book.addEventListener("input", event => {
  const fieldEl = event.target.closest?.("[data-profile][data-field]");
  if (!fieldEl) return;
  const { profile, field } = fieldEl.dataset;
  if (!profiles[profile]) return;
  profiles[profile][field] = fieldEl.value;
  saveProfiles();
  flashSaveBadge(profile);
});
leftPage.addEventListener("click", event => {
  if (event.target.closest?.("input, textarea, label, button, a")) return;
  if (!window.getSelection()?.toString()) turnPage("backward");
});
rightPage.addEventListener("click", event => {
  if (event.target.closest?.("input, textarea, label, button, a")) return;
  if (!window.getSelection()?.toString()) turnPage("forward");
});
document.addEventListener("keydown", event => {
  if (event.target?.matches?.("input, textarea, select, [contenteditable]")) return;
  if (event.key === "ArrowRight") turnPage("forward");
  if (event.key === "ArrowLeft") turnPage("backward");
});

renderSpread();