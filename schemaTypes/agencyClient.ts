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
    select: {title: 'name', company: 'company', email: 'email', clientId: 'clientId'},
    prepare({title, company, email, clientId}) {
      return {
        title: title || email,
        subtitle: [clientId, company, email].filter(Boolean).join(' · '),
      }
    },
  },
})
