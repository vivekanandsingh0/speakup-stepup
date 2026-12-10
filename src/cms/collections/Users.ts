import type { CollectionConfig } from 'payload';
import { isAdmin, isAdminField } from '../access';
import { recordAuditLog } from '../audit';

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role', 'twoFactorEnabled', 'updatedAt'],
    group: 'Admin & Security'
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 60 * 60 * 4,
    cookies: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax'
    }
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false;
      if ((user as { role?: string }).role === 'owner_admin') return true;
      return { id: { equals: user.id } };
    },
    create: isAdmin,
    update: ({ req: { user } }) => {
      if (!user) return false;
      if ((user as { role?: string }).role === 'owner_admin') return true;
      return { id: { equals: user.id } };
    },
    delete: isAdmin
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      access: {
        create: isAdminField,
        update: isAdminField
      },
      options: [
        { label: 'Owner / Admin', value: 'owner_admin' },
        { label: 'Publisher', value: 'publisher' },
        { label: 'Editor (Draft & Review only)', value: 'editor' },
        { label: 'Viewer (Read Enquiries Log only)', value: 'viewer' }
      ]
    },
    {
      name: 'twoFactorEnabled',
      type: 'checkbox',
      defaultValue: false,
      access: {
        create: isAdminField,
        update: isAdminField
      },
      admin: {
        description: 'Required for Owner / Admin accounts in production (CMS-2).'
      }
    },
    {
      name: 'totpSecret',
      type: 'text',
      hidden: true,
      access: {
        read: () => false,
        create: () => false,
        update: isAdminField
      }
    }
  ],
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, operation, req }) => {
        // Prevent demoting the last Owner/Admin (§7.3)
        if (
          operation === 'update' &&
          originalDoc?.role === 'owner_admin' &&
          data?.role &&
          data.role !== 'owner_admin'
        ) {
          const owners = await req.payload.find({
            collection: 'users',
            where: { role: { equals: 'owner_admin' } },
            limit: 2,
            overrideAccess: true
          });
          if (owners.totalDocs <= 1) {
            throw new Error('At least one Owner / Admin account must exist.');
          }
        }
        return data;
      }
    ],
    beforeDelete: [
      async ({ id, req }) => {
        const doc = await req.payload.findByID({
          collection: 'users',
          id,
          overrideAccess: true
        });
        if (doc?.role === 'owner_admin') {
          const owners = await req.payload.find({
            collection: 'users',
            where: { role: { equals: 'owner_admin' } },
            limit: 2,
            overrideAccess: true
          });
          if (owners.totalDocs <= 1) {
            throw new Error('Cannot delete the last Owner / Admin account.');
          }
        }
      }
    ],
    afterLogin: [
      async ({ user, req }) => {
        await recordAuditLog(req.payload, {
          actorId: user.id,
          actorEmail: user.email,
          action: 'login',
          collectionSlug: 'users',
          documentId: user.id,
          summary: `User ${user.email} logged in (role: ${user.role}).`
        });
      }
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        await recordAuditLog(req.payload, {
          actorId: req.user?.id,
          actorEmail: req.user?.email,
          action: operation === 'create' ? 'user_created' : 'user_updated',
          collectionSlug: 'users',
          documentId: doc.id,
          summary: `User ${doc.email} (${doc.role}) ${operation}d.`
        });
      }
    ]
  }
};
