// Central Programmatic SEO & Keyword Engine for LustNote (lustnote.online)
(function () {
  const path = window.location.pathname.toLowerCase();

  const SEO_PACKS = {
    telugu_vadhina: {
      keywords: "telugu vadina sex stories, vadhina maridhi sex stories, swathi vadhina sex stories, telugu erotic stories, adult telugu stories, telugu sex stories, 18+ telugu stories, adult stories in telugu, telugu boothu kathalu, telugu kamakathalu, telugu family sex stories, telugu married vadina, lustnote",
      tags: [
        { label: "#Telugu Vadhina Stories", url: "/telugu/vadhinacat.html" },
        { label: "#Vadhina Maridhi Romance", url: "/telugu/vadhinacat.html" },
        { label: "#Telugu Erotic Stories", url: "/telugu/telugu-category-list.html" },
        { label: "#Adult Stories in Telugu", url: "/telugu/telugu-category-list.html" },
        { label: "#Telugu Aunty Sex Stories", url: "/telugu/telugu-aunty-category.html" },
        { label: "#18+ Telugu Stories", url: "/telugu/telugu-category-list.html" }
      ]
    },
    telugu_aunty: {
      keywords: "telugu aunty sex stories, stranger aunty sex stories, hyd aunty telugu sex stories, train sex stories telugu, telugu erotic stories, adult telugu stories, telugu sex stories, 18+ telugu stories, adult stories in telugu, telugu boothu kathalu, telugu kamakathalu, lustnote",
      tags: [
        { label: "#Telugu Aunty Sex Stories", url: "/telugu/telugu-aunty-category.html" },
        { label: "#Telugu Erotic Stories", url: "/telugu/telugu-category-list.html" },
        { label: "#Adult Stories in Telugu", url: "/telugu/telugu-category-list.html" },
        { label: "#Vadhina Stories Telugu", url: "/telugu/vadhinacat.html" },
        { label: "#Pinni Koduku Stories", url: "/telugu/pini-koduku-cat.html" },
        { label: "#18+ Telugu Stories", url: "/telugu/telugu-category-list.html" }
      ]
    },
    telugu_akka: {
      keywords: "akka thamudu sex stories, telugu akka tamudu sex stories, akka tho dengulata, pelli ayina akka, telugu erotic stories, adult telugu stories, telugu sex stories, 18+ telugu stories, adult stories in telugu, telugu boothu kathalu, telugu kamakathalu, lustnote",
      tags: [
        { label: "#Akka Thamudu Stories", url: "/telugu/telugu-akka-thamudu-category.html" },
        { label: "#Telugu Erotic Stories", url: "/telugu/telugu-category-list.html" },
        { label: "#Adult Stories in Telugu", url: "/telugu/telugu-category-list.html" },
        { label: "#Telugu Aunty Sex Stories", url: "/telugu/telugu-aunty-category.html" },
        { label: "#Vadhina Stories Telugu", url: "/telugu/vadhinacat.html" },
        { label: "#18+ Telugu Stories", url: "/telugu/telugu-category-list.html" }
      ]
    },
    telugu_default: {
      keywords: "telugu erotic stories, adult telugu stories, telugu sex stories, 18+ telugu stories, lust stories telugu, adult stories in telugu, telugu adult stories, online telugu sex stories, literotica telugu, telugu bold stories, telugu 18+ stories, erotic novels telugu, telugu sex stories in telugu, telugu sex stories new, telugu boothu kathalu, telugu kamakathalu, lustnote",
      tags: [
        { label: "#Telugu Erotic Stories", url: "/telugu/telugu-category-list.html" },
        { label: "#Adult Stories in Telugu", url: "/telugu/telugu-category-list.html" },
        { label: "#Telugu Aunty Sex Stories", url: "/telugu/telugu-aunty-category.html" },
        { label: "#Pinni Koduku Stories", url: "/telugu/pini-koduku-cat.html" },
        { label: "#Vadhina Stories Telugu", url: "/telugu/vadhinacat.html" },
        { label: "#18+ Telugu Stories", url: "/telugu/telugu-category-list.html" }
      ]
    },
    english: {
      keywords: "english erotic stories, office romance stories in english, lady manager romance, housewife and boss stories, indian adult fiction in english, desi romance stories 2026, lustnote english",
      tags: [
        { label: "#English Romance Stories", url: "/english/english-category-list.html" },
        { label: "#Office Romance", url: "/english/english-category-list.html" },
        { label: "#Aunty & Housewife Stories", url: "/english/english-aunty-category.html" },
        { label: "#Bhabhi Affairs", url: "/english/english-bhabhi-category.html" }
      ]
    },
    hindi: {
      keywords: "hindi erotic stories, hindi kahaniyan 18+, desi bhabhi stories in hindi, hindi aunty romance stories, hindi romantic fiction 2026, lustnote hindi",
      tags: [
        { label: "#Hindi Kahaniyan", url: "/hindi/hindi-category-list.html" },
        { label: "#Desi Bhabhi Hindi", url: "/hindi/hindi-category-list.html" },
        { label: "#Hindi Aunty Stories", url: "/hindi/hindi-category-list.html" }
      ]
    }
  };

  // Auto-detect page language & sub-category from URL path
  let pack = SEO_PACKS.telugu_default;
  if (path.includes("/english/")) {
    pack = SEO_PACKS.english;
  } else if (path.includes("/hindi/")) {
    pack = SEO_PACKS.hindi;
  } else if (path.includes("vadhina")) {
    pack = SEO_PACKS.telugu_vadhina;
  } else if (path.includes("aunty")) {
    pack = SEO_PACKS.telugu_aunty;
  } else if (path.includes("akka")) {
    pack = SEO_PACKS.telugu_akka;
  }

  // 1. Merge & deduplicate <meta name="keywords">
  let metaKw = document.querySelector('meta[name="keywords"]');
  if (!metaKw) {
    metaKw = document.createElement("meta");
    metaKw.name = "keywords";
    document.head.appendChild(metaKw);
  }
  const existingList = (metaKw.getAttribute("content") || "")
    .split(",")
    .map(k => k.trim())
    .filter(Boolean);
  const newList = pack.keywords.split(",").map(k => k.trim()).filter(Boolean);
  const mergedKeywords = Array.from(new Set([...existingList, ...newList])).join(", ");
  metaKw.setAttribute("content", mergedKeywords);

  // 2. Enrich existing Article JSON-LD Schema with keywords
  const schemaScript = document.querySelector('script[type="application/ld+json"]');
  if (schemaScript) {
    try {
      const schemaData = JSON.parse(schemaScript.textContent);
      if (schemaData && schemaData["@type"] === "Article" && !schemaData.keywords) {
        schemaData.keywords = mergedKeywords;
        schemaScript.textContent = JSON.stringify(schemaData);
      }
    } catch (e) {}
  }

  // 3. Populate visible #seoKeywordBar pills for internal linking & Google crawling
  document.addEventListener("DOMContentLoaded", function () {
    const slot = document.getElementById("seoKeywordBar");
    if (!slot) return;
    slot.innerHTML = pack.tags
      .map(t => `<a href="${t.url}" class="rounded-full bg-secondary hover:bg-primary/20 hover:text-primary px-3 py-1 text-xs text-foreground/80 transition">${t.label}</a>`)
      .join("");
  });
})();
