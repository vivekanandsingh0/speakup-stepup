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
  siteName: 'Speak Up Step Up',
  tagline: 'The English Speaking Game for Classrooms',
  logoUrl: '/assets/89f478709397fde851da0dedbd5e4d3b.png',
  partnerLogoUrl: '/assets/4b3301ff3fc577b5c966e9ecee22b291.png',
  partnerLogoAlt: 'Tricks – Let’s Connect the Dots',
  headerLinks: [
    { label: 'How it Works', href: '/how-to-play', isGameLink: false },
    { label: 'Learning Journey', href: '/steps', isGameLink: false },
    { label: 'Classroom', href: '/how-to-play#ways-to-play', isGameLink: false },
    { label: 'For Institutions', href: '/for-schools-and-colleges', isGameLink: false },
    { label: 'Resources', href: '/resources', isGameLink: false },
    { label: 'Play a Game', href: '/game.html', isGameLink: true }
  ],
  headerCtaLabel: 'Book a Demo',
  headerCtaHref: '/book-a-demo',
  footerLinks: [
    { label: 'How to play', href: '/how-to-play' },
    { label: 'Steps', href: '/steps' },
    { label: 'For schools & colleges', href: '/for-schools-and-colleges' },
    { label: 'Resources', href: '/resources' },
    { label: 'Free game', href: '/free-game' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'Book a free demo', href: '/book-a-demo' }
  ],
  legalLinks: [
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms of Use', href: '/terms' }
  ],
  copyrightText: '© 2026 Speak Up Step Up · speakupstepup.com',
  contactPersonTitle: 'Speak Up Step Up Team',
  contactEmail: 'hello@speakupstepup.com',
  contactPhone: '+91 88600 50157',
  whatsappNumber: '918860050157',
  whatsappPrefill: 'Hi, I’d like to know more about Speak Up Step Up',
  regionsServed: 'Our team works in Mumbai, Nashik, Delhi NCR, Haryana, Kerala and Bihar.',
  locationText: 'Igatpuri, Nashik, Maharashtra',
  linkedinUrl: 'https://linkedin.com/in/ashishkhurana0608',
  defaultSeoTitle: 'Speak Up Step Up | Classroom English Speaking & Tense Game',
  defaultSeoDescription:
    'A classroom English speaking game for colleges, coaching institutes, schools, and training teams: seven tenses on one time line, 200 verbs, and no translation.',
  defaultOgImageUrl: '/assets/og-speakup-stepup.png',
  plausibleDomain: 'speakupstepup.com',
  notificationEmails: 'hello@speakupstepup.com',
  enquirySuccessSla: 'Our team will reach out to you within one business day via phone or WhatsApp.',
  consentNoticeVersion: '2026-12-07',
  consentNoticeText:
    'I agree to be contacted by the Speak Up Step Up team regarding my enquiry and accept the Privacy Policy.'
};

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
        title: 'Speak Up Step Up | Get Every Learner Speaking in the Right Tense',
        description: 'A classroom English speaking game for colleges, coaching institutes, schools and training teams: seven tenses on one time line, 200 verbs, and no translation.'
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
          secondaryCtaHref: '/for-schools-and-colleges',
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
          eyebrow: 'THE SPEAK UP APP',
          heading: 'The whole game on one phone',
          theme: 'dark',
          imagePosition: 'left',
          imageFallbackUrl: '/assets/d5e9abd90cb3f32bdfed76cd1e6c589b.webp',
          imageAlt: 'The Speak Up app showing a turn and the leaderboard',
          bullets: [
            { text: 'Deals a situation card and a verb, with no repeats until all 40 verbs come up' },
            { text: 'Starts the thinking timer by itself' },
            { text: 'Learners speak into the microphone, or type' },
            { text: 'Instant grammar and tense checking suggests a score and feedback' },
            { text: 'The leaderboard ranks players by points, accuracy and streaks' },
            { text: 'Moves learners up the five steps, and prints a certificate when a learner clears a step' }
          ],
          ctaLabel: 'Try the free game',
          ctaHref: '/free-game'
        },
        {
          blockType: 'offerBanner',
          offer: offerId,
          includeInlineSignupForm: true
        }
      ]
    },
    {
      title: 'How to Play',
      slug: 'how-to-play',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'How to Play Speak Up Step Up | 7 Tenses, 68 Situation Cards & Scoring',
        description: 'Learn how a turn works in under two minutes: draw a situation card, get a verb, think, speak, and score on one time line.'
      },
      blocks: [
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
          blockType: 'featureGrid',
          heading: 'Ways to play',
          styleVariant: 'bordered',
          items: [
            { title: 'First steps', description: 'New learners: tenses 1 to 3, Statement cards and Set 1.' },
            { title: 'Full game', description: 'Learners who know all 7 tenses: all 68 cards and all four sentence types.' },
            { title: 'Team play', description: 'Classes of 20–40: teams of 4–6, with a new speaker every turn.' },
            { title: 'Solo practice', description: 'Learners on their own play in the app and track progress week by week.' },
            { title: 'Speed round', description: 'Confident speakers get 10 seconds to think, and lose a point for going over.' }
          ]
        },
        {
          blockType: 'ctaBanner',
          heading: 'See it live with your learners',
          body: 'Book a 45-minute live demo session for your school, college, or training batch.',
          buttonLabel: 'Book a free demo',
          buttonHref: '/book-a-demo',
          variant: 'gold'
        }
      ]
    },
    {
      title: 'Five Steps & Certificates',
      slug: 'steps',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'Five Steps & Certificates | Starter to Star Speaker',
        description: 'See how learners climb from Starter to Star Speaker, the clearing rule, and step certificates.'
      },
      blocks: [
        {
          blockType: 'stepsProgression',
          heading: 'Five steps, Starter to Star Speaker',
          subtitle: 'Every learner plays at one of five steps, so a mixed group can play together, each learner at their own step.',
          levels: STEPS_LEVELS,
          certificateHeading: 'A certificate for every step',
          certificateBody: 'A learner clears a step with an average of 8 or more out of 10 over their last 20 turns at that step, using Help no more than twice. They then move up.',
          certificateImageUrl: '/assets/99634831a6980f95bc3c8124d9b2b04b.jpg',
          certificateImageAlt: 'Five step certificates: Starter, Talker, Speaker, Presenter and Star Speaker'
        },
        {
          blockType: 'ctaBanner',
          heading: 'Ready to run the five steps in your institution?',
          body: 'Schedule a free 45-minute demo round with your own learners.',
          buttonLabel: 'Book a free demo',
          buttonHref: '/book-a-demo',
          variant: 'dark'
        }
      ]
    },
    {
      title: 'For Schools and Colleges',
      slug: 'for-schools-and-colleges',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'For Schools, Colleges & Coaching Institutes | Speak Up Step Up',
        description: 'Physical classroom kits, trainer orientation, self-practice app, batch leaderboards, and student progress reports for institutions.'
      },
      blocks: [
        {
          blockType: 'featureGrid',
          heading: 'What your institution gets',
          background: 'cream',
          styleVariant: 'institution',
          items: [
            { title: 'A kit for each batch', description: 'Situation cards, 160 picture verb cards, sand timer, guide and tense poster, in one carry bag' },
            { title: 'The phone app', description: 'Cards, verbs, prep timer and scoring for trainers' },
            { title: 'Self-practice', description: 'Learners keep practising on their own phones' },
            { title: 'Batch leaderboard', description: 'Weekly ranks, accuracy, streaks and tense mastery' },
            { title: 'Reports', description: 'Score sheets and trainer feedback for each learner' },
            { title: 'Trainer orientation', description: 'So your own faculty can run every session' }
          ],
          ctaCardEyebrow: 'GET A PLAN FOR YOUR INSTITUTION',
          ctaCardHeading: 'Tell us what your learners need',
          ctaCardBody: 'Book a 45-minute demo: a live round with your own learners. We share a plan and price that fit your institution after we understand your needs.',
          ctaCardButtonLabel: 'Book a demo',
          ctaCardButtonHref: '/book-a-demo'
        },
        {
          blockType: 'featureGrid',
          heading: 'What’s in the kit',
          styleVariant: 'accentLeft',
          items: [
            { title: '68 situation cards', description: '17 situations, four sentence types each' },
            { title: '160 picture verb cards', description: 'Four sets of 40 common verbs' },
            { title: 'Set 5: 40 phrasal verb cards', description: 'Bonus set, such as pick up and look forward to' },
            { title: 'Tense poster, 12 × 18 in', description: 'The 7 tenses on one time line, with formulas and examples' },
            { title: '30-second sand timer', description: 'Thinking time before each sentence' },
            { title: 'Score sheets and certificates', description: 'One sheet per player, 12 turns each' },
            { title: 'User guide', description: 'Rules, scoring and tips for trainers' },
            { title: 'The Speak Up app', description: 'Cards, timer, scores, steps and a leaderboard' },
            { title: 'Zipped carry bag', description: 'Holds the whole kit, with the poster flat in the back pocket' }
          ]
        }
      ]
    },
    {
      title: 'Free Game',
      slug: 'free-game',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'Play the Free Speak Up Step Up Game',
        description: 'Play the offline-ready Speak Up Step Up practice game in your browser or join the updates waitlist.'
      },
      blocks: [
        {
          blockType: 'imageText',
          eyebrow: 'FREE PRACTICE GAME',
          heading: 'Practise all 7 tenses and 200 verbs right in your browser',
          imagePosition: 'right',
          imageFallbackUrl: '/assets/d5e9abd90cb3f32bdfed76cd1e6c589b.webp',
          imageAlt: 'Speak Up Step Up interactive game preview',
          paragraphs: [
            { text: 'Our standalone practice game runs completely offline on your phone or laptop with zero paid API keys. Speak into your microphone or type your sentence to get instant tense and verb-form feedback.' }
          ],
          ctaLabel: 'Launch standalone game',
          ctaHref: '/game.html'
        },
        {
          blockType: 'formBlock',
          formType: 'game_waitlist',
          heading: 'Get updates when new practice sets launch',
          subheading: 'Leave your phone or email and we will notify you about new classroom challenges.',
          submitLabel: 'Notify me'
        }
      ]
    },
    {
      title: 'Book a Free Demo',
      slug: 'book-a-demo',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'Book a Free 45-Minute Classroom Demo | Speak Up Step Up',
        description: 'Book a live 45-minute Speak Up Step Up demo round with your learners for your school, college, or institute.'
      },
      blocks: [
        {
          blockType: 'formBlock',
          formType: 'demo',
          heading: 'Book a free demo for your institution',
          subheading: 'Tell us about your learners. Our team will reach out within one business day to schedule a 45-minute live round.',
          submitLabel: 'Book a free demo'
        },
        {
          blockType: 'offerBanner',
          offer: offerId,
          includeInlineSignupForm: false
        }
      ]
    },
    {
      title: 'Resources and Game Guide',
      slug: 'resources',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'Resources, User Guide PDF & FAQs | Speak Up Step Up',
        description: 'Download the Speak Up Step Up User Guide v2 PDF and read frequently asked questions for trainers and institutions.'
      },
      blocks: [
        {
          blockType: 'resourceList',
          heading: 'Resources & User Guide',
          subtitle: 'Download trainer guides, rules, and printable materials.'
        },
        {
          blockType: 'faqList',
          heading: 'Frequently asked questions'
        }
      ]
    },
    {
      title: 'About',
      slug: 'about',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'About Speak Up Step Up | One Time Line, No Translation',
        description: 'Learn how Speak Up Step Up helps Indian learners speak confident English across colleges, schools, and coaching institutes.'
      },
      blocks: [
        {
          blockType: 'richText',
          heading: 'About Speak Up Step Up',
          background: 'cream',
          content: lexicalParagraphs([
            'Speak Up Step Up was created by Ashish Khurana (Tricks – Let’s Connect the Dots) to solve a simple classroom challenge: learners know English words, yet freeze when choosing the right tense while speaking.',
            'Instead of translation or rote grammar tables, Speak Up Step Up maps all seven everyday tenses onto a single visual time line paired with situation cards, picture verb cards, and structured speaking turns.',
            'Used with about 700 learners across Mumbai, Nashik, Delhi NCR, Haryana, Kerala, and Bihar, the system combines physical classroom kits with an offline-capable practice app.'
          ])
        },
        {
          blockType: 'ctaBanner',
          heading: 'Bring Speak Up Step Up to your learners',
          body: 'Book a 45-minute live demo session with our team.',
          buttonLabel: 'Book a free demo',
          buttonHref: '/book-a-demo',
          variant: 'gold'
        }
      ]
    },
    {
      title: 'Contact',
      slug: 'contact',
      _status: 'published',
      reviewStatus: 'approved',
      meta: {
        title: 'Contact Us | Speak Up Step Up',
        description: 'Get in touch with the Speak Up Step Up team by phone, WhatsApp, email, or the online enquiry form.'
      },
      blocks: [
        {
          blockType: 'contactCard',
          heading: 'Talk to us',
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
        title: 'Privacy Policy | Speak Up Step Up',
        description: 'How Speak Up Step Up collects, uses, and protects enquiry information under India’s Digital Personal Data Protection Act.'
      },
      blocks: [
        {
          blockType: 'richText',
          heading: 'Privacy Policy (DPDP Act 2023 Compliant)',
          content: lexicalParagraphs([
            'Effective date: 7 December 2026.',
            'What we collect: When you submit a demo, contact, or waitlist form on speakupstepup.com, we collect your name, phone/WhatsApp number, optional email address, institution details, city/state, and your consent record.',
            'Why we collect it: Strictly to respond to your enquiry, schedule classroom demos, and share requested institutional plans via our CRM and team inbox.',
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
        title: 'Terms of Use | Speak Up Step Up',
        description: 'Terms of use for the Speak Up Step Up public website and classroom materials.'
      },
      blocks: [
        {
          blockType: 'richText',
          heading: 'Terms of Use',
          content: lexicalParagraphs([
            'All card designs, tense symbols, user guides, and educational materials on speakupstepup.com are owned by Speak Up Step Up / Tricks – Let’s Connect the Dots.',
            'Institutional kits and licensing plans are governed by the written agreement shared after your demo session.'
          ])
        }
      ]
    }
  ];
}
