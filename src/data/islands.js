/**
 * ─────────────────────────────────────────────────────────────────────────
 *  ISLAND CONTENT — this is the file you edit to make the portfolio yours.
 * ─────────────────────────────────────────────────────────────────────────
 *
 *  Each island is one milestone of your journey. Language-neutral fields:
 *
 *    id          unique string key
 *    monument    which 3D landmark sits on the island. One of:
 *                'statue' (a real human glTF model, recolored bronze)
 *                'lighthouse' | 'university' | 'gear' | 'controller'
 *    model       (optional) path to your own .glb in public/models/ — when set
 *                it REPLACES the built-in monument above. e.g. 'models/me.glb'
 *    biome       'tropical' (palms) | 'rocky' (boulders) | 'pine' (fir trees)
 *    accent      hex color used for the beacon + monument highlights
 *    position    { x, z } world coordinates of the island center
 *    links       buttons under the text: { href, en: 'label', it: 'label' }
 *
 *  Localized text lives under `content.en` and `content.it`, each with:
 *    eyebrow | title | description
 *  The player picks the language on the landing screen.
 *  Copy is drawn from mjp-three.vercel.app — tweak freely.
 */

export const ISLANDS = [
  {
    id: 'origins',
    monument: 'lighthouse',
    biome: 'rocky',
    accent: 0xffcf6b,
    position: { x: 0, z: -120 },
    links: [
      { href: 'https://www.sarrocchi.edu.it/wp/indirizzo-di-studio/64/', en: 'The school', it: 'La scuola' },
    ],
    content: {
      en: {
        eyebrow: 'Where it began',
        title: 'Roots in Siena',
        description:
          'My journey began in Siena, Tuscany, at the Istituto Tito Sarrocchi — a technical high school that first put electronics and computers in my hands and set the course for everything that followed.',
      },
      it: {
        eyebrow: 'Dove tutto è iniziato',
        title: 'Radici a Siena',
        description:
          "Il mio percorso è iniziato a Siena, in Toscana, all'Istituto Tito Sarrocchi — una scuola superiore tecnica che mi ha messo per la prima volta tra le mani l'elettronica e i computer, tracciando la rotta di tutto ciò che è venuto dopo.",
      },
    },
  },
  {
    id: 'university',
    monument: 'university',
    biome: 'pine',
    accent: 0x8fd0ff,
    position: { x: 150, z: -40 },
    links: [
      { href: 'https://ing-informatica-informazione.unisi.it/it', en: 'The degree course', it: 'Il corso di laurea' },
    ],
    content: {
      en: {
        eyebrow: 'Learning',
        title: 'University of Siena',
        description:
          'I earned my degree in Computer & Information Engineering at the University of Siena, specializing in artificial-intelligence algorithms and software development — the foundation of how I think and build today.',
      },
      it: {
        eyebrow: 'Formazione',
        title: 'Università di Siena',
        description:
          "Mi sono laureato in Ingegneria Informatica e dell'Informazione all'Università di Siena, con specializzazione in algoritmi di Intelligenza Artificiale e sviluppo software — le fondamenta di come penso e costruisco oggi.",
      },
    },
  },
  {
    id: 'craft',
    monument: 'gear',
    biome: 'tropical',
    accent: 0x6be3b0,
    position: { x: 70, z: 130 },
    links: [
      { href: 'https://github.com/iTzMattyz/SegmentAnythingForGroundRecognition', en: 'My thesis code', it: 'Il codice della tesi' },
      { href: 'https://github.com/iTzMattyz/ExplainMyModel', en: 'ExplainMyModel on GitHub', it: 'ExplainMyModel su GitHub' },
    ],
    content: {
      en: {
        eyebrow: 'What I build',
        title: 'AI & Engineering',
        description:
          'I work as a developer and computer engineer focused on Artificial Intelligence and Computer Vision — training machine-learning models and neural networks for visual recognition and intelligent automation, and writing the software around them. I have hands-on hardware experience too, from diagnosing faults to assembling custom machines.',
      },
      it: {
        eyebrow: 'Cosa costruisco',
        title: 'AI e Ingegneria',
        description:
          "Lavoro come sviluppatore e ingegnere informatico, con focus su Intelligenza Artificiale e Computer Vision — addestro modelli di machine learning e reti neurali per il riconoscimento visivo e l'automazione intelligente, e ne scrivo il software. Ho anche esperienza pratica nell'hardware, dalla diagnosi dei guasti all'assemblaggio di macchine su misura.",
      },
    },
  },
  {
    id: 'passions',
    monument: 'controller',
    biome: 'tropical',
    accent: 0x9b6bff,
    position: { x: -140, z: 60 },
    links: [
      { href: 'https://ai-snake-game-ivory.vercel.app/', en: 'Watch my snake AI play', it: 'Guarda giocare la mia AI' },
      { href: 'https://github.com/iTzMattyz', en: 'GitHub profile', it: 'Profilo GitHub' },
    ],
    content: {
      en: {
        eyebrow: 'Off the clock',
        title: 'Gaming & Builds',
        description:
          'Away from work I am a gamer and a hardware tinkerer — hand-picking components and assembling custom PCs, then putting them to good use. It is where curiosity about how machines work turns into pure fun. (Find me online as iTzMattyz.)',
      },
      it: {
        eyebrow: 'Tempo libero',
        title: 'Gaming e Build',
        description:
          'Fuori dal lavoro sono un gamer e uno smanettone dell’hardware — scelgo i componenti e assemblo PC su misura, per poi metterli alla prova. È dove la curiosità su come funzionano le macchine diventa puro divertimento. (Online mi trovi come iTzMattyz.)',
      },
    },
  },
  {
    id: 'present',
    monument: 'statue',
    model: 'models/personal.glb',
    biome: 'pine',
    accent: 0xe8b04b,
    position: { x: -110, z: -110 },
    links: [
      { href: 'https://mjp-three.vercel.app/#contact', en: 'Get in touch', it: 'Contattami' },
      { href: 'https://www.linkedin.com/in/mattia-jorgen-prugnoli-853169180/', en: 'LinkedIn', it: 'LinkedIn' },
      { href: 'https://mjp-three.vercel.app/', en: 'Classic portfolio', it: 'Portfolio classico' },
    ],
    content: {
      en: {
        eyebrow: 'Here & now',
        title: 'Mattia Jorgen Prugnoli',
        description:
          'Developer and Computer Engineer specialized in AI, Computer Vision and software, with a foundation in hardware and electronics. Always up for a new project or collaboration — thanks for sailing out to find me.',
      },
      it: {
        eyebrow: 'Qui e ora',
        title: 'Mattia Jorgen Prugnoli',
        description:
          'Sviluppatore e Ingegnere Informatico specializzato in AI, Computer Vision e software, con basi solide in hardware ed elettronica. Sempre pronto per un nuovo progetto o una collaborazione — grazie per essere arrivato fin qui in barca.',
      },
    },
  },
];
