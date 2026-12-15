/* Doctor admin panel: edit content.json with simple forms. */
(function () {
  const C = window.CAB;
  const esc = C.esc;
  const cfg = C.config();
  let D = null; // working copy
  let tab = "cabinet";
  let EL = "fr"; // editing language
  let dirty = false;
  const imgCache = {}; // photo path -> data URL, while the site republishes
  /* Photos saved as files ("photos/x.jpg") live next to the site, one folder up from /admin/ */
  function srcOf(v) {
    if (!v || /^(data:|https?:|\/)/.test(v)) return v;
    return imgCache[v] || "../" + v;
  }
  const app = document.getElementById("app");

  const SECTION_TYPES = {
    services: { label: "Soins / services", icon: "stethoscope" },
    about: { label: "Présentation (texte + photo)", icon: "file-text" },
    team: { label: "Médecin(s) / équipe", icon: "users" },
    gallery: { label: "Galerie photos", icon: "images" },
    faq: { label: "Questions fréquentes", icon: "circle-help" },
    highlights: { label: "Infos pratiques", icon: "list-checks" },
    text: { label: "Texte libre", icon: "align-left" },
    news: { label: "Dernières actualités", icon: "newspaper" },
  };
  const POST_TYPES = [
    ["congres", "Congrès"],
    ["seminaire", "Séminaire"],
    ["formation", "Formation"],
    ["publication", "Publication"],
    ["distinction", "Distinction"],
    ["cabinet", "Vie du cabinet"],
  ];
  const TABS = [
    ["cabinet", "Cabinet", "building-2"],
    ["look", "Apparence", "palette"],
    ["doctors", "Médecins", "users"],
    ["sections", "Sections & photos", "layout-list"],
    ["news", "Actualités", "newspaper"],
    ["hours", "Horaires", "clock"],
    ["contact", "Contact & RDV", "phone"],
  ];

  /* ---------- path helpers ---------- */
  function get(path) {
    return path.split(".").reduce((o, k) => (o == null ? o : o[k]), D);
  }
  function set(path, val) {
    const ks = path.split(".");
    let o = D;
    ks.slice(0, -1).forEach((k, i) => {
      if (o[k] == null) o[k] = /^\d+$/.test(ks[i + 1]) ? [] : {};
      o = o[k];
    });
    o[ks[ks.length - 1]] = val;
    markDirty();
  }
  function markDirty() {
    dirty = true;
    const b = document.getElementById("saveBtn");
    if (b) b.disabled = false;
    const s = document.getElementById("saveState");
    if (s) s.textContent = "Modifications non enregistrées";
  }
  const icon = (n) => `<i data-lucide="${n}"></i>`;

  /* ---------- field builders ---------- */
  function biVal(path) {
    const v = get(path);
    if (v == null) return "";
    if (typeof v === "string") return EL === "fr" ? v : "";
    return v[EL] || "";
  }
  function txt(path, label, o = {}) {
    const bi = o.bi !== false;
    const val = bi ? biVal(path) : get(path) || "";
    const tag = o.area
      ? `<textarea rows="${o.rows || 4}" data-p="${path}" data-bi="${bi ? 1 : 0}" placeholder="${esc(o.ph || "")}">${esc(val)}</textarea>`
      : `<input type="${o.type || "text"}" value="${esc(val)}" data-p="${path}" data-bi="${bi ? 1 : 0}" placeholder="${esc(o.ph || "")}">`;
    return `<label class="f"><span>${esc(label)}${bi ? ` <em class="lg">${EL.toUpperCase()}</em>` : ""}</span>${tag}${o.help ? `<small>${esc(o.help)}</small>` : ""}</label>`;
  }
  function sel(path, label, opts) {
    const v = get(path);
    return `<label class="f"><span>${esc(label)}</span><select data-p="${path}" data-bi="0">${opts
      .map(([k, l]) => `<option value="${esc(k)}" ${String(v) === String(k) ? "selected" : ""}>${esc(l)}</option>`)
      .join("")}</select></label>`;
  }
  function lines(path, label) {
    return `<label class="f"><span>${esc(label)} <em class="lg">${EL.toUpperCase()}</em></span>
      <textarea rows="3" data-lines="${path}">${esc((get(path) || []).map((x) => C.t(x, EL)).join("\n"))}</textarea></label>`;
  }
  function chk(path, label) {
    return `<label class="chk"><input type="checkbox" data-p="${path}" data-chk="1" ${get(path) ? "checked" : ""}><span>${esc(label)}</span></label>`;
  }
  function color(path, label) {
    const v = get(path) || "#000000";
    return `<label class="f fcol"><span>${esc(label)}</span><span class="colrow"><input type="color" value="${esc(v)}" data-p="${path}" data-bi="0"><code>${esc(v)}</code></span></label>`;
  }
  function iconSel(path) {
    return `<label class="f"><span>Icône</span><span class="icrow"><span class="icprev">${icon(get(path) || "circle")}</span><select data-p="${path}" data-bi="0" data-icon="1">${C.ICONS.map(
      (n) => `<option ${get(path) === n ? "selected" : ""}>${n}</option>`
    ).join("")}</select></span></label>`;
  }
  function img(path, label, o = {}) {
    const v = get(path);
    return `<div class="f"><span>${esc(label)}</span><div class="imgbox ${o.round ? "round" : ""}">
      ${v ? `<img src="${esc(srcOf(v))}" alt="">` : `<div class="noimg">${icon("image")}<small>Aucune photo</small></div>`}
      <div class="imgact"><label class="b2">${icon("upload")}${v ? "Changer" : "Ajouter une photo"}<input type="file" accept="image/*" hidden data-upload="${path}" ${o.logo ? 'data-logo="1"' : ""}></label>
      ${v ? `<button class="b2 danger" data-clear="${path}">${icon("trash-2")}Retirer</button>` : ""}</div></div>${o.help ? `<small>${esc(o.help)}</small>` : ""}</div>`;
  }
  function listCtl(listPath, i, len) {
    return `<div class="ctl">
      <button class="ib" title="Monter" data-move="${listPath}" data-i="${i}" data-d="-1" ${i === 0 ? "disabled" : ""}>${icon("arrow-up")}</button>
      <button class="ib" title="Descendre" data-move="${listPath}" data-i="${i}" data-d="1" ${i === len - 1 ? "disabled" : ""}>${icon("arrow-down")}</button>
      <button class="ib danger" title="Supprimer" data-del="${listPath}" data-i="${i}">${icon("trash-2")}</button></div>`;
  }

  /* ---------- panels ---------- */
  const P = {
    cabinet() {
      return `<h2>Informations du cabinet</h2><p class="hint">Ce qui apparaît en haut du site et dans Google.</p>
      <div class="grid2">${txt("cabinet.name", "Nom du cabinet")}${txt("cabinet.specialty", "Spécialité")}</div>
      ${txt("cabinet.tagline", "Titre principal (accroche)", { help: "Une phrase courte et factuelle. Évitez les superlatifs (« le meilleur… ») : la publicité médicale est interdite." })}
      ${txt("cabinet.intro", "Courte présentation", { area: true, rows: 3 })}
      ${txt("cabinet.city", "Ville", { bi: false })}`;
    },
    look() {
      return `<h2>Apparence</h2>
      <div class="themes">${Object.entries(C.THEMES)
        .map(([k, th]) => `<button class="theme ${D.meta.theme === k ? "on" : ""}" data-theme-pick="${k}"><span class="tsw t-${k}"></span><strong>${esc(th.label.split(" — ")[0])}</strong><small>${esc(th.label.split(" — ")[1])}</small></button>`)
        .join("")}</div>
      <div class="grid2">${color("meta.primary", "Couleur principale")}${color("meta.accent", "Couleur secondaire")}</div>
      ${iconSel("meta.icon")}
      <div class="grid2">${img("meta.heroImage", "Photo d'accueil (facultatif)", { help: "Remplace l'illustration en haut du site. Ex : photo du cabinet ou du médecin." })}
      ${img("meta.logo", "Logo (facultatif)", { logo: true })}</div>`;
    },
    doctors() {
      const ds = D.doctors || [];
      return `<h2>Médecins</h2><p class="hint">${ds.length > 1 ? "Cabinet de groupe : chaque médecin a sa fiche." : "Ajoutez un médecin pour passer en cabinet de groupe."}</p>
      ${ds
        .map(
          (d, i) => `<div class="item"><div class="item-h"><strong>${esc(d.name || "Nouveau médecin")}</strong>${listCtl("doctors", i, ds.length)}</div>
        <div class="doc-ed">${img(`doctors.${i}.photo`, "Photo", { round: true })}<div>
        <div class="grid2">${txt(`doctors.${i}.name`, "Nom", { bi: false, ph: "Dr. Prénom Nom" })}${txt(`doctors.${i}.role`, "Spécialité / titre")}</div>
        ${txt(`doctors.${i}.bio`, "Présentation courte", { area: true, rows: 3 })}
        ${lines(`doctors.${i}.items`, "Formation & parcours (une ligne par élément)")}
        ${ds.length > 1 ? `<div class="subbox"><strong>${icon("id-card")}Page personnelle du médecin</strong>
          ${txt(`doctors.${i}.about`, "Présentation détaillée", { area: true, rows: 5 })}
          ${lines(`doctors.${i}.expertise`, "Domaines d'expertise (une ligne par élément)")}
          <div class="grid2">${txt(`doctors.${i}.schedule`, "Jours de consultation", { ph: "Ex : lundi, mercredi et samedi matin" })}${txt(`doctors.${i}.languages`, "Langues parlées", { ph: "Ex : arabe, français, anglais" })}</div>
          <a class="b2" href="../?medecin=${encodeURIComponent(d.id)}" target="_blank">${icon("external-link")}Voir la page</a></div>` : ""}
        </div></div></div>`
        )
        .join("")}
      <button class="b1" data-add-doctor>${icon("user-plus")}Ajouter un médecin</button>`;
    },
    sections() {
      const ss = D.sections || [];
      return `<h2>Sections de la page</h2><p class="hint">Ajoutez, retirez, masquez ou réordonnez les blocs de votre site. Les horaires, la carte et le formulaire de rendez-vous restent toujours en bas.</p>
      ${ss.map((s, i) => sectionEditor(s, i, ss.length)).join("")}
      <div class="addsec"><strong>Ajouter une section :</strong>${Object.entries(SECTION_TYPES)
        .map(([k, v]) => `<button class="b2" data-add-sec="${k}">${icon(v.icon)}${esc(v.label)}</button>`)
        .join("")}</div>`;
    },
    news() {
      const ps = D.posts || [];
      const multi = D.doctors.length > 1;
      const order = ps.map((p, i) => i).sort((a, b) => String(ps[b].date).localeCompare(String(ps[a].date)));
      return `<h2>Actualités</h2>
      <p class="hint">Partagez vos congrès, séminaires, formations, publications et les nouvelles du cabinet. Elles apparaissent sur la page « Actualités »${multi ? " et sur la page du médecin concerné" : ""}.</p>
      ${chk("meta.blog", "Afficher la page Actualités sur le site")}
      <div class="demo-note warn">${icon("scale")}<span>Restez factuel : informez (participation à un congrès, nouvelle technique disponible, horaires d'été…) sans vous présenter comme « le meilleur » ni promettre de résultats. La publicité médicale est interdite.</span></div>
      <button class="b1" data-add-post>${icon("plus")}Nouvelle actualité</button>
      <div class="posts-ed">${order
        .map((i) => {
          const p = ps[i];
          const pp = `posts.${i}`;
          return `<div class="item ${p.hidden ? "is-hidden" : ""}"><div class="item-h"><span class="sec-tag">${icon("newspaper")}${esc((POST_TYPES.find((x) => x[0] === p.type) || ["", "Actualité"])[1])}</span>
          <strong>${esc(C.t(p.title, EL) || "Nouvelle actualité")}</strong><small class="date">${esc(p.date || "")}</small>
          <div class="ctl"><button class="ib" title="${p.hidden ? "Publier" : "Masquer"}" data-toggle-post="${i}">${icon(p.hidden ? "eye-off" : "eye")}</button>
          <button class="ib danger" title="Supprimer" data-del="posts" data-i="${i}">${icon("trash-2")}</button></div></div>
          <details ${openSecs.has(p.id) ? "open" : ""} data-sec-id="${esc(p.id)}"><summary>Modifier</summary><div class="sec-body">
            <div class="grid3b">${sel(pp + ".type", "Type", POST_TYPES)}${txt(pp + ".date", "Date", { bi: false, type: "date" })}
            ${multi ? sel(pp + ".doctor", "Médecin", [["", "— Tout le cabinet —"], ...D.doctors.map((d) => [d.id, d.name || "(sans nom)"])]) : ""}</div>
            ${txt(pp + ".title", "Titre")}
            ${txt(pp + ".place", "Lieu (facultatif)", { ph: "Ex : Hammamet" })}
            ${txt(pp + ".excerpt", "Résumé (affiché sur la carte)", { area: true, rows: 2 })}
            ${txt(pp + ".body", "Texte complet", { area: true, rows: 8 })}
            <div class="grid2">${img(pp + ".image", "Photo")}${txt(pp + ".link", "Lien externe (facultatif)", { bi: false, ph: "https://…" })}</div>
            <a class="b2" href="../?article=${encodeURIComponent(p.id)}" target="_blank">${icon("external-link")}Voir l'article</a>
          </div></details></div>`;
        })
        .join("") || `<p class="hint">Aucune actualité pour le moment.</p>`}</div>`;
    },
    hours() {
      const rows = C.dayOrder
        .map((d) => {
          const idx = D.hours.findIndex((h) => Number(h.d) === d);
          const h = D.hours[idx] || {};
          const p = `hours.${idx}`;
          const closed = !h.o || h.closed;
          return `<tr><th>${C.DAYS.fr[d]}</th>
          <td><label class="chk"><input type="checkbox" data-closed="${d}" ${closed ? "checked" : ""}><span>Fermé</span></label></td>
          <td>${closed ? "" : `<input type="time" value="${esc(h.o || "")}" data-p="${p}.o" data-bi="0"> – <input type="time" value="${esc(h.c || "")}" data-p="${p}.c" data-bi="0">`}</td>
          <td>${closed ? "" : `<input type="time" value="${esc(h.o2 || "")}" data-p="${p}.o2" data-bi="0"> – <input type="time" value="${esc(h.c2 || "")}" data-p="${p}.c2" data-bi="0">`}</td></tr>`;
        })
        .join("");
      return `<h2>Horaires d'ouverture</h2><p class="hint">Deuxième plage facultative (ex. après-midi). Laissez vide pour une journée continue.</p>
      <table class="htable"><thead><tr><th></th><th></th><th>Matin / journée</th><th>Après-midi</th></tr></thead><tbody>${rows}</tbody></table>
      ${txt("contact.note", "Remarque sous les horaires", { ph: "Ex : Ramadan : horaires aménagés. Fermé les jours fériés." })}`;
    },
    contact() {
      return `<h2>Contact & prise de rendez-vous</h2>
      <div class="grid2">${txt("contact.phone", "Téléphone", { bi: false, ph: "+216 71 000 000" })}${txt("contact.phone2", "2e téléphone (facultatif)", { bi: false })}</div>
      <div class="grid2">${txt("contact.whatsapp", "Numéro WhatsApp", { bi: false, ph: "21698000000", help: "Avec l'indicatif 216, sans espaces ni +." })}${txt("contact.email", "E-mail", { bi: false, type: "email" })}</div>
      ${txt("contact.address", "Adresse", { area: true, rows: 2 })}
      ${txt("contact.mapQuery", "Recherche Google Maps", { bi: false, help: "Le nom du cabinet ou l'adresse tels que Google Maps les trouve." })}
      ${chk("contact.cnam", "Afficher « Conventionné CNAM »")}
      <h3>Rendez-vous</h3>
      ${chk("booking.form", "Formulaire de demande de rendez-vous")}
      ${chk("booking.whatsapp", "Envoyer les demandes par WhatsApp (sinon par e-mail)")}
      <div class="grid2">${txt("booking.medtn", "Lien de votre profil Med.tn (facultatif)", { bi: false, ph: "https://www.med.tn/..." })}${txt("booking.dabadoc", "Lien Dabadoc (facultatif)", { bi: false, ph: "https://www.dabadoc.com/tn/..." })}</div>`;
    },
  };

  function sectionEditor(s, i, len) {
    const T = SECTION_TYPES[s.type] || { label: s.type, icon: "square" };
    const p = `sections.${i}`;
    let body = "";
    if (s.type !== "highlights" || true) body += `<div class="grid2">${txt(p + ".title", "Titre")}${s.type === "services" || s.type === "faq" || s.type === "gallery" || s.type === "team" ? txt(p + ".intro", "Sous-titre") : ""}</div>`;
    if (s.type === "about" || s.type === "text") body += txt(p + ".text", "Texte", { area: true, rows: 6 });
    if (s.type === "about") body += img(p + ".image", "Photo");
    if (s.type === "team") body += `<p class="hint">Les fiches se modifient dans l'onglet « Médecins ».</p>`;
    if (s.type === "news") body += `<p class="hint">Affiche les 3 dernières actualités. Elles se rédigent dans l'onglet « Actualités ».</p>`;
    if (s.type === "services" || s.type === "highlights")
      body += `<div class="subs">${(s.items || [])
        .map(
          (it, j) => `<div class="sub"><div class="sub-h">${icon(it.icon || "circle")}<strong>${esc(C.t(it.title, EL) || "Élément")}</strong>${listCtl(p + ".items", j, s.items.length)}</div>
          <div class="grid3">${iconSel(`${p}.items.${j}.icon`)}${txt(`${p}.items.${j}.title`, "Titre")}${txt(`${p}.items.${j}.text`, "Description")}</div></div>`
        )
        .join("")}<button class="b2" data-add-item="${p}.items">${icon("plus")}Ajouter un élément</button></div>`;
    if (s.type === "faq")
      body += `<div class="subs">${(s.items || [])
        .map(
          (it, j) => `<div class="sub"><div class="sub-h"><strong>${esc(C.t(it.q, EL) || "Question")}</strong>${listCtl(p + ".items", j, s.items.length)}</div>
          ${txt(`${p}.items.${j}.q`, "Question")}${txt(`${p}.items.${j}.a`, "Réponse", { area: true, rows: 3 })}</div>`
        )
        .join("")}<button class="b2" data-add-faq="${p}.items">${icon("plus")}Ajouter une question</button></div>`;
    if (s.type === "gallery")
      body += `<div class="galed">${(s.images || [])
        .map(
          (im, j) => `<div class="gi">${im.src ? `<img src="${esc(srcOf(im.src))}" alt="">` : `<div class="noimg">${icon("image")}<small>Emplacement vide</small></div>`}
          <input value="${esc(C.t(im.caption, EL))}" data-p="${p}.images.${j}.caption" data-bi="1" placeholder="Légende">
          <div class="gi-act"><label class="ib" title="Choisir une photo">${icon("upload")}<input type="file" accept="image/*" hidden data-upload="${p}.images.${j}.src"></label>
          <button class="ib" data-move="${p}.images" data-i="${j}" data-d="-1" ${j === 0 ? "disabled" : ""}>${icon("arrow-left")}</button>
          <button class="ib" data-move="${p}.images" data-i="${j}" data-d="1" ${j === s.images.length - 1 ? "disabled" : ""}>${icon("arrow-right")}</button>
          <button class="ib danger" data-del="${p}.images" data-i="${j}">${icon("trash-2")}</button></div></div>`
        )
        .join("")}<label class="gi gi-add">${icon("image-plus")}<span>Ajouter des photos</span><input type="file" accept="image/*" multiple hidden data-add-photos="${p}.images"></label></div>`;
    return `<div class="item sec-item ${s.hidden ? "is-hidden" : ""}"><div class="item-h"><span class="sec-tag">${icon(T.icon)}${esc(T.label)}</span>
      <strong>${esc(C.t(s.title, EL))}</strong>
      <div class="ctl"><button class="ib" title="${s.hidden ? "Afficher" : "Masquer"}" data-toggle-hide="${i}">${icon(s.hidden ? "eye-off" : "eye")}</button></div>${listCtl("sections", i, len)}</div>
      <details ${openSecs.has(s.id) ? "open" : ""} data-sec-id="${esc(s.id)}"><summary>Modifier</summary><div class="sec-body">${body}</div></details></div>`;
  }
  const openSecs = new Set();

  /* ---------- layout ---------- */
  function shell() {
    app.innerHTML = `
<div class="adm">
  <aside class="side">
    <div class="side-brand">${icon("shield-plus")}<div><strong>Espace médecin</strong><small>${esc(C.t(D.cabinet.name, "fr"))}</small></div></div>
    <nav>${TABS.map(([k, l, ic]) => `<button data-tab="${k}" class="${tab === k ? "on" : ""}">${icon(ic)}${l}</button>`).join("")}</nav>
    <div class="side-foot">
      <a href="../" target="_blank">${icon("external-link")}Voir le site</a>
      ${cfg.mode === "demo" ? `<button data-reset>${icon("rotate-ccw")}Réinitialiser la démo</button>` : ""}
      <button data-export>${icon("download")}Exporter (content.json)</button>
      ${cfg.mode !== "demo" ? `<button data-logout>${icon("log-out")}Se déconnecter</button>` : ""}
    </div>
  </aside>
  <section class="main">
    <header class="top">
      <div class="lgsw"><span>Langue du texte :</span>${C.LANGS.map((l) => `<button data-el="${l}" class="${EL === l ? "on" : ""}">${l === "fr" ? "Français" : "English"}</button>`).join("")}</div>
      <span class="state" id="saveState">${dirty ? "Modifications non enregistrées" : "Tout est enregistré"}</span>
      <button class="b1" id="saveBtn" ${dirty ? "" : "disabled"}>${icon("save")}Enregistrer</button>
    </header>
    ${cfg.mode === "demo" ? `<div class="demo-note">${icon("info")}<span><strong>Mode démonstration :</strong> vos modifications sont enregistrées uniquement dans ce navigateur. Ouvrez « Voir le site » pour les voir en ligne.</span></div>` : ""}
    <div class="panel" id="panel">${P[tab]()}</div>
  </section>
  <aside class="preview"><div class="pv-h">${icon("monitor-smartphone")}Aperçu <small>(mis à jour à l'enregistrement)</small></div><iframe id="pv" src="../?embed=1"></iframe></aside>
</div>
<div class="toast" id="toast"></div>`;
    C.refreshIcons();
  }
  function rerender() {
    const sc = document.getElementById("panel") ? document.querySelector(".main").scrollTop : 0;
    shell();
    document.querySelector(".main").scrollTop = sc;
  }
  function toast(msg, bad) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.className = "toast show" + (bad ? " bad" : "");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (t.className = "toast"), 2800);
  }

  /* ---------- images ---------- */
  function readImage(file, logo) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onerror = rej;
      r.onload = () => {
        const im = new Image();
        im.onerror = rej;
        im.onload = () => {
          const max = logo ? 600 : 1600;
          const sc = Math.min(1, max / Math.max(im.width, im.height));
          const cv = document.createElement("canvas");
          cv.width = Math.round(im.width * sc);
          cv.height = Math.round(im.height * sc);
          cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
          res(logo ? cv.toDataURL("image/png") : cv.toDataURL("image/jpeg", 0.8));
        };
        im.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }


  /* ---------- events ---------- */
  function rememberOpen() {
    document.querySelectorAll("details[data-sec-id]").forEach((d) => (d.open ? openSecs.add(d.dataset.secId) : openSecs.delete(d.dataset.secId)));
  }
  app.addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset.lines) {
      const path = el.dataset.lines;
      const cur = get(path) || [];
      const lines = el.value.split("\n");
      const next = lines.map((ln, k) => {
        const prev = cur[k] && typeof cur[k] === "object" ? { ...cur[k] } : { fr: typeof cur[k] === "string" ? cur[k] : "" };
        prev[EL] = ln;
        return prev;
      }).filter((x) => x.fr || x.en);
      set(path, next);
      return;
    }
    if (!el.dataset.p || el.dataset.chk) return;
    if (el.dataset.bi === "1") {
      let v = get(el.dataset.p);
      if (v == null || typeof v !== "object") v = { fr: typeof v === "string" ? v : "" };
      v[EL] = el.value;
      set(el.dataset.p, v);
    } else set(el.dataset.p, el.value);
    if (el.type === "color") el.nextElementSibling.textContent = el.value;
    if (el.dataset.icon) el.closest(".icrow").querySelector(".icprev").innerHTML = icon(el.value), C.refreshIcons();
  });
  app.addEventListener("change", async (e) => {
    const el = e.target;
    if (el.type === "file") {
      const files = [...el.files];
      if (!files.length) return;
      rememberOpen();
      if (el.dataset.upload) {
        try { set(el.dataset.upload, await readImage(files[0], !!el.dataset.logo)); } catch (err) { return toast("Image illisible.", true); }
      } else if (el.dataset.addPhotos) {
        const arr = get(el.dataset.addPhotos);
        for (const f of files) {
          try { arr.push({ src: await readImage(f), caption: { fr: "", en: "" } }); } catch (err) {}
        }
        markDirty();
      }
      rerender();
      return;
    }
    if (el.dataset.chk) set(el.dataset.p, el.checked);
    if (el.dataset.closed) {
      const d = Number(el.dataset.closed);
      let h = D.hours.find((x) => Number(x.d) === d);
      if (!h) D.hours.push((h = { d }));
      if (el.checked) Object.assign(h, { closed: true, o: "", c: "", o2: "", c2: "" });
      else Object.assign(h, { closed: false, o: "09:00", c: "17:00" });
      markDirty();
      rerender();
    }
  });
  app.addEventListener("click", async (e) => {
    const b = e.target.closest("button, a");
    if (!b) return;
    const ds = b.dataset;
    if (ds.tab) { rememberOpen(); tab = ds.tab; rerender(); document.querySelector(".main").scrollTop = 0; return; }
    if (ds.el) { rememberOpen(); EL = ds.el; rerender(); return; }
    if (b.id === "saveBtn") return save();
    if (ds.themePick) { D.meta.theme = ds.themePick; markDirty(); rerender(); return; }
    if (ds.move) {
      rememberOpen();
      const arr = get(ds.move), i = +ds.i, j = i + +ds.d;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      markDirty(); rerender(); return;
    }
    if (ds.del) {
      const arr = get(ds.del);
      const what = ds.del === "sections" ? "cette section" : ds.del === "doctors" ? "ce médecin" : "cet élément";
      if (!confirm("Supprimer " + what + " ?")) return;
      rememberOpen();
      arr.splice(+ds.i, 1);
      markDirty(); rerender(); return;
    }
    if (ds.toggleHide) { rememberOpen(); const s = D.sections[+ds.toggleHide]; s.hidden = !s.hidden; markDirty(); rerender(); return; }
    if (ds.addDoctor !== undefined) {
      D.doctors.push({ id: "medecin-" + C.uid(), name: "", role: { fr: "", en: "" }, bio: { fr: "", en: "" }, photo: "", items: [] });
      markDirty(); rerender(); return;
    }
    if (ds.addPost !== undefined) {
      rememberOpen();
      const p = { id: "article-" + C.uid(), type: "congres", date: new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10), title: { fr: "", en: "" }, excerpt: { fr: "", en: "" }, body: { fr: "", en: "" }, image: "", doctor: "" };
      D.posts.push(p);
      openSecs.add(p.id);
      markDirty(); rerender(); return;
    }
    if (ds.togglePost) { rememberOpen(); const p = D.posts[+ds.togglePost]; p.hidden = !p.hidden; markDirty(); rerender(); return; }
    if (ds.addSec) {
      const s = { id: ds.addSec + "-" + C.uid(), type: ds.addSec, title: { fr: SECTION_TYPES[ds.addSec].label, en: "" } };
      if (ds.addSec === "services" || ds.addSec === "highlights") s.items = [{ icon: "check", title: { fr: "Nouvel élément" }, text: { fr: "" } }];
      if (ds.addSec === "faq") s.items = [{ q: { fr: "Nouvelle question ?" }, a: { fr: "" } }];
      if (ds.addSec === "gallery") s.images = [];
      if (ds.addSec === "text" || ds.addSec === "about") s.text = { fr: "" };
      D.sections.push(s);
      openSecs.add(s.id);
      markDirty(); rerender();
      document.querySelector(".main").scrollTop = 1e6;
      return;
    }
    if (ds.addItem) { rememberOpen(); get(ds.addItem).push({ icon: "check", title: { fr: "" }, text: { fr: "" } }); markDirty(); rerender(); return; }
    if (ds.addFaq) { rememberOpen(); get(ds.addFaq).push({ q: { fr: "" }, a: { fr: "" } }); markDirty(); rerender(); return; }
    if (ds.clear) { set(ds.clear, ""); rememberOpen(); rerender(); return; }
    if (ds.reset !== undefined) {
      if (!confirm("Revenir au contenu d'origine de la démo ? Vos modifications seront perdues.")) return;
      C.resetDemo();
      D = normalize(await C.loadOriginal());
      dirty = false; rerender(); toast("Démo réinitialisée.");
      return;
    }
    if (ds.logout !== undefined) return logout();
    if (ds.export !== undefined) {
      const blob = new Blob([JSON.stringify(D, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "content.json";
      a.click();
      return;
    }
  });

  /* ---------- save service (mode "api") ---------- */
  const API = (cfg.api || "").replace(/\/+$/, "");
  const TOKEN_KEY = "cab:token:" + cfg.slug;
  let baseSha = "";
  async function api(method, path, body) {
    const tok = localStorage.getItem(TOKEN_KEY);
    const res = await fetch(API + path, {
      method,
      headers: { "Content-Type": "application/json", ...(tok ? { Authorization: "Bearer " + tok } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    let data = {};
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) {
      const err = new Error(data.error || "Erreur " + res.status);
      err.status = res.status;
      throw err;
    }
    return data;
  }
  /** Copy of D where every uploaded photo (data URL) is replaced by a file path. */
  function extractPhotos() {
    const images = {};
    const map = new Map();
    const copy = JSON.parse(JSON.stringify(D), (k, v) => {
      if (typeof v === "string" && v.startsWith("data:image/")) {
        if (!map.has(v)) {
          const ext = v.startsWith("data:image/png") ? "png" : v.startsWith("data:image/webp") ? "webp" : "jpg";
          const path = "photos/" + new Date().toISOString().slice(0, 10) + "-" + C.uid() + C.uid() + "." + ext;
          map.set(v, path);
          images[path] = v;
        }
        return map.get(v);
      }
      return v;
    });
    return { copy, images, map };
  }

  async function save() {
    const btn = document.getElementById("saveBtn");
    btn.disabled = true;
    try {
      if (cfg.mode === "demo") {
        await C.saveContent(D);
        toast("Enregistré ✓");
      } else {
        document.getElementById("saveState").textContent = "Enregistrement…";
        const { copy, images, map } = extractPhotos();
        const r = await api("POST", "/save", { site: cfg.slug, content: copy, images, baseSha });
        baseSha = r.sha;
        // keep showing the uploaded photos while the site republishes
        map.forEach((path, dataUrl) => (imgCache[path] = dataUrl));
        D = copy;
        toast("Enregistré ✓ — le site sera à jour dans 1 à 2 minutes.");
      }
      dirty = false;
      document.getElementById("saveState").textContent = "Tout est enregistré";
      const pv = document.getElementById("pv");
      if (pv) setTimeout(() => (pv.src = pv.src), cfg.mode === "demo" ? 0 : 60000);
      if (cfg.mode !== "demo") { rememberOpen(); rerender(); }
    } catch (err) {
      btn.disabled = false;
      document.getElementById("saveState").textContent = "Modifications non enregistrées";
      if (err.status === 401) { toast(err.message, true); setTimeout(() => login(true), 1500); return; }
      const full = /quota/i.test(err.name + err.message);
      toast(full ? "Espace de démo plein : retirez quelques photos puis réessayez." : "Échec de l'enregistrement : " + err.message, true);
    }
  }
  addEventListener("beforeunload", (e) => {
    if (dirty) { e.preventDefault(); e.returnValue = ""; }
  });

  /* ---------- login ---------- */
  function login(expired) {
    app.innerHTML = `<div class="login"><form id="lf">${icon("shield-plus")}<h1>Espace médecin</h1>
      <p>${esc(C.t(D.cabinet.name, "fr"))}</p>
      ${cfg.mode === "demo"
        ? `<p class="demo-note">${icon("info")}<span>Démonstration : aucun mot de passe requis.</span></p>`
        : `${expired ? `<p class="demo-note">${icon("info")}<span>Votre session a expiré. Reconnectez-vous ; vos modifications non enregistrées sont conservées.</span></p>` : ""}
           <label class="f"><span>Identifiant</span><input id="us" required autocomplete="username" autocapitalize="none"></label>
           <label class="f"><span>Mot de passe</span><input type="password" id="pw" required autocomplete="current-password"></label>
           <p class="lerr" id="lerr"></p>`}
      <button class="b1" type="submit" id="lbtn">Entrer</button><a href="../">← Retour au site</a></form></div>`;
    C.refreshIcons();
    document.getElementById("lf").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (cfg.mode === "demo") return shell();
      const b = document.getElementById("lbtn");
      b.disabled = true;
      try {
        const r = await api("POST", "/login", { site: cfg.slug, user: document.getElementById("us").value, password: document.getElementById("pw").value });
        localStorage.setItem(TOKEN_KEY, r.token);
        if (expired) shell();
        else await openEditor();
      } catch (err) {
        document.getElementById("lerr").textContent = err.message;
        b.disabled = false;
      }
    });
  }
  function logout() {
    if (dirty && !confirm("Des modifications ne sont pas enregistrées. Se déconnecter quand même ?")) return;
    localStorage.removeItem(TOKEN_KEY);
    dirty = false;
    login();
  }
  /** api mode: load the latest content straight from the repository. */
  async function openEditor() {
    const r = await api("GET", "/content?site=" + encodeURIComponent(cfg.slug));
    D = normalize(r.content);
    baseSha = r.sha;
    shell();
  }

  function normalize(D) {
    D.meta = D.meta || {};
      D.hours = D.hours || [];
      for (let d = 0; d < 7; d++) if (!D.hours.find((h) => Number(h.d) === d)) D.hours.push({ d, closed: true });
      D.doctors = D.doctors || [];
      D.doctors.forEach((d) => { if (!d.id) d.id = "medecin-" + C.uid(); });
      D.posts = D.posts || [];
      D.posts.forEach((p) => { if (!p.id) p.id = "article-" + C.uid(); });
      if (D.meta && D.meta.blog === undefined) D.meta.blog = true;
      D.sections = D.sections || [];
      D.contact = D.contact || {};
      D.booking = D.booking || {};
      return D;
  }

  (async function () {
    try {
      // Public content first (cabinet name on the login screen; the demo edits this copy).
      D = normalize((await C.loadContent()).data);
      if (cfg.mode === "demo") return login();
      if (localStorage.getItem(TOKEN_KEY)) {
        try { return await openEditor(); } catch (e) { if (e.status !== 401 && e.status !== 403) throw e; localStorage.removeItem(TOKEN_KEY); }
      }
      login();
    } catch (e) {
      app.innerHTML = "<p style='padding:2rem'>Impossible de charger le contenu : " + esc(e.message) + "</p>";
    }
  })();
})();
