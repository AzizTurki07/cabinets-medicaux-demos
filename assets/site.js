/* Renders a cabinet website from content.json */
(function () {
  const C = window.CAB;
  const esc = C.esc;

  const UI = {
    fr: {
      book: "Prendre rendez-vous",
      call: "Appeler",
      whatsapp: "WhatsApp",
      contact: "Contact",
      services: "Soins",
      team: "Équipe",
      practitioner: "Praticien",
      about: "Le cabinet",
      faq: "Questions",
      gallery: "Photos",
      hours: "Horaires",
      address: "Adresse",
      phone: "Téléphone",
      email: "E-mail",
      today: "Aujourd'hui",
      cnam: "Conventionné CNAM",
      emergency: "En cas d'urgence vitale, appelez le SAMU : 190",
      contactTitle: "Contact & rendez-vous",
      contactIntro: "Envoyez votre demande, nous vous confirmons le rendez-vous par téléphone ou WhatsApp.",
      fName: "Nom et prénom",
      fPhone: "Téléphone",
      fDoctor: "Médecin",
      fAny: "Peu importe",
      fReason: "Motif",
      fOther: "Autre",
      fDate: "Date souhaitée",
      fMsg: "Message (facultatif)",
      fSend: "Envoyer la demande via WhatsApp",
      fSendMail: "Envoyer la demande par e-mail",
      fNote: "Ne partagez pas d'informations médicales détaillées dans ce formulaire.",
      online: "Réserver en ligne",
      onMedtn: "Réserver sur Med.tn",
      onDabadoc: "Réserver sur Dabadoc",
      directions: "Itinéraire",
      demo: "Site de démonstration",
      demoAll: "Toutes les démos",
      demoAdmin: "Espace médecin (admin)",
      demoEdited: "modifié dans ce navigateur",
      rights: "Tous droits réservés.",
      menu: "Menu",
      msgHello: "Bonjour, je souhaite prendre rendez-vous.",
      yourDoctor: "Votre médecin",
      diplomas: "Formation",
      photoSoon: "Photo à venir",
    },
    en: {
      book: "Book an appointment",
      call: "Call",
      whatsapp: "WhatsApp",
      contact: "Contact",
      services: "Care",
      team: "Team",
      practitioner: "Practitioner",
      about: "The practice",
      faq: "FAQ",
      gallery: "Photos",
      hours: "Opening hours",
      address: "Address",
      phone: "Phone",
      email: "Email",
      today: "Today",
      cnam: "CNAM approved",
      emergency: "In a life-threatening emergency, call SAMU: 190",
      contactTitle: "Contact & appointments",
      contactIntro: "Send your request and we will confirm your appointment by phone or WhatsApp.",
      fName: "Full name",
      fPhone: "Phone",
      fDoctor: "Doctor",
      fAny: "No preference",
      fReason: "Reason",
      fOther: "Other",
      fDate: "Preferred date",
      fMsg: "Message (optional)",
      fSend: "Send request via WhatsApp",
      fSendMail: "Send request by email",
      fNote: "Please do not share detailed medical information in this form.",
      online: "Book online",
      onMedtn: "Book on Med.tn",
      onDabadoc: "Book on Dabadoc",
      directions: "Directions",
      demo: "Demo website",
      demoAll: "All demos",
      demoAdmin: "Doctor area (admin)",
      demoEdited: "edited in this browser",
      rights: "All rights reserved.",
      menu: "Menu",
      msgHello: "Hello, I would like to book an appointment.",
      yourDoctor: "Your doctor",
      diplomas: "Education",
      photoSoon: "Photo coming soon",
    },
  };

  let D, L, u, edited;
  const t = (v) => C.t(v, L);
  const icon = (n, cls) => `<i data-lucide="${esc(n || "circle")}"${cls ? ` class="${cls}"` : ""}></i>`;

  function initials(name) {
    return String(name || "")
      .replace(/^(Dr\.?|Pr\.?)\s+/i, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();
  }
  function telHref(p) {
    return "tel:" + String(p || "").replace(/[^\d+]/g, "");
  }
  function waNum() {
    return String((D.contact && D.contact.whatsapp) || "").replace(/\D/g, "");
  }

  /* ---------- Header ---------- */
  function header() {
    const navTypes = ["services", "about", "team", "gallery", "faq"];
    const nav = [];
    (D.sections || []).forEach((s) => {
      if (s.hidden) return;
      if (navTypes.includes(s.type) && nav.length < 4 && !nav.find((n) => n.type === s.type)) {
        const label = s.type === "team" && (D.doctors || []).length < 2 ? u.practitioner : u[s.type];
        nav.push({ type: s.type, id: s.id, label: t(s.nav) || label });
      }
    });
    nav.push({ id: "contact", label: u.contact });
    const multi = (D.doctors || []).length > 1;
    return `
<header class="hdr" id="top">
  <div class="wrap hdr-in">
    <a class="brand" href="#top">
      ${D.meta.logo ? `<img class="brand-logo" src="${esc(D.meta.logo)}" alt="">` : `<span class="brand-mark">${icon(D.meta.icon)}</span>`}
      <span class="brand-txt"><strong>${esc(t(D.cabinet.name))}</strong><small>${esc(t(D.cabinet.specialty))}${multi ? "" : ""}</small></span>
    </a>
    <nav class="nav" id="nav">
      ${nav.map((n) => `<a href="#${esc(n.id)}">${esc(n.label)}</a>`).join("")}
    </nav>
    <div class="hdr-act">
      <div class="lang" role="group" aria-label="Language">
        ${C.LANGS.map((l) => `<button data-lang="${l}" class="${l === L ? "on" : ""}">${l.toUpperCase()}</button>`).join("")}
      </div>
      <a class="btn btn-sm" href="#contact">${esc(u.book)}</a>
      <button class="burger" aria-label="${esc(u.menu)}" id="burger">${icon("menu")}</button>
    </div>
  </div>
</header>`;
  }

  /* ---------- Hero ---------- */
  function heroArt() {
    if (D.meta.heroImage) return `<div class="art art-photo"><img src="${esc(D.meta.heroImage)}" alt=""></div>`;
    return `<div class="art"><span class="art-b1"></span><span class="art-b2"></span><span class="art-ic">${icon(D.meta.icon)}</span></div>`;
  }
  function chips() {
    const st = C.openStatus(D.hours, L);
    let h = `<span class="chip ${st.open ? "chip-ok" : "chip-off"}"><span class="dot"></span>${esc(st.label)}</span>`;
    if (D.contact.cnam) h += `<span class="chip">${icon("shield-check")}${esc(u.cnam)}</span>`;
    if (D.cabinet.city) h += `<span class="chip">${icon("map-pin")}${esc(D.cabinet.city)}</span>`;
    return h;
  }
  function heroButtons() {
    let h = `<a class="btn" href="#contact">${icon("calendar-check")}${esc(u.book)}</a>`;
    if (D.contact.phone) h += `<a class="btn btn-ghost" href="${telHref(D.contact.phone)}">${icon("phone")}${esc(D.contact.phone)}</a>`;
    return h;
  }
  function hero() {
    const theme = D.meta.theme;
    const doc = (D.doctors || [])[0];
    const who = (D.doctors || []).length === 1 && doc ? `<p class="hero-who">${esc(doc.name)} · ${esc(t(doc.role))}</p>` : "";
    const st = C.openStatus(D.hours, L);
    if (theme === "chaleur") {
      return `
<section class="hero">
  <div class="wrap hero-in">
    ${heroArt()}
    <p class="eyebrow">${esc(t(D.cabinet.specialty))} · ${esc(D.cabinet.city || "")}</p>
    <h1>${esc(t(D.cabinet.tagline))}</h1>
    ${who}
    <p class="lead">${esc(t(D.cabinet.intro))}</p>
    <div class="hero-btns">${heroButtons()}</div>
  </div>
  <div class="wrap">
    <div class="infobar">
      <div>${icon("map-pin")}<span><small>${esc(u.address)}</small>${esc(t(D.contact.address))}</span></div>
      <div>${icon("clock")}<span><small>${esc(u.today)} · ${esc(st.label)}</small>${esc(st.today)}</span></div>
      <div>${icon("phone")}<span><small>${esc(u.phone)}</small><a href="${telHref(D.contact.phone)}">${esc(D.contact.phone)}</a></span></div>
    </div>
  </div>
</section>`;
    }
    return `
<section class="hero">
  <div class="wrap hero-in">
    <div class="hero-txt">
      <p class="eyebrow">${esc(t(D.cabinet.specialty))}</p>
      <h1>${esc(t(D.cabinet.tagline))}</h1>
      ${who}
      <p class="lead">${esc(t(D.cabinet.intro))}</p>
      <div class="hero-btns">${heroButtons()}</div>
      <div class="chips">${chips()}</div>
    </div>
    ${heroArt()}
  </div>
  ${theme === "doux" ? `<svg class="wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0,40 C240,90 480,0 720,30 C960,60 1200,10 1440,40 L1440,80 L0,80 Z"/></svg>` : ""}
</section>`;
  }

  /* ---------- Sections ---------- */
  function head(s, fallback) {
    const title = t(s.title) || fallback || "";
    return `<div class="sec-head">${title ? `<h2>${esc(title)}</h2>` : ""}${t(s.intro) ? `<p>${esc(t(s.intro))}</p>` : ""}</div>`;
  }
  const R = {
    services(s) {
      return `${head(s, u.services)}<div class="cards">${(s.items || [])
        .map((it) => `<article class="card"><span class="card-ic">${icon(it.icon)}</span><h3>${esc(t(it.title))}</h3><p>${esc(t(it.text))}</p></article>`)
        .join("")}</div>`;
    },
    highlights(s) {
      return `${t(s.title) ? head(s) : ""}<div class="hl">${(s.items || [])
        .map((it) => `<div class="hl-i">${icon(it.icon)}<div><strong>${esc(t(it.title))}</strong><span>${esc(t(it.text))}</span></div></div>`)
        .join("")}</div>`;
    },
    about(s) {
      const media = s.image
        ? `<img src="${esc(s.image)}" alt="">`
        : `<div class="ph">${icon(D.meta.icon)}<span>${esc(u.photoSoon)}</span></div>`;
      return `<div class="about"><div class="about-media">${media}</div><div class="about-txt">${head(s, u.about)}${C.paras(t(s.text))}</div></div>`;
    },
    team(s) {
      const docs = D.doctors || [];
      return `${head(s, docs.length > 1 ? u.team : u.yourDoctor)}<div class="team ${docs.length === 1 ? "team-one" : ""}">${docs
        .map(
          (d) => `<article class="doc">
          <div class="doc-ph">${d.photo ? `<img src="${esc(d.photo)}" alt="${esc(d.name)}">` : `<span>${esc(initials(d.name))}</span>`}</div>
          <div class="doc-txt"><h3>${esc(d.name)}</h3><p class="doc-role">${esc(t(d.role))}</p>${t(d.bio) ? C.paras(t(d.bio)) : ""}
          ${(d.items || []).length ? `<ul class="doc-list">${d.items.map((i) => `<li>${icon("check")}${esc(t(i))}</li>`).join("")}</ul>` : ""}</div>
        </article>`
        )
        .join("")}</div>`;
    },
    gallery(s) {
      return `${head(s, u.gallery)}<div class="gal">${(s.images || [])
        .map((im) =>
          im.src
            ? `<figure><img src="${esc(im.src)}" alt="${esc(t(im.caption))}" loading="lazy">${t(im.caption) ? `<figcaption>${esc(t(im.caption))}</figcaption>` : ""}</figure>`
            : `<figure class="ph">${icon("image")}<figcaption>${esc(t(im.caption) || u.photoSoon)}</figcaption></figure>`
        )
        .join("")}</div>`;
    },
    faq(s) {
      return `${head(s, u.faq)}<div class="faq">${(s.items || [])
        .map((it) => `<details><summary>${esc(t(it.q))}${icon("plus")}</summary><div>${C.paras(t(it.a))}</div></details>`)
        .join("")}</div>`;
    },
    text(s) {
      return `<div class="prose">${head(s)}${C.paras(t(s.text))}</div>`;
    },
  };

  function sections() {
    return (D.sections || [])
      .filter((s) => !s.hidden && R[s.type])
      .map((s, i) => `<section class="sec sec-${s.type} ${i % 2 ? "alt" : ""}" id="${esc(s.id)}"><div class="wrap">${R[s.type](s)}</div></section>`)
      .join("");
  }

  /* ---------- Contact ---------- */
  function contact() {
    const c = D.contact;
    const b = D.booking || {};
    const today = new Date().getDay();
    const docs = D.doctors || [];
    const svc = (D.sections || []).find((s) => s.type === "services");
    const reasons = svc ? svc.items.map((i) => t(i.title)) : [];
    const hoursRows = C.dayOrder
      .map((d) => {
        const h = C.hoursFor(D.hours, d);
        return `<tr class="${d === today ? "now" : ""}"><th>${C.DAYS[L][d]}</th><td>${esc(C.hoursText(h, L))}</td></tr>`;
      })
      .join("");
    const online = [];
    if (b.medtn) online.push(`<a class="btn btn-ghost" target="_blank" rel="noopener" href="${esc(b.medtn)}">${icon("external-link")}${esc(u.onMedtn)}</a>`);
    if (b.dabadoc) online.push(`<a class="btn btn-ghost" target="_blank" rel="noopener" href="${esc(b.dabadoc)}">${icon("external-link")}${esc(u.onDabadoc)}</a>`);
    const useWa = b.whatsapp !== false && waNum();
    const form =
      b.form === false
        ? ""
        : `<form class="bform" id="bform">
      <h3>${esc(u.book)}</h3>
      <div class="frow"><label>${esc(u.fName)}<input name="name" required autocomplete="name"></label>
      <label>${esc(u.fPhone)}<input name="phone" type="tel" required autocomplete="tel"></label></div>
      ${docs.length > 1 ? `<label>${esc(u.fDoctor)}<select name="doctor"><option>${esc(u.fAny)}</option>${docs.map((d) => `<option>${esc(d.name)} — ${esc(t(d.role))}</option>`).join("")}</select></label>` : ""}
      <div class="frow">${reasons.length ? `<label>${esc(u.fReason)}<select name="reason">${reasons.map((r) => `<option>${esc(r)}</option>`).join("")}<option>${esc(u.fOther)}</option></select></label>` : ""}
      <label>${esc(u.fDate)}<input name="date" type="date"></label></div>
      <label>${esc(u.fMsg)}<textarea name="msg" rows="3"></textarea></label>
      <button class="btn btn-block" type="submit">${icon(useWa ? "message-circle" : "mail")}${esc(useWa ? u.fSend : u.fSendMail)}</button>
      <p class="fnote">${esc(u.fNote)}</p>
    </form>`;
    return `
<section class="sec sec-contact" id="contact"><div class="wrap">
  <div class="sec-head"><h2>${esc(u.contactTitle)}</h2><p>${esc(u.contactIntro)}</p></div>
  <div class="contact">
    <div class="contact-info">
      <ul class="clist">
        <li>${icon("map-pin")}<div><small>${esc(u.address)}</small>${esc(t(c.address))}<br><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.mapQuery || t(c.address))}">${esc(u.directions)} →</a></div></li>
        ${c.phone ? `<li>${icon("phone")}<div><small>${esc(u.phone)}</small><a href="${telHref(c.phone)}">${esc(c.phone)}</a>${c.phone2 ? ` · <a href="${telHref(c.phone2)}">${esc(c.phone2)}</a>` : ""}</div></li>` : ""}
        ${waNum() ? `<li>${icon("message-circle")}<div><small>WhatsApp</small><a target="_blank" rel="noopener" href="https://wa.me/${waNum()}">+${waNum()}</a></div></li>` : ""}
        ${c.email ? `<li>${icon("mail")}<div><small>${esc(u.email)}</small><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></div></li>` : ""}
      </ul>
      <div class="hours"><h3>${icon("clock")}${esc(u.hours)}</h3><table>${hoursRows}</table>
      ${t(c.note) ? `<p class="hnote">${esc(t(c.note))}</p>` : ""}</div>
      ${online.length ? `<div class="online"><h3>${esc(u.online)}</h3><div class="online-btns">${online.join("")}</div></div>` : ""}
    </div>
    <div class="contact-side">
      ${form}
      <div class="map"><iframe title="Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${encodeURIComponent(c.mapQuery || t(c.address))}&z=15&output=embed"></iframe></div>
    </div>
  </div>
  <p class="urg">${icon("siren")}${esc(u.emergency)}</p>
</div></section>`;
  }

  function footer() {
    const y = new Date().getFullYear();
    return `
<footer class="ftr"><div class="wrap ftr-in">
  <div><strong>${esc(t(D.cabinet.name))}</strong><br>${esc(t(D.cabinet.specialty))}<br>${esc(t(D.contact.address))}</div>
  <div>${D.contact.phone ? `<a href="${telHref(D.contact.phone)}">${esc(D.contact.phone)}</a><br>` : ""}${D.contact.email ? `<a href="mailto:${esc(D.contact.email)}">${esc(D.contact.email)}</a>` : ""}</div>
  <div class="ftr-small">© ${y} ${esc(t(D.cabinet.name))}. ${esc(u.rights)}<br>${esc(u.emergency)}</div>
</div></footer>
${waNum() ? `<a class="fab" target="_blank" rel="noopener" href="https://wa.me/${waNum()}?text=${encodeURIComponent(u.msgHello)}" aria-label="WhatsApp">${icon("message-circle")}</a>` : ""}`;
  }

  function demoBar() {
    const cfg = C.config();
    if (cfg.mode !== "demo" || !cfg.home) return "";
    return `<div class="demobar"><span>${esc(u.demo)}${edited ? ` · <em>${esc(u.demoEdited)}</em>` : ""}</span>
      <a href="${esc(cfg.home)}">← ${esc(u.demoAll)}</a><a href="admin/">${esc(u.demoAdmin)} →</a></div>`;
  }

  /* ---------- Behaviour ---------- */
  function bind() {
    document.querySelectorAll("[data-lang]").forEach((b) =>
      b.addEventListener("click", () => {
        C.setLang(b.dataset.lang);
        const url = new URL(location.href);
        url.searchParams.delete("lang");
        history.replaceState(null, "", url);
        render();
      })
    );
    const burger = document.getElementById("burger");
    const nav = document.getElementById("nav");
    burger.addEventListener("click", () => document.body.classList.toggle("menu-open"));
    nav.addEventListener("click", (e) => {
      if (e.target.tagName === "A") document.body.classList.remove("menu-open");
    });
    const f = document.getElementById("bform");
    if (f)
      f.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(f);
        const lines = [u.msgHello, "", u.fName + " : " + fd.get("name"), u.fPhone + " : " + fd.get("phone")];
        if (fd.get("doctor")) lines.push(u.fDoctor + " : " + fd.get("doctor"));
        if (fd.get("reason")) lines.push(u.fReason + " : " + fd.get("reason"));
        if (fd.get("date")) lines.push(u.fDate + " : " + fd.get("date"));
        if (fd.get("msg")) lines.push("", fd.get("msg"));
        const text = lines.join("\n");
        const useWa = (D.booking || {}).whatsapp !== false && waNum();
        if (useWa) window.open("https://wa.me/" + waNum() + "?text=" + encodeURIComponent(text), "_blank", "noopener");
        else location.href = "mailto:" + (D.contact.email || "") + "?subject=" + encodeURIComponent(u.book) + "&body=" + encodeURIComponent(text);
      });
    const hdr = document.querySelector(".hdr");
    const onScroll = () => hdr.classList.toggle("scrolled", scrollY > 10);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function applyTheme() {
    const root = document.documentElement;
    root.dataset.theme = D.meta.theme || "clinique";
    root.lang = L;
    root.style.setProperty("--primary", D.meta.primary || "#0f766e");
    root.style.setProperty("--accent", D.meta.accent || D.meta.primary || "#0f766e");
    C.loadFonts(D.meta.theme);
    document.title = t(D.cabinet.name) + " — " + t(D.cabinet.specialty) + (D.cabinet.city ? ", " + D.cabinet.city : "");
    let md = document.querySelector('meta[name="description"]');
    if (!md) {
      md = document.createElement("meta");
      md.name = "description";
      document.head.appendChild(md);
    }
    md.content = t(D.cabinet.intro);
  }

  function render() {
    L = C.lang = C.getLang();
    u = UI[L];
    applyTheme();
    document.getElementById("app").innerHTML = demoBar() + header() + "<main>" + hero() + sections() + contact() + "</main>" + footer();
    C.refreshIcons();
    bind();
  }

  C.boot = async function () {
    try {
      const r = await C.loadContent();
      D = r.data;
      edited = r.edited;
      render();
    } catch (e) {
      document.getElementById("app").innerHTML = '<p style="padding:2rem;font-family:sans-serif">Impossible de charger le contenu du site. (' + esc(e.message) + ")</p>";
    }
  };
  C.boot();
})();
