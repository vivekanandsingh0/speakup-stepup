import '../../lib/loadEnv';
import config from '@payload-config';
import { getPayload } from 'payload';
import { processPendingOutbox } from './crmWorker';

async function main() {
  const payload = await getPayload({ config });
  const result = await processPendingOutbox(payload, 50);
  console.log(`[crm-worker] Processed ${result.processed} pending enquiry outbox records.`);
  process.exit(0);
}

main().catch(err => {
  console.error('[crm-worker] Fatal error:', err);
  process.exit(1);
});
