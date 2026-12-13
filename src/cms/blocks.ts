import type { Block } from 'payload';

const buttonFields = (name = 'cta') => [
  { name: `${name}Label`, type: 'text' as const, required: true },
  { name: `${name}Href`, type: 'text' as const, required: true }
];

export const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: 'Hero', plural: 'Heroes' },
  fields: [
    { name: 'eyebrow', type: 'text' },
    { name: 'heading', type: 'text', required: true },
    {
      name: 'headingHighlight',
      type: 'text',
      admin: { description: 'Exact phrase inside Heading to underline with the gold brush stroke.' }
    },
    { name: 'subheading', type: 'textarea', required: true },
    {
      name: 'highlights',
      type: 'array',
      maxRows: 5,
      fields: [
        {
          name: 'icon',
          type: 'select',
          defaultValue: 'target',
          options: [
            { label: 'Target / Practice', value: 'target' },
            { label: 'Layers / Journey', value: 'layers' },
            { label: 'Classroom / Group', value: 'classroom' }
          ]
        },
        { name: 'text', type: 'text', required: true }
      ]
    },
    { name: 'primaryCtaLabel', type: 'text', required: true },
    { name: 'primaryCtaSublabel', type: 'text' },
    { name: 'primaryCtaHref', type: 'text', required: true },
    { name: 'secondaryCtaLabel', type: 'text' },
    { name: 'secondaryCtaSublabel', type: 'text' },
    { name: 'secondaryCtaHref', type: 'text' },
    { name: 'secondaryDownloadName', type: 'text' },
    { name: 'primaryImage', type: 'upload', relationTo: 'media' },
    { name: 'primaryImageFallbackUrl', type: 'text' },
    { name: 'primaryImageAlt', type: 'text' },
    { name: 'secondaryImage', type: 'upload', relationTo: 'media' },
    { name: 'secondaryImageFallbackUrl', type: 'text' },
    { name: 'secondaryImageAlt', type: 'text' },
    {
      name: 'showShowcase',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Render the floating card-equation, spoken sentence pill, and 5-step pathway over the hero visual.' }
    },
    { name: 'showcaseCardsImage', type: 'upload', relationTo: 'media' },
    { name: 'showcaseCardsImageFallbackUrl', type: 'text' },
    { name: 'showcaseCardsImageAlt', type: 'text' },
    { name: 'showcaseSituationTag', type: 'text' },
    { name: 'showcaseSituationText', type: 'text' },
    { name: 'showcaseVerbTag', type: 'text' },
    { name: 'showcaseVerbWord', type: 'text' },
    { name: 'showcaseSentenceBefore', type: 'text' },
    { name: 'showcaseSentenceHighlight', type: 'text' },
    { name: 'showcaseSentenceAfter', type: 'text' },
    {
      name: 'showcaseSteps',
      type: 'array',
      maxRows: 6,
      fields: [
        { name: 'number', type: 'text', required: true },
        { name: 'label', type: 'text', required: true },
        {
          name: 'tone',
          type: 'select',
          defaultValue: 'teal',
          options: [
            { label: 'Teal (Step 1)', value: 'teal' },
            { label: 'Green (Step 2)', value: 'green' },
            { label: 'Gold (Step 3)', value: 'gold' },
            { label: 'Orange (Step 4)', value: 'orange' },
            { label: 'Purple (Step 5)', value: 'purple' }
          ]
        }
      ]
    },
    {
      name: 'showcaseRounds',
      type: 'array',
      maxRows: 8,
      admin: { description: 'Interactive sample card rounds shown in the Hero playable loop.' },
      fields: [
        { name: 'tenseLabel', type: 'text', required: true },
        { name: 'situationTag', type: 'text', defaultValue: 'SITUATION' },
        { name: 'situationBadge', type: 'text', defaultValue: '12' },
        { name: 'situationText', type: 'text', required: true },
        {
          name: 'scene',
          type: 'select',
          defaultValue: 'library',
          options: [
            { label: 'Library', value: 'library' },
            { label: 'Morning / Desk', value: 'morning' },
            { label: 'School Stage', value: 'school' },
            { label: 'Classroom Group', value: 'classroom' }
          ]
        },
        { name: 'verbTag', type: 'text', defaultValue: 'VERB' },
        { name: 'verbWord', type: 'text', required: true },
        { name: 'sentenceBefore', type: 'text', required: true },
        { name: 'correctVerb', type: 'text', required: true },
        {
          name: 'verbOptions',
          type: 'text',
          required: true,
          admin: { description: 'Comma-separated tense options (e.g. "read, reads, will read").' }
        },
        { name: 'sentenceAfter', type: 'text', required: true },
        { name: 'hint', type: 'text' },
        { name: 'stepNumber', type: 'number', min: 1, max: 5, defaultValue: 1 }
      ]
    }
  ]
};

export const StatsStripBlock: Block = {
  slug: 'statsStrip',
  labels: { singular: 'Stats Strip', plural: 'Stats Strips' },
  fields: [
    {
      name: 'stats',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        { name: 'value', type: 'text', required: true },
        { name: 'label', type: 'text', required: true }
      ]
    }
  ]
};

export const VideoBlock: Block = {
  slug: 'video',
  labels: { singular: 'Video Block', plural: 'Video Blocks' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    {
      name: 'videoUrl',
      type: 'text',
      admin: {
        description: 'Approved YouTube or self-hosted MP4/WebM URL. Leave blank to hide this block on the public site.'
      },
      validate: (val: string | null | undefined) => {
        if (!val || !val.trim()) return true;
        const u = val.trim();
        if (u.startsWith('/')) return true;
        try {
          const parsed = new URL(u);
          const allowed = ['www.youtube.com', 'youtube.com', 'youtu.be', 'www.youtube-nocookie.com'];
          if (parsed.protocol === 'https:' && (allowed.includes(parsed.hostname) || parsed.hostname.endsWith('.supabase.co'))) {
            return true;
          }
          return 'Only YouTube (youtube.com / youtu.be / youtube-nocookie.com) or self-hosted HTTPS URLs are allowed.';
        } catch {
          return 'Enter a valid URL.';
        }
      }
    },
    { name: 'posterImage', type: 'upload', relationTo: 'media' },
    { name: 'posterFallbackUrl', type: 'text' },
    { name: 'caption', type: 'text' },
    { name: 'transcript', type: 'textarea' }
  ]
};

export const RichTextBlock: Block = {
  slug: 'richText',
  labels: { singular: 'Rich Text', plural: 'Rich Text Blocks' },
  fields: [
    { name: 'heading', type: 'text' },
    { name: 'background', type: 'select', defaultValue: 'white', options: ['white', 'cream', 'stone', 'dark'] },
    { name: 'content', type: 'richText', required: true }
  ]
};

export const ImageTextBlock: Block = {
  slug: 'imageText',
  labels: { singular: 'Image + Text', plural: 'Image + Text Blocks' },
  fields: [
    { name: 'eyebrow', type: 'text' },
    { name: 'heading', type: 'text', required: true },
    { name: 'paragraphs', type: 'array', fields: [{ name: 'text', type: 'textarea', required: true }] },
    { name: 'bullets', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'imageFallbackUrl', type: 'text' },
    { name: 'imageAlt', type: 'text' },
    { name: 'imagePosition', type: 'select', defaultValue: 'left', options: ['left', 'right'] },
    { name: 'theme', type: 'select', defaultValue: 'light', options: ['light', 'dark', 'cream'] },
    { name: 'ctaLabel', type: 'text' },
    { name: 'ctaHref', type: 'text' }
  ]
};

export const TenseShowcaseBlock: Block = {
  slug: 'tenseShowcase',
  labels: { singular: 'Seven Tenses Showcase', plural: 'Seven Tenses Showcases' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'introParagraphs', type: 'array', fields: [{ name: 'text', type: 'textarea', required: true }] },
    { name: 'chartImageUrl', type: 'text' },
    { name: 'chartImageAlt', type: 'text' },
    { name: 'symbolsHeading', type: 'text', required: true },
    { name: 'symbolsBody', type: 'textarea', required: true },
    { name: 'symbolsImageUrl', type: 'text' },
    { name: 'symbolsImageAlt', type: 'text' },
    {
      name: 'tenses',
      type: 'array',
      required: true,
      fields: [
        { name: 'number', type: 'text', required: true },
        { name: 'name', type: 'text', required: true },
        { name: 'time', type: 'select', required: true, options: ['Past', 'Present', 'Future', 'Mood'] },
        { name: 'aspect', type: 'text', required: true },
        { name: 'symbolDescription', type: 'text', required: true },
        { name: 'formula', type: 'text', required: true },
        { name: 'example', type: 'text', required: true }
      ]
    }
  ]
};

export const HowTurnWorksBlock: Block = {
  slug: 'howTurnWorks',
  labels: { singular: 'How a Turn Works', plural: 'How a Turn Works' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'subtitle', type: 'text' },
    { name: 'diagramImageUrl', type: 'text' },
    { name: 'diagramImageAlt', type: 'text' },
    {
      name: 'steps',
      type: 'array',
      required: true,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true }
      ]
    }
  ]
};

export const ScoringTableBlock: Block = {
  slug: 'scoringTable',
  labels: { singular: 'Scoring Table', plural: 'Scoring Tables' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    {
      name: 'rows',
      type: 'array',
      required: true,
      fields: [
        { name: 'criterion', type: 'text', required: true },
        { name: 'points', type: 'number', required: true }
      ]
    },
    { name: 'calloutTitle', type: 'text', required: true },
    { name: 'calloutBody', type: 'textarea', required: true }
  ]
};

export const CardsShowcaseBlock: Block = {
  slug: 'cardsShowcase',
  labels: { singular: 'Cards Showcase', plural: 'Cards Showcases' },
  fields: [
    { name: 'situationsHeading', type: 'text', required: true },
    { name: 'situationsBody', type: 'textarea', required: true },
    { name: 'situationsImageUrl', type: 'text' },
    { name: 'situationsImageAlt', type: 'text' },
    { name: 'situations', type: 'array', fields: [{ name: 'name', type: 'text', required: true }] },
    { name: 'sentenceTypesHeading', type: 'text', required: true },
    { name: 'sentenceTypesImageUrl', type: 'text' },
    { name: 'sentenceTypesImageAlt', type: 'text' },
    {
      name: 'sentenceTypes',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'example', type: 'text', required: true }
      ]
    },
    { name: 'verbsHeading', type: 'text', required: true },
    { name: 'verbsBody', type: 'textarea', required: true },
    { name: 'verbsImageUrl', type: 'text' },
    { name: 'verbsImageAlt', type: 'text' },
    {
      name: 'verbSets',
      type: 'array',
      fields: [
        { name: 'setNumber', type: 'text', required: true },
        { name: 'theme', type: 'text', required: true },
        { name: 'examples', type: 'text', required: true },
        { name: 'highlight', type: 'checkbox', defaultValue: false }
      ]
    }
  ]
};

export const StepsProgressionBlock: Block = {
  slug: 'stepsProgression',
  labels: { singular: 'Steps Progression', plural: 'Steps Progressions' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'subtitle', type: 'textarea', required: true },
    {
      name: 'levels',
      type: 'array',
      required: true,
      fields: [
        { name: 'number', type: 'number', required: true },
        { name: 'name', type: 'text', required: true },
        { name: 'motto', type: 'text', required: true },
        { name: 'color', type: 'text', required: true },
        { name: 'heightPx', type: 'number', required: true },
        { name: 'detail', type: 'text', required: true },
        { name: 'canDoStatement', type: 'text' }
      ]
    },
    { name: 'certificateHeading', type: 'text', required: true },
    { name: 'certificateBody', type: 'textarea', required: true },
    { name: 'certificateImageUrl', type: 'text' },
    { name: 'certificateImageAlt', type: 'text' }
  ]
};

export const FeatureGridBlock: Block = {
  slug: 'featureGrid',
  labels: { singular: 'Feature Grid', plural: 'Feature Grids' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'subtitle', type: 'text' },
    { name: 'background', type: 'select', defaultValue: 'white', options: ['white', 'cream', 'stone'] },
    { name: 'styleVariant', type: 'select', defaultValue: 'bordered', options: ['bordered', 'accentLeft', 'institution'] },
    {
      name: 'items',
      type: 'array',
      required: true,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true }
      ]
    },
    { name: 'ctaCardEyebrow', type: 'text' },
    { name: 'ctaCardHeading', type: 'text' },
    { name: 'ctaCardBody', type: 'textarea' },
    { name: 'ctaCardButtonLabel', type: 'text' },
    { name: 'ctaCardButtonHref', type: 'text' }
  ]
};

export const OfferBannerBlock: Block = {
  slug: 'offerBanner',
  labels: { singular: 'Offer Banner', plural: 'Offer Banners' },
  fields: [
    { name: 'offer', type: 'relationship', relationTo: 'offers', required: true },
    { name: 'includeInlineSignupForm', type: 'checkbox', defaultValue: false }
  ]
};

export const CtaBannerBlock: Block = {
  slug: 'ctaBanner',
  labels: { singular: 'CTA Banner', plural: 'CTA Banners' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'body', type: 'textarea', required: true },
    ...buttonFields('button'),
    { name: 'downloadName', type: 'text' },
    { name: 'variant', type: 'select', defaultValue: 'gold', options: ['gold', 'dark', 'brown'] }
  ]
};

export const FaqListBlock: Block = {
  slug: 'faqList',
  labels: { singular: 'FAQ List', plural: 'FAQ Lists' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'pageFilter', type: 'text', admin: { description: 'Leave empty to show all FAQs or enter page slug (e.g. resources, how-to-play).' } }
  ]
};

export const TestimonialsBlock: Block = {
  slug: 'testimonials',
  labels: { singular: 'Testimonials', plural: 'Testimonials' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'subtitle', type: 'text' }
  ]
};

export const ResourceListBlock: Block = {
  slug: 'resourceList',
  labels: { singular: 'Resource List', plural: 'Resource Lists' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'subtitle', type: 'text' }
  ]
};

export const FormBlock: Block = {
  slug: 'formBlock',
  labels: { singular: 'Enquiry Form Block', plural: 'Enquiry Form Blocks' },
  fields: [
    { name: 'formType', type: 'select', required: true, options: ['demo', 'general', 'game_waitlist'] },
    { name: 'heading', type: 'text', required: true },
    { name: 'subheading', type: 'textarea' },
    { name: 'submitLabel', type: 'text', defaultValue: 'Submit' }
  ]
};

export const ContactCardBlock: Block = {
  slug: 'contactCard',
  labels: { singular: 'Contact Card', plural: 'Contact Cards' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'body', type: 'textarea' }
  ]
};

export const TricksHeroBlock: Block = {
  slug: 'tricksHero',
  labels: { singular: 'TRICKS Brand Hero', plural: 'TRICKS Brand Heroes' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'TRICKS Learning Games Studio' },
    { name: 'heading', type: 'text', required: true, defaultValue: 'Crafting Confident Communicators.' },
    {
      name: 'subheading',
      type: 'textarea',
      required: true,
      defaultValue: 'We bring fun into learning through thoughtfully designed games and engaging experiences.'
    },
    { name: 'primaryCtaLabel', type: 'text', required: true, defaultValue: 'Explore Our Games' },
    { name: 'primaryCtaHref', type: 'text', required: true, defaultValue: '/games' },
    { name: 'secondaryCtaLabel', type: 'text', required: true, defaultValue: 'Discover Our Approach' },
    { name: 'secondaryCtaHref', type: 'text', required: true, defaultValue: '/approach' },
    { name: 'liveRoundLabel', type: 'text', defaultValue: 'Play Free Sample Round' },
    { name: 'liveRoundHref', type: 'text', defaultValue: '/game.html' }
  ]
};

export const PassiveToActiveBlock: Block = {
  slug: 'passiveToActive',
  labels: { singular: 'Experience 02: Passive to Active', plural: 'Passive to Active Blocks' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'Why Bring Fun Into Learning?' },
    { name: 'heading', type: 'text', required: true, defaultValue: 'From Passive Learning to Active Participation.' },
    {
      name: 'subheading',
      type: 'textarea',
      required: true,
      defaultValue: 'Real retention starts when learners stop silently copying notes and begin thinking, deciding, and speaking together.'
    },
    { name: 'passiveLabel', type: 'text', defaultValue: 'Passive Classroom' },
    { name: 'passiveSummary', type: 'text', defaultValue: 'Listeners watch from rows of desks while textbooks stay closed on real communication.' },
    { name: 'passiveImageUrl', type: 'text', defaultValue: '/assets/generated/classroom-passive.webp' },
    { name: 'activeLabel', type: 'text', defaultValue: 'Active Participation' },
    { name: 'activeSummary', type: 'text', defaultValue: 'Cards spark turn-taking, discussion, spoken reasoning, and peer energy across every table.' },
    { name: 'activeImageUrl', type: 'text', defaultValue: '/assets/generated/classroom-active.webp' }
  ]
};

export const LearningFlowBlock: Block = {
  slug: 'learningFlow',
  labels: { singular: 'Experience 03: Learning Flow', plural: 'Learning Flow Blocks' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'How TRICKS Makes Learning Happen' },
    { name: 'heading', type: 'text', required: true, defaultValue: 'Challenge. Play. Interaction. Expression. Learning.' },
    {
      name: 'subheading',
      type: 'textarea',
      defaultValue: 'A continuous classroom loop engineered inside physical and digital gameplay.'
    },
    {
      name: 'stages',
      type: 'array',
      minRows: 5,
      maxRows: 5,
      fields: [
        { name: 'stepLabel', type: 'text', required: true },
        { name: 'caption', type: 'text', required: true },
        { name: 'visualKey', type: 'select', defaultValue: 'challenge', options: ['challenge', 'play', 'interaction', 'expression', 'learning'] }
      ]
    }
  ]
};

export const GamesPortfolioBlock: Block = {
  slug: 'gamesPortfolio',
  labels: { singular: 'Experience 04: Meet the Games', plural: 'Games Portfolio Blocks' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'The Ecosystem' },
    { name: 'heading', type: 'text', required: true, defaultValue: 'Meet the Games.' },
    {
      name: 'subheading',
      type: 'textarea',
      defaultValue: 'Purpose-built learning games crafted for real classrooms, families, and lifelong communicators.'
    }
  ]
};

export const FormatEcosystemBlock: Block = {
  slug: 'formatEcosystem',
  labels: { singular: 'Experience 05: Ways to Play', plural: 'Ways to Play Blocks' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'Different Ways to Play' },
    { name: 'heading', type: 'text', required: true, defaultValue: 'Physical, Hybrid, and Online.' },
    {
      name: 'subheading',
      type: 'textarea',
      defaultValue: 'Explore how each format fits your classroom routine or individual practice.'
    }
  ]
};

export const NepRelevanceBlock: Block = {
  slug: 'nepRelevance',
  labels: { singular: 'Experience 06: NEP 2020 Alignment', plural: 'NEP 2020 Alignment Blocks' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'Educational Relevance' },
    { name: 'heading', type: 'text', required: true, defaultValue: 'Rooted in NEP 2020 and Activity-Based Pedagogy.' },
    {
      name: 'subheading',
      type: 'textarea',
      required: true,
      defaultValue:
        'Aligned with the experiential learning principles outlined in India’s National Education Policy (NEP 2020) and NCERT’s Toy-Based Pedagogy Handbook.'
    },
    { name: 'imageUrl', type: 'text', defaultValue: '/assets/generated/nep-educators-scene.webp' },
    { name: 'disclosureNote', type: 'text', defaultValue: 'Alignment note: Pedagogical reference only; TRICKS does not claim government endorsement or certification.' },
    {
      name: 'concepts',
      type: 'array',
      minRows: 4,
      maxRows: 4,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'summary', type: 'text', required: true }
      ]
    }
  ]
};

export const StakeholdersBlock: Block = {
  slug: 'stakeholders',
  labels: { singular: 'Experience 07: Learning Stakeholders', plural: 'Stakeholder Blocks' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'Designed for Every Learning Role' },
    { name: 'heading', type: 'text', required: true, defaultValue: 'Meaningful for Institutions, Academic Leaders, Teachers & Families.' },
    {
      name: 'groups',
      type: 'array',
      minRows: 3,
      maxRows: 4,
      fields: [
        { name: 'audienceTag', type: 'text', required: true },
        { name: 'roles', type: 'text', required: true },
        { name: 'headline', type: 'text', required: true },
        { name: 'ctaLabel', type: 'text', required: true },
        { name: 'ctaHref', type: 'text', required: true }
      ]
    }
  ]
};

export const DualConversionBlock: Block = {
  slug: 'dualConversion',
  labels: { singular: 'Experience 08: Dual Conversion', plural: 'Dual Conversion Blocks' },
  fields: [
    { name: 'institutionEyebrow', type: 'text', defaultValue: 'For Schools, Colleges & Institutions' },
    { name: 'institutionHeading', type: 'text', required: true, defaultValue: 'Bring TRICKS Learning Kits to Your Campus.' },
    {
      name: 'institutionBody',
      type: 'textarea',
      required: true,
      defaultValue: 'Physical classroom game kits, teacher facilitation guides, and live institutional demonstrations.'
    },
    { name: 'institutionCtaLabel', type: 'text', required: true, defaultValue: 'Book an Institutional Demo' },
    { name: 'institutionCtaHref', type: 'text', required: true, defaultValue: '/book-a-demo' },
    { name: 'individualEyebrow', type: 'text', defaultValue: 'For Individuals & Families' },
    { name: 'individualHeading', type: 'text', required: true, defaultValue: 'Play Online or Explore Tabletop Editions.' },
    {
      name: 'individualBody',
      type: 'textarea',
      required: true,
      defaultValue: 'Discover Speak Up Step Up and Whaaat!? across free online rounds and home-ready card kits.'
    },
    { name: 'individualCtaLabel', type: 'text', required: true, defaultValue: 'Explore Our Games' },
    { name: 'individualCtaHref', type: 'text', required: true, defaultValue: '/games' }
  ]
};

export const ALL_PAGE_BLOCKS: Block[] = [
  TricksHeroBlock,
  PassiveToActiveBlock,
  LearningFlowBlock,
  GamesPortfolioBlock,
  FormatEcosystemBlock,
  NepRelevanceBlock,
  StakeholdersBlock,
  DualConversionBlock,
  HeroBlock,
  StatsStripBlock,
  VideoBlock,
  RichTextBlock,
  ImageTextBlock,
  TenseShowcaseBlock,
  HowTurnWorksBlock,
  ScoringTableBlock,
  CardsShowcaseBlock,
  StepsProgressionBlock,
  FeatureGridBlock,
  OfferBannerBlock,
  CtaBannerBlock,
  FaqListBlock,
  TestimonialsBlock,
  ResourceListBlock,
  FormBlock,
  ContactCardBlock
];
