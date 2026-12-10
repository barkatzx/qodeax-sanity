import {defineField, defineType} from 'sanity'

/** A reusable private client record for agency projects. */
export default defineType({
  name: 'agencyClient',
  title: 'Client',
  type: 'document',
  groups: [
    {name: 'basic', title: 'Basic information', default: true},
    {name: 'contact', title: 'Contact information'},
    {name: 'business', title: 'Business information'},
    {name: 'internal', title: 'Internal'},
  ],
  fields: [
    defineField({
      name: 'clientId',
      title: 'Client ID',
      type: 'string',
      group: 'internal',
      readOnly: true,
      description: 'Generated automatically by the dashboard. Never edit this value.',
      validation: (Rule) => Rule.required().max(40),
    }),
    defineField({
      name: 'name',
      title: 'Client name',
      type: 'string',
      group: 'basic',
      validation: (Rule) => Rule.required().max(160),
    }),
    defineField({
      name: 'company',
      title: 'Company',
      type: 'string',
      group: 'basic',
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'avatar',
      title: 'Client avatar',
      type: 'image',
      group: 'basic',
      description:
        'Optional profile image shown next to the client in the dashboard.',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative text',
          type: 'string',
          description: 'Describe the image for screen readers.',
        }),
      ],
    }),
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
      group: 'contact',
      validation: (Rule) =>
        Rule.required()
          .email()
          .max(200),
    }),
    defineField({
      name: 'phone',
      title: 'Phone',
      type: 'string',
      group: 'contact',
      description: 'International numbers are allowed.',
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: 'website',
      title: 'Website',
      type: 'url',
      group: 'contact',
      validation: (Rule) => Rule.uri({scheme: ['http', 'https']}),
    }),
    defineField({
      name: 'socialMedia',
      title: 'Social media',
      type: 'object',
      group: 'contact',
      description: 'Optional public profiles shown on the client record.',
      fields: [
        defineField({
          name: 'facebook',
          title: 'Facebook',
          type: 'url',
        }),
        defineField({
          name: 'linkedin',
          title: 'LinkedIn',
          type: 'url',
        }),
        defineField({
          name: 'instagram',
          title: 'Instagram',
          type: 'url',
        }),
        defineField({
          name: 'twitter',
          title: 'Twitter / X',
          type: 'url',
        }),
        defineField({
          name: 'whatsapp',
          title: 'WhatsApp',
          type: 'url',
          description:
            'Use the wa.me format, for example https://wa.me/8801700000000.',
        }),
      ],
    }),
    defineField({
      name: 'country',
      title: 'Country',
      type: 'string',
      group: 'business',
      validation: (Rule) => Rule.max(100),
    }),
    defineField({
      name: 'address',
      title: 'Address',
      type: 'text',
      rows: 4,
      group: 'business',
      description: 'Business or billing address. Multiple lines are supported.',
      validation: (Rule) => Rule.max(1000),
    }),
    defineField({
      name: 'createdAt',
      title: 'Created at',
      type: 'datetime',
      group: 'internal',
      readOnly: true,
    }),
    defineField({
      name: 'updatedAt',
      title: 'Last updated',
      type: 'datetime',
      group: 'internal',
      readOnly: true,
    }),
  ],
  orderings: [
    {
      title: 'Name',
      name: 'nameAsc',
      by: [{field: 'name', direction: 'asc'}],
    },
    {
      title: 'Newest first',
      name: 'newestFirst',
      by: [{field: 'createdAt', direction: 'desc'}],
    },
  ],
  preview: {
    select: {
      title: 'name',
      company: 'company',
      email: 'email',
      clientId: 'clientId',
      media: 'avatar',
    },
    prepare({title, company, email, clientId, media}) {
      return {
        title: title || email,
        subtitle: [clientId, company, email].filter(Boolean).join(' · '),
        media,
      }
    },
  },
})
