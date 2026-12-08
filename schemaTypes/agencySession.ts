import {defineField, defineType} from 'sanity'

/**
 * Server-managed login session. Only a SHA-256 hash of the cookie token is
 * stored so a leaked database snapshot cannot be replayed as a session.
 */
export default defineType({
  name: 'agencySession',
  title: 'Dashboard session',
  type: 'document',
  fields: [
    defineField({
      name: 'user',
      title: 'User',
      type: 'reference',
      to: [{type: 'agencyUser'}],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'tokenHash',
      title: 'Token hash',
      type: 'string',
      readOnly: true,
      hidden: true,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'expiresAt',
      title: 'Expires at',
      type: 'datetime',
      readOnly: true,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'createdAt',
      title: 'Created at',
      type: 'datetime',
      readOnly: true,
    }),
    defineField({
      name: 'userAgent',
      title: 'User agent',
      type: 'string',
      readOnly: true,
      hidden: true,
    }),
  ],
})
