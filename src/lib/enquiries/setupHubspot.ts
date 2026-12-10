import '../loadEnv';
import { ensureHubspotContactProperties, listHubspotDealPipelines } from './hubspotClient';

async function run() {
  const token = process.env.HUBSPOT_PRIVATE_APP_TOKEN?.trim();
  if (!token || token.startsWith('pat-replace-')) {
    throw new Error(
      'HUBSPOT_PRIVATE_APP_TOKEN is missing in .env. Create a HubSpot Private App token and paste it into .env first.'
    );
  }

  const opts = { token };

  console.log('[hubspot:setup] Verifying token and ensuring SUSU custom contact properties...');
  const props = await ensureHubspotContactProperties(opts);
  console.log('[hubspot:setup] Created properties:', props.created.length ? props.created.join(', ') : '(none)');
  console.log('[hubspot:setup] Existing properties:', props.existing.length ? props.existing.join(', ') : '(none)');

  console.log('[hubspot:setup] Fetching available Deal pipelines...');
  const pipelines = await listHubspotDealPipelines(opts);
  for (const pipeline of pipelines) {
    const stagesSummary = pipeline.stages.map(s => `${s.label} (${s.id})`).join(' -> ');
    console.log(`  Pipeline "${pipeline.label}" [${pipeline.id}]: ${stagesSummary}`);
  }

  console.log('[hubspot:setup] Complete. Website CRM sync is ready.');
}

run().catch(err => {
  console.error('[hubspot:setup] Failed:', err);
  process.exit(1);
});
