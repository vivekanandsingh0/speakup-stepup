import type { Access, FieldAccess, Where } from 'payload';

export type CmsRole = 'owner_admin' | 'publisher' | 'editor' | 'viewer';

export interface AuthUser {
  id: string | number;
  email?: string;
  name?: string;
  role?: CmsRole;
  twoFactorEnabled?: boolean;
}

export const getUserRole = (user: unknown): CmsRole | null => {
  if (!user || typeof user !== 'object') return null;
  const r = (user as AuthUser).role;
  return r === 'owner_admin' || r === 'publisher' || r === 'editor' || r === 'viewer' ? r : null;
};

export const isAdmin: Access = ({ req: { user } }) => getUserRole(user) === 'owner_admin';

export const isPublisherOrAdmin: Access = ({ req: { user } }) => {
  const role = getUserRole(user);
  return role === 'owner_admin' || role === 'publisher';
};

export const canEditContent: Access = ({ req: { user } }) => {
  const role = getUserRole(user);
  return role === 'owner_admin' || role === 'publisher' || role === 'editor';
};

export const canReadEnquiries: Access = ({ req: { user } }) => {
  const role = getUserRole(user);
  return role === 'owner_admin' || role === 'publisher' || role === 'viewer';
};

export const isAdminField: FieldAccess = ({ req: { user } }) => getUserRole(user) === 'owner_admin';

export const canPublishField: FieldAccess = ({ req: { user } }) => {
  const role = getUserRole(user);
  return role === 'owner_admin' || role === 'publisher';
};

export const publishedOrEditor: Access = ({ req: { user } }) => {
  const role = getUserRole(user);
  if (role === 'owner_admin' || role === 'publisher' || role === 'editor') return true;
  const where: Where = {
    and: [
      { _status: { equals: 'published' } },
      { deletedAt: { exists: false } }
    ]
  };
  return where;
};
