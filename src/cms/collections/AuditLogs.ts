import type { CollectionConfig } from 'payload';
import { isAdmin } from '../access';

export const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  admin: {
    useAsTitle: 'summary',
    defaultColumns: ['createdAt', 'actorEmail', 'action', 'collectionSlug', 'summary'],
    group: 'Admin & Security'
  },
  access: {
    read: isAdmin,
    create: () => false,
    update: () => false,
    delete: () => false
  },
  fields: [
    { name: 'actorId', type: 'text', required: true },
    { name: 'actorEmail', type: 'text', required: true },
    { name: 'action', type: 'text', required: true },
    { name: 'collectionSlug', type: 'text', required: true },
    { name: 'documentId', type: 'text' },
    { name: 'summary', type: 'text', required: true },
    { name: 'details', type: 'json' }
  ]
};
