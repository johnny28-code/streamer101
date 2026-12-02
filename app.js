const DATA_FILE = "catalogue.json";
const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const STORAGE_LIST_KEY = "velvetStreamMyList";
const STORAGE_USER_KEY = "velvetStreamUser";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const FALLBACK = [
  {
    id: "deadpool-wolverine",
    title: "Deadpool & Wolverine",
    genre: "Action",
    type: "Movie",
    year: 2024,
    duration: "2h 8m",
    rating: "R",
    description: "Two unlikely allies collide in a chaotic, fourth-wall-breaking adventure.",
    poster: "deadpool-wolverine.jpg",
    youtubeId: "73_1biulkYk"
  },
  {
    id: "dune-part-two",
    title: "Dune: Part Two",
    genre: "Sci-Fi",
    type: "Movie",
    year: 2024,
    duration: "2h 47m",
    rating: "PG-13",
    description: "Paul Atreides joins the Fremen while seeking justice across Arrakis.",
    poster: "dune-part-two.jpg",
    youtubeId: "Way9Dexny3w"
  },
  {
    id: "inside-out-2",
    title: "Inside Out 2",
    genre: "Animation",
    type: "Movie",
    year: 2024,
    duration: "1h 36m",
    rating: "PG",
    description: "Riley enters her teenage years as new emotions arrive at headquarters.",
    poster: "inside-out-2.jpg",
    youtubeId: "LEjhY15eCx0"
  },
  {
    id: "furiosa",
    title: "Furiosa: A Mad Max Saga",
    genre: "Action",
    type: "Movie",
    year: 2024,
    duration: "2h 28m",
    rating: "R",
    description: "A young Furiosa fights to survive in a brutal wasteland.",
    poster: "furiosa.jpg",
    youtubeId: "FVswuip0-co"
  },
  {
    id: "wicked",
    title: "Wicked",
    genre: "Fantasy",
    type: "Movie",
    year: 2024,
    duration: "2h 40m",
    rating: "PG",
    description: "An unlikely friendship in the Land of Oz changes two destinies.",
    poster: "wicked.jpg",
    youtubeId: "6COmYeLsz4c"
  },
  {
    id: "kung-fu-panda-4",
    title: "Kung Fu Panda 4",
    genre: "Animation",
    type: "Movie",
    year: 2024,
    duration: "1h 34m",
    rating: "PG",
    description: "Po must train a new Dragon Warrior and face a powerful new foe.",
    poster: "kung-fu-panda-4.jpg",
    youtubeId: "_inKs4eeHiI"
  },
  {
    id: "the-batman",
    title: "The Batman",
    genre: "Crime",
    type: "Movie",
    year: 2022,
    duration: "2h 56m",
    rating: "PG-13",
    description: "Batman uncovers corruption in Gotham while pursuing a serial killer.",
    poster: "the-batman.jpg",
    youtubeId: "mqqft2x_Aa4"
  },
  {
    id: "oppenheimer",
    title: "Oppenheimer",
    genre: "Drama",
    type: "Movie",
    year: 2023,
    duration: "3h",
    rating: "R",
    description: "The story of the scientist behind the first atomic bomb.",
    poster: "oppenheimer.jpg",
    youtubeId: "uYPbbksJxIg"
  },
  {
    id: "spider-verse",
    title: "Spider-Man: Across the Spider-Verse",
    genre: "Animation",
    type: "Movie",
    year: 2023,
    duration: "2h 20m",
    rating: "PG",
    description: "Miles Morales swings across the multiverse and meets other Spider-People.",
    poster: "spider-verse.jpg",
    youtubeId: "cqGjhVJWtEg"
  },
  {
    id: "godzilla-minus-one",
    title: "Godzilla Minus One",
    genre: "Sci-Fi",
    type: "Movie",
    year: 2023,
    duration: "2h 4m",
    rating: "PG-13",
    description: "Post-war Japan faces a terrifying monster emerging from the sea.",
    poster: "godzilla-minus-one.jpg",
    youtubeId: "nAYKaslCXPc"
  },
  {
    id: "the-menu",
    title: "The Menu",
    genre: "Thriller",
    type: "Movie",
    year: 2022,
    duration: "1h 47m",
    rating: "R",
    description: "Guests at an exclusive restaurant discover a sinister plan.",
    poster: "the-menu.jpg",
    youtubeId: "C_uTkUGcHv4"
  },
  {
    id: "ocean-worlds",
    title: "Ocean Worlds",
    genre: "Documentary",
    type: "Documentary",
    year: 2025,
    duration: "52m",
    rating: "G",
    description: "A sample documentary journey through remarkable marine habitats.",
    poster: "ocean-worlds.jpg",
    youtubeId: "kAphgHhlteM"
  },
  {
    id: "arcane",
    title: "Arcane",
    genre: "Animation",
    type: "Series",
    year: 2021,
    duration: "2 Seasons",
    rating: "TV-14",
    description: "Two sisters fight on rival sides of a war between magical technologies and clashing cities.",
    poster: "arcane.jpg",
    youtubeId: "fXmAurh012s"
  },
  {
    id: "the-last-of-us",
    title: "The Last of Us",
    genre: "Drama",
    type: "Series",
    year: 2023,
    duration: "1 Season",
    rating: "TV-MA",
    description: "A hardened survivor escorts a young girl across a fractured, post-pandemic America.",
    poster: "the-last-of-us.jpg",
    youtubeId: "uLtkt8BonwM"
  }
];

const $ = (id) => document.getElementById(id);

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

let catalogue = [];
let statusPrefix = "Loading collection…";
let myList = Array.isArray(readStorage(STORAGE_LIST_KEY, []))
  ? readStorage(STORAGE_LIST_KEY, [])
  : [];
let currentUser = readStorage(STORAGE_USER_KEY, null);
if (!currentUser || typeof currentUser.name !== "string" || typeof currentUser.email !== "string") {
  currentUser = null;
}

function safe(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function toast(message) {
  $("toast-message").textContent = message;
  bootstrap.Toast.getOrCreateInstance($("site-toast")).show();
}

function saved(id) {
  return myList.includes(id);
}

function saveList() {
  writeStorage(STORAGE_LIST_KEY, myList);
  const countEl = $("list-count");
  if (countEl) {
    countEl.textContent = myList.length;
  }
}

function poster(item) {
  return `
    <div class="poster-image">
      <img
        src="${safe(item.poster)}"
        alt="Poster artwork for ${safe(item.title)}"
        data-fallback-title="${safe(item.title)}"
        loading="lazy">
    </div>`;
}

function card(item, compact = false) {
  const isSaved = saved(item.id);
  return `
    <article class="${compact ? "poster-card" : "col-6 col-md-4 col-lg-3"}">
      <div class="${compact ? "" : "catalogue-card"}">
        <div class="position-relative" data-open="${safe(item.id)}">
          ${poster(item)}
          <button
            type="button"
            class="quick-add ${isSaved ? "is-saved" : ""}"
            data-save="${safe(item.id)}"
            aria-pressed="${isSaved}"
            aria-label="${isSaved ? `Remove ${safe(item.title)} from My List` : `Add ${safe(item.title)} to My List`}">
            ${isSaved ? "✓" : "+"}
          </button>
        </div>
        <div class="poster-info">
          <h3>${safe(item.title)}</h3>
          <p>${safe(item.genre)} · ${safe(item.year)} · ${safe(item.duration)}</p>
          ${compact ? "" : `
            <p class="description mt-2">${safe(item.description)}</p>
            <span class="tag">${safe(item.type)}</span>
            <div class="card-actions">
              <button type="button" class="btn btn-sm btn-glass" data-open="${safe(item.id)}">Details</button>
              <button type="button" class="btn btn-sm btn-stream" data-watch="${safe(item.id)}">Play</button>
            </div>
          `}
        </div>
      </div>
    </article>`;
}

function updateFilterControls(q, g, t) {
  const clearBtn = $("clear-filters");
  if (!clearBtn) return;
  const hasFilters = q !== "" || g !== "all" || t !== "all";
  clearBtn.classList.toggle("d-none", !hasFilters);
}

function resetFilters() {
  if ($("search-input")) $("search-input").value = "";
  if ($("genre-filter")) $("genre-filter").value = "all";
  if ($("type-filter")) $("type-filter").value = "all";
  render();
}

function render() {
  const searchEl = $("search-input");
  const genreEl = $("genre-filter");
  const typeEl = $("type-filter");
  const q = searchEl ? searchEl.value.trim().toLowerCase() : "";
  const g = genreEl ? genreEl.value : "all";
  const t = typeEl ? typeEl.value : "all";

  updateFilterControls(q, g, t);

  const catalogueGrid = $("catalogue-grid");
  if (catalogueGrid) {
    const found = catalogue.filter((m) =>
      `${m.title} ${m.genre} ${m.type} ${m.description}`.toLowerCase().includes(q) &&
      (g === "all" || m.genre === g) &&
      (t === "all" || m.type === t)
    );

    catalogueGrid.innerHTML = found.length
      ? found.map((m) => card(m)).join("")
      : `<div class="col-12">
           <div class="empty-state">
             <strong>No titles found</strong>
             <p class="mb-3">Try another search term or clear your active filters.</p>
             <button type="button" class="btn btn-sm btn-glass" data-reset-filters>Reset filters</button>
           </div>
         </div>`;

    if ($("catalogue-status")) {
      $("catalogue-status").textContent = `${found.length} of ${catalogue.length} title(s) · ${statusPrefix}`;
    }
  }

  const trendingRow = $("trending-row");
  if (trendingRow) {
    trendingRow.innerHTML = catalogue.slice(0, 5).map((m) => card(m, true)).join("");
  }

  const list = catalogue.filter((m) => saved(m.id));
  const clearListBtn = $("clear-list-btn");
  if (clearListBtn) {
    clearListBtn.classList.toggle("d-none", list.length === 0);
  }

  const myListGrid = $("my-list-grid");
  if (myListGrid) {
    myListGrid.innerHTML = list.length
      ? list.map((m) => card(m)).join("")
      : `<div class="col-12">
           <div class="empty-state">
             <strong>Your list is waiting for its first pick.</strong>
             Tap + on any title to save it here.
           </div>
         </div>`;
  }

  saveList();
  updateProfileSummary();
}

function updateModalSaveButton(id) {
  const btn = document.querySelector(`[data-modal-save="${id}"]`);
  if (!btn) return;
  const isSaved = saved(id);
  btn.textContent = isSaved ? "✓ Remove from My List" : "＋ Add to My List";
  btn.classList.toggle("btn-glass", isSaved);
  btn.classList.toggle("btn-stream", !isSaved);
}

function toggle(id) {
  const m = catalogue.find((x) => x.id === id);
  if (!m) return;
  if (saved(id)) {
    myList = myList.filter((x) => x !== id);
    toast(`${m.title} removed from My List.`);
  } else {
    myList.push(id);
    toast(`${m.title} added to My List.`);
  }
  render();
  updateModalSaveButton(id);
}

function extractYouTubeId(raw) {
  const value = String(raw ?? "").trim();
  if (!value) return null;
  if (YOUTUBE_ID_RE.test(value)) return value;

  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    let candidate = null;

    if (host === "youtu.be") {
      candidate = url.pathname.split("/").filter(Boolean)[0];
    } else if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      if (url.pathname === "/watch") {
        candidate = url.searchParams.get("v");
      } else {
        const parts = url.pathname.split("/").filter(Boolean);
        if (parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "live") {
          candidate = parts[1];
        }
      }
    }

    return candidate && YOUTUBE_ID_RE.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

function getYouTubeId(item) {
  return extractYouTubeId(item?.youtubeId) || extractYouTubeId(item?.youtubeUrl);
}

function buildYouTubeEmbedUrl(videoId, autoplay = false) {
  const params = new URLSearchParams({
    rel: "0",
    playsinline: "1",
    enablejsapi: "1"
  });
  if (autoplay) {
    params.set("autoplay", "1");
  }
  if (window.location.protocol === "http:" || window.location.protocol === "https:") {
    params.set("origin", window.location.origin);
  }
  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

function renderMissingVideo(slot) {
  slot.classList.remove("has-embed");
  slot.innerHTML = `
    <div>
      <div class="fs-2" aria-hidden="true">▶</div>
      <b>VIDEO SLOT READY</b>
      <p class="small mt-2 mb-0">
        No YouTube video configured for this title yet. Add a <code>youtubeId</code> in <code>catalogue.json</code>.
      </p>
    </div>`;
}

let activeObjectUrl = null;
let activeYtPlayer = null;
let ytApiPromise = null;

function cleanupModalMedia() {
  if (activeYtPlayer && typeof activeYtPlayer.destroy === "function") {
    try {
      activeYtPlayer.destroy();
    } catch {
      // Ignore YT destroy errors if node was already removed
    }
  }
  activeYtPlayer = null;

  const body = $("title-modal-body");
  if (body) {
    body.querySelectorAll("iframe").forEach((iframe) => {
      iframe.src = "";
      iframe.remove();
    });
    body.querySelectorAll("video").forEach((video) => {
      video.pause();
      video.removeAttribute("src");
      video.load();
      video.remove();
    });
  }

  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
}

function loadYouTubeApi() {
  if (window.YT && typeof window.YT.Player === "function") {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve, reject) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    const timer = window.setTimeout(() => reject(new Error("YouTube IFrame API timed out")), 3500);

    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timer);
      if (typeof prevReady === "function") prevReady();
      resolve(window.YT);
    };

    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error("YouTube IFrame API failed to load"));
    };
    document.head.append(script);
  }).catch((err) => {
    ytApiPromise = null;
    throw err;
  });

  return ytApiPromise;
}

function mountHtml5Video(slot, src, item, autoplay = true, isObjectUrl = false) {
  cleanupModalMedia();
  if (isObjectUrl) {
    activeObjectUrl = src;
  }

  const video = document.createElement("video");
  video.controls = true;
  video.playsInline = true;
  video.preload = "metadata";
  if (autoplay) video.autoplay = true;
  if (item.poster) video.poster = item.poster;
  video.setAttribute("aria-label", `${item.title} video player`);
  video.src = src;

  video.addEventListener("error", () => {
    renderVideoFallback(
      slot,
      item,
      getYouTubeId(item),
      "Could not play that video file in this browser. Try an MP4 (H.264) or WebM file."
    );
  });

  slot.classList.add("has-embed");
  slot.innerHTML = "";
  slot.append(video);
}

function mountDirectIframe(slot, item, videoId, play) {
  const iframe = document.createElement("iframe");
  iframe.title = `${item.title} — YouTube video player`;
  iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
  iframe.allowFullscreen = true;
  iframe.src = buildYouTubeEmbedUrl(videoId, play);

  slot.classList.add("has-embed");
  slot.innerHTML = "";
  slot.append(iframe);
}

function renderVideoFallback(slot, item, videoId, customNote = "") {
  cleanupModalMedia();
  slot.classList.remove("has-embed");
  const isFileProtocol = window.location.protocol === "file:";
  const watchUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : "";
  const heading = isFileProtocol
    ? "Local file mode (file://) detected"
    : "Embedded YouTube player unavailable";
  const note = customNote || (isFileProtocol
    ? "YouTube blocks embedded players with Error 153 when an HTML file is opened directly from disk (file://). Host this folder on GitHub Pages or open it with a local server (like VS Code Live Server) to stream YouTube trailers here — or pick a local video file below to play right inside VelvetStream."
    : "This video could not be played in the embedded YouTube frame here. You can load a local video file (.mp4 / .webm) to play directly on the site or watch on YouTube.");

  slot.innerHTML = `
    <div class="video-fallback-card" style="--poster-bg: url('${safe(item.poster)}')">
      <div class="video-fallback-content">
        <span class="tag mb-2">IN-SITE PLAYER</span>
        <h3 class="h6 mb-1">${safe(heading)}</h3>
        <p class="small muted mb-3">${safe(note)}</p>
        <div class="d-flex flex-wrap justify-content-center gap-2">
          <label class="btn btn-sm btn-stream mb-0" for="local-video-picker">
            ▶ Play local video (.mp4 / .webm)
          </label>
          <input id="local-video-picker" type="file" accept="video/*" class="d-none">
          ${videoId ? `
            <button type="button" class="btn btn-sm btn-glass" data-try-youtube>
              Try YouTube embed
            </button>
            <a class="btn btn-sm btn-glass" href="${safe(watchUrl)}" target="_blank" rel="noopener noreferrer">
              Watch on YouTube ↗
            </a>
          ` : ""}
        </div>
      </div>
    </div>`;

  const picker = slot.querySelector("#local-video-picker");
  if (picker) {
    picker.addEventListener("change", () => {
      const file = picker.files && picker.files[0];
      if (!file) return;
      const objectUrl = URL.createObjectURL(file);
      mountHtml5Video(slot, objectUrl, item, true, true);
    });
  }

  const retryBtn = slot.querySelector("[data-try-youtube]");
  if (retryBtn && videoId) {
    retryBtn.addEventListener("click", () => {
      mountDirectIframe(slot, item, videoId, true);
    });
  }
}

function mountYouTubePlayer(slot, item, videoId, play) {
  const isHttp = window.location.protocol === "http:" || window.location.protocol === "https:";
  if (!isHttp) {
    renderVideoFallback(slot, item, videoId);
    return;
  }

  loadYouTubeApi()
    .then((YT) => {
      if (!document.body.contains(slot)) return;
      const host = document.createElement("div");
      slot.classList.add("has-embed");
      slot.innerHTML = "";
      slot.append(host);

      activeYtPlayer = new YT.Player(host, {
        videoId,
        playerVars: {
          rel: 0,
          playsinline: 1,
          autoplay: play ? 1 : 0,
          origin: window.location.origin
        },
        events: {
          onReady: (event) => {
            const iframe = event.target?.getIframe?.();
            if (iframe) {
              iframe.title = `${item.title} — YouTube video player`;
              iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
            }
          },
          onError: (event) => {
            renderVideoFallback(
              slot,
              item,
              videoId,
              `YouTube embed returned error ${event?.data ?? "unknown"}. You can play a local .mp4/.webm file right here or open the video on YouTube.`
            );
          }
        }
      });
    })
    .catch(() => {
      if (!document.body.contains(slot)) return;
      mountDirectIframe(slot, item, videoId, play);
    });
}

function details(id, play = false) {
  const m = catalogue.find((x) => x.id === id);
  const body = $("title-modal-body");
  const modalEl = $("titleModal");
  if (!m || !body || !modalEl) return;

  cleanupModalMedia();

  const isSaved = saved(id);
  body.innerHTML = `
    <div class="row g-4">
      <div class="col-md-4">${poster(m)}</div>
      <div class="col-md-8">
        <div class="d-flex flex-wrap gap-2 align-items-center">
          <span class="tag">${safe(m.genre)}</span>
          <span class="tag">${safe(m.type)}</span>
        </div>
        <h2 class="mt-3">${safe(m.title)}</h2>
        <p class="muted">${safe(m.year)} · ${safe(m.duration)} · ${safe(m.rating || "NR")}</p>
        <p>${safe(m.description)}</p>
        <button
          type="button"
          class="btn ${isSaved ? "btn-glass" : "btn-stream"} mb-3"
          data-modal-save="${safe(id)}">
          ${isSaved ? "✓ Remove from My List" : "＋ Add to My List"}
        </button>
        <div id="video-slot" class="video-slot">
          <span class="small">Loading video player…</span>
        </div>
      </div>
    </div>`;

  bootstrap.Modal.getOrCreateInstance(modalEl).show();

  const slot = $("video-slot");
  if (m.video) {
    mountHtml5Video(slot, m.video, m, play, false);
    return;
  }

  const videoId = getYouTubeId(m);
  if (!videoId) {
    renderMissingVideo(slot);
    return;
  }

  mountYouTubePlayer(slot, m, videoId, play);
}

function updateProfileSummary() {
  if (!currentUser) return;
  const count = myList.length;
  $("profile-list-summary").textContent =
    count === 0
      ? "Your My List is currently empty — tap + on any title to save it."
      : `You have ${count} title${count === 1 ? "" : "s"} saved in My List.`;
}

function setFormFeedback(message, isSuccess) {
  const el = $("form-feedback");
  el.textContent = message;
  el.style.color = isSuccess ? "#9ee2b3" : "#ff8794";
}

function clearValidationClasses() {
  $("demo-name").classList.remove("is-invalid", "is-valid");
  $("demo-email").classList.remove("is-invalid", "is-valid");
}

function showSignInForm(prefill = false) {
  $("signed-in-panel").classList.add("d-none");
  $("demo-form").classList.remove("d-none");
  $("demo-modal-title").textContent = prefill ? "Update profile" : "Welcome back";
  clearValidationClasses();
  setFormFeedback("", true);

  if (prefill && currentUser) {
    $("demo-name").value = currentUser.name;
    $("demo-email").value = currentUser.email;
  } else if (!currentUser) {
    $("demo-form").reset();
    $("demo-remember").checked = true;
  }
}

function showSignedInPanel() {
  if (!currentUser) return;
  const initial = currentUser.name.trim().charAt(0).toUpperCase() || "V";
  $("profile-avatar").textContent = initial;
  $("profile-name").textContent = currentUser.name;
  $("profile-email").textContent = currentUser.email;
  updateProfileSummary();

  $("demo-modal-title").textContent = "Your Velvet Pass";
  $("demo-form").classList.add("d-none");
  $("signed-in-panel").classList.remove("d-none");
}

function syncUserUI() {
  const btn = $("signin-btn");
  const eyebrow = $("my-list-eyebrow");
  if (currentUser) {
    const initial = safe(currentUser.name.trim().charAt(0).toUpperCase() || "V");
    if (btn) {
      btn.classList.add("is-signed-in");
      btn.innerHTML = `<span class="signin-avatar" aria-hidden="true">${initial}</span><span>${safe(currentUser.name)}</span>`;
    }
    if (eyebrow) {
      eyebrow.textContent = `SAVED FOR ${currentUser.name.toUpperCase()}`;
    }
  } else {
    if (btn) {
      btn.classList.remove("is-signed-in");
      btn.textContent = "Sign in";
    }
    if (eyebrow) {
      eyebrow.textContent = "SAVED FOR LATER";
    }
  }
}

async function load() {
  try {
    const response = await fetch(DATA_FILE);
    if (!response.ok) throw new Error("JSON request failed");
    const data = await response.json();
    if (!Array.isArray(data) || !data.length) throw new Error("Invalid catalogue");
    catalogue = data;
    statusPrefix = "loaded from catalogue.json";
  } catch (err) {
    console.warn(err);
    catalogue = FALLBACK;
    statusPrefix = "using built-in catalogue fallback";
  }

  const validIds = new Set(catalogue.map((m) => m.id));
  myList = myList.filter((id) => validIds.has(id));

  const genreFilter = $("genre-filter");
  if (genreFilter) {
    const genres = [...new Set(catalogue.map((m) => m.genre))].sort();
    genreFilter.innerHTML =
      '<option value="all">All genres</option>' +
      genres.map((g) => `<option>${safe(g)}</option>`).join("");
  }

  syncUserUI();
  render();
}

// Handle broken poster images via capture-phase error listener (error does not bubble)
document.addEventListener("error", (e) => {
  const target = e.target;
  if (!(target instanceof HTMLImageElement) || !target.closest(".poster-image")) return;
  const fallback = document.createElement("div");
  fallback.className = "fallback-poster";
  fallback.textContent = target.dataset.fallbackTitle || "Artwork unavailable";
  target.replaceWith(fallback);
}, true);

document.addEventListener("click", (e) => {
  const saveBtn = e.target.closest("[data-save]");
  const modalSaveBtn = e.target.closest("[data-modal-save]");
  const watchBtn = e.target.closest("[data-watch]");
  const openTrigger = e.target.closest("[data-open]");
  const resetBtn = e.target.closest("[data-reset-filters]");

  if (saveBtn) {
    e.stopPropagation();
    toggle(saveBtn.dataset.save);
  } else if (modalSaveBtn) {
    toggle(modalSaveBtn.dataset.modalSave);
  } else if (watchBtn) {
    details(watchBtn.dataset.watch, true);
  } else if (openTrigger) {
    details(openTrigger.dataset.open);
  } else if (resetBtn) {
    resetFilters();
  }
});

["search-input", "genre-filter", "type-filter"].forEach((id) => {
  const el = $(id);
  if (el) {
    el.addEventListener(id === "search-input" ? "input" : "change", render);
  }
});

if ($("clear-filters")) {
  $("clear-filters").addEventListener("click", resetFilters);
}

if ($("clear-list-btn")) {
  $("clear-list-btn").addEventListener("click", () => {
    myList = [];
    render();
    toast("Cleared all titles from My List.");
  });
}

if ($("hero-watch")) {
  $("hero-watch").addEventListener("click", () => details("deadpool-wolverine", true));
}
if ($("hero-details")) {
  $("hero-details").addEventListener("click", () => details("deadpool-wolverine"));
}

// Stop any playing video or YouTube embed when the details modal closes
if ($("titleModal")) {
  $("titleModal").addEventListener("hidden.bs.modal", cleanupModalMedia);
}

// Sync modal state whenever Sign-in / Velvet Pass modal opens
$("demoModal").addEventListener("show.bs.modal", () => {
  if (currentUser) {
    setFormFeedback("", true);
    showSignedInPanel();
  } else {
    showSignInForm(false);
  }
});

$("demo-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const nameInput = $("demo-name");
  const emailInput = $("demo-email");
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const nameValid = name.length >= 2;
  const emailValid = EMAIL_RE.test(email);

  nameInput.classList.toggle("is-invalid", !nameValid);
  nameInput.classList.toggle("is-valid", nameValid);
  emailInput.classList.toggle("is-invalid", !emailValid);
  emailInput.classList.toggle("is-valid", emailValid);

  if (!nameValid) {
    setFormFeedback("Please enter at least 2 characters for your display name.", false);
    nameInput.focus();
    return;
  }

  if (!emailValid) {
    setFormFeedback("Please enter a valid email address.", false);
    emailInput.focus();
    return;
  }

  currentUser = { name, email };
  writeStorage(STORAGE_USER_KEY, $("demo-remember").checked ? currentUser : null);

  syncUserUI();
  showSignedInPanel();
  setFormFeedback(`Welcome to the preview, ${name}! No account was created.`, true);
  toast(`Signed in as ${name}.`);
});

$("edit-profile-btn").addEventListener("click", () => showSignInForm(true));

$("signout-btn").addEventListener("click", () => {
  currentUser = null;
  writeStorage(STORAGE_USER_KEY, null);
  syncUserUI();
  showSignInForm(false);
  setFormFeedback("Signed out of preview profile.", true);
  toast("Signed out.");
});

load();
