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
  defaultSeoTitle: 'TRICKS | Crafting Confident Communicators — Learning Games',
  defaultSeoDescription:
    'TRICKS creates thoughtfully designed classroom and home learning games—including Speak Up Step Up and Whaaat!?—that turn passive learning into confident communication.',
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
    ctaLabel: 'Explore Speak Up Step Up',
    ctaHref: '/games/speak-up-step-up'
  },
  {
    title: 'Whaaat!?',
    slug: 'whaaat',
    sortOrder: 2,
    published: true,
    status: 'available' as const,
    tagline: 'Spontaneous Play Built for Fast Expression & Discovery',
    shortSummary:
      'A distinct TRICKS learning game crafted for lively thinking, expressive interaction, and effortless play both online (free) and with physical card editions (B2B & B2C).',
    accentHex: '#E98B4A',
    formats: [
      {
        formatType: 'online' as const,
        availabilityLabel: 'Online — Free',
        description: 'Free online format designed for effortless exploration by individual learners and families.',
        actionLabel: 'Enquire About Online Access',
        actionHref: '/contact'
      },
      {
        formatType: 'physical' as const,
        availabilityLabel: 'Physical Cards — B2B & B2C',
        description: 'Physical card sets tailored for both B2B school/college classrooms and B2C family play.',
        actionLabel: 'Request B2B / B2C Cards Info',
        actionHref: '/book-a-demo'
      }
    ],
    highlights: [
      { title: 'Independent Game Concept', description: 'Distinct visual identity and mechanic designed specifically for spontaneous expression.' },
      { title: 'Free Online Entry', description: 'Zero-friction browser access alongside optional physical tabletop sets.' },
      { title: 'Dual B2B & B2C Editions', description: 'Structured for school facilitation as well as informal family play.' }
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
    title: 'Whaaat!? User Guide',
    description: 'Official rules and facilitation guide for playing Whaaat!? in classrooms, groups, and with families.',
    resourceType: 'pdf' as const,
    version: '',
    publishedDate: '',
    fallbackUrl: 'https://drive.google.com/file/d/1W8Sy7mmJ287fK0Gj-R2RvvaA-6ktWhyi/view?usp=sharing',
    downloadFilename: 'Whaaat-User-Guide.pdf',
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
        title: 'TRICKS | Crafting Confident Communicators — Learning Games',
        description:
          'We bring fun into learning through thoughtfully designed games and engaging experiences—featuring Speak Up Step Up and Whaaat!?.'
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
        title: 'Speak Up Step Up | Classroom English Speaking & Tense Game — TRICKS',
        description:
          'A classroom English speaking game by TRICKS: seven tenses on one time line, 68 situation cards, 200 verbs, and a 5-step learner journey.'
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
      title: 'Teacher Resources',
      slug: 'teacher-resources',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'Teacher & Facilitator Resources | TRICKS',
        description:
          'Download facilitator guides, scoring criteria, and classroom turn structures for running TRICKS learning games.'
      },
      blocks: [
        {
          blockType: 'resourceList',
          heading: 'Facilitator Guides & Downloads',
          subtitle: 'Printable materials and trainer guides for classrooms.'
        },
        {
          blockType: 'faqList',
          heading: 'Frequently asked questions'
        },
        {
          blockType: 'dualConversion'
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
    }
  ];
}
