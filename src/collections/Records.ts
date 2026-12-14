import type { CollectionConfig } from 'payload'

const categories = [
  { label: 'Passport', value: 'passport' },
  { label: 'Insurance', value: 'insurance' },
  { label: 'Lease', value: 'lease' },
  { label: 'Warranty', value: 'warranty' },
  { label: 'ID', value: 'id' },
  { label: 'Vehicle', value: 'vehicle' },
  { label: 'Health', value: 'health' },
  { label: 'Other', value: 'other' },
] as const

export const Records: CollectionConfig = {
  slug: 'records',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'expiresAt', 'archived', 'updatedAt'],
  },
  access: {
    create: ({ req: { user } }) => Boolean(user),
    read: ({ req: { user } }) => {
      if (!user) return false
      return {
        owner: {
          equals: user.id,
        },
      }
    },
    update: ({ req: { user } }) => {
      if (!user) return false
      return {
        owner: {
          equals: user.id,
        },
      }
    },
    delete: ({ req: { user } }) => {
      if (!user) return false
      return {
        owner: {
          equals: user.id,
        },
      }
    },
  },
  hooks: {
    beforeChange: [
      ({ req, operation, data }) => {
        if (operation === 'create') {
          data.owner = req.user?.id
        } else if (data?.owner !== undefined) {
          delete data.owner
        }

        return data
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [...categories],
    },
    {
      name: 'expiresAt',
      type: 'date',
      required: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'notes',
      type: 'textarea',
    },
    {
      name: 'attachment',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'remindDays',
      type: 'select',
      hasMany: true,
      defaultValue: ['30', '14', '7', '1'],
      options: [
        { label: '30 days before', value: '30' },
        { label: '14 days before', value: '14' },
        { label: '7 days before', value: '7' },
        { label: '1 day before', value: '1' },
      ],
    },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      // Set in beforeChange on create; not required here so validation runs before the hook
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
      access: {
        // Owner is assigned only by beforeChange; ignore client input
        create: () => false,
        update: () => false,
      },
    },
    {
      name: 'lastRemindedAt',
      type: 'date',
      admin: {
        readOnly: true,
        position: 'sidebar',
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'archived',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
