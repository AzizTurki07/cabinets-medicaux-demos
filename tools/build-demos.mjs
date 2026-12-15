// Generates the demo cabinets: demos/<slug>/{index.html, content.json, admin/index.html}
// Run:  node tools/build-demos.mjs
// All cabinets, doctors and numbers below are fictional.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// Put YOUR WhatsApp number here (216XXXXXXXX) so demo booking requests reach your phone.
const DEMO_WHATSAPP = "21694827584";

const b = (fr, en) => ({ fr, en });
const it = (icon, fr, en, tfr, ten) => ({ icon, title: b(fr, en), text: b(tfr, ten) });
const q = (qfr, qen, afr, aen) => ({ q: b(qfr, qen), a: b(afr, aen) });

// Hours: weekdays [o,c,o2,c2], saturday [o,c]
function hours(wk, sat, friday) {
  const out = [{ d: 0, closed: true }];
  for (let d = 1; d <= 5; d++) {
    const h = d === 5 && friday ? friday : wk;
    out.push({ d, o: h[0], c: h[1], o2: h[2] || "", c2: h[3] || "" });
  }
  out.push(sat ? { d: 6, o: sat[0], c: sat[1] } : { d: 6, closed: true });
  return out;
}

const cnamFaq = q(
  "Le cabinet est-il conventionné CNAM ?",
  "Is the practice approved by CNAM?",
  "Oui. Pensez à apporter votre carnet de soins CNAM et votre carte d'identité lors de la consultation.",
  "Yes. Please bring your CNAM care booklet and ID card to your appointment."
);
const docsFaq = q(
  "Que dois-je apporter à mon premier rendez-vous ?",
  "What should I bring to my first appointment?",
  "Votre carte d'identité, votre carnet CNAM ou attestation d'assurance, vos ordonnances en cours et vos derniers examens (analyses, radios).",
  "Your ID card, CNAM booklet or insurance certificate, current prescriptions and recent test results (lab work, X-rays)."
);
const practical = (extra = []) => ({
  id: "infos",
  type: "highlights",
  items: [
    it("shield-check", "Conventionné CNAM", "CNAM approved", "Tiers payant selon votre filière", "Direct billing depending on your plan"),
    it("languages", "Arabe · Français · Anglais", "Arabic · French · English", "Consultation dans votre langue", "Consultations in your language"),
    it("car", "Accès facile", "Easy access", "Stationnement à proximité", "Parking nearby"),
    ...extra,
  ],
});

const demos = [
  /* 1 ---------------------------------------------------------------- */
  {
    slug: "dentiste",
    meta: { theme: "clinique", primary: "#0e7c86", accent: "#f4a261", icon: "smile" },
    cabinet: {
      name: b("Cabinet Dentaire Dr. Ines Gharbi", "Dr. Ines Gharbi Dental Practice"),
      specialty: b("Chirurgien-dentiste", "Dental surgeon"),
      tagline: b("Des soins dentaires pour toute la famille, aux Berges du Lac", "Dental care for the whole family in Les Berges du Lac"),
      intro: b(
        "Soins conservateurs, prothèses, implants et orthodontie dans un cabinet moderne. Sur rendez-vous, du lundi au samedi.",
        "Fillings, crowns, implants and orthodontics in a modern practice. By appointment, Monday to Saturday."
      ),
      city: "Tunis — Lac 2",
    },
    doctors: [
      {
        name: "Dr. Ines Gharbi",
        role: b("Chirurgien-dentiste", "Dental surgeon"),
        bio: b(
          "Diplômée de la Faculté de Médecine Dentaire de Monastir, le Dr. Gharbi exerce depuis 2012. Elle accorde une attention particulière à l'explication de chaque étape du traitement.",
          "A graduate of the Faculty of Dental Medicine of Monastir, Dr. Gharbi has practised since 2012. She takes time to explain every step of your treatment."
        ),
        photo: "",
        items: [
          b("Docteur en médecine dentaire — Monastir", "Doctor of Dental Medicine — Monastir"),
          b("Diplôme universitaire d'implantologie", "University diploma in implantology"),
          b("Formation continue en orthodontie invisible", "Continuing education in clear aligners"),
        ],
      },
    ],
    sections: [
      practical([it("credit-card", "Paiement facilité", "Flexible payment", "Échelonnement possible pour les prothèses", "Instalments possible for prosthetics")]),
      {
        id: "soins", type: "services",
        title: b("Nos soins", "Our treatments"),
        intro: b("Un plan de traitement clair est remis avant chaque soin important.", "A clear treatment plan is provided before any major treatment."),
        items: [
          it("smile", "Soins & détartrage", "Check-ups & cleaning", "Caries, détartrage, polissage et prévention.", "Fillings, scaling, polishing and prevention."),
          it("scan-face", "Implants dentaires", "Dental implants", "Remplacement des dents absentes, du bilan à la couronne.", "Replacing missing teeth, from assessment to crown."),
          it("sparkles", "Esthétique", "Cosmetic dentistry", "Blanchiment, facettes et couronnes céramiques.", "Whitening, veneers and ceramic crowns."),
          it("baby", "Pédodontie", "Children's dentistry", "Premiers soins des enfants, en douceur.", "Gentle first dental care for children."),
          it("scan", "Radiologie numérique", "Digital X-ray", "Radios panoramiques sur place, faible irradiation.", "On-site panoramic X-rays with low exposure."),
          it("syringe", "Endodontie", "Root canals", "Traitement des canaux pour conserver la dent.", "Root canal treatment to save the tooth."),
        ],
      },
      { id: "medecin", type: "team", title: b("Votre dentiste", "Your dentist") },
      {
        id: "cabinet", type: "about",
        title: b("Un cabinet pensé pour votre confort", "A practice designed for your comfort"),
        text: b(
          "Le cabinet est équipé d'un fauteuil de dernière génération, d'une radiologie numérique et d'une salle de stérilisation conforme aux normes.\n\nNous prenons le temps de vous accueillir, de vous écouter et de vous expliquer votre traitement avant de commencer.",
          "The practice has modern equipment, digital radiography and a sterilisation room that meets current standards.\n\nWe take the time to welcome you, listen and explain your treatment before we begin."
        ),
        image: "",
      },
      {
        id: "photos", type: "gallery", title: b("Le cabinet en images", "Inside the practice"),
        images: [
          { src: "", caption: b("Salle d'attente", "Waiting room") },
          { src: "", caption: b("Salle de soins", "Treatment room") },
          { src: "", caption: b("Stérilisation", "Sterilisation") },
        ],
      },
      {
        id: "faq", type: "faq", title: b("Questions fréquentes", "Frequently asked questions"),
        items: [
          cnamFaq,
          q("Prenez-vous les urgences dentaires ?", "Do you see dental emergencies?", "Oui, appelez le cabinet le matin : nous réservons des créneaux chaque jour pour les douleurs aiguës.", "Yes, call the practice in the morning: we keep slots every day for acute pain."),
          q("À partir de quel âge amener mon enfant ?", "When should my child first see a dentist?", "Une première visite est conseillée vers 3 ans, ou plus tôt en cas de douleur ou de tache sur une dent.", "A first visit is recommended around age 3, or earlier if there is pain or a stain on a tooth."),
        ],
      },
    ],
    hours: hours(["09:00", "13:00", "15:00", "19:00"], ["09:00", "14:00"]),
    contact: {
      phone: "+216 71 000 101", whatsapp: DEMO_WHATSAPP, email: "contact@dentiste-demo.tn",
      address: b("Immeuble Les Jardins, 2e étage, Les Berges du Lac 2, 1053 Tunis", "Les Jardins building, 2nd floor, Les Berges du Lac 2, 1053 Tunis"),
      mapQuery: "Les Berges du Lac 2, Tunis", cnam: true,
      note: b("Sur rendez-vous uniquement. Fermé les jours fériés.", "By appointment only. Closed on public holidays."),
    },
    booking: { form: true, whatsapp: true, medtn: "https://www.med.tn/", dabadoc: "" },
  },

  /* 2 ---------------------------------------------------------------- */
  {
    slug: "generaliste",
    meta: { theme: "chaleur", primary: "#b4532a", accent: "#e9b872", icon: "stethoscope" },
    cabinet: {
      name: b("Cabinet Dr. Karim Ben Salah", "Dr. Karim Ben Salah's Practice"),
      specialty: b("Médecine générale", "General practice"),
      tagline: b("Votre médecin de famille à Sousse", "Your family doctor in Sousse"),
      intro: b(
        "Consultations pour adultes et enfants, suivi des maladies chroniques, certificats et vaccinations. Visites à domicile sur demande.",
        "Consultations for adults and children, chronic disease follow-up, certificates and vaccinations. Home visits on request."
      ),
      city: "Sousse",
    },
    doctors: [
      {
        name: "Dr. Karim Ben Salah",
        role: b("Médecin généraliste", "General practitioner"),
        bio: b(
          "Médecin de famille installé à Sousse depuis 2009. Il assure le suivi de plusieurs générations de patients du quartier.",
          "Family doctor in Sousse since 2009, caring for several generations of patients in the neighbourhood."
        ),
        photo: "",
        items: [
          b("Faculté de Médecine Ibn El Jazzar de Sousse", "Ibn El Jazzar Faculty of Medicine, Sousse"),
          b("Diplôme de médecine du sport", "Diploma in sports medicine"),
          b("Diplôme d'échographie générale", "Diploma in general ultrasound"),
        ],
      },
    ],
    sections: [
      {
        id: "consultations", type: "services",
        title: b("Consultations", "Consultations"),
        intro: b("Une prise en charge globale, de la prévention au suivi.", "Comprehensive care, from prevention to follow-up."),
        items: [
          it("stethoscope", "Consultation générale", "General consultation", "Adultes, enfants et personnes âgées.", "Adults, children and older people."),
          it("heart-pulse", "Maladies chroniques", "Chronic conditions", "Suivi du diabète, de la tension et du cholestérol.", "Diabetes, blood pressure and cholesterol follow-up."),
          it("syringe", "Vaccinations", "Vaccinations", "Calendrier vaccinal, vaccins de voyage et grippe.", "Routine schedule, travel and flu vaccines."),
          it("clipboard-list", "Certificats médicaux", "Medical certificates", "Sport, aptitude, scolarité et permis de conduire.", "Sport, fitness for work, school and driving licence."),
          it("monitor", "Échographie", "Ultrasound", "Échographie abdominale réalisée au cabinet.", "Abdominal ultrasound performed on site."),
          it("house", "Visites à domicile", "Home visits", "Pour les patients qui ne peuvent pas se déplacer.", "For patients unable to travel."),
        ],
      },
      { id: "medecin", type: "team", title: b("Votre médecin", "Your doctor") },
      {
        id: "faq", type: "faq", title: b("Questions fréquentes", "Frequently asked questions"),
        items: [
          cnamFaq,
          q("Faut-il prendre rendez-vous ?", "Do I need an appointment?", "Les consultations se font de préférence sur rendez-vous. Le matin, quelques créneaux restent libres pour les cas urgents.", "Consultations are preferably by appointment. A few morning slots stay free for urgent cases."),
          q("Faites-vous des visites à domicile ?", "Do you make home visits?", "Oui, à Sousse et ses environs, l'après-midi. Appelez le cabinet avant 12 h.", "Yes, in Sousse and nearby areas, in the afternoon. Call the practice before noon."),
          docsFaq,
        ],
      },
    ],
    hours: hours(["08:30", "13:00", "15:00", "19:00"], ["08:30", "13:00"], ["08:30", "12:30", "15:00", "19:00"]),
    contact: {
      phone: "+216 73 000 202", whatsapp: DEMO_WHATSAPP, email: "",
      address: b("Avenue Léopold Senghor, Résidence El Yasmine, 4000 Sousse", "Avenue Léopold Senghor, El Yasmine residence, 4000 Sousse"),
      mapQuery: "Avenue Léopold Senghor, Sousse", cnam: true,
      note: b("Le vendredi, pause prolongée pour la prière.", "On Fridays, longer midday break for prayer."),
    },
    booking: { form: true, whatsapp: true, medtn: "", dabadoc: "" },
  },

  /* 3 ---------------------------------------------------------------- */
  {
    slug: "pediatre",
    meta: { theme: "doux", primary: "#3b82f6", accent: "#fb7185", icon: "baby" },
    cabinet: {
      name: b("Cabinet de Pédiatrie Dr. Leila Mansour", "Dr. Leila Mansour Paediatrics"),
      specialty: b("Pédiatre", "Paediatrician"),
      tagline: b("Prendre soin de vos enfants, de la naissance à l'adolescence", "Caring for your children, from birth to adolescence"),
      intro: b(
        "Suivi du nourrisson, vaccinations, croissance et maladies de l'enfant, dans un cabinet accueillant pour les petits.",
        "Newborn follow-up, vaccinations, growth and childhood illnesses, in a child-friendly practice."
      ),
      city: "Ariana — Ennasr",
    },
    doctors: [
      {
        name: "Dr. Leila Mansour",
        role: b("Pédiatre", "Paediatrician"),
        bio: b(
          "Ancienne assistante hospitalo-universitaire en pédiatrie, le Dr. Mansour accompagne les familles d'Ennasr depuis 2015.",
          "A former university hospital paediatrics assistant, Dr. Mansour has cared for families in Ennasr since 2015."
        ),
        photo: "",
        items: [
          b("Spécialiste en pédiatrie — Faculté de Médecine de Tunis", "Paediatrics specialist — Faculty of Medicine of Tunis"),
          b("Diplôme de néonatologie", "Diploma in neonatology"),
          b("Consultante en allaitement", "Breastfeeding consultant"),
        ],
      },
    ],
    sections: [
      {
        id: "soins", type: "services", title: b("Consultations", "Consultations"),
        items: [
          it("baby", "Suivi du nourrisson", "Baby check-ups", "Croissance, alimentation, sommeil et développement.", "Growth, feeding, sleep and development."),
          it("syringe", "Vaccinations", "Vaccinations", "Calendrier national et vaccins complémentaires.", "National schedule and additional vaccines."),
          it("thermometer", "Consultations de maladie", "Sick visits", "Fièvre, toux, otites, gastro-entérites…", "Fever, cough, ear infections, stomach bugs…"),
          it("wind", "Asthme & allergies", "Asthma & allergies", "Bilan et suivi de l'enfant asthmatique.", "Assessment and follow-up of asthmatic children."),
          it("footprints", "Développement", "Development", "Repérage précoce des troubles du développement.", "Early detection of developmental delays."),
          it("clipboard-list", "Certificats", "Certificates", "Crèche, école, sport et colonies.", "Nursery, school, sports and camps."),
        ],
      },
      { id: "medecin", type: "team", title: b("Votre pédiatre", "Your paediatrician") },
      {
        id: "cabinet", type: "about", title: b("Un cabinet pensé pour les enfants", "A practice designed for children"),
        text: b(
          "Coin jeux, table à langer et salle d'attente séparée pour les enfants malades : tout est prévu pour que la visite se passe bien.\n\nLes nourrissons de moins de 3 mois sont reçus en priorité.",
          "Play corner, changing table and a separate waiting area for sick children: everything is set up for a calm visit.\n\nBabies under 3 months are seen first."
        ),
        image: "",
      },
      {
        id: "faq", type: "faq", title: b("Questions des parents", "Parents' questions"),
        items: [
          q("Mon bébé a de la fièvre, que faire ?", "My baby has a fever, what should I do?", "Avant 3 mois, toute fièvre (38 °C ou plus) nécessite une consultation le jour même : appelez le cabinet. En cas de difficulté à respirer ou de somnolence inhabituelle, appelez le 190.", "Under 3 months, any fever (38 °C or more) needs a same-day visit: call the practice. If your baby struggles to breathe or is unusually drowsy, call 190."),
          q("Où trouver le calendrier vaccinal ?", "Where can I find the vaccination schedule?", "Apportez le carnet de santé de votre enfant à chaque visite ; nous le mettons à jour et vous indiquons le prochain rappel.", "Bring your child's health booklet to every visit; we update it and tell you when the next booster is due."),
          cnamFaq,
        ],
      },
    ],
    hours: hours(["09:00", "13:00", "16:00", "19:30"], ["09:00", "13:00"]),
    contact: {
      phone: "+216 70 000 303", whatsapp: DEMO_WHATSAPP, email: "rdv@pediatre-demo.tn",
      address: b("Rue Hédi Nouira, Immeuble Rayhane, Ennasr 2, 2037 Ariana", "Rue Hédi Nouira, Rayhane building, Ennasr 2, 2037 Ariana"),
      mapQuery: "Ennasr 2, Ariana", cnam: true,
      note: b("Urgences pédiatriques : appelez avant de venir.", "Paediatric emergencies: please call before coming."),
    },
    booking: { form: true, whatsapp: true, medtn: "https://www.med.tn/", dabadoc: "" },
  },

  /* 4 ---------------------------------------------------------------- */
  {
    slug: "gynecologue",
    meta: { theme: "elegance", primary: "#4a1f3d", accent: "#d4af7a", icon: "flower-2" },
    cabinet: {
      name: b("Dr. Sonia Trabelsi", "Dr. Sonia Trabelsi"),
      specialty: b("Gynécologue-obstétricienne", "Obstetrician-gynaecologist"),
      tagline: b("Suivi gynécologique et accompagnement de la grossesse", "Gynaecological care and pregnancy follow-up"),
      intro: b(
        "Un cabinet à El Menzah dédié à la santé des femmes à chaque étape de la vie : suivi, contraception, grossesse et ménopause.",
        "A practice in El Menzah dedicated to women's health at every stage of life: check-ups, contraception, pregnancy and menopause."
      ),
      city: "Tunis — El Menzah",
    },
    doctors: [
      {
        name: "Dr. Sonia Trabelsi",
        role: b("Gynécologue-obstétricienne", "Obstetrician-gynaecologist"),
        bio: b(
          "Ancienne interne des hôpitaux de Tunis, le Dr. Trabelsi a exercé au service de gynécologie de l'hôpital Charles Nicolle avant de s'installer en libéral.",
          "A former Tunis hospital resident, Dr. Trabelsi worked in the gynaecology department of Charles Nicolle Hospital before opening her private practice."
        ),
        photo: "",
        items: [
          b("Spécialiste en gynécologie-obstétrique", "Specialist in obstetrics and gynaecology"),
          b("Diplôme d'échographie obstétricale", "Diploma in obstetric ultrasound"),
          b("Diplôme de colposcopie", "Diploma in colposcopy"),
        ],
      },
    ],
    sections: [
      {
        id: "soins", type: "services", title: b("Consultations", "Consultations"),
        items: [
          it("flower-2", "Suivi gynécologique", "Gynaecological check-ups", "Examen annuel, frottis et dépistage.", "Annual exam, smear test and screening."),
          it("heart", "Suivi de grossesse", "Pregnancy care", "Consultations mensuelles et préparation à l'accouchement.", "Monthly visits and birth preparation."),
          it("monitor", "Échographie", "Ultrasound", "Échographies obstétricales et pelviennes au cabinet.", "Obstetric and pelvic ultrasound on site."),
          it("shield-check", "Contraception", "Contraception", "Conseil et pose de stérilet ou d'implant.", "Advice and IUD or implant fitting."),
          it("sun", "Ménopause", "Menopause", "Accompagnement et traitement des symptômes.", "Support and treatment of symptoms."),
          it("users", "Fertilité", "Fertility", "Premier bilan d'infertilité du couple.", "Initial fertility assessment for couples."),
        ],
      },
      { id: "medecin", type: "team", title: b("Votre gynécologue", "Your gynaecologist") },
      {
        id: "approche", type: "text", title: b("Notre approche", "Our approach"),
        text: b(
          "Chaque consultation se déroule dans le respect de votre intimité et de votre rythme. Vous pouvez venir accompagnée de la personne de votre choix.\n\nLes résultats d'examens vous sont expliqués et remis lors d'une consultation dédiée.",
          "Every consultation respects your privacy and your pace. You are welcome to bring someone with you.\n\nTest results are explained and given to you during a dedicated consultation."
        ),
      },
      {
        id: "faq", type: "faq", title: b("Questions fréquentes", "Frequently asked questions"),
        items: [
          q("Quand faire mon premier frottis ?", "When should I have my first smear test?", "Le dépistage est généralement conseillé à partir de 25 ans, puis à un rythme que nous définirons ensemble.", "Screening is generally recommended from age 25, then at intervals we will agree together."),
          q("Accouchez-vous en clinique ?", "Do you deliver in a clinic?", "Oui, les accouchements ont lieu dans des cliniques partenaires à Tunis. Nous en parlons dès le 2e trimestre.", "Yes, deliveries take place in partner clinics in Tunis. We discuss this from the second trimester."),
          cnamFaq,
        ],
      },
    ],
    hours: hours(["09:30", "13:00", "15:00", "19:00"], ["09:30", "13:30"]),
    contact: {
      phone: "+216 71 000 404", whatsapp: DEMO_WHATSAPP, email: "cabinet@gyneco-demo.tn",
      address: b("Avenue Charles Nicolle, Centre Médical El Menzah, 1er étage, 1004 Tunis", "Avenue Charles Nicolle, El Menzah Medical Centre, 1st floor, 1004 Tunis"),
      mapQuery: "El Menzah 1, Tunis", cnam: true,
    },
    booking: { form: true, whatsapp: true, medtn: "https://www.med.tn/", dabadoc: "https://www.dabadoc.com/tn/" },
  },

  /* 5 ---------------------------------------------------------------- */
  {
    slug: "dermatologue",
    meta: { theme: "elegance", primary: "#1f4d45", accent: "#d9b48f", icon: "sparkles" },
    cabinet: {
      name: b("Dr. Yasmine Chebbi", "Dr. Yasmine Chebbi"),
      specialty: b("Dermatologue", "Dermatologist"),
      tagline: b("Dermatologie médicale et esthétique à La Marsa", "Medical and aesthetic dermatology in La Marsa"),
      intro: b(
        "Diagnostic et traitement des maladies de la peau, des cheveux et des ongles. Dépistage des grains de beauté.",
        "Diagnosis and treatment of skin, hair and nail conditions. Mole screening."
      ),
      city: "La Marsa",
    },
    doctors: [
      {
        name: "Dr. Yasmine Chebbi",
        role: b("Dermatologue-vénérologue", "Dermatologist-venereologist"),
        bio: b(
          "Formée à Tunis et à Paris, le Dr. Chebbi consacre une partie de son activité au dépistage des cancers de la peau.",
          "Trained in Tunis and Paris, Dr. Chebbi dedicates part of her work to skin cancer screening."
        ),
        photo: "",
        items: [
          b("Spécialiste en dermatologie — Faculté de Médecine de Tunis", "Dermatology specialist — Faculty of Medicine of Tunis"),
          b("Diplôme de dermoscopie", "Diploma in dermoscopy"),
          b("Diplôme de lasers en dermatologie", "Diploma in dermatological lasers"),
        ],
      },
    ],
    sections: [
      {
        id: "soins", type: "services", title: b("Domaines de soins", "Areas of care"),
        items: [
          it("droplet", "Acné & rosacée", "Acne & rosacea", "Traitement adapté à chaque type de peau.", "Treatment tailored to each skin type."),
          it("scan", "Dépistage des grains de beauté", "Mole screening", "Examen complet au dermatoscope.", "Full examination with a dermatoscope."),
          it("hand-heart", "Eczéma & psoriasis", "Eczema & psoriasis", "Prise en charge des maladies chroniques de la peau.", "Care for chronic skin conditions."),
          it("sparkles", "Dermatologie esthétique", "Aesthetic dermatology", "Taches, cicatrices et soins du visage.", "Pigmentation, scars and facial care."),
          it("leaf", "Cheveux & ongles", "Hair & nails", "Chute de cheveux, infections des ongles.", "Hair loss, nail infections."),
          it("sun", "Peau & soleil", "Sun & skin", "Conseils de photoprotection et suivi.", "Sun protection advice and follow-up."),
        ],
      },
      { id: "medecin", type: "team", title: b("Votre dermatologue", "Your dermatologist") },
      {
        id: "photos", type: "gallery", title: b("Le cabinet", "The practice"),
        images: [
          { src: "", caption: b("Accueil", "Reception") },
          { src: "", caption: b("Salle de consultation", "Consultation room") },
          { src: "", caption: b("Salle de soins", "Treatment room") },
        ],
      },
      {
        id: "faq", type: "faq", title: b("Questions fréquentes", "Frequently asked questions"),
        items: [
          q("À quelle fréquence faire contrôler mes grains de beauté ?", "How often should my moles be checked?", "Une fois par an en général, et sans attendre si un grain de beauté change de taille, de forme ou de couleur.", "Usually once a year, and straight away if a mole changes size, shape or colour."),
          q("Dois-je venir maquillée ?", "Can I wear make-up to my appointment?", "Pour un examen du visage, venez de préférence sans maquillage.", "For a facial examination, please come without make-up if possible."),
          cnamFaq,
        ],
      },
    ],
    hours: hours(["09:00", "13:00", "14:30", "18:30"], null),
    contact: {
      phone: "+216 71 000 505", whatsapp: DEMO_WHATSAPP, email: "",
      address: b("Rue du Maroc, Immeuble Sidi Abdelaziz, 2070 La Marsa", "Rue du Maroc, Sidi Abdelaziz building, 2070 La Marsa"),
      mapQuery: "La Marsa, Tunisie", cnam: false,
    },
    booking: { form: true, whatsapp: true, medtn: "", dabadoc: "https://www.dabadoc.com/tn/" },
  },

  /* 6 ---------------------------------------------------------------- */
  {
    slug: "ophtalmologue",
    meta: { theme: "clinique", primary: "#1d4ed8", accent: "#22d3ee", icon: "eye" },
    cabinet: {
      name: b("Centre d'Ophtalmologie Dr. Mehdi Kammoun", "Dr. Mehdi Kammoun Eye Centre"),
      specialty: b("Ophtalmologiste", "Ophthalmologist"),
      tagline: b("Examens de la vue et suivi ophtalmologique à Sfax", "Eye exams and ophthalmology care in Sfax"),
      intro: b(
        "Bilan visuel complet, dépistage du glaucome et de la rétinopathie diabétique, suivi des enfants et chirurgie de la cataracte.",
        "Full eye exams, glaucoma and diabetic retinopathy screening, children's eye care and cataract surgery."
      ),
      city: "Sfax",
    },
    doctors: [
      {
        name: "Dr. Mehdi Kammoun",
        role: b("Ophtalmologiste", "Ophthalmologist"),
        bio: b(
          "Ancien assistant au CHU Habib Bourguiba de Sfax, le Dr. Kammoun opère la cataracte en clinique et assure le suivi au cabinet.",
          "A former assistant at Habib Bourguiba University Hospital in Sfax, Dr. Kammoun performs cataract surgery in clinic and follow-up at the practice."
        ),
        photo: "",
        items: [
          b("Spécialiste en ophtalmologie — Faculté de Médecine de Sfax", "Ophthalmology specialist — Faculty of Medicine of Sfax"),
          b("Diplôme de chirurgie de la cataracte", "Diploma in cataract surgery"),
          b("Diplôme de rétine médicale", "Diploma in medical retina"),
        ],
      },
    ],
    sections: [
      practical([it("monitor", "Équipement complet", "Full equipment", "OCT, champ visuel, topographie", "OCT, visual field, topography")]),
      {
        id: "soins", type: "services", title: b("Examens & soins", "Exams & care"),
        items: [
          it("glasses", "Bilan de la vue", "Eye test", "Mesure de la vue et prescription de lunettes ou lentilles.", "Vision test and prescription for glasses or contact lenses."),
          it("eye", "Glaucome", "Glaucoma", "Mesure de la pression oculaire et champ visuel.", "Eye pressure measurement and visual field test."),
          it("droplet", "Rétinopathie diabétique", "Diabetic retinopathy", "Fond d'œil et OCT pour les patients diabétiques.", "Fundus exam and OCT for diabetic patients."),
          it("scan-face", "Cataracte", "Cataract", "Bilan préopératoire, chirurgie et suivi.", "Pre-op assessment, surgery and follow-up."),
          it("baby", "Ophtalmologie de l'enfant", "Children's eye care", "Dépistage du strabisme et des troubles de la vue.", "Screening for squint and vision problems."),
          it("monitor", "Écrans & fatigue visuelle", "Screens & eye strain", "Conseils et traitement de la sécheresse oculaire.", "Advice and treatment for dry eyes."),
        ],
      },
      { id: "medecin", type: "team", title: b("Votre ophtalmologiste", "Your ophthalmologist") },
      {
        id: "faq", type: "faq", title: b("Questions fréquentes", "Frequently asked questions"),
        items: [
          q("Puis-je conduire après la consultation ?", "Can I drive after my appointment?", "Si un fond d'œil est prévu, des gouttes dilatent la pupille pendant quelques heures : venez accompagné.", "If a fundus exam is planned, drops will dilate your pupils for a few hours: please come with someone."),
          q("Faut-il apporter mes lunettes ?", "Should I bring my glasses?", "Oui, apportez vos lunettes et lentilles actuelles ainsi que vos anciennes ordonnances.", "Yes, bring your current glasses and lenses as well as previous prescriptions."),
          cnamFaq,
        ],
      },
    ],
    hours: hours(["08:30", "13:00", "14:30", "18:30"], ["08:30", "13:00"]),
    contact: {
      phone: "+216 74 000 606", whatsapp: DEMO_WHATSAPP, email: "contact@ophtalmo-demo.tn",
      address: b("Route de Tunis km 1, Immeuble Ennour, 3000 Sfax", "Route de Tunis km 1, Ennour building, 3000 Sfax"),
      mapQuery: "Route de Tunis, Sfax", cnam: true,
    },
    booking: { form: true, whatsapp: true, medtn: "https://www.med.tn/", dabadoc: "" },
  },

  /* 7 ---------------------------------------------------------------- */
  {
    slug: "cardiologue",
    meta: { theme: "chaleur", primary: "#a31d36", accent: "#f2a65a", icon: "heart-pulse" },
    cabinet: {
      name: b("Cabinet de Cardiologie Dr. Nabil Jaziri", "Dr. Nabil Jaziri Cardiology"),
      specialty: b("Cardiologue", "Cardiologist"),
      tagline: b("Le suivi de votre cœur, près de chez vous à Nabeul", "Heart care close to home in Nabeul"),
      intro: b(
        "Consultations, électrocardiogramme, échographie cardiaque, Holter et épreuve d'effort au cabinet.",
        "Consultations, ECG, echocardiography, Holter monitoring and stress tests at the practice."
      ),
      city: "Nabeul",
    },
    doctors: [
      {
        name: "Dr. Nabil Jaziri",
        role: b("Cardiologue", "Cardiologist"),
        bio: b(
          "Le Dr. Jaziri a exercé dix ans au service de cardiologie de l'hôpital de Nabeul avant d'ouvrir son cabinet en 2016.",
          "Dr. Jaziri worked for ten years in the cardiology department of Nabeul hospital before opening his practice in 2016."
        ),
        photo: "",
        items: [
          b("Spécialiste en cardiologie — Faculté de Médecine de Tunis", "Cardiology specialist — Faculty of Medicine of Tunis"),
          b("Diplôme d'échocardiographie", "Diploma in echocardiography"),
          b("Diplôme de rythmologie", "Diploma in cardiac rhythm disorders"),
        ],
      },
    ],
    sections: [
      {
        id: "examens", type: "services", title: b("Consultations & examens", "Consultations & tests"),
        items: [
          it("heart-pulse", "Électrocardiogramme", "ECG", "Réalisé et interprété pendant la consultation.", "Performed and read during the consultation."),
          it("monitor", "Échographie cardiaque", "Echocardiography", "Étude du muscle et des valves du cœur.", "Assessment of heart muscle and valves."),
          it("activity", "Holter ECG & tensionnel", "Holter & BP monitoring", "Enregistrement sur 24 heures.", "24-hour recording."),
          it("dumbbell", "Épreuve d'effort", "Stress test", "Sur vélo, sous surveillance médicale.", "On a bike, under medical supervision."),
          it("heart", "Hypertension", "High blood pressure", "Diagnostic et ajustement du traitement.", "Diagnosis and treatment adjustment."),
          it("clipboard-list", "Bilan préopératoire", "Pre-operative check", "Avis cardiologique avant une chirurgie.", "Cardiology opinion before surgery."),
        ],
      },
      { id: "medecin", type: "team", title: b("Votre cardiologue", "Your cardiologist") },
      {
        id: "cabinet", type: "about", title: b("Le cabinet", "The practice"),
        text: b(
          "Le cabinet se trouve au rez-de-chaussée, accessible aux personnes à mobilité réduite. Les comptes rendus d'examens vous sont remis le jour même.",
          "The practice is on the ground floor and accessible to people with reduced mobility. Test reports are handed to you the same day."
        ),
        image: "",
      },
      {
        id: "faq", type: "faq", title: b("Questions fréquentes", "Frequently asked questions"),
        items: [
          q("Comment me préparer à une épreuve d'effort ?", "How do I prepare for a stress test?", "Venez en tenue de sport avec des chaussures confortables, après un repas léger, avec vos médicaments et vos anciens examens.", "Wear sportswear and comfortable shoes, eat a light meal, and bring your medication and previous test results."),
          docsFaq,
          cnamFaq,
        ],
      },
    ],
    hours: hours(["08:30", "13:00", "15:00", "18:30"], ["08:30", "12:30"]),
    contact: {
      phone: "+216 72 000 707", whatsapp: DEMO_WHATSAPP, email: "",
      address: b("Avenue Habib Bourguiba, face à la municipalité, 8000 Nabeul", "Avenue Habib Bourguiba, opposite the town hall, 8000 Nabeul"),
      mapQuery: "Avenue Habib Bourguiba, Nabeul", cnam: true,
      note: b("Douleur thoracique intense : appelez immédiatement le 190.", "Severe chest pain: call 190 immediately."),
    },
    booking: { form: true, whatsapp: true, medtn: "https://www.med.tn/", dabadoc: "" },
  },

  /* 8 ---------------------------------------------------------------- */
  {
    slug: "kinesitherapeute",
    meta: { theme: "doux", primary: "#0d9488", accent: "#f59e0b", icon: "person-standing" },
    cabinet: {
      name: b("Cabinet de Kinésithérapie Amine Zouari", "Amine Zouari Physiotherapy"),
      specialty: b("Kinésithérapeute", "Physiotherapist"),
      tagline: b("Rééducation et remise en mouvement à Monastir", "Rehabilitation and getting you moving again in Monastir"),
      intro: b(
        "Rééducation après blessure ou opération, douleurs du dos, kinésithérapie du sport et rééducation respiratoire.",
        "Rehabilitation after injury or surgery, back pain, sports physiotherapy and respiratory therapy."
      ),
      city: "Monastir",
    },
    doctors: [
      {
        name: "Amine Zouari",
        role: b("Masseur-kinésithérapeute", "Physiotherapist"),
        bio: b(
          "Diplômé de l'École Supérieure des Sciences et Techniques de la Santé de Monastir, Amine Zouari a suivi plusieurs clubs sportifs de la région.",
          "A graduate of the Higher School of Health Sciences and Techniques of Monastir, Amine Zouari has worked with several local sports clubs."
        ),
        photo: "",
        items: [
          b("Diplôme de kinésithérapie — ESSTS Monastir", "Physiotherapy degree — ESSTS Monastir"),
          b("Thérapie manuelle", "Manual therapy"),
          b("Kinésithérapie du sport", "Sports physiotherapy"),
        ],
      },
    ],
    sections: [
      {
        id: "soins", type: "services", title: b("Nos prises en charge", "What we treat"),
        intro: b("Les séances se font sur prescription médicale.", "Sessions require a doctor's prescription."),
        items: [
          it("bone", "Rééducation orthopédique", "Orthopaedic rehab", "Après fracture, entorse ou prothèse.", "After a fracture, sprain or joint replacement."),
          it("person-standing", "Dos & cou", "Back & neck", "Lombalgies, sciatiques, cervicalgies.", "Low back pain, sciatica, neck pain."),
          it("dumbbell", "Kiné du sport", "Sports physio", "Blessures musculaires et reprise sportive.", "Muscle injuries and return to sport."),
          it("wind", "Kiné respiratoire", "Respiratory physio", "Bronchiolite du nourrisson, BPCO.", "Infant bronchiolitis, COPD."),
          it("brain", "Rééducation neurologique", "Neuro rehab", "Après AVC, maladie de Parkinson.", "After stroke, Parkinson's disease."),
          it("house", "Soins à domicile", "Home sessions", "Pour les patients peu mobiles.", "For patients with limited mobility."),
        ],
      },
      { id: "equipe", type: "team", title: b("Votre kinésithérapeute", "Your physiotherapist") },
      {
        id: "photos", type: "gallery", title: b("Le cabinet", "The practice"),
        images: [
          { src: "", caption: b("Plateau de rééducation", "Rehab area") },
          { src: "", caption: b("Salle de soins", "Treatment room") },
          { src: "", caption: b("Accueil", "Reception") },
          { src: "", caption: b("Matériel", "Equipment") },
        ],
      },
      {
        id: "faq", type: "faq", title: b("Questions fréquentes", "Frequently asked questions"),
        items: [
          q("Ai-je besoin d'une ordonnance ?", "Do I need a prescription?", "Oui, une prescription médicale est nécessaire pour commencer les séances et pour le remboursement.", "Yes, a medical prescription is required to start sessions and for reimbursement."),
          q("Combien de temps dure une séance ?", "How long is a session?", "Environ 45 minutes. Prévoyez une tenue confortable.", "About 45 minutes. Please wear comfortable clothing."),
          cnamFaq,
        ],
      },
    ],
    hours: hours(["08:00", "13:00", "14:00", "19:00"], ["08:00", "13:00"]),
    contact: {
      phone: "+216 73 000 808", whatsapp: DEMO_WHATSAPP, email: "",
      address: b("Avenue de la République, Résidence Dar El Ain, 5000 Monastir", "Avenue de la République, Dar El Ain residence, 5000 Monastir"),
      mapQuery: "Avenue de la République, Monastir", cnam: true,
    },
    booking: { form: true, whatsapp: true, medtn: "", dabadoc: "" },
  },

  /* 9 ---------------------------------------------------------------- */
  {
    slug: "psychiatre",
    meta: { theme: "chaleur", primary: "#4d6b53", accent: "#c9a66b", icon: "brain" },
    cabinet: {
      name: b("Cabinet Dr. Rim Haddad", "Dr. Rim Haddad's Practice"),
      specialty: b("Psychiatre", "Psychiatrist"),
      tagline: b("Un espace d'écoute et de soins à Bizerte", "A place to be heard and cared for in Bizerte"),
      intro: b(
        "Consultations pour adultes et adolescents : anxiété, dépression, troubles du sommeil, addictions. Dans la confidentialité.",
        "Consultations for adults and teenagers: anxiety, depression, sleep problems, addiction. In complete confidentiality."
      ),
      city: "Bizerte",
    },
    doctors: [
      {
        name: "Dr. Rim Haddad",
        role: b("Psychiatre", "Psychiatrist"),
        bio: b(
          "Le Dr. Haddad a exercé à l'hôpital Razi avant de s'installer à Bizerte. Elle associe suivi médical et psychothérapie.",
          "Dr. Haddad worked at Razi Hospital before settling in Bizerte. She combines medical follow-up with psychotherapy."
        ),
        photo: "",
        items: [
          b("Spécialiste en psychiatrie — Faculté de Médecine de Tunis", "Psychiatry specialist — Faculty of Medicine of Tunis"),
          b("Formation en thérapies cognitives et comportementales", "Training in cognitive behavioural therapy"),
          b("Diplôme d'addictologie", "Diploma in addiction medicine"),
        ],
      },
    ],
    sections: [
      {
        id: "soins", type: "services", title: b("Accompagnement", "Support"),
        items: [
          it("brain", "Anxiété & stress", "Anxiety & stress", "Crises d'angoisse, phobies, épuisement.", "Panic attacks, phobias, burnout."),
          it("sun", "Dépression", "Depression", "Évaluation, traitement et suivi.", "Assessment, treatment and follow-up."),
          it("clock", "Troubles du sommeil", "Sleep problems", "Insomnie et rythmes perturbés.", "Insomnia and disrupted sleep patterns."),
          it("users", "Adolescents", "Teenagers", "Consultations dédiées, avec ou sans les parents.", "Dedicated consultations, with or without parents."),
          it("hand-heart", "Addictions", "Addiction", "Tabac, alcool et autres dépendances.", "Tobacco, alcohol and other dependencies."),
          it("message-circle", "Psychothérapie", "Psychotherapy", "Séances de TCC individuelles.", "Individual CBT sessions."),
        ],
      },
      { id: "medecin", type: "team", title: b("Votre psychiatre", "Your psychiatrist") },
      {
        id: "confidentialite", type: "text", title: b("Confidentialité", "Confidentiality"),
        text: b(
          "Tout ce qui est dit en consultation reste strictement confidentiel, conformément au secret médical.\n\nLa salle d'attente est aménagée pour préserver la discrétion de chacun.",
          "Everything said in consultation remains strictly confidential, under medical secrecy.\n\nThe waiting room is arranged to protect everyone's privacy."
        ),
      },
      {
        id: "faq", type: "faq", title: b("Questions fréquentes", "Frequently asked questions"),
        items: [
          q("Combien de temps dure une première consultation ?", "How long is a first consultation?", "Environ 45 minutes, le temps de faire connaissance et de comprendre votre situation.", "About 45 minutes, to get to know you and understand your situation."),
          q("Que faire en cas de crise ?", "What should I do in a crisis?", "Si vous ou un proche êtes en danger immédiat, appelez le 190 ou rendez-vous aux urgences les plus proches.", "If you or someone close to you is in immediate danger, call 190 or go to the nearest emergency department."),
          cnamFaq,
        ],
      },
    ],
    hours: hours(["09:00", "13:00", "15:00", "19:00"], ["09:00", "13:00"]),
    contact: {
      phone: "+216 72 000 909", whatsapp: DEMO_WHATSAPP, email: "",
      address: b("Rue Ibn Khaldoun, Immeuble Corniche, 7000 Bizerte", "Rue Ibn Khaldoun, Corniche building, 7000 Bizerte"),
      mapQuery: "Corniche, Bizerte", cnam: true,
    },
    booking: { form: true, whatsapp: true, medtn: "https://www.med.tn/", dabadoc: "" },
  },

  /* 10 — multi-doctor (800 DT offer) -------------------------------- */
  {
    slug: "centre-medical",
    meta: { theme: "clinique", primary: "#1e3a8a", accent: "#14b8a6", icon: "hospital" },
    cabinet: {
      name: b("Centre Médical Les Oliviers", "Les Oliviers Medical Centre"),
      specialty: b("Cabinet de groupe pluridisciplinaire", "Multi-specialty group practice"),
      tagline: b("Cinq spécialités réunies sous un même toit", "Five specialties under one roof"),
      intro: b(
        "Médecine générale, pédiatrie, gynécologie, cardiologie et radiologie au Centre Urbain Nord. Prenez rendez-vous avec le médecin de votre choix.",
        "General practice, paediatrics, gynaecology, cardiology and radiology in Centre Urbain Nord. Book with the doctor of your choice."
      ),
      city: "Tunis — Centre Urbain Nord",
    },
    doctors: [
      { name: "Dr. Hichem Mejri", role: b("Médecin généraliste", "General practitioner"), bio: b("Médecine de famille, suivi des maladies chroniques et certificats.", "Family medicine, chronic disease follow-up and certificates."), photo: "", items: [b("Faculté de Médecine de Tunis", "Faculty of Medicine of Tunis")] },
      { name: "Dr. Amel Bouaziz", role: b("Pédiatre", "Paediatrician"), bio: b("Suivi du nourrisson et de l'enfant, vaccinations.", "Baby and child follow-up, vaccinations."), photo: "", items: [b("Spécialiste en pédiatrie", "Paediatrics specialist")] },
      { name: "Dr. Nour Saidi", role: b("Gynécologue-obstétricienne", "Obstetrician-gynaecologist"), bio: b("Suivi gynécologique et de grossesse, échographie.", "Gynaecological and pregnancy care, ultrasound."), photo: "", items: [b("Diplôme d'échographie obstétricale", "Diploma in obstetric ultrasound")] },
      { name: "Dr. Walid Ferchichi", role: b("Cardiologue", "Cardiologist"), bio: b("ECG, échographie cardiaque et épreuve d'effort.", "ECG, echocardiography and stress tests."), photo: "", items: [b("Diplôme d'échocardiographie", "Diploma in echocardiography")] },
      { name: "Dr. Salma Khelifi", role: b("Radiologue", "Radiologist"), bio: b("Radiographie, échographie et mammographie.", "X-ray, ultrasound and mammography."), photo: "", items: [b("Spécialiste en radiologie", "Radiology specialist")] },
    ],
    sections: [
      practical([it("clock", "Ouvert le samedi", "Open on Saturdays", "Toutes spécialités le matin", "All specialties in the morning")]),
      { id: "equipe", type: "team", title: b("Nos médecins", "Our doctors"), intro: b("Choisissez votre médecin dans le formulaire de rendez-vous.", "Choose your doctor in the appointment form.") },
      {
        id: "specialites", type: "services", title: b("Spécialités", "Specialties"),
        items: [
          it("stethoscope", "Médecine générale", "General practice", "Consultations adultes et enfants.", "Adult and child consultations."),
          it("baby", "Pédiatrie", "Paediatrics", "De la naissance à l'adolescence.", "From birth to adolescence."),
          it("flower-2", "Gynécologie", "Gynaecology", "Suivi de la femme et de la grossesse.", "Women's health and pregnancy care."),
          it("heart-pulse", "Cardiologie", "Cardiology", "Bilan et suivi cardiaque.", "Heart assessment and follow-up."),
          it("scan", "Radiologie", "Radiology", "Imagerie sur place, résultats rapides.", "On-site imaging, quick results."),
          it("test-tube", "Prélèvements", "Blood tests", "Prélèvements sanguins le matin, à jeun.", "Fasting blood samples in the morning."),
        ],
      },
      {
        id: "centre", type: "about", title: b("Le centre", "The centre"),
        text: b(
          "Le Centre Médical Les Oliviers réunit cinq médecins spécialistes dans des locaux modernes et accessibles, avec un secrétariat commun.\n\nLes dossiers sont partagés entre les médecins du centre, avec votre accord, pour un suivi coordonné.",
          "Les Oliviers Medical Centre brings five specialists together in modern, accessible premises with a shared front desk.\n\nWith your consent, records are shared between the centre's doctors for coordinated care."
        ),
        image: "",
      },
      {
        id: "photos", type: "gallery", title: b("Le centre en images", "The centre in pictures"),
        images: [
          { src: "", caption: b("Accueil", "Reception") },
          { src: "", caption: b("Salle d'attente", "Waiting room") },
          { src: "", caption: b("Radiologie", "Radiology") },
          { src: "", caption: b("Consultation", "Consultation room") },
        ],
      },
      {
        id: "faq", type: "faq", title: b("Questions fréquentes", "Frequently asked questions"),
        items: [
          q("Puis-je voir plusieurs médecins le même jour ?", "Can I see several doctors on the same day?", "Oui, le secrétariat peut regrouper vos rendez-vous et examens sur une même demi-journée.", "Yes, the front desk can group your appointments and tests in the same half-day."),
          docsFaq,
          cnamFaq,
        ],
      },
    ],
    hours: hours(["08:00", "19:00"], ["08:00", "13:00"]),
    contact: {
      phone: "+216 71 000 010", phone2: "+216 71 000 011", whatsapp: DEMO_WHATSAPP, email: "accueil@centre-demo.tn",
      address: b("Centre Urbain Nord, Immeuble Les Oliviers, 1082 Tunis", "Centre Urbain Nord, Les Oliviers building, 1082 Tunis"),
      mapQuery: "Centre Urbain Nord, Tunis", cnam: true,
      note: b("Secrétariat joignable en continu de 8 h à 19 h.", "Front desk available from 8 am to 7 pm."),
    },
    booking: { form: true, whatsapp: true, medtn: "https://www.med.tn/", dabadoc: "https://www.dabadoc.com/tn/" },
  },
];

/* ---------- News posts (fictional) ---------- */
const P = (id, type, date, place, tf, te, ef, ee, bf, be, doctor = "") => ({
  id, type, date, place: place ? b(place, place) : "", title: b(tf, te), excerpt: b(ef, ee), body: b(bf, be), image: "", link: "", doctor,
});
const POSTS = {
  dentiste: [
    P("congres-implantologie-2026", "congres", "2026-10-18", "Hammamet",
      "Participation au congrès national d'implantologie", "Attending the national implantology conference",
      "Deux jours d'échanges sur les nouvelles techniques de pose d'implants.", "Two days of discussions on new implant techniques.",
      "Le Dr. Gharbi a participé au congrès national d'implantologie orale à Hammamet.\n\nAu programme : chirurgie guidée par ordinateur, implants à mise en charge immédiate et prise en charge des patients diabétiques.",
      "Dr. Gharbi attended the national oral implantology conference in Hammamet.\n\nTopics included computer-guided surgery, immediate-load implants and care for diabetic patients."),
    P("nouvelle-radio-3d", "cabinet", "2026-06-02", "",
      "Le cabinet s'équipe d'une radiographie 3D", "The practice now offers 3D X-rays",
      "Les examens cone beam sont désormais réalisés sur place.", "Cone beam scans are now performed on site.",
      "Le cabinet dispose désormais d'un appareil de radiographie 3D (cone beam). Il permet de préparer les implants avec plus de précision, sans vous déplacer dans un centre de radiologie.",
      "The practice now has a 3D (cone beam) X-ray unit. It helps plan implants more precisely, without a trip to a radiology centre."),
    P("formation-aligneurs", "formation", "2026-02-14", "Paris",
      "Formation continue en orthodontie invisible", "Continuing education in clear aligners",
      "Une formation de trois jours sur les aligneurs transparents.", "A three-day course on clear aligners.",
      "Le Dr. Gharbi a suivi une formation certifiante en orthodontie par aligneurs transparents. Ce traitement est désormais proposé aux adultes et adolescents du cabinet.",
      "Dr. Gharbi completed a certified course in clear aligner orthodontics. This treatment is now available to adult and teenage patients."),
  ],
  generaliste: [
    P("journees-medecine-generale", "seminaire", "2026-11-08", "Sousse",
      "Intervention aux journées de médecine générale de Sousse", "Talk at the Sousse general practice days",
      "Le Dr. Ben Salah a présenté le suivi du diabète en médecine de ville.", "Dr. Ben Salah spoke on diabetes follow-up in community practice.",
      "Lors des journées de médecine générale de Sousse, le Dr. Ben Salah a animé un atelier sur le suivi du patient diabétique de type 2 au cabinet : dépistage des complications, éducation et coordination avec les spécialistes.",
      "At the Sousse general practice days, Dr. Ben Salah led a workshop on following type 2 diabetic patients in practice: screening for complications, patient education and coordination with specialists."),
    P("campagne-grippe-2026", "cabinet", "2026-10-01", "",
      "Vaccination contre la grippe : c'est le moment", "Flu vaccination: now is the time",
      "Le vaccin antigrippal est disponible au cabinet.", "The flu vaccine is available at the practice.",
      "La vaccination est particulièrement recommandée aux personnes de plus de 65 ans, aux femmes enceintes et aux personnes atteintes de maladies chroniques. Présentez-vous aux heures de consultation, avec ou sans rendez-vous.",
      "Vaccination is especially recommended for people over 65, pregnant women and people with chronic conditions. Come during consultation hours, with or without an appointment."),
  ],
  pediatre: [
    P("congres-pediatrie-2026", "congres", "2026-11-22", "Tunis",
      "Congrès maghrébin de pédiatrie", "Maghreb paediatrics conference",
      "Retour sur les nouvelles recommandations en vaccination.", "Key points from the new vaccination guidelines.",
      "Le Dr. Mansour a assisté au congrès maghrébin de pédiatrie. Les sessions ont porté sur l'actualisation du calendrier vaccinal, l'allergie alimentaire du nourrisson et le sommeil de l'enfant.",
      "Dr. Mansour attended the Maghreb paediatrics conference. Sessions covered the updated vaccination schedule, food allergy in infants and children's sleep."),
    P("atelier-allaitement", "seminaire", "2026-05-09", "Ariana",
      "Atelier allaitement pour les jeunes parents", "Breastfeeding workshop for new parents",
      "Un atelier gratuit et ouvert à tous, au cabinet.", "A free workshop open to all, at the practice.",
      "Le cabinet a organisé un atelier d'information sur l'allaitement : positions, rythme des tétées et reprise du travail. Une prochaine session est prévue au printemps.",
      "The practice held an information workshop on breastfeeding: positions, feeding rhythm and returning to work. Another session is planned for spring."),
  ],
  gynecologue: [
    P("octobre-rose-2026", "cabinet", "2026-10-03", "",
      "Octobre rose : dépistage du cancer du sein", "Pink October: breast cancer screening",
      "Pensez à votre dépistage. Parlez-en lors de votre consultation.", "Remember your screening. Ask about it at your consultation.",
      "À l'occasion d'Octobre rose, rappelons que l'examen clinique des seins et la mammographie, selon votre âge et vos antécédents, permettent un diagnostic précoce.",
      "For Pink October, a reminder that clinical breast examination and mammography, depending on your age and history, allow early diagnosis."),
    P("diplome-echographie", "formation", "2026-03-20", "Tunis",
      "Diplôme d'échographie fœtale avancée", "Advanced fetal ultrasound diploma",
      "Le Dr. Trabelsi a obtenu un diplôme universitaire d'échographie fœtale.", "Dr. Trabelsi earned a university diploma in fetal ultrasound.",
      "Ce diplôme porte sur l'échographie morphologique du deuxième trimestre. Ces examens sont désormais réalisés au cabinet.",
      "The diploma covers second-trimester anomaly scans. These scans are now performed at the practice."),
  ],
  dermatologue: [
    P("journee-melanome", "seminaire", "2026-05-25", "La Marsa",
      "Journée de dépistage des grains de beauté", "Mole screening day",
      "Une matinée de dépistage et de conseils de photoprotection.", "A morning of screening and sun protection advice.",
      "Avant l'été, le cabinet a consacré une matinée au dépistage des grains de beauté et à la prévention solaire.",
      "Before summer, the practice held a morning dedicated to mole screening and sun prevention."),
    P("publication-acne", "publication", "2026-01-30", "",
      "Article publié sur l'acné de l'adulte", "Article published on adult acne",
      "Co-autrice d'un article dans une revue médicale tunisienne.", "Co-author of an article in a Tunisian medical journal.",
      "Le Dr. Chebbi est co-autrice d'une étude sur l'acné de la femme adulte, publiée dans une revue médicale tunisienne.",
      "Dr. Chebbi co-authored a study on adult female acne, published in a Tunisian medical journal."),
  ],
  ophtalmologue: [
    P("congres-ophtalmo-sfax", "congres", "2026-09-27", "Sfax",
      "Congrès d'ophtalmologie de Sfax", "Sfax ophthalmology conference",
      "Nouveautés sur la chirurgie de la cataracte et le glaucome.", "Updates on cataract surgery and glaucoma.",
      "Le Dr. Kammoun a participé au congrès régional d'ophtalmologie de Sfax, consacré cette année aux implants multifocaux et au traitement du glaucome.",
      "Dr. Kammoun attended the regional ophthalmology conference in Sfax, which this year focused on multifocal lenses and glaucoma treatment."),
    P("depistage-diabete", "cabinet", "2026-11-14", "",
      "Journée mondiale du diabète : contrôlez vos yeux", "World Diabetes Day: get your eyes checked",
      "Un fond d'œil par an est recommandé aux patients diabétiques.", "An annual eye exam is recommended for diabetic patients.",
      "La rétinopathie diabétique ne donne souvent aucun symptôme au début. Un examen annuel permet de la détecter tôt.",
      "Diabetic retinopathy often has no early symptoms. A yearly exam helps detect it early."),
  ],
  cardiologue: [
    P("congres-cardio-2026", "congres", "2026-04-17", "Tunis",
      "Congrès national de cardiologie", "National cardiology conference",
      "Les nouveautés dans la prise en charge de l'hypertension.", "Updates on high blood pressure management.",
      "Le Dr. Jaziri a participé au congrès national de cardiologie. Parmi les thèmes : les nouvelles cibles tensionnelles et l'insuffisance cardiaque.",
      "Dr. Jaziri attended the national cardiology conference. Topics included new blood pressure targets and heart failure."),
    P("holter-tensionnel", "cabinet", "2026-08-30", "",
      "Nouveau : Holter tensionnel au cabinet", "New: ambulatory BP monitoring at the practice",
      "La mesure de la tension sur 24 heures est désormais proposée.", "24-hour blood pressure monitoring is now available.",
      "Le cabinet propose désormais le Holter tensionnel (MAPA). L'appareil est posé le matin et rendu le lendemain.",
      "The practice now offers ambulatory blood pressure monitoring. The device is fitted in the morning and returned the next day."),
  ],
  kinesitherapeute: [
    P("formation-therapie-manuelle", "formation", "2026-06-20", "Sousse",
      "Formation en thérapie manuelle du rachis", "Training in spinal manual therapy",
      "Une formation de perfectionnement sur les douleurs du dos.", "Advanced training on back pain.",
      "Amine Zouari a suivi une formation de perfectionnement en thérapie manuelle du rachis cervical et lombaire.",
      "Amine Zouari completed advanced training in manual therapy for the neck and lower back."),
    P("club-football", "cabinet", "2026-09-05", "Monastir",
      "Suivi d'un club de football local", "Working with a local football club",
      "Le cabinet accompagne la saison d'un club de jeunes.", "The practice supports a youth club for the season.",
      "Pour la saison, le cabinet assure le suivi kinésithérapique d'un club de football de jeunes de Monastir : prévention des blessures et reprise après entorse.",
      "This season the practice provides physiotherapy for a Monastir youth football club: injury prevention and return to play after sprains."),
  ],
  psychiatre: [
    P("journee-sante-mentale", "seminaire", "2026-10-10", "Bizerte",
      "Journée mondiale de la santé mentale", "World Mental Health Day",
      "Une conférence grand public sur le stress au travail.", "A public talk on workplace stress.",
      "Le Dr. Haddad est intervenue lors d'une conférence ouverte au public sur le stress et l'épuisement professionnel, à Bizerte.",
      "Dr. Haddad spoke at a public talk on stress and burnout in Bizerte."),
    P("formation-tcc", "formation", "2026-03-07", "Tunis",
      "Formation en thérapie des troubles du sommeil", "Training in insomnia therapy",
      "Une approche sans médicament de l'insomnie.", "A drug-free approach to insomnia.",
      "Le Dr. Haddad a complété une formation en thérapie cognitivo-comportementale de l'insomnie, désormais proposée en consultation.",
      "Dr. Haddad completed training in cognitive behavioural therapy for insomnia, now offered in consultation."),
  ],
  "centre-medical": [
    P("ouverture-radiologie", "cabinet", "2026-11-25", "",
      "Le service de radiologie s'agrandit", "The radiology department is expanding",
      "Une nouvelle salle d'échographie ouvre au premier étage.", "A new ultrasound room opens on the first floor.",
      "Pour réduire les délais, le centre ouvre une deuxième salle d'échographie. Les rendez-vous de radiologie sont désormais possibles le samedi matin.",
      "To reduce waiting times, the centre is opening a second ultrasound room. Radiology appointments are now available on Saturday mornings.", "dr-salma-khelifi"),
    P("congres-cardio-ferchichi", "congres", "2026-10-24", "Hammamet",
      "Le Dr. Ferchichi au congrès de cardiologie", "Dr. Ferchichi at the cardiology conference",
      "Présentation d'un poster sur la réadaptation cardiaque.", "Poster presentation on cardiac rehabilitation.",
      "Le Dr. Walid Ferchichi a présenté un poster sur la réadaptation cardiaque après infarctus lors du congrès national de cardiologie.",
      "Dr. Walid Ferchichi presented a poster on cardiac rehabilitation after heart attack at the national cardiology conference.", "dr-walid-ferchichi"),
    P("vaccination-enfants", "seminaire", "2026-09-12", "Tunis",
      "Rencontre parents : la rentrée et les vaccins", "Parents' meeting: back to school and vaccines",
      "Le Dr. Bouaziz a répondu aux questions des parents.", "Dr. Bouaziz answered parents' questions.",
      "À la rentrée, le Dr. Amel Bouaziz a animé une rencontre avec les parents sur le calendrier vaccinal et les certificats scolaires.",
      "At the start of the school year, Dr. Amel Bouaziz held a meeting with parents on the vaccination schedule and school certificates.", "dr-amel-bouaziz"),
    P("publication-saidi", "publication", "2026-06-15", "",
      "Publication sur le diabète gestationnel", "Publication on gestational diabetes",
      "Le Dr. Saidi co-signe une étude tunisienne.", "Dr. Saidi co-authors a Tunisian study.",
      "Le Dr. Nour Saidi est co-autrice d'une étude sur le dépistage du diabète gestationnel, publiée dans une revue médicale tunisienne.",
      "Dr. Nour Saidi co-authored a study on gestational diabetes screening, published in a Tunisian medical journal.", "dr-nour-saidi"),
    P("formation-echo-mejri", "formation", "2026-04-05", "Sousse",
      "Formation en échographie pour le Dr. Mejri", "Ultrasound training for Dr. Mejri",
      "L'échographie de premier recours arrive en médecine générale.", "Point-of-care ultrasound comes to general practice.",
      "Le Dr. Hichem Mejri a suivi une formation en échographie de premier recours, utile pour orienter plus vite certains diagnostics.",
      "Dr. Hichem Mejri completed training in point-of-care ultrasound, which helps guide some diagnoses faster.", "dr-hichem-mejri"),
  ],
};

/* Extra profile details for the group practice's doctor pages */
const PROFILES = {
  "dr-hichem-mejri": {
    about: b("Le Dr. Mejri exerce la médecine générale depuis 2008. Il assure le suivi des familles du quartier et coordonne les soins avec les spécialistes du centre.\n\nIl porte une attention particulière à la prévention et à l'éducation des patients atteints de maladies chroniques.",
      "Dr. Mejri has practised general medicine since 2008. He cares for local families and coordinates care with the centre's specialists.\n\nHe focuses on prevention and education for patients with chronic conditions."),
    expertise: [b("Diabète et hypertension", "Diabetes and high blood pressure"), b("Médecine du sport", "Sports medicine"), b("Échographie de premier recours", "Point-of-care ultrasound")],
    schedule: b("Du lundi au vendredi, journée continue", "Monday to Friday, all day"),
    languages: b("Arabe, français, anglais", "Arabic, French, English"),
  },
  "dr-amel-bouaziz": {
    about: b("Pédiatre formée à l'hôpital d'enfants Béchir Hamza de Tunis, le Dr. Bouaziz suit les enfants de la naissance à l'adolescence.",
      "Trained at Béchir Hamza Children's Hospital in Tunis, Dr. Bouaziz cares for children from birth to adolescence."),
    expertise: [b("Suivi du nourrisson", "Baby check-ups"), b("Vaccinations", "Vaccinations"), b("Asthme de l'enfant", "Childhood asthma")],
    schedule: b("Lundi, mardi, jeudi et samedi matin", "Monday, Tuesday, Thursday and Saturday morning"),
    languages: b("Arabe, français", "Arabic, French"),
  },
  "dr-nour-saidi": {
    about: b("Le Dr. Saidi accompagne les femmes pour leur suivi gynécologique et leur grossesse. Les échographies obstétricales sont réalisées au centre.",
      "Dr. Saidi supports women with gynaecological care and pregnancy follow-up. Obstetric ultrasounds are performed at the centre."),
    expertise: [b("Suivi de grossesse", "Pregnancy care"), b("Échographie obstétricale", "Obstetric ultrasound"), b("Contraception", "Contraception")],
    schedule: b("Mardi, mercredi et vendredi", "Tuesday, Wednesday and Friday"),
    languages: b("Arabe, français, anglais", "Arabic, French, English"),
  },
  "dr-walid-ferchichi": {
    about: b("Cardiologue, le Dr. Ferchichi réalise au centre les électrocardiogrammes, échographies cardiaques et épreuves d'effort.",
      "Cardiologist Dr. Ferchichi performs ECGs, echocardiograms and stress tests at the centre."),
    expertise: [b("Hypertension artérielle", "High blood pressure"), b("Échocardiographie", "Echocardiography"), b("Réadaptation cardiaque", "Cardiac rehabilitation")],
    schedule: b("Lundi, mercredi et jeudi", "Monday, Wednesday and Thursday"),
    languages: b("Arabe, français", "Arabic, French"),
  },
  "dr-salma-khelifi": {
    about: b("Radiologue, le Dr. Khelifi dirige le service d'imagerie du centre : radiographie, échographie et mammographie, avec des comptes rendus remis rapidement.",
      "Radiologist Dr. Khelifi runs the centre's imaging department: X-ray, ultrasound and mammography, with quick reports."),
    expertise: [b("Mammographie", "Mammography"), b("Échographie", "Ultrasound"), b("Radiographie", "X-ray")],
    schedule: b("Du lundi au samedi matin", "Monday to Saturday morning"),
    languages: b("Arabe, français", "Arabic, French"),
  },
};

const slugify = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\./g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
for (const d of demos) {
  d.meta.blog = true;
  d.doctors.forEach((doc) => {
    doc.id = slugify(doc.name);
    Object.assign(doc, PROFILES[doc.id] || {});
  });
  d.posts = POSTS[d.slug] || [];
  const news = { id: "actualites", type: "news", title: b("Dernières actualités", "Latest news") };
  const faqIdx = d.sections.findIndex((s) => s.type === "faq");
  d.sections.splice(faqIdx < 0 ? d.sections.length : faqIdx, 0, news);
}

const shell = (slug, title, admin) => `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${admin ? "../../../assets/admin.css" : "../../assets/site.css"}">
<script>
  window.CABINET = { slug: "${slug}", content: "${admin ? "../content.json" : "content.json"}", mode: "demo", home: "${admin ? "../../../" : "../../"}" };
</script>
</head>
<body>
<div id="app"></div>
<script src="https://unpkg.com/lucide@0.469.0/dist/umd/lucide.min.js"></script>
<script src="${admin ? "../../../" : "../../"}assets/common.js"></script>
<script src="${admin ? "../../../assets/admin.js" : "../../assets/site.js"}"></script>
</body>
</html>
`;

const index = [];
for (const d of demos) {
  const dir = join(ROOT, "demos", d.slug);
  mkdirSync(join(dir, "admin"), { recursive: true });
  const { slug, ...content } = d;
  writeFileSync(join(dir, "content.json"), JSON.stringify(content, null, 2) + "\n");
  writeFileSync(join(dir, "index.html"), shell(slug, d.cabinet.name.fr, false));
  writeFileSync(join(dir, "admin", "index.html"), shell(slug, "Espace médecin — " + d.cabinet.name.fr, true));
  index.push({
    slug, theme: d.meta.theme, primary: d.meta.primary, accent: d.meta.accent, icon: d.meta.icon,
    name: d.cabinet.name, specialty: d.cabinet.specialty, city: d.cabinet.city, doctors: d.doctors.length,
  });
}
writeFileSync(join(ROOT, "demos", "index.json"), JSON.stringify(index, null, 2) + "\n");
console.log("Built", demos.length, "demos");
