/* =========================================================
   LUSTNOTE MASTER ENGINE (/app.js)
   Handles: Smartlink, Mobile Menu, Unified Search,
   Likes/Views, Unlock Story, Related Stories,
   Accordions & Universal Category Multi-Tag Grid
========================================================= */

const ADSTERRA_DIRECT_LINK = "https://apiguinee.org/4/5f4d94b85b6419b4dbd642d3ea5649d1";

const allLustNoteStories = [
  ...(typeof stories !== "undefined" && Array.isArray(stories) ? stories : []),
  ...(typeof hindiStories !== "undefined" && Array.isArray(hindiStories) ? hindiStories : [])
];

function detectCurrentLanguage() {
  const pathLower = window.location.pathname.toLowerCase();
  if (pathLower.includes("/hindi/")) return "hindi";
  if (pathLower.includes("/english/")) return "english";
  return "telugu";
}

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

function matchesLang(story, targetLang) {
  if (!targetLang) return true;
  return String(story.language || "").toLowerCase().includes(targetLang.toLowerCase().trim());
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
   2. MOBILE NAVBAR MENU (Language-Aware: Telugu / Hindi / English)
--------------------------------------------------------- */
function initMobileMenu() {
  const menuBtn = document.querySelector('button[aria-label="Menu"]');
  if (!menuBtn) return;

  const detectedLang = detectCurrentLanguage();
  const homeUrl =
    detectedLang === "hindi"
      ? "/hindi/hindi-stories-home-page.html"
      : detectedLang === "english"
      ? "/english/english-stories-home-page.html"
      : "/index.html";

  const catUrl =
    detectedLang === "hindi"
      ? "/hindi/hindi-category-list.html"
      : detectedLang === "english"
      ? "/english/english-category-list.html"
      : "/telugu/telugu-category-list.html";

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
            <a href="${homeUrl}">Home</a>
            <a href="/languages.html">Languages</a>
            <a href="${catUrl}">Categories</a>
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
   5. UNIVERSAL CATEGORY MULTI-TAG GRID CONTROLLER
--------------------------------------------------------- */
function initCategoryPageGrid() {
  const container = document.getElementById("storiesContainer");
  if (!container || allLustNoteStories.length === 0) return;

  const attrTags = container.getAttribute("data-tags");
  let pageTags = [];

  if (attrTags) {
    pageTags = attrTags.split(",").map(t => t.trim().toLowerCase()).filter(Boolean);
  } else if (Array.isArray(window.PAGE_TAGS)) {
    pageTags = window.PAGE_TAGS.map(t => String(t).trim().toLowerCase());
  } else {
    return;
  }

  const pageLang = (container.getAttribute("data-lang") || detectCurrentLanguage()).toLowerCase().trim();
  const storiesPerPage = parseInt(container.getAttribute("data-per-page"), 10) || 6;

  let activeChip = "all";
  let sortOrder = "latest";
  let currentPage = 1;

  function getFilteredStories() {
    const targetTags = activeChip === "all" ? pageTags : [activeChip];
    return allLustNoteStories
      .filter(s =>
        matchesLang(s, pageLang) &&
        !getStoryTags(s).includes("category-hub") &&
        matchesAnyTag(s, targetTags)
      )
      .sort((a, b) => {
        const dA = new Date(a.date || "2026-01-01");
        const dB = new Date(b.date || "2026-01-01");
        return sortOrder === "oldest" ? dA - dB : dB - dA;
      });
  }

  function updatePagination(totalItems) {
    const totalPages = Math.max(1, Math.ceil(totalItems / storiesPerPage));
    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");
    const pageCount = document.getElementById("pageCount");

    if (prevBtn) prevBtn.disabled = currentPage === 1;
    if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
    if (pageCount) pageCount.textContent = `Page ${currentPage} of ${totalPages}`;
  }

  function renderStories() {
    const list = getFilteredStories();
    const totalCountEl = document.getElementById("totalStoryCount");
    if (totalCountEl) totalCountEl.textContent = list.length;

    container.innerHTML = "";

    if (list.length === 0) {
      container.innerHTML = `<p class="col-span-2 text-center text-gray-400 py-6">New stories coming soon 🔥</p>`;
      updatePagination(0);
      return;
    }

    const start = (currentPage - 1) * storiesPerPage;
    const paginated = list.slice(start, start + storiesPerPage);

    paginated.forEach((s, idx) => {
      const sTags = getStoryTags(s).slice(0, 3);
      const cleanLink = s.link.startsWith("/") ? s.link : "/" + s.link;
      const card = document.createElement("a");
      card.href = window.location.origin + cleanLink;
      card.className = "glass rounded-2xl p-5 hover:scale-[1.02] hover:border-primary/40 transition block";
      card.innerHTML = `
        <div class="flex items-center justify-between text-xs text-gray-400 mb-2">
          <span>${s.date || "2026"}</span>
          ${idx === 0 && currentPage === 1 ? '<span class="px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 text-[10px] font-bold">NEW</span>' : ''}
        </div>
        <h3 class="text-lg text-[#f59e0b] font-semibold leading-snug mb-2">${s.title}</h3>
        <p class="text-sm text-gray-400 line-clamp-2 mb-3">${s.desc || ""}</p>
        <div class="flex flex-wrap gap-1.5">
          ${sTags.map(t => `<span class="px-2 py-0.5 rounded-md bg-white/5 text-[10px] text-primary">#${t}</span>`).join("")}
        </div>
      `;
      container.appendChild(card);
    });

    updatePagination(list.length);
  }

  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const sortSelect = document.getElementById("sortSelect");

  if (prevBtn) {
    prevBtn.onclick = () => {
      if (currentPage > 1) {
        currentPage--;
        renderStories();
        container.scrollIntoView({ behavior: "smooth" });
      }
    };
  }

  if (nextBtn) {
    nextBtn.onclick = () => {
      currentPage++;
      renderStories();
      container.scrollIntoView({ behavior: "smooth" });
    };
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", e => {
      sortOrder = e.target.value;
      currentPage = 1;
      renderStories();
    });
  }

  document.querySelectorAll(".tag-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".tag-chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      activeChip = chip.getAttribute("data-filter").toLowerCase().trim();
      currentPage = 1;
      renderStories();
    });
  });

  renderStories();
}

/* ---------------------------------------------------------
   6. AUTO RELATED STORIES (Strict Same Language + Category)
--------------------------------------------------------- */
function initRelatedStories() {
  const container = document.getElementById("relatedStories");
  if (!container || allLustNoteStories.length === 0) return;

  const cleanPath = window.location.pathname.replace(/\.html$/, "").toLowerCase();
  const current = allLustNoteStories.find(s => {
    const sLink = String(s.link || "").replace(/\.html$/, "").toLowerCase();
    return sLink && (cleanPath === sLink || cleanPath.endsWith(sLink));
  }) || null;

  const pageLang = current && current.language
    ? String(current.language).toLowerCase().trim()
    : detectCurrentLanguage();

  const validStories = allLustNoteStories.filter(s =>
    (!current || s.link !== current.link) &&
    !getStoryTags(s).includes("category-hub") &&
    matchesLang(s, pageLang)
  );

  let selected = [];

  if (current) {
    const sameCategory = validStories
      .filter(s => (s.category || "").toLowerCase() === (current.category || "").toLowerCase())
      .sort(() => 0.5 - Math.random());

    selected = sameCategory.slice(0, 4);

    if (selected.length < 4) {
      const currentTags = getStoryTags(current);
      const tagMatches = validStories
        .filter(s => !selected.includes(s) && matchesAnyTag(s, currentTags))
        .sort(() => 0.5 - Math.random());
      selected = selected.concat(tagMatches.slice(0, 4 - selected.length));
    }
  }

  if (selected.length < 4) {
    const langFillers = validStories
      .filter(s => !selected.includes(s))
      .sort(() => 0.5 - Math.random());
    selected = selected.concat(langFillers.slice(0, 4 - selected.length));
  }

  container.innerHTML = "";
  selected.forEach(s => {
    const cleanLink = s.link.startsWith("/") ? s.link : "/" + s.link;
    const card = document.createElement("a");
    card.href = window.location.origin + cleanLink;
    card.className = "group glass rounded-2xl p-5 transition-all hover:-translate-y-1 hover:border-primary/40 block";
    card.innerHTML = `
      <div class="text-xs text-primary font-semibold mb-1">${(s.category || pageLang).toUpperCase()}</div>
      <h3 class="font-display text-lg text-foreground group-hover:text-primary transition-colors">${s.title}</h3>
      <p class="text-xs text-muted-foreground mt-1">${s.date || "2026"}</p>
    `;
    card.onclick = e => openChapter(e, window.location.origin + cleanLink);
    container.appendChild(card);
  });
}

/* ---------------------------------------------------------
   7. ACCORDION CATEGORY DROPDOWNS (Strict Language Lock)
--------------------------------------------------------- */
function initCategoryAccordions() {
  const accordions = document.querySelectorAll(".cat-accordion");
  if (accordions.length === 0 || allLustNoteStories.length === 0) return;

  const defaultLang = detectCurrentLanguage();

  accordions.forEach(acc => {
    const catKey = acc.getAttribute("data-cat");
    const accLang = (acc.getAttribute("data-lang") || defaultLang).toLowerCase().trim();
    const slot = acc.querySelector(".cat-stories-slot");
    if (!slot || !catKey) return;

    const matches = allLustNoteStories
      .filter(s =>
        !getStoryTags(s).includes("category-hub") &&
        matchesLang(s, accLang) &&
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
  initCategoryPageGrid();
  initRelatedStories();
  initCategoryAccordions();
});


// Universal Category SEO Description Expand/Collapse
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-seo-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-seo-toggle");
      const box = document.getElementById(targetId);
      if (!box) return;
      const isExpanded = box.classList.toggle("expanded");
      if (isExpanded) {
        box.style.maxHeight = box.scrollHeight + "px";
        btn.textContent = btn.getAttribute("data-less-text") || "Show Less ▲";
      } else {
        box.style.maxHeight = "3.4em";
        btn.textContent = btn.getAttribute("data-more-text") || "Read More ▼";
      }
    });
  });
});

   
