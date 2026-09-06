// Kudo-Karten-Vorlagen: farbiger Kopfbalken + Titel + eigenständig gezeichnetes Icon.
// Layout orientiert sich an der Management-3.0-Vorlage (Kopfbalken, Zeilen, Icon,
// Fußzeile), die Grafiken selbst sind eigene, einfache Flat-Icons.

const ICONS = {
  stars: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <g stroke="#1B2333" stroke-width="4" stroke-linejoin="round" fill="#F6D93B">
      <polygon points="35,20 41,34 56,35 44,45 48,60 35,52 22,60 26,45 14,35 29,34" transform="translate(-3,4) scale(0.9)"/>
      <polygon points="70,10 77,26 94,27 80,38 85,55 70,46 55,55 60,38 46,27 63,26" transform="translate(0,6) scale(1.05)"/>
      <polygon points="40,55 46,69 61,70 49,80 53,95 40,87 27,95 31,80 19,70 34,69" transform="translate(5,-2) scale(0.85)"/>
    </g>
  </svg>`,
  hearts: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <g stroke="#1B2333" stroke-width="4" stroke-linejoin="round">
      <path d="M75 30c-10 0-16 7-16 7s-6-7-16-7c-11 0-19 8-19 19 0 17 20 32 35 44 15-12 35-27 35-44 0-11-8-19-19-19z" fill="#E14B3F" transform="translate(2,4) scale(0.95)"/>
      <path d="M75 30c-10 0-16 7-16 7s-6-7-16-7c-11 0-19 8-19 19 0 17 20 32 35 44 15-12 35-27 35-44 0-11-8-19-19-19z" fill="#F1A0B5" transform="translate(-24,34) scale(0.5)"/>
      <path d="M75 30c-10 0-16 7-16 7s-6-7-16-7c-11 0-19 8-19 19 0 17 20 32 35 44 15-12 35-27 35-44 0-11-8-19-19-19z" fill="#F1A0B5" transform="translate(20,40) scale(0.42)"/>
    </g>
  </svg>`,
  bouquet: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <path d="M45 70 L60 112 L75 70 Z" fill="#A9702F" stroke="#1B2333" stroke-width="4" stroke-linejoin="round"/>
    <ellipse cx="60" cy="52" rx="34" ry="26" fill="#2FAE79" stroke="#1B2333" stroke-width="4"/>
    <g stroke="#1B2333" stroke-width="3">
      <circle cx="42" cy="42" r="9" fill="#8FD1EE"/>
      <circle cx="62" cy="32" r="9" fill="#8FD1EE"/>
      <circle cx="80" cy="44" r="9" fill="#8FD1EE"/>
      <circle cx="50" cy="60" r="9" fill="#8FD1EE"/>
      <circle cx="72" cy="62" r="9" fill="#8FD1EE"/>
      <circle cx="42" cy="42" r="3" fill="#F6D93B"/>
      <circle cx="62" cy="32" r="3" fill="#F6D93B"/>
      <circle cx="80" cy="44" r="3" fill="#F6D93B"/>
      <circle cx="50" cy="60" r="3" fill="#F6D93B"/>
      <circle cx="72" cy="62" r="3" fill="#F6D93B"/>
    </g>
  </svg>`,
  medal: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <path d="M45 10 L60 55 L38 55 Z" fill="#E14B3F" stroke="#1B2333" stroke-width="4" stroke-linejoin="round"/>
    <path d="M75 10 L82 55 L60 55 Z" fill="#E14B3F" stroke="#1B2333" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="60" cy="78" r="28" fill="#F6D93B" stroke="#1B2333" stroke-width="4"/>
    <polygon points="60,62 65,74 78,75 68,83 71,96 60,89 49,96 52,83 42,75 55,74" fill="#E8A020" stroke="#1B2333" stroke-width="3" stroke-linejoin="round"/>
  </svg>`,
  trophy: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <rect x="46" y="92" width="28" height="10" fill="#A9702F" stroke="#1B2333" stroke-width="4"/>
    <rect x="38" y="102" width="44" height="8" fill="#6E5236" stroke="#1B2333" stroke-width="4"/>
    <path d="M40 30 h40 v28 c0 15-9 26-20 26s-20-11-20-26 Z" fill="#EEB33D" stroke="#1B2333" stroke-width="4" stroke-linejoin="round"/>
    <path d="M40 34 c-14 0-16 22-2 26" fill="none" stroke="#1B2333" stroke-width="4" stroke-linecap="round"/>
    <path d="M80 34 c14 0 16 22 2 26" fill="none" stroke="#1B2333" stroke-width="4" stroke-linecap="round"/>
    <rect x="40" y="22" width="40" height="10" fill="#EEB33D" stroke="#1B2333" stroke-width="4"/>
  </svg>`,
  balloons: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <g stroke="#1B2333" stroke-width="3.5">
      <circle cx="34" cy="34" r="14" fill="#8E6FB0"/>
      <circle cx="60" cy="24" r="16" fill="#E14B3F"/>
      <circle cx="86" cy="36" r="14" fill="#F6D93B"/>
      <circle cx="46" cy="52" r="13" fill="#1CADE4"/>
      <circle cx="74" cy="54" r="13" fill="#EC6FA0"/>
      <path d="M34 48 L45 100" fill="none" stroke-width="2"/>
      <path d="M60 40 L55 102" fill="none" stroke-width="2"/>
      <path d="M86 50 L72 100" fill="none" stroke-width="2"/>
    </g>
  </svg>`,
  thumbsup: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <rect x="18" y="58" width="20" height="42" rx="4" fill="#1CADE4" stroke="#1B2333" stroke-width="4"/>
    <path d="M42 58 v34 c0 5 4 8 9 8 h32 c6 0 10-4 11-9 l6-24 c1-6-3-11-9-11 h-19 l4-18 c1-6-3-11-9-11-4 0-7 3-8 7 l-9 18 c-3 4-6 5-8 6z" fill="#F6D93B" stroke="#1B2333" stroke-width="4" stroke-linejoin="round"/>
  </svg>`,
  personthumbsup: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <circle cx="62" cy="30" r="16" fill="#F1B48A" stroke="#1B2333" stroke-width="4"/>
    <path d="M48 20 q14-16 28 0 q2 10-4 14 q-10 6-20 0 q-6-4-4-14 z" fill="#E8A020" stroke="#1B2333" stroke-width="3" stroke-linejoin="round"/>
    <path d="M40 100 c-2-24 8-38 22-38 s24 14 22 38 z" fill="#E14B3F" stroke="#1B2333" stroke-width="4" stroke-linejoin="round"/>
    <path d="M70 66 c10 2 16 10 15 20" fill="none" stroke="#1B2333" stroke-width="4" stroke-linecap="round"/>
    <rect x="82" y="80" width="12" height="22" rx="4" fill="#F1B48A" stroke="#1B2333" stroke-width="3.5"/>
    <path d="M84 78 c0-5 4-8 8-8 s7 4 6 8 l-2 6 h-10 z" fill="#F6D93B" stroke="#1B2333" stroke-width="3" stroke-linejoin="round"/>
  </svg>`
};

const TEMPLATES = [
  { id: 'danke',      badge: 'ICH DANKE DIR!',    color: '#F2A71B', icon: 'stars',          tags: ['Unterstützung'],
    text: 'Danke, dass du dir die Zeit genommen hast, mir zu helfen. Das hat mir wirklich weitergeholfen.' },
  { id: 'ueberglueck', badge: 'ÜBERGLÜCKLICH!',   color: '#E14B3F', icon: 'hearts',         tags: ['Teamgeist'],
    text: 'Was du getan hast, hat mich richtig glücklich gemacht. Danke, dass es dich gibt.' },
  { id: 'vielendank',  badge: 'VIELEN DANK!',      color: '#F2791D', icon: 'bouquet',        tags: ['Unterstützung'],
    text: 'Vielen Dank für deine Unterstützung in den letzten Wochen. Das war keine Selbstverständlichkeit.' },
  { id: 'gutgemacht',  badge: 'GUT GEMACHT!',      color: '#8E6FB0', icon: 'medal',          tags: ['Verlässlichkeit'],
    text: 'Du hast das richtig gut gemacht. Weiter so!' },
  { id: 'grossartig',  badge: 'ABSOLUT GROSSARTIG!', color: '#1CADE4', icon: 'trophy',       tags: ['Initiative'],
    text: 'Deine Leistung war absolut grossartig. Ich bin beeindruckt, wie du das gelöst hast.' },
  { id: 'glueckwunsch', badge: 'GLÜCKWUNSCH!',    color: '#2FAE79', icon: 'balloons',       tags: ['Initiative'],
    text: 'Herzlichen Glückwunsch! Du hast dir diesen Erfolg verdient.' },
  { id: 'gutearbeit',  badge: 'GUTE ARBEIT!',      color: '#EC6FA0', icon: 'thumbsup',       tags: ['Fachwissen'],
    text: 'Gute Arbeit bei diesem Projekt. Deine Sorgfalt macht den Unterschied.' },
  { id: 'stolz',       badge: 'STOLZ!',            color: '#7A4B66', icon: 'personthumbsup', tags: ['Teamgeist'],
    text: 'Ich bin richtig stolz, mit dir zusammenzuarbeiten. Danke für deinen Einsatz.' },
  { id: 'blank',       badge: null,                color: '#B9B3A2', icon: null,            tags: [],
    text: '', blank: true }
];

module.exports = { TEMPLATES, ICONS };
