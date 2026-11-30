// server/utils/nlp.js

// Normalize text helper: lowercase, remove accents, and handle encoding artifacts
export function normalizeText(str) {
  if (!str) return "";
  return str
    .replace(/Ã©/g, 'e')
    .replace(/Ã¨/g, 'e')
    .replace(/Ãª/g, 'e')
    .replace(/Ã /g, 'a')
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

// Category matching engine with scoring and word-boundary safety
export function detectCategoryAndZone(userMessage) {
  const norm = normalizeText(userMessage);

  // Categories definitions with weighted keywords
  const categoryDefs = [
    {
      category: 'Électricité',
      keywords: [
        'electrique', 'electriques', 'electricite', 'electricien', 'electriciens',
        'courant', 'court-circuit', 'disjoncteur', 'disjoncteurs', 'tableau electrique',
        'tableau', 'prise', 'prises', 'lumiere', 'lumieres', 'spot', 'spots',
        'ampoule', 'fusible', 'fusibles', 'eclairage', 'cablage', 'cable', 'cables',
        'compteur', 'interrupteur', 'interrupteurs', 'triphase', 'monophase'
      ]
    },
    {
      category: 'Plomberie',
      keywords: [
        'plomberie', 'plombier', 'plombiers', 'fuite', 'fuites', 'robinet', 'robinets',
        'robinetterie', 'sanitaire', 'sanitaires', 'canalisation', 'canalisations',
        'tuyau', 'tuyaux', 'evier', 'lavabo', 'douche', 'baignoire', 'chauffe-eau',
        'cumulus', 'debouchage', 'deboucheur', 'degat des eaux', 'siphon', 'flotteur'
      ],
      // Regex for standalone words like "eau", "wc" so it never accidentally matches "tableau"!
      regexList: [
        /\b(d'eau|l'eau|eau|eaux)\b/i,
        /\b(wc|toilette|toilettes)\b/i
      ]
    },
    {
      category: 'Climatisation',
      keywords: [
        'clim', 'climatiseur', 'climatiseurs', 'climatisation', 'froid', 'frigorifique',
        'recharge gaz', 'gaz clim', 'entretien clim', 'nettoyage clim', 'split'
      ],
      regexList: [
        /\b(gaz r410|gaz r32)\b/i
      ]
    },
    {
      category: 'Peinture',
      keywords: [
        'peinture', 'peintures', 'peintre', 'peintres', 'enduit', 'lissage',
        'poncage', 'rafraichissement mur', 'renovation mur', 'facade', 'vernis'
      ],
      regexList: [
        /\b(mur|murs|plafond|plafonds)\b/i
      ]
    },
    {
      category: 'Serrurerie',
      keywords: [
        'serrure', 'serrures', 'serrurier', 'serruriers', 'serrurerie', 'barillet',
        'cylindre', 'verrou', 'porte blindee', 'porte claquee', 'porte bloquee'
      ],
      regexList: [
        /\b(cle|cles|clef|clefs)\b/i
      ]
    }
  ];

  let bestCategory = null;
  let highestScore = 0;

  for (const def of categoryDefs) {
    let score = 0;

    // Check plain keywords (whole or partial word match with min length)
    for (const kw of def.keywords) {
      const normKw = normalizeText(kw);
      if (norm.includes(normKw)) {
        // Longer matching phrases give higher weight
        score += normKw.split(' ').length >= 2 ? 3 : 1;
      }
    }

    // Check regex list (word boundaries)
    if (def.regexList) {
      for (const rx of def.regexList) {
        if (rx.test(norm)) {
          score += 2;
        }
      }
    }

    if (score > highestScore) {
      highestScore = score;
      bestCategory = def.category;
    }
  }

  // Detect Tunisian Zone
  const zoneMap = {
    'Ariana': ['ariana', 'ennasr', 'soukra', 'ghazela'],
    'Tunis': ['tunis', 'marsa', 'carthage', 'lac', 'manar', 'menzah', 'bardo'],
    'Ben Arous': ['ben arous', 'mourouj', 'ezzahra', 'rades', 'hammam lif'],
    'Manouba': ['manouba', 'denden'],
    'Sousse': ['sousse', 'kantaoui', 'sahloul', 'hammam sousse'],
    'Monastir': ['monastir', 'sahline'],
    'Sfax': ['sfax', 'sakiet'],
    'Nabeul': ['nabeul', 'hammamet'],
    'Bizerte': ['bizerte', 'menzel bourguiba']
  };

  let detectedZone = null;
  for (const [zoneName, aliases] of Object.entries(zoneMap)) {
    if (aliases.some(alias => norm.includes(alias))) {
      detectedZone = zoneName;
      break;
    }
  }

  return { detectedCategory: highestScore > 0 ? bestCategory : null, detectedZone };
}
