/* =========================================================
   LUSTNOTE MASTER ENGINE (/app.js)
   Handles: Smartlink, Mobile Menu, Unified Search,
   Likes/Views, Unlock Story, Related Stories & Accordions
========================================================= */

const ADSTERRA_DIRECT_LINK = "https://apiguinee.org/4/5f4d94b85b6419b4dbd642d3ea5649d1";

// Combine Telugu + Hindi/English story arrays safely
const allLustNoteStories = [
  ...(typeof stories !== "undefined" && Array.isArray(stories) ? stories : []),
  ...(typeof hindiStories !== "undefined" && Array.isArray(hindiStories) ? hindiStories : [])
];

function getStoryTags(story) {
  const list = [];
  if (story.category) list.push(String(story.category).toLowerCase().trim());
  if (Array.isArray(story.tags)) {
    story.tags.forEach(t => list.push(String(t).toLowerCase().trim()));
  }
  return list;
}

function matchesAnyTag(story, targetTags) {
  const sTags = getStoryTags(story);
  return targetTags.some(t => sTags.includes(String(t).toLowerCase().trim()));
}

/* ---------------------------------------------------------
   1. ADSTERRA SMARTLINK + TRACKING
--------------------------------------------------------- */
function trackSmartlink(triggerType, callback) {
  if (typeof gtag === "function") {
    gtag("event", "smartlink_click", {
      trigger_type: triggerType,
      page_path: window.location.pathname
    });
  }
  if (callback) callback();
}

function openAd() {
  trackSmartlink("button_click", () => {
    window.open(ADSTERRA_DIRECT_LINK, "_blank", "noopener");
  });
}

function openChapter(e, targetUrl) {
  if (e) e.preventDefault();
  trackSmartlink("next_chapter_click", () => {
    window.open(ADSTERRA_DIRECT_LINK, "_blank", "noopener");
    setTimeout(() => {
      window.location.href = targetUrl;
    }, 700);
  });
}

function openWithSmartlink(e, targetUrl) {
  openChapter(e, targetUrl);
}

function unlockStory() {
  trackSmartlink("unlock_story", () => {
    window.open(ADSTERRA_DIRECT_LINK, "_blank", "noopener");
    setTimeout(() => {
      const hiddenEl = document.getElementById("hiddenStory");
      const btnEl = document.getElementById("unlockBtn");
      if (hiddenEl) hiddenEl.classList.add("show");
      if (btnEl) btnEl.style.display = "none";
    }, 700);
  });
}

/* ---------------------------------------------------------
   2. MOBILE NAVBAR MENU
--------------------------------------------------------- */
function initMobileMenu() {
  const menuBtn = document.querySelector('button[aria-label="Menu"]');
  if (!menuBtn) return;

  menuBtn.addEventListener("click", () => {
    const existing = document.getElementById("mobileMenu");
    if (existing) {
      existing.remove();
      return;
    }

    const menu = document.createElement("div");
    menu.id = "mobileMenu";
    menu.innerHTML = `
      <div class="fixed inset-0 z-50">
        <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" onclick="closeMenu()"></div>
        <div class="absolute top-0 left-0 w-full bg-background border-b border-white/10 p-6 animate-fade-up">
          <div class="flex justify-between items-center mb-6">
            <h2 class="text-lg font-semibold">LustNote</h2>
            <button onclick="closeMenu()">✖</button>
          </div>
          <div class="flex flex-col gap-4 text-lg">
            <a href="/index.html">Home</a>
            <a href="/languages.html">Languages</a>
            <a href="/telugu/telugu-category-list.html">Categories</a>
            <a href="/about.html">About</a>
            <a href="/contactus.html">Contact Us</a>
            <a href="/P&p.html">Privacy Policy</a>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(menu);
  });
}

function closeMenu() {
  const menu = document.getElementById("mobileMenu");
  if (menu) menu.remove();
}

/* ---------------------------------------------------------
   3. LIKE / DISLIKE / VIEWS / SHARE (Story Pages)
--------------------------------------------------------- */
function initReactions() {
  const likeBtn = document.getElementById("likeBtn");
  const dislikeBtn = document.getElementById("dislikeBtn");
  if (!likeBtn || !dislikeBtn) return;

  const pageKey = window.location.pathname;
  const defaultLike = typeof window.STORY_DEFAULT_LIKE === "number" ? window.STORY_DEFAULT_LIKE : 245;
  const defaultDislike = typeof window.STORY_DEFAULT_DISLIKE === "number" ? window.STORY_DEFAULT_DISLIKE : 38;
  const defaultViews = typeof window.STORY_DEFAULT_VIEWS === "number" ? window.STORY_DEFAULT_VIEWS : 18450;

  let like = parseInt(localStorage.getItem(pageKey + "_like")) || defaultLike;
  let dislike = parseInt(localStorage.getItem(pageKey + "_dislike")) || defaultDislike;
  let voted = localStorage.getItem(pageKey + "_voted");
  let views = parseInt(localStorage.getItem(pageKey + "_views")) || defaultViews;

  if (!sessionStorage.getItem(pageKey + "_viewed")) {
    views++;
    localStorage.setItem(pageKey + "_views", views);
    sessionStorage.setItem(pageKey + "_viewed", "yes");
  }

  const progressBar = document.getElementById("progressBar");

  function updateUI() {
    document.getElementById("likeCount").innerText = like;
    document.getElementById("dislikeCount").innerText = dislike;
    document.getElementById("views").innerText = views;

    const total = like + dislike;
    const percent = total === 0 ? 0 : Math.round((like / total) * 100);

    document.getElementById("percentage").innerText = percent + "% positive";
    document.getElementById("total").innerText = total + " reactions";
    if (progressBar) progressBar.style.width = percent + "%";

    likeBtn.classList.remove("active");
    dislikeBtn.classList.remove("active");
    if (voted === "like") likeBtn.classList.add("active");
    if (voted === "dislike") dislikeBtn.classList.add("active");
  }

  function save() {
    localStorage.setItem(pageKey + "_like", like);
    localStorage.setItem(pageKey + "_dislike", dislike);
    localStorage.setItem(pageKey + "_voted", voted || "");
  }

  likeBtn.onclick = () => {
    if (voted === "like") {
      like = Math.max(0, like - 1);
      voted = null;
    } else {
      if (voted === "dislike") dislike = Math.max(0, dislike - 1);
      like++;
      voted = "like";
    }
    save();
    updateUI();
  };

  dislikeBtn.onclick = () => {
    if (voted === "dislike") {
      dislike = Math.max(0, dislike - 1);
      voted = null;
    } else {
      if (voted === "like") like = Math.max(0, like - 1);
      dislike++;
      voted = "dislike";
    }
    save();
    updateUI();
  };

  const shareBtn = document.getElementById("shareBtn");
  if (shareBtn) {
    shareBtn.onclick = async () => {
      const data = {
        title: document.title,
        text: "🔥 Check this story on LustNote",
        url: window.location.href
      };
      if (navigator.share) {
        try { await navigator.share(data); } catch {}
      } else {
        try {
          await navigator.clipboard.writeText(window.location.href);
          showToast("Link copied!");
        } catch {
          showToast("Unable to copy");
        }
      }
    };
  }

  updateUI();
}

function showToast(msg) {
  const toast = document.createElement("div");
  toast.innerText = msg;
  toast.style.cssText = "position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#111;color:#fff;padding:10px 20px;border-radius:10px;z-index:9999;";
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2000);
}

/* ---------------------------------------------------------
   4. LIVE MULTI-TAG SEARCH BOX
--------------------------------------------------------- */
function initSearchBox() {
  const input = document.getElementById("searchInput");
  const results = document.getElementById("searchResults");
  const clearBtn = document.getElementById("clearBtn");
  if (!input || !results) return;

  function highlight(text, keyword) {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(${escaped})`, "gi");
    return String(text).replace(regex, `<b style="color:white">$1</b>`);
  }

  input.addEventListener("keyup", () => {
    const value = input.value.toLowerCase().trim();
    results.innerHTML = "";
    if (clearBtn) clearBtn.style.display = value ? "block" : "none";
    if (!value || allLustNoteStories.length === 0) return;

    const filtered = allLustNoteStories.filter(s =>
      String(s.title || "").toLowerCase().includes(value) ||
      (s.desc && String(s.desc).toLowerCase().includes(value)) ||
      getStoryTags(s).some(t => t.includes(value))
    );

    if (filtered.length === 0) {
      results.innerHTML = "<li style='padding:10px;color:#888'>No results found</li>";
      return;
    }

    filtered.slice(0, 12).forEach(s => {
      const li = document.createElement("li");
      li.className = "result-item";
      const cleanLink = s.link.startsWith("/") ? s.link : "/" + s.link;
      li.innerHTML = `
        <a href="${window.location.origin + cleanLink}">
          <div style="color:#facc15;">${highlight(s.title, value)}</div>
          <div class="category-tag">${getStoryTags(s).map(t => "#" + t).join(" ")}</div>
        </a>
      `;
      results.appendChild(li);
    });
  });

  if (clearBtn) {
    clearBtn.onclick = () => {
      input.value = "";
      results.innerHTML = "";
      clearBtn.style.display = "none";
      input.focus();
    };
  }

  document.addEventListener("click", e => {
    const searchBox = document.querySelector(".search-box");
    if (searchBox && searchBox.contains(e.target)) return;
    results.innerHTML = "";
  });
}

/* ---------------------------------------------------------
   5. AUTO RELATED STORIES (Story Pages)
--------------------------------------------------------- */
function initRelatedStories() {
  const container = document.getElementById("relatedStories");
  if (!container || allLustNoteStories.length === 0) return;

  const currentPath = window.location.pathname;
  const current = allLustNoteStories.find(s => currentPath.includes(s.link)) || null;
  if (!current) return;

  const currentTags = getStoryTags(current);
  const filtered = allLustNoteStories.filter(s =>
    s.link !== current.link &&
    !getStoryTags(s).includes("category-hub") &&
    matchesAnyTag(s, currentTags)
  );

  filtered.sort(() => 0.5 - Math.random());
  const selected = filtered.slice(0, 4);

  container.innerHTML = "";
  selected.forEach(s => {
    const cleanLink = s.link.startsWith("/") ? s.link : "/" + s.link;
    const card = document.createElement("a");
    card.href = cleanLink;
    card.className = "group glass rounded-2xl p-5 transition-all hover:-translate-y-1";
    card.innerHTML = `
      <div class="text-xs text-primary mb-1">${(s.category || "").toUpperCase()}</div>
      <h3 class="font-display text-lg">${s.title}</h3>
      <p class="text-xs text-muted-foreground mt-1">${s.date || "2026"}</p>
    `;
    card.onclick = e => openChapter(e, window.location.origin + cleanLink);
    container.appendChild(card);
  });
}

/* ---------------------------------------------------------
   6. ACCORDION CATEGORY DROPDOWNS
--------------------------------------------------------- */
function initCategoryAccordions() {
  const accordions = document.querySelectorAll(".cat-accordion");
  if (accordions.length === 0 || allLustNoteStories.length === 0) return;

  accordions.forEach(acc => {
    const catKey = acc.getAttribute("data-cat");
    const slot = acc.querySelector(".cat-stories-slot");
    if (!slot || !catKey) return;

    const matches = allLustNoteStories
      .filter(s =>
        !getStoryTags(s).includes("category-hub") &&
        matchesAnyTag(s, [catKey])
      )
      .sort((a, b) => new Date(b.date || "2026-01-01") - new Date(a.date || "2026-01-01"))
      .slice(0, 3);

    if (matches.length === 0) {
      slot.innerHTML = `<p class="text-xs text-muted-foreground py-2">New stories coming soon...</p>`;
      return;
    }

    slot.innerHTML = matches.map(s => {
      const cleanLink = s.link.startsWith("/") ? s.link : "/" + s.link;
      return `
        <a href="${window.location.origin + cleanLink}"
           class="block rounded-xl bg-white/5 hover:bg-white/10 p-3 transition">
          <div class="text-xs font-semibold text-[#facc15] line-clamp-1">${s.title}</div>
          <div class="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">${s.desc || ""}</div>
        </a>
      `;
    }).join("");
  });
}

function toggleCategoryAccordion(btn) {
  const current = btn.closest(".cat-accordion");
  const isOpen = current.classList.contains("open");
  document.querySelectorAll(".cat-accordion.open").forEach(c => c.classList.remove("open"));
  if (!isOpen) current.classList.add("open");
}

/* ---------------------------------------------------------
   BOOT ALL MODULES ON DOM READY
--------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  initMobileMenu();
  initReactions();
  initSearchBox();
  initRelatedStories();
  initCategoryAccordions();
});
