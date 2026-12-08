import {defineField, defineType} from 'sanity'

/**
 * Reusable technology reference. Case studies point at these documents instead
 * of storing free-text technology names, which keeps naming and grouping
 * consistent across the site.
 */
export default defineType({
  name: 'technology',
  title: 'Technology',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      description: 'Use the official product name, for example Next.js or PostgreSQL.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {source: 'name', maxLength: 96},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      description: 'Used to group technologies on a case study page.',
      options: {
        list: [
          {title: 'Frontend', value: 'Frontend'},
          {title: 'Backend', value: 'Backend'},
          {title: 'Database', value: 'Database'},
          {title: 'Mobile', value: 'Mobile'},
          {title: 'Infrastructure', value: 'Infrastructure'},
          {title: 'AI & automation', value: 'AI & automation'},
          {title: 'Payments', value: 'Payments'},
          {title: 'Authentication', value: 'Authentication'},
          {title: 'CMS', value: 'CMS'},
          {title: 'State management', value: 'State management'},
          {title: 'Data visualisation', value: 'Data visualisation'},
          {title: 'Tooling', value: 'Tooling'},
          {title: 'Other', value: 'Other'},
        ],
        layout: 'dropdown',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'logo',
      title: 'Logo or icon',
      type: 'image',
      options: {hotspot: true},
      description: 'Optional. Small marks work best; oversized logos are not used on case studies.',
    }),
    defineField({
      name: 'website',
      title: 'Official website',
      type: 'url',
      description: 'Optional. Link to the official product documentation or website.',
      validation: (Rule) => Rule.uri({scheme: ['http', 'https']}),
    }),
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'category',
      media: 'logo',
    },
  },
  orderings: [
    {
      title: 'Name',
      name: 'nameAsc',
      by: [{field: 'name', direction: 'asc'}],
    },
    {
      title: 'Category',
      name: 'categoryAsc',
      by: [
        {field: 'category', direction: 'asc'},
        {field: 'name', direction: 'asc'},
      ],
    },
  ],
})
