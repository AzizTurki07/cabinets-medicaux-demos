/* Shared helpers for the cabinet site and admin panel. */
(function () {
  const C = (window.CAB = window.CAB || {});

  C.LANGS = ["fr", "en"];

  C.getLang = function () {
    const url = new URLSearchParams(location.search).get("lang");
    if (url && C.LANGS.includes(url)) return url;
    return localStorage.getItem("cab:lang") || "fr";
  };
  C.setLang = function (l) {
    localStorage.setItem("cab:lang", l);
  };

  /* Bilingual value -> string in current language */
  C.t = function (v, lang) {
    lang = lang || C.lang || "fr";
    if (v == null) return "";
    if (typeof v === "string") return v;
    return v[lang] || v.fr || v.en || "";
  };

  C.esc = function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  };
  /* Escaped text with line breaks kept as paragraphs */
  C.paras = function (s) {
    return C.esc(s)
      .split(/\n{2,}/)
      .map((p) => "<p>" + p.replace(/\n/g, "<br>") + "</p>")
      .join("");
  };

  C.uid = function () {
    return Math.random().toString(36).slice(2, 9);
  };

  /* ---------- Storage ----------
     mode "demo": edits are kept in this browser only (localStorage).
     mode "api" : edits are POSTed to an endpoint that commits content.json
                  to the site's GitHub repository (see README). */
  C.config = function () {
    const c = window.CABINET || {};
    return {
      slug: c.slug || "site",
      content: c.content || "content.json",
      mode: c.mode || "demo",
      api: c.api || "",
      home: c.home || "",
    };
  };
  C.storeKey = function () {
    return "cab:content:" + C.config().slug;
  };

  C.loadContent = async function () {
    const cfg = C.config();
    if (cfg.mode === "demo") {
      const saved = localStorage.getItem(C.storeKey());
      if (saved) {
        try {
          return { data: JSON.parse(saved), edited: true };
        } catch (e) {}
      }
    }
    const res = await fetch(cfg.content, { cache: "no-store" });
    if (!res.ok) throw new Error("content " + res.status);
    return { data: await res.json(), edited: false };
  };

  C.loadOriginal = async function () {
    const res = await fetch(C.config().content, { cache: "no-store" });
    return res.json();
  };

  C.saveContent = async function (data, password) {
    const cfg = C.config();
    if (cfg.mode === "demo") {
      localStorage.setItem(C.storeKey(), JSON.stringify(data));
      return { ok: true };
    }
    const res = await fetch(cfg.api, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ site: cfg.slug, password: password, content: data }),
    });
    if (!res.ok) throw new Error(await res.text());
    return { ok: true };
  };

  C.resetDemo = function () {
    localStorage.removeItem(C.storeKey());
  };

  /* ---------- Hours ---------- */
  C.DAYS = {
    fr: ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"],
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  };
  C.dayOrder = [1, 2, 3, 4, 5, 6, 0];

  C.hoursFor = function (hours, d) {
    return (hours || []).find((h) => Number(h.d) === d);
  };
  C.hoursText = function (h, lang) {
    if (!h || h.closed || !h.o) return lang === "en" ? "Closed" : "Fermé";
    let s = h.o + " – " + h.c;
    if (h.o2 && h.c2) s += " · " + h.o2 + " – " + h.c2;
    return s;
  };
  C.openStatus = function (hours, lang) {
    const now = new Date();
    const h = C.hoursFor(hours, now.getDay());
    const m = now.getHours() * 60 + now.getMinutes();
    const toM = (s) => {
      const [a, b] = String(s).split(":").map(Number);
      return a * 60 + (b || 0);
    };
    let open = false;
    if (h && !h.closed && h.o) {
      if (m >= toM(h.o) && m < toM(h.c)) open = true;
      if (h.o2 && m >= toM(h.o2) && m < toM(h.c2)) open = true;
    }
    return {
      open: open,
      label: open
        ? lang === "en" ? "Open now" : "Ouvert maintenant"
        : lang === "en" ? "Closed now" : "Fermé actuellement",
      today: C.hoursText(h, lang),
    };
  };

  /* ---------- Themes ---------- */
  C.THEMES = {
    clinique: {
      label: "Clinique — moderne et net",
      fonts: "Plus+Jakarta+Sans:wght@400;500;600;700;800",
    },
    chaleur: {
      label: "Chaleur — chaleureux et rassurant",
      fonts: "Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=DM+Sans:wght@400;500;600;700",
    },
    doux: {
      label: "Doux — arrondi et convivial",
      fonts: "Nunito:wght@400;600;700;800;900",
    },
    elegance: {
      label: "Élégance — sobre et haut de gamme",
      fonts: "Cormorant+Garamond:wght@500;600;700&family=Jost:wght@300;400;500;600",
    },
  };
  C.loadFonts = function (theme) {
    const th = C.THEMES[theme] || C.THEMES.clinique;
    let l = document.getElementById("cab-fonts");
    if (!l) {
      l = document.createElement("link");
      l.id = "cab-fonts";
      l.rel = "stylesheet";
      document.head.appendChild(l);
    }
    l.href = "https://fonts.googleapis.com/css2?family=" + th.fonts + "&display=swap";
  };

  /* Icons offered in the admin (Lucide names) */
  C.ICONS = [
    "stethoscope", "heart-pulse", "heart", "activity", "smile", "baby", "eye", "glasses",
    "brain", "ear", "bone", "syringe", "pill", "microscope", "scan", "scan-face",
    "sparkles", "droplet", "sun", "flower-2", "hand-heart", "shield-check", "clipboard-list",
    "calendar-check", "clock", "house", "accessibility", "car", "credit-card", "languages",
    "baby", "footprints", "dumbbell", "person-standing", "thermometer", "test-tube",
    "monitor", "wind", "leaf", "hospital", "users", "user-round", "message-circle", "phone",
  ].filter((v, i, a) => a.indexOf(v) === i);

  C.refreshIcons = function () {
    if (window.lucide) window.lucide.createIcons({ attrs: { "stroke-width": 1.75 } });
  };
})();
