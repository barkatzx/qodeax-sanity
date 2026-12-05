import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'post',
  title: 'Blog post',
  type: 'document',
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'media', title: 'Media'},
    {name: 'publishing', title: 'Publishing'},
    {name: 'seo', title: 'SEO & sharing'},
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'content',
      description: 'The article headline shown on the blog and in search results.',
      validation: (Rule) => Rule.required().error('A title is required'),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'content',
      options: {
        source: 'title',
        maxLength: 96,
      },
      description:
        'The public URL. Changing this changes the article address, so add a redirect if the article is already published.',
      validation: (Rule) => Rule.required().warning('Generate a slug before publishing'),
    }),
    defineField({
      name: 'excerpt',
      title: 'Excerpt',
      type: 'text',
      rows: 4,
      group: 'content',
      description:
        'Short summary used on blog cards, the featured story, and social previews.',
      validation: (Rule) =>
        Rule.max(200).warning('Excerpts read best under 200 characters'),
    }),
    defineField({
      name: 'author',
      title: 'Author',
      type: 'reference',
      to: {type: 'author'},
      group: 'content',
      description: 'Select the person credited for the article.',
    }),
    defineField({
      name: 'categories',
      title: 'Categories',
      type: 'array',
      of: [{type: 'reference', to: {type: 'category'}}],
      group: 'content',
      description: 'Used for topic filters on the blog. One or two categories work best.',
    }),
    defineField({
      name: 'mainImage',
      title: 'Featured image',
      type: 'image',
      group: 'media',
      options: {
        hotspot: true,
      },
      description:
        'Used as the article hero and in social previews. Landscape images work best.',
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative text',
          type: 'string',
          description:
            'Describe the image for screen readers and search engines. Leave empty only if the image is purely decorative.',
          validation: (Rule) =>
            Rule.required().warning('Alt text is recommended for every image'),
        }),
        defineField({
          name: 'caption',
          title: 'Caption',
          type: 'string',
          description: 'Optional caption shown below the article hero image.',
        }),
      ],
    }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'blockContent',
      group: 'content',
      description:
        'Write the article. Headings, lists, quotes, images, links, and code blocks are supported.',
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published at',
      type: 'datetime',
      group: 'publishing',
      initialValue: () => new Date().toISOString(),
      description:
        'The publication date shown on the article. Publishing still happens through the draft and publish workflow.',
      validation: (Rule) =>
        Rule.required().warning('Set a publication date before publishing'),
    }),
    defineField({
      name: 'featured',
      title: 'Featured article',
      type: 'boolean',
      group: 'publishing',
      initialValue: false,
      description:
        'Featured articles become the lead story on the blog. Only the most recent featured article is used.',
    }),
    defineField({
      name: 'estimatedReadingTime',
      title: 'Reading time override (minutes)',
      type: 'number',
      group: 'publishing',
      description:
        'Optional. Leave empty to calculate reading time automatically from the article body.',
      validation: (Rule) =>
        Rule.integer()
          .min(1)
          .max(120)
          .warning('Use a whole number between 1 and 120 minutes'),
    }),
    defineField({
      name: 'seo',
      title: 'SEO & social sharing',
      type: 'seo',
      group: 'seo',
      description:
        'Optional overrides. The title, excerpt, and featured image are used when these are left blank.',
    }),
  ],

  orderings: [
    {
      title: 'Published (newest first)',
      name: 'publishedAt',
      by: [{field: 'publishedAt', direction: 'desc'}],
    },
    {
      title: 'Featured first',
      name: 'featured',
      by: [
        {field: 'featured', direction: 'desc'},
        {field: 'publishedAt', direction: 'desc'},
      ],
    },
  ],

  preview: {
    select: {
      title: 'title',
      author: 'author.name',
      media: 'mainImage',
      date: 'publishedAt',
      category: 'categories.0.title',
      featured: 'featured',
    },
    prepare(selection) {
      const {author, date, category, featured} = selection
      const dateLabel = date
        ? new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })
        : undefined

      return {
        ...selection,
        subtitle: [featured && 'Featured', author && `by ${author}`, category, dateLabel]
          .filter(Boolean)
          .join(' · '),
      }
    },
  },
})
