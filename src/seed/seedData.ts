function lexicalParagraphs(texts: string[]) {
  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      children: texts.map(t => ({
        type: 'paragraph',
        format: '' as const,
        indent: 0,
        version: 1,
        direction: 'ltr' as const,
        children: [{ type: 'text', text: t, format: 0, mode: 'normal', style: '', detail: 0, version: 1 }]
      }))
    }
  };
}

export const SEED_SITE_SETTINGS = {
  siteName: 'TRICKS',
  tagline: 'Crafting Confident Communicators.',
  logoUrl: '/assets/4b3301ff3fc577b5c966e9ecee22b291.png',
  partnerLogoUrl: '/assets/4b3301ff3fc577b5c966e9ecee22b291.png',
  partnerLogoAlt: 'TRICKS – Crafting Confident Communicators',
  headerLinks: [
    { label: 'Home', href: '/', isGameLink: false, autoPopulateGamesDropdown: false },
    { label: 'Our Approach', href: '/approach', isGameLink: false, autoPopulateGamesDropdown: false },
    { label: 'Our Games', href: '/games', isGameLink: false, autoPopulateGamesDropdown: true },
    { label: 'For Institutions', href: '/institutions', isGameLink: false, autoPopulateGamesDropdown: false },
    { label: 'Resources', href: '/resources', isGameLink: false, autoPopulateGamesDropdown: false },
    { label: 'About TRICKS', href: '/about', isGameLink: false, autoPopulateGamesDropdown: false }
  ],
  headerCtaLabel: 'Book a Demo',
  headerCtaHref: '/book-a-demo',
  footerLinks: [
    { label: 'Our Approach', href: '/approach' },
    { label: 'Speak Up Step Up', href: '/games/speak-up-step-up' },
    { label: 'Whaaat!?', href: '/games/whaaat' },
    { label: 'NEP 2020 Alignment', href: '/nep-2020' },
    { label: 'For Institutions', href: '/institutions' },
    { label: 'Classroom Lesson Plans', href: '/teacher-resources' },
    { label: 'Resources', href: '/resources' },
    { label: 'About TRICKS', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'Book a Demo', href: '/book-a-demo' }
  ],
  legalLinks: [
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms of Use', href: '/terms' }
  ],
  copyrightText: '© 2026 TRICKS · Crafting Confident Communicators.',
  contactPersonTitle: 'TRICKS Team',
  contactEmail: 'hello@speakupstepup.com',
  contactPhone: '+91 88600 50157',
  whatsappNumber: '918860050157',
  whatsappPrefill: 'Hi, I’d like to know more about TRICKS learning games',
  regionsServed: 'Our team works in Mumbai, Nashik, Delhi NCR, Haryana, Kerala and Bihar.',
  locationText: 'Igatpuri, Nashik, Maharashtra',
  linkedinUrl: 'https://linkedin.com/in/ashishkhurana0608',
  defaultSeoTitle: 'TRICKS | Classroom & Home Learning Games — Speak Up Step Up & Whaaat!?',
  defaultSeoDescription:
    'TRICKS builds play-based classroom & home learning games—including Speak Up Step Up and Whaaat!?—turning passive study into active speaking and confident expression.',
  defaultOgImageUrl: '/assets/og-speakup-stepup.png',
  plausibleDomain: 'speakupstepup.com',
  notificationEmails: 'hello@speakupstepup.com',
  enquirySuccessSla: 'Our team will reach out to you within one business day via phone or WhatsApp.',
  consentNoticeVersion: '2026-12-07',
  consentNoticeText:
    'I agree to be contacted by the TRICKS team regarding my enquiry and accept the Privacy Policy.'
};

export const SEED_GAMES = [
  {
    title: 'Speak Up Step Up',
    slug: 'speak-up-step-up',
    sortOrder: 1,
    published: true,
    status: 'available' as const,
    tagline: 'From English Knowledge to Confident Speaking',
    shortSummary:
      'An English-speaking board and card game turning grammar and seven tenses into active spoken turns across classrooms without translation.',
    accentHex: '#F6C84A',
    productLogoFallbackUrl: '/assets/89f478709397fde851da0dedbd5e4d3b.png',
    productLogoAlt: 'Speak Up Step Up official game logo',
    packagingFallbackUrl: '/assets/gamebox2.png',
    packagingAlt: 'Speak Up Step Up card game box and category cards',
    showcaseFallbackUrl: '/assets/Five-Step%20Speaker%20Journey.png',
    showcaseAlt: 'Five-Step Speaker Journey progression platforms',
    formats: [
      {
        formatType: 'physical' as const,
        availabilityLabel: 'Physical Card / Board Game',
        description: 'Complete tabletop classroom kit with 68 situation cards, 200 verb cards, timer, tense poster, and certificates.',
        actionLabel: 'Book Institutional Demo',
        actionHref: '/book-a-demo'
      },
      {
        formatType: 'hybrid' as const,
        availabilityLabel: 'Hybrid — Coming Soon',
        description: 'Physical classroom decks combined with digital round management and cohort milestone tracking.',
        actionLabel: 'Request Early Access Info',
        actionHref: '/book-a-demo'
      },
      {
        formatType: 'online' as const,
        availabilityLabel: 'Online — Coming Soon',
        description: 'Full online experience coming soon; interactive sample practice round available today.',
        actionLabel: 'Try Sample Round',
        actionHref: '/game.html'
      }
    ],
    highlights: [
      { title: 'One Time Line, Seven Tenses', description: 'Visual symbols let learners match situations directly without native-language translation.' },
      { title: 'Five Progressive Steps', description: 'Starter, Talker, Speaker, Presenter, and Star Speaker let mixed-ability groups play together.' },
      { title: 'Classroom-Ready Kit', description: 'Built for 2–6 players per table or full 20–40 student workshops in 30–45 minute sessions.' }
    ],
    learningDomain: [
      { skill: 'Spoken English Fluency' },
      { skill: 'Seven English Tenses' },
      { skill: '200 Action & Phrasal Verbs' },
      { skill: 'Active Classroom Communication' }
    ],
    typicalAgeRange: '10-24',
    playerCountLabel: '2-6 players or classroom teams of 4-6',
    sessionDurationLabel: '30-45 minutes',
    targetAudiences: ['Schools', 'Colleges & Universities', 'Coaching Institutes', 'Teachers', 'Individuals'],
    answerCapsules: [
      {
        question: 'How does Speak Up Step Up teach English tenses without translation?',
        answer:
          'Speak Up Step Up maps seven everyday tenses onto one Past-Present-Future time line paired with visual symbols and watch cues. Players match a real-life situation card directly to its time point and speak a complete sentence aloud.'
      },
      {
        question: 'What is included inside the physical Speak Up Step Up classroom kit?',
        answer:
          'Each classroom kit contains 68 situation cards, 200 verb cards (including 40 phrasal verbs), a 12x18 inch tense timeline poster, 30-second sand timer, score sheets, step certificates, user guide, and zipped carry bag.'
      },
      {
        question: 'How can mixed-ability learners play Speak Up Step Up together in one classroom?',
        answer:
          'Every learner plays at their own Step from Starter (tenses 1-3, 45 seconds) to Star Speaker (all 7 tenses + modals, Sets 1-5, 10 seconds), allowing beginners and fluent speakers to compete fairly around the same table.'
      },
      {
        question: 'How many students and how much time does a classroom session take?',
        answer:
          'Speak Up Step Up works in 30 to 45 minute periods either with 2-6 learners per board or classroom teams of 4-6 students rotating turns across groups of 20-40 learners.'
      }
    ],
    ctaLabel: 'Explore Speak Up Step Up',
    ctaHref: '/games/speak-up-step-up'
  },
  {
    title: 'Whaaat!?',
    slug: 'whaaat',
    sortOrder: 2,
    published: true,
    status: 'available' as const,
    tagline: 'Wild ideas. Funny reasons. One tough judge.',
    shortSummary:
      'An NCERT-sourced Noun + Adjective persuasion card game (Ages 7+, 3–10+ players, 15–20 mins) built for wild pitches, classroom teams, and family play.',
    accentHex: '#E98B4A',
    productLogoFallbackUrl: '/assets/whaaat/whaaat-logo.png',
    productLogoAlt: 'Whaaat!? official comic game logo',
    packagingFallbackUrl: '/assets/whaaat/whaaat-packaging.webp',
    packagingAlt: 'Whaaat!? card game box featuring The Red Hint Deck (Nouns) and The Green Fundoo Match Deck (Adjectives)',
    showcaseFallbackUrl: '/assets/whaaat/whaaat-classroom-round.webp',
    showcaseAlt: 'Classroom round of Whaaat!? with Teacher as Judge and student pitching an adjective link',
    gallery: [
      {
        fallbackUrl: '/assets/whaaat/whaaat-cards-pair.webp',
        alt: 'Red Hint Card A Banyan Tree paired with Green Fundoo Match Card Sneaky',
        caption: 'Combine a Red Hint Card (Noun) with a secret Green Fundoo Match Card (Adjective) to craft a 15–20 second persuasion pitch.'
      },
      {
        fallbackUrl: '/assets/whaaat/whaaat-classroom-round.webp',
        alt: 'Indian school teacher acting as Judge while student pitches a green card link in front of classmates',
        caption: 'The Teacher starts as Judge (or rotate judges at home) and shouts “WHAAAT!?” to crown the funniest, smartest link.'
      },
      {
        fallbackUrl: '/assets/whaaat/whaaat-packaging.webp',
        alt: 'Whaaat!? tabletop card box with Red Hint Deck and Green Fundoo Match Deck',
        caption: '100% NCERT-sourced Nouns paired with imaginative Adjectives for Ages 7+ and groups of 3–10+.'
      }
    ],
    formats: [
      {
        formatType: 'online' as const,
        availabilityLabel: 'Online — Free',
        description: 'Open online format built for rapid, spontaneous creative pitches and lively warm-ups for individuals and families.',
        actionLabel: 'Enquire About Online Access',
        actionHref: '/contact'
      },
      {
        formatType: 'physical' as const,
        availabilityLabel: 'Physical Cards — B2B & B2C',
        description: 'Complete tabletop card sets with The Red Hint Deck (Nouns) & The Green Fundoo Match Deck (Adjectives) for schools and homes.',
        actionLabel: 'Request B2B / B2C Cards Info',
        actionHref: '/book-a-demo'
      }
    ],
    highlights: [
      {
        title: '100% NCERT-Sourced Vocabulary',
        description: 'The Red Hint Deck draws familiar people, places, and things straight from NCERT books for instant classroom relevance.'
      },
      {
        title: '4-Step Pitch & Judge Loop',
        description: 'FLIP a Red Noun, pick 1 of 5 secret Green Adjectives, pitch for 15–20 seconds, and earn the Judge’s shout of “WHAAAT!?”'
      },
      {
        title: 'Master Persuader & Team Pro-Tips',
        description: 'First to 5 Red Hint Cards wins Master Persuader; supports 4–6 classroom teams (30s huddle) and Bonus Grammar Challenges.'
      }
    ],
    learningDomain: [
      { skill: '100% NCERT-Sourced Vocabulary' },
      { skill: 'Spontaneous Persuasion & Reasoning' },
      { skill: 'Nouns & Adjectives in Sentences' },
      { skill: 'Classroom Icebreakers & Team Play' }
    ],
    typicalAgeRange: '7+',
    playerCountLabel: '3-10+ players (or 4-6 classroom teams)',
    sessionDurationLabel: '15-20 minutes',
    targetAudiences: ['Schools', 'Colleges & Universities', 'Coaching Institutes', 'Teachers', 'Families', 'Individuals'],
    answerCapsules: [
      {
        question: 'What decks are inside the Whaaat!? card game?',
        answer:
          'Whaaat!? includes two decks built around 100% NCERT-sourced vocabulary: The Red Hint Deck (Nouns covering people, places, and things from NCERT books) and The Green Fundoo Match Deck (Adjectives that spark creative explanations).'
      },
      {
        question: 'How do you play one round of Whaaat!??',
        answer:
          'Deal 5 secret Green Fundoo Match cards per player or team. The Judge flips a Red Hint Card (e.g., “A Banyan Tree”), players pick 1 Green Adjective (e.g., “Sneaky”) and take 15–20 seconds to pitch why it fits, and the Judge awards the Red Card to the best pitch before everyone draws back to 5.'
      },
      {
        question: 'How do players win Whaaat!? and become Master Persuader?',
        answer:
          'The first player or classroom team to persuade the Judge and collect 5 Red Hint Cards wins the game and earns the classroom crown of Master Persuader.'
      },
      {
        question: 'How do Big Class Team Mode and the Bonus Grammar Challenge work?',
        answer:
          'Teachers can split large classes into 4–6 teams—giving each team 30 seconds to whisper, pick 1 Green card, and send one speaker up to pitch—plus award a tie-breaker Bonus Grammar point when a student uses both Noun and Adjective in one complete, grammatically sound sentence.'
      },
      {
        question: 'How is Whaaat!? available to schools, educators, and families?',
        answer:
          'Whaaat!? is offered as a free online game for individual learners and families, alongside physical Red Hint & Green Fundoo Match card editions tailored for both B2B classroom workshops and B2C home play.'
      }
    ],
    sections: [
      {
        blockType: 'statsStrip',
        stats: [
          { value: '100%', label: 'NCERT-sourced vocabulary (Nouns & Adjectives)' },
          { value: 'Ages 7+', label: 'Accessible across schools, colleges & families' },
          { value: '3–10+', label: 'Players individually or in 4–6 classroom teams' },
          { value: '15–20', label: 'Minutes per full match (first to 5 cards)' },
          { value: '5 cards', label: 'Dealt face-down to every player or team' }
        ]
      },
      {
        blockType: 'comparisonTable',
        eyebrow: 'Classroom Impact Comparison',
        heading: 'Passive Vocabulary Lists vs. Whaaat!? Active Persuasion',
        subheading: 'How pairing familiar NCERT nouns with playful adjectives turns silent recall into confident spoken reasoning.',
        headers: [
          { label: 'Learning Dimension' },
          { label: 'Traditional Word Definitions' },
          { label: 'Whaaat!? Playbook Sessions' }
        ],
        rows: [
          { cells: [{ value: 'Vocabulary Source' }, { value: 'Isolated textbook memorization' }, { value: '100% NCERT-sourced Nouns paired with creative Adjectives' }] },
          { cells: [{ value: 'Speaking Stimulus' }, { value: 'Repeating fixed answers' }, { value: '15–20 second spontaneous pitch explaining a surprising link' }] },
          { cells: [{ value: 'Classroom Inclusion' }, { value: '1–2 vocal students answer' }, { value: '4–6 teams huddle for 30s and send rotating speakers up' }] },
          { cells: [{ value: 'Grammar Reinforcement' }, { value: 'Dry worksheet drills' }, { value: 'Bonus Grammar Challenge awards ties for clean Noun + Adjective sentences' }] }
        ]
      },
      {
        blockType: 'howTurnWorks',
        heading: 'How a round works',
        subtitle: 'Each round takes under two minutes around one tough Judge—zero textbook prep required.',
        diagramImageUrl: '/assets/whaaat/whaaat-classroom-round.webp',
        diagramImageAlt: 'Teacher acting as Judge with Red Hint Card while a student pitches a Green Fundoo Match link',
        steps: [
          {
            title: '1. FLIP! Reveal The Hint',
            description: 'The Judge flips over the top card of The Red Hint Deck and reads the NCERT Noun aloud—for example: “A Banyan Tree”.'
          },
          {
            title: '2. HMMM... Pick a Fundoo Match',
            description: 'Look at your 5 secret Green Adjective cards and choose 1 Green Fundoo Match card for the funniest or smartest link—e.g. “Sneaky”.'
          },
          {
            title: '3. BAM! Pitch Your Reason!',
            description: 'Take 15–20 seconds to convince the Judge: “A Banyan Tree is sneaky because its roots drop down quietly and secretly grow into a whole forest!”'
          },
          {
            title: '4. WHAAAT!? Judge & Reload!',
            description: 'The Judge shouts “WHAAAT!?” and awards the Red Hint Card to the best pitch. Everyone draws 1 new Green card back to 5 for the next round!'
          }
        ]
      },
      {
        blockType: 'scoringTable',
        heading: 'How you win & classroom pro-tips',
        rows: [
          { criterion: 'First player or team to collect 5 Red Hint Cards — Crowned Master Persuader', points: 5 },
          { criterion: 'Player pitch window (per round after flipping the Red Hint Card)', points: 20 },
          { criterion: 'Big Class Team Huddle (split into 4–6 teams, whisper & choose 1 speaker)', points: 30 },
          { criterion: 'Tie-breaker Bonus Grammar Challenge (full Noun + Adjective sentence)', points: 1 }
        ],
        calloutTitle: 'Bonus Grammar Challenge (Playbook Pro-Tip)',
        calloutBody:
          'Need a tie-breaker or a classroom grammar focus? Award a bonus point if a player uses both the Red Noun and Green Adjective in one complete, grammatically sound sentence.'
      },
      {
        blockType: 'imageText',
        eyebrow: 'Inside the Box & Setup',
        heading: 'What You Need & 60-Second Classroom Setup',
        theme: 'cream',
        imagePosition: 'left',
        imageFallbackUrl: '/assets/whaaat/whaaat-cards-pair.webp',
        imageAlt: 'Whaaat!? Red Hint Card A Banyan Tree matched with Green Fundoo Match Card Sneaky',
        paragraphs: [
          {
            text: 'Whaaat!? turns everyday NCERT nouns and vivid adjectives into a high-energy persuasion arena with almost zero teacher prep.'
          }
        ],
        bullets: [
          { text: 'The Red Hint Deck (Nouns): People, places, and things straight from NCERT books' },
          { text: 'The Green Fundoo Match Deck (Adjectives): Expressive describing words that spark creative links' },
          { text: 'Step 1 Setup — Pick the Judge: The Teacher starts as Judge (or rotate Judges each round at home)' },
          { text: 'Step 2 Setup — Deal the Matches: Shuffle the Green Deck and deal 5 secret cards face-down per player or team' },
          { text: 'Step 3 Setup — Prep the Hints: Place the Red Hint Deck face-down in front of the Judge' },
          { text: 'Mission Goal: First player or team to collect 5 Red Hint Cards becomes Master Persuader!' }
        ],
        ctaLabel: 'Download Whaaat!? Playbook PDF',
        ctaHref: 'https://drive.google.com/file/d/1W8Sy7mmJ287fK0Gj-R2RvvaA-6ktWhyi/view?usp=sharing'
      },
      {
        blockType: 'comparisonTable',
        eyebrow: 'Playbook Modes & Editions',
        heading: 'Home & Small Groups vs. Big Classroom Team Mode',
        subheading: 'Adapted effortlessly for school periods, college warm-ups, and family tables.',
        headers: [
          { label: 'Mode / Dimension' },
          { label: 'Home & Small Group (3–10+ Players)' },
          { label: 'Big Classroom Team Mode (4–6 Teams)' }
        ],
        rows: [
          { cells: [{ value: 'Judge Role' }, { value: 'Rotate Judges clockwise every round' }, { value: 'Teacher starts as Chief Judge' }] },
          { cells: [{ value: 'Thinking & Pitch' }, { value: 'Pick 1 Green card & pitch for 15–20 seconds' }, { value: 'Teams get 30s to whisper, pick 1 card & send 1 speaker up' }] },
          { cells: [{ value: 'Tie-Breaker Rule' }, { value: 'Judge awards the most convincing pitch' }, { value: 'Bonus Grammar Challenge: +1 pt for full Noun + Adjective sentence' }] },
          { cells: [{ value: 'Available Formats' }, { value: 'Online (Free) & B2C Home Card Sets' }, { value: 'B2B Classroom Card Packs & Workshops' }] }
        ]
      }
    ],
    ctaLabel: 'Explore Whaaat!?',
    ctaHref: '/games/whaaat'
  }
];

export const SEED_REDIRECTS = [
  { from: '/how-to-play', to: '/games/speak-up-step-up', type: '301' as const },
  { from: '/steps', to: '/games/speak-up-step-up', type: '301' as const },
  { from: '/free-game', to: '/games/speak-up-step-up', type: '301' as const },
  { from: '/for-schools-and-colleges', to: '/institutions', type: '301' as const }
];

export const SEED_OFFER = {
  eyebrow: 'BONUS GIFT',
  title: 'Get 40 phrasal verb cards as a gift',
  text: 'Book an institution demo and get Set 5 free: 40 phrasal verb cards, such as pick up and look forward to, in the kit and the app.',
  announcementText: 'Free bonus: Set 5 (40 phrasal verb cards) included with institution kits.',
  linkLabel: 'Book a free demo',
  linkUrl: '/book-a-demo',
  startsAtIst: '2026-12-01T00:00:00+05:30',
  endsAtIst: '2027-03-31T23:59:59+05:30',
  placements: ['announcement_bar', 'home_bonus', 'book_a_demo'] as Array<'announcement_bar' | 'home_bonus' | 'book_a_demo'>
};

export const SEED_FAQS = [
  {
    question: 'Do learners need to translate from their home language?',
    answer: lexicalParagraphs([
      'No. Players read the situation on the card, locate it on the one-line tense chart using the watch and symbol, and build their sentence directly in English.'
    ]),
    category: 'gameplay' as const,
    sortOrder: 1,
    showOnPages: ['resources', 'how-to-play'] as Array<'resources' | 'how-to-play' | 'for-schools-and-colleges' | 'book-a-demo'>
  },
  {
    question: 'Can mixed-ability learners play together in one group?',
    answer: lexicalParagraphs([
      'Yes. Each learner plays at their own Step (Starter through Star Speaker). The Step sets the tenses, sentence types, verb sets, and thinking timer for their turn.'
    ]),
    category: 'institutions' as const,
    sortOrder: 2,
    showOnPages: ['resources', 'for-schools-and-colleges', 'book-a-demo'] as Array<'resources' | 'how-to-play' | 'for-schools-and-colleges' | 'book-a-demo'>
  },
  {
    question: 'Does the free practice game work without internet in classrooms?',
    answer: lexicalParagraphs([
      'Yes. Once loaded, the standalone game runs locally in the browser with rule-based tense and verb-form checking, zero paid API keys, and local score sheets.'
    ]),
    category: 'kit_app' as const,
    sortOrder: 3,
    showOnPages: ['resources', 'for-schools-and-colleges'] as Array<'resources' | 'how-to-play' | 'for-schools-and-colleges' | 'book-a-demo'>
  },
  {
    question: 'What are the Red Hint Cards and Green Fundoo Match Cards in Whaaat!??',
    answer: lexicalParagraphs([
      'Whaaat!? pairs two 100% NCERT-sourced decks: The Red Hint Deck (Nouns covering people, places, and things from NCERT books) and The Green Fundoo Match Deck (Adjectives dealt 5 cards face-down per player or team). First to win 5 Red Hint Cards becomes Master Persuader.'
    ]),
    category: 'gameplay' as const,
    sortOrder: 4,
    showOnPages: ['resources'] as Array<'resources' | 'how-to-play' | 'for-schools-and-colleges' | 'book-a-demo'>
  },
  {
    question: 'How does Whaaat!? work for big classes of 20–40 students?',
    answer: lexicalParagraphs([
      'Split the class into 4–6 teams and have the Teacher start as Judge. Teams get 30 seconds to whisper, pick 1 Green Fundoo Match card, and send one speaker up to deliver a 15–20 second pitch—with a Bonus Grammar Challenge point for using both Noun and Adjective in one complete, grammatically sound sentence.'
    ]),
    category: 'institutions' as const,
    sortOrder: 5,
    showOnPages: ['resources', 'book-a-demo'] as Array<'resources' | 'how-to-play' | 'for-schools-and-colleges' | 'book-a-demo'>
  }
];

export const SEED_RESOURCES = [
  {
    title: 'Speak Up Step Up User Guide',
    description: '14 pages on how to play, score, run the five steps, and use the app. For trainers and teachers.',
    resourceType: 'pdf' as const,
    version: 'Version 2',
    publishedDate: '30 November 2026',
    fallbackUrl: '/assets/b43a94b5063135fa36378e4172a123ad.pdf',
    downloadFilename: 'Speak-Up-Step-Up-User-Guide-v2.pdf',
    fileSizeLabel: '4.6 MB',
    category: 'guide' as const,
    published: true
  },
  {
    title: 'Whaaat!? Official Playbook & User Guide',
    description: 'Complete classroom playbook covering Red Hint Cards (NCERT Nouns), Green Fundoo Match Cards (Adjectives), 4-step rounds, Master Persuader rules, and 4–6 team mode.',
    resourceType: 'pdf' as const,
    version: 'Playbook v1',
    publishedDate: '30 December 2026',
    fallbackUrl: 'https://drive.google.com/file/d/1W8Sy7mmJ287fK0Gj-R2RvvaA-6ktWhyi/view?usp=sharing',
    downloadFilename: 'Whaaat-Playbook-User-Guide.pdf',
    fileSizeLabel: '',
    category: 'guide' as const,
    published: true
  }
];

const TENSES_DATA = [
  { number: '1', name: 'Present indefinite', time: 'Present', aspect: 'Simple', symbolDescription: 'Three dots on present line (habit / general truth)', formula: 'V1 / V-s·es · don’t / doesn’t + V1', example: 'They play cricket every Sunday.' },
  { number: '2', name: 'Past simple', time: 'Past', aspect: 'Simple', symbolDescription: 'One dot in the past', formula: 'V2 · didn’t + V1', example: 'They won the match yesterday.' },
  { number: '3', name: 'Future', time: 'Future', aspect: 'Simple', symbolDescription: 'One dot in the future', formula: 'will + V1 / am-is-are going to + V1', example: 'They will finish the work tomorrow.' },
  { number: '4', name: 'Present progressive', time: 'Present', aspect: 'Progressive', symbolDescription: 'Wave across now', formula: 'am / is / are + V-ing', example: 'They are performing on stage.' },
  { number: '5', name: 'Past progressive', time: 'Past', aspect: 'Progressive', symbolDescription: 'Wave in the past', formula: 'was / were + V-ing', example: 'They were performing on stage.' },
  { number: '6', name: 'Present perfect', time: 'Present', aspect: 'Perfect', symbolDescription: 'Arc from past up to now', formula: 'has / have + V3', example: 'They have performed on stage.' },
  { number: '7', name: 'Past perfect', time: 'Past', aspect: 'Perfect', symbolDescription: 'Arc ending before a past point', formula: 'had + V3', example: 'They had left before we arrived.' },
  { number: '+', name: 'Modal verbs', time: 'Mood', aspect: 'Mood', symbolDescription: 'Branching future paths', formula: 'should / could / may / might + V1', example: 'They should practise every day.' }
];

const STEPS_LEVELS = [
  { number: 1, name: 'Starter', motto: 'Speak Out', color: '#1F6F8B', heightPx: 210, detail: 'Tenses 1–3 · + only · Set 1 · 45 seconds · Subjects I, you, we and they' },
  { number: 2, name: 'Talker', motto: 'Speak Clear', color: '#C2410C', heightPx: 240, detail: 'Tenses 1–4 · + − ? · Sets 1–2 · 30 seconds · He, she and it come in, for s/es' },
  { number: 3, name: 'Speaker', motto: 'Speak Smart', color: '#6B3FA0', heightPx: 270, detail: 'Tenses 1–7 · + − ? ! · Sets 1–3 · 20 seconds' },
  { number: 4, name: 'Presenter', motto: 'Speak Strong', color: '#2E7D32', heightPx: 300, detail: 'Tenses 1–7 and modal verbs · Sets 1–4 · 15 seconds · No clue words' },
  { number: 5, name: 'Star Speaker', motto: 'Fluent Speaker', color: '#A3133F', heightPx: 330, detail: 'Sets 1–5 · 10 seconds · No clue words, no Help, two sentences a turn' }
];

export function buildSeedPages(offerId: string | number) {
  return [
    {
      title: 'Home',
      slug: 'home',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'TRICKS | Classroom & Home Learning Games — Speak Up Step Up & Whaaat!?',
        description:
          'Play-based learning games by TRICKS for schools, colleges, teachers, and families—featuring Speak Up Step Up (spoken English & tenses) and Whaaat!? (spontaneous expression, free online & cards).'
      },
      blocks: [
        {
          blockType: 'tricksHero',
          eyebrow: 'TRICKS Learning Games Studio',
          heading: 'Crafting Confident Communicators.',
          subheading:
            'We bring fun into learning through thoughtfully designed games and engaging experiences.',
          primaryCtaLabel: 'Explore Our Games',
          primaryCtaHref: '/games',
          secondaryCtaLabel: 'Discover Our Approach',
          secondaryCtaHref: '/approach',
          liveRoundLabel: 'Try Sample Round',
          liveRoundHref: '/game.html'
        },
        {
          blockType: 'passiveToActive',
          eyebrow: 'Why Bring Fun Into Learning?',
          heading: 'From Passive Learning to Active Participation.',
          subheading:
            'Real retention starts when learners stop silently copying notes and begin thinking, deciding, and speaking together.',
          passiveLabel: 'Passive Classroom',
          passiveSummary:
            'Learners sit quietly in rows while textbooks stay closed on authentic everyday communication.',
          passiveImageUrl: '/assets/generated/classroom-passive.webp',
          activeLabel: 'Active Participation',
          activeSummary:
            'Tabletop cards spark turn-taking, discussion, spoken reasoning, and peer energy across every table.',
          activeImageUrl: '/assets/generated/classroom-active.webp'
        },
        {
          blockType: 'learningFlow',
          eyebrow: 'How TRICKS Makes Learning Happen',
          heading: 'Challenge → Play → Interaction → Expression → Learning',
          subheading:
            'Every TRICKS game pairs structured challenge with authentic turn-taking so expression feels effortless.',
          stages: [
            { stepLabel: 'Challenge', caption: 'A situation and verb prompt lands on the table.', visualKey: 'challenge' },
            { stepLabel: 'Play', caption: 'Card types turn choices into playful strategy.', visualKey: 'play' },
            { stepLabel: 'Interaction', caption: 'Small groups listen, prompt, and cheer.', visualKey: 'interaction' },
            { stepLabel: 'Expression', caption: 'Learners speak complete thoughts aloud.', visualKey: 'expression' },
            { stepLabel: 'Learning', caption: 'Five clear steps build durable speaking confidence.', visualKey: 'learning' }
          ]
        },
        {
          blockType: 'gamesPortfolio',
          eyebrow: 'Meet the Games',
          heading: 'Distinctive Learning Worlds Under One Roof.',
          subheading:
            'Every TRICKS game preserves its own gameplay mechanic and visual personality—united by active participation.'
        },
        {
          blockType: 'formatEcosystem',
          eyebrow: 'Different Ways to Play',
          heading: 'Physical, Hybrid, and Online.',
          subheading:
            'Explore how tactile classroom packs, connected hybrid rounds, and browser formats work across your timetable.'
        },
        {
          blockType: 'nepRelevance',
          eyebrow: 'NEP 2020 & Educational Relevance',
          heading: 'Rooted in NEP 2020 and Activity-Based Pedagogy.',
          subheading:
            'Aligned with the experiential philosophy outlined in India’s National Education Policy (NEP 2020) and NCERT’s Toy-Based Pedagogy Handbook.',
          imageUrl: '/assets/generated/nep-educators-scene.webp',
          disclosureNote:
            'Pedagogical alignment reference only; TRICKS does not claim government certification, affiliation, or endorsement.',
          concepts: [
            { title: 'Experiential Learning', summary: 'Learners speak and construct meaning by doing, turning abstract rules into real habits.' },
            { title: 'Joyful Learning', summary: 'Thoughtful challenge and friendly turns remove classroom hesitation and speaking fear.' },
            { title: 'Collaboration', summary: 'Small-group tables encourage peer prompting, active listening, and shared discovery.' },
            { title: 'Exploration', summary: 'Open prompt combinations reward curiosity instead of repetitive rote memorization.' }
          ]
        },
        {
          blockType: 'stakeholders',
          eyebrow: 'Built for Real Classrooms',
          heading: 'Contextual Value for Decision Makers, Educators & Families.',
          groups: [
            {
              audienceTag: 'Decision Makers',
              roles: 'Principals · Directors · University & College Administrations',
              headline: 'Bring engaging learning experiences to your institution.',
              ctaLabel: 'For Institutions',
              ctaHref: '/institutions'
            },
            {
              audienceTag: 'Academic Influencers',
              roles: 'HODs · Academic Heads · Curriculum Coordinators',
              headline: 'Connect learning objectives with active experiences.',
              ctaLabel: 'Our Approach',
              ctaHref: '/approach'
            },
            {
              audienceTag: 'Implementers',
              roles: 'Teachers · Trainers · Classroom Facilitators',
              headline: 'Make classroom activities easier to conduct and more engaging.',
              ctaLabel: 'Resources & Guides',
              ctaHref: '/resources'
            }
          ]
        },
        {
          blockType: 'dualConversion',
          institutionEyebrow: 'For Schools, Colleges & Institutions',
          institutionHeading: 'Bring TRICKS Learning Kits to Your Campus.',
          institutionBody:
            'Structured classroom game kits, teacher orientation resources, and tailored live institutional demonstrations.',
          institutionCtaLabel: 'Book an Institutional Demo',
          institutionCtaHref: '/book-a-demo',
          individualEyebrow: 'For Individuals & Families',
          individualHeading: 'Play Online or Explore Home Editions.',
          individualBody:
            'Try free online game experiences and discover physical card editions designed for confident communication.',
          individualCtaLabel: 'Explore Our Games',
          individualCtaHref: '/games'
        }
      ]
    },
    {
      title: 'Thoughtfully Designed Learning Games.',
      slug: 'games',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'Our Games | Speak Up Step Up & Whaaat!? — TRICKS',
        description:
          'Explore interactive learning games created by TRICKS — including Speak Up Step Up and Whaaat!? across Physical, Hybrid, and Online formats.'
      },
      blocks: [
        {
          blockType: 'cardsGrid',
          eyebrow: 'Educator Deep-Dive Guides',
          heading: 'Classroom Playbooks & Topic Hubs for Schools & Colleges',
          subheading: 'Practical guides on teaching English tenses without translation, NEP 2020 alignment, mixed-ability speaking, and college soft skills.',
          columns: '3',
          cards: [
            {
              badge: 'Classroom Method',
              title: 'Teach Tenses Without Translation',
              description: 'Use one time line and visual watch symbols so learners match real situations to seven everyday tenses directly in English.',
              linkLabel: 'Read Guide',
              linkHref: '/how-to-teach-tenses-without-translation'
            },
            {
              badge: 'Indian Schools',
              title: 'Classroom Speaking Activities',
              description: 'Run energetic 30–45 minute spoken English table rounds for 20–40 students across CBSE, ICSE, and State boards.',
              linkLabel: 'Explore Activities',
              linkHref: '/classroom-speaking-activities-indian-schools'
            },
            {
              badge: 'Policy & Practice',
              title: 'NEP 2020 & Toy-Based Pedagogy',
              description: 'Turn NCERT Toy-Based Pedagogy principles into ready-to-play tactile decks and structured group dialogue.',
              linkLabel: 'View Examples',
              linkHref: '/nep-2020-toy-based-pedagogy-examples'
            },
            {
              badge: 'Inclusive Grouping',
              title: 'Mixed-Ability Speaking Games',
              description: 'Let reluctant beginners and confident speakers share one board safely using the 5-step Starter-to-Star-Speaker ladder.',
              linkLabel: 'See How Steps Work',
              linkHref: '/mixed-ability-english-speaking-games'
            },
            {
              badge: 'Colleges & Universities',
              title: 'Spoken Fluency for Placements',
              description: 'Build spontaneous expression, timed articulation, and group discussion readiness using Whaaat!? and Speak Up Step Up.',
              linkLabel: 'Explore College Play',
              linkHref: '/spoken-english-game-for-college-placements'
            },
            {
              badge: 'Bonus Verb Set 5',
              title: 'Phrasal Verbs Classroom Activities',
              description: 'Help students master everyday phrasal verbs like pick up and look forward to inside real spoken situations.',
              linkLabel: 'Read Activity Guide',
              linkHref: '/phrasal-verbs-classroom-activities'
            }
          ]
        },
        {
          blockType: 'dualConversion'
        }
      ]
    },
    {
      title: 'Speak Up Step Up',
      slug: 'games/speak-up-step-up',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'Speak Up Step Up | Classroom English Speaking & Tense Card Game — TRICKS',
        description:
          'Teach 7 English tenses without translation using 68 situation cards, 200 verb cards, and 5 progressive steps. Built for schools, colleges & spoken English trainers.'
      },
      blocks: [
        {
          blockType: 'hero',
          eyebrow: '',
          heading: 'From English Knowledge to Confident Speaking',
          headingHighlight: 'Confident Speaking',
          subheading: 'A play-based, classroom-ready game that turns grammar and tenses into real speaking practice.',
          highlights: [
            { icon: 'target', text: 'Practice by doing' },
            { icon: 'layers', text: 'A structured 5-step journey' },
            { icon: 'classroom', text: 'Easy to use in your classroom' }
          ],
          primaryCtaLabel: 'Play a Game',
          primaryCtaSublabel: '(Try a Sample Round)',
          primaryCtaHref: '/game.html',
          secondaryCtaLabel: 'Explore the Card Game',
          secondaryCtaSublabel: '(Kit, Cards & Classroom Use)',
          secondaryCtaHref: '#kit-and-play',
          secondaryDownloadName: '',
          primaryImageFallbackUrl: '/assets/maascot.png',
          primaryImageAlt: 'Speak Up Step Up student mascot speaking aloud confidently',
          secondaryImageFallbackUrl: '/assets/gamebox2.png',
          secondaryImageAlt: 'Speak Up Step Up The English Speaking Card Game kit box with Habit, Fact, Ability and Request cards',
          showShowcase: true,
          showcaseCardsImageFallbackUrl: '/assets/situationcard.png',
          showcaseCardsImageAlt: 'Speak Up Situation card: Yesterday at the library',
          showcaseSituationTag: 'SITUATION',
          showcaseSituationText: 'Yesterday at the library',
          showcaseVerbTag: 'VERB',
          showcaseVerbWord: 'READ',
          showcaseSentenceBefore: 'I',
          showcaseSentenceHighlight: 'read',
          showcaseSentenceAfter: 'a book yesterday at the library.',
          showcaseSteps: [
            { number: '1', label: 'Starter', tone: 'teal' },
            { number: '2', label: 'Talker', tone: 'green' },
            { number: '3', label: 'Speaker', tone: 'gold' },
            { number: '4', label: 'Presenter', tone: 'orange' },
            { number: '5', label: 'Star Speaker', tone: 'purple' }
          ],
          showcaseRounds: [
            {
              tenseLabel: 'Past Tense',
              situationTag: 'SITUATION',
              situationBadge: '12',
              situationText: 'Yesterday at the library',
              scene: 'library',
              verbTag: 'VERB',
              verbWord: 'READ',
              sentenceBefore: 'I',
              correctVerb: 'read',
              verbOptions: 'read, reads, will read',
              sentenceAfter: 'a book yesterday at the library.',
              hint: '"Yesterday" signals Simple Past Tense.',
              stepNumber: 1
            },
            {
              tenseLabel: 'Habit • Present',
              situationTag: 'SITUATION',
              situationBadge: 'AM',
              situationText: 'Every morning in class',
              scene: 'morning',
              verbTag: 'VERB',
              verbWord: 'SPEAK',
              sentenceBefore: 'We',
              correctVerb: 'speak',
              verbOptions: 'spoke, speak, will speak',
              sentenceAfter: 'English together every morning.',
              hint: '"Every morning" signals a Present Habit.',
              stepNumber: 2
            },
            {
              tenseLabel: 'Future Tense',
              situationTag: 'SITUATION',
              situationBadge: '24',
              situationText: 'Tomorrow on stage',
              scene: 'school',
              verbTag: 'VERB',
              verbWord: 'PRESENT',
              sentenceBefore: 'She',
              correctVerb: 'will present',
              verbOptions: 'presents, presented, will present',
              sentenceAfter: 'her project tomorrow on stage.',
              hint: '"Tomorrow" points ahead to Future Tense.',
              stepNumber: 4
            },
            {
              tenseLabel: 'In Progress • Now',
              situationTag: 'SITUATION',
              situationBadge: 'NOW',
              situationText: 'Right now with friends',
              scene: 'classroom',
              verbTag: 'VERB',
              verbWord: 'PRACTICE',
              sentenceBefore: 'Our class',
              correctVerb: 'is practicing',
              verbOptions: 'practiced, is practicing, will practice',
              sentenceAfter: 'speaking confidently right now!',
              hint: '"Right now" signals Present Continuous.',
              stepNumber: 5
            }
          ]
        },
        {
          blockType: 'statsStrip',
          stats: [
            { value: '68', label: 'situation cards' },
            { value: '200', label: 'verb cards, with 40 phrasal verbs' },
            { value: '7', label: 'tenses on one time line' },
            { value: '5', label: 'steps, Starter to Star Speaker' },
            { value: '2–6', label: 'players, 30–45 minutes a game' }
          ]
        },
        {
          blockType: 'comparisonTable',
          eyebrow: 'Classroom Impact Comparison',
          heading: 'Traditional Grammar Drills vs. Speak Up Step Up Active Play',
          subheading: 'How structured game mechanics replace silent worksheet memorization with real classroom speaking.',
          headers: [
            { label: 'Classroom Dimension' },
            { label: 'Traditional Tense Worksheets' },
            { label: 'Speak Up Step Up Classroom Kit' }
          ],
          rows: [
            { cells: [{ value: 'Mental Process' }, { value: 'Home-language translation & rule recall' }, { value: 'Direct time-line visual matching in English' }] },
            { cells: [{ value: 'Learner Role' }, { value: 'Silent written fill-in-the-blanks' }, { value: 'Timed spoken turn under a 30-second timer' }] },
            { cells: [{ value: 'Mixed-Ability Groups' }, { value: 'One rigid difficulty for whole class' }, { value: '5 Steps (Starter to Star Speaker) in one game' }] },
            { cells: [{ value: 'Verb Recall' }, { value: 'Passive chart reading' }, { value: '200 verb cards prompting active V1 / s·es / V2 / V3 recall' }] }
          ]
        },
        {
          blockType: 'video',
          heading: 'Watch the game in a real class',
          videoUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
          caption: 'Sample YouTube embed — update this URL in CMS Admin (/admin) with your classroom demo video.'
        },
        {
          blockType: 'howTurnWorks',
          heading: 'How a turn works',
          subtitle: 'A turn takes under two minutes. Players take turns clockwise.',
          diagramImageUrl: '/assets/2945be5fc0018b815f775570831254e9.webp',
          diagramImageAlt: 'Six steps of a turn: draw a card, get a verb, think, speak, score, next player',
          steps: [
            { title: '1. Draw a card', description: 'Read the situation, the time on the watch and the sentence type aloud.' },
            { title: '2. Get a verb', description: 'The trainer slides over a verb card, word side up. The player sees only the verb.' },
            { title: '3. Think', description: 'Turn the 30-second sand timer. The player works out the tense and the verb form.' },
            { title: '4. Speak', description: 'Say one sentence that uses the verb, fits the situation and matches the sentence type.' },
            { title: '5. Score', description: 'The trainer gives a score out of 10 and one line of feedback.' },
            { title: '6. Pass on', description: 'The card goes to the bottom of the pile, and the next player takes a turn.' }
          ]
        },
        {
          blockType: 'scoringTable',
          heading: 'How a turn is scored',
          rows: [
            { criterion: 'The right tense for the situation and time', points: 4 },
            { criterion: 'The correct form of the verb (V1, s/es, V2 or V3)', points: 2 },
            { criterion: 'The right sentence type (+, −, ? or !)', points: 2 },
            { criterion: 'Grammar and sense', points: 2 }
          ],
          calloutTitle: 'Help costs 2 points',
          calloutBody: 'The verb forms are never given for free. Recalling them, especially the s/es form, is part of the practice.'
        },
        {
          blockType: 'tenseShowcase',
          heading: 'The big idea: one time line, seven tenses',
          introParagraphs: [
            { text: 'English time runs on one line: past, present and future. Each time has up to three aspects: simple (the plain fact), progressive (in the middle of happening) and perfect (looking back from a point). Seven of these cover most everyday spoken English.' },
            { text: 'Players never translate. They read the situation on the card, find its place on the time line, and the tense follows.' }
          ],
          chartImageUrl: '/assets/6b883336139557695499fafbe937cc96.webp',
          chartImageAlt: 'Tense chart: seven tenses arranged by past, present and future, and by simple, progressive and perfect aspect',
          symbolsHeading: 'A symbol for every tense',
          symbolsBody: 'Each symbol is a short time line with “now” as a dashed line. A dot is one action, three dots a habit, a wave something in progress, and an arc something done up to a point. The same symbol is on the poster, every situation card and the app, so learners match a card to the chart without words.',
          symbolsImageUrl: '/assets/318403188c868419cb27a51263522ad8.webp',
          symbolsImageAlt: 'The symbols for the seven tenses and modal verbs',
          tenses: TENSES_DATA
        },
        {
          blockType: 'cardsShowcase',
          situationsHeading: '68 situation cards',
          situationsBody: '17 situations, each on four cards. The situation and the watch tell the player which tense to use: an old pocket watch for the past, a wristwatch for the present and a smartwatch for the future.',
          situationsImageUrl: '/assets/bf587ffae4e77625667522141530ac11.webp',
          situationsImageAlt: 'A situation card, EXPERIENCE, with its parts labelled',
          situations: ['HABIT', 'FACT', 'ABILITY', 'REQUEST', 'POSSESSION', 'MANDATORY', 'EVENT', 'PLAN', 'PROMISE', 'NOW', 'HAPPENING', 'EXPERIENCE', 'FLASHBACK', 'ADVICE', 'OPTION', 'HOPE', 'POSSIBILITY'].map(name => ({ name })),
          sentenceTypesHeading: 'Four sentence types: the same idea, four ways',
          sentenceTypesImageUrl: '/assets/b4126e9ccb2dd28c261cfbd2ef47bb68.webp',
          sentenceTypesImageAlt: 'The four NOW cards: Statement, Negative, Question and Expression',
          sentenceTypes: [
            { title: '+ Statement', example: 'They are performing on stage.' },
            { title: '− Negative', example: 'They aren’t performing on stage.' },
            { title: '? Question', example: 'Are they performing on stage?' },
            { title: '! Expression', example: 'Oh! So they’re performing on stage!' }
          ],
          verbsHeading: '200 verb cards in five sets',
          verbsBody: 'The word side shows only the verb, so players recall its forms and meaning on their own. The answer side shows the forms (V1, s/es, V2, V3) with examples, a picture and the meanings.',
          verbsImageUrl: '/assets/2908c792314766074884aa92c4021b0b.webp',
          verbsImageAlt: 'Verb cards: go, buy, speak, drive and pick up',
          verbSets: [
            { setNumber: '1', theme: 'Everyday essentials', examples: 'have, go, make, think, take, give', highlight: false },
            { setNumber: '2', theme: 'Daily life, home and money', examples: 'wake, eat, cook, buy, pay, choose', highlight: false },
            { setNumber: '3', theme: 'Talking, thinking and learning', examples: 'speak, explain, remember, learn, plan', highlight: false },
            { setNumber: '4', theme: 'Moving, senses and action', examples: 'drive, travel, watch, catch, win, change', highlight: false },
            { setNumber: '5', theme: 'Phrasal verbs (bonus set)', examples: 'get up, pick up, run out of, look after, give up', highlight: true }
          ]
        },
        {
          blockType: 'stepsProgression',
          heading: 'Five steps, Starter to Star Speaker',
          subtitle: 'Every learner plays at one of five steps, so a mixed group can play together, each learner at their own step. The step sets the tenses, sentence types, verb sets and thinking time.',
          levels: STEPS_LEVELS,
          certificateHeading: 'A certificate for every step',
          certificateBody: 'A learner clears a step with an average of 8 or more out of 10 over their last 20 turns at that step, using Help no more than twice. They then move up. Each certificate comes in that step’s colour, with the learner’s title and motto, the date and a certificate number. The trainer and the institution sign it.',
          certificateImageUrl: '/assets/99634831a6980f95bc3c8124d9b2b04b.jpg',
          certificateImageAlt: 'Five step certificates: Starter, Talker, Speaker, Presenter and Star Speaker'
        },
        {
          blockType: 'imageText',
          eyebrow: 'DIGITAL & HYBRID COMPANION',
          heading: 'The whole game on one phone',
          theme: 'dark',
          imagePosition: 'left',
          imageFallbackUrl: '/assets/d5e9abd90cb3f32bdfed76cd1e6c589b.webp',
          imageAlt: 'The Speak Up companion round and leaderboard',
          bullets: [
            { text: 'Deals a situation card and a verb, with no repeats until all 40 verbs come up' },
            { text: 'Starts the thinking timer by itself' },
            { text: 'Learners speak into the microphone, or type' },
            { text: 'Instant grammar and tense checking suggests a score and feedback' },
            { text: 'The leaderboard ranks players by points, accuracy and streaks' },
            { text: 'Moves learners up the five steps, and prints a certificate when a learner clears a step' }
          ],
          ctaLabel: 'Try sample round today',
          ctaHref: '/game.html'
        },
        {
          blockType: 'featureGrid',
          heading: 'Classroom formats & what’s in the kit',
          styleVariant: 'bordered',
          items: [
            { title: 'First steps', description: 'New learners: tenses 1 to 3, Statement cards and Set 1.' },
            { title: 'Full game', description: 'Learners who know all 7 tenses: all 68 cards and all four sentence types.' },
            { title: 'Team play', description: 'Classes of 20–40: teams of 4–6, with a new speaker every turn.' },
            { title: '68 situation + 200 verb cards', description: 'Full card decks with 30-second sand timer, score sheets, tense poster, user guide, and carry bag.' },
            { title: 'Speed round', description: 'Confident speakers get 10 seconds to think, and lose a point for going over.' }
          ]
        },
        {
          blockType: 'offerBanner',
          offer: offerId,
          includeInlineSignupForm: true
        }
      ]
    },
    {
      title: 'Our Approach',
      slug: 'approach',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'Our Approach | Play-Based Active Learning — TRICKS',
        description:
          'How TRICKS designs play-based learning experiences that turn passive classrooms into active communication workshops.'
      },
      blocks: [
        {
          blockType: 'passiveToActive',
          eyebrow: 'Philosophy & Design',
          heading: 'Why We Bring Play Into Serious Classrooms.',
          subheading:
            'Understanding a concept on paper rarely builds fluency in conversation. Play creates a safe, structured loop where every learner tries, speaks, listens, and adjusts.'
        },
        {
          blockType: 'learningFlow',
          eyebrow: 'Core Learning Engine',
          heading: 'Challenge → Play → Interaction → Expression → Learning'
        },
        {
          blockType: 'richText',
          heading: 'Designed for Real Classrooms, Not Passive Screens',
          background: 'cream',
          content: lexicalParagraphs([
            'Across schools, colleges, and training programs, learners often memorize definitions yet hesitate to express themselves aloud.',
            'TRICKS approaches communication through game design: tangible card choices, clear visual constraints, balanced pacing, and social peer encouragement that lower speaking anxiety without losing academic rigor.',
            'Whether implemented with physical card packs, upcoming hybrid tools, or free digital experiences, every TRICKS game connects learning outcomes directly to human interaction.'
          ])
        },
        {
          blockType: 'cardsGrid',
          eyebrow: 'Educator Deep-Dive Guides',
          heading: 'Classroom Playbooks & Topic Hubs for Schools & Colleges',
          subheading: 'Practical guides on teaching English tenses without translation, NEP 2020 alignment, mixed-ability speaking, and college soft skills.',
          columns: '3',
          cards: [
            {
              badge: 'Classroom Method',
              title: 'Teach Tenses Without Translation',
              description: 'Use one time line and visual watch symbols so learners match real situations to seven everyday tenses directly in English.',
              linkLabel: 'Read Guide',
              linkHref: '/how-to-teach-tenses-without-translation'
            },
            {
              badge: 'Indian Schools',
              title: 'Classroom Speaking Activities',
              description: 'Run energetic 30–45 minute spoken English table rounds for 20–40 students across CBSE, ICSE, and State boards.',
              linkLabel: 'Explore Activities',
              linkHref: '/classroom-speaking-activities-indian-schools'
            },
            {
              badge: 'Policy & Practice',
              title: 'NEP 2020 & Toy-Based Pedagogy',
              description: 'Turn NCERT Toy-Based Pedagogy principles into ready-to-play tactile decks and structured group dialogue.',
              linkLabel: 'View Examples',
              linkHref: '/nep-2020-toy-based-pedagogy-examples'
            },
            {
              badge: 'Inclusive Grouping',
              title: 'Mixed-Ability Speaking Games',
              description: 'Let reluctant beginners and confident speakers share one board safely using the 5-step Starter-to-Star-Speaker ladder.',
              linkLabel: 'See How Steps Work',
              linkHref: '/mixed-ability-english-speaking-games'
            },
            {
              badge: 'Colleges & Universities',
              title: 'Spoken Fluency for Placements',
              description: 'Build spontaneous expression, timed articulation, and group discussion readiness using Whaaat!? and Speak Up Step Up.',
              linkLabel: 'Explore College Play',
              linkHref: '/spoken-english-game-for-college-placements'
            },
            {
              badge: 'Bonus Verb Set 5',
              title: 'Phrasal Verbs Classroom Activities',
              description: 'Help students master everyday phrasal verbs like pick up and look forward to inside real spoken situations.',
              linkLabel: 'Read Activity Guide',
              linkHref: '/phrasal-verbs-classroom-activities'
            }
          ]
        },
        {
          blockType: 'dualConversion'
        }
      ]
    },
    {
      title: 'Learning Through Games',
      slug: 'learning-through-games',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'Learning Through Games | Experiential Communication — TRICKS',
        description:
          'Explore how structured game mechanics activate active participation, collaborative reasoning, and lasting retention.'
      },
      blocks: [
        {
          blockType: 'learningFlow',
          eyebrow: 'How Games Change the Room',
          heading: 'From Hesitant Watching to Confident Participation'
        },
        {
          blockType: 'nepRelevance',
          eyebrow: 'Pedagogical Foundation',
          heading: 'Activity-Based Play Grounded in NEP 2020 & NCERT Toy-Based Pedagogy'
        },
        {
          blockType: 'dualConversion'
        }
      ]
    },
    {
      title: 'NEP 2020 Alignment',
      slug: 'nep-2020',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'NEP 2020 & Toy-Based Pedagogy Alignment | TRICKS',
        description:
          'How TRICKS tabletop and digital learning games align with the experiential and joyful pedagogy of NEP 2020 and NCERT’s Toy-Based Pedagogy Handbook.'
      },
      blocks: [
        {
          blockType: 'nepRelevance',
          eyebrow: 'Policy & Classroom Practice',
          heading: 'Bridging NEP 2020 Experiential Pedagogy and Everyday Teaching.'
        },
        {
          blockType: 'richText',
          heading: 'Our Pedagogical Alignment Framework',
          background: 'cream',
          content: lexicalParagraphs([
            'India’s National Education Policy (NEP 2020) and NCERT’s Toy-Based Pedagogy Handbook highlight experiential, inquiry-driven, joyful, and collaborative learning across foundational, preparatory, middle, and higher levels.',
            'TRICKS learning games support teachers by putting ready-to-play tactile decks, visual timelines, and structured peer rounds straight onto classroom tables.',
            'Disclosure: References to NEP 2020 and NCERT frameworks describe pedagogical philosophy alignment only; TRICKS does not claim government endorsement, affiliation, or official certification.'
          ])
        },
        {
          blockType: 'stakeholders'
        },
        {
          blockType: 'dualConversion'
        }
      ]
    },
    {
      title: 'For Institutions',
      slug: 'institutions',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'For Schools, Colleges & Universities | TRICKS Institutional Solutions',
        description:
          'Classroom card kits, educator orientation, and structured learning games for school principals, HODs, colleges, and training programs.'
      },
      blocks: [
        {
          blockType: 'stakeholders',
          eyebrow: 'Institutional Partnerships',
          heading: 'Built for Decision Makers, Academic Heads & Teaching Teams'
        },
        {
          blockType: 'featureGrid',
          heading: 'What your institution receives with Speak Up Step Up',
          background: 'cream',
          styleVariant: 'institution',
          items: [
            { title: 'A kit for each batch', description: '68 situation cards, 200 verb cards, sand timer, score sheets, user guide, and tense poster in one carry bag' },
            { title: 'Companion practice workflows', description: 'Offline-capable practice tool alongside physical tabletop classroom kits' },
            { title: 'Five-step level tracking', description: 'Starter through Star Speaker progression with printable certificates' },
            { title: 'Trainer & teacher orientation', description: 'Concise facilitation briefing so your own faculty can run energetic sessions' },
            { title: 'B2B Whaaat!? card sets', description: 'Ask our team about institutional tabletop card editions of Whaaat!?' }
          ],
          ctaCardEyebrow: 'INSTITUTIONAL DEMO SESSION',
          ctaCardHeading: 'See TRICKS games live with your learners',
          ctaCardBody: 'Book a 45-minute live demonstration session for your school, college, or institute.',
          ctaCardButtonLabel: 'Book an Institutional Demo',
          ctaCardButtonHref: '/book-a-demo'
        },
        {
          blockType: 'formatEcosystem',
          eyebrow: 'Deployment Modes',
          heading: 'Flexible Formats for Any Timetable'
        },
        {
          blockType: 'offerBanner',
          offer: offerId,
          includeInlineSignupForm: false
        }
      ]
    },
    {
      title: '45-Minute Classroom Lesson Plan & Teacher Facilitation Guide',
      slug: 'teacher-resources',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: '45-Minute Classroom Lesson Plan & Teacher Facilitation Guide | TRICKS',
        description:
          'Step-by-step 45-minute spoken English lesson plan for classes of 20-40 students using Whaaat!? warm-ups and Speak Up Step Up team turns.'
      },
      blocks: [
        {
          blockType: 'richText',
          heading: '45-Minute Classroom Lesson Plan & Teacher Facilitation Guide',
          background: 'cream',
          content: lexicalParagraphs([
            'Teachers can run an active TRICKS speaking period inside a standard 45-minute bell schedule with zero native-language translation: begin with a 5-minute Whaaat!? spontaneous warm-up, introduce the one-line tense chart for 7 minutes, run team Speak Up Step Up turns across tables of 4-6 students, and close with scoring feedback.',
            'Looking for downloadable PDF manuals and general FAQs? Visit our Resources & Guides library anytime.'
          ])
        },
        {
          blockType: 'comparisonTable',
          eyebrow: 'Bell-to-Bell Classroom Schedule',
          heading: 'How to Run a 45-Minute Session for 20-40 Students',
          subheading: 'Structured pacing that gives every bench speaking turns without losing classroom discipline.',
          headers: [
            { label: 'Time Window' },
            { label: 'Classroom Activity' },
            { label: 'Teacher Action' }
          ],
          rows: [
            { cells: [{ value: '00–05 min' }, { value: 'Whaaat!? Spontaneous Warm-Up' }, { value: 'Call quick spontaneous prompts to lower hesitation and break classroom silence.' }] },
            { cells: [{ value: '05–12 min' }, { value: 'Time-Line & Turn Demo' }, { value: 'Show the 12x18 tense poster and model one Situation + Verb spoken turn.' }] },
            { cells: [{ value: '12–37 min' }, { value: 'Team Speak Up Step Up Rounds' }, { value: 'Split class into teams of 4-6; rotate speaker every turn with the 30s sand timer.' }] },
            { cells: [{ value: '37–45 min' }, { value: 'Scoring Review & Step Feedback' }, { value: 'Award points out of 10 (tense 4, verb 2, type 2, sense 2) and track step progress.' }] }
          ]
        },
        {
          blockType: 'accordion',
          eyebrow: 'Facilitator Playbook Q&A',
          heading: 'Common Classroom Facilitation Questions',
          items: [
            {
              title: 'How does a single teacher manage a class of 30 to 40 students?',
              body: 'Divide the room into teams of 4-6 learners around tables. Each turn lasts under two minutes, with a fresh speaker stepping forward every round while teammates track time and sentence sense.'
            },
            {
              title: 'Should students see the verb forms before speaking?',
              body: 'No. Slide the verb card word-side up so learners recall V1, s/es, V2, or V3 themselves. Using Help on the back is available anytime at a 2-point deduction so fluency stays honest.'
            },
            {
              title: 'Which Steps work best for beginners vs. confident speakers?',
              body: 'Start hesitant learners at Step 1 (Starter: tenses 1-3, Statements only, Set 1 verbs, 45 seconds) and challenge fluent speakers at Steps 4-5 (10-15 seconds, modals and phrasal verbs).'
            }
          ]
        },
        {
          blockType: 'ctaBanner',
          heading: 'Download the Printable User Guides & Score Sheets',
          body: 'Access the 14-page Speak Up Step Up User Guide PDF, Whaaat!? User Guide, or book a live 45-minute demo with your learners.',
          buttonLabel: 'Open Resources & PDFs',
          buttonHref: '/resources',
          variant: 'gold'
        }
      ]
    },
    {
      title: 'Book a Demo',
      slug: 'book-a-demo',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'Book an Institutional Demo | TRICKS Learning Games',
        description:
          'Schedule a live classroom demo session of TRICKS learning games—including Speak Up Step Up and Whaaat!?—with your learners.'
      },
      blocks: [
        {
          blockType: 'formBlock',
          formType: 'demo',
          heading: 'Book a free demo for your institution',
          subheading: 'Tell us about your learners. Our team will reach out within one business day to schedule a 45-minute live session.',
          submitLabel: 'Book a demo'
        },
        {
          blockType: 'offerBanner',
          offer: offerId,
          includeInlineSignupForm: false
        }
      ]
    },
    {
      title: 'Resources & Guides',
      slug: 'resources',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'Resources, Educator Guides & FAQs | TRICKS',
        description:
          'Download the Speak Up Step Up User Guide PDF, explore classroom facilitation materials, and review answers for educators.'
      },
      blocks: [
        {
          blockType: 'resourceList',
          heading: 'Resources & Educator Guides',
          subtitle: 'Download trainer guides, classroom rules, and printable materials.'
        },
        {
          blockType: 'faqList',
          heading: 'Frequently asked questions'
        }
      ]
    },
    {
      title: 'About TRICKS',
      slug: 'about',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'About TRICKS | Crafting Confident Communicators',
        description:
          'Meet the gamified learning studio behind Speak Up Step Up and Whaaat!?, founded to bring joyful active participation to learners across India.'
      },
      blocks: [
        {
          blockType: 'richText',
          heading: 'About TRICKS — Crafting Confident Communicators.',
          background: 'cream',
          content: lexicalParagraphs([
            'TRICKS is a gamification-based learning company founded by Ashish Khurana (Tricks – Let’s Connect the Dots) to make communication and skill development genuinely active, joyful, and confident.',
            'Growing out of classroom work with around 700 learners across Mumbai, Nashik, Delhi NCR, Haryana, Kerala, and Bihar, TRICKS builds games where participation replaces hesitation.',
            'Today, the TRICKS portfolio includes Speak Up Step Up—turning English grammar and seven everyday tenses into natural conversation without translation—and Whaaat!?, available free online alongside physical card packs for classrooms and families.'
          ])
        },
        {
          blockType: 'nepRelevance'
        },
        {
          blockType: 'dualConversion'
        }
      ]
    },
    {
      title: 'Contact',
      slug: 'contact',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'Contact Us | TRICKS Learning Games',
        description:
          'Connect with the TRICKS team by phone, WhatsApp, email, or online enquiry for institutional kits, B2B/B2C Whaaat!? cards, or demos.'
      },
      blocks: [
        {
          blockType: 'contactCard',
          heading: 'Talk to the TRICKS team',
          body: 'Our team works in Mumbai, Nashik, Delhi NCR, Haryana, Kerala and Bihar.'
        },
        {
          blockType: 'formBlock',
          formType: 'general',
          heading: 'Send a general enquiry',
          subheading: 'Share your question and either a phone number or email address.',
          submitLabel: 'Send message'
        }
      ]
    },
    {
      title: 'Privacy Policy',
      slug: 'privacy-policy',
      _status: 'published',
      reviewStatus: 'approved',
      noindex: true,
      meta: {
        title: 'Privacy Policy | TRICKS',
        description: 'How TRICKS collects, uses, and protects enquiry data under India’s Digital Personal Data Protection Act.'
      },
      blocks: [
        {
          blockType: 'richText',
          heading: 'Privacy Policy (DPDP Act 2023 Compliant)',
          content: lexicalParagraphs([
            'Effective date: 7 December 2026.',
            'What we collect: When you submit a demo, contact, or waitlist form across TRICKS and Speak Up Step Up properties, we collect your name, phone/WhatsApp number, optional email address, institution details, city/state, and consent record.',
            'Why we collect it: Strictly to respond to your enquiry, schedule classroom demos, and share institutional plans via our CRM and team inbox.',
            'Children’s privacy: Our public enquiry forms are intended for adult educators, school/college administrators, trainers, and parents — we do not knowingly collect personal data from children on public forms.',
            'Your rights: You may request access, correction, withdrawal of consent, or erasure of your website enquiry data at any time by writing to hello@speakupstepup.com.'
          ])
        }
      ]
    },
    {
      title: 'Terms of Use',
      slug: 'terms',
      _status: 'published',
      reviewStatus: 'approved',
      noindex: true,
      meta: {
        title: 'Terms of Use | TRICKS',
        description: 'Terms of use for the TRICKS website, Speak Up Step Up, Whaaat!?, and classroom learning materials.'
      },
      blocks: [
        {
          blockType: 'richText',
          heading: 'Terms of Use',
          content: lexicalParagraphs([
            'All card designs, tense symbols, user guides, brand marks, and educational materials on this website are owned by TRICKS (Tricks – Let’s Connect the Dots).',
            'Institutional kits, B2B/B2C editions, and licensing plans are governed by the written agreement shared after your consultation or demo session.'
          ])
        }
      ]
    },
    {
      title: 'How to Teach English Tenses Without Translation',
      slug: 'how-to-teach-tenses-without-translation',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'How to Teach English Tenses Without Translation | Classroom Guide — TRICKS',
        description:
          'Teach seven everyday English tenses directly through one visual time line and real-life situation cards instead of home-language translation drills.'
      },
      blocks: [
        {
          blockType: 'richText',
          heading: 'How to Teach English Tenses Without Home-Language Translation',
          background: 'cream',
          content: lexicalParagraphs([
            'Teaching English tenses without translation works by anchoring grammar to visual time instead of memorized native-language formulas: in Speak Up Step Up, learners read a real situation card, locate its Past-Present-Future watch cue and symbol on one time line, recall a verb card, and speak a full sentence aloud in 30 seconds.',
            'When learners stop converting sentences word-by-word from their mother tongue, hesitation drops and spoken accuracy becomes a natural reflex.'
          ])
        },
        {
          blockType: 'comparisonTable',
          eyebrow: 'Method Comparison',
          heading: 'Translation Method vs. Visual Time-Line Play',
          headers: [
            { label: 'Stage of Thinking' },
            { label: 'Translation-Based Teaching' },
            { label: 'Time-Line Visual Play (Speak Up Step Up)' }
          ],
          rows: [
            { cells: [{ value: '1. Situation Cue' }, { value: 'Student hears a native-language phrase' }, { value: 'Student reads a real Situation card (e.g., HABIT, NOW, EXPERIENCE)' }] },
            { cells: [{ value: '2. Tense Selection' }, { value: 'Mentally translates suffix rules' }, { value: 'Matches the watch & dot/wave/arc symbol directly on the chart' }] },
            { cells: [{ value: '3. Sentence Building' }, { value: 'Reads pre-printed options silently' }, { value: 'Recalls V1 / s·es / V2 / V3 from a single Verb card' }] },
            { cells: [{ value: '4. Output' }, { value: 'Written worksheet test' }, { value: 'Spoken turn scored out of 10 in front of peers' }] }
          ]
        },
        {
          blockType: 'accordion',
          eyebrow: 'Teacher Q&A',
          heading: 'Questions About Teaching Tenses Without Translation',
          items: [
            {
              title: 'How can beginners understand which tense to pick without explaining rules in their native language?',
              body: 'Each Situation card carries an intuitive watch visual (pocket watch for past, wristwatch for present, smartwatch for future) plus a shared symbol on the one-line chart so learners recognize time visually.'
            },
            {
              title: 'Which seven tenses cover everyday spoken English?',
              body: 'Speak Up Step Up covers Present Indefinite, Past Simple, Future Simple, Present Progressive, Past Progressive, Present Perfect, and Past Perfect—plus Modal Verbs at higher steps.'
            }
          ]
        },
        {
          blockType: 'dualConversion'
        }
      ]
    },
    {
      title: 'Classroom Speaking Activities for Indian Schools',
      slug: 'classroom-speaking-activities-indian-schools',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'Classroom Speaking Activities for Indian Schools | TRICKS Learning Games',
        description:
          'Structured 30-45 minute English speaking and spontaneous expression activities for Indian school classrooms of 20-40 students using card & board games.'
      },
      blocks: [
        {
          blockType: 'richText',
          heading: 'Classroom Speaking Activities Built for Indian Schools (20–40 Students)',
          background: 'cream',
          content: lexicalParagraphs([
            'The most effective classroom speaking activities for Indian schools give shy and vocal learners equal speaking turns inside a regular 30 to 45 minute period. TRICKS combines Whaaat!? spontaneous warm-ups with Speak Up Step Up team rounds so groups of 4-6 learners actively construct sentences, listen to peers, and build speaking confidence together.',
            'Built around tactile decks, sand timers, and simple point rubrics, facilitators run energetic sessions without needing constant tech setup.'
          ])
        },
        {
          blockType: 'comparisonTable',
          eyebrow: 'Format Options by Class Size',
          heading: 'Choosing the Right Speaking Setup for Your Timetable',
          headers: [
            { label: 'Class Size' },
            { label: 'Recommended Format' },
            { label: 'Turn Structure' }
          ],
          rows: [
            { cells: [{ value: '2–6 Learners (Remedial / Club)' }, { value: 'Direct Tabletop Play' }, { value: 'Individual clockwise turns with 10-45s timer per Step' }] },
            { cells: [{ value: '20–40 Learners (Regular Period)' }, { value: 'Team Play (4–6 per group)' }, { value: 'New speaker rotates every turn; classmates verify sentence sense' }] },
            { cells: [{ value: '5-Min Period Opener' }, { value: 'Whaaat!? Icebreaker Round' }, { value: 'Rapid spontaneous expression prompt to activate attention' }] }
          ]
        },
        {
          blockType: 'accordion',
          eyebrow: 'School Admin & Teacher FAQs',
          heading: 'Frequently Asked Questions from Schools',
          items: [
            {
              title: 'Can these speaking activities run without classroom internet or projectors?',
              body: 'Yes. The physical kits work 100% offline in any classroom, and the standalone companion sample game also runs offline once loaded in a browser.'
            },
            {
              title: 'What is included in an institutional Speak Up Step Up kit?',
              body: 'Each kit comes in a zipped bag with 68 situation cards, 200 verb cards (including Set 5 phrasal verbs), 30-second sand timer, 12x18 tense chart, score sheets, step certificates, and user guide.'
            }
          ]
        },
        {
          blockType: 'dualConversion'
        }
      ]
    },
    {
      title: 'NEP 2020 & NCERT Toy-Based Pedagogy Examples',
      slug: 'nep-2020-toy-based-pedagogy-examples',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'NEP 2020 & NCERT Toy-Based Pedagogy Classroom Examples | TRICKS',
        description:
          'Practical classroom examples implementing NEP 2020 experiential learning and NCERT Toy-Based Pedagogy through tabletop card games.'
      },
      blocks: [
        {
          blockType: 'richText',
          heading: 'Practical Classroom Examples of NEP 2020 & NCERT Toy-Based Pedagogy',
          background: 'cream',
          content: lexicalParagraphs([
            'India’s National Education Policy (NEP 2020) and NCERT’s Toy-Based Pedagogy Handbook emphasize experiential, joyful, collaborative learning where students construct understanding by doing rather than rote memorization. Tabletop learning games like Speak Up Step Up and Whaaat!? bring these principles directly onto classroom benches through structured challenges and peer play.',
            'Pedagogical disclosure: References to NEP 2020 and NCERT reflect alignment with educational philosophy only; TRICKS does not claim government certification or endorsement.'
          ])
        },
        {
          blockType: 'nepRelevance',
          eyebrow: 'Four Pillars in Action',
          heading: 'How Card Mechanics Map to Experiential Pedagogy'
        },
        {
          blockType: 'accordion',
          eyebrow: 'Academic Coordinator Questions',
          heading: 'Frequently Asked Questions on NEP 2020 Alignment',
          items: [
            {
              title: 'How do tabletop card games support NEP 2020 experiential learning?',
              body: 'Instead of passively filling grammar blanks, students draw real situations, make grammatical choices under time, speak aloud to teammates, and receive immediate peer and teacher feedback.'
            },
            {
              title: 'How do we align institutional adoption across our school or college faculty?',
              body: 'TRICKS provides concise trainer and teacher orientation along with the 14-page User Guide PDF and 45-minute live demonstration sessions.'
            }
          ]
        },
        {
          blockType: 'dualConversion'
        }
      ]
    },
    {
      title: 'Mixed-Ability English Speaking Games',
      slug: 'mixed-ability-english-speaking-games',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'Mixed-Ability English Speaking Games for Classrooms | TRICKS',
        description:
          'How Speak Up Step Up’s 5-Step progression lets hesitant beginners and fluent speakers play the exact same classroom game together fairly.'
      },
      blocks: [
        {
          blockType: 'richText',
          heading: 'How Mixed-Ability Learners Can Play One English Speaking Game Together',
          background: 'cream',
          content: lexicalParagraphs([
            'In most classrooms, confident speakers dominate while hesitant students stay silent—or advanced learners get bored by basic drills. Speak Up Step Up solves this with a five-step progression (Starter, Talker, Speaker, Presenter, Star Speaker) so each student plays at their own challenge level around the very same table.',
            'Advancement requires averaging 8 or more out of 10 across 20 turns with at most two uses of Help, awarding a signed colour-coded Step Certificate.'
          ])
        },
        {
          blockType: 'comparisonTable',
          eyebrow: 'The 5-Step Progression Matrix',
          heading: 'How Difficulty Scales Per Player Inside One Turn',
          headers: [
            { label: 'Step Level' },
            { label: 'Tenses & Sentence Types' },
            { label: 'Verb Sets & Thinking Timer' }
          ],
          rows: [
            { cells: [{ value: '1. Starter (Speak Out)' }, { value: 'Tenses 1–3 · + Statement only' }, { value: 'Set 1 · 45 seconds · Subjects I, you, we, they' }] },
            { cells: [{ value: '2. Talker (Speak Clear)' }, { value: 'Tenses 1–4 · + − ? types' }, { value: 'Sets 1–2 · 30 seconds · Adds he, she, it (s/es)' }] },
            { cells: [{ value: '3. Speaker (Speak Smart)' }, { value: 'Tenses 1–7 · + − ? ! types' }, { value: 'Sets 1–3 · 20 seconds' }] },
            { cells: [{ value: '4. Presenter (Speak Strong)' }, { value: 'Tenses 1–7 + Modals · No clue words' }, { value: 'Sets 1–4 · 15 seconds' }] },
            { cells: [{ value: '5. Star Speaker (Fluent)' }, { value: 'All 7 Tenses + Modals · 2 sentences' }, { value: 'Sets 1–5 (Phrasal Verbs) · 10 seconds · No Help' }] }
          ]
        },
        {
          blockType: 'dualConversion'
        }
      ]
    },
    {
      title: 'Spoken English & Communication Games for College Placements',
      slug: 'spoken-english-game-for-college-placements',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'Spoken English & Communication Games for College Soft Skills | TRICKS',
        description:
          'Build rapid articulation, spontaneous thinking, and accurate spoken English for college and university soft-skills programs with TRICKS learning games.'
      },
      blocks: [
        {
          blockType: 'richText',
          heading: 'Building Spontaneous Communication & Articulation in Colleges & Universities',
          background: 'cream',
          content: lexicalParagraphs([
            'Many college and university learners understand academic material yet freeze during group discussions, vivas, and campus interviews because they rarely practice speaking under gentle time pressure. Combining Whaaat!? spontaneous expression prompts with Speak Up Step Up speed rounds trains rapid thinking, phrasal verb usage, and confident spoken delivery.',
            'HODs, placement cells, and soft-skills trainers run sessions in 30–45 minute labs for batches of 20–40 learners.'
          ])
        },
        {
          blockType: 'comparisonTable',
          eyebrow: 'College & Training Mapping',
          heading: 'Matching TRICKS Games to Campus Soft-Skill Goals',
          headers: [
            { label: 'Campus Goal' },
            { label: 'Recommended Game Mode' },
            { label: 'Classroom Outcome' }
          ],
          rows: [
            { cells: [{ value: 'Group Discussion Warm-Up' }, { value: 'Whaaat!? (Online Free / B2B Cards)' }, { value: 'Spontaneous reaction & active peer listening' }] },
            { cells: [{ value: 'Sentence & Tense Precision' }, { value: 'Speak Up Step Up Steps 3–5' }, { value: 'Accurate modals, perfect tenses & phrasal verbs in 10–20s' }] },
            { cells: [{ value: 'Structured Peer Evaluation' }, { value: '10-Point Scoring Rubric' }, { value: 'Self-correction on verb forms, sentence sense & speed' }] }
          ]
        },
        {
          blockType: 'dualConversion'
        }
      ]
    },
    {
      title: 'Phrasal Verbs Classroom Activities',
      slug: 'phrasal-verbs-classroom-activities',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'Phrasal Verbs Classroom Activities & Active Practice | TRICKS',
        description:
          'Turn everyday English phrasal verbs like pick up, look after, and run out of into natural spoken sentences using card-based classroom activities.'
      },
      blocks: [
        {
          blockType: 'richText',
          heading: 'Teaching Phrasal Verbs Through Spoken Situations Instead of Lists',
          background: 'cream',
          content: lexicalParagraphs([
            'Learners forget phrasal verbs when they only study alphabetical definitions. Inside Speak Up Step Up Set 5 (40 phrasal verb cards including pick up, get up, look forward to, run out of, and give up), students must weave a drawn phrasal verb immediately into a timed real-life situation—building practical fluency across statements, negatives, questions, and expressions.',
            'Institutions booking a live demonstration currently receive Set 5 (40 phrasal verb cards) included with their classroom kit.'
          ])
        },
        {
          blockType: 'offerBanner',
          offer: offerId,
          includeInlineSignupForm: false
        },
        {
          blockType: 'accordion',
          eyebrow: 'Phrasal Verb Teaching FAQ',
          heading: 'How Phrasal Verbs Work in Speak Up Step Up',
          items: [
            {
              title: 'How many phrasal verbs are included in Set 5?',
              body: 'Set 5 adds 40 everyday phrasal verb cards—bringing the complete Speak Up Step Up deck to 200 verb cards across five themed sets.'
            },
            {
              title: 'At which Step do learners unlock Set 5 phrasal verbs?',
              body: 'Set 5 is introduced at Step 5 (Star Speaker), or anytime a teacher selects specific Set 5 cards for dedicated upper-intermediate spoken practice.'
            }
          ]
        },
        {
          blockType: 'dualConversion'
        }
      ]
    }
  ];
}
