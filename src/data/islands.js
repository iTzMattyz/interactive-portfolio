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
        eyebrow: 'School',
        title: 'Istituto Sarrocchi, Siena',
        description:
          'I went to a technical high school in Siena, on the IT and Telecommunications course. It was the first time I got my hands on electronics and computers.',
      },
      it: {
        eyebrow: 'Scuola',
        title: 'Istituto Sarrocchi, Siena',
        description:
          "Ho fatto l'istituto tecnico a Siena, indirizzo Informatica e Telecomunicazioni. È lì che ho messo per la prima volta le mani su elettronica e computer.",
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
        eyebrow: 'Degree',
        title: 'University of Siena',
        description:
          'I graduated in Computer and Information Engineering in 2025, specializing in AI algorithms and software development. My thesis was on image segmentation.',
      },
      it: {
        eyebrow: 'Laurea',
        title: 'Università di Siena',
        description:
          "Mi sono laureato in Ingegneria Informatica e dell'Informazione nel 2025, con specializzazione in algoritmi di Intelligenza Artificiale e sviluppo software. La tesi era sulla segmentazione di immagini.",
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
      { href: 'https://github.com/iTzMattyz/ExplainMyModel', en: 'ExplainMyModel on GitHub', it: 'ExplainMyModel su GitHub' },
    ],
    content: {
      en: {
        eyebrow: 'Work',
        title: 'What I do',
        description:
          'I am a software engineer on Snap4City, an open-source smart city platform. I specialized in AI and computer vision: ExplainMyModel, linked below, shows where a neural network is looking. I have also worked on hardware, finding faults and building PCs.',
      },
      it: {
        eyebrow: 'Lavoro',
        title: 'Cosa faccio',
        description:
          "Sono software engineer su Snap4City, una piattaforma open source per le smart city. Mi sono specializzato in AI e computer vision: ExplainMyModel, qui sotto, mostra dove guarda una rete neurale. Ho lavorato anche sull'hardware, tra guasti da trovare e PC da montare.",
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
        eyebrow: 'Free time',
        title: 'Games and PCs',
        description:
          'Video games, board games, 3D printing and painting miniatures. I also pick the parts for my PCs and build them myself. Online I am iTzMattyz.',
      },
      it: {
        eyebrow: 'Tempo libero',
        title: 'Giochi e PC',
        description:
          'Videogiochi, giochi da tavolo, stampa 3D e miniature da dipingere. I PC me li monto da solo, scegliendo i pezzi. Online sono iTzMattyz.',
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
        eyebrow: 'That’s me',
        title: 'Mattia Jorgen Prugnoli',
        description:
          'Computer engineer, in Siena. If you have a project or a job in mind, write to me: the links are below. And thanks for sailing all the way out here.',
      },
      it: {
        eyebrow: 'Eccomi',
        title: 'Mattia Jorgen Prugnoli',
        description:
          'Ingegnere informatico, a Siena. Se hai in mente un progetto o un lavoro scrivimi, i link sono qui sotto. E grazie per aver navigato fin qui.',
      },
    },
  },
];
