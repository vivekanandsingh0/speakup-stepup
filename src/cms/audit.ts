import type { Payload } from 'payload';

export interface AuditEntryInput {
  actorId?: string | number | null;
  actorEmail?: string | null;
  action: string;
  collectionSlug: string;
  documentId?: string | number | null;
  summary: string;
  details?: Record<string, unknown>;
}

export async function recordAuditLog(payload: Payload, entry: AuditEntryInput): Promise<void> {
  try {
    await payload.create({
      collection: 'audit-logs',
      overrideAccess: true,
      data: {
        actorId: entry.actorId != null ? String(entry.actorId) : 'system',
        actorEmail: entry.actorEmail ?? 'system',
        action: entry.action,
        collectionSlug: entry.collectionSlug,
        documentId: entry.documentId != null ? String(entry.documentId) : '',
        summary: entry.summary,
        details: entry.details ?? {}
      }
    });
  } catch (err) {
    console.error('[audit-log] failed to write entry:', err);
  }
}

export function revalidateCmsCache(): void {
  try {
    // Dynamic import avoids breaking CLI seed scripts outside Next.js server runtime
    import('next/cache')
      .then(({ revalidatePath, revalidateTag }) => {
        revalidateTag('cms');
        revalidatePath('/', 'layout');
      })
      .catch(() => {
        // Running outside Next.js server runtime (e.g., CLI seed)
      });
  } catch {
    // ignore outside Next.js
  }
}

export async function pingIndexNow(paths: string[]): Promise<void> {
  try {
    const { submitIndexNowUrls } = await import('@/lib/seo/indexNow');
    await submitIndexNowUrls(paths);
  } catch {
    // Non-fatal in CLI/test contexts
  }
}
