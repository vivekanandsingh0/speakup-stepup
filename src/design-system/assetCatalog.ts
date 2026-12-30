/**
 * Centralized asset dimension registry and verified brand asset inventory (§3.4).
 * Ensures crisp intrinsic dimensions (CLS = 0) and prevents inventing fake product art.
 */
export interface AssetDimensions {
  width: number;
  height: number;
}

export const ASSET_DIMENSIONS: Record<string, AssetDimensions> = {
  // TRICKS Parent Brand
  '/assets/4b3301ff3fc577b5c966e9ecee22b291.png': { width: 1302, height: 349 },

  // Speak Up Step Up Official Product Assets
  '/assets/89f478709397fde851da0dedbd5e4d3b.png': { width: 1414, height: 476 },
  '/assets/gamebox.png': { width: 1536, height: 1024 },
  '/assets/gamebox2.png': { width: 1423, height: 1105 },
  '/assets/situationcard.png': { width: 1080, height: 1456 },
  '/assets/situation-card.png': { width: 1536, height: 1024 },
  '/assets/verbcard.png': { width: 1080, height: 1456 },
  '/assets/fourcardtype.png': { width: 1774, height: 887 },
  '/assets/maascot.png': { width: 1312, height: 1199 },
  '/assets/microphone.png': { width: 1312, height: 1199 },
  '/assets/waveform.png': { width: 2172, height: 724 },
  '/assets/Five-Step Speaker Journey.png': { width: 2172, height: 724 },
  '/assets/Five-Step%20Speaker%20Journey.png': { width: 2172, height: 724 },
  '/assets/step1.png': { width: 1536, height: 1024 },
  '/assets/step2.png': { width: 1536, height: 1024 },
  '/assets/step3.png': { width: 1536, height: 1024 },
  '/assets/step4.png': { width: 1536, height: 1024 },
  '/assets/step5.png': { width: 1536, height: 1024 },
  '/assets/2908c792314766074884aa92c4021b0b.webp': { width: 2000, height: 566 },
  '/assets/2945be5fc0018b815f775570831254e9.webp': { width: 1600, height: 276 },
  '/assets/318403188c868419cb27a51263522ad8.webp': { width: 1600, height: 673 },
  '/assets/382a0c0001535017349d4eaa7c6f2f1a.webp': { width: 1135, height: 274 },
  '/assets/6b883336139557695499fafbe937cc96.webp': { width: 1600, height: 919 },
  '/assets/99634831a6980f95bc3c8124d9b2b04b.jpg': { width: 1800, height: 848 },
  '/assets/b4126e9ccb2dd28c261cfbd2ef47bb68.webp': { width: 1600, height: 707 },
  '/assets/bf587ffae4e77625667522141530ac11.webp': { width: 1600, height: 1076 },
  '/assets/d5e9abd90cb3f32bdfed76cd1e6c589b.webp': { width: 1600, height: 1663 },
  '/assets/og-speakup-stepup.png': { width: 1200, height: 630 },

  // Supporting Conceptual Classroom & NEP Scenes
  '/assets/hero-classroom-backdrop.webp': { width: 1152, height: 864 },
  '/assets/generated/classroom-passive.webp': { width: 1344, height: 756 },
  '/assets/generated/classroom-active.webp': { width: 1344, height: 756 },
  '/assets/generated/nep-educators-scene.webp': { width: 1344, height: 756 },

  // Whaaat!? Product & Classroom Assets
  '/assets/whaaat/whaaat-logo.png': { width: 912, height: 596 },
  '/assets/whaaat/whaaat-packaging.webp': { width: 1152, height: 864 },
  '/assets/whaaat/whaaat-cards-pair.webp': { width: 1248, height: 832 },
  '/assets/whaaat/whaaat-classroom-round.webp': { width: 1344, height: 756 }
};

export const BRAND_ASSETS = {
  tricksLogo: '/assets/4b3301ff3fc577b5c966e9ecee22b291.png',
  speakUpLogo: '/assets/89f478709397fde851da0dedbd5e4d3b.png',
  speakUpBox: '/assets/gamebox2.png',
  speakUpFourCards: '/assets/fourcardtype.png',
  speakUpSituationCard: '/assets/situationcard.png',
  speakUpVerbCard: '/assets/verbcard.png',
  speakUpMascot: '/assets/maascot.png',
  speakUpMic: '/assets/microphone.png',
  speakUpWave: '/assets/waveform.png',
  speakUpJourney: '/assets/Five-Step%20Speaker%20Journey.png',
  speakUpAppScreens: '/assets/d5e9abd90cb3f32bdfed76cd1e6c589b.webp',
  speakUpVerbCards: '/assets/2908c792314766074884aa92c4021b0b.webp',
  speakUpTurnSteps: '/assets/2945be5fc0018b815f775570831254e9.webp',
  speakUpTensesGrid: '/assets/6b883336139557695499fafbe937cc96.webp',
  speakUpCertificates: '/assets/99634831a6980f95bc3c8124d9b2b04b.jpg',
  classroomBackdrop: '/assets/hero-classroom-backdrop.webp',
  classroomPassive: '/assets/generated/classroom-passive.webp',
  classroomActive: '/assets/generated/classroom-active.webp',
  nepEducatorsScene: '/assets/generated/nep-educators-scene.webp',
  whaaatLogo: '/assets/whaaat/whaaat-logo.png',
  whaaatPackaging: '/assets/whaaat/whaaat-packaging.webp',
  whaaatCardsPair: '/assets/whaaat/whaaat-cards-pair.webp',
  whaaatClassroomRound: '/assets/whaaat/whaaat-classroom-round.webp'
} as const;
