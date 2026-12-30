import '../lib/loadEnv';
import config from '@payload-config';
import { getPayload } from 'payload';
import {
  SEED_FAQS,
  SEED_GAMES,
  SEED_OFFER,
  SEED_REDIRECTS,
  SEED_RESOURCES,
  SEED_SITE_SETTINGS,
  buildSeedPages
} from './seedData';

async function run() {
  const dbUri = process.env.DATABASE_URI || '';
  if (!dbUri || dbUri.includes('[YOUR-DATABASE-PASSWORD]')) {
    throw new Error(
      'DATABASE_URI in .env still needs your real Supabase database password (replace [YOUR-DATABASE-PASSWORD]).'
    );
  }

  const payload = await getPayload({ config });

  // 1. Global site settings
  await payload.updateGlobal({
    slug: 'site-settings',
    overrideAccess: true,
    data: SEED_SITE_SETTINGS
  });
  console.log('[seed] Updated global site-settings.');

  // 2. Active Offer
  const existingOffers = await payload.find({
    collection: 'offers',
    where: { title: { equals: SEED_OFFER.title } },
    limit: 1,
    overrideAccess: true
  });
  let offerId: string | number;
  if (existingOffers.docs.length > 0) {
    offerId = existingOffers.docs[0].id;
  } else {
    const createdOffer = await payload.create({
      collection: 'offers',
      overrideAccess: true,
      data: SEED_OFFER
    });
    offerId = createdOffer.id;
    console.log('[seed] Created active offer:', SEED_OFFER.title);
  }

  // 3. Games Portfolio First (so FAQs and Resources can auto-link via relatedGames)
  const refreshTricks = process.argv.includes('--refresh-tricks');
  const gameIdBySlug = new Map<string, string | number>();
  for (const game of SEED_GAMES) {
    const found = await payload.find({
      collection: 'games',
      where: { slug: { equals: game.slug } },
      limit: 1,
      overrideAccess: true
    });
    if (!found.docs.length) {
      const created = await payload.create({
        collection: 'games',
        overrideAccess: true,
        data: game as never
      });
      gameIdBySlug.set(game.slug, created.id);
      console.log(`[seed] Created game /games/${game.slug}`);
    } else {
      gameIdBySlug.set(game.slug, found.docs[0].id);
      if (refreshTricks) {
        await payload.update({
          collection: 'games',
          id: found.docs[0].id,
          overrideAccess: true,
          data: game as never
        });
        console.log(`[seed] Refreshed game /games/${game.slug}`);
      }
    }
  }

  const speakUpId = gameIdBySlug.get('speak-up-step-up');
  const whaaatId = gameIdBySlug.get('whaaat');

  // 4. FAQs (auto-linked to Speak Up Step Up or Whaaat!?)
  for (const faq of SEED_FAQS) {
    const found = await payload.find({
      collection: 'faqs',
      where: { question: { equals: faq.question } },
      limit: 1,
      overrideAccess: true
    });
    const isWhaaat = /whaaat|red hint|fundoo/i.test(faq.question);
    const linkedGame = isWhaaat ? whaaatId : speakUpId;
    const faqData = {
      ...faq,
      ...(linkedGame ? { relatedGames: [linkedGame] } : {})
    };
    if (!found.docs.length) {
      await payload.create({
        collection: 'faqs',
        overrideAccess: true,
        data: faqData as never
      });
    } else if (refreshTricks) {
      await payload.update({
        collection: 'faqs',
        id: found.docs[0].id,
        overrideAccess: true,
        data: faqData as never
      });
    }
  }
  console.log('[seed] Verified FAQs.');

  // 4b. Resources (auto-linked to Speak Up Step Up & Whaaat!?)
  for (const res of SEED_RESOURCES) {
    const found = await payload.find({
      collection: 'resources',
      where: { title: { equals: res.title } },
      limit: 1,
      overrideAccess: true
    });
    const linkedGameId = res.title.toLowerCase().includes('whaaat') ? whaaatId : speakUpId;
    const resData = {
      ...res,
      ...(linkedGameId ? { relatedGames: [linkedGameId] } : {})
    };
    if (!found.docs.length) {
      await payload.create({
        collection: 'resources',
        overrideAccess: true,
        data: resData as never
      });
      console.log(`[seed] Created resource: ${res.title}`);
    } else if (refreshTricks) {
      await payload.update({
        collection: 'resources',
        id: found.docs[0].id,
        overrideAccess: true,
        data: resData as never
      });
      console.log(`[seed] Refreshed resource: ${res.title}`);
    }
  }
  console.log('[seed] Verified Resources.');

  // 5. Pages
  const refreshHomeHero = process.argv.includes('--refresh-home');
  const pages = buildSeedPages(offerId);
  for (const page of pages) {
    const found = await payload.find({
      collection: 'pages',
      where: { slug: { equals: page.slug } },
      limit: 1,
      overrideAccess: true
    });
    if (!found.docs.length) {
      await payload.create({
        collection: 'pages',
        overrideAccess: true,
        data: page as never
      });
      console.log(`[seed] Created page /${page.slug === 'home' ? '' : page.slug}`);
    } else if (refreshTricks) {
      await payload.update({
        collection: 'pages',
        id: found.docs[0].id,
        overrideAccess: true,
        data: page as never
      });
      console.log(`[seed] Refreshed TRICKS page /${page.slug === 'home' ? '' : page.slug}`);
    } else if (refreshHomeHero && page.slug === 'home') {
      const existingDoc = found.docs[0] as { id: string | number; blocks?: Array<Record<string, unknown>> };
      const existingBlocks = Array.isArray(existingDoc.blocks) ? [...existingDoc.blocks] : [];
      const newHero = (page.blocks as Array<Record<string, unknown>>).find(b => b.blockType === 'tricksHero');
      if (newHero) {
        const heroIdx = existingBlocks.findIndex(b => b.blockType === 'tricksHero' || b.blockType === 'hero');
        if (heroIdx >= 0) {
          existingBlocks[heroIdx] = newHero;
        } else {
          existingBlocks.unshift(newHero);
        }
        await payload.update({
          collection: 'pages',
          id: existingDoc.id,
          overrideAccess: true,
          data: {
            _status: 'published',
            blocks: existingBlocks
          } as never
        });
        console.log('[seed] Refreshed home hero block.');
      }
    }
  }

  // 6. Legacy Redirects -> Canonical TRICKS Architecture
  if (refreshTricks) {
    const legacySlugs = ['how-to-play', 'steps', 'free-game', 'for-schools-and-colleges'];
    for (const legacySlug of legacySlugs) {
      const legacyFound = await payload.find({
        collection: 'pages',
        where: { slug: { equals: legacySlug } },
        limit: 1,
        overrideAccess: true
      });
      if (legacyFound.docs.length) {
        await payload.delete({
          collection: 'pages',
          id: legacyFound.docs[0].id,
          overrideAccess: true
        });
        console.log(`[seed] Archived legacy page /${legacySlug} in favor of 301 redirect.`);
      }
    }
  }

  for (const redir of SEED_REDIRECTS) {
    const existing = await payload.find({
      collection: 'redirects',
      where: { from: { equals: redir.from } },
      limit: 1,
      overrideAccess: true
    });
    if (!existing.docs.length) {
      await payload.create({
        collection: 'redirects',
        overrideAccess: true,
        data: {
          from: redir.from,
          to: { type: 'custom', url: redir.to },
          type: redir.type
        } as never
      });
      console.log(`[seed] Created 301 redirect ${redir.from} -> ${redir.to}`);
    }
  }

  console.log('[seed] Complete.');
  process.exit(0);
}

run().catch(err => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
