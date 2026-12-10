import config from '@payload-config';
import { getPayload } from 'payload';
import { getUserRole } from '@/cms/access';
import { verifySignedPreviewToken } from './previewToken';

/**
 * Authorizes draft preview strictly when EITHER:
 * 1. An expiring HMAC token (`?preview=<exp>.<sig>`) is valid for this slug, OR
 * 2. `?preview=1` is requested by an authenticated CMS Editor / Publisher / Owner Admin.
 */
export async function isAuthorizedPreview(
  previewParam: string | undefined,
  slug: string,
  requestHeaders: Headers
): Promise<boolean> {
  if (!previewParam) return false;
  if (verifySignedPreviewToken(previewParam, slug)) return true;

  if (previewParam === '1') {
    try {
      const payload = await getPayload({ config });
      const { user } = await payload.auth({ headers: requestHeaders });
      const role = getUserRole(user);
      return role === 'owner_admin' || role === 'publisher' || role === 'editor';
    } catch {
      return false;
    }
  }

  return false;
}
